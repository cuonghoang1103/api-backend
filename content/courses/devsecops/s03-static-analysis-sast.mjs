/**
 * devsecops — Chapter 3 — Static analysis (SAST) / Chương 3 — Phân tích tĩnh (SAST)
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T18:10. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Static analysis (SAST)|||Chương 3 — Phân tích tĩnh (SAST)",
  description: "Tìm lỗi bảo mật trong mã nguồn mà không cần chạy.",
  lessons: [
    {
      title: "3.1 — How SAST works: patterns, data flow and taint tracking|||3.1 — SAST hoạt động thế nào: mẫu, luồng dữ liệu và theo dấu dữ liệu bẩn",
      slug: "dso-3-1-sast-la-gi",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở nắp máy quét mã tĩnh: source → sink, tự dựng máy theo dấu dữ liệu bẩn, xem vì sao nó báo giả và bỏ sót, khác linter ở đâu và ngôn ngữ nào khó phân tích.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · How SAST works</span>
<h2>SAST does not understand your application: it follows the path your data takes</h2>
<p class="lead">How can a scanner that never runs your code find SQL injection, why does it cry wolf, and why does it stay silent in front of an obvious hole? After this lesson you can read a source → sink trace, build a tiny scanner yourself, and explain why a "0 findings" report proves very little.</p>

<h3>A teacher who marks the exam without running it</h3>
<p><strong>SAST</strong> (Static Application Security Testing) is a program that reads source code to find security flaws without executing it. Think of a teacher marking a programming exam on paper: they can see "this divides by a variable that might be 0", but they do not know which value the variable will really hold.</p>
<p>Two relatives are often confused with it. <strong>DAST</strong> (dynamic testing) knocks on a running application with real requests. <strong>SCA</strong> (software composition analysis) inspects the libraries you downloaded, not the code you wrote. This chapter is only about the code you write.</p>
<table><thead><tr><th></th><th>SAST</th><th>DAST</th><th>SCA</th></tr></thead><tbody>
<tr><td>Looks at</td><td>Source code</td><td>The running app</td><td>The list of libraries</td></tr>
<tr><td>Needs the app running?</td><td>No</td><td>Yes</td><td>No</td></tr>
<tr><td>Can point to</td><td>File and line</td><td>The failing request</td><td>Package and version</td></tr>
<tr><td>Covered in</td><td>Chapter 3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-6-1-zap">Chapter 6</a></td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Chapter 4</a></td></tr>
</tbody></table>
<div class="callout ok"><p>↪ Covered in <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a> and <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>: injection happens when user data is understood as a command (SQL or shell), the fix is to keep data apart from the command, and scanners such as Semgrep and CodeQL exist. This lesson does not re-teach the flaws. It opens the scanner to see what is inside.</p></div>

<h3>Source → sink: four words to remember</h3>
<p>Picture plumbing. Dirty water enters at one end and travels through pipes. If it reaches the drinking tap without passing a filter, somebody gets sick. Data-flow SAST does exactly that pipe tracing.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">req.query.get('q')</span><span class="lz-d">Where data controlled by an outsider enters the program.</span></div>
<div class="lz-step"><span class="lz-k">Propagator</span><span class="lz-t">const sql = "…" + keyword</span><span class="lz-d">Assignment, concatenation, passing into a function: the dirt travels with the value.</span></div>
<div class="lz-step"><span class="lz-k">Sanitizer</span><span class="lz-t">Number(…)</span><span class="lz-d">A step that makes data harmless for one kind of destination. It ends the trace.</span></div>
<div class="lz-step"><span class="lz-k">Sink</span><span class="lz-t">db.prepare(sql)</span><span class="lz-d">Where a string is understood as a command: SQL, shell, file path, HTML.</span></div></div>
<p><strong>Taint tracking</strong> means marking values taken from a source as "dirty", carrying the mark through every assignment, and reporting when a still-marked value touches a sink. Such a SAST <strong>rule</strong> consists of three lists: sources, sinks, sanitizers.</p>
<p>The single most important point of the lesson: <strong>the machine only knows what is in those three lists</strong>. A function not declared as a source yields data treated as clean. A function not declared as a sink receives dirty data and nobody complains.</p>
<p>Beyond the three lists there is also <strong>how the engine itself guesses the way dirtiness travels</strong>, for instance whether a value is still dirty after passing through an unknown function. Each tool guesses differently, and below you will see one such assumption change the result completely.</p>

<h3>From text search to tracing: four depths of looking</h3>
<p>Tools do not all look equally deep. The deeper the level, the more time it costs and the more it must understand the language.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Level 1 · Text</span><span class="lz-v">Search strings or regular expressions line by line. Fast, cannot tell code from comments.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 · Syntax tree (AST)</span><span class="lz-v">Code is parsed into a tree: "a call to prepare whose argument is an addition". Line breaks and spacing no longer confuse it.</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 · Flow inside one function</span><span class="lz-v">It knows that sql on line 12 holds the value built on line 11 from data read on line 10.</span></div>
<div class="lz-layer"><span class="lz-k">Level 4 · Flow across functions and files</span><span class="lz-v">Follows arguments into other functions. Stronger, slower, needs more memory.</span></div></div>
<p>An <strong>AST</strong> (Abstract Syntax Tree) is a drawing of the structure of the code, like a sentence diagram. The CodeQL documentation calls level 3 <em>local data flow</em> and level 4 <em>global data flow</em>, and says the latter is typically more time and energy intensive. The Semgrep documentation says the community edition analyses within a single function and that cross-function analysis is a Pro feature (read while writing, December 2026; check the official page again because such limits change).</p>

<h3>Try it: a LabFlow with real holes</h3>
<p>You need Node 22.18 or newer (the same floor as the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a>); on Windows work inside WSL, because the demo runs shell commands. Node 22 may also print an <code>ExperimentalWarning</code> for <code>node:sqlite</code>. No <code>npm install</code> is needed; the real-tool demo in the middle also needs actionlint and shellcheck (installed in the lab setup lesson). All output below comes from the authoring machine (macOS arm64, Node 26.8.1, actionlint 1.7.12, shellcheck 0.11.0). The programs print Vietnamese labels: "MÔ PHỎNG" means simulation, "cảnh báo" means findings, "lỗi/sạch" means flawed/clean.</p>
<pre><code class="language-bash">mkdir -p dso31/app dso31/app-fixed dso31/ci
cd dso31</code></pre>
<p>Save every file below under that exact name inside <code>dso31</code>, and run every command from there. LabFlow (the course project for booking labs and borrowing equipment) has eight routes here. Save as <code>app/handlers.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini — flawed ON PURPOSE. Run on your own machine only, never on a real server.
import { execSync } from 'node:child_process';
import { findLoansByOwner } from './repo.mjs';

const TABLE = 'equipment';
const runners = { sh: execSync };
const escapeHtml = (s) =&gt; s.replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;').replaceAll('"', '&amp;quot;').replaceAll("'", '&amp;#39;');

export function search(db, req) {
  const keyword = req.query.get('q');
  const sql = "SELECT name FROM equipment WHERE hidden = 0 AND name LIKE '%" + keyword + "%'";
  return db.prepare(sql).all();
}

export function floor(db, req) {
  const n = escapeHtml(req.query.get('n'));
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 AND floor = ' + n).all();
}

export function owner(db, req) {
  const who = req.query.get('owner');
  return findLoansByOwner(db, who);
}

export function label(db, req) {
  const code = req.query.get('code');
  return execSync('echo LABEL ' + code).toString().trim();
}

export function qr(db, req) {
  const code = req.query.get('code');
  const runner = runners.sh;
  return runner('echo QR ' + code).toString().trim();
}

export function count(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
}

export function sort(db, req) {
  const column = req.query.get('by');
  if (!['name', 'floor'].includes(column)) return [];
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 ORDER BY ' + column).all();
}

export function loan(db, req) {
  const id = Number(req.query.get('id'));
  return db.prepare('SELECT owner, note FROM loans WHERE id = ?').get(id);
}</code></pre>
<p>And <code>app/repo.mjs</code>, the data-query layer kept in its own file as in a real project:</p>
<pre><code class="language-javascript">export function findLoansByOwner(db, name) {
  return db.prepare("SELECT owner, note FROM loans WHERE owner = '" + name + "'").all();
}</code></pre>
<p>Before asking a scanner, you must know the answers yourself. <code>01-tan-cong.mjs</code> starts the app on <code>127.0.0.1:20360</code> and sends pairs of friendly and hostile requests. Attack only your own application, on your own machine.</p>
<pre><code class="language-javascript">// Start the app on 127.0.0.1, send normal then hostile requests, print results, shut down.
// Usage: node 01-tan-cong.mjs app   |   node 01-tan-cong.mjs app-fixed
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const dir = process.argv[2] ?? 'app';
const handlers = await import(&#96;./&#36;{dir}/handlers.mjs&#96;);

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE equipment (name TEXT, floor INTEGER, hidden INTEGER);
  INSERT INTO equipment VALUES ('oscilloscope', 3, 0), ('soldering iron', 4, 0), ('master key', 1, 1);
  CREATE TABLE loans (id INTEGER PRIMARY KEY, user_id INTEGER, owner TEXT, note TEXT);
  INSERT INTO loans VALUES (1, 1, 'an', 'IoT kit'), (2, 2, 'binh', 'private note of binh');
&#96;);

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    const handler = handlers[url.pathname.slice(1)];
    // FAKE login: every request is user number 1 ("an").
    const result = handler(db, { query: url.searchParams, userId: 1 });
    res.end(JSON.stringify(result ?? 'not found'));
  } catch {
    res.statusCode = 500;
    res.end('error');
  }
});

const requests = [
  ['search', { q: 'osc' }], ['search', { q: "' OR hidden = 1 --" }],
  ['floor', { n: '3' }], ['floor', { n: '3 OR 1=1' }],
  ['owner', { owner: 'an' }], ['owner', { owner: "' OR '1'='1" }],
  ['owner', { owner: 'binh' }],
  ['label', { code: 'A1' }], ['label', { code: 'A1; echo INJECTED' }],
  ['qr', { code: 'Q1; echo INJECTED' }],
  ['sort', { by: 'name; DROP TABLE loans' }],
  ['loan', { id: '2' }],
];

await new Promise((ok) =&gt; server.listen(20360, '127.0.0.1', ok));
try {
  console.log(&#96;app: &#36;{dir}&#96;);
  for (const [route, params] of requests) {
    const url = &#96;http://127.0.0.1:20360/&#36;{route}?&#36;{new URLSearchParams(params)}&#96;;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const shown = Object.entries(params).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ');
    console.log(&#96;/&#36;{route.padEnd(6)} &#36;{shown.padEnd(29)} &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
}</code></pre>
<pre><code class="language-bash">node 01-tan-cong.mjs app</code></pre>
<div class="out">app: app
/search q=osc                         200 [{"name":"oscilloscope"}]
/search q=' OR hidden = 1 --          200 [{"name":"oscilloscope"},{"name":"soldering iron"},{"name":"master key"}]
/floor  n=3                           200 [{"name":"oscilloscope"}]
/floor  n=3 OR 1=1                    200 [{"name":"oscilloscope"},{"name":"soldering iron"},{"name":"master key"}]
/owner  owner=an                      200 [{"owner":"an","note":"IoT kit"}]
/owner  owner=' OR '1'='1             200 [{"owner":"an","note":"IoT kit"},{"owner":"binh","note":"private note of binh"}]
/owner  owner=binh                    200 [{"owner":"binh","note":"private note of binh"}]
/label  code=A1                       200 "LABEL A1"
/label  code=A1; echo INJECTED        200 "LABEL A1&#92;nINJECTED"
/qr     code=Q1; echo INJECTED        200 "QR Q1&#92;nINJECTED"
/sort   by=name; DROP TABLE loans     200 []
/loan   id=2                          200 {"owner":"binh","note":"private note of binh"}</div>
<p>Read the result: the hidden item <code>master key</code> leaks (SQL injection); <code>INJECTED</code> appearing means text typed by the user was executed by the shell as a command; the <code>loan</code> route hands another person's private note to user "an", and so does <code>owner=binh</code>, with no hostile character at all. So <code>owner</code> has <strong>two flaws</strong>: injection, and no check that the caller is allowed to see the data. Meanwhile <code>sort</code> returns <code>[]</code>: it looks scary in code, but the allow-list stops it. <code>count</code> only concatenates a constant. Answer key: <strong>six flawed functions, two clean ones</strong>.</p>

<h3>Scanner 1: matching a pattern line by line</h3>
<p><code>02-grep.mjs</code> has a single rule: "a call to <code>prepare</code> or <code>execSync</code> with concatenation on the same line". This simulates level 1.</p>
<pre><code class="language-javascript">// PATTERN scanner (simulation): looks line by line, has no idea where data comes from.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'app';
// "A call to prepare/execSync with string concatenation on the same line"
const RULE = /(&#92;.prepare|execSync)&#92;(.*(&#92;+|&#92;$&#92;{)/;

export function grepScan(folder) {
  const found = [];
  for (const file of ['handlers.mjs', 'repo.mjs']) {
    let fn = '';
    fs.readFileSync(path.join(here, folder, file), 'utf8').split('&#92;n').forEach((line, i) =&gt; {
      fn = line.match(/^export function (&#92;w+)/)?.[1] ?? fn;
      if (RULE.test(line)) found.push({ file, line: i + 1, fn, text: line.trim() });
    });
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('MÔ PHỎNG (không phải Semgrep/CodeQL thật) — so mẫu trên từng dòng');
  const found = grepScan(dir);
  for (const f of found) console.log(&#96;&#36;{f.file}:&#36;{f.line} [&#36;{f.fn}] &#36;{f.text.slice(0, 62)}&#96;);
  console.log(&#96;=&gt; &#36;{found.length} cảnh báo&#96;);
  process.exitCode = found.length ? 1 : 0;
}</code></pre>
<pre><code class="language-bash">node 02-grep.mjs app</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — so mẫu trên từng dòng
handlers.mjs:17 [floor] return db.prepare('SELECT name FROM equipment WHERE hidden = 0
handlers.mjs:27 [label] return execSync('echo LABEL ' + code).toString().trim();
handlers.mjs:37 [count] return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
handlers.mjs:43 [sort] return db.prepare('SELECT name FROM equipment WHERE hidden = 0
repo.mjs:2 [findLoansByOwner] return db.prepare("SELECT owner, note FROM loans WHERE owner =
=&gt; 5 cảnh báo</div>
<p>Look closely. <code>search</code> is <strong>not in the list</strong> although the hole is obvious: the string is built on one line and executed on another. <code>count</code> is reported although it only concatenates a constant. The machine never asks "where did this value come from", so both kinds of mistake happen.</p>

<h3>Scanner 2: taint tracking</h3>
<p><code>taint.mjs</code> is an engine of about a hundred lines. Read it in three blocks: <code>CONFIG</code> (the source, sink and sanitizer lists), <code>taintOf</code> (is this expression dirty), and <code>walk</code> (go through a function line by line). It is <strong>not</strong> a real tool: it builds no AST and understands only a very small slice of JavaScript.</p>
<pre><code class="language-javascript">// A tiny taint tracker (SIMULATION). It only understands: one statement per line,
// "export function", assignment, function calls. It does not read if, loops, objects, callbacks.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const CONFIG = {
  source: /req&#92;.query&#92;.get&#92;(/,                       // dirty data enters here
  sinks: [{ kind: 'sql', call: '.prepare(' }, { kind: 'cmd', call: 'execSync(' }],
  sanitizers: { Number: ['sql', 'cmd', 'html'], escapeHtml: ['html'] }, // clean for WHICH kind of sink
};

// Drop string contents (quoted words are not variables), keep the &#36;{...} parts of templates
const strip = (code) =&gt; code
  .replace(/&#96;(?:&#92;&#92;.|[^&#96;&#92;&#92;])*&#96;/g, (t) =&gt; [...t.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)].map((m) =&gt; m[1]).join('+') || '""')
  .replace(/'(?:&#92;&#92;.|[^'&#92;&#92;])*'|"(?:&#92;&#92;.|[^"&#92;&#92;])*"/g, '""')
  .replace(/&#92;/&#92;/.*$/, '');

// Take what is inside the brackets, starting right after "("
function inside(code, start) {
  let depth = 1;
  let i = start;
  for (; i &lt; code.length &amp;&amp; depth &gt; 0; i++) depth += code[i] === '(' ? 1 : code[i] === ')' ? -1 : 0;
  return code.slice(start, i - 1);
}

// Is this expression dirty? Returns null (clean) or { trace, cleanFor }
function taintOf(expr, vars, config, maps) {
  for (const m of maps) if (expr.startsWith(&#96;&#36;{m}.get(&#96;)) return null; // ASSUMED by this simulation: a top-of-file Map holds only our own values
  for (const [name, kinds] of Object.entries(config.sanitizers)) {
    if (expr.startsWith(&#96;&#36;{name}(&#96;)) {
      const t = taintOf(inside(expr, name.length + 1), vars, config, maps);
      return t &amp;&amp; { ...t, cleanFor: [...t.cleanFor, ...kinds] };
    }
  }
  if (config.source.test(expr)) return { trace: [], cleanFor: [] };
  for (const [name] of expr.matchAll(/(?&lt;![.&#92;w$])[A-Za-z_$][&#92;w$]*/g)) if (vars.has(name)) return vars.get(name);
  return null;
}

export function load(folder) {
  const fns = new Map();
  const maps = [];
  for (const file of ['handlers.mjs', 'repo.mjs']) {
    let current = null;
    fs.readFileSync(path.join(here, folder, file), 'utf8').split('&#92;n').forEach((text, i) =&gt; {
      const map = text.match(/^const (&#92;w+) = new Map&#92;(/);
      if (map) maps.push(map[1]);
      const head = text.match(/^export function (&#92;w+)&#92;(([^)]*)&#92;)/);
      if (head) current = { name: head[1], file, params: head[2].split(',').map((p) =&gt; p.trim()), body: [] };
      else if (text === '}' &amp;&amp; current) { fns.set(current.name, current); current = null; }
      else if (current) current.body.push({ line: i + 1, text: text.trim() });
    });
  }
  return { fns, maps };
}

export function scan(folder, { cross = false, config = CONFIG } = {}) {
  const { fns, maps } = load(folder);
  const findings = [];

  function walk(fn, vars, depth) {
    for (const { line, text } of fn.body) {
      const code = strip(text);
      const step = (t, role) =&gt; ({ ...t, trace: [...t.trace, { role, at: &#96;&#36;{fn.file}:&#36;{line}&#96;, text }] });

      // 1) assignment: dirtiness travels with the value
      const assign = code.match(/^(?:const |let )?(&#92;w+) = (.*?);?$/);
      if (assign) {
        const t = taintOf(assign[2], vars, config, maps);
        if (t) vars.set(assign[1], step(t, t.trace.length ? 'flow' : 'source'));
        else vars.delete(assign[1]);
      }
      // 2) did we reach a sink?
      for (const sink of config.sinks) {
        const at = code.indexOf(sink.call);
        if (at &lt; 0) continue;
        const t = taintOf(inside(code, at + sink.call.length), vars, config, maps);
        if (t &amp;&amp; !t.cleanFor.includes(sink.kind)) findings.push({ kind: sink.kind, fn: fn.name, ...step(t, 'sink') });
      }
      // 3) follow into another function of the project (only with cross)
      if (!cross || depth &gt; 4) continue;
      for (const call of code.matchAll(/(?&lt;![.&#92;w$])(&#92;w+)&#92;(/g)) {
        const callee = fns.get(call[1]);
        if (!callee) continue;
        const args = inside(code, call.index + call[0].length).split(',');
        const inner = new Map();
        args.forEach((a, k) =&gt; {
          const t = taintOf(a.trim(), vars, config, maps);
          if (t) inner.set(callee.params[k], step(t, 'call'));
        });
        if (inner.size) walk(callee, inner, depth + 1);
      }
    }
  }

  // Every function is walked once; variables start out clean
  for (const fn of fns.values()) walk(fn, new Map(), 0);
  return findings;
}

export function print(findings) {
  for (const f of findings) {
    console.log(&#96;[&#36;{f.kind}] &#36;{f.fn}()&#96;);
    for (const s of f.trace) console.log(&#96;   &#36;{s.role.padEnd(6)} &#36;{s.at.padEnd(16)} &#36;{s.text.slice(0, 52)}&#96;);
  }
  console.log(&#96;=&gt; &#36;{findings.length} cảnh báo&#96;);
}</code></pre>
<p>And the runner, <code>03-theo-dau.mjs</code>:</p>
<pre><code class="language-javascript">// Usage: node 03-theo-dau.mjs &lt;folder&gt; [--cross]
import { scan, print } from './taint.mjs';

const dir = process.argv[2] ?? 'app';
const cross = process.argv.includes('--cross');
console.log('MÔ PHỎNG (không phải Semgrep/CodeQL thật) — source → sink');
console.log(&#96;thư mục: &#36;{dir} | đi xuyên hàm: &#36;{cross ? 'có' : 'không'}&#96;);
const findings = scan(dir, { cross });
print(findings);
process.exitCode = findings.length ? 1 : 0;</code></pre>
<p>First, trace only inside each function (level 3):</p>
<pre><code class="language-bash">node 03-theo-dau.mjs app</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — source → sink
thư mục: app | đi xuyên hàm: không
[sql] search()
   source handlers.mjs:10  const keyword = req.query.get('q');
   flow   handlers.mjs:11  const sql = "SELECT name FROM equipment WHERE hidden
   sink   handlers.mjs:12  return db.prepare(sql).all();
[sql] floor()
   source handlers.mjs:16  const n = escapeHtml(req.query.get('n'));
   sink   handlers.mjs:17  return db.prepare('SELECT name FROM equipment WHERE 
[cmd] label()
   source handlers.mjs:26  const code = req.query.get('code');
   sink   handlers.mjs:27  return execSync('echo LABEL ' + code).toString().tri
[sql] sort()
   source handlers.mjs:41  const column = req.query.get('by');
   sink   handlers.mjs:43  return db.prepare('SELECT name FROM equipment WHERE 
=&gt; 4 cảnh báo</div>
<p>The biggest difference from scanner 1 is the <strong>trace</strong>: you see where data entered, what it went through, and what it touched. <code>search</code> is now caught and <code>count</code> is silent. But <code>owner</code> has vanished: in <code>handlers.mjs</code> it only calls a function, and in <code>repo.mjs</code> the parameter <code>name</code> has no source. Turn on cross-function tracing (level 4):</p>
<pre><code class="language-bash">node 03-theo-dau.mjs app --cross</code></pre>
<div class="out">…
[sql] findLoansByOwner()
   source handlers.mjs:21  const who = req.query.get('owner');
   call   handlers.mjs:22  return findLoansByOwner(db, who);
   sink   repo.mjs:2       return db.prepare("SELECT owner, note FROM loans WHE
…</div>
<p>The trace now joins two files: <code>source</code> at <code>handlers.mjs:21</code>, <code>call</code> on line 22, <code>sink</code> at <code>repo.mjs:2</code>. The total becomes 5 findings. When you read a finding in a real tool, always read the trace in that order before deciding.</p>

<h3>Scoring: true alarms, false alarms, misses</h3>
<p>From <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>: TP is a correct report, FP (false positive) a false alarm, FN (false negative) a miss, TN correct silence. <code>05-cham-diem.mjs</code> grades the three scanners against the answer key:</p>
<pre><code class="language-javascript">// Grade the three tiny scanners against the answer key written by the app's author.
import { grepScan } from './02-grep.mjs';
import { scan } from './taint.mjs';

// true = the function really is vulnerable (proven by 01-tan-cong.mjs)
const TRUTH = { search: true, floor: true, owner: true, label: true, qr: true, loan: true, count: false, sort: false };
// both report where the sink is; map findLoansByOwner back to the owner route
const route = (fn) =&gt; (fn === 'findLoansByOwner' ? 'owner' : fn);

const tools = {
  grep: grepScan('app'),
  'taint-local': scan('app'),
  'taint-cross': scan('app', { cross: true }),
};
const hits = Object.fromEntries(Object.entries(tools).map(([n, f]) =&gt; [n, new Set(f.map((x) =&gt; route(x.fn)))]));

console.log('MÔ PHỎNG — chấm trên 8 hàm của app mẫu (TP đúng, FP giả, FN sót, TN im đúng)');
console.log('route   thật?  ' + Object.keys(tools).map((n) =&gt; n.padEnd(12)).join(''));
const total = Object.fromEntries(Object.keys(tools).map((n) =&gt; [n, { TP: 0, FP: 0, FN: 0, TN: 0 }]));
for (const [name, real] of Object.entries(TRUTH)) {
  const cells = Object.keys(tools).map((tool) =&gt; {
    const v = hits[tool].has(name) ? (real ? 'TP' : 'FP') : real ? 'FN' : 'TN';
    total[tool][v]++;
    return v.padEnd(12);
  });
  console.log(&#96;&#36;{name.padEnd(8)}&#36;{(real ? 'lỗi' : 'sạch').padEnd(7)}&#36;{cells.join('')}&#96;);
}
for (const [tool, t] of Object.entries(total)) console.log(&#96;&#36;{tool.padEnd(12)} TP=&#36;{t.TP} FP=&#36;{t.FP} FN=&#36;{t.FN} TN=&#36;{t.TN}&#96;);</code></pre>
<pre><code class="language-bash">node 05-cham-diem.mjs</code></pre>
<div class="out">MÔ PHỎNG — chấm trên 8 hàm của app mẫu (TP đúng, FP giả, FN sót, TN im đúng)
route   thật?  grep        taint-local taint-cross 
search  lỗi    FN          TP          TP          
floor   lỗi    TP          TP          TP          
owner   lỗi    TP          FN          TP          
label   lỗi    TP          TP          TP          
qr      lỗi    FN          FN          FN          
loan    lỗi    FN          FN          FN          
count   sạch   FP          TN          TN          
sort    sạch   FP          FP          FP          
grep         TP=3 FP=2 FN=3 TN=0
taint-local  TP=3 FP=1 FN=3 TN=1
taint-cross  TP=4 FP=1 FN=2 TN=1</div>
<p>These are scores on <strong>eight functions I wrote on purpose</strong>, not an evaluation of any product. The takeaway is the shape of the error: tracing beats text matching and crossing functions catches one more flaw, yet one FP and two FNs remain.</p>
<p>This table grades by <strong>function</strong>, not by flaw. The <code>TP</code> for <code>owner</code> only means the machine spoke up about that function, because of the injection. No machine sees the missing access check in the same function, and the table does not show that miss.</p>

<h3>Why SAST raises false alarms</h3>
<p>All three scanners report <code>sort</code>, although we proved it safe. The reason: the machine sees <code>column</code> flow from a source into a sink, but <strong>does not read the <code>if</code> line</strong>. The Semgrep documentation states plainly that its engine has <em>no path sensitivity</em> and that users should expect both false positives and false negatives.</p>
<p>The deeper reason: knowing exactly what an arbitrary program will do, only by reading it, cannot be solved completely (computer science calls this family of results Rice's theorem). So every tool must <strong>approximate</strong>: approximate widely and you get false alarms, narrowly and you get misses. Like a smoke alarm: too sensitive and toast sets it off, too dull and a real fire passes.</p>
<p>For <code>sort</code> there are two options. Suppress the finding with a reason (<a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">lesson 3.5</a>). Or rewrite it so that the string the user sent is <strong>never concatenated into the statement</strong>: that string is only used for a lookup, and what gets concatenated is a column name you wrote yourself in a <code>Map</code>. The patch at the end does this:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">User sends</span><span class="lz-t">by=floor</span><span class="lz-d">A dirty string, used only as a lookup key.</span></div>
<div class="lz-step"><span class="lz-k">Your own table</span><span class="lz-t">SORT_COLUMNS.get(…)</span><span class="lz-d">Returns a value you wrote, or undefined for an unknown key.</span></div>
<div class="lz-step"><span class="lz-k">SQL statement</span><span class="lz-t">ORDER BY floor</span><span class="lz-d">The concatenated word comes from the source code, not from the request.</span></div></div>
<div class="callout warn"><p><strong>Being safer is one thing; the scanner going quiet is another.</strong> The tiny tracker is silent on the patch only because <code>taint.mjs</code> hard-codes an assumption: every <code>.get(…)</code> on a <code>Map</code> declared at the top of a file is clean. That is a fourth rule, outside the three lists, and it is right only because <code>SORT_COLUMNS</code> is a constant table we declared ourselves. Remove that line and the tracker reports <code>sort</code> again (tried on a copy). Conversely, if such a <code>Map</code> holds user data, say <code>CACHE.set('by', req.query.get('by'))</code> followed by <code>CACHE.get('by')</code>, the tracker still calls it clean: that becomes a <strong>miss</strong> (also tried: 0 findings).</p><p>A real tool may still report this pattern. The Semgrep documentation says taint mode by default carries dirtiness from the arguments of a call it cannot see inside to the result (the option <code>taint_assume_safe_functions</code> defaults to <code>false</code>), so <code>SORT_COLUMNS.get(req.query.get('by'))</code> may still be treated as dirty. Whether your tool and rule set understand this pattern is something you only learn by running them.</p></div>

<h3>Why SAST misses things</h3>
<p>Four places where the trail can break:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Source not recognised</div><div class="lz-nsub">An unfamiliar framework, or data read back from the database.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trail lost on the way</div><div class="lz-nsub">Aliases, dynamic calls, an intermediate step, code the tool cannot read.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sink not recognised</div><div class="lz-nsub">A dangerous function missing from the rules, or hidden inside a library.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No trail at all</div><div class="lz-nsub">The bug is a check that is missing, such as authorisation.</div></div></div></div>
<p><strong>First, aliases and dynamic calls.</strong> <code>qr</code> runs the shell through <code>runner</code>, another name for <code>execSync</code>. The machine looks for the literal <code>execSync(</code> and sees nothing. Real tools are far smarter, but share this family of limits: the Semgrep documentation says non-trivial aliasing (through arrays or pointers) may not be detected and the effects of eval-like functions are ignored.</p>
<p><strong>Second, the bug is code that is MISSING.</strong> <code>loan</code> is correctly parameterised and no dirty data reaches a sink. The flaw is the absent condition "is this loan yours" (IDOR, reading other people's data by changing an id — see <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a>). The machine does not know your business rules. <code>owner</code> lacks exactly that condition: the machine complains about the concatenation, but if you only switch to parameters, the warning goes away while <code>owner=binh</code> still reads another person's note. OWASP also lists authentication and access control among the things that are hard to find automatically.</p>
<p><strong>Third, a wrongly declared sanitizer.</strong> <code>escapeHtml</code> only cleans for HTML: it turns five characters, <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code>, into entities, which is enough for text content and for attribute values <em>wrapped in quotes</em>. It is not enough for unquoted attributes, <code>javascript:</code> style addresses or the inside of a script tag; real projects should rely on the framework's escaping. The <code>floor</code> route uses it before an SQL statement: useless, as the attack demo showed. Now "teach" the machine, wrongly, that this function cleans for everything:</p>
<pre><code class="language-javascript">// Same source code, two sanitizer configs. One wrong config line makes a hole vanish from the report.
import { scan, CONFIG } from './taint.mjs';

const wrong = { ...CONFIG, sanitizers: { ...CONFIG.sanitizers, escapeHtml: ['sql', 'cmd', 'html'] } };

console.log('MÔ PHỎNG (không phải Semgrep/CodeQL thật) — ảnh hưởng của sanitizer');
for (const [title, config] of [['escapeHtml chỉ sạch cho html (đúng)', CONFIG], ['escapeHtml "sạch cho mọi thứ" (sai)', wrong]]) {
  const names = scan('app', { cross: true, config }).map((f) =&gt; f.fn);
  console.log(&#96;&#36;{title.padEnd(38)} &#36;{names.length} cảnh báo: &#36;{names.join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 04-cau-hinh-sai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — ảnh hưởng của sanitizer
escapeHtml chỉ sạch cho html (đúng)    5 cảnh báo: search, floor, findLoansByOwner, label, sort
escapeHtml "sạch cho mọi thứ" (sai)    4 cảnh báo: search, findLoansByOwner, label, sort</div>
<p>The hole is still there; only the report looks cleaner. This is what happens when someone adds a custom sanitizer to "make the warnings go away". Changes to SAST rules deserve review like changes to code.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the scan is green, so the code is safe".</strong> Green only means that no enabled rule found anything in the code the tool could read. In the demo, genuinely flawed functions stayed silent because of an alias, a missing permission check, or one configuration line. Avoid it: test the scanner with a planted bug (canary) to know it is alive; record which folders and languages it scans; and keep review, permission tests and DAST alongside.</p></div>

<h3>The same story with real tools: actionlint and shellcheck</h3>
<p>The authoring machine has no Semgrep or CodeQL, but it has two real static tools. actionlint has a check of exactly the source → sink kind: the source is data an outsider can set, such as a PR title, and the sink is a <code>run:</code> block. Save <code>ci/pr-title.yml</code>:</p>
<pre><code class="language-yaml">name: pr-title
on: pull_request
permissions: {}
jobs:
  direct:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "&#36;{{ github.event.pull_request.title }}"
  indirect:
    runs-on: ubuntu-24.04
    steps:
      - id: save
        env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "title=$TITLE" &gt;&gt; "$GITHUB_OUTPUT"
      - run: echo "&#36;{{ steps.save.outputs.title }}"</code></pre>
<p>The patched <code>ci/pr-title.fixed.yml</code> passes every value through <code>env:</code>, so the shell receives it as data:</p>
<pre><code class="language-yaml">name: pr-title
on: pull_request
permissions: {}
jobs:
  direct:
    runs-on: ubuntu-24.04
    steps:
      - env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "$TITLE"
  indirect:
    runs-on: ubuntu-24.04
    steps:
      - id: save
        env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "title=$TITLE" &gt;&gt; "$GITHUB_OUTPUT"
      - env:
          SAVED: &#36;{{ steps.save.outputs.title }}
        run: echo "$SAVED"</code></pre>
<p><code>ci/report.sh</code> is a script that takes a room name from outside:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -eu
room=$1
eval "echo report for $room"
mkdir -p out/$room</code></pre>
<p>And <code>06-cong-cu-that.mjs</code> calls both tools, then runs the script with hostile input in a temporary folder:</p>
<pre><code class="language-javascript">// REAL actionlint and shellcheck; finally run report.sh with hostile input in a temp folder.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ci = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ci');
const run = (cmd, args, cwd = ci) =&gt; {
  console.log(&#96;$ &#36;{cmd} &#36;{args.map((a) =&gt; (/[ ;]/.test(a) ? &#96;'&#36;{a}'&#96; : a)).join(' ')}&#96;);
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 10_000 });
  if (r.error) throw r.error;
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(exit &#36;{r.status})&#96;);
};

run('actionlint', ['-no-color', 'pr-title.yml']);
run('actionlint', ['-no-color', 'pr-title.fixed.yml']);
run('shellcheck', ['report.sh']);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dso31-'));
try {
  fs.copyFileSync(path.join(ci, 'report.sh'), path.join(tmp, 'report.sh'));
  run('bash', ['report.sh', 'lab301; echo INJECTED'], tmp);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 06-cong-cu-that.mjs</code></pre>
<div class="out">$ actionlint -no-color pr-title.yml
pr-title.yml:8:24: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |       - run: echo "&#36;{{ github.event.pull_request.title }}"
  |                        ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
(exit 1)
$ actionlint -no-color pr-title.fixed.yml
(exit 0)
$ shellcheck report.sh

In report.sh line 5:
mkdir -p out/$room
             ^---^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
mkdir -p out/"$room"

For more information:
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
(exit 1)
$ bash report.sh 'lab301; echo INJECTED'
report for lab301
INJECTED
(exit 0)</div>
<p>actionlint catches line 8. But job <code>indirect</code> moves the same title through a <em>step output</em> and then inserts it into <code>run:</code> — because GitHub substitutes expressions into the script before the shell runs it, this is still command injection, and actionlint 1.7.12 <strong>does not report it</strong>. A real miss by a real tool, because the dirty mark is not carried through the intermediate step.</p>
<p>shellcheck only mentions the missing quotes on line 5 and <strong>says nothing</strong> about the <code>eval</code> on line 4, where the <code>INJECTED</code> command really ran. shellcheck is not wrong: it was built to catch scripting mistakes, not to trace outsiders' data. That leads to the next question.</p>

<h3>How SAST differs from a linter</h3>
<p>A <strong>linter</strong> such as ESLint or shellcheck catches code-quality problems and bad habits: unused variables, missing quotes, loose comparisons. Analogy: a linter is the proofreader; SAST is the person checking whether the letter accidentally reveals the safe's password.</p>
<table><thead><tr><th></th><th>Linter</th><th>Data-flow SAST</th></tr></thead><tbody>
<tr><td>Question</td><td>Is this line written well?</td><td>Can outsiders' data reach a dangerous place?</td></tr>
<tr><td>Typical scope</td><td>A statement, a file</td><td>A function, sometimes many files</td></tr>
<tr><td>Result</td><td>A line position</td><td>Position + source → sink trace + weakness class (often a CWE id)</td></tr>
<tr><td>Speed</td><td>Usually fast, runs in the editor</td><td>Usually slower, often runs on PRs or nightly</td></tr></tbody></table>
<p>The border is blurry: ESLint has security-flavoured rules such as <code>no-eval</code> (forbids <code>eval</code>), and SAST tools such as Semgrep are often run in the editor like a linter. <strong>CWE</strong> (Common Weakness Enumeration) is a catalogue of weakness types, for example CWE-89 is SQL injection and CWE-78 is OS command injection. Do not pick one: run both. For linters and IDE inspections, see <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-4-4-cong-cu">Legacy Code 4.4</a>.</p>

<h3>Which languages are hard to analyse</h3>
<p>The real question is: <em>from reading alone, can the machine tell which function this call runs?</em> The more is decided only at run time, the more the data-flow graph breaks apart. The CodeQL documentation lists the difficulties: no flow through libraries whose source is unavailable, behaviour only determined at run time, aliasing, and graphs that can be very large.</p>
<table><thead><tr><th>Language / style</th><th>Where the trail gets lost</th></tr></thead><tbody>
<tr><td>JavaScript</td><td><code>obj[name](x)</code>, <code>eval</code>, <code>import()</code> with a variable path, prototypes changed at run time, nested callbacks and middleware</td></tr>
<tr><td>TypeScript</td><td>Types help resolve who is called, but <code>any</code>, <code>as</code> casts and type erasure at run time remove the guarantee: <code>req.body as Booking</code> filters nothing</td></tr>
<tr><td>Python, Ruby, PHP</td><td>Dynamic typing, calls by name, code generating code</td></tr>
<tr><td>Java, C#</td><td>Static types help a lot, but reflection, dependency injection and annotations (Spring) hide call paths; tools need framework-specific knowledge</td></tr>
<tr><td>C, C++</td><td>Pointers, aliasing, macros, build configuration</td></tr></tbody></table>
<p>This is a qualitative comparison, not a ranking. A framework the tool does not understand means it does not know where the sources are: write routes in an unusual style and the machine believes there is no user data at all. <a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">Lesson 3.4</a> covers Java and Spring.</p>
<p>The attacker's angle, and a real incident: <strong>Log4Shell</strong> (CVE-2021-44228, disclosed December 2021). Apache's security page says an attacker who can control log messages or log message parameters can execute arbitrary code loaded from LDAP servers. In our four words: the source is whatever an outsider sends in, and the sink is <em>inside the logging library</em>. A tool that reads only your code and treats <code>logger.info(…)</code> as harmless sees nothing. Lesson: SAST does not replace SCA and library updates (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Chapter 4</a>).</p>

<h3>Patch, then scan again</h3>
<p>Save the patch as <code>app-fixed/handlers.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini — the patched version.
import { execFileSync } from 'node:child_process';
import { findLoansByOwner } from './repo.mjs';

const TABLE = 'equipment';
const SORT_COLUMNS = new Map([['name', 'name'], ['floor', 'floor']]);

export function search(db, req) {
  const keyword = req.query.get('q');
  return db.prepare("SELECT name FROM equipment WHERE hidden = 0 AND name LIKE '%' || ? || '%'").all(keyword);
}

export function floor(db, req) {
  const n = Number(req.query.get('n'));
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 AND floor = ?').all(n);
}

export function owner(db, req) {
  const who = req.query.get('owner');
  return findLoansByOwner(db, who, req.userId);
}

export function label(db, req) {
  const code = req.query.get('code');
  return execFileSync('echo', ['LABEL', code]).toString().trim();
}

export function qr(db, req) {
  const code = req.query.get('code');
  return execFileSync('echo', ['QR', code]).toString().trim();
}

export function count(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
}

export function sort(db, req) {
  const column = SORT_COLUMNS.get(req.query.get('by'));
  if (!column) return [];
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 ORDER BY ' + column).all();
}

export function loan(db, req) {
  const id = Number(req.query.get('id'));
  return db.prepare('SELECT owner, note FROM loans WHERE id = ? AND user_id = ?').get(id, req.userId);
}</code></pre>
<p>and <code>app-fixed/repo.mjs</code>:</p>
<pre><code class="language-javascript">export function findLoansByOwner(db, name, userId) {
  return db.prepare('SELECT owner, note FROM loans WHERE owner = ? AND user_id = ?').all(name, userId);
}</code></pre>
<p>Verify from both sides: replay the same hostile requests, then scan again.</p>
<pre><code class="language-bash">node 01-tan-cong.mjs app-fixed
node 03-theo-dau.mjs app-fixed --cross
node 02-grep.mjs app-fixed</code></pre>
<div class="out">app: app-fixed
/search q=osc                         200 [{"name":"oscilloscope"}]
/search q=' OR hidden = 1 --          200 []
/floor  n=3                           200 [{"name":"oscilloscope"}]
/floor  n=3 OR 1=1                    200 []
/owner  owner=an                      200 [{"owner":"an","note":"IoT kit"}]
/owner  owner=' OR '1'='1             200 []
/owner  owner=binh                    200 []
/label  code=A1                       200 "LABEL A1"
/label  code=A1; echo INJECTED        200 "LABEL A1; echo INJECTED"
/qr     code=Q1; echo INJECTED        200 "QR Q1; echo INJECTED"
/sort   by=name; DROP TABLE loans     200 []
/loan   id=2                          200 "not found"</div>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — source → sink
thư mục: app-fixed | đi xuyên hàm: có
=&gt; 0 cảnh báo</div>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — so mẫu trên từng dòng
handlers.mjs:34 [count] return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
handlers.mjs:40 [sort] return db.prepare('SELECT name FROM equipment WHERE hidden = 0
=&gt; 2 cảnh báo</div>
<p>The tracer drops to 0, the payloads become harmless text or empty results, and <code>owner=binh</code> now returns <code>[]</code>. That 0 relies partly on the <code>Map</code> assumption described in the false-positive section; do not expect a real tool to necessarily reach 0 too. The pattern matcher still complains twice: false alarms that would wear people down if the merge gate relied on it. Two things not to misread. The access checks in <code>loan</code> and <code>owner</code> (the <code>user_id = ?</code> condition) were added because a <em>human</em> read the attack demo; no machine here reported them missing. And <code>execFileSync</code> does not go through a shell, so the <code>;</code> trick fails, but some programs still treat an argument starting with <code>-</code> as an option, so input still needs checking.</p>

<h3>Running a real tool on your machine</h3>
<p>After installing Semgrep from the official page, try it on these two folders:</p>
<pre><code class="language-bash">semgrep scan --config p/javascript --dataflow-traces app/
semgrep scan --config p/javascript --error app-fixed/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep) — on your machine you should see:</strong> the command downloads the rule set from the network and lists findings, if any; <code>--dataflow-traces</code> explains how values reach a finding; <code>--error</code> makes the command exit 1 when there are findings. The number of findings depends on version and rule set and may differ a lot from our tiny engine — the sample app uses a bare <code>URLSearchParams</code>, not Express, so the rules may not recognise the source. <strong>Done when:</strong> you can fill in a TP/FP/FN table for the eight functions from exactly what your machine prints.</p></div>
<p>Writing your own rules and Semgrep's taint mode are in <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a>; CodeQL and GitHub code scanning are in <a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">lesson 3.3</a>.</p>

<h3>What if…</h3>
<ul>
<li><strong>Dirty data is stored in the database and only concatenated into a command next day?</strong> That is second-order injection. The trace is cut at the database unless rules treat data read from tables as a source too — which raises false alarms.</li>
<li><strong>The project uses Prisma?</strong> <code>$queryRaw</code> written as a tagged template is parameterised; <code>$queryRawUnsafe</code> takes a string and is a sink your rules need. You write that rule in lesson 3.2.</li>
<li><strong>The tool finishes unusually fast and reports 0?</strong> Check how many files it scanned. A wrong path, an unsupported language or excluded files all come out green.</li>
<li><strong>Your SWP391 team project gets 200 findings on day one?</strong> Do not block merges immediately. Block new findings only and put old debt in a baseline, as in lesson 1.3.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li>SAST runs on pull requests and usually <strong>blocks</strong> only new findings of high severity and high confidence; the rest are warnings. Deep scans run on the main branch or nightly.</li>
<li>The security champion (the team's security contact, <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">lesson 1.4</a>) helps triage and proposes fixes to noisy rules.</li>
<li>A suppression needs a reason, an approver and a review date.</li>
<li>Outsourcing projects: the customer may mandate a tool (SonarQube, Checkmarx, Fortify…) and ask for scan reports with each release as evidence. Do not upload a customer's code to an external scanning service without permission.</li>
<li>In your first week as an intern you may hear: "this PR is red at the SAST step, can you look". Your job: open the trace, find the source, find the sink, see what filters sit between, then report "real" or "false" <em>with a reason</em>. Do not add a suppression line just to turn it green.</li>
</ul>

<h3>cuongthai.com today, and when one VPS plus scripts is enough</h3>
<div class="note-ct"><p>GitHub Actions for cuongthai.com currently runs lint and typecheck. Those catch coding and type mistakes; they do not trace data from a request to SQL or a shell. Our tiny scanners also show why a green typecheck says nothing about injection: concatenating a user string into SQL is perfectly well typed.</p></div>
<p>For one developer on one VPS, a paid SAST platform is not needed yet. A reasonable proposal (not something already done): add a Semgrep job on pull requests in report-only mode, plus a few custom rules for the sinks the project really uses. It is worth turning into a blocking gate when others write code too, when the application holds real users' data and you cannot review everything, or when a customer requires it. One thing needs no tool: search the code for every shell call and raw SQL statement and read them one by one.</p>

<h3>What interviewers ask</h3>
<p><strong>(Intern/Fresher) "How does SAST differ from DAST?"</strong> Model answer: SAST reads code without running it, points at file and line, and is used early on pull requests; DAST sends requests to a running application, sees real behaviour including configuration, but cannot point at a line and needs an environment. <em>Follow-up:</em> why both? (Each has a blind area: SAST does not see run-time configuration, DAST cannot reach every code path.) <em>Common mistake:</em> "SAST checks syntax errors".</p>
<p><strong>(Intern/Fresher) "What are a source and a sink? Give Express examples."</strong> Model answer: <code>req.query</code>, <code>req.body</code>, <code>req.headers</code> are sources; <code>exec</code>, raw SQL and <code>res.send</code> with HTML are sinks. <em>Follow-up:</em> can an HTML sanitizer protect SQL? (No: each kind of sink needs its own handling.) <em>Common mistake:</em> treating any "validation" as cleaning.</p>
<p><strong>(1–2 years) "The scanner reports SQL injection but you think it is false. What do you do?"</strong> Model answer: read the trace, check whether the filter in between is the right kind, try a test with a payload; if false, prefer rewriting so it is obvious and rescan to see whether the tool understands it, otherwise suppress with a reason and an approver. <em>Follow-up:</em> why not disable the whole rule? (You lose the real bugs of that class too.) <em>Common mistake:</em> "it looks safe to me" with no evidence.</p>
<p><strong>(3+ years) "Why can no SAST tool have neither false positives nor false negatives?"</strong> Model answer: static analysis must approximate run-time behaviour; deciding it exactly for arbitrary programs is impossible, so tools trade off branches, aliasing, inter-procedural depth and time. <em>Follow-up:</em> how does your team measure and tune the trade-off? (Track the fix rate of findings per rule, plant sample bugs to test for misses.) <em>Common mistake:</em> "buy a better tool and it is solved".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-tan-cong.mjs app</code> then <code>node 03-theo-dau.mjs app --cross</code>. For each finding write down the source, the sink and the matching route.</li>
<li>In <code>taint.mjs</code>, add <code>{ kind: 'cmd', call: 'runner(' }</code> to <code>sinks</code> in <code>CONFIG</code> and run <code>node 05-cham-diem.mjs</code> again. Write down why "declaring the alias name too" does not last.</li>
<li>In <code>app/handlers.mjs</code>, rename the variable <code>keyword</code> and split the concatenation into two assignment lines. Predict how long the trace gets, then run it. Restore the file afterwards.</li>
<li>List the sources and sinks of one of your own projects (at least 3 of each) in <code>sast-inventory.md</code>. This feeds the custom rules in the project milestone of the <a href="/courses/devsecops/learn?lessonSlug=dso-3-6-lab">chapter 3 lab</a>.</li>
</ol><p><strong>Done when:</strong> step 1 has 5 rows matching 5 findings; in step 2 the <code>qr</code> row changes from <code>FN</code> to <code>TP</code> in both taint columns; in step 3 the <code>search</code> trace gains one <code>flow</code> line and still ends at <code>sink</code>; step 4 produces the list file.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">SAST</span><span class="v">Reading code to find vulnerabilities without running the program.</span></div>
<div class="kv"><span class="k">Source</span><span class="v">Where outsider-controlled data enters.</span></div>
<div class="kv"><span class="k">Sink</span><span class="v">Where data can be understood as a command or cause harm.</span></div>
<div class="kv"><span class="k">Sanitizer</span><span class="v">A step that makes data harmless for one specific kind of sink.</span></div>
<div class="kv"><span class="k">Taint tracking</span><span class="v">Carrying a "dirty" mark with a value from source to sink.</span></div>
<div class="kv"><span class="k">AST</span><span class="v">The structure of code that tools analyse instead of raw text.</span></div>
<div class="kv"><span class="k">False positive / false negative</span><span class="v">Alarm with no bug / silence with a bug.</span></div>
<div class="kv"><span class="k">Linter</span><span class="v">Catches bad habits and quality problems, narrow scope.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>SAST reads code without running it and only knows the sources, sinks and sanitizers its rules contain.</li>
<li>Line-by-line matching misses strings built elsewhere; data-flow tracing gives you a trace to verify.</li>
<li>Crossing function boundaries catches more but costs more, and depends on the tool and its paid tiers.</li>
<li>False alarms come from approximation (such as not reading an <code>if</code>); misses come from aliases, dynamic calls, missing code and wrong configuration.</li>
<li>Linters and SAST complement each other; permission bugs need tests and human review.</li>
<li>"0 findings" is not proof of safety: test the scanner with planted bugs and know what it actually read.</li>
</ul>

<a class="link-card" href="https://codeql.github.com/docs/writing-codeql-queries/about-data-flow-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">CodeQL — About data flow analysis</span><span class="lc-sub">Local and global data flow, taint tracking, and why analysis is hard.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/data-flow/data-flow-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Data-flow analysis overview</span><span class="lc-sub">The list of design limits: read it to know what the tool does NOT promise.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/data-flow/taint-mode" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Taint analysis</span><span class="lc-sub">Sources, sinks, sanitizers and propagators written as real rules.</span></span>
</a>
<a class="link-card" href="https://community.owasp.org/Source_Code_Analysis_Tools" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP — Source Code Analysis Tools</span><span class="lc-sub">Strengths and weaknesses of SAST, plus a tool list.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">The official description of CVE-2021-44228 and the fixed versions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · SAST hoạt động thế nào</span>
<h2>SAST không hiểu ứng dụng của bạn: nó lần theo đường đi của dữ liệu</h2>
<p class="lead">Một máy quét đọc mã mà không chạy thì tìm ra SQL injection bằng cách nào, vì sao lại kêu nhầm, và vì sao im lặng trước lỗ hổng rõ ràng? Học xong bạn đọc được một vệt source → sink, tự viết được một máy quét tí hon, và biết báo cáo "0 cảnh báo" KHÔNG chứng minh điều gì.</p>

<h3>Thầy giáo chấm bài mà không chạy thử</h3>
<p><strong>SAST</strong> (Static Application Security Testing, kiểm thử bảo mật tĩnh) là máy đọc mã nguồn để tìm lỗi bảo mật mà không chạy chương trình. Hãy nghĩ tới thầy giáo đọc bài thi lập trình trên giấy: thầy thấy được "chỗ này chia cho một biến có thể bằng 0", nhưng không biết lúc chạy thật biến đó nhận giá trị gì.</p>
<p>Hai họ hàng hay bị nhầm với nó. <strong>DAST</strong> (kiểm thử động) gõ cửa ứng dụng đang chạy bằng request thật. <strong>SCA</strong> (phân tích thành phần) soi thư viện bạn tải về, không soi mã bạn viết. Chương này chỉ nói về mã bạn viết.</p>
<table><thead><tr><th></th><th>SAST</th><th>DAST</th><th>SCA</th></tr></thead><tbody>
<tr><td>Nhìn vào</td><td>Mã nguồn</td><td>Ứng dụng đang chạy</td><td>Danh sách thư viện</td></tr>
<tr><td>Cần chạy app?</td><td>Không</td><td>Có</td><td>Không</td></tr>
<tr><td>Chỉ ra được</td><td>Tệp và dòng</td><td>Request gây lỗi</td><td>Gói và phiên bản</td></tr>
<tr><td>Học ở</td><td>Chương 3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-6-1-zap">Chương 6</a></td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Chương 4</a></td></tr>
</tbody></table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bảo mật web 1.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a> và <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>: injection xảy ra khi dữ liệu người dùng bị hiểu thành lệnh (SQL hoặc shell), vá bằng cách tách dữ liệu khỏi lệnh; và có những công cụ quét như Semgrep, CodeQL. Bài này không dạy lại lỗ hổng. Bài này mở nắp máy quét ra xem bên trong.</p></div>

<h3>Source → sink: bốn chữ cần nhớ</h3>
<p>Liên tưởng tới hệ thống nước. Nước bẩn chảy vào ở một đầu nguồn. Nó đi qua ống. Nếu tới được vòi uống mà chưa qua máy lọc thì có người đau bụng. SAST theo luồng dữ liệu làm đúng việc dò ống đó.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Source (nguồn bẩn)</span><span class="lz-t">req.query.get('q')</span><span class="lz-d">Nơi dữ liệu do người ngoài điều khiển đi vào chương trình.</span></div>
<div class="lz-step"><span class="lz-k">Propagator (chỗ lan truyền)</span><span class="lz-t">const sql = "…" + keyword</span><span class="lz-d">Gán biến, nối chuỗi, truyền vào hàm: độ bẩn đi theo giá trị.</span></div>
<div class="lz-step"><span class="lz-k">Sanitizer (bộ lọc sạch)</span><span class="lz-t">Number(…)</span><span class="lz-d">Bước biến dữ liệu thành vô hại cho một loại đích. Có thì vệt dừng.</span></div>
<div class="lz-step"><span class="lz-k">Sink (đích nguy hiểm)</span><span class="lz-t">db.prepare(sql)</span><span class="lz-d">Nơi chuỗi được hiểu thành lệnh: SQL, shell, đường dẫn tệp, HTML.</span></div></div>
<p><strong>Taint tracking</strong> (theo dấu dữ liệu bẩn) là đánh dấu "bẩn" cho giá trị lấy từ source, mang dấu đó đi theo mọi phép gán, và báo khi một giá trị còn dấu chạm vào sink. Một <strong>luật</strong> SAST kiểu này gồm đúng ba danh sách: source, sink, sanitizer.</p>
<p>Điều quan trọng nhất của cả bài: <strong>máy chỉ biết những gì có trong ba danh sách đó</strong>. Hàm nào không được khai là source thì dữ liệu của nó được coi là sạch. Hàm nào không được khai là sink thì dữ liệu bẩn chảy vào đó không ai kêu.</p>
<p>Ngoài ba danh sách còn có <strong>cách bộ máy tự đoán dấu bẩn đi thế nào</strong>, ví dụ đi qua một hàm lạ thì còn bẩn hay đã sạch. Mỗi công cụ đoán một kiểu, và bạn sẽ thấy ở dưới một giả định như vậy đổi hẳn kết quả.</p>

<h3>Từ tìm chữ tới theo dấu: bốn mức nhìn</h3>
<p>Không phải công cụ nào cũng nhìn sâu như nhau. Mức càng sâu càng tốn thời gian và càng cần hiểu ngôn ngữ.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mức 1 · Chữ</span><span class="lz-v">Tìm chuỗi hoặc biểu thức chính quy trên từng dòng. Nhanh, không biết đâu là mã, đâu là chú thích.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 2 · Cây cú pháp (AST)</span><span class="lz-v">Mã được phân tích thành cây: "lời gọi hàm prepare có tham số là phép cộng". Xuống dòng hay đổi khoảng trắng không làm máy lạc.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 3 · Luồng trong một hàm</span><span class="lz-v">Biết biến sql ở dòng 12 mang giá trị tạo ở dòng 11, từ dữ liệu đọc ở dòng 10.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 4 · Luồng xuyên hàm, xuyên tệp</span><span class="lz-v">Đi theo tham số vào hàm khác. Mạnh hơn, chậm và tốn bộ nhớ hơn.</span></div></div>
<p><strong>AST</strong> (Abstract Syntax Tree, cây cú pháp trừu tượng) là bản vẽ cấu trúc của mã, giống sơ đồ câu "chủ ngữ — vị ngữ" của môn ngữ văn. Tài liệu CodeQL gọi mức 3 là <em>local data flow</em> và mức 4 là <em>global data flow</em>, và nói mức 4 thường tốn thời gian, năng lượng hơn. Tài liệu Semgrep nói bản cộng đồng phân tích trong phạm vi một hàm, còn xuyên hàm là tính năng bản Pro (đọc lúc soạn bài, tháng 12/2026; kiểm lại trang chính thức vì giới hạn này có thể đổi).</p>

<h3>Chạy thử: một LabFlow có lỗi thật</h3>
<p>Bạn cần Node 22.18 trở lên (cùng mức với <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>); trên Windows chạy trong WSL vì demo gọi lệnh shell. Node 22 có thể in thêm cảnh báo <code>ExperimentalWarning</code> cho <code>node:sqlite</code>. Không cần <code>npm install</code>; demo công cụ thật ở giữa bài cần thêm actionlint và shellcheck (cài ở bài dựng lab). Mọi output dưới đây lấy từ máy soạn (macOS arm64, Node 26.8.1, actionlint 1.7.12, shellcheck 0.11.0).</p>
<pre><code class="language-bash">mkdir -p dso31/app dso31/app-fixed dso31/ci
cd dso31</code></pre>
<p>Mọi tệp bên dưới lưu đúng tên trong <code>dso31</code>, và mọi lệnh gõ khi đang đứng ở đó. LabFlow (dự án đặt phòng lab, mượn thiết bị của khoá) ở đây có tám route. Lưu thành <code>app/handlers.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini — CỐ Ý có lỗi. Chỉ chạy trên máy mình, không đưa lên máy chủ thật.
import { execSync } from 'node:child_process';
import { findLoansByOwner } from './repo.mjs';

const TABLE = 'equipment';
const runners = { sh: execSync };
const escapeHtml = (s) =&gt; s.replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;').replaceAll('"', '&amp;quot;').replaceAll("'", '&amp;#39;');

export function search(db, req) {
  const keyword = req.query.get('q');
  const sql = "SELECT name FROM equipment WHERE hidden = 0 AND name LIKE '%" + keyword + "%'";
  return db.prepare(sql).all();
}

export function floor(db, req) {
  const n = escapeHtml(req.query.get('n'));
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 AND floor = ' + n).all();
}

export function owner(db, req) {
  const who = req.query.get('owner');
  return findLoansByOwner(db, who);
}

export function label(db, req) {
  const code = req.query.get('code');
  return execSync('echo LABEL ' + code).toString().trim();
}

export function qr(db, req) {
  const code = req.query.get('code');
  const runner = runners.sh;
  return runner('echo QR ' + code).toString().trim();
}

export function count(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
}

export function sort(db, req) {
  const column = req.query.get('by');
  if (!['name', 'floor'].includes(column)) return [];
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 ORDER BY ' + column).all();
}

export function loan(db, req) {
  const id = Number(req.query.get('id'));
  return db.prepare('SELECT owner, note FROM loans WHERE id = ?').get(id);
}</code></pre>
<p>Và <code>app/repo.mjs</code>, tầng truy vấn dữ liệu nằm ở tệp riêng như trong dự án thật:</p>
<pre><code class="language-javascript">export function findLoansByOwner(db, name) {
  return db.prepare("SELECT owner, note FROM loans WHERE owner = '" + name + "'").all();
}</code></pre>
<p>Trước khi hỏi máy quét, phải tự biết đáp án. <code>01-tan-cong.mjs</code> bật app trên <code>127.0.0.1:20360</code> rồi gửi từng cặp request lành và độc. Chỉ tấn công app của chính mình, trên máy mình.</p>
<pre><code class="language-javascript">// Bật app trên 127.0.0.1, gửi request bình thường rồi request độc, in kết quả, tự tắt.
// Dùng: node 01-tan-cong.mjs app   |   node 01-tan-cong.mjs app-fixed
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const dir = process.argv[2] ?? 'app';
const handlers = await import(&#96;./&#36;{dir}/handlers.mjs&#96;);

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE equipment (name TEXT, floor INTEGER, hidden INTEGER);
  INSERT INTO equipment VALUES ('oscilloscope', 3, 0), ('soldering iron', 4, 0), ('master key', 1, 1);
  CREATE TABLE loans (id INTEGER PRIMARY KEY, user_id INTEGER, owner TEXT, note TEXT);
  INSERT INTO loans VALUES (1, 1, 'an', 'IoT kit'), (2, 2, 'binh', 'private note of binh');
&#96;);

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    const handler = handlers[url.pathname.slice(1)];
    // Đăng nhập GIẢ: mọi request đều là user số 1 ("an").
    const result = handler(db, { query: url.searchParams, userId: 1 });
    res.end(JSON.stringify(result ?? 'not found'));
  } catch {
    res.statusCode = 500;
    res.end('error');
  }
});

const requests = [
  ['search', { q: 'osc' }], ['search', { q: "' OR hidden = 1 --" }],
  ['floor', { n: '3' }], ['floor', { n: '3 OR 1=1' }],
  ['owner', { owner: 'an' }], ['owner', { owner: "' OR '1'='1" }],
  ['owner', { owner: 'binh' }],
  ['label', { code: 'A1' }], ['label', { code: 'A1; echo INJECTED' }],
  ['qr', { code: 'Q1; echo INJECTED' }],
  ['sort', { by: 'name; DROP TABLE loans' }],
  ['loan', { id: '2' }],
];

await new Promise((ok) =&gt; server.listen(20360, '127.0.0.1', ok));
try {
  console.log(&#96;app: &#36;{dir}&#96;);
  for (const [route, params] of requests) {
    const url = &#96;http://127.0.0.1:20360/&#36;{route}?&#36;{new URLSearchParams(params)}&#96;;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const shown = Object.entries(params).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ');
    console.log(&#96;/&#36;{route.padEnd(6)} &#36;{shown.padEnd(29)} &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
}</code></pre>
<pre><code class="language-bash">node 01-tan-cong.mjs app</code></pre>
<div class="out">app: app
/search q=osc                         200 [{"name":"oscilloscope"}]
/search q=' OR hidden = 1 --          200 [{"name":"oscilloscope"},{"name":"soldering iron"},{"name":"master key"}]
/floor  n=3                           200 [{"name":"oscilloscope"}]
/floor  n=3 OR 1=1                    200 [{"name":"oscilloscope"},{"name":"soldering iron"},{"name":"master key"}]
/owner  owner=an                      200 [{"owner":"an","note":"IoT kit"}]
/owner  owner=' OR '1'='1             200 [{"owner":"an","note":"IoT kit"},{"owner":"binh","note":"private note of binh"}]
/owner  owner=binh                    200 [{"owner":"binh","note":"private note of binh"}]
/label  code=A1                       200 "LABEL A1"
/label  code=A1; echo INJECTED        200 "LABEL A1&#92;nINJECTED"
/qr     code=Q1; echo INJECTED        200 "QR Q1&#92;nINJECTED"
/sort   by=name; DROP TABLE loans     200 []
/loan   id=2                          200 {"owner":"binh","note":"private note of binh"}</div>
<p>Đọc kết quả: thiết bị ẩn <code>master key</code> lộ ra (SQL injection); <code>INJECTED</code> xuất hiện nghĩa là chữ người dùng gõ đã được shell chạy như một lệnh; route <code>loan</code> trả ghi chú riêng của người khác cho user "an", và <code>owner=binh</code> cũng vậy dù không có ký tự độc nào. Tức <code>owner</code> có <strong>hai lỗi</strong>: injection, và không kiểm người hỏi có quyền xem hay không. Còn <code>sort</code> trả <code>[]</code>: trông đáng sợ trong mã nhưng danh sách cho phép đã chặn. <code>count</code> chỉ nối một hằng số. Đáp án: <strong>sáu hàm có lỗi, hai hàm sạch</strong>.</p>

<h3>Máy quét 1: so mẫu trên từng dòng</h3>
<p><code>02-grep.mjs</code> chỉ có một luật: "gọi <code>prepare</code> hoặc <code>execSync</code> mà cùng dòng có nối chuỗi". Đây là mô phỏng mức 1.</p>
<pre><code class="language-javascript">// Máy quét MẪU (mô phỏng): soi từng dòng, không biết dữ liệu từ đâu tới.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'app';
// "Gọi prepare/execSync và trên cùng dòng có phép nối chuỗi"
const RULE = /(&#92;.prepare|execSync)&#92;(.*(&#92;+|&#92;$&#92;{)/;

export function grepScan(folder) {
  const found = [];
  for (const file of ['handlers.mjs', 'repo.mjs']) {
    let fn = '';
    fs.readFileSync(path.join(here, folder, file), 'utf8').split('&#92;n').forEach((line, i) =&gt; {
      fn = line.match(/^export function (&#92;w+)/)?.[1] ?? fn;
      if (RULE.test(line)) found.push({ file, line: i + 1, fn, text: line.trim() });
    });
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('MÔ PHỎNG (không phải Semgrep/CodeQL thật) — so mẫu trên từng dòng');
  const found = grepScan(dir);
  for (const f of found) console.log(&#96;&#36;{f.file}:&#36;{f.line} [&#36;{f.fn}] &#36;{f.text.slice(0, 62)}&#96;);
  console.log(&#96;=&gt; &#36;{found.length} cảnh báo&#96;);
  process.exitCode = found.length ? 1 : 0;
}</code></pre>
<pre><code class="language-bash">node 02-grep.mjs app</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — so mẫu trên từng dòng
handlers.mjs:17 [floor] return db.prepare('SELECT name FROM equipment WHERE hidden = 0
handlers.mjs:27 [label] return execSync('echo LABEL ' + code).toString().trim();
handlers.mjs:37 [count] return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
handlers.mjs:43 [sort] return db.prepare('SELECT name FROM equipment WHERE hidden = 0
repo.mjs:2 [findLoansByOwner] return db.prepare("SELECT owner, note FROM loans WHERE owner =
=&gt; 5 cảnh báo</div>
<p>Nhìn kỹ. <code>search</code> <strong>không có trong danh sách</strong> dù lỗ rõ ràng: chuỗi được nối ở dòng này, chạy ở dòng khác. <code>count</code> bị báo dù chỉ nối hằng số. Máy không hỏi "giá trị này từ đâu tới", nên cả hai loại sai đều xảy ra.</p>

<h3>Máy quét 2: theo dấu dữ liệu bẩn</h3>
<p><code>taint.mjs</code> là một bộ máy khoảng trăm dòng. Đọc theo ba khối: <code>CONFIG</code> (ba danh sách source, sink, sanitizer), <code>taintOf</code> (một biểu thức có bẩn không), và <code>walk</code> (đi từng dòng của hàm). Nó <strong>không phải</strong> công cụ thật: không dựng AST, chỉ hiểu một mẩu rất nhỏ của JavaScript.</p>
<pre><code class="language-javascript">// Máy theo dấu dữ liệu bẩn tí hon (MÔ PHỎNG). Chỉ hiểu: mỗi câu lệnh một dòng,
// "export function", gán biến, gọi hàm. Không đọc if, vòng lặp, object, callback.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const CONFIG = {
  source: /req&#92;.query&#92;.get&#92;(/,                       // dữ liệu bẩn vào từ đây
  sinks: [{ kind: 'sql', call: '.prepare(' }, { kind: 'cmd', call: 'execSync(' }],
  sanitizers: { Number: ['sql', 'cmd', 'html'], escapeHtml: ['html'] }, // sạch cho loại sink NÀO
};

// Bỏ nội dung chuỗi (chữ trong nháy không phải biến), giữ phần &#36;{...} của template
const strip = (code) =&gt; code
  .replace(/&#96;(?:&#92;&#92;.|[^&#96;&#92;&#92;])*&#96;/g, (t) =&gt; [...t.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)].map((m) =&gt; m[1]).join('+') || '""')
  .replace(/'(?:&#92;&#92;.|[^'&#92;&#92;])*'|"(?:&#92;&#92;.|[^"&#92;&#92;])*"/g, '""')
  .replace(/&#92;/&#92;/.*$/, '');

// Lấy phần trong ngoặc, bắt đầu ngay sau dấu "("
function inside(code, start) {
  let depth = 1;
  let i = start;
  for (; i &lt; code.length &amp;&amp; depth &gt; 0; i++) depth += code[i] === '(' ? 1 : code[i] === ')' ? -1 : 0;
  return code.slice(start, i - 1);
}

// Biểu thức này có bẩn không? Trả null (sạch) hoặc { trace, cleanFor }
function taintOf(expr, vars, config, maps) {
  for (const m of maps) if (expr.startsWith(&#96;&#36;{m}.get(&#96;)) return null; // GIẢ ĐỊNH của mô phỏng: Map khai đầu tệp chỉ chứa giá trị mình viết
  for (const [name, kinds] of Object.entries(config.sanitizers)) {
    if (expr.startsWith(&#96;&#36;{name}(&#96;)) {
      const t = taintOf(inside(expr, name.length + 1), vars, config, maps);
      return t &amp;&amp; { ...t, cleanFor: [...t.cleanFor, ...kinds] };
    }
  }
  if (config.source.test(expr)) return { trace: [], cleanFor: [] };
  for (const [name] of expr.matchAll(/(?&lt;![.&#92;w$])[A-Za-z_$][&#92;w$]*/g)) if (vars.has(name)) return vars.get(name);
  return null;
}

export function load(folder) {
  const fns = new Map();
  const maps = [];
  for (const file of ['handlers.mjs', 'repo.mjs']) {
    let current = null;
    fs.readFileSync(path.join(here, folder, file), 'utf8').split('&#92;n').forEach((text, i) =&gt; {
      const map = text.match(/^const (&#92;w+) = new Map&#92;(/);
      if (map) maps.push(map[1]);
      const head = text.match(/^export function (&#92;w+)&#92;(([^)]*)&#92;)/);
      if (head) current = { name: head[1], file, params: head[2].split(',').map((p) =&gt; p.trim()), body: [] };
      else if (text === '}' &amp;&amp; current) { fns.set(current.name, current); current = null; }
      else if (current) current.body.push({ line: i + 1, text: text.trim() });
    });
  }
  return { fns, maps };
}

export function scan(folder, { cross = false, config = CONFIG } = {}) {
  const { fns, maps } = load(folder);
  const findings = [];

  function walk(fn, vars, depth) {
    for (const { line, text } of fn.body) {
      const code = strip(text);
      const step = (t, role) =&gt; ({ ...t, trace: [...t.trace, { role, at: &#96;&#36;{fn.file}:&#36;{line}&#96;, text }] });

      // 1) gán biến: độ bẩn đi theo
      const assign = code.match(/^(?:const |let )?(&#92;w+) = (.*?);?$/);
      if (assign) {
        const t = taintOf(assign[2], vars, config, maps);
        if (t) vars.set(assign[1], step(t, t.trace.length ? 'flow' : 'source'));
        else vars.delete(assign[1]);
      }
      // 2) tới sink chưa?
      for (const sink of config.sinks) {
        const at = code.indexOf(sink.call);
        if (at &lt; 0) continue;
        const t = taintOf(inside(code, at + sink.call.length), vars, config, maps);
        if (t &amp;&amp; !t.cleanFor.includes(sink.kind)) findings.push({ kind: sink.kind, fn: fn.name, ...step(t, 'sink') });
      }
      // 3) đi xuyên sang hàm khác của dự án (chỉ khi bật cross)
      if (!cross || depth &gt; 4) continue;
      for (const call of code.matchAll(/(?&lt;![.&#92;w$])(&#92;w+)&#92;(/g)) {
        const callee = fns.get(call[1]);
        if (!callee) continue;
        const args = inside(code, call.index + call[0].length).split(',');
        const inner = new Map();
        args.forEach((a, k) =&gt; {
          const t = taintOf(a.trim(), vars, config, maps);
          if (t) inner.set(callee.params[k], step(t, 'call'));
        });
        if (inner.size) walk(callee, inner, depth + 1);
      }
    }
  }

  // Hàm nào cũng được đi qua một lần, các biến lúc đầu coi là sạch
  for (const fn of fns.values()) walk(fn, new Map(), 0);
  return findings;
}

export function print(findings) {
  for (const f of findings) {
    console.log(&#96;[&#36;{f.kind}] &#36;{f.fn}()&#96;);
    for (const s of f.trace) console.log(&#96;   &#36;{s.role.padEnd(6)} &#36;{s.at.padEnd(16)} &#36;{s.text.slice(0, 52)}&#96;);
  }
  console.log(&#96;=&gt; &#36;{findings.length} cảnh báo&#96;);
}</code></pre>
<p>Và tệp chạy, <code>03-theo-dau.mjs</code>:</p>
<pre><code class="language-javascript">// Dùng: node 03-theo-dau.mjs &lt;thư mục&gt; [--cross]
import { scan, print } from './taint.mjs';

const dir = process.argv[2] ?? 'app';
const cross = process.argv.includes('--cross');
console.log('MÔ PHỎNG (không phải Semgrep/CodeQL thật) — source → sink');
console.log(&#96;thư mục: &#36;{dir} | đi xuyên hàm: &#36;{cross ? 'có' : 'không'}&#96;);
const findings = scan(dir, { cross });
print(findings);
process.exitCode = findings.length ? 1 : 0;</code></pre>
<p>Trước hết chỉ theo dấu trong từng hàm (mức 3):</p>
<pre><code class="language-bash">node 03-theo-dau.mjs app</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — source → sink
thư mục: app | đi xuyên hàm: không
[sql] search()
   source handlers.mjs:10  const keyword = req.query.get('q');
   flow   handlers.mjs:11  const sql = "SELECT name FROM equipment WHERE hidden
   sink   handlers.mjs:12  return db.prepare(sql).all();
[sql] floor()
   source handlers.mjs:16  const n = escapeHtml(req.query.get('n'));
   sink   handlers.mjs:17  return db.prepare('SELECT name FROM equipment WHERE 
[cmd] label()
   source handlers.mjs:26  const code = req.query.get('code');
   sink   handlers.mjs:27  return execSync('echo LABEL ' + code).toString().tri
[sql] sort()
   source handlers.mjs:41  const column = req.query.get('by');
   sink   handlers.mjs:43  return db.prepare('SELECT name FROM equipment WHERE 
=&gt; 4 cảnh báo</div>
<p>Khác biệt lớn nhất so với máy quét 1 là <strong>vệt</strong> (trace): bạn thấy dữ liệu vào ở đâu, đi qua đâu, chạm đâu. <code>search</code> đã bị bắt, <code>count</code> đã im. Nhưng <code>owner</code> biến mất: trong <code>handlers.mjs</code> nó chỉ gọi một hàm, còn trong <code>repo.mjs</code> thì tham số <code>name</code> không có source nào. Bật đi xuyên hàm (mức 4):</p>
<pre><code class="language-bash">node 03-theo-dau.mjs app --cross</code></pre>
<div class="out">…
[sql] findLoansByOwner()
   source handlers.mjs:21  const who = req.query.get('owner');
   call   handlers.mjs:22  return findLoansByOwner(db, who);
   sink   repo.mjs:2       return db.prepare("SELECT owner, note FROM loans WHE
…</div>
<p>Vệt giờ nối hai tệp: <code>source</code> ở <code>handlers.mjs:21</code>, <code>call</code> ở dòng 22, <code>sink</code> ở <code>repo.mjs:2</code>. Tổng thành 5 cảnh báo. Khi đọc cảnh báo thật trên công cụ thật, hãy luôn đọc vệt theo thứ tự đó trước khi kết luận.</p>

<h3>Chấm điểm: báo đúng, báo giả, bỏ sót</h3>
<p>Nhắc từ <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>: TP là báo đúng, FP (false positive) là báo giả, FN (false negative) là bỏ sót, TN là im đúng. <code>05-cham-diem.mjs</code> so ba máy quét với đáp án:</p>
<pre><code class="language-javascript">// Chấm ba máy quét tí hon bằng "đáp án" do người viết app khai ra.
import { grepScan } from './02-grep.mjs';
import { scan } from './taint.mjs';

// true = hàm có lỗ hổng thật (đã chứng minh bằng 01-tan-cong.mjs)
const TRUTH = { search: true, floor: true, owner: true, label: true, qr: true, loan: true, count: false, sort: false };
// grep và taint báo ở nơi chứa sink; quy findLoansByOwner về route owner
const route = (fn) =&gt; (fn === 'findLoansByOwner' ? 'owner' : fn);

const tools = {
  grep: grepScan('app'),
  'taint-local': scan('app'),
  'taint-cross': scan('app', { cross: true }),
};
const hits = Object.fromEntries(Object.entries(tools).map(([n, f]) =&gt; [n, new Set(f.map((x) =&gt; route(x.fn)))]));

console.log('MÔ PHỎNG — chấm trên 8 hàm của app mẫu (TP đúng, FP giả, FN sót, TN im đúng)');
console.log('route   thật?  ' + Object.keys(tools).map((n) =&gt; n.padEnd(12)).join(''));
const total = Object.fromEntries(Object.keys(tools).map((n) =&gt; [n, { TP: 0, FP: 0, FN: 0, TN: 0 }]));
for (const [name, real] of Object.entries(TRUTH)) {
  const cells = Object.keys(tools).map((tool) =&gt; {
    const v = hits[tool].has(name) ? (real ? 'TP' : 'FP') : real ? 'FN' : 'TN';
    total[tool][v]++;
    return v.padEnd(12);
  });
  console.log(&#96;&#36;{name.padEnd(8)}&#36;{(real ? 'lỗi' : 'sạch').padEnd(7)}&#36;{cells.join('')}&#96;);
}
for (const [tool, t] of Object.entries(total)) console.log(&#96;&#36;{tool.padEnd(12)} TP=&#36;{t.TP} FP=&#36;{t.FP} FN=&#36;{t.FN} TN=&#36;{t.TN}&#96;);</code></pre>
<pre><code class="language-bash">node 05-cham-diem.mjs</code></pre>
<div class="out">MÔ PHỎNG — chấm trên 8 hàm của app mẫu (TP đúng, FP giả, FN sót, TN im đúng)
route   thật?  grep        taint-local taint-cross 
search  lỗi    FN          TP          TP          
floor   lỗi    TP          TP          TP          
owner   lỗi    TP          FN          TP          
label   lỗi    TP          TP          TP          
qr      lỗi    FN          FN          FN          
loan    lỗi    FN          FN          FN          
count   sạch   FP          TN          TN          
sort    sạch   FP          FP          FP          
grep         TP=3 FP=2 FN=3 TN=0
taint-local  TP=3 FP=1 FN=3 TN=1
taint-cross  TP=4 FP=1 FN=2 TN=1</div>
<p>Đây là điểm trên <strong>tám hàm do tôi cố ý viết</strong>, không phải đánh giá một công cụ nào. Điều rút ra là hình dạng của sai số: theo dấu tốt hơn so chữ, đi xuyên hàm bắt thêm một lỗi, nhưng vẫn còn một FP và hai FN.</p>
<p>Bảng này chấm theo <strong>hàm</strong>, không theo lỗi. Ô <code>TP</code> của <code>owner</code> chỉ nghĩa là máy đã kêu ở hàm đó, vì lỗi injection. Lỗi thiếu kiểm quyền trong cùng hàm không máy nào thấy, và bảng không hiện ra chỗ sót này.</p>

<h3>Vì sao SAST báo giả</h3>
<p><code>sort</code> bị cả ba máy báo, dù đã chứng minh là an toàn. Lý do: máy thấy <code>column</code> từ source chảy vào sink, nhưng <strong>không đọc dòng <code>if</code></strong>. Tài liệu Semgrep ghi thẳng công cụ của họ không phân biệt theo nhánh đường đi (<em>no path sensitivity</em>) và người dùng nên chờ đợi cả báo giả lẫn bỏ sót.</p>
<p>Sâu xa hơn: muốn biết chính xác một chương trình bất kỳ sẽ làm gì khi chạy, chỉ bằng cách đọc nó, là bài toán không giải được trọn vẹn (khoa học máy tính gọi nhóm kết quả này là định lý Rice). Nên công cụ nào cũng phải <strong>đoán gần đúng</strong>: đoán rộng thì nhiều báo giả, đoán hẹp thì nhiều bỏ sót. Giống chuông báo cháy: nhạy quá thì khói bánh mì cũng kêu, chai quá thì cháy thật cũng im.</p>
<p>Với <code>sort</code> có hai cách xử lý. Tắt cảnh báo kèm lý do (<a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">bài 3.5</a>). Hoặc viết lại để chuỗi người dùng gửi <strong>không bao giờ được ghép vào câu lệnh</strong>: chuỗi đó chỉ dùng để tra, còn thứ được ghép là tên cột do mình viết sẵn trong một <code>Map</code>. Bản vá ở cuối làm theo cách này:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Người dùng gửi</span><span class="lz-t">by=floor</span><span class="lz-d">Chuỗi bẩn, chỉ dùng làm khoá để tra.</span></div>
<div class="lz-step"><span class="lz-k">Bảng của mình</span><span class="lz-t">SORT_COLUMNS.get(…)</span><span class="lz-d">Trả giá trị mình viết sẵn, hoặc undefined nếu khoá lạ.</span></div>
<div class="lz-step"><span class="lz-k">Câu lệnh SQL</span><span class="lz-t">ORDER BY floor</span><span class="lz-d">Chữ được ghép đến từ mã nguồn, không đến từ request.</span></div></div>
<div class="callout warn"><p><strong>An toàn hơn là một chuyện, máy quét hết báo là chuyện khác.</strong> Máy tí hon im với bản vá chỉ vì <code>taint.mjs</code> viết cứng một giả định: mọi <code>.get(…)</code> trên một <code>Map</code> khai ở đầu tệp đều sạch. Đó là luật thứ tư, nằm ngoài ba danh sách, và chỉ đúng vì <code>SORT_COLUMNS</code> là bảng hằng do mình khai. Bỏ dòng đó đi thì máy báo lại <code>sort</code> (đã thử trên bản sao). Ngược lại, nếu một <code>Map</code> như vậy chứa dữ liệu người dùng, ví dụ <code>CACHE.set('by', req.query.get('by'))</code> rồi <code>CACHE.get('by')</code>, máy vẫn coi là sạch: thành <strong>bỏ sót</strong> (cũng đã thử: 0 cảnh báo).</p><p>Công cụ thật có thể vẫn báo mẫu này. Tài liệu Semgrep ghi taint mode mặc định cho dấu bẩn đi từ tham số qua một lời gọi hàm mà nó không biết bên trong ra tới kết quả (tuỳ chọn <code>taint_assume_safe_functions</code> mặc định là <code>false</code>), nên <code>SORT_COLUMNS.get(req.query.get('by'))</code> có thể vẫn bị coi là bẩn. Công cụ và bộ luật bạn dùng có hiểu mẫu này hay không thì phải chạy mới biết.</p></div>

<h3>Vì sao SAST bỏ sót</h3>
<p>Bốn chỗ vệt có thể đứt:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Không nhận ra source</div><div class="lz-nsub">Framework lạ, hoặc dữ liệu đọc lại từ CSDL.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mất dấu giữa đường</div><div class="lz-nsub">Bí danh, gọi động, bước trung gian, hàm ở nơi máy không đọc.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không nhận ra sink</div><div class="lz-nsub">Hàm nguy hiểm chưa có trong luật, hoặc nằm trong thư viện.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Không có vệt nào</div><div class="lz-nsub">Lỗi là một phép kiểm bị thiếu, như phân quyền.</div></div></div></div>
<p><strong>Thứ nhất, bí danh và gọi động.</strong> <code>qr</code> chạy shell qua <code>runner</code>, một tên khác của <code>execSync</code>. Máy tìm đúng chữ <code>execSync(</code> nên không thấy. Công cụ thật khôn hơn nhiều, nhưng cùng một loại giới hạn: tài liệu Semgrep nói bí danh phức tạp (qua mảng, con trỏ) có thể không được phát hiện và hiệu ứng của các hàm kiểu <code>eval</code> bị bỏ qua.</p>
<p><strong>Thứ hai, lỗi nằm ở chỗ THIẾU mã.</strong> <code>loan</code> dùng tham số hoá đúng chuẩn, không có dữ liệu bẩn nào chạm sink. Lỗi là thiếu điều kiện "phiếu mượn này có phải của bạn không" (IDOR, đọc dữ liệu người khác bằng cách đổi id — xem <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bảo mật web 3.1</a>). Máy không biết quy tắc nghiệp vụ của bạn. <code>owner</code> thiếu đúng điều kiện đó: máy kêu vì chuỗi nối, nhưng nếu chỉ đổi sang tham số hoá thì cảnh báo tắt mà <code>owner=binh</code> vẫn đọc được ghi chú của người khác. OWASP cũng liệt phân quyền và xác thực vào nhóm khó tự động tìm.</p>
<p><strong>Thứ ba, khai sai sanitizer.</strong> <code>escapeHtml</code> chỉ làm sạch cho HTML: nó đổi năm ký tự <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code> thành mã thực thể, đủ cho phần chữ và giá trị thuộc tính <em>đặt trong dấu nháy</em>. Nó không đủ cho thuộc tính không có nháy, địa chỉ kiểu <code>javascript:</code> hay nội dung trong thẻ script; dự án thật nên dùng cơ chế escape của framework. Route <code>floor</code> dùng nó trước một câu SQL: vô dụng, như đã thấy ở demo tấn công. Giờ thử "dạy nhầm" máy rằng hàm này sạch cho mọi thứ:</p>
<pre><code class="language-javascript">// Cùng mã nguồn, hai cấu hình sanitizer. Một dòng cấu hình sai là một lỗ hổng biến mất khỏi báo cáo.
import { scan, CONFIG } from './taint.mjs';

const wrong = { ...CONFIG, sanitizers: { ...CONFIG.sanitizers, escapeHtml: ['sql', 'cmd', 'html'] } };

console.log('MÔ PHỎNG (không phải Semgrep/CodeQL thật) — ảnh hưởng của sanitizer');
for (const [title, config] of [['escapeHtml chỉ sạch cho html (đúng)', CONFIG], ['escapeHtml "sạch cho mọi thứ" (sai)', wrong]]) {
  const names = scan('app', { cross: true, config }).map((f) =&gt; f.fn);
  console.log(&#96;&#36;{title.padEnd(38)} &#36;{names.length} cảnh báo: &#36;{names.join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 04-cau-hinh-sai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — ảnh hưởng của sanitizer
escapeHtml chỉ sạch cho html (đúng)    5 cảnh báo: search, floor, findLoansByOwner, label, sort
escapeHtml "sạch cho mọi thứ" (sai)    4 cảnh báo: search, findLoansByOwner, label, sort</div>
<p>Lỗ hổng vẫn nguyên, chỉ báo cáo là sạch hơn. Đây là việc xảy ra khi ai đó thêm sanitizer tuỳ chỉnh để "dập cho hết cảnh báo". Thay đổi luật SAST phải được review như thay đổi mã.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy quét xanh nên mã an toàn".</strong> Xanh chỉ có nghĩa: không luật nào đang bật tìm thấy gì trong phần mã nó đọc được. Ở demo trên, hàm có lỗ thật vẫn im vì bí danh, vì thiếu kiểm quyền, hoặc vì một dòng cấu hình. Cách tránh: kiểm máy quét bằng một lỗi cài sẵn (canary) để biết nó còn sống; ghi rõ nó quét thư mục và ngôn ngữ nào; và giữ review, test phân quyền, DAST song song.</p></div>

<h3>Cùng chuyện đó với công cụ thật: actionlint và shellcheck</h3>
<p>Máy soạn không có Semgrep hay CodeQL, nhưng có hai công cụ tĩnh thật. actionlint có một phép kiểm đúng kiểu source → sink: source là dữ liệu người ngoài đặt được như tiêu đề PR, sink là khối <code>run:</code>. Lưu <code>ci/pr-title.yml</code>:</p>
<pre><code class="language-yaml">name: pr-title
on: pull_request
permissions: {}
jobs:
  direct:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "&#36;{{ github.event.pull_request.title }}"
  indirect:
    runs-on: ubuntu-24.04
    steps:
      - id: save
        env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "title=$TITLE" &gt;&gt; "$GITHUB_OUTPUT"
      - run: echo "&#36;{{ steps.save.outputs.title }}"</code></pre>
<p>Bản vá <code>ci/pr-title.fixed.yml</code> đưa mọi giá trị qua <code>env:</code>, để shell nhận nó như dữ liệu:</p>
<pre><code class="language-yaml">name: pr-title
on: pull_request
permissions: {}
jobs:
  direct:
    runs-on: ubuntu-24.04
    steps:
      - env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "$TITLE"
  indirect:
    runs-on: ubuntu-24.04
    steps:
      - id: save
        env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "title=$TITLE" &gt;&gt; "$GITHUB_OUTPUT"
      - env:
          SAVED: &#36;{{ steps.save.outputs.title }}
        run: echo "$SAVED"</code></pre>
<p><code>ci/report.sh</code> là một script nhận tên phòng từ ngoài:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -eu
room=$1
eval "echo report for $room"
mkdir -p out/$room</code></pre>
<p>Và <code>06-cong-cu-that.mjs</code> gọi hai công cụ, rồi chạy script với đầu vào độc trong một thư mục tạm:</p>
<pre><code class="language-javascript">// actionlint và shellcheck THẬT; cuối cùng chạy report.sh với đầu vào độc trong thư mục tạm.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ci = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ci');
const run = (cmd, args, cwd = ci) =&gt; {
  console.log(&#96;$ &#36;{cmd} &#36;{args.map((a) =&gt; (/[ ;]/.test(a) ? &#96;'&#36;{a}'&#96; : a)).join(' ')}&#96;);
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 10_000 });
  if (r.error) throw r.error;
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(exit &#36;{r.status})&#96;);
};

run('actionlint', ['-no-color', 'pr-title.yml']);
run('actionlint', ['-no-color', 'pr-title.fixed.yml']);
run('shellcheck', ['report.sh']);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dso31-'));
try {
  fs.copyFileSync(path.join(ci, 'report.sh'), path.join(tmp, 'report.sh'));
  run('bash', ['report.sh', 'lab301; echo INJECTED'], tmp);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 06-cong-cu-that.mjs</code></pre>
<div class="out">$ actionlint -no-color pr-title.yml
pr-title.yml:8:24: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |       - run: echo "&#36;{{ github.event.pull_request.title }}"
  |                        ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
(exit 1)
$ actionlint -no-color pr-title.fixed.yml
(exit 0)
$ shellcheck report.sh

In report.sh line 5:
mkdir -p out/$room
             ^---^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
mkdir -p out/"$room"

For more information:
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
(exit 1)
$ bash report.sh 'lab301; echo INJECTED'
report for lab301
INJECTED
(exit 0)</div>
<p>actionlint bắt được dòng 8. Nhưng job <code>indirect</code> chuyển cùng tiêu đề đó qua một <em>step output</em> rồi chèn vào <code>run:</code> — theo cách GitHub thay biểu thức vào script trước khi shell chạy, đó vẫn là tiêm lệnh, và actionlint 1.7.12 <strong>không báo</strong>. Một bỏ sót thật của một công cụ thật, vì dấu bẩn không được mang qua bước trung gian.</p>
<p>shellcheck chỉ nhắc thiếu ngoặc kép ở dòng 5, và <strong>không nói gì</strong> về <code>eval</code> ở dòng 4, nơi lệnh <code>INJECTED</code> đã thật sự chạy. shellcheck không sai: nó được làm ra để bắt lỗi viết script, không để theo dấu dữ liệu của người ngoài. Điều này dẫn tới câu hỏi tiếp theo.</p>

<h3>SAST khác linter ở đâu</h3>
<p><strong>Linter</strong> (công cụ soi lỗi viết mã) như ESLint, shellcheck bắt lỗi chất lượng và thói quen xấu: biến không dùng, thiếu ngoặc kép, so sánh lỏng. Liên tưởng: linter là người sửa chính tả, SAST là người dò xem lá thư có vô tình lộ mật khẩu két không.</p>
<table><thead><tr><th></th><th>Linter</th><th>SAST theo luồng dữ liệu</th></tr></thead><tbody>
<tr><td>Hỏi gì</td><td>Dòng này viết có ổn không?</td><td>Dữ liệu người ngoài có tới được chỗ nguy hiểm không?</td></tr>
<tr><td>Phạm vi thường gặp</td><td>Một câu lệnh, một tệp</td><td>Một hàm, có khi nhiều tệp</td></tr>
<tr><td>Kết quả</td><td>Vị trí dòng</td><td>Vị trí + vệt source → sink + loại lỗ (thường có mã CWE)</td></tr>
<tr><td>Tốc độ</td><td>Thường nhanh, chạy ngay trong editor</td><td>Thường chậm hơn, hay chạy ở PR hoặc ban đêm</td></tr></tbody></table>
<p>Ranh giới mờ dần: ESLint có luật mang màu bảo mật như <code>no-eval</code> (cấm <code>eval</code>), và có công cụ SAST như Semgrep thường được chạy ngay trong editor như một linter. <strong>CWE</strong> (Common Weakness Enumeration) là bảng mã hoá loại điểm yếu, ví dụ CWE-89 là SQL injection, CWE-78 là tiêm lệnh hệ điều hành. Đừng chọn một: chạy cả hai. Phần linter và inspection trong IDE, xem <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-4-4-cong-cu">Đọc code cũ 4.4</a>.</p>

<h3>Ngôn ngữ nào khó phân tích</h3>
<p>Câu hỏi thật là: <em>chỉ đọc mã, máy có biết lời gọi này chạy vào hàm nào không?</em> Càng nhiều thứ chỉ quyết định lúc chạy, đồ thị luồng dữ liệu càng đứt đoạn. Tài liệu CodeQL nêu các khó khăn: không tính được luồng qua thư viện không có mã nguồn, có hành vi chỉ xác định lúc chạy, bí danh, và đồ thị có thể rất lớn.</p>
<table><thead><tr><th>Ngôn ngữ / phong cách</th><th>Chỗ làm máy lạc dấu</th></tr></thead><tbody>
<tr><td>JavaScript</td><td><code>obj[name](x)</code>, <code>eval</code>, <code>import()</code> với đường dẫn là biến, sửa prototype lúc chạy, callback và middleware lồng nhau</td></tr>
<tr><td>TypeScript</td><td>Kiểu giúp biết đang gọi ai, nhưng <code>any</code>, ép kiểu <code>as</code> và việc kiểu bị xoá lúc chạy làm mất bảo đảm: <code>req.body as Booking</code> không lọc gì cả</td></tr>
<tr><td>Python, Ruby, PHP</td><td>Kiểu động, gọi theo tên, mã sinh mã</td></tr>
<tr><td>Java, C#</td><td>Kiểu tĩnh giúp nhiều, nhưng reflection, tiêm phụ thuộc và annotation (Spring) giấu đường gọi; công cụ phải có hiểu biết riêng về framework</td></tr>
<tr><td>C, C++</td><td>Con trỏ, bí danh, macro, cấu hình biên dịch</td></tr></tbody></table>
<p>Đây là so sánh định tính, không phải bảng xếp hạng. Một framework mà công cụ chưa hiểu nghĩa là nó không biết đâu là source: bạn viết route theo kiểu lạ, máy tưởng không có dữ liệu người dùng nào. Bài <a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">3.4</a> đi vào riêng Java và Spring.</p>
<p>Góc kẻ xấu, cũng là sự cố thật: <strong>Log4Shell</strong> (CVE-2021-44228, công bố 12/2021). Trang bảo mật của Apache viết: kẻ tấn công điều khiển được thông điệp log hoặc tham số log có thể khiến mã tải từ máy chủ LDAP được thực thi. Nhìn bằng bốn chữ ở trên: source là thứ người ngoài gửi vào, còn sink nằm <em>bên trong thư viện ghi log</em>. Máy chỉ đọc mã của bạn, và coi <code>logger.info(…)</code> là vô hại, sẽ không thấy gì. Bài học: SAST không thay được SCA và cập nhật thư viện (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Chương 4</a>).</p>

<h3>Vá, rồi quét lại</h3>
<p>Bản vá lưu ở <code>app-fixed/handlers.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini — bản đã vá.
import { execFileSync } from 'node:child_process';
import { findLoansByOwner } from './repo.mjs';

const TABLE = 'equipment';
const SORT_COLUMNS = new Map([['name', 'name'], ['floor', 'floor']]);

export function search(db, req) {
  const keyword = req.query.get('q');
  return db.prepare("SELECT name FROM equipment WHERE hidden = 0 AND name LIKE '%' || ? || '%'").all(keyword);
}

export function floor(db, req) {
  const n = Number(req.query.get('n'));
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 AND floor = ?').all(n);
}

export function owner(db, req) {
  const who = req.query.get('owner');
  return findLoansByOwner(db, who, req.userId);
}

export function label(db, req) {
  const code = req.query.get('code');
  return execFileSync('echo', ['LABEL', code]).toString().trim();
}

export function qr(db, req) {
  const code = req.query.get('code');
  return execFileSync('echo', ['QR', code]).toString().trim();
}

export function count(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
}

export function sort(db, req) {
  const column = SORT_COLUMNS.get(req.query.get('by'));
  if (!column) return [];
  return db.prepare('SELECT name FROM equipment WHERE hidden = 0 ORDER BY ' + column).all();
}

export function loan(db, req) {
  const id = Number(req.query.get('id'));
  return db.prepare('SELECT owner, note FROM loans WHERE id = ? AND user_id = ?').get(id, req.userId);
}</code></pre>
<p>và <code>app-fixed/repo.mjs</code>:</p>
<pre><code class="language-javascript">export function findLoansByOwner(db, name, userId) {
  return db.prepare('SELECT owner, note FROM loans WHERE owner = ? AND user_id = ?').all(name, userId);
}</code></pre>
<p>Kiểm bằng cả hai phía: gửi lại đúng các request độc, rồi quét lại.</p>
<pre><code class="language-bash">node 01-tan-cong.mjs app-fixed
node 03-theo-dau.mjs app-fixed --cross
node 02-grep.mjs app-fixed</code></pre>
<div class="out">app: app-fixed
/search q=osc                         200 [{"name":"oscilloscope"}]
/search q=' OR hidden = 1 --          200 []
/floor  n=3                           200 [{"name":"oscilloscope"}]
/floor  n=3 OR 1=1                    200 []
/owner  owner=an                      200 [{"owner":"an","note":"IoT kit"}]
/owner  owner=' OR '1'='1             200 []
/owner  owner=binh                    200 []
/label  code=A1                       200 "LABEL A1"
/label  code=A1; echo INJECTED        200 "LABEL A1; echo INJECTED"
/qr     code=Q1; echo INJECTED        200 "QR Q1; echo INJECTED"
/sort   by=name; DROP TABLE loans     200 []
/loan   id=2                          200 "not found"</div>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — source → sink
thư mục: app-fixed | đi xuyên hàm: có
=&gt; 0 cảnh báo</div>
<div class="out">MÔ PHỎNG (không phải Semgrep/CodeQL thật) — so mẫu trên từng dòng
handlers.mjs:34 [count] return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).get();
handlers.mjs:40 [sort] return db.prepare('SELECT name FROM equipment WHERE hidden = 0
=&gt; 2 cảnh báo</div>
<p>Máy theo dấu về 0, các payload thành chữ vô hại hoặc kết quả rỗng, và <code>owner=binh</code> giờ trả <code>[]</code>. Con số 0 đó có phần của giả định về <code>Map</code> đã nói ở mục báo giả; đừng mong công cụ thật chắc chắn cũng ra 0. Máy so mẫu vẫn kêu hai lần: đó là báo giả sẽ làm người ta chán nếu cổng chặn dựa trên nó. Hai điều đừng hiểu nhầm. Phần kiểm quyền của <code>loan</code> và <code>owner</code> (điều kiện <code>user_id = ?</code>) được vá nhờ <em>con người</em> đọc demo tấn công, không máy nào ở đây báo thiếu nó. Và <code>execFileSync</code> không đi qua shell nên chặn được kiểu <code>;</code>, nhưng một số chương trình vẫn hiểu tham số bắt đầu bằng <code>-</code> là tuỳ chọn, nên đầu vào vẫn cần kiểm.</p>

<h3>Chạy công cụ thật trên máy bạn</h3>
<p>Sau khi cài Semgrep theo trang chính thức, thử trên đúng hai thư mục này:</p>
<pre><code class="language-bash">semgrep scan --config p/javascript --dataflow-traces app/
semgrep scan --config p/javascript --error app-fixed/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep) — trên máy bạn, cần thấy:</strong> lệnh tải bộ quy tắc từ mạng rồi in danh sách phát hiện, nếu có; <code>--dataflow-traces</code> giải thích giá trị đi tới chỗ báo bằng cách nào; <code>--error</code> làm lệnh thoát mã 1 khi có phát hiện. Số cảnh báo tuỳ phiên bản và bộ quy tắc, có thể khác hẳn máy tí hon của bài — app mẫu dùng <code>URLSearchParams</code> trần, không phải Express, nên bộ quy tắc có thể không nhận ra source. <strong>Đạt khi:</strong> bạn lập được bảng TP/FP/FN cho tám hàm theo đúng những gì máy mình in ra.</p></div>
<p>Cách viết luật riêng và chế độ taint của Semgrep ở <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">bài 3.2</a>; CodeQL và code scanning của GitHub ở <a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">bài 3.3</a>.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Dữ liệu bẩn được lưu vào CSDL rồi hôm sau mới đọc ra ghép lệnh?</strong> Đó là injection bậc hai. Vệt bị cắt ở CSDL trừ khi luật coi dữ liệu đọc từ bảng cũng là source — mà làm vậy thì báo giả tăng.</li>
<li><strong>Dự án dùng Prisma?</strong> <code>$queryRaw</code> viết dạng tagged template thì tham số hoá; <code>$queryRawUnsafe</code> nhận một chuỗi, là sink cần có trong luật của bạn. Viết luật đó ở bài 3.2.</li>
<li><strong>Công cụ chạy xong nhanh bất thường và báo 0?</strong> Kiểm số tệp nó đã quét. Sai đường dẫn, ngôn ngữ không được hỗ trợ, hay tệp bị loại trừ đều cho ra màu xanh.</li>
<li><strong>Đồ án SWP391 của nhóm bị 200 cảnh báo ngày đầu?</strong> Đừng chặn merge ngay. Chỉ chặn lỗi mới, nợ cũ vào baseline như bài 1.3.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>SAST chạy trên PR, thường chỉ <strong>chặn</strong> phát hiện mới ở mức nghiêm trọng và độ tin cậy cao; còn lại là cảnh báo. Quét sâu chạy ở nhánh chính hoặc ban đêm.</li>
<li>Security champion (người đầu mối bảo mật trong đội, <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">bài 1.4</a>) giúp phân loại và đề xuất sửa luật hay báo nhầm.</li>
<li>Tắt cảnh báo phải có lý do, người duyệt và hạn xem lại.</li>
<li>Dự án outsourcing: khách có thể chỉ định công cụ (SonarQube, Checkmarx, Fortify…) và đòi báo cáo quét kèm bản phát hành làm bằng chứng. Đừng đẩy mã của khách lên dịch vụ quét bên ngoài khi chưa được phép.</li>
<li>Tuần đầu là intern, bạn có thể được giao: "PR này đỏ ở bước SAST, xem giúp". Việc của bạn: mở vệt, tìm source, tìm sink, xem ở giữa có gì lọc, rồi báo "thật" hay "giả" <em>kèm lý do</em>. Không tự thêm dòng tắt cảnh báo cho xanh.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct"><p>GitHub Actions của cuongthai.com hiện chạy lint và typecheck. Hai bước đó bắt lỗi viết mã và lỗi kiểu, không theo dấu dữ liệu từ request tới SQL hay shell. Máy tí hon của bài cũng cho thấy vì sao typecheck xanh không nói gì về injection: nối chuỗi người dùng vào SQL là đúng kiểu hoàn toàn.</p></div>
<p>Với một người viết mã trên một VPS, chưa cần nền tảng SAST trả phí. Đề xuất vừa sức (chưa phải việc đã làm): thêm một job Semgrep trên PR ở chế độ chỉ báo, cộng vài luật riêng cho những sink dự án thật sự dùng. Đáng nâng lên cổng chặn khi có người khác cùng viết mã, khi ứng dụng giữ dữ liệu của người dùng thật mà bạn không review kịp, hoặc khi khách hàng yêu cầu. Việc không cần chờ công cụ: tìm trong mã mọi chỗ gọi shell và SQL thô, đọc từng chỗ một.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/Fresher) "SAST khác DAST thế nào?"</strong> Trả lời mẫu: SAST đọc mã không chạy, chỉ được tệp và dòng, dùng sớm ở PR; DAST gửi request vào ứng dụng đang chạy, thấy hành vi thật kể cả cấu hình, nhưng không chỉ được dòng mã và cần môi trường. <em>Đào sâu:</em> vì sao cần cả hai? (Mỗi cái mù một vùng: SAST không thấy cấu hình lúc chạy, DAST không đi được hết đường mã.) <em>Hay sai:</em> "SAST kiểm lỗi cú pháp".</p>
<p><strong>(Intern/Fresher) "Source và sink là gì? Cho ví dụ trong Express."</strong> Trả lời mẫu: <code>req.query</code>, <code>req.body</code>, <code>req.headers</code> là source; <code>exec</code>, câu SQL thô, <code>res.send</code> với HTML là sink. <em>Đào sâu:</em> sanitizer cho HTML có dùng cho SQL được không? (Không: mỗi loại sink cần cách xử lý riêng.) <em>Hay sai:</em> coi mọi "validate" là sạch.</p>
<p><strong>(1–2 năm) "Máy quét báo SQL injection nhưng bạn nghĩ là báo giả. Làm gì?"</strong> Trả lời mẫu: đọc vệt, kiểm bộ lọc ở giữa có đúng loại không, thử viết một test với payload; nếu giả thì ưu tiên viết lại cho rõ rồi quét lại xem công cụ có hiểu không, không được thì tắt kèm lý do và người duyệt. <em>Đào sâu:</em> vì sao không tắt cả luật? (Mất luôn các lỗi thật cùng loại.) <em>Hay sai:</em> "em thấy an toàn" mà không có bằng chứng.</p>
<p><strong>(3+ năm) "Vì sao không công cụ SAST nào vừa không báo giả vừa không bỏ sót?"</strong> Trả lời mẫu: phân tích tĩnh phải xấp xỉ hành vi chạy; quyết định chính xác cho chương trình bất kỳ là không khả thi, nên chọn đánh đổi theo nhánh, bí danh, độ sâu liên hàm và thời gian. <em>Đào sâu:</em> đội bạn đo và chỉnh đánh đổi đó ra sao? (Theo dõi tỉ lệ phát hiện được sửa theo từng luật, cài lỗi mẫu để kiểm bỏ sót.) <em>Hay sai:</em> "mua công cụ tốt hơn là hết".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-tan-cong.mjs app</code> rồi <code>node 03-theo-dau.mjs app --cross</code>. Với mỗi cảnh báo, ghi ra source, sink và route tương ứng.</li>
<li>Trong <code>taint.mjs</code>, thêm <code>{ kind: 'cmd', call: 'runner(' }</code> vào <code>sinks</code> của <code>CONFIG</code>, chạy lại <code>node 05-cham-diem.mjs</code>. Ghi ra vì sao cách "khai thêm tên bí danh" không bền.</li>
<li>Trong <code>app/handlers.mjs</code>, đổi tên biến <code>keyword</code> và tách phép nối thành hai dòng gán. Đoán trước vệt sẽ dài thế nào rồi chạy. Xong thì sửa lại như cũ.</li>
<li>Liệt kê source và sink trong một dự án của bạn (ít nhất 3 mỗi loại), ghi vào <code>sast-inventory.md</code>. Đây là nguyên liệu cho luật tự viết ở mốc dự án của <a href="/courses/devsecops/learn?lessonSlug=dso-3-6-lab">lab chương 3</a>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 có 5 dòng khớp 5 cảnh báo; ở bước 2, dòng <code>qr</code> đổi từ <code>FN</code> sang <code>TP</code> ở cả hai cột taint; ở bước 3, vệt của <code>search</code> dài thêm một dòng <code>flow</code> và vẫn kết thúc ở <code>sink</code>; bước 4 có tệp danh sách.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">SAST (kiểm thử bảo mật tĩnh)</span><span class="v">Đọc mã để tìm lỗ hổng, không chạy chương trình.</span></div>
<div class="kv"><span class="k">Source (nguồn dữ liệu bẩn)</span><span class="v">Nơi dữ liệu người ngoài điều khiển đi vào.</span></div>
<div class="kv"><span class="k">Sink (đích nguy hiểm)</span><span class="v">Nơi dữ liệu có thể bị hiểu thành lệnh hoặc gây hại.</span></div>
<div class="kv"><span class="k">Sanitizer (bộ làm sạch)</span><span class="v">Bước khiến dữ liệu vô hại cho một loại sink cụ thể.</span></div>
<div class="kv"><span class="k">Taint tracking (theo dấu dữ liệu bẩn)</span><span class="v">Mang dấu "bẩn" theo giá trị từ source tới sink.</span></div>
<div class="kv"><span class="k">AST (cây cú pháp trừu tượng)</span><span class="v">Cấu trúc của mã mà công cụ phân tích thay vì đọc chữ.</span></div>
<div class="kv"><span class="k">False positive / false negative (báo giả / bỏ sót)</span><span class="v">Kêu khi không có lỗi / im khi có lỗi.</span></div>
<div class="kv"><span class="k">Linter (công cụ soi lỗi viết mã)</span><span class="v">Bắt thói quen xấu và lỗi chất lượng, phạm vi hẹp.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>SAST đọc mã không chạy, và chỉ biết những source, sink, sanitizer có trong luật.</li>
<li>So mẫu từng dòng bỏ lỡ chuỗi nối ở dòng khác; theo dấu luồng dữ liệu cho ra vệt để bạn kiểm.</li>
<li>Đi xuyên hàm bắt thêm lỗi nhưng tốn hơn, và tuỳ công cụ, tuỳ phiên bản trả phí.</li>
<li>Báo giả đến từ việc xấp xỉ (như không đọc <code>if</code>); bỏ sót đến từ bí danh, gọi động, thiếu mã và cấu hình sai.</li>
<li>Linter và SAST bổ sung nhau; lỗi phân quyền cần test và review của con người.</li>
<li>"0 cảnh báo" không phải bằng chứng an toàn: kiểm máy quét bằng lỗi cài sẵn và biết nó đã đọc gì.</li>
</ul>

<a class="link-card" href="https://codeql.github.com/docs/writing-codeql-queries/about-data-flow-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">CodeQL — About data flow analysis</span><span class="lc-sub">Local và global data flow, taint tracking, và vì sao phân tích khó.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/data-flow/data-flow-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Data-flow analysis overview</span><span class="lc-sub">Danh sách giới hạn thiết kế: đọc để biết công cụ KHÔNG hứa gì.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/data-flow/taint-mode" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Taint analysis</span><span class="lc-sub">Source, sink, sanitizer, propagator viết thành luật thật.</span></span>
</a>
<a class="link-card" href="https://community.owasp.org/Source_Code_Analysis_Tools" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP — Source Code Analysis Tools</span><span class="lc-sub">Điểm mạnh, điểm yếu của SAST và danh sách công cụ.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">Mô tả chính thức của CVE-2021-44228 và các bản đã vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Semgrep: running rule packs and writing your own rules|||3.2 — Semgrep: chạy bộ quy tắc và tự viết quy tắc",
      slug: "dso-3-2-semgrep",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy bộ p/owasp-top-ten, p/nodejs, p/java; tự viết luật cấm $queryRawUnsafe có test, luật taint, và cổng PR chỉ chặn lỗi mới mà PR khó tự nới.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Semgrep and your own rules</span>
<h2>A ten-line rule knows your project's habits better than a whole downloaded pack</h2>
<p class="lead">How do you run ready-made rule packs, write a rule that bans <code>$queryRawUnsafe</code>, decide when taint mode is needed, and block a PR only for what it newly adds? After this lesson you can write tested Semgrep rules and build a PR gate that its author cannot easily loosen.</p>

<h3>What Semgrep is, and what a rule is made of</h3>
<p><strong>Semgrep</strong> is a SAST tool (static analysis: it reads code without running it) that searches code by <em>shape</em>. Analogy: <code>grep</code> finds exact characters in a book, Semgrep finds a <em>kind of sentence</em>, even when it wraps onto another line or uses other variable names. The open-source core is <strong>Semgrep Community Edition</strong> (LGPL-2.1 licence); deeper analysis across functions and files belongs to the paid product.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Web Security 10.2</a> and <a href="/courses/prisma-orm/learn?lessonSlug=pr-10-1-bon-ham-tho">Prisma 10.1</a>: Semgrep is one of the scanners; the raw methods with <code>Unsafe</code> in the name take an SQL string, so concatenating user data into it is SQL injection. This lesson turns those facts into <strong>rules that run in the pipeline</strong>.</p></div>
<p>From <a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">lesson 3.1</a> you only need this: data-flow SAST goes from a <strong>source</strong> (where untrusted data enters) to a <strong>sink</strong> (the dangerous destination where text is treated as a command).</p>
<p>A <strong>rule</strong> is a piece of YAML. Four fields are required: <code>id</code>, <code>languages</code>, <code>severity</code> (<code>LOW</code>, <code>MEDIUM</code>, <code>HIGH</code>, <code>CRITICAL</code>), <code>message</code>; plus the part describing the shape. The older names <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code> match <code>LOW</code>, <code>MEDIUM</code>, <code>HIGH</code>.</p>
<table><thead><tr><th>Syntax</th><th>Plain meaning</th><th>Example</th></tr></thead><tbody>
<tr><td><code>$DB</code>, <code>$SQL</code></td><td><strong>Metavariable</strong>: a blank meaning "something". After <code>$</code> only UPPERCASE letters, digits and <code>_</code></td><td><code>$DB.query($SQL)</code></td></tr>
<tr><td><code>...</code></td><td>"any number of things, including none"</td><td><code>exec(...)</code></td></tr>
<tr><td><code>"..."</code></td><td>any string</td><td><code>Prisma.raw("...")</code></td></tr>
<tr><td><code>pattern-either</code></td><td>OR</td><td>two method names</td></tr>
<tr><td><code>patterns</code></td><td>AND (every child condition)</td><td>matches A but not B</td></tr>
<tr><td><code>pattern-not</code></td><td>except this case</td><td>skip fixed strings</td></tr>
<tr><td><code>pattern-inside</code></td><td>count the match only if it sits <em>inside</em> this surrounding block</td><td><code>$APP.get($PATH, ...)</code></td></tr>
<tr><td><code>pattern-not-inside</code></td><td>drop the match if it sits inside this surrounding block</td><td><code>$APP.get('/admin/report', ...)</code></td></tr></tbody></table>
<p><strong>An example of surrounding context.</strong> <code>pattern</code> asks "what does this line look like?", while <code>pattern-inside</code> also asks "<em>where</em> is it standing?". It is like the rule "no food <em>in the server room</em>, except the duty desk": the same act is right or wrong depending on the place. To limit a rule to a function, a route or a class, use these two operators inside <code>patterns</code>. Save <code>ci/alt-inside.yaml</code> (written for an Express project; kept outside <code>rules/</code> because it is only an illustration):</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-raw-unsafe-in-route
    languages: [javascript, typescript]
    severity: HIGH
    message: Route handlers must not call $queryRawUnsafe.
    patterns:
      - pattern: $DB.$queryRawUnsafe(...)
      # only counts when the call is INSIDE an Express GET route
      - pattern-inside: $APP.get($PATH, ...)
      # except the reviewed internal report route
      - pattern-not-inside: $APP.get('/admin/report', ...)</code></pre>
<table><thead><tr><th>Where the <code>$queryRawUnsafe</code> call sits</th><th>This rule</th><th>Why</th></tr></thead><tbody>
<tr><td>inside <code>app.get('/loans', …)</code></td><td>Reports</td><td>the call matches AND it is inside a GET route</td></tr>
<tr><td>inside <code>app.get('/admin/report', …)</code></td><td>Silent</td><td><code>pattern-not-inside</code> removes the reviewed route</td></tr>
<tr><td>in a function in <code>repo.mjs</code>, or inside <code>app.post(…)</code></td><td>Silent</td><td>not inside <code>$APP.get(...)</code>: narrowing the context also opens a gap</td></tr></tbody></table>
<p>The lesson's simulation (introduced below) does <strong>not understand</strong> these two keys and stops instead of guessing. Once the practice folder is set up, <code>node mini-semgrep.mjs --config ci/alt-inside.yaml src</code> prints (<code>LỖI: mô phỏng không hiểu</code> means "ERROR: the simulation does not understand"):</p>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
LỖI: mô phỏng không hiểu: pattern-inside</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep) — on your machine you should see:</strong> run <code>semgrep --validate --config ci/alt-inside.yaml</code>, then scan an Express file containing the three cases in the table. <strong>Done when:</strong> only the call in <code>/loans</code> is reported. The table is derived from the documented definitions, not from a run.</p></div>
<p>Because <code>$queryRawUnsafe</code> contains lowercase letters, by that naming rule it is <strong>not</strong> a valid metavariable. This lesson uses it as a literal method name; the pattern syntax page does not spell out how the tool treats such a name, so running the rule tests below on your machine is mandatory.</p>

<h3>Running ready-made packs: p/owasp-top-ten, p/java, p/nodejs</h3>
<p>A <strong>rule pack</strong> is a bundle of rules written by others, pulled from the <strong>Semgrep Registry</strong> (an online rule library) with the <code>p/</code> prefix. It is like buying a printed exam set: available at once, but it knows nothing about what your class gets wrong.</p>
<table><thead><tr><th>Pack</th><th>By its name, aimed at</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>p/owasp-top-ten</code></td><td>the categories of the <a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">OWASP Top 10</a></td><td>a general view of a web application</td></tr>
<tr><td><code>p/nodejs</code></td><td>Node.js code</td><td>your Express API</td></tr>
<tr><td><code>p/java</code></td><td>Java code</td><td>the Spring Boot part of LabFlow (<a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">lesson 3.4</a>)</td></tr></tbody></table>
<p>The rules inside each pack change over time, so open the pack page to see what it holds today instead of guessing from the name.</p>
<pre><code class="language-bash">pipx install semgrep          <span class="tok-comment"># or on macOS: brew install semgrep</span>
semgrep scan --config p/nodejs --config p/owasp-top-ten --metrics=off src
semgrep scan --config p/java --metrics=off --sarif-output=java.sarif backend-java/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep) — on your machine you should see:</strong> Semgrep downloads the rules, scans the given folder and prints the number of rules, the number of files scanned and the findings. Replace <code>backend-java/</code> with a real Java folder. <strong>Done when:</strong> the summary shows more than 0 files scanned; a "clean" scan of 0 files scanned nothing.</p></div>
<p>Three things to know before running it on a customer's code:</p>
<ul>
<li><strong>Exit codes.</strong> <code>semgrep scan</code> exits 0 by default even with findings. With <code>--error</code> it exits 1 when there are findings. Other codes mean the scan itself failed; per the CLI reference: <code>2</code> is a fatal error, <code>4</code> an invalid pattern, <code>5</code> unparseable YAML, <code>7</code> missing configuration.</li>
<li><strong>Data sent out.</strong> <code>--metrics</code> defaults to <code>auto</code>: metrics are sent when rules are pulled from Semgrep's server; <code>--metrics=off</code> disables them. <code>--config auto</code> also logs in to the Registry with your project URL. On a project under a confidentiality contract, ask first.</li>
<li><strong>Skipped files.</strong> The default <code>.semgrepignore</code> template excludes <code>node_modules/</code>, <code>dist/</code>, <code>test/</code>, <code>tests/</code> and more; files over 1 MB are skipped too.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the SAST job stays green for six months because <code>--error</code> is missing.</strong> Findings are still printed, but nobody opens the log of a green job. Do not "fix" a red job with <code>|| true</code> either: it also swallows "broken rule" and "rule download failed". Avoid it by deciding explicitly what blocks (<code>--error</code>) and what only reports, and plant a sample bug to see the gate can still turn red.</p></div>

<h3>Workbench: equipment loans with real bugs</h3>
<p>The authoring machine has no Semgrep, so this lesson ships <code>mini-semgrep.mjs</code>: a <strong>simulation</strong> that reads the same YAML rule files and understands a very small part of the syntax. Its output is <strong>not</strong> Semgrep output. You can retype everything with Node 22.18 or newer (Windows: use WSL, Linux running inside Windows). Program output keeps its Vietnamese labels; each is explained next to it.</p>
<pre><code class="language-bash">mkdir -p dso32/src dso32/src-fixed dso32/rules/block dso32/rules/warn dso32/tools dso32/ci
cd dso32 &amp;&amp; npm init -y &amp;&amp; npm install js-yaml@4.2.0</code></pre>
<p>Real Prisma needs a database and a code generation step, so the lesson replaces it with a tiny fake on Node's built-in SQLite. Save as <code>src/fake-prisma.mjs</code>:</p>
<pre><code class="language-javascript">// FAKE Prisma on node:sqlite, enough to see the two call styles. Not real Prisma.
import { DatabaseSync } from 'node:sqlite';

export function fakePrisma() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE loans (id INTEGER PRIMARY KEY, user_id INTEGER, room TEXT, item TEXT);
    INSERT INTO loans VALUES (1, 1, 'B201', 'iot-kit'), (2, 2, 'B305', 'drone'), (3, 2, 'B201', 'camera');
  &#96;);
  return {
    // the SQL text is taken as it is
    async $queryRawUnsafe(sql, ...params) { return db.prepare(sql).all(...params); },
    // tagged template: each interpolation becomes a "?" parameter
    async $queryRaw(strings, ...values) { return db.prepare(strings.join('?')).all(...values); },
  };
}</code></pre>
<p>The <strong>tagged template</strong> (a template literal with a function in front) is the key: <code>$queryRaw</code> receives the text and the values <em>separately</em>, while <code>$queryRawUnsafe</code> receives one already mixed string. Here are the app's five paths to SQL, in <code>src/loans.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow: equipment loans — DELIBERATELY vulnerable, run only on your own machine.
import { findByRoom } from './repo.mjs';

export async function search(prisma, req) {
  const keyword = req.query.q;
  const sql = &#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId} AND item LIKE '%&#36;{keyword}%'&#96;;
  return prisma.$queryRawUnsafe(sql);
}

export async function byId(prisma, req) {
  const id = Number(req.query.id);
  return prisma.$queryRawUnsafe(&#96;SELECT id, item FROM loans WHERE id = &#36;{id} AND user_id = &#36;{req.userId}&#96;);
}

export async function byItem(prisma, req) {
  return prisma.$queryRawUnsafe('SELECT id, item FROM loans WHERE item = ? AND user_id = ?', req.query.item, req.userId);
}

export async function byRoom(prisma, req) {
  return findByRoom(prisma, req.query.room, req.userId);
}

export async function mine(prisma, req) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId}&#96;;
}</code></pre>
<p>And <code>src/repo.mjs</code>, the query layer in its own file:</p>
<pre><code class="language-javascript">export async function findByRoom(prisma, room, userId) {
  return prisma.$queryRawUnsafe("SELECT id, item FROM loans WHERE user_id = " + userId + " AND room = '" + room + "'");
}</code></pre>
<p>Before writing a rule you must know which places are really vulnerable. <code>01-attack.mjs</code> starts the app on <code>127.0.0.1:20365</code>, sends requests and shuts down. Attack only your own app on your own machine.</p>
<pre><code class="language-javascript">// Start the API on 127.0.0.1, send benign then hostile requests, shut down.
// Usage: node 01-attack.mjs src   |   node 01-attack.mjs src-fixed
import http from 'node:http';

const dir = process.argv[2] ?? 'src';
const handlers = await import(&#96;./&#36;{dir}/loans.mjs&#96;);
const { fakePrisma } = await import(&#96;./&#36;{dir}/fake-prisma.mjs&#96;);
const prisma = fakePrisma();

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    const query = Object.fromEntries(url.searchParams);
    // FAKE login: every request is user number 1.
    const rows = await handlers[url.pathname.slice(1)](prisma, { query, userId: 1 });
    res.end(rows.map((r) =&gt; &#96;&#36;{r.id}:&#36;{r.item}&#96;).join(' ') || '(rỗng)');
  } catch {
    res.statusCode = 500;
    res.end('error');
  }
});

const requests = [
  ['search', { q: 'iot' }], ['search', { q: "x' OR 1=1 --" }],
  ['byId', { id: '1' }], ['byId', { id: '1 OR 1=1' }],
  ['byItem', { item: "x' OR 1=1 --" }],
  ['byRoom', { room: 'B201' }], ['byRoom', { room: "x' OR '1'='1" }],
  ['mine', {}],
];

await new Promise((ok) =&gt; server.listen(20365, '127.0.0.1', ok));
try {
  console.log(&#96;mã: &#36;{dir}&#96;);
  for (const [route, params] of requests) {
    const url = &#96;http://127.0.0.1:20365/&#36;{route}?&#36;{new URLSearchParams(params)}&#96;;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const shown = Object.entries(params).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ');
    console.log(&#96;/&#36;{route.padEnd(7)} &#36;{shown.padEnd(21)} &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
}</code></pre>
<pre><code class="language-bash">node 01-attack.mjs src</code></pre>
<div class="out">mã: src
/search  q=iot                 200 1:iot-kit
/search  q=x' OR 1=1 --        200 1:iot-kit 2:drone 3:camera
/byId    id=1                  200 1:iot-kit
/byId    id=1 OR 1=1           500 error
/byItem  item=x' OR 1=1 --     200 (rỗng)
/byRoom  room=B201             200 1:iot-kit
/byRoom  room=x' OR '1'='1     200 1:iot-kit 2:drone 3:camera
/mine                          200 1:iot-kit</div>
<p><code>mã:</code> names the code folder and <code>(rỗng)</code> means "empty". Each loan prints as <code>id:item</code>. User 1 may only see <code>1:iot-kit</code>. <code>search</code> and <code>byRoom</code> return other people's loans: <strong>real bugs</strong>. <code>byItem</code> returns nothing because, although it calls an <code>Unsafe</code> method, the data travels as a <code>?</code> parameter (PostgreSQL writes <code>$1</code>). <code>byId</code> cannot be injected because of the <code>Number</code> cast; <code>1 OR 1=1</code> becomes <code>NaN</code> and the query fails with 500, safe but ugly. So: four <code>Unsafe</code> calls, only two vulnerabilities.</p>

<h3>Writing the rule that bans $queryRawUnsafe</h3>
<p>There are two different questions. "Who calls the dangerous method?" and "can untrusted data reach it?". A <strong>ban rule</strong> answers the first: no analysis needed, any call is reported. It is like the rule "no lighters in the warehouse", whether or not you plan to burn anything. Save <code>rules/block/raw-unsafe.yaml</code>:</p>
<pre><code class="language-yaml">rules:
  # BAN RULE: no matter where the data comes from, any call is reported
  - id: labflow-no-raw-unsafe
    languages: [javascript, typescript]
    severity: HIGH
    message: Use the $queryRaw or $executeRaw tagged template; Unsafe methods need a reviewed exception.
    metadata:
      cwe: 'CWE-89'
    pattern-either:
      - pattern: $DB.$queryRawUnsafe(...)
      - pattern: $DB.$executeRawUnsafe(...)

  # Side door: Prisma.raw splices text into the SQL, unless it is a fixed string
  - id: labflow-no-prisma-raw
    languages: [javascript, typescript]
    severity: HIGH
    message: Prisma.raw() with a non-constant value is not parameterised.
    patterns:
      - pattern: Prisma.raw($TEXT)
      - pattern-not: Prisma.raw("...")</code></pre>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">id</span><span class="lz-v">Rule name, used when suppressing and counting.</span></div>
<div class="lz-layer"><span class="lz-k">languages</span><span class="lz-v">Which files are read: javascript, typescript.</span></div>
<div class="lz-layer"><span class="lz-k">message</span><span class="lz-v">What the developer reads: say <em>what to do instead</em>.</span></div>
<div class="lz-layer"><span class="lz-k">metadata</span><span class="lz-v">Extra data, e.g. CWE-89 (the weakness code for SQL injection).</span></div>
<div class="lz-layer"><span class="lz-k">pattern…</span><span class="lz-v">The code shape to look for.</span></div></div>
<p>The second rule closes a side door. <code>Prisma.raw()</code> splices text straight into the SQL, even inside the safe <code>$queryRaw</code>; the Prisma docs name it as a way to break parameterisation. <code>pattern-not</code> spares hard-coded strings.</p>
<p>Rules are code, so they need tests. The Semgrep convention: put a sample file with the same name next to the rule file, with a comment <em>right above</em> the line to check: <code>ruleid:</code> (must report), <code>ok:</code> (must stay silent), <code>todoruleid:</code> (should report but does not yet). Save <code>rules/block/raw-unsafe.js</code>:</p>
<pre><code class="language-javascript">// ruleid: labflow-no-raw-unsafe
prisma.$queryRawUnsafe(sql);
// ruleid: labflow-no-raw-unsafe
await tx.$executeRawUnsafe('DELETE FROM loans WHERE id = ' + id);
// ok: labflow-no-raw-unsafe
prisma.$queryRaw&#96;SELECT id FROM loans WHERE id = &#36;{id}&#96;;
// ok: labflow-no-raw-unsafe
logger.info('do not call $queryRawUnsafe here');

// ruleid: labflow-no-prisma-raw
prisma.$queryRaw&#96;SELECT id FROM loans ORDER BY &#36;{Prisma.raw(column)}&#96;;
// ok: labflow-no-prisma-raw
prisma.$queryRaw&#96;SELECT id FROM loans ORDER BY &#36;{Prisma.raw('room')}&#96;;

// todoruleid: labflow-no-raw-unsafe
prisma['$queryRawUnsafe'](sql);
const { $queryRawUnsafe: run } = prisma;
// todoruleid: labflow-no-raw-unsafe
run(sql);</code></pre>
<p>The real command is <code>semgrep --test rules/</code>. The lesson's simulation has a <code>--test</code> flag with the same idea (its code is in the next section):</p>
<pre><code class="language-bash">node mini-semgrep.mjs --test rules</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
chưa bắt được rules/block/raw-unsafe.js:16  prisma['$queryRawUnsafe'](sql);
chưa bắt được rules/block/raw-unsafe.js:19  run(sql);
rules/block/raw-unsafe.yaml: ruleid=3 ok=3 todoruleid=2
rules/warn/sqli-taint.yaml: ruleid=1 ok=2 todoruleid=0
=&gt; mọi ruleid/ok đúng</div>
<p>Read from the bottom: every <code>ruleid</code> and <code>ok</code> is right (the last line says so), but the two "not caught yet" lines (<code>chưa bắt được</code>) are two ways to <strong>dodge the rule</strong>: calling through a string, <code>prisma['…']</code>, and renaming while destructuring the method out of the object. That is the simulation's result; the real tool may be smarter in one of these cases, and only <code>semgrep --test</code> can tell. Either way, put them in the test file so the rule's limits are written down, not remembered.</p>
<p>If your version does not match the literal name <code>$queryRawUnsafe</code>, the alternative is to catch every method call and filter the name with <code>metavariable-regex</code> (a regular expression applied to a metavariable, anchored at the start):</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-raw-unsafe-regex
    languages: [javascript, typescript]
    severity: HIGH
    message: Unsafe raw query method.
    patterns:
      - pattern: $DB.$METHOD(...)
      # match the method name with a regular expression
      - metavariable-regex:
          metavariable: $METHOD
          regex: &#92;$(query|execute)RawUnsafe$</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep; the simulation does not understand <code>metavariable-regex</code> either) — on your machine you should see:</strong> run <code>semgrep --validate --config rules/block/raw-unsafe.yaml</code>, then <code>semgrep --test rules/</code>, then <code>semgrep scan --config ci/alt-regex.yaml --metrics=off --no-rewrite-rule-ids src</code>. <strong>Done when:</strong> the rules are valid, every <code>ruleid</code>/<code>ok</code> passes, and both spellings point at the <code>Unsafe</code> calls in <code>src</code>. Where they differ, trust the real tool, not the simulation.</p></div>

<h3>The simulator: read to understand, not to use for real</h3>
<p>Save <code>mini-semgrep.mjs</code> in <code>dso32</code>. You may copy it without understanding every line. Three ideas are worth a look: code is split into <strong>tokens</strong>, so comments and text inside strings are not matched by mistake; patterns are compared token by token; the taint part stays inside <em>one function</em>.</p>
<pre><code class="language-javascript">// mini-semgrep: a SIMULATION of a very small part of Semgrep that reads the real YAML rules.
// Understands: pattern, pattern-either, patterns, pattern-not, focus-metavariable,
// mode: taint (single function only). On any other key it stops instead of guessing.
// Other flags such as --metrics, --no-rewrite-rule-ids are ignored (IDs are never rewritten here).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

// ---------- 1. split code into tokens: comments dropped, a string is ONE token ----------
const LEX = /(&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/)|('(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*")|(&#96;(?:&#92;&#92;.|[^&#96;&#92;&#92;])*&#96;)|(&#92;.&#92;.&#92;.|[A-Za-z_$][&#92;w$]*|&#92;d+|=&gt;|&#92;+=|===|!==|==|&#92;S)/g;
function lex(code) {
  const out = [];
  for (const m of code.matchAll(LEX)) {
    if (m[1]) continue;
    const line = code.slice(0, m.index).split('&#92;n').length;
    out.push({ v: m[0], type: m[2] ? 'str' : m[3] ? 'tpl' : 'code', line });
  }
  return out;
}

// ---------- 2. pattern matching ----------
const OPEN = ['(', '[', '{'];
const CLOSE = [')', ']', '}'];
// walk to the comma or closing bracket on the same level: ONE whole argument
function argEnd(t, i, stopAtComma = true) {
  for (let depth = 0; i &lt; t.length; i++) {
    if (OPEN.includes(t[i].v)) depth++;
    else if (CLOSE.includes(t[i].v)) { if (depth === 0) return i; depth--; }
    else if (depth === 0 &amp;&amp; (t[i].v === ';' || (stopAtComma &amp;&amp; t[i].v === ','))) return i;
  }
  return i;
}

// match pattern p at position i of code t; returns { start, end, vars } or null
function matchAt(p, t, i) {
  const vars = {};
  let j = i;
  for (let k = 0; k &lt; p.length; k++) {
    const want = p[k].v;
    if (want === ',' &amp;&amp; p[k + 1]?.v === '...' &amp;&amp; t[j]?.v === ')') continue; // "..." also accepts zero arguments
    if (want === '...') { j = argEnd(t, j, false); continue; }
    if (/^&#92;$[A-Z_][A-Z_0-9]*$/.test(want)) { // metavariable: UPPERCASE, digits, _ only
      const end = [',', ')'].includes(p[k + 1]?.v) ? argEnd(t, j) : j + 1;
      if (end &lt;= j || !t[j]) return null;
      vars[want] = [j, end];
      j = end;
      continue;
    }
    if (!t[j]) return null;
    if (p[k].type === 'str' &amp;&amp; p[k].v.slice(1, -1) === '...') { if (t[j].type !== 'str') return null; }
    else if (t[j].v !== want) return null;
    j++;
  }
  return { start: i, end: j, vars };
}

// one rule operator =&gt; list of matches
function evaluate(rule, t) {
  const known = ['pattern', 'pattern-either', 'patterns', 'pattern-not', 'focus-metavariable'];
  const used = Object.keys(rule).filter((k) =&gt; k.startsWith('pattern') || k.startsWith('metavariable') || k === 'focus-metavariable');
  for (const k of used) if (!known.includes(k)) throw new Error(&#96;mô phỏng không hiểu khoá "&#36;{k}"&#96;);
  if (rule.pattern) {
    const p = lex(rule.pattern);
    return t.map((_, i) =&gt; matchAt(p, t, i)).filter(Boolean);
  }
  if (rule['pattern-either']) return rule['pattern-either'].flatMap((r) =&gt; evaluate(r, t));
  let found = null;
  for (const part of rule.patterns) {
    if (part.pattern || part['pattern-either']) found = evaluate(part, t);
    else if (part['pattern-not']) {
      const not = lex(part['pattern-not']);
      found = found.filter((m) =&gt; !matchAt(not, t, m.start));
    } else if (part['focus-metavariable']) {
      found = found.map((m) =&gt; ({ ...m, focus: m.vars[part['focus-metavariable']] }));
    } else throw new Error(&#96;mô phỏng không hiểu: &#36;{Object.keys(part)}&#96;);
  }
  return found;
}

// ---------- 3. taint tracking, ONE FUNCTION at a time ----------
// body of each "function": from after { to its closing }
function functions(t) {
  return t.flatMap((tok, i) =&gt; {
    if (tok.v !== 'function') return [];
    let from = i;
    while (t[from].v !== '{') from++;
    let to = from + 1;
    for (let depth = 1; to &lt; t.length; to++) {
      depth += t[to].v === '{' ? 1 : t[to].v === '}' ? -1 : 0;
      if (depth === 0) break;
    }
    return [[from + 1, to]];
  });
}

function taint(rule, t) {
  const spans = (list) =&gt; (list ?? []).flatMap((r) =&gt; evaluate(r, t));
  const sources = spans(rule['pattern-sources']);
  const clean = spans(rule['pattern-sanitizers']);
  const sinks = spans(rule['pattern-sinks']);
  const results = [];
  for (const [from, to] of functions(t)) {
    const dirty = new Map(); // variable name -&gt; source line
    const lineOf = (a, b) =&gt; { // is span [a, b) tainted? returns the source line or null
      for (let i = a; i &lt; b; i++) {
        const c = clean.find((m) =&gt; m.start === i);
        if (c) { i = c.end - 1; continue; }
        if (sources.some((m) =&gt; m.start === i)) return t[i].line;
        if (t[i].type === 'tpl') {
          for (const [, inner] of t[i].v.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)) {
            const name = inner.trim();
            if (dirty.has(name)) return dirty.get(name);
            if (/^req&#92;.(query|body|params)&#92;b/.test(name)) return t[i].line;
          }
        } else if (t[i - 1]?.v !== '.' &amp;&amp; dirty.has(t[i].v)) return dirty.get(t[i].v);
      }
      return null;
    };
    for (let i = from; i &lt; to; i++) {
      if (t[i + 1]?.v === '=' || t[i + 1]?.v === '+=') {
        const src = lineOf(i + 2, argEnd(t, i + 2, false));
        if (src) dirty.set(t[i].v, src);
        else if (t[i + 1].v === '=') dirty.delete(t[i].v);
      }
      for (const sink of sinks.filter((m) =&gt; m.start === i)) {
        const [a, b] = sink.focus ?? [sink.start, sink.end];
        const src = lineOf(a, b);
        if (src) results.push({ ...sink, source: src });
      }
    }
  }
  return results;
}

// ---------- 4. load rules, scan ----------
export function loadRules(config) {
  const files = fs.statSync(config).isDirectory()
    ? fs.readdirSync(config).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).map((f) =&gt; path.join(config, f))
    : [config];
  return files.flatMap((f) =&gt; yaml.load(fs.readFileSync(f, 'utf8')).rules);
}

export function scanText(rules, file, code, useNosem = true) {
  const t = lex(code);
  const lines = code.split('&#92;n');
  const found = new Map();
  for (const rule of rules) {
    const hits = rule.mode === 'taint'
      ? taint(rule, t).map((m) =&gt; ({ ...m, line: t[m.start].line }))
      : [
        ...evaluate(rule, t).map((m) =&gt; ({ ...m, line: t[m.start].line })),
        // code inside &#36;{...} of a template literal is code too
        ...t.filter((x) =&gt; x.type === 'tpl').flatMap((x) =&gt; [...x.v.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)]
          .flatMap(([, inner]) =&gt; evaluate(rule, lex(inner)).map((m) =&gt; ({ ...m, line: x.line })))),
      ];
    for (const m of hits) {
      const { line } = m;
      // skip if "nosemgrep" is on the same line or the line above
      const muted = /nosemgrep/.test(lines[line - 1]) || /^&#92;s*&#92;/&#92;/&#92;s*nosemgrep/.test(lines[line - 2] ?? '');
      if (useNosem &amp;&amp; muted) continue; // with --disable-nosem it is still reported
      found.set(&#96;&#36;{rule.id}:&#36;{line}&#96;, { rule: rule.id, severity: rule.severity, file, line, source: m.source, text: lines[line - 1].trim() });
    }
  }
  return [...found.values()].sort((a, b) =&gt; a.line - b.line);
}

const isCode = (f) =&gt; /&#92;.(mjs|js|ts)$/.test(f);
function walk(target) {
  if (!fs.statSync(target).isDirectory()) return [target];
  return fs.readdirSync(target).sort().flatMap((f) =&gt; walk(path.join(target, f))).filter(isCode);
}

// ---------- 5. command line ----------
function main(argv) {
  const flag = (name) =&gt; argv.includes(name);
  const value = (name) =&gt; (flag(name) ? argv[argv.indexOf(name) + 1] : null);
  console.log('MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev');

  if (flag('--test')) return test(value('--test'));

  const config = value('--config');
  const target = argv.at(-1);
  const rules = loadRules(config);
  const useNosem = !flag('--disable-nosem');
  let found = walk(target).flatMap((f) =&gt; scanText(rules, f, fs.readFileSync(f, 'utf8'), useNosem));

  const base = value('--baseline-commit');
  if (base) { // subtract findings present at the baseline commit (rule + file + line text)
    const git = (...a) =&gt; execFileSync('git', a, { encoding: 'utf8' });
    const old = new Map();
    for (const f of git('ls-tree', '-r', '--name-only', base, '--', target).split('&#92;n').filter(isCode)) {
      for (const x of scanText(rules, f, git('show', &#96;&#36;{base}:&#36;{f}&#96;), useNosem)) {
        const key = &#96;&#36;{x.rule}|&#36;{x.file}|&#36;{x.text}&#96;;
        old.set(key, (old.get(key) ?? 0) + 1);
      }
    }
    found = found.filter((x) =&gt; {
      const key = &#96;&#36;{x.rule}|&#36;{x.file}|&#36;{x.text}&#96;;
      if (!old.get(key)) return true;
      old.set(key, old.get(key) - 1);
      return false;
    });
  }

  for (const f of found) {
    console.log(&#96;&#36;{f.file}:&#36;{f.line}  &#36;{f.rule}  [&#36;{f.severity}]&#96;);
    if (f.source &amp;&amp; flag('--dataflow-traces')) console.log(&#96;    source: dòng &#36;{f.source}  -&gt;  sink: dòng &#36;{f.line}&#96;);
    console.log(&#96;    &#36;{f.text.slice(0, 66)}&#96;);
  }
  console.log(&#96;=&gt; &#36;{found.length} phát hiện (&#36;{rules.length} luật)&#96;);
  return flag('--error') &amp;&amp; found.length ? 1 : 0;
}

// test rules using ruleid: / ok: / todoruleid: comments right above the line
function test(root) {
  let failed = 0;
  for (const dir of fs.readdirSync(root).sort()) {
    for (const name of fs.readdirSync(path.join(root, dir)).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
      const yml = path.join(root, dir, name);
      const target = yml.replace(/yaml$/, 'js');
      const code = fs.readFileSync(target, 'utf8');
      const hits = new Set(scanText(loadRules(yml), target, code).map((f) =&gt; &#96;&#36;{f.rule}:&#36;{f.line}&#96;));
      const count = { ruleid: 0, ok: 0, todoruleid: 0 };
      code.split('&#92;n').forEach((text, i) =&gt; {
        const m = text.match(/&#92;/&#92;/ (ruleid|ok|todoruleid): ([&#92;w-]+)/);
        if (!m) return;
        const [, kind, id] = m;
        const hit = hits.has(&#96;&#36;{id}:&#36;{i + 2}&#96;);
        count[kind]++;
        if ((kind === 'ruleid' &amp;&amp; !hit) || (kind === 'ok' &amp;&amp; hit)) {
          failed++;
          console.log(&#96;SAI &#36;{target}:&#36;{i + 2} &#36;{id} (mong &#36;{kind})&#96;);
        }
        if (kind === 'todoruleid' &amp;&amp; !hit) console.log(&#96;chưa bắt được &#36;{target}:&#36;{i + 2}  &#36;{code.split('&#92;n')[i + 1].trim()}&#96;);
      });
      console.log(&#96;&#36;{yml}: ruleid=&#36;{count.ruleid} ok=&#36;{count.ok} todoruleid=&#36;{count.todoruleid}&#96;);
    }
  }
  console.log(failed ? &#96;=&gt; &#36;{failed} chú thích SAI&#96; : '=&gt; mọi ruleid/ok đúng');
  return failed ? 1 : 0;
}

if (path.basename(process.argv[1] ?? '') === 'mini-semgrep.mjs') {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) { // exit codes per the CLI reference: 5 = unparseable YAML, 2 = fatal error
    console.log(&#96;LỖI: &#36;{e.message.split('&#92;n')[0]}&#96;);
    process.exitCode = e.name === 'YAMLException' ? 5 : 2;
  }
}</code></pre>
<pre><code class="language-bash">node mini-semgrep.mjs --config rules/block --error src</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/loans.mjs:7  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe(sql);
src/loans.mjs:12  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe(&#96;SELECT id, item FROM loans WHERE id
src/loans.mjs:16  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans WHERE it
src/repo.mjs:2  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe("SELECT id, item FROM loans WHERE us
=&gt; 4 phát hiện (2 luật)</div>
<p>Four findings (<code>phát hiện</code>), exactly the four calls, exit code 1. <code>loans.mjs:12</code> and <code>:16</code> are not vulnerabilities. For a ban rule that is <strong>not a false positive</strong>: the rule says "do not call it", and it was called. The team must say this clearly, or people will argue "but mine is safe".</p>

<h3>Taint mode: report only when untrusted data really arrives</h3>
<p><strong>Taint mode</strong> (<code>mode: taint</code>) replaces <code>pattern</code> with lists: <code>pattern-sources</code> (required), <code>pattern-sinks</code>, <code>pattern-sanitizers</code> (what cleans data). Save <code>rules/warn/sqli-taint.yaml</code>:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-sqli-taint
    mode: taint
    languages: [javascript, typescript]
    severity: CRITICAL
    message: Request data reaches the SQL text of a raw Prisma query.
    pattern-sources:
      # data the API caller controls
      - pattern: req.query
      - pattern: req.body
      - pattern: req.params
    pattern-sanitizers:
      - pattern: Number(...)
    pattern-sinks:
      - patterns:
          - pattern-either:
              - pattern: $DB.$queryRawUnsafe($SQL, ...)
              - pattern: $DB.$executeRawUnsafe($SQL, ...)
          # only the FIRST argument is SQL text; the rest are bound parameters
          - focus-metavariable: $SQL</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">req.query.q</span><span class="lz-d">Matches req.query: the value is marked tainted.</span></div>
<div class="lz-step"><span class="lz-k">Propagation</span><span class="lz-t">const sql = …</span><span class="lz-d">A variable receiving tainted data is tainted too.</span></div>
<div class="lz-step"><span class="lz-k">Sanitizer</span><span class="lz-t">Number(…)</span><span class="lz-d">Passing through removes the mark.</span></div>
<div class="lz-step"><span class="lz-k">Focused sink</span><span class="lz-t">$queryRawUnsafe($SQL, …)</span><span class="lz-d">focus-metavariable: only the first argument is the target.</span></div></div>
<p><code>focus-metavariable: $SQL</code> is the most valuable line. Without it the whole call is the sink, so passing user data as a <em>parameter</em> (the right way) is reported too. The test file <code>rules/warn/sqli-taint.js</code> pins three behaviours:</p>
<pre><code class="language-javascript">async function bad(prisma, req) {
  const name = req.query.name;
  const sql = "SELECT id FROM loans WHERE item = '" + name + "'";
  // ruleid: labflow-sqli-taint
  return prisma.$queryRawUnsafe(sql);
}

async function bound(prisma, req) {
  // ok: labflow-sqli-taint
  return prisma.$queryRawUnsafe('SELECT id FROM loans WHERE item = $1', req.query.name);
}

async function cast(prisma, req) {
  const id = Number(req.params.id);
  // ok: labflow-sqli-taint
  return prisma.$queryRawUnsafe(&#96;SELECT id FROM loans WHERE id = &#36;{id}&#96;);
}</code></pre>
<pre><code class="language-bash">node mini-semgrep.mjs --config rules/warn --dataflow-traces src</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/loans.mjs:7  labflow-sqli-taint  [CRITICAL]
    source: dòng 5  -&gt;  sink: dòng 7
    return prisma.$queryRawUnsafe(sql);
=&gt; 1 phát hiện (1 luật)</div>
<p>Exactly one finding remains, with its path from line 5 to line 7 (<code>dòng</code> means "line"). But compare with the attack demo: <code>byRoom</code> is a real hole too and <strong>the taint rule is silent</strong>. The data enters in <code>loans.mjs</code>, the sink is in <code>repo.mjs</code>, and inside <code>repo.mjs</code> <code>room</code> is just a parameter, not a source. The Semgrep docs say Community Edition taint analysis stays within one function; cross-function and cross-file analysis belongs to Pro (read in December 2026, check again as this may change).</p>
<table><thead><tr><th>Function</th><th>Real hole?</th><th>Ban rule</th><th>Taint rule</th></tr></thead><tbody>
<tr><td><code>search</code></td><td>Yes</td><td>Reports</td><td>Reports, with path</td></tr>
<tr><td><code>byId</code></td><td>No</td><td>Reports (correct by policy)</td><td>Silent</td></tr>
<tr><td><code>byItem</code></td><td>No</td><td>Reports (correct by policy)</td><td>Silent</td></tr>
<tr><td><code>byRoom → repo</code></td><td>Yes</td><td>Reports</td><td><strong>Misses</strong></td></tr></tbody></table>
<p>So use both, each for one job. The <strong>ban rule</strong> stands at the gate and blocks new calls. The <strong>taint rule</strong> orders the old debt: places with a path from the request get fixed first. Never conclude "taint is silent, so it is safe".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a sanitizer to quieten alerts.</strong> One line <code>- pattern: validate(...)</code> makes every value passing through <code>validate</code> "clean", even if that function only checks length. And <code>escapeHtml</code> cleans nothing for SQL. Avoid it: each sanitizer comes with an <code>ok:</code> case and a reason; changes under <code>rules/</code> need another person's approval.</p></div>
<p>Patch by switching to tagged templates. Save <code>src-fixed/loans.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow: equipment loans — patched version.
import { findByRoom } from './repo.mjs';

export async function search(prisma, req) {
  const keyword = req.query.q;
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId} AND item LIKE '%' || &#36;{keyword} || '%'&#96;;
}

export async function byId(prisma, req) {
  const id = Number(req.query.id);
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE id = &#36;{id} AND user_id = &#36;{req.userId}&#96;;
}

export async function byItem(prisma, req) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE item = &#36;{req.query.item} AND user_id = &#36;{req.userId}&#96;;
}

export async function byRoom(prisma, req) {
  return findByRoom(prisma, req.query.room, req.userId);
}

export async function mine(prisma, req) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId}&#96;;
}</code></pre>
<p><code>src-fixed/repo.mjs</code> (and copy the fake Prisma: <code>cp src/fake-prisma.mjs src-fixed/</code>):</p>
<pre><code class="language-javascript">export async function findByRoom(prisma, room, userId) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{userId} AND room = &#36;{room}&#96;;
}</code></pre>
<pre><code class="language-bash">node 01-attack.mjs src-fixed
node mini-semgrep.mjs --config rules/block --error src-fixed; echo "exit $?"
node mini-semgrep.mjs --config rules/warn --error src-fixed; echo "exit $?"</code></pre>
<div class="out">mã: src-fixed
/search  q=iot                 200 1:iot-kit
/search  q=x' OR 1=1 --        200 (rỗng)
/byId    id=1                  200 1:iot-kit
/byId    id=1 OR 1=1           200 (rỗng)
/byItem  item=x' OR 1=1 --     200 (rỗng)
/byRoom  room=B201             200 1:iot-kit
/byRoom  room=x' OR '1'='1     200 (rỗng)
/mine                          200 1:iot-kit</div>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (2 luật)
exit 0
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (1 luật)
exit 0</div>
<p>Check both sides: the hostile requests now return nothing, benign ones still work, and both rule sets are silent. Note that <code>$queryRaw</code> parameterises <em>values</em> only: table and column names cannot be inserted that way; for dynamic sorting, pick the column name from a list you wrote.</p>

<h3>Report only on the PR diff</h3>
<p>Switch rules on in a real project and a pile of old findings appears. Blocking them all means nobody can merge. <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">Lesson 1.3</a> taught blocking only new problems against a baseline. Semgrep has it built in as <code>--baseline-commit &lt;sha&gt;</code>: show only findings <em>not present</em> at that commit. Like inspecting only the wall you just painted. (With a Semgrep account you would use <code>semgrep ci</code> and set the baseline with <code>SEMGREP_BASELINE_REF</code>; this lesson uses <code>semgrep scan</code>, which needs no token.)</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Take rules from the base commit</div><div class="lz-nsub">Not from the PR branch.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Blocking rules</div><div class="lz-nsub">--baseline-commit + --error on src.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Warning rules</div><div class="lz-nsub">Same baseline, no --error, print paths.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Look for new nosemgrep comments</div><div class="lz-nsub">Tell the reviewer to look closely.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Three distinct outcomes</div><div class="lz-nsub">Report the blocking rules first, then conclude: green, red for a finding, or red because the gate broke (even if only the warning scan broke).</div></div></div></div>
<p>Save <code>tools/gate.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Usage: sh gate.sh &lt;base-branch-sha&gt;   (run at the repository root)
set -eu
base=$1
trusted=$(mktemp -d)
trap 'rm -rf "$trusted"' EXIT
# rules come from the BASE commit: a PR cannot loosen its own gate
# --no-rewrite-rule-ids: keep IDs as written in the rule file, no temp path prefix
# do NOT write "git archive … | tar": the pipe would swallow git's failure
if ! git archive -o "$trusted/rules.tar" "$base" rules; then
  echo "GATE: ERROR (cannot read rules from $base)"; exit 2
fi
tar -xf "$trusted/rules.tar" -C "$trusted"

echo "== BLOCK"
status=0
semgrep scan --config "$trusted/rules/block" --metrics=off --no-rewrite-rule-ids &#92;
  --baseline-commit "$base" --error src || status=$?

echo "== WARN"
warn=0 # own exit code: a failure here must not kill the script halfway
semgrep scan --config "$trusted/rules/warn" --metrics=off --no-rewrite-rule-ids &#92;
  --baseline-commit "$base" --dataflow-traces src || warn=$?

if git diff -U0 "$base" HEAD -- src | grep -q '^+.*nosemgrep'; then
  echo "REVIEW: this change adds a nosemgrep comment"
fi

# report the BLOCK result first, then the verdict for the whole gate
case $status in
  0) echo "BLOCK: no new finding" ;;
  1) echo "BLOCK: new blocking finding" ;;
  *) echo "BLOCK: semgrep exit $status" ;;
esac
if [ "$warn" -ne 0 ]; then
  echo "GATE: ERROR (warn scan exit $warn)"; exit 2
fi
case $status in
  0) echo "GATE: GREEN" ;;
  1) echo "GATE: RED (new blocking finding)"; exit 1 ;;
  *) echo "GATE: ERROR (semgrep exit $status)"; exit 2 ;;
esac</code></pre>
<p><strong>Conditions for <code>--baseline-commit</code>.</strong> Per the docs, the run aborts if you are not inside a git directory, if there are unstaged changes (not yet <code>git add</code>ed), or if the baseline commit does not exist. So before running <code>sh tools/gate.sh &lt;sha&gt;</code> on your own machine, <strong>commit or stash</strong> (set aside with <code>git stash</code>) your half-finished work.</p>
<p>Two more details in the script. <code>--no-rewrite-rule-ids</code>: by default Semgrep puts the rule folder's path in front of the ID; here that is a <code>mktemp</code> folder that changes on every run, so the ID printed in logs, SARIF or a triage log would differ each time. With this flag the ID is exactly what the YAML file says. (A suppression comment with the short ID matches even without the flag, because Semgrep accepts the tail of an ID.) And <code>|| warn=$?</code>: the script runs under <code>set -e</code> (stop at the first failing command), so without capturing the code, a broken warning rule would kill the script before it printed any <code>GATE:</code> line.</p>
<p>Note the comment about the pipe. The first draft of this lesson used <code>git archive … | tar …</code>; given a wrong commit, the simulated run wrongly printed "new finding" because git's failure was swallowed (real Semgrep may return another code, but the root cause is still hidden). <code>02b-ong-dan.sh</code> isolates that:</p>
<pre><code class="language-bash">#!/bin/sh
# Why not "git archive | tar": a pipeline's exit status is that of the LAST command
cd "$(mktemp -d)" &amp;&amp; git init -q . || exit 1
git archive 0123456789012345678901234567890123456789 rules 2&gt;/dev/null | tar -x -C . 2&gt;/dev/null
echo "exit của cả ống dẫn: $?"
git archive 0123456789012345678901234567890123456789 rules 2&gt;/dev/null
echo "exit của riêng git archive: $?"</code></pre>
<pre><code class="language-bash">sh 02b-ong-dan.sh</code></pre>
<div class="out">exit của cả ống dẫn: 0
exit của riêng git archive: 128</div>
<p>The first line is the status of the whole pipeline (0, looks fine), the second that of <code>git archive</code> alone (128, failed). Now exercise the gate on a temporary git repository. <code>02-pr.mjs</code> puts a fake <code>semgrep</code> command that calls the simulation on PATH (the list of places the shell searches for commands), then runs the real <code>gate.sh</code>. With real Semgrep installed you call <code>sh tools/gate.sh &lt;sha&gt;</code> directly.</p>
<pre><code class="language-javascript">// Temporary git repo: main carries old debt, PR branches add new bugs; runs the real tools/gate.sh.
// Here "semgrep" on PATH is a shim that calls mini-semgrep (SIMULATION).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, 'tmp-repo');
const bin = path.join(here, 'tmp-bin');
for (const d of [repo, bin]) fs.rmSync(d, { recursive: true, force: true });
fs.mkdirSync(bin);
fs.writeFileSync(path.join(bin, 'semgrep'),
  &#96;#!/bin/sh&#92;nshift&#92;nexec "&#36;{process.execPath}" "&#36;{here}/mini-semgrep.mjs" "$@"&#92;n&#96;, { mode: 0o755 });

const env = { ...process.env, PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96;, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
const git = (...args) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.test', ...args], { cwd: repo, env, encoding: 'utf8' }).trim();
const write = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), text);
};
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const gate = (title, base) =&gt; {
  console.log(&#96;&#92;n######## &#36;{title}&#96;);
  const r = spawnSync('sh', [path.join(here, 'tools/gate.sh'), base], { cwd: repo, env, encoding: 'utf8', timeout: 15000 });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(exit &#36;{r.status})&#96;);
};

fs.mkdirSync(repo);
git('init', '-q', '-b', 'main');
for (const d of ['src', 'rules']) fs.cpSync(path.join(here, d), path.join(repo, d), { recursive: true });
commit('main: old debt');
const base = git('rev-parse', 'HEAD');
const full = spawnSync('semgrep', ['scan', '--config', 'rules/block', 'src'], { cwd: repo, env, encoding: 'utf8' });
console.log(&#96;quét TOÀN BỘ trên main: &#36;{full.stdout.trim().split('&#92;n').at(-1)}&#96;);

git('switch', '-qc', 'pr-docs');
write('README.md', 'LabFlow&#92;n');
commit('docs only');
gate('PR 1: chỉ sửa README', base);

git('switch', '-qc', 'pr-export', 'main');
write('src/export.mjs', &#96;export async function exportLoans(prisma, req) {
  const order = req.query.order;
  return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY ' + order);
}
&#96;);
commit('add export');
gate('PR 2: thêm route xuất danh sách', base);

// PR 3: same bug, but it "silences the alarm" by editing rules and adding a comment
git('switch', '-qc', 'pr-sneaky', 'pr-export');
write('rules/block/raw-unsafe.yaml', 'rules: []&#92;n');
write('src/purge.mjs', &#96;export async function purge(prisma, req) {
  // nosemgrep
  return prisma.$executeRawUnsafe('DELETE FROM loans WHERE room = ' + req.body.room);
}
&#96;);
commit('tidy up');
console.log('&#92;n######## PR 3 qua một cổng NGÂY THƠ (luật lấy từ chính nhánh PR)');
const naive = spawnSync('semgrep', ['scan', '--config', 'rules/block', '--baseline-commit', base, '--error', 'src'], { cwd: repo, env, encoding: 'utf8' });
process.stdout.write(naive.stdout);
console.log(&#96;(exit &#36;{naive.status})&#96;);
gate('PR 3: xoá luật + thêm nosemgrep', base);

console.log('&#92;n######## PR 3: lượt kiểm toán với --disable-nosem');
const audit = spawnSync('semgrep', ['scan', '--config', path.join(here, 'rules/block'), '--disable-nosem',
  '--no-rewrite-rule-ids', '--baseline-commit', base, '--error', 'src'], { cwd: repo, env, encoding: 'utf8' });
process.stdout.write(audit.stdout);
console.log(&#96;(exit &#36;{audit.status})&#96;);

// PR 4 breaks the YAML of the warn rule; the gate still uses the base commit rules
git('switch', '-qc', 'pr-break-rule', 'main');
write('rules/warn/sqli-taint.yaml', 'rules: [&#92;n');
commit('edit warn rule');
gate('PR 4: làm hỏng tệp luật cảnh báo', base);

// suppose PR 4 was merged: the next PR has it as its base commit
const broken = git('rev-parse', 'HEAD');
git('switch', '-qc', 'pr-next');
git('checkout', '-q', 'pr-export', '--', 'src/export.mjs');
commit('next PR');
gate('PR 5: mở sau khi PR 4 đã merge', broken);

gate('CI cấu hình sai: không tìm thấy commit gốc', '0123456789012345678901234567890123456789');

for (const d of [repo, bin]) fs.rmSync(d, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node 02-pr.mjs</code></pre>
<div class="out">quét TOÀN BỘ trên main: =&gt; 4 phát hiện (2 luật)

######## PR 1: chỉ sửa README
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (1 luật)
BLOCK: no new finding
GATE: GREEN
(exit 0)

######## PR 2: thêm route xuất danh sách
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-sqli-taint  [CRITICAL]
    source: dòng 2  -&gt;  sink: dòng 3
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (1 luật)
BLOCK: new blocking finding
GATE: RED (new blocking finding)
(exit 1)
…</div>
<p>The first line is a full scan of <code>main</code>: it carries 4 findings, yet the README-only PR 1 is green. PR 2 adds an export route, turns red, and lists only the new line.</p>
<p>And when CI is misconfigured and passes a base commit that does not exist, the gate says <code>GATE: ERROR</code> and exits 2 instead of pretending to be green:</p>
<div class="out">…
######## CI cấu hình sai: không tìm thấy commit gốc
GATE: ERROR (cannot read rules from 0123456789012345678901234567890123456789)
fatal: not a tree object: 0123456789012345678901234567890123456789
(exit 2)</div>

<h3>The attacker's view: a PR that removes its own alarm</h3>
<p>A PR author (malicious, or merely in a hurry) can edit any file in their branch, rule files included. PR 3 empties the blocking rules and adds a data deletion carrying <code>// nosemgrep</code> (a comment telling Semgrep to ignore that line):</p>
<div class="out">…
######## PR 3 qua một cổng NGÂY THƠ (luật lấy từ chính nhánh PR)
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (0 luật)
(exit 0)

######## PR 3: xoá luật + thêm nosemgrep
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-sqli-taint  [CRITICAL]
    source: dòng 2  -&gt;  sink: dòng 3
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (1 luật)
REVIEW: this change adds a nosemgrep comment
BLOCK: new blocking finding
GATE: RED (new blocking finding)
(exit 1)
…</div>
<p>The naive gate is green with 0 rules (<code>0 luật</code>). That is the simulation's behaviour; real Semgrep may treat an empty rule file as a configuration error, but editing the pattern so that it matches nothing gives the same result. The gate taking rules from the base commit is still red. But look closely: only <code>export.mjs</code> is reported; the <code>DELETE</code> in <code>purge.mjs</code> is still <strong>hidden by nosemgrep</strong>, and only the <code>REVIEW</code> line gives it away. That line blocks nothing: a person has to read it. Disciplined suppression is <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">lesson 3.5</a>.</p>
<p><strong>An option: <code>--disable-nosem</code>.</strong> This flag tells Semgrep to <em>stop</em> obeying <code>nosemgrep</code> comments. Run PR 3 again with it (rules from the trusted copy) and the <code>DELETE</code> shows up:</p>
<div class="out">…
######## PR 3: lượt kiểm toán với --disable-nosem
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
src/purge.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$executeRawUnsafe('DELETE FROM loans WHERE room = ' 
=&gt; 2 phát hiện (2 luật)
(exit 1)
…</div>
<table><thead><tr><th>Where to put <code>--disable-nosem</code></th><th>You gain</th><th>You pay</th></tr></thead><tbody>
<tr><td>In the PR gate</td><td>no new line can silence itself</td><td>a legitimate, approved exception <em>added in the PR</em> is red too, so you need another approval path</td></tr>
<tr><td>In a periodic audit scan</td><td>you see everything being hidden and can review it</td><td>legitimate exceptions are reported again; detection is late, after the merge</td></tr></tbody></table>
<p>A small team usually lets the gate obey <code>nosemgrep</code>, keeps the <code>REVIEW</code> line and adds the audit scan. For critical code where self-granted exceptions are unacceptable, put the flag in the gate itself.</p>
<div class="callout danger"><p>Two more doors this script cannot close: a PR can edit <code>.semgrepignore</code>, and on the <code>pull_request</code> event it can edit the workflow file itself. Require owner review (CODEOWNERS) for <code>.github/</code>, <code>rules/</code>, <code>tools/</code> and <code>.semgrepignore</code>, and require this check in a ruleset (branch rules).</p></div>

<h3>Putting it on GitHub Actions</h3>
<p>Save <code>ci/semgrep.yml</code> (in a real repository it lives in <code>.github/workflows/</code>):</p>
<pre><code class="language-yaml">name: semgrep
on:
  pull_request:
  schedule:
    - cron: '17 2 * * 1' # FULL scan every week
permissions:
  contents: read
jobs:
  diff-gate:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    container:
      image: semgrep/semgrep:1.188.0 # better still: also pin @sha256:…
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # history is needed to compare with the base commit
          persist-credentials: false
      - name: Gate on new findings (our rules)
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          git config --global --add safe.directory "$GITHUB_WORKSPACE"
          git show "$BASE_SHA:tools/gate.sh" &gt; "$RUNNER_TEMP/gate.sh"
          sh "$RUNNER_TEMP/gate.sh" "$BASE_SHA"
      - name: Community packs (report only)
        if: success() || failure()
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          semgrep scan --config p/nodejs --config p/owasp-top-ten &#92;
            --metrics=off --baseline-commit "$BASE_SHA" src
  rules-check:
    # checks the PR BRANCH rules; the gate above still uses the base commit rules
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    container:
      image: semgrep/semgrep:1.188.0
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: semgrep scan --validate --config rules/block --config rules/warn --metrics=off
      - run: semgrep scan --test rules/
  full-scan:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    container:
      image: semgrep/semgrep:1.188.0
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: |
          semgrep scan --config p/nodejs --config p/owasp-top-ten &#92;
            --config rules/block --config rules/warn &#92;
            --metrics=off --no-rewrite-rule-ids --error &#92;
            --sarif-output=semgrep.sarif src
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: always() # a red job must still keep the report
        with:
          name: semgrep-sarif
          path: semgrep.sarif</code></pre>
<p>Read three places in the <code>diff-gate</code> job. <code>fetch-depth: 0</code>: without history there is no baseline to compare with. <code>BASE_SHA</code> goes through <code>env:</code> instead of being pasted into <code>run:</code> (<a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">why</a>). The action is pinned by commit and the image by version, because a scanner is supply chain too: in the <code>tj-actions/changed-files</code> incident (CVE-2025-30066, March 2025) a popular action had code injected that exposed secrets in CI logs. SHA pinning in detail is <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>.</p>
<p><strong>The <code>rules-check</code> job: checking the rules themselves.</strong> The gate takes rules from the base commit, so a PR that breaks a rule file stays green; only after the merge do all later PRs fail. The simulation shows exactly that (the titles say: "PR 4: breaks the warning rule file", "PR 5: opened after PR 4 was merged"; <code>LỖI</code> means "ERROR"):</p>
<div class="out">…
######## PR 4: làm hỏng tệp luật cảnh báo
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (1 luật)
BLOCK: no new finding
GATE: GREEN
(exit 0)

######## PR 5: mở sau khi PR 4 đã merge
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
LỖI: unexpected end of the stream within a flow collection (2:1)
BLOCK: new blocking finding
GATE: ERROR (warn scan exit 5)
(exit 2)
…</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">diff-gate</span><span class="lz-t">Base commit rules</span><span class="lz-d">Asks: does the new code break the rules currently in force?</span></div>
<div class="lz-step"><span class="lz-k">rules-check</span><span class="lz-t">PR branch rules</span><span class="lz-d">Asks: if merged, will the new rule set still load and pass its tests?</span></div></div>
<p>Neither job replaces the other. <code>--validate</code> catches a malformed rule file; <code>--test</code> catches a rule that loads but no longer matches its <code>ruleid:</code> samples. Someone deliberate can still loosen both rule and test, so <code>rules/</code> still needs a reviewer. Make both jobs required checks.</p>
<p><strong>The <code>full-scan</code> job: everything, weekly</strong>, because a diff gate never looks at old debt, and new rules in a downloaded pack may find bugs in code nobody touched. Thanks to <code>--error</code> the job goes red when there are findings; <code>if: always()</code> still uploads the SARIF report from a red job. Red alone is not enough: name the reader, for example the security champion opens the run every Monday morning, downloads the SARIF and files each new finding as a task. Do not count on GitHub's default e-mail to inform the whole team. The trade-off: while old debt remains the job is red every week and easy to ignore; then add a notification step, or clean up and record exceptions until "red" means "something happened" again.</p>
<pre><code class="language-bash">actionlint -no-color ci/semgrep.yml
shellcheck tools/gate.sh</code></pre>
<div class="out">$ actionlint -no-color ci/semgrep.yml
(exit 0)
$ shellcheck tools/gate.sh
(exit 0)
js-yaml OK  ci/semgrep.yml: jobs=diff-gate,rules-check,full-scan
js-yaml OK  rules/block/raw-unsafe.yaml: luật=labflow-no-raw-unsafe,labflow-no-prisma-raw
js-yaml OK  rules/warn/sqli-taint.yaml: luật=labflow-sqli-taint
js-yaml OK  ci/alt-regex.yaml: luật=labflow-no-raw-unsafe-regex
js-yaml OK  ci/alt-inside.yaml: luật=labflow-no-raw-unsafe-in-route</div>
<p>Both real tools report nothing (exit 0); the <code>js-yaml OK</code> lines are the authoring machine re-reading the YAML (<code>luật</code> means "rules"). This proves syntax only, not that the workflow behaves on GitHub.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner, may not use Docker, and has no Semgrep) — on your machine you should see:</strong> push <code>rules/</code>, <code>tools/gate.sh</code>, <code>src/</code> and the workflow to <code>main</code> of <em>your own</em> repository, then open a PR adding a <code>$queryRawUnsafe</code> call. <strong>Done when:</strong> the <code>diff-gate</code> job is red and names only the new line; a README-only PR is green. The very first PR that introduces the gate fails because the base commit has no <code>tools/gate.sh</code> or <code>rules/</code> yet: that is intentional, merge the gate first. Also check the printed rule IDs: thanks to <code>--no-rewrite-rule-ids</code> it should be <code>labflow-no-raw-unsafe</code> with no path. Then open a PR that deliberately breaks the YAML under <code>rules/</code>: the <code>rules-check</code> job must be red.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>You truly need <code>$queryRawUnsafe</code></strong> (a dynamic table name on PostgreSQL)? Grant an exception on that one line: <code>// nosemgrep: labflow-no-raw-unsafe</code>, with a reason, the table name taken from a fixed list, and a reviewer. Do not disable the rule. This short ID matches whether or not the scan uses <code>--no-rewrite-rule-ids</code>: when the ID gets a path prefix, Semgrep still accepts its tail (checked with Semgrep 1.188.0 on 9 December 2026). In scans <em>outside</em> the gate (on your machine, in a script, in the weekly job), add the flag so the printed IDs equal the ones in the gate.</li>
<li><strong>Your TypeScript code uses <code>this.prisma</code> or <code>tx</code></strong>? The rule intends <code>$DB</code> to cover both; add your project's real call styles to the test file to be sure.</li>
<li><strong>Your SWP391 project has Spring Boot</strong>? Same thinking: write rules for the team's dangerous habits (concatenating into queries) and run <code>p/java</code> alongside.</li>
<li><strong>A rebase or file rename</strong> makes old bugs look new? It can happen depending on how the tool matches findings. Read the result before accepting that you caused it.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>Downloaded packs run in <strong>report-only</strong> mode first; only a small set of rules verified as accurate may block.</li>
<li>Own rules grow from real bugs: each review or incident that finds a bug pattern adds a rule with a test. A <strong>security champion</strong> (the security contact inside a dev team) looks after the rules folder.</li>
<li>Exceptions have an approver and a review date. The SARIF report (a standard format for scan results) is kept with the release as evidence when a customer asks.</li>
<li>Outsourcing projects: the customer may dictate the tool and forbid sending data out. Ask before using <code>--config auto</code> or logging in to a platform.</li>
<li>In your first week as an intern a typical task is "the semgrep job is red, take a look": open the line, read the <code>message</code>, decide whether it is a ban rule or taint, fix the code; do not add <code>nosemgrep</code> on your own.</li>
</ul>

<h3>cuongthai.com today, and when one VPS plus a script is enough</h3>
<div class="note-ct"><p>cuongthai.com uses Express, TypeScript and Prisma on PostgreSQL; GitHub Actions currently runs lint and typecheck, and deployment is a hand-run script. Typecheck does not object to a concatenated SQL string: it is still a valid <code>string</code>.</p></div>
<p>A right-sized step (a proposal, not something already done): copy the ban rule into the repository and run <code>semgrep scan --config rules/block --error --metrics=off --no-rewrite-rule-ids</code> on the backend source folder, on your machine or in the script before deploying. One person with one VPS needs no findings management platform, and no diff gate while the finding count is 0. The full PR gate is worth building when a second person pushes code, when old debt is too large to fix now, or when a customer asks for evidence.</p>

<h3>Interviewers will ask</h3>
<p><strong>(Intern/Fresher) "How does Semgrep differ from grep?"</strong> Sample answer: Semgrep parses the code and matches structure; line breaks and spacing do not matter, text in a comment is not a call; it has metavariables and <code>...</code>. <em>Follow-up:</em> why still test rules? (One code shape has many variants.) <em>Common mistake:</em> "Semgrep runs the program to find bugs".</p>
<p><strong>(Intern/Fresher) "The SAST job prints findings but stays green. Why?"</strong> Sample answer: <code>semgrep scan</code> exits 0 by default; it needs <code>--error</code>, or someone added <code>|| true</code>. <em>Follow-up:</em> exit 1 versus exit 7? (1 means findings, fixed by whoever wrote the code; 7 means missing configuration, so nothing was really scanned, fixed by whoever owns the pipeline. Both must be red. A broken rule usually gives a different code: 4 invalid pattern, 5 unparseable YAML; 2 is a fatal error.) <em>Common mistake:</em> "the tool is probably broken".</p>
<p><strong>(1–2 years) "When a pattern rule and when taint?"</strong> Sample answer: a function that should never be called in this project gets a pattern rule, simple and hard to miss; a legitimate function that is dangerous with outside data gets taint, quieter but it misses data crossing functions the edition cannot follow. <em>Follow-up:</em> what is <code>focus-metavariable</code> for? <em>Common mistake:</em> "taint is always better".</p>
<p><strong>(3+ years) "Design a SAST gate for a five-year-old repository with hundreds of findings."</strong> Sample answer: block new findings against the base commit, give old debt a register with owners, keep downloaded packs report-only, load rules from a protected branch, run scheduled full scans, measure which rules are ignored most and fix them. <em>Follow-up:</em> how could a PR author get around it? (Editing rules, ignore files, the workflow, suppression comments.) <em>Common mistake:</em> "fix everything first, then switch it on".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-attack.mjs src</code> and <code>node mini-semgrep.mjs --config rules/block --error src</code>. Next to each finding write: real hole or policy violation only.</li>
<li>In <code>rules/warn/sqli-taint.yaml</code>, change the sanitizer <code>Number(...)</code> to <code>parseInt(...)</code>. Predict, then run <code>--test rules</code> and scan <code>src</code>. Restore it.</li>
<li>Delete the line <code>focus-metavariable: $SQL</code>, run the same two commands and explain why <code>byItem</code> is now reported. Restore it.</li>
<li>Add <code>// nosemgrep: labflow-no-raw-unsafe</code> right above the <code>return</code> in <code>src/repo.mjs</code> and scan with <code>rules/block</code>. Can the hostile <code>byRoom</code> request still read data? Remove the comment. (The simulation skips any line containing <code>nosemgrep</code> and ignores the ID; real Semgrep does read the ID: this short ID matches with or without <code>--no-rewrite-rule-ids</code>, while another rule’s ID hides nothing.)</li>
<li>If Semgrep is installed: run <code>semgrep --test rules/</code>, compare with the simulation and note every difference.</li>
</ol><p><strong>Done when:</strong> step 1 shows 4 findings of which you marked 2 as real holes; step 2 reports 1 wrong annotation (<code>SAI</code>) in the test and 2 findings in the scan (lines 7 and 12); step 3 also 1 wrong annotation and 2 findings (lines 7 and 16); step 4 drops to 3 findings while the hole is still there.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Rule</span><span class="v">YAML describing a code shape to report.</span></div>
<div class="kv"><span class="k">Rule pack</span><span class="v">A ready bundle of rules, referenced as p/name.</span></div>
<div class="kv"><span class="k">Metavariable</span><span class="v">An uppercase $X standing for any piece of code.</span></div>
<div class="kv"><span class="k">Taint mode</span><span class="v">Reports when data from a source reaches a sink.</span></div>
<div class="kv"><span class="k">focus-metavariable</span><span class="v">Narrows what counts to one piece, such as the first argument.</span></div>
<div class="kv"><span class="k">Baseline commit</span><span class="v">Only findings absent at that commit are shown.</span></div>
<div class="kv"><span class="k">nosemgrep</span><span class="v">A comment telling Semgrep to ignore the finding on that line.</span></div>
<div class="kv"><span class="k">SARIF</span><span class="v">Standard JSON so other platforms can read findings.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li><code>p/…</code> packs give general coverage; your own rules catch your project's habits.</li>
<li>Ban rules are simple and stand at the gate; taint rules are quieter, but Community Edition traces only within one function.</li>
<li>Rules are code: they carry <code>ruleid:</code>, <code>ok:</code>, <code>todoruleid:</code> and need review when changed.</li>
<li>Without <code>--error</code> there is no gate; tell "red for a finding" apart from "red because the tool broke".</li>
<li><code>--baseline-commit</code> blocks new problems; a scheduled full scan is still needed.</li>
<li>Load rules from the base commit, and watch <code>nosemgrep</code>, <code>.semgrepignore</code> and the workflow.</li>
</ul>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/pattern-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Pattern syntax</span><span class="lc-sub">Metavariables, ellipsis, strings: read it when a rule does not match as you expect.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/rule-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Rule syntax</span><span class="lc-sub">Every key of a rule: severity, pattern-not, metavariable-regex, paths, fix.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/data-flow/taint-mode" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Taint analysis</span><span class="lc-sub">Sources, sinks, sanitizers and the single-function limit.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/testing-rules" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Testing rules</span><span class="lc-sub">ruleid, ok, todoruleid and the test command.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">What --error, --baseline-commit, --metrics and exit codes mean.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/ignoring-files-folders-code" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Ignoring files and code</span><span class="lc-sub">What the default .semgrepignore skips and how nosemgrep is written.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/p/owasp-top-ten" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Registry — p/owasp-top-ten</span><span class="lc-sub">See which rules the pack holds before enabling it.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/p/nodejs" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Registry — p/nodejs</span><span class="lc-sub">The pack for Node.js code.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/p/java" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Registry — p/java</span><span class="lc-sub">The pack for Java code.</span></span>
</a>
<a class="link-card" href="https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Prisma — Raw queries</span><span class="lc-sub">Official: which methods are safe and where Prisma.raw bites.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">CVE-2025-30066: why actions are pinned by SHA.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Semgrep và quy tắc tự viết</span>
<h2>Một quy tắc mười dòng biết thói quen của dự án bạn tốt hơn cả một bộ quy tắc tải về</h2>
<p class="lead">Chạy bộ quy tắc có sẵn thế nào, viết luật cấm <code>$queryRawUnsafe</code> ra sao, khi nào cần chế độ taint, và làm sao PR chỉ bị chặn vì lỗi nó mới thêm? Học xong bạn viết được luật Semgrep có test, và dựng được một cổng PR mà tác giả PR khó tự nới.</p>

<h3>Semgrep là gì, và một luật gồm những gì</h3>
<p><strong>Semgrep</strong> là công cụ SAST (phân tích tĩnh: đọc mã, không chạy) tìm mã theo <em>hình dáng</em>. Liên tưởng: <code>grep</code> tìm đúng chữ trong sách, Semgrep tìm đúng <em>kiểu câu</em>, dù câu đó xuống dòng hay đổi tên biến. Phần lõi mã nguồn mở gọi là <strong>Semgrep Community Edition</strong> (bản cộng đồng, giấy phép LGPL-2.1); phân tích sâu hơn qua nhiều hàm, nhiều tệp thuộc bản trả phí.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bảo mật web 10.2</a> và <a href="/courses/prisma-orm/learn?lessonSlug=pr-10-1-bon-ham-tho">Prisma 10.1</a>: Semgrep là một trong các máy quét; các hàm thô tên có <code>Unsafe</code> nhận chuỗi SQL nên nối dữ liệu người dùng vào là SQL injection. Bài này biến những điều đó thành <strong>luật chạy trong đường ống</strong>.</p></div>
<p>Từ <a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">bài 3.1</a> chỉ cần nhớ: SAST theo luồng dữ liệu đi từ <strong>source</strong> (nguồn dữ liệu bẩn, do người ngoài điều khiển) tới <strong>sink</strong> (đích nguy hiểm, nơi chữ được hiểu thành lệnh).</p>
<p><strong>Rule</strong> (quy tắc, luật) là một đoạn YAML. Bốn trường bắt buộc: <code>id</code>, <code>languages</code>, <code>severity</code> (mức: <code>LOW</code>, <code>MEDIUM</code>, <code>HIGH</code>, <code>CRITICAL</code>), <code>message</code>; cộng phần mô tả hình dáng. Tên cũ <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code> ứng với <code>LOW</code>, <code>MEDIUM</code>, <code>HIGH</code>.</p>
<table><thead><tr><th>Cú pháp</th><th>Nghĩa đời thường</th><th>Ví dụ</th></tr></thead><tbody>
<tr><td><code>$DB</code>, <code>$SQL</code></td><td><strong>Metavariable</strong> (biến đại diện): ô trống "cái gì đó". Sau <code>$</code> chỉ được chữ HOA, số, <code>_</code></td><td><code>$DB.query($SQL)</code></td></tr>
<tr><td><code>...</code></td><td>"bao nhiêu thứ cũng được, kể cả không có"</td><td><code>exec(...)</code></td></tr>
<tr><td><code>"..."</code></td><td>một chuỗi bất kỳ</td><td><code>Prisma.raw("...")</code></td></tr>
<tr><td><code>pattern-either</code></td><td>HOẶC</td><td>hai tên hàm</td></tr>
<tr><td><code>patterns</code></td><td>VÀ (mọi điều kiện con)</td><td>khớp A nhưng không khớp B</td></tr>
<tr><td><code>pattern-not</code></td><td>trừ trường hợp này</td><td>bỏ chuỗi cố định</td></tr>
<tr><td><code>pattern-inside</code></td><td>chỉ tính khi chỗ khớp <em>nằm trong</em> khối bao quanh này</td><td><code>$APP.get($PATH, ...)</code></td></tr>
<tr><td><code>pattern-not-inside</code></td><td>bỏ nếu chỗ khớp nằm trong khối bao quanh này</td><td><code>$APP.get('/admin/report', ...)</code></td></tr></tbody></table>
<p><strong>Ví dụ về ngữ cảnh bao quanh.</strong> <code>pattern</code> hỏi "dòng này trông thế nào?", còn <code>pattern-inside</code> hỏi thêm "nó đang <em>đứng ở đâu</em>?". Giống nội quy "không ăn uống <em>trong phòng máy</em>, trừ phòng trực": cùng một hành động, đúng hay sai tuỳ chỗ. Muốn giới hạn theo hàm, route hay lớp thì dùng hai toán tử này, đặt trong <code>patterns</code>. Lưu <code>ci/alt-inside.yaml</code> (viết cho dự án Express; để ngoài <code>rules/</code> vì chỉ để minh hoạ):</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-raw-unsafe-in-route
    languages: [javascript, typescript]
    severity: HIGH
    message: Route handlers must not call $queryRawUnsafe.
    patterns:
      - pattern: $DB.$queryRawUnsafe(...)
      # chỉ tính khi lời gọi nằm TRONG một route GET của Express
      - pattern-inside: $APP.get($PATH, ...)
      # trừ route báo cáo nội bộ đã được duyệt
      - pattern-not-inside: $APP.get('/admin/report', ...)</code></pre>
<table><thead><tr><th>Lời gọi <code>$queryRawUnsafe</code> nằm ở đâu</th><th>Luật này</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>trong <code>app.get('/loans', …)</code></td><td>Báo</td><td>khớp lời gọi VÀ nằm trong route GET</td></tr>
<tr><td>trong <code>app.get('/admin/report', …)</code></td><td>Im</td><td><code>pattern-not-inside</code> loại route đã duyệt</td></tr>
<tr><td>trong hàm ở <code>repo.mjs</code>, hoặc trong <code>app.post(…)</code></td><td>Im</td><td>không nằm trong <code>$APP.get(...)</code>: thu hẹp ngữ cảnh cũng là mở chỗ lọt</td></tr></tbody></table>
<p>Mô phỏng của bài (giới thiệu ở dưới) <strong>không hiểu</strong> hai khoá này và dừng lại thay vì đoán. Sau khi dựng xong thư mục thực hành, lệnh <code>node mini-semgrep.mjs --config ci/alt-inside.yaml src</code> in:</p>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
LỖI: mô phỏng không hiểu: pattern-inside</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep) — trên máy bạn, cần thấy:</strong> chạy <code>semgrep --validate --config ci/alt-inside.yaml</code>, rồi quét một tệp Express có đủ ba trường hợp trong bảng. <strong>Đạt khi:</strong> chỉ lời gọi trong <code>/loans</code> bị báo. Bảng trên suy từ định nghĩa trong tài liệu, chưa phải kết quả chạy.</p></div>
<p>Vì <code>$queryRawUnsafe</code> có chữ thường, theo quy tắc đặt tên trên nó <strong>không</strong> phải metavariable hợp lệ. Bài dùng nó như tên phương thức viết nguyên chữ; trang cú pháp không nói rõ công cụ xử lý ra sao với tên kiểu này, nên bước chạy test luật ở dưới là bắt buộc trên máy bạn.</p>

<h3>Chạy bộ quy tắc có sẵn: p/owasp-top-ten, p/java, p/nodejs</h3>
<p><strong>Rule pack</strong> (bộ quy tắc) là một gói luật do người khác viết, lấy từ <strong>Semgrep Registry</strong> (kho luật trên mạng) bằng tiền tố <code>p/</code>. Giống mua bộ đề kiểm tra in sẵn: có ngay, nhưng không biết lớp bạn hay sai gì.</p>
<table><thead><tr><th>Bộ</th><th>Theo tên, nhắm vào</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>p/owasp-top-ten</code></td><td>các nhóm lỗi trong danh sách <a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">OWASP Top 10</a></td><td>bức tranh chung cho ứng dụng web</td></tr>
<tr><td><code>p/nodejs</code></td><td>mã Node.js</td><td>API Express của bạn</td></tr>
<tr><td><code>p/java</code></td><td>mã Java</td><td>phần Spring Boot của LabFlow (<a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">bài 3.4</a>)</td></tr></tbody></table>
<p>Danh sách luật trong mỗi bộ thay đổi theo thời gian, nên mở trang của bộ để xem nó đang chứa gì, đừng đoán theo tên.</p>
<pre><code class="language-bash">pipx install semgrep          <span class="tok-comment"># hoặc trên macOS: brew install semgrep</span>
semgrep scan --config p/nodejs --config p/owasp-top-ten --metrics=off src
semgrep scan --config p/java --metrics=off --sarif-output=java.sarif backend-java/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep) — trên máy bạn, cần thấy:</strong> Semgrep tải luật từ mạng, quét thư mục chỉ định rồi in số luật, số tệp đã quét và các phát hiện. <code>backend-java/</code> là chỗ bạn thay bằng thư mục Java thật. <strong>Đạt khi:</strong> phần tóm tắt cho thấy số tệp đã quét lớn hơn 0; quét 0 tệp mà "sạch" là chưa quét gì.</p></div>
<p>Ba điều cần biết trước khi chạy trên mã của khách:</p>
<ul>
<li><strong>Mã thoát.</strong> <code>semgrep scan</code> mặc định thoát 0 dù có phát hiện. Thêm <code>--error</code> thì thoát 1 khi có phát hiện. Các mã khác báo lượt quét hỏng, theo trang tham chiếu lệnh: <code>2</code> là lỗi nặng (fatal error), <code>4</code> là mẫu (pattern) không hợp lệ, <code>5</code> là YAML không đọc được, <code>7</code> là thiếu cấu hình (missing configuration).</li>
<li><strong>Dữ liệu gửi đi.</strong> <code>--metrics</code> mặc định <code>auto</code>: gửi số liệu khi luật được kéo từ máy chủ Semgrep; <code>--metrics=off</code> tắt. <code>--config auto</code> còn đăng nhập vào Registry kèm URL dự án của bạn. Dự án có hợp đồng bảo mật thì hỏi trước.</li>
<li><strong>Tệp bị bỏ qua.</strong> Mẫu <code>.semgrepignore</code> mặc định loại cả <code>node_modules/</code>, <code>dist/</code>, <code>test/</code>, <code>tests/</code>; tệp trên 1 MB cũng bị bỏ.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — job SAST xanh suốt sáu tháng vì thiếu <code>--error</code>.</strong> Phát hiện vẫn được in trong log, nhưng không ai mở log của job xanh. Cũng đừng "chữa" job đỏ bằng <code>|| true</code>: nó nuốt luôn lỗi "luật hỏng" và "tải luật thất bại". Cách tránh: quyết định rõ phần nào chặn (<code>--error</code>), phần nào chỉ báo, và cài một lỗi mẫu để thấy cổng còn đỏ được.</p></div>

<h3>Bàn thực hành: phiếu mượn thiết bị có lỗi thật</h3>
<p>Máy soạn không có Semgrep, nên bài kèm <code>mini-semgrep.mjs</code>: một <strong>mô phỏng</strong> đọc chính các tệp luật YAML của bài và hiểu một phần rất nhỏ của cú pháp. Output của nó <strong>không phải</strong> output Semgrep. Bạn gõ lại được mọi thứ với Node 22.18 trở lên (Windows: dùng WSL, tức Linux chạy trong Windows).</p>
<pre><code class="language-bash">mkdir -p dso32/src dso32/src-fixed dso32/rules/block dso32/rules/warn dso32/tools dso32/ci
cd dso32 &amp;&amp; npm init -y &amp;&amp; npm install js-yaml@4.2.0</code></pre>
<p>Prisma thật cần cơ sở dữ liệu và bước sinh mã, nên bài thay bằng một bản giả tí hon trên SQLite có sẵn của Node. Lưu thành <code>src/fake-prisma.mjs</code>:</p>
<pre><code class="language-javascript">// PRISMA GIẢ chạy trên node:sqlite, đủ để thấy hai kiểu gọi. Không phải Prisma thật.
import { DatabaseSync } from 'node:sqlite';

export function fakePrisma() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE loans (id INTEGER PRIMARY KEY, user_id INTEGER, room TEXT, item TEXT);
    INSERT INTO loans VALUES (1, 1, 'B201', 'iot-kit'), (2, 2, 'B305', 'drone'), (3, 2, 'B201', 'camera');
  &#96;);
  return {
    // chữ SQL nhận nguyên văn
    async $queryRawUnsafe(sql, ...params) { return db.prepare(sql).all(...params); },
    // tagged template: mỗi chỗ chèn thành một tham số "?"
    async $queryRaw(strings, ...values) { return db.prepare(strings.join('?')).all(...values); },
  };
}</code></pre>
<p><strong>Tagged template</strong> (template literal có hàm đứng trước) là chìa khoá: <code>$queryRaw</code> nhận phần chữ và phần giá trị <em>tách riêng</em>, còn <code>$queryRawUnsafe</code> nhận một chuỗi đã trộn xong. Đây là năm đường đi tới SQL của app, lưu ở <code>src/loans.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow: phiếu mượn thiết bị — CỐ Ý có lỗi, chỉ chạy trên máy mình.
import { findByRoom } from './repo.mjs';

export async function search(prisma, req) {
  const keyword = req.query.q;
  const sql = &#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId} AND item LIKE '%&#36;{keyword}%'&#96;;
  return prisma.$queryRawUnsafe(sql);
}

export async function byId(prisma, req) {
  const id = Number(req.query.id);
  return prisma.$queryRawUnsafe(&#96;SELECT id, item FROM loans WHERE id = &#36;{id} AND user_id = &#36;{req.userId}&#96;);
}

export async function byItem(prisma, req) {
  return prisma.$queryRawUnsafe('SELECT id, item FROM loans WHERE item = ? AND user_id = ?', req.query.item, req.userId);
}

export async function byRoom(prisma, req) {
  return findByRoom(prisma, req.query.room, req.userId);
}

export async function mine(prisma, req) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId}&#96;;
}</code></pre>
<p>Và <code>src/repo.mjs</code>, tầng truy vấn nằm ở tệp riêng:</p>
<pre><code class="language-javascript">export async function findByRoom(prisma, room, userId) {
  return prisma.$queryRawUnsafe("SELECT id, item FROM loans WHERE user_id = " + userId + " AND room = '" + room + "'");
}</code></pre>
<p>Trước khi viết luật, phải biết chỗ nào lỗi thật. <code>01-attack.mjs</code> bật app trên <code>127.0.0.1:20365</code>, gửi request rồi tự tắt. Chỉ tấn công app của chính mình, trên máy mình.</p>
<pre><code class="language-javascript">// Bật API trên 127.0.0.1, gửi request lành rồi request độc, tự tắt.
// Dùng: node 01-attack.mjs src   |   node 01-attack.mjs src-fixed
import http from 'node:http';

const dir = process.argv[2] ?? 'src';
const handlers = await import(&#96;./&#36;{dir}/loans.mjs&#96;);
const { fakePrisma } = await import(&#96;./&#36;{dir}/fake-prisma.mjs&#96;);
const prisma = fakePrisma();

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    const query = Object.fromEntries(url.searchParams);
    // Đăng nhập GIẢ: mọi request đều là user số 1.
    const rows = await handlers[url.pathname.slice(1)](prisma, { query, userId: 1 });
    res.end(rows.map((r) =&gt; &#96;&#36;{r.id}:&#36;{r.item}&#96;).join(' ') || '(rỗng)');
  } catch {
    res.statusCode = 500;
    res.end('error');
  }
});

const requests = [
  ['search', { q: 'iot' }], ['search', { q: "x' OR 1=1 --" }],
  ['byId', { id: '1' }], ['byId', { id: '1 OR 1=1' }],
  ['byItem', { item: "x' OR 1=1 --" }],
  ['byRoom', { room: 'B201' }], ['byRoom', { room: "x' OR '1'='1" }],
  ['mine', {}],
];

await new Promise((ok) =&gt; server.listen(20365, '127.0.0.1', ok));
try {
  console.log(&#96;mã: &#36;{dir}&#96;);
  for (const [route, params] of requests) {
    const url = &#96;http://127.0.0.1:20365/&#36;{route}?&#36;{new URLSearchParams(params)}&#96;;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const shown = Object.entries(params).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ');
    console.log(&#96;/&#36;{route.padEnd(7)} &#36;{shown.padEnd(21)} &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
}</code></pre>
<pre><code class="language-bash">node 01-attack.mjs src</code></pre>
<div class="out">mã: src
/search  q=iot                 200 1:iot-kit
/search  q=x' OR 1=1 --        200 1:iot-kit 2:drone 3:camera
/byId    id=1                  200 1:iot-kit
/byId    id=1 OR 1=1           500 error
/byItem  item=x' OR 1=1 --     200 (rỗng)
/byRoom  room=B201             200 1:iot-kit
/byRoom  room=x' OR '1'='1     200 1:iot-kit 2:drone 3:camera
/mine                          200 1:iot-kit</div>
<p>Mỗi phiếu in dạng <code>id:tên</code>. User số 1 chỉ được thấy phiếu <code>1:iot-kit</code>. <code>search</code> và <code>byRoom</code> trả cả phiếu của người khác: <strong>lỗi thật</strong>. <code>byItem</code> trả rỗng vì tuy gọi hàm <code>Unsafe</code>, dữ liệu đi bằng tham số <code>?</code> (PostgreSQL viết <code>$1</code>). <code>byId</code> không bị tiêm vì đã ép <code>Number</code>; <code>1 OR 1=1</code> thành <code>NaN</code> và câu lệnh lỗi 500, an toàn nhưng xấu. Vậy: bốn lời gọi <code>Unsafe</code>, chỉ hai lỗ hổng.</p>

<h3>Viết luật cấm $queryRawUnsafe</h3>
<p>Có hai câu hỏi khác nhau. "Ai gọi hàm nguy hiểm?" và "dữ liệu người ngoài có tới được đó không?". <strong>Luật cấm</strong> trả lời câu đầu: không cần phân tích gì, cứ gọi là báo. Giống nội quy "không mang bật lửa vào kho", bất kể bạn định đốt hay không. Lưu <code>rules/block/raw-unsafe.yaml</code>:</p>
<pre><code class="language-yaml">rules:
  # LUẬT CẤM: không cần biết dữ liệu từ đâu, cứ gọi là báo
  - id: labflow-no-raw-unsafe
    languages: [javascript, typescript]
    severity: HIGH
    message: Use the $queryRaw or $executeRaw tagged template; Unsafe methods need a reviewed exception.
    metadata:
      cwe: 'CWE-89'
    pattern-either:
      - pattern: $DB.$queryRawUnsafe(...)
      - pattern: $DB.$executeRawUnsafe(...)

  # Cửa hông: Prisma.raw chèn chữ thẳng vào câu SQL, trừ khi là chuỗi cố định
  - id: labflow-no-prisma-raw
    languages: [javascript, typescript]
    severity: HIGH
    message: Prisma.raw() with a non-constant value is not parameterised.
    patterns:
      - pattern: Prisma.raw($TEXT)
      - pattern-not: Prisma.raw("...")</code></pre>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">id</span><span class="lz-v">Tên luật, dùng khi tắt cảnh báo và khi đếm.</span></div>
<div class="lz-layer"><span class="lz-k">languages</span><span class="lz-v">Tệp nào được đọc: javascript, typescript.</span></div>
<div class="lz-layer"><span class="lz-k">message</span><span class="lz-v">Thứ lập trình viên đọc: nói luôn <em>phải làm gì thay thế</em>.</span></div>
<div class="lz-layer"><span class="lz-k">metadata</span><span class="lz-v">Thông tin kèm, ví dụ CWE-89 (mã loại lỗi SQL injection).</span></div>
<div class="lz-layer"><span class="lz-k">pattern…</span><span class="lz-v">Hình dáng mã cần tìm.</span></div></div>
<p>Luật thứ hai bịt một cửa hông. <code>Prisma.raw()</code> chèn chữ thẳng vào câu SQL, kể cả khi nằm trong <code>$queryRaw</code> an toàn; tài liệu Prisma nêu đây là cách làm hỏng tham số hoá. <code>pattern-not</code> chừa trường hợp chuỗi viết cứng.</p>
<p>Luật cũng là mã, nên phải có test. Quy ước của Semgrep: đặt tệp mẫu cùng tên cạnh tệp luật, ghi chú thích <em>ngay trên</em> dòng cần kiểm: <code>ruleid:</code> (phải báo), <code>ok:</code> (phải im), <code>todoruleid:</code> (đáng lẽ phải báo nhưng chưa bắt được). Lưu <code>rules/block/raw-unsafe.js</code>:</p>
<pre><code class="language-javascript">// ruleid: labflow-no-raw-unsafe
prisma.$queryRawUnsafe(sql);
// ruleid: labflow-no-raw-unsafe
await tx.$executeRawUnsafe('DELETE FROM loans WHERE id = ' + id);
// ok: labflow-no-raw-unsafe
prisma.$queryRaw&#96;SELECT id FROM loans WHERE id = &#36;{id}&#96;;
// ok: labflow-no-raw-unsafe
logger.info('do not call $queryRawUnsafe here');

// ruleid: labflow-no-prisma-raw
prisma.$queryRaw&#96;SELECT id FROM loans ORDER BY &#36;{Prisma.raw(column)}&#96;;
// ok: labflow-no-prisma-raw
prisma.$queryRaw&#96;SELECT id FROM loans ORDER BY &#36;{Prisma.raw('room')}&#96;;

// todoruleid: labflow-no-raw-unsafe
prisma['$queryRawUnsafe'](sql);
const { $queryRawUnsafe: run } = prisma;
// todoruleid: labflow-no-raw-unsafe
run(sql);</code></pre>
<p>Lệnh thật là <code>semgrep --test rules/</code>. Mô phỏng của bài có cờ <code>--test</code> làm cùng ý tưởng (mã của nó ở mục sau):</p>
<pre><code class="language-bash">node mini-semgrep.mjs --test rules</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
chưa bắt được rules/block/raw-unsafe.js:16  prisma['$queryRawUnsafe'](sql);
chưa bắt được rules/block/raw-unsafe.js:19  run(sql);
rules/block/raw-unsafe.yaml: ruleid=3 ok=3 todoruleid=2
rules/warn/sqli-taint.yaml: ruleid=1 ok=2 todoruleid=0
=&gt; mọi ruleid/ok đúng</div>
<p>Đọc từ dưới lên: mọi <code>ruleid</code> và <code>ok</code> đúng, nhưng hai dòng "chưa bắt được" là hai cách <strong>lách luật</strong>: gọi qua chuỗi <code>prisma['…']</code> và đổi tên khi tách hàm ra khỏi object. Đó là kết quả của mô phỏng; công cụ thật có thể khôn hơn ở trường hợp nào đó, và chỉ <code>semgrep --test</code> mới cho biết. Dù sao, ghi chúng vào tệp test để giới hạn của luật nằm trên giấy chứ không trong trí nhớ.</p>
<p>Nếu máy bạn không khớp được tên <code>$queryRawUnsafe</code> viết nguyên chữ, dạng thay thế là bắt mọi lời gọi phương thức rồi lọc tên bằng <code>metavariable-regex</code> (biểu thức chính quy áp lên biến đại diện, neo từ đầu chuỗi):</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-raw-unsafe-regex
    languages: [javascript, typescript]
    severity: HIGH
    message: Unsafe raw query method.
    patterns:
      - pattern: $DB.$METHOD(...)
      # so tên phương thức bằng biểu thức chính quy
      - metavariable-regex:
          metavariable: $METHOD
          regex: &#92;$(query|execute)RawUnsafe$</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep; mô phỏng cũng không hiểu <code>metavariable-regex</code>) — trên máy bạn, cần thấy:</strong> chạy <code>semgrep --validate --config rules/block/raw-unsafe.yaml</code>, rồi <code>semgrep --test rules/</code>, rồi <code>semgrep scan --config ci/alt-regex.yaml --metrics=off --no-rewrite-rule-ids src</code>. <strong>Đạt khi:</strong> luật hợp lệ, mọi <code>ruleid</code>/<code>ok</code> qua, và cả hai cách viết cùng chỉ ra những lời gọi <code>Unsafe</code> trong <code>src</code>. Lệch ở đâu thì tin công cụ thật, không tin mô phỏng.</p></div>

<h3>Máy mô phỏng: đọc để hiểu, không để dùng thật</h3>
<p>Lưu <code>mini-semgrep.mjs</code> ở thư mục <code>dso32</code>. Bạn có thể chép nguyên mà chưa cần hiểu hết. Ba ý đáng nhìn: mã được cắt thành <strong>token</strong> (mảnh) nên chú thích và chữ trong chuỗi không bị khớp nhầm; mẫu được so trên mảnh; phần taint chỉ đi trong <em>một hàm</em>.</p>
<pre><code class="language-javascript">// mini-semgrep: MÔ PHỎNG một phần rất nhỏ của Semgrep, đọc CHÍNH tệp luật YAML.
// Hiểu: pattern, pattern-either, patterns, pattern-not, focus-metavariable,
// mode: taint (chỉ trong một hàm). Gặp khoá khác thì dừng, không đoán.
// Cờ lạ như --metrics, --no-rewrite-rule-ids bị bỏ qua (ở đây ID luôn giữ nguyên).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

// ---------- 1. cắt mã thành mảnh (token): chú thích bị bỏ, chuỗi là MỘT mảnh ----------
const LEX = /(&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/)|('(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*")|(&#96;(?:&#92;&#92;.|[^&#96;&#92;&#92;])*&#96;)|(&#92;.&#92;.&#92;.|[A-Za-z_$][&#92;w$]*|&#92;d+|=&gt;|&#92;+=|===|!==|==|&#92;S)/g;
function lex(code) {
  const out = [];
  for (const m of code.matchAll(LEX)) {
    if (m[1]) continue;
    const line = code.slice(0, m.index).split('&#92;n').length;
    out.push({ v: m[0], type: m[2] ? 'str' : m[3] ? 'tpl' : 'code', line });
  }
  return out;
}

// ---------- 2. so mẫu ----------
const OPEN = ['(', '[', '{'];
const CLOSE = [')', ']', '}'];
// đi tới dấu phẩy hoặc ngoặc đóng ở cùng tầng: trọn MỘT đối số
function argEnd(t, i, stopAtComma = true) {
  for (let depth = 0; i &lt; t.length; i++) {
    if (OPEN.includes(t[i].v)) depth++;
    else if (CLOSE.includes(t[i].v)) { if (depth === 0) return i; depth--; }
    else if (depth === 0 &amp;&amp; (t[i].v === ';' || (stopAtComma &amp;&amp; t[i].v === ','))) return i;
  }
  return i;
}

// khớp mẫu p tại vị trí i của mã t; trả { start, end, vars } hoặc null
function matchAt(p, t, i) {
  const vars = {};
  let j = i;
  for (let k = 0; k &lt; p.length; k++) {
    const want = p[k].v;
    if (want === ',' &amp;&amp; p[k + 1]?.v === '...' &amp;&amp; t[j]?.v === ')') continue; // "..." cũng nhận 0 đối số
    if (want === '...') { j = argEnd(t, j, false); continue; }
    if (/^&#92;$[A-Z_][A-Z_0-9]*$/.test(want)) { // metavariable: chỉ chữ HOA, số, _
      const end = [',', ')'].includes(p[k + 1]?.v) ? argEnd(t, j) : j + 1;
      if (end &lt;= j || !t[j]) return null;
      vars[want] = [j, end];
      j = end;
      continue;
    }
    if (!t[j]) return null;
    if (p[k].type === 'str' &amp;&amp; p[k].v.slice(1, -1) === '...') { if (t[j].type !== 'str') return null; }
    else if (t[j].v !== want) return null;
    j++;
  }
  return { start: i, end: j, vars };
}

// một "toán tử" của luật =&gt; danh sách chỗ khớp
function evaluate(rule, t) {
  const known = ['pattern', 'pattern-either', 'patterns', 'pattern-not', 'focus-metavariable'];
  const used = Object.keys(rule).filter((k) =&gt; k.startsWith('pattern') || k.startsWith('metavariable') || k === 'focus-metavariable');
  for (const k of used) if (!known.includes(k)) throw new Error(&#96;mô phỏng không hiểu khoá "&#36;{k}"&#96;);
  if (rule.pattern) {
    const p = lex(rule.pattern);
    return t.map((_, i) =&gt; matchAt(p, t, i)).filter(Boolean);
  }
  if (rule['pattern-either']) return rule['pattern-either'].flatMap((r) =&gt; evaluate(r, t));
  let found = null;
  for (const part of rule.patterns) {
    if (part.pattern || part['pattern-either']) found = evaluate(part, t);
    else if (part['pattern-not']) {
      const not = lex(part['pattern-not']);
      found = found.filter((m) =&gt; !matchAt(not, t, m.start));
    } else if (part['focus-metavariable']) {
      found = found.map((m) =&gt; ({ ...m, focus: m.vars[part['focus-metavariable']] }));
    } else throw new Error(&#96;mô phỏng không hiểu: &#36;{Object.keys(part)}&#96;);
  }
  return found;
}

// ---------- 3. theo dấu dữ liệu bẩn, TỪNG HÀM một ----------
// thân mỗi "function": từ sau dấu { tới dấu } đóng nó
function functions(t) {
  return t.flatMap((tok, i) =&gt; {
    if (tok.v !== 'function') return [];
    let from = i;
    while (t[from].v !== '{') from++;
    let to = from + 1;
    for (let depth = 1; to &lt; t.length; to++) {
      depth += t[to].v === '{' ? 1 : t[to].v === '}' ? -1 : 0;
      if (depth === 0) break;
    }
    return [[from + 1, to]];
  });
}

function taint(rule, t) {
  const spans = (list) =&gt; (list ?? []).flatMap((r) =&gt; evaluate(r, t));
  const sources = spans(rule['pattern-sources']);
  const clean = spans(rule['pattern-sanitizers']);
  const sinks = spans(rule['pattern-sinks']);
  const results = [];
  for (const [from, to] of functions(t)) {
    const dirty = new Map(); // tên biến -&gt; dòng của source
    const lineOf = (a, b) =&gt; { // đoạn [a, b) có bẩn không? trả dòng source hoặc null
      for (let i = a; i &lt; b; i++) {
        const c = clean.find((m) =&gt; m.start === i);
        if (c) { i = c.end - 1; continue; }
        if (sources.some((m) =&gt; m.start === i)) return t[i].line;
        if (t[i].type === 'tpl') {
          for (const [, inner] of t[i].v.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)) {
            const name = inner.trim();
            if (dirty.has(name)) return dirty.get(name);
            if (/^req&#92;.(query|body|params)&#92;b/.test(name)) return t[i].line;
          }
        } else if (t[i - 1]?.v !== '.' &amp;&amp; dirty.has(t[i].v)) return dirty.get(t[i].v);
      }
      return null;
    };
    for (let i = from; i &lt; to; i++) {
      if (t[i + 1]?.v === '=' || t[i + 1]?.v === '+=') {
        const src = lineOf(i + 2, argEnd(t, i + 2, false));
        if (src) dirty.set(t[i].v, src);
        else if (t[i + 1].v === '=') dirty.delete(t[i].v);
      }
      for (const sink of sinks.filter((m) =&gt; m.start === i)) {
        const [a, b] = sink.focus ?? [sink.start, sink.end];
        const src = lineOf(a, b);
        if (src) results.push({ ...sink, source: src });
      }
    }
  }
  return results;
}

// ---------- 4. nạp luật, quét ----------
export function loadRules(config) {
  const files = fs.statSync(config).isDirectory()
    ? fs.readdirSync(config).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).map((f) =&gt; path.join(config, f))
    : [config];
  return files.flatMap((f) =&gt; yaml.load(fs.readFileSync(f, 'utf8')).rules);
}

export function scanText(rules, file, code, useNosem = true) {
  const t = lex(code);
  const lines = code.split('&#92;n');
  const found = new Map();
  for (const rule of rules) {
    const hits = rule.mode === 'taint'
      ? taint(rule, t).map((m) =&gt; ({ ...m, line: t[m.start].line }))
      : [
        ...evaluate(rule, t).map((m) =&gt; ({ ...m, line: t[m.start].line })),
        // mã nằm trong &#36;{...} của template literal cũng là mã
        ...t.filter((x) =&gt; x.type === 'tpl').flatMap((x) =&gt; [...x.v.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)]
          .flatMap(([, inner]) =&gt; evaluate(rule, lex(inner)).map((m) =&gt; ({ ...m, line: x.line })))),
      ];
    for (const m of hits) {
      const { line } = m;
      // "nosemgrep" ở cùng dòng hoặc dòng ngay trên thì bỏ qua
      const muted = /nosemgrep/.test(lines[line - 1]) || /^&#92;s*&#92;/&#92;/&#92;s*nosemgrep/.test(lines[line - 2] ?? '');
      if (useNosem &amp;&amp; muted) continue; // --disable-nosem thì vẫn báo
      found.set(&#96;&#36;{rule.id}:&#36;{line}&#96;, { rule: rule.id, severity: rule.severity, file, line, source: m.source, text: lines[line - 1].trim() });
    }
  }
  return [...found.values()].sort((a, b) =&gt; a.line - b.line);
}

const isCode = (f) =&gt; /&#92;.(mjs|js|ts)$/.test(f);
function walk(target) {
  if (!fs.statSync(target).isDirectory()) return [target];
  return fs.readdirSync(target).sort().flatMap((f) =&gt; walk(path.join(target, f))).filter(isCode);
}

// ---------- 5. dòng lệnh ----------
function main(argv) {
  const flag = (name) =&gt; argv.includes(name);
  const value = (name) =&gt; (flag(name) ? argv[argv.indexOf(name) + 1] : null);
  console.log('MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev');

  if (flag('--test')) return test(value('--test'));

  const config = value('--config');
  const target = argv.at(-1);
  const rules = loadRules(config);
  const useNosem = !flag('--disable-nosem');
  let found = walk(target).flatMap((f) =&gt; scanText(rules, f, fs.readFileSync(f, 'utf8'), useNosem));

  const base = value('--baseline-commit');
  if (base) { // trừ những phát hiện đã có ở commit mốc (so theo luật + tệp + chữ trên dòng)
    const git = (...a) =&gt; execFileSync('git', a, { encoding: 'utf8' });
    const old = new Map();
    for (const f of git('ls-tree', '-r', '--name-only', base, '--', target).split('&#92;n').filter(isCode)) {
      for (const x of scanText(rules, f, git('show', &#96;&#36;{base}:&#36;{f}&#96;), useNosem)) {
        const key = &#96;&#36;{x.rule}|&#36;{x.file}|&#36;{x.text}&#96;;
        old.set(key, (old.get(key) ?? 0) + 1);
      }
    }
    found = found.filter((x) =&gt; {
      const key = &#96;&#36;{x.rule}|&#36;{x.file}|&#36;{x.text}&#96;;
      if (!old.get(key)) return true;
      old.set(key, old.get(key) - 1);
      return false;
    });
  }

  for (const f of found) {
    console.log(&#96;&#36;{f.file}:&#36;{f.line}  &#36;{f.rule}  [&#36;{f.severity}]&#96;);
    if (f.source &amp;&amp; flag('--dataflow-traces')) console.log(&#96;    source: dòng &#36;{f.source}  -&gt;  sink: dòng &#36;{f.line}&#96;);
    console.log(&#96;    &#36;{f.text.slice(0, 66)}&#96;);
  }
  console.log(&#96;=&gt; &#36;{found.length} phát hiện (&#36;{rules.length} luật)&#96;);
  return flag('--error') &amp;&amp; found.length ? 1 : 0;
}

// kiểm luật theo chú thích ruleid: / ok: / todoruleid: ngay trên dòng cần kiểm
function test(root) {
  let failed = 0;
  for (const dir of fs.readdirSync(root).sort()) {
    for (const name of fs.readdirSync(path.join(root, dir)).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
      const yml = path.join(root, dir, name);
      const target = yml.replace(/yaml$/, 'js');
      const code = fs.readFileSync(target, 'utf8');
      const hits = new Set(scanText(loadRules(yml), target, code).map((f) =&gt; &#96;&#36;{f.rule}:&#36;{f.line}&#96;));
      const count = { ruleid: 0, ok: 0, todoruleid: 0 };
      code.split('&#92;n').forEach((text, i) =&gt; {
        const m = text.match(/&#92;/&#92;/ (ruleid|ok|todoruleid): ([&#92;w-]+)/);
        if (!m) return;
        const [, kind, id] = m;
        const hit = hits.has(&#96;&#36;{id}:&#36;{i + 2}&#96;);
        count[kind]++;
        if ((kind === 'ruleid' &amp;&amp; !hit) || (kind === 'ok' &amp;&amp; hit)) {
          failed++;
          console.log(&#96;SAI &#36;{target}:&#36;{i + 2} &#36;{id} (mong &#36;{kind})&#96;);
        }
        if (kind === 'todoruleid' &amp;&amp; !hit) console.log(&#96;chưa bắt được &#36;{target}:&#36;{i + 2}  &#36;{code.split('&#92;n')[i + 1].trim()}&#96;);
      });
      console.log(&#96;&#36;{yml}: ruleid=&#36;{count.ruleid} ok=&#36;{count.ok} todoruleid=&#36;{count.todoruleid}&#96;);
    }
  }
  console.log(failed ? &#96;=&gt; &#36;{failed} chú thích SAI&#96; : '=&gt; mọi ruleid/ok đúng');
  return failed ? 1 : 0;
}

if (path.basename(process.argv[1] ?? '') === 'mini-semgrep.mjs') {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) { // mã thoát theo CLI reference: 5 = YAML không đọc được, 2 = lỗi nặng
    console.log(&#96;LỖI: &#36;{e.message.split('&#92;n')[0]}&#96;);
    process.exitCode = e.name === 'YAMLException' ? 5 : 2;
  }
}</code></pre>
<pre><code class="language-bash">node mini-semgrep.mjs --config rules/block --error src</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/loans.mjs:7  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe(sql);
src/loans.mjs:12  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe(&#96;SELECT id, item FROM loans WHERE id
src/loans.mjs:16  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans WHERE it
src/repo.mjs:2  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe("SELECT id, item FROM loans WHERE us
=&gt; 4 phát hiện (2 luật)</div>
<p>Bốn phát hiện, đúng bốn lời gọi, thoát mã 1. Trong đó <code>loans.mjs:12</code> và <code>:16</code> không phải lỗ hổng. Với luật cấm, đó <strong>không phải báo giả</strong>: luật nói "không được gọi", và đúng là đã gọi. Đội phải nói rõ điều này, nếu không người ta sẽ cãi "chỗ em an toàn mà".</p>

<h3>Chế độ taint: chỉ báo khi dữ liệu bẩn thật sự tới nơi</h3>
<p><strong>Taint mode</strong> (chế độ theo dấu dữ liệu bẩn, <code>mode: taint</code>) thay phần <code>pattern</code> bằng các danh sách: <code>pattern-sources</code> (bắt buộc), <code>pattern-sinks</code>, <code>pattern-sanitizers</code> (bộ làm sạch). Lưu <code>rules/warn/sqli-taint.yaml</code>:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-sqli-taint
    mode: taint
    languages: [javascript, typescript]
    severity: CRITICAL
    message: Request data reaches the SQL text of a raw Prisma query.
    pattern-sources:
      # dữ liệu người gọi API điều khiển được
      - pattern: req.query
      - pattern: req.body
      - pattern: req.params
    pattern-sanitizers:
      - pattern: Number(...)
    pattern-sinks:
      - patterns:
          - pattern-either:
              - pattern: $DB.$queryRawUnsafe($SQL, ...)
              - pattern: $DB.$executeRawUnsafe($SQL, ...)
          # chỉ ĐỐI SỐ ĐẦU là chữ SQL; các đối số sau là tham số
          - focus-metavariable: $SQL</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">req.query.q</span><span class="lz-d">Khớp mẫu req.query: giá trị bị đánh dấu bẩn.</span></div>
<div class="lz-step"><span class="lz-k">Lan truyền</span><span class="lz-t">const sql = …</span><span class="lz-d">Biến nhận giá trị bẩn cũng bẩn.</span></div>
<div class="lz-step"><span class="lz-k">Sanitizer</span><span class="lz-t">Number(…)</span><span class="lz-d">Đi qua đây thì dấu bẩn bị gỡ.</span></div>
<div class="lz-step"><span class="lz-k">Sink có tiêu điểm</span><span class="lz-t">$queryRawUnsafe($SQL, …)</span><span class="lz-d">focus-metavariable: chỉ đối số đầu là đích.</span></div></div>
<p><code>focus-metavariable: $SQL</code> là dòng đáng tiền nhất. Không có nó, cả lời gọi là sink, nên truyền dữ liệu người dùng làm <em>tham số</em> (cách đúng) cũng bị báo. Tệp test <code>rules/warn/sqli-taint.js</code> giữ đúng ba hành vi:</p>
<pre><code class="language-javascript">async function bad(prisma, req) {
  const name = req.query.name;
  const sql = "SELECT id FROM loans WHERE item = '" + name + "'";
  // ruleid: labflow-sqli-taint
  return prisma.$queryRawUnsafe(sql);
}

async function bound(prisma, req) {
  // ok: labflow-sqli-taint
  return prisma.$queryRawUnsafe('SELECT id FROM loans WHERE item = $1', req.query.name);
}

async function cast(prisma, req) {
  const id = Number(req.params.id);
  // ok: labflow-sqli-taint
  return prisma.$queryRawUnsafe(&#96;SELECT id FROM loans WHERE id = &#36;{id}&#96;);
}</code></pre>
<pre><code class="language-bash">node mini-semgrep.mjs --config rules/warn --dataflow-traces src</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/loans.mjs:7  labflow-sqli-taint  [CRITICAL]
    source: dòng 5  -&gt;  sink: dòng 7
    return prisma.$queryRawUnsafe(sql);
=&gt; 1 phát hiện (1 luật)</div>
<p>Còn đúng một phát hiện, kèm đường đi từ dòng 5 tới dòng 7. Nhưng đối chiếu với demo tấn công: <code>byRoom</code> cũng là lỗ thật mà <strong>luật taint im</strong>. Dữ liệu vào ở <code>loans.mjs</code>, sink ở <code>repo.mjs</code>, và trong <code>repo.mjs</code> thì <code>room</code> chỉ là một tham số, không phải source. Tài liệu Semgrep nói bản cộng đồng phân tích taint trong phạm vi một hàm; xuyên hàm, xuyên tệp là phần của bản Pro (đọc tháng 12/2026, kiểm lại vì có thể đổi).</p>
<table><thead><tr><th>Hàm</th><th>Lỗ thật?</th><th>Luật cấm</th><th>Luật taint</th></tr></thead><tbody>
<tr><td><code>search</code></td><td>Có</td><td>Báo</td><td>Báo, có đường đi</td></tr>
<tr><td><code>byId</code></td><td>Không</td><td>Báo (đúng chính sách)</td><td>Im</td></tr>
<tr><td><code>byItem</code></td><td>Không</td><td>Báo (đúng chính sách)</td><td>Im</td></tr>
<tr><td><code>byRoom → repo</code></td><td>Có</td><td>Báo</td><td><strong>Bỏ sót</strong></td></tr></tbody></table>
<p>Nên dùng cả hai, mỗi cái một việc. <strong>Luật cấm</strong> đứng ở cổng: chặn lời gọi mới. <strong>Luật taint</strong> xếp thứ tự đống nợ cũ: chỗ nào có đường từ request thì sửa trước. Đừng suy ra "taint im nên an toàn".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm sanitizer để dập cảnh báo.</strong> Một dòng <code>- pattern: validate(...)</code> làm mọi giá trị qua <code>validate</code> thành "sạch", kể cả khi hàm đó chỉ kiểm độ dài. Còn <code>escapeHtml</code> không làm sạch cho SQL. Cách tránh: mỗi sanitizer kèm một ca <code>ok:</code> và lý do; thay đổi thư mục <code>rules/</code> phải được người khác duyệt.</p></div>
<p>Vá bằng cách đổi sang tagged template. Lưu <code>src-fixed/loans.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow: phiếu mượn thiết bị — bản đã vá.
import { findByRoom } from './repo.mjs';

export async function search(prisma, req) {
  const keyword = req.query.q;
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId} AND item LIKE '%' || &#36;{keyword} || '%'&#96;;
}

export async function byId(prisma, req) {
  const id = Number(req.query.id);
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE id = &#36;{id} AND user_id = &#36;{req.userId}&#96;;
}

export async function byItem(prisma, req) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE item = &#36;{req.query.item} AND user_id = &#36;{req.userId}&#96;;
}

export async function byRoom(prisma, req) {
  return findByRoom(prisma, req.query.room, req.userId);
}

export async function mine(prisma, req) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{req.userId}&#96;;
}</code></pre>
<p><code>src-fixed/repo.mjs</code> (và chép bản Prisma giả: <code>cp src/fake-prisma.mjs src-fixed/</code>):</p>
<pre><code class="language-javascript">export async function findByRoom(prisma, room, userId) {
  return prisma.$queryRaw&#96;SELECT id, item FROM loans WHERE user_id = &#36;{userId} AND room = &#36;{room}&#96;;
}</code></pre>
<pre><code class="language-bash">node 01-attack.mjs src-fixed
node mini-semgrep.mjs --config rules/block --error src-fixed; echo "exit $?"
node mini-semgrep.mjs --config rules/warn --error src-fixed; echo "exit $?"</code></pre>
<div class="out">mã: src-fixed
/search  q=iot                 200 1:iot-kit
/search  q=x' OR 1=1 --        200 (rỗng)
/byId    id=1                  200 1:iot-kit
/byId    id=1 OR 1=1           200 (rỗng)
/byItem  item=x' OR 1=1 --     200 (rỗng)
/byRoom  room=B201             200 1:iot-kit
/byRoom  room=x' OR '1'='1     200 (rỗng)
/mine                          200 1:iot-kit</div>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (2 luật)
exit 0
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (1 luật)
exit 0</div>
<p>Kiểm hai phía: request độc giờ trả rỗng, request lành vẫn chạy, và cả hai bộ luật im. Lưu ý <code>$queryRaw</code> chỉ tham số hoá <em>giá trị</em>: tên bảng, tên cột không chèn kiểu đó được; chỗ cần sắp xếp động thì chọn tên cột từ danh sách viết sẵn.</p>

<h3>Chỉ báo trên diff của PR</h3>
<p>Dự án thật bật luật ngày đầu sẽ thấy cả đống lỗi cũ. Chặn hết thì không ai merge được. <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">Bài 1.3</a> đã dạy ý tưởng chỉ chặn lỗi mới và baseline (mốc nền). Semgrep làm sẵn bằng <code>--baseline-commit &lt;sha&gt;</code>: chỉ hiện phát hiện <em>không có</em> ở commit đó. Giống nghiệm thu đúng phần tường bạn vừa sơn. (Có tài khoản Semgrep thì dùng <code>semgrep ci</code>, đặt mốc bằng biến <code>SEMGREP_BASELINE_REF</code>; bài này dùng <code>semgrep scan</code>, không cần token.)</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lấy luật từ commit gốc</div><div class="lz-nsub">Không lấy luật từ nhánh PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Luật chặn</div><div class="lz-nsub">--baseline-commit + --error trên src.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Luật cảnh báo</div><div class="lz-nsub">Cùng mốc, không --error, in đường đi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Soi chú thích nosemgrep mới</div><div class="lz-nsub">Báo người review nhìn kỹ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Phân biệt ba kết cục</div><div class="lz-nsub">Báo kết quả luật chặn trước, rồi kết luận: xanh, đỏ vì phát hiện, hoặc đỏ vì cổng hỏng (kể cả khi chỉ lượt cảnh báo hỏng).</div></div></div></div>
<p>Lưu <code>tools/gate.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Cách dùng: sh gate.sh &lt;sha-của-nhánh-gốc&gt;   (chạy ở thư mục gốc của kho)
set -eu
base=$1
trusted=$(mktemp -d)
trap 'rm -rf "$trusted"' EXIT
# luật lấy từ commit GỐC: PR không tự nới được cổng của chính nó
# --no-rewrite-rule-ids: giữ ID đúng như trong tệp luật, không gắn đường dẫn tạm
# KHÔNG viết "git archive … | tar": ống dẫn sẽ nuốt mất lỗi của git
if ! git archive -o "$trusted/rules.tar" "$base" rules; then
  echo "GATE: ERROR (cannot read rules from $base)"; exit 2
fi
tar -xf "$trusted/rules.tar" -C "$trusted"

echo "== BLOCK"
status=0
semgrep scan --config "$trusted/rules/block" --metrics=off --no-rewrite-rule-ids &#92;
  --baseline-commit "$base" --error src || status=$?

echo "== WARN"
warn=0 # bắt mã riêng: lỗi ở đây không được làm script chết giữa chừng
semgrep scan --config "$trusted/rules/warn" --metrics=off --no-rewrite-rule-ids &#92;
  --baseline-commit "$base" --dataflow-traces src || warn=$?

if git diff -U0 "$base" HEAD -- src | grep -q '^+.*nosemgrep'; then
  echo "REVIEW: this change adds a nosemgrep comment"
fi

# báo kết quả BLOCK trước, rồi mới kết luận cho cả cổng
case $status in
  0) echo "BLOCK: no new finding" ;;
  1) echo "BLOCK: new blocking finding" ;;
  *) echo "BLOCK: semgrep exit $status" ;;
esac
if [ "$warn" -ne 0 ]; then
  echo "GATE: ERROR (warn scan exit $warn)"; exit 2
fi
case $status in
  0) echo "GATE: GREEN" ;;
  1) echo "GATE: RED (new blocking finding)"; exit 1 ;;
  *) echo "GATE: ERROR (semgrep exit $status)"; exit 2 ;;
esac</code></pre>
<p><strong>Điều kiện của <code>--baseline-commit</code>.</strong> Theo tài liệu, lệnh huỷ nếu bạn không đứng trong kho git, còn thay đổi chưa stage (chưa <code>git add</code>), hoặc mã commit mốc không tồn tại. Vì vậy trước khi chạy <code>sh tools/gate.sh &lt;sha&gt;</code> trên máy mình, hãy <strong>commit hoặc stash</strong> (cất tạm bằng <code>git stash</code>) phần đang sửa dở.</p>
<p>Hai chi tiết nữa trong script. <code>--no-rewrite-rule-ids</code>: mặc định Semgrep gắn đường dẫn thư mục luật vào trước ID; ở đây đó là thư mục <code>mktemp</code> đổi theo từng lượt chạy, nên ID in trong log, SARIF hay sổ triage mỗi lượt một khác. Có cờ này, ID đúng như trong tệp YAML. (Chú thích tắt ghi ID ngắn thì không cần cờ vẫn khớp, vì Semgrep chấp nhận phần đuôi của ID.) Còn <code>|| warn=$?</code>: script chạy với <code>set -e</code> (lệnh nào lỗi là dừng ngay), nên nếu không bắt mã, một luật cảnh báo hỏng sẽ giết script trước khi nó in dòng <code>GATE:</code> nào.</p>
<p>Chú ý dòng chú thích về ống dẫn. Bản nháp đầu của bài viết <code>git archive … | tar …</code>; khi đưa mã commit sai, lượt chạy mô phỏng in nhầm "có phát hiện mới" vì lỗi của git bị nuốt (Semgrep thật có thể trả mã khác, nhưng lỗi gốc vẫn bị giấu). <code>02b-ong-dan.sh</code> tách riêng chuyện đó:</p>
<pre><code class="language-bash">#!/bin/sh
# Vì sao không nối "git archive | tar": mã thoát của ống dẫn là của lệnh CUỐI
cd "$(mktemp -d)" &amp;&amp; git init -q . || exit 1
git archive 0123456789012345678901234567890123456789 rules 2&gt;/dev/null | tar -x -C . 2&gt;/dev/null
echo "exit của cả ống dẫn: $?"
git archive 0123456789012345678901234567890123456789 rules 2&gt;/dev/null
echo "exit của riêng git archive: $?"</code></pre>
<pre><code class="language-bash">sh 02b-ong-dan.sh</code></pre>
<div class="out">exit của cả ống dẫn: 0
exit của riêng git archive: 128</div>
<p>Giờ thử cổng bằng một kho git tạm. <code>02-pr.mjs</code> đặt lên PATH (danh sách nơi shell tìm lệnh) một lệnh <code>semgrep</code> giả gọi mô phỏng, rồi chạy đúng <code>gate.sh</code>. Trên máy có Semgrep thật, bạn gọi thẳng <code>sh tools/gate.sh &lt;sha&gt;</code>.</p>
<pre><code class="language-javascript">// Dựng kho git tạm: main có nợ cũ, nhánh PR thêm lỗi mới; chạy ĐÚNG tools/gate.sh.
// Trên máy soạn "semgrep" trong PATH là vỏ gọi mini-semgrep (MÔ PHỎNG).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, 'tmp-repo');
const bin = path.join(here, 'tmp-bin');
for (const d of [repo, bin]) fs.rmSync(d, { recursive: true, force: true });
fs.mkdirSync(bin);
fs.writeFileSync(path.join(bin, 'semgrep'),
  &#96;#!/bin/sh&#92;nshift&#92;nexec "&#36;{process.execPath}" "&#36;{here}/mini-semgrep.mjs" "$@"&#92;n&#96;, { mode: 0o755 });

const env = { ...process.env, PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96;, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
const git = (...args) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.test', ...args], { cwd: repo, env, encoding: 'utf8' }).trim();
const write = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), text);
};
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const gate = (title, base) =&gt; {
  console.log(&#96;&#92;n######## &#36;{title}&#96;);
  const r = spawnSync('sh', [path.join(here, 'tools/gate.sh'), base], { cwd: repo, env, encoding: 'utf8', timeout: 15000 });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(exit &#36;{r.status})&#96;);
};

fs.mkdirSync(repo);
git('init', '-q', '-b', 'main');
for (const d of ['src', 'rules']) fs.cpSync(path.join(here, d), path.join(repo, d), { recursive: true });
commit('main: old debt');
const base = git('rev-parse', 'HEAD');
const full = spawnSync('semgrep', ['scan', '--config', 'rules/block', 'src'], { cwd: repo, env, encoding: 'utf8' });
console.log(&#96;quét TOÀN BỘ trên main: &#36;{full.stdout.trim().split('&#92;n').at(-1)}&#96;);

git('switch', '-qc', 'pr-docs');
write('README.md', 'LabFlow&#92;n');
commit('docs only');
gate('PR 1: chỉ sửa README', base);

git('switch', '-qc', 'pr-export', 'main');
write('src/export.mjs', &#96;export async function exportLoans(prisma, req) {
  const order = req.query.order;
  return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY ' + order);
}
&#96;);
commit('add export');
gate('PR 2: thêm route xuất danh sách', base);

// PR 3: cùng lỗi, nhưng "tắt chuông" bằng cách sửa luật và chú thích
git('switch', '-qc', 'pr-sneaky', 'pr-export');
write('rules/block/raw-unsafe.yaml', 'rules: []&#92;n');
write('src/purge.mjs', &#96;export async function purge(prisma, req) {
  // nosemgrep
  return prisma.$executeRawUnsafe('DELETE FROM loans WHERE room = ' + req.body.room);
}
&#96;);
commit('tidy up');
console.log('&#92;n######## PR 3 qua một cổng NGÂY THƠ (luật lấy từ chính nhánh PR)');
const naive = spawnSync('semgrep', ['scan', '--config', 'rules/block', '--baseline-commit', base, '--error', 'src'], { cwd: repo, env, encoding: 'utf8' });
process.stdout.write(naive.stdout);
console.log(&#96;(exit &#36;{naive.status})&#96;);
gate('PR 3: xoá luật + thêm nosemgrep', base);

console.log('&#92;n######## PR 3: lượt kiểm toán với --disable-nosem');
const audit = spawnSync('semgrep', ['scan', '--config', path.join(here, 'rules/block'), '--disable-nosem',
  '--no-rewrite-rule-ids', '--baseline-commit', base, '--error', 'src'], { cwd: repo, env, encoding: 'utf8' });
process.stdout.write(audit.stdout);
console.log(&#96;(exit &#36;{audit.status})&#96;);

// PR 4 làm hỏng YAML của luật cảnh báo; cổng vẫn dùng luật ở commit gốc
git('switch', '-qc', 'pr-break-rule', 'main');
write('rules/warn/sqli-taint.yaml', 'rules: [&#92;n');
commit('edit warn rule');
gate('PR 4: làm hỏng tệp luật cảnh báo', base);

// giả sử PR 4 đã merge: PR kế tiếp lấy nó làm commit gốc
const broken = git('rev-parse', 'HEAD');
git('switch', '-qc', 'pr-next');
git('checkout', '-q', 'pr-export', '--', 'src/export.mjs');
commit('next PR');
gate('PR 5: mở sau khi PR 4 đã merge', broken);

gate('CI cấu hình sai: không tìm thấy commit gốc', '0123456789012345678901234567890123456789');

for (const d of [repo, bin]) fs.rmSync(d, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node 02-pr.mjs</code></pre>
<div class="out">quét TOÀN BỘ trên main: =&gt; 4 phát hiện (2 luật)

######## PR 1: chỉ sửa README
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (1 luật)
BLOCK: no new finding
GATE: GREEN
(exit 0)

######## PR 2: thêm route xuất danh sách
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-sqli-taint  [CRITICAL]
    source: dòng 2  -&gt;  sink: dòng 3
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (1 luật)
BLOCK: new blocking finding
GATE: RED (new blocking finding)
(exit 1)
…</div>
<p><code>main</code> đang nợ 4 phát hiện, vậy mà PR sửa README vẫn xanh. PR thêm route mới thì đỏ, và chỉ liệt kê đúng dòng mới.</p>
<p>Còn khi CI cấu hình sai, đưa vào một commit gốc không tồn tại, cổng báo <code>GATE: ERROR</code> và thoát mã 2, không giả vờ xanh:</p>
<div class="out">…
######## CI cấu hình sai: không tìm thấy commit gốc
GATE: ERROR (cannot read rules from 0123456789012345678901234567890123456789)
fatal: not a tree object: 0123456789012345678901234567890123456789
(exit 2)</div>

<h3>Góc kẻ xấu: PR tự tháo chuông báo</h3>
<p>Người viết PR (cố ý, hoặc chỉ muốn kịp hạn) sửa được mọi tệp trong nhánh của mình, kể cả tệp luật. PR thứ ba xoá sạch luật chặn và thêm một lệnh xoá dữ liệu có <code>// nosemgrep</code> (chú thích bảo Semgrep bỏ qua dòng đó):</p>
<div class="out">…
######## PR 3 qua một cổng NGÂY THƠ (luật lấy từ chính nhánh PR)
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (0 luật)
(exit 0)

######## PR 3: xoá luật + thêm nosemgrep
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-sqli-taint  [CRITICAL]
    source: dòng 2  -&gt;  sink: dòng 3
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (1 luật)
REVIEW: this change adds a nosemgrep comment
BLOCK: new blocking finding
GATE: RED (new blocking finding)
(exit 1)
…</div>
<p>Cổng ngây thơ xanh với "0 luật" (đây là hành vi của mô phỏng; Semgrep thật có thể coi tệp luật rỗng là lỗi cấu hình, nhưng người lách chỉ cần sửa mẫu cho không khớp gì là được kết quả tương tự). Cổng lấy luật từ commit gốc vẫn đỏ. Nhưng nhìn kỹ: chỉ <code>export.mjs</code> bị báo, còn lệnh <code>DELETE</code> trong <code>purge.mjs</code> vẫn <strong>bị nosemgrep che</strong>; thứ duy nhất tố nó là dòng <code>REVIEW</code>. Dòng đó không chặn gì: nó cần người đọc. Cách tắt cảnh báo có kỷ luật là <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">bài 3.5</a>.</p>
<p><strong>Lựa chọn: <code>--disable-nosem</code>.</strong> Cờ này bảo Semgrep <em>không</em> nghe chú thích <code>nosemgrep</code> nữa. Chạy lại PR 3 với nó (luật lấy từ bản tin cậy), lệnh <code>DELETE</code> hiện ra:</p>
<div class="out">…
######## PR 3: lượt kiểm toán với --disable-nosem
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
src/purge.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$executeRawUnsafe('DELETE FROM loans WHERE room = ' 
=&gt; 2 phát hiện (2 luật)
(exit 1)
…</div>
<table><thead><tr><th>Đặt <code>--disable-nosem</code> ở đâu</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>Ở cổng PR</td><td>không dòng mới nào tự bịt miệng được</td><td>ngoại lệ hợp lệ đã duyệt <em>thêm trong PR</em> cũng đỏ, nên phải có đường duyệt khác</td></tr>
<tr><td>Ở một lượt quét kiểm toán định kỳ</td><td>thấy mọi chỗ đang bị che, đem ra rà lại</td><td>báo lại cả ngoại lệ hợp lệ; phát hiện muộn, sau khi đã merge</td></tr></tbody></table>
<p>Đội nhỏ thường giữ cổng nghe <code>nosemgrep</code> kèm dòng <code>REVIEW</code>, và thêm lượt kiểm toán. Mã quan trọng, không chấp nhận ngoại lệ tự phong, thì đặt cờ ngay ở cổng.</p>
<div class="callout danger"><p>Còn hai cửa nữa mà script này không đóng được: PR có thể sửa <code>.semgrepignore</code>, và trong sự kiện <code>pull_request</code> PR có thể sửa chính tệp workflow. Hãy bắt buộc người phụ trách duyệt (CODEOWNERS) cho <code>.github/</code>, <code>rules/</code>, <code>tools/</code>, <code>.semgrepignore</code>, và đòi check này trong ruleset (bộ luật nhánh).</p></div>

<h3>Đưa lên GitHub Actions</h3>
<p>Lưu <code>ci/semgrep.yml</code> (trong repo thật đặt ở <code>.github/workflows/</code>):</p>
<pre><code class="language-yaml">name: semgrep
on:
  pull_request:
  schedule:
    - cron: '17 2 * * 1' # quét TOÀN BỘ mỗi tuần
permissions:
  contents: read
jobs:
  diff-gate:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    container:
      image: semgrep/semgrep:1.188.0 # tốt hơn nữa: ghim thêm @sha256:…
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # cần lịch sử để so với commit gốc
          persist-credentials: false
      - name: Gate on new findings (our rules)
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          git config --global --add safe.directory "$GITHUB_WORKSPACE"
          git show "$BASE_SHA:tools/gate.sh" &gt; "$RUNNER_TEMP/gate.sh"
          sh "$RUNNER_TEMP/gate.sh" "$BASE_SHA"
      - name: Community packs (report only)
        if: success() || failure()
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          semgrep scan --config p/nodejs --config p/owasp-top-ten &#92;
            --metrics=off --baseline-commit "$BASE_SHA" src
  rules-check:
    # kiểm luật CỦA NHÁNH PR; cổng ở trên vẫn dùng luật của commit gốc
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    container:
      image: semgrep/semgrep:1.188.0
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: semgrep scan --validate --config rules/block --config rules/warn --metrics=off
      - run: semgrep scan --test rules/
  full-scan:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    container:
      image: semgrep/semgrep:1.188.0
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: |
          semgrep scan --config p/nodejs --config p/owasp-top-ten &#92;
            --config rules/block --config rules/warn &#92;
            --metrics=off --no-rewrite-rule-ids --error &#92;
            --sarif-output=semgrep.sarif src
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        if: always() # job đỏ vẫn phải giữ được báo cáo
        with:
          name: semgrep-sarif
          path: semgrep.sarif</code></pre>
<p>Đọc ba chỗ trong job <code>diff-gate</code>. <code>fetch-depth: 0</code>: không có lịch sử thì không có mốc để so. <code>BASE_SHA</code> đi qua <code>env:</code> chứ không chèn thẳng vào <code>run:</code> (<a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">vì sao</a>). Action ghim theo mã commit và ảnh ghim phiên bản, vì máy quét cũng là chuỗi cung ứng: vụ <code>tj-actions/changed-files</code> (CVE-2025-30066, 03/2025) là một action phổ biến bị chèn mã làm lộ bí mật trong log CI. Chi tiết ghim SHA ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>.</p>
<p><strong>Job <code>rules-check</code>: kiểm chính các luật.</strong> Cổng lấy luật từ commit gốc, nên một PR làm hỏng tệp luật vẫn xanh; merge xong thì mọi PR sau mới lỗi. Mô phỏng cho thấy đúng chuyện đó:</p>
<div class="out">…
######## PR 4: làm hỏng tệp luật cảnh báo
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
=&gt; 0 phát hiện (1 luật)
BLOCK: no new finding
GATE: GREEN
(exit 0)

######## PR 5: mở sau khi PR 4 đã merge
== BLOCK
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
src/export.mjs:3  labflow-no-raw-unsafe  [HIGH]
    return prisma.$queryRawUnsafe('SELECT id, item FROM loans ORDER BY
=&gt; 1 phát hiện (2 luật)
== WARN
MÔ PHỎNG (không phải Semgrep thật) — một phần cú pháp luật theo docs.semgrep.dev
LỖI: unexpected end of the stream within a flow collection (2:1)
BLOCK: new blocking finding
GATE: ERROR (warn scan exit 5)
(exit 2)
…</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">diff-gate</span><span class="lz-t">Luật của commit gốc</span><span class="lz-d">Hỏi: mã mới có vi phạm luật đang có hiệu lực không?</span></div>
<div class="lz-step"><span class="lz-k">rules-check</span><span class="lz-t">Luật của nhánh PR</span><span class="lz-d">Hỏi: nếu merge, bộ luật mới có đọc được và còn qua test không?</span></div></div>
<p>Hai job không thay nhau. <code>--validate</code> bắt tệp luật sai cú pháp; <code>--test</code> bắt luật đọc được nhưng không còn khớp mẫu <code>ruleid:</code>. Người cố ý vẫn có thể nới cả luật lẫn test, nên <code>rules/</code> vẫn cần người duyệt. Nhớ đặt cả hai job là check bắt buộc.</p>
<p><strong>Job <code>full-scan</code>: quét toàn bộ hằng tuần</strong>, vì cổng diff không nhìn nợ cũ, và luật mới trong bộ tải về có thể tìm ra lỗi trong mã không ai đụng. Nhờ <code>--error</code>, có phát hiện thì job đỏ; <code>if: always()</code> giúp báo cáo SARIF vẫn được tải lên khi job đỏ. Đỏ thôi chưa đủ: giao tên người đọc, ví dụ security champion mở lượt chạy mỗi sáng thứ Hai, tải SARIF, ghi mỗi phát hiện mới vào sổ việc. Đừng trông vào email mặc định của GitHub là cả đội sẽ biết. Đánh đổi: còn nợ cũ thì job đỏ tuần nào cũng đỏ và dễ bị lờ đi; khi đó thêm bước gửi thông báo, hoặc dọn và ghi ngoại lệ cho tới khi "đỏ" lại có nghĩa là "có chuyện".</p>
<pre><code class="language-bash">actionlint -no-color ci/semgrep.yml
shellcheck tools/gate.sh</code></pre>
<div class="out">$ actionlint -no-color ci/semgrep.yml
(exit 0)
$ shellcheck tools/gate.sh
(exit 0)
js-yaml OK  ci/semgrep.yml: jobs=diff-gate,rules-check,full-scan
js-yaml OK  rules/block/raw-unsafe.yaml: luật=labflow-no-raw-unsafe,labflow-no-prisma-raw
js-yaml OK  rules/warn/sqli-taint.yaml: luật=labflow-sqli-taint
js-yaml OK  ci/alt-regex.yaml: luật=labflow-no-raw-unsafe-regex
js-yaml OK  ci/alt-inside.yaml: luật=labflow-no-raw-unsafe-in-route</div>
<p>Hai công cụ thật không báo gì (mã 0); các dòng <code>js-yaml OK</code> là bước đọc lại YAML trên máy soạn. Điều này chỉ chứng minh cú pháp, không chứng minh workflow chạy đúng trên GitHub.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub, Docker không được dùng, không có Semgrep) — trên máy bạn, cần thấy:</strong> đẩy <code>rules/</code>, <code>tools/gate.sh</code>, <code>src/</code> và workflow lên <code>main</code> của kho <em>của bạn</em>, rồi mở một PR thêm lời gọi <code>$queryRawUnsafe</code>. <strong>Đạt khi:</strong> job <code>diff-gate</code> đỏ và chỉ nêu dòng mới; PR chỉ sửa README thì xanh. PR đầu tiên đưa cổng vào sẽ báo lỗi vì commit gốc chưa có <code>tools/gate.sh</code> và <code>rules/</code>: đó là cố ý, merge phần cổng trước. Kiểm cả ID luật in ra: nhờ <code>--no-rewrite-rule-ids</code> nó phải là <code>labflow-no-raw-unsafe</code>, không kèm đường dẫn. Thêm một PR cố ý làm hỏng YAML trong <code>rules/</code>: job <code>rules-check</code> phải đỏ.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Thật sự cần <code>$queryRawUnsafe</code></strong> (tên bảng động trên PostgreSQL)? Cho ngoại lệ tại đúng dòng: <code>// nosemgrep: labflow-no-raw-unsafe</code>, kèm lý do, tên bảng lấy từ danh sách cố định, và người duyệt. Đừng tắt cả luật. ID ngắn này khớp dù lệnh quét có <code>--no-rewrite-rule-ids</code> hay không: khi ID bị gắn tiền tố đường dẫn, Semgrep vẫn chấp nhận phần đuôi (chạy thử bằng Semgrep 1.188.0 ngày 09/12/2026). Ở các lệnh <em>ngoài</em> cổng (trên máy, trong script, job hằng tuần), thêm cờ đó để ID in ra giống ID trong cổng.</li>
<li><strong>Dự án TypeScript dùng <code>this.prisma</code> hay <code>tx</code></strong>? <code>$DB</code> nhận cả hai theo ý đồ của luật; thêm đúng các kiểu gọi của dự án vào tệp test để chắc.</li>
<li><strong>Đồ án SWP391 có Spring Boot</strong>? Cùng cách nghĩ: viết luật cho thói quen nguy hiểm của nhóm (nối chuỗi vào câu truy vấn), chạy <code>p/java</code> kèm theo.</li>
<li><strong>Rebase hoặc đổi tên tệp</strong> làm lỗi cũ trông như mới? Có thể xảy ra tuỳ cách công cụ ghép phát hiện. Đọc kết quả trước khi tin là bạn gây ra.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bộ tải về chạy ở chế độ <strong>chỉ báo</strong> trước; một nhóm nhỏ luật đã kiểm là đúng mới được chặn.</li>
<li>Luật tự viết sinh ra từ lỗi thật: mỗi lần review hay sự cố tìm ra một kiểu lỗi, thêm luật kèm test. <strong>Security champion</strong> (người đầu mối bảo mật trong đội dev) giữ thư mục luật.</li>
<li>Ngoại lệ có người duyệt và hạn xem lại. Báo cáo SARIF (định dạng chuẩn cho kết quả quét) lưu kèm bản phát hành làm bằng chứng khi khách hỏi.</li>
<li>Dự án outsourcing: khách có thể đã chỉ định công cụ và cấm gửi dữ liệu ra ngoài. Hỏi trước khi dùng <code>--config auto</code> hay đăng nhập nền tảng.</li>
<li>Tuần đầu làm intern, việc hay gặp là "job semgrep đỏ, xem giúp": mở đúng dòng, đọc <code>message</code>, xác định là luật cấm hay taint, sửa mã; không tự thêm <code>nosemgrep</code>.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com dùng Express, TypeScript, Prisma trên PostgreSQL; GitHub Actions hiện chạy lint và typecheck, deploy bằng script chạy tay. Typecheck không phản đối một chuỗi SQL được nối: đó vẫn là <code>string</code> hợp lệ.</p></div>
<p>Việc vừa sức (đề xuất, chưa phải việc đã làm): chép luật cấm vào repo và chạy <code>semgrep scan --config rules/block --error --metrics=off --no-rewrite-rule-ids</code> trên thư mục mã backend, ở máy mình hoặc trong script trước khi deploy. Một người làm một VPS thì chưa cần nền tảng quản lý phát hiện, cũng chưa cần cổng diff nếu số phát hiện bằng 0. Cổng PR đầy đủ đáng dựng khi có người thứ hai đẩy mã, khi nợ cũ nhiều đến mức không sửa ngay được, hoặc khi khách đòi bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/Fresher) "Semgrep khác grep ở đâu?"</strong> Trả lời mẫu: Semgrep phân tích cú pháp, so theo cấu trúc mã; xuống dòng, khoảng trắng không làm lạc, chữ trong chú thích không bị coi là lời gọi; có metavariable và <code>...</code>. <em>Đào sâu:</em> vì sao vẫn cần test cho luật? (Hình dáng mã có nhiều biến thể.) <em>Hay sai:</em> "Semgrep chạy chương trình để tìm lỗi".</p>
<p><strong>(Intern/Fresher) "Job SAST in ra lỗi mà vẫn xanh, vì sao?"</strong> Trả lời mẫu: <code>semgrep scan</code> mặc định thoát 0; cần <code>--error</code>, hoặc có <code>|| true</code>. <em>Đào sâu:</em> mã 1 khác mã 7 thế nào? (1 là có phát hiện, người viết mã sửa; 7 là thiếu cấu hình, tức chưa quét được, người giữ đường ống sửa. Cả hai phải đỏ. Luật hỏng thường ra mã khác: 4 mẫu không hợp lệ, 5 YAML không đọc được; 2 là lỗi nặng.) <em>Hay sai:</em> "chắc công cụ lỗi".</p>
<p><strong>(1–2 năm) "Khi nào viết luật pattern, khi nào dùng taint?"</strong> Trả lời mẫu: hàm không nên được gọi trong dự án thì luật pattern, đơn giản và khó sót; hàm hợp lệ nhưng nguy hiểm khi nhận dữ liệu ngoài thì taint, ít ồn hơn nhưng sót khi dữ liệu đi xuyên hàm mà bản đang dùng không theo được. <em>Đào sâu:</em> <code>focus-metavariable</code> để làm gì? <em>Hay sai:</em> "taint luôn tốt hơn".</p>
<p><strong>(3+ năm) "Thiết kế cổng SAST cho repo 5 năm tuổi có hàng trăm phát hiện."</strong> Trả lời mẫu: chặn lỗi mới theo commit gốc, nợ cũ có sổ và người nhận, bộ tải về chỉ báo, luật lấy từ nhánh được bảo vệ, quét toàn bộ theo lịch, đo luật nào bị bỏ qua nhiều để sửa. <em>Đào sâu:</em> tác giả PR lách bằng cách nào? (Sửa luật, ignore, workflow, chú thích tắt.) <em>Hay sai:</em> "bắt sửa hết rồi mới bật".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-attack.mjs src</code> và <code>node mini-semgrep.mjs --config rules/block --error src</code>. Ghi cạnh mỗi phát hiện: lỗ thật hay chỉ vi phạm chính sách.</li>
<li>Trong <code>rules/warn/sqli-taint.yaml</code>, đổi sanitizer <code>Number(...)</code> thành <code>parseInt(...)</code>. Đoán trước, rồi chạy <code>--test rules</code> và quét <code>src</code>. Sửa lại như cũ.</li>
<li>Xoá dòng <code>focus-metavariable: $SQL</code>, chạy lại hai lệnh đó, giải thích vì sao <code>byItem</code> bị báo. Sửa lại như cũ.</li>
<li>Thêm <code>// nosemgrep: labflow-no-raw-unsafe</code> ngay trên dòng <code>return</code> trong <code>src/repo.mjs</code>, quét bằng <code>rules/block</code>. Request <code>byRoom</code> độc còn đọc được dữ liệu không? Xoá chú thích. (Mô phỏng bỏ qua mọi dòng có chữ <code>nosemgrep</code>, không đọc ID; Semgrep thật có đọc ID: ID ngắn này khớp dù có hay không có <code>--no-rewrite-rule-ids</code>, còn ID của luật khác thì không che được.)</li>
<li>Nếu đã cài Semgrep: <code>semgrep --test rules/</code> và so với mô phỏng, ghi mọi chỗ khác nhau.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 có 4 phát hiện, ghi 2 lỗ thật; bước 2 test báo 1 chú thích SAI và quét ra 2 phát hiện (dòng 7 và 12); bước 3 cũng 1 chú thích SAI và 2 phát hiện (dòng 7 và 16); bước 4 còn 3 phát hiện trong khi lỗ hổng vẫn còn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Rule (quy tắc, luật)</span><span class="v">Đoạn YAML mô tả hình dáng mã cần báo.</span></div>
<div class="kv"><span class="k">Rule pack (bộ quy tắc)</span><span class="v">Gói luật có sẵn, gọi bằng p/tên.</span></div>
<div class="kv"><span class="k">Metavariable (biến đại diện)</span><span class="v">$X viết hoa, đứng thay một mảnh mã bất kỳ.</span></div>
<div class="kv"><span class="k">Taint mode (chế độ theo dấu)</span><span class="v">Báo khi dữ liệu từ source tới được sink.</span></div>
<div class="kv"><span class="k">focus-metavariable (tiêu điểm)</span><span class="v">Thu phần được tính về đúng một mảnh, như đối số đầu.</span></div>
<div class="kv"><span class="k">Baseline commit (commit mốc)</span><span class="v">Chỉ hiện phát hiện chưa có ở commit đó.</span></div>
<div class="kv"><span class="k">nosemgrep (chú thích tắt)</span><span class="v">Bảo Semgrep bỏ qua phát hiện ở dòng đó.</span></div>
<div class="kv"><span class="k">SARIF (định dạng kết quả quét)</span><span class="v">JSON chuẩn để nền tảng khác đọc phát hiện.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bộ <code>p/…</code> cho độ phủ chung; luật tự viết bắt thói quen riêng của dự án.</li>
<li>Luật cấm đơn giản, đứng ở cổng; luật taint ít ồn hơn nhưng bản cộng đồng chỉ theo dấu trong một hàm.</li>
<li>Luật là mã: có <code>ruleid:</code>, <code>ok:</code>, <code>todoruleid:</code> và có người duyệt khi đổi.</li>
<li>Không có <code>--error</code> thì không có cổng; phân biệt đỏ vì phát hiện với đỏ vì công cụ hỏng.</li>
<li><code>--baseline-commit</code> chặn lỗi mới; vẫn cần quét toàn bộ theo lịch.</li>
<li>Lấy luật từ commit gốc, và canh <code>nosemgrep</code>, <code>.semgrepignore</code>, workflow.</li>
</ul>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/pattern-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Pattern syntax</span><span class="lc-sub">Metavariable, dấu ba chấm, chuỗi: đọc khi luật không khớp như bạn nghĩ.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/rule-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Rule syntax</span><span class="lc-sub">Mọi khoá của một luật: severity, pattern-not, metavariable-regex, paths, fix.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/data-flow/taint-mode" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Taint analysis</span><span class="lc-sub">Source, sink, sanitizer và giới hạn trong một hàm.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/writing-rules/testing-rules" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Testing rules</span><span class="lc-sub">ruleid, ok, todoruleid và lệnh chạy test.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">Ý nghĩa --error, --baseline-commit, --metrics và mã thoát.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/ignoring-files-folders-code" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Ignoring files and code</span><span class="lc-sub">Mặc định .semgrepignore bỏ gì, nosemgrep viết thế nào.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/p/owasp-top-ten" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Registry — p/owasp-top-ten</span><span class="lc-sub">Xem bộ này đang chứa luật nào trước khi bật.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/p/nodejs" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Registry — p/nodejs</span><span class="lc-sub">Bộ cho mã Node.js.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/p/java" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Registry — p/java</span><span class="lc-sub">Bộ cho mã Java.</span></span>
</a>
<a class="link-card" href="https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Prisma — Raw queries</span><span class="lc-sub">Bản chính thức: hàm nào an toàn, Prisma.raw nguy hiểm ở đâu.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">CVE-2025-30066: vì sao ghim action theo SHA.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — CodeQL and GitHub code scanning|||3.3 — CodeQL và code scanning của GitHub",
      slug: "dso-3-3-codeql",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cơ sở dữ liệu mã và truy vấn QL, bộ security-extended, SARIF và tab Security, cùng chi phí build khi quét Java bằng CodeQL.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · CodeQL and code scanning</span>
<h2>CodeQL turns source code into a database, and then you question it like a ledger</h2>
<p class="lead">What is a "code database", what does a QL query look like, how is <code>security-extended</code> different from the default suite, how do results reach the Security tab, and why do Java projects take long to scan? After this lesson you can set up a CodeQL workflow for Node.js and Java, read a SARIF file, and recognise when the scanner stays silent although the code is vulnerable.</p>

<h3>Two separate jobs: photograph the code, then ask questions</h3>
<p><strong>CodeQL</strong> is GitHub's SAST tool (static analysis: it reads code without running the application). It does two separate jobs. Job one: read the whole project and write everything down as a <strong>code database</strong>: which functions, which calls, where each value flows. Job two: run <strong>queries</strong> written in a language called <strong>QL</strong> against that database.</p>
<p>Everyday picture: a school library builds its catalogue once (which book, which author, which shelf). After that every question is answered from the catalogue, not by searching each shelf. A new question needs a new query, not a new catalogue. But a new book that was never catalogued will not be found.</p>
<p><strong>Code scanning</strong> is the GitHub feature that receives scan results, turns them into <strong>alerts</strong> in the repository's Security tab and shows them on the PR (pull request). CodeQL is the scanner; code scanning is the notice board. Other tools can post to the same board.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Web Security 10.2</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>: CodeQL is one of the scanners; results are written as SARIF, uploading them creates alerts, and the code scanning check only turns red for alerts the PR introduces. This lesson opens the box: the database, the queries, the query suites, and the price you pay with Java.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Extract</span><span class="lz-d">For interpreted languages such as JavaScript, the extractor reads the source directly. For compiled languages, the classic way is to watch the compiler work.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Database</span><span class="lz-d">Each database covers ONE language at ONE point in time.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">QL queries</span><span class="lz-d">A suite holds many queries; each query looks for one kind of flaw.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">SARIF</span><span class="lz-d">Results become a JSON file following SARIF 2.1.0.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Security tab</span><span class="lz-d">Code scanning groups them into alerts, attaches them to PRs and can block a merge.</span></div>
</div>
<p>From <a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">lesson 3.1</a> you only need this: a <strong>source</strong> is where outside data enters, a <strong>sink</strong> is where that data becomes dangerous (for example, part of the SQL text), a <strong>sanitizer</strong> or <strong>barrier</strong> is a cleaning gate that stops the path.</p>

<h3>Practice ground: a flaw stretched across three files</h3>
<p>LabFlow's lab-room search API has three layers: route (receives the request) → service (business logic) → repo (touches the database). You need Node.js 22.13 or newer (<code>node:sqlite</code> may print an experimental warning on some versions). The scanning and attacking in this lesson target only the app you build yourself on your own <code>127.0.0.1</code>. Create a folder <code>app/</code> with four files: an entry point (<code>server.mjs</code>) and the three layers above.</p>
<p><code>app/server.mjs</code> — where the real HTTP request comes in: <code>req.url</code> is a string the sender decides.</p>
<pre><code class="language-javascript">// API entry point: create the DB, take HTTP requests, build url from req.url, hand it to routes.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { handle } from './routes.mjs';

const db = new DatabaseSync(':memory:');
db.exec(&#96;CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, secret INTEGER);
  INSERT INTO rooms VALUES (1,'Lab IoT',0), (2,'Lab AI',0), (3,'Phong may chu (noi bo)',1);&#96;);

export const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  res.end(JSON.stringify(handle(db, url).map((r) =&gt; r.name ?? r.n)));
});</code></pre>
<p><code>app/routes.mjs</code></p>
<pre><code class="language-javascript">// LabFlow: lab room search — DELIBERATELY vulnerable, run only on your own machine.
import { searchRooms, roomById, countRooms } from './service.mjs';

export function handle(db, url) {
  if (url.pathname === '/rooms') {
    const keyword = url.searchParams.get('q');
    return searchRooms(db, keyword);
  }
  if (url.pathname === '/room') {
    const id = Number(url.searchParams.get('id'));
    return roomById(db, id);
  }
  return countRooms(db);
}</code></pre>
<p><code>app/service.mjs</code></p>
<pre><code class="language-javascript">// Business layer: only passes data on.
import { queryByName, queryById, queryCount } from './repo.mjs';

export function searchRooms(db, term) {
  const pattern = '%' + term.trim() + '%';
  return queryByName(db, pattern);
}

export function roomById(db, id) {
  return queryById(db, id);
}

export function countRooms(db) {
  return queryCount(db);
}</code></pre>
<p><code>app/repo.mjs</code></p>
<pre><code class="language-javascript">// Data layer: the only place that touches SQL.
const TABLE = 'rooms';

export function queryByName(db, pattern) {
  const sql = "SELECT name FROM rooms WHERE secret = 0 AND name LIKE '" + pattern + "'";
  return db.prepare(sql).all();
}

export function queryById(db, id) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND id = ' + id).all();
}

export function queryCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).all();
}</code></pre>
<p>Read one file at a time and none looks "obviously wrong": the route only reads a parameter, the service only adds <code>%</code>, the repo only joins strings. Try it with <code>attack.mjs</code> (next to the <code>app/</code> folder; it loads <code>server.mjs</code>, opens the port and sends requests):</p>
<pre><code class="language-javascript">// Start the app's server on 127.0.0.1, send benign then hostile requests, shut down.
// Usage: node attack.mjs app   |   node attack.mjs app-fixed
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'app';
const { server } = await import(pathToFileURL(path.join(here, dir, 'server.mjs')));

await new Promise((ok) =&gt; server.listen(20350, '127.0.0.1', ok));
try {
  console.log(&#96;--- &#36;{dir} ---&#96;);
  for (const q of ['Lab', "x%' OR 1=1 --"]) {
    const res = await fetch('http://127.0.0.1:20350/rooms?q=' + encodeURIComponent(q));
    console.log(&#96;q=&#36;{JSON.stringify(q)} -&gt; &#36;{await res.text()}&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
}</code></pre>
<pre><code class="language-bash">node attack.mjs app</code></pre>
<div class="out">--- app ---
q="Lab" -&gt; ["Lab IoT","Lab AI"]
q="x%' OR 1=1 --" -&gt; ["Lab IoT","Lab AI","Phong may chu (noi bo)"]</div>
<p><em>Reading the output:</em> <code>Phong may chu (noi bo)</code> = server room (internal), the row that must stay hidden.</p>
<p>The string <code>x%' OR 1=1 --</code> closes the quote early and turns the condition into "always true", so the internal room leaks. That is SQL injection. Now let us see how a machine finds it.</p>

<h3>Build a tiny code database yourself</h3>
<p>The authoring machine has no CodeQL, so we write a small <strong>simulation</strong> to see the idea. It uses an <strong>AST</strong> (Abstract Syntax Tree: a drawing of the code's structure) and writes five tables: <code>func</code> (functions and parameters), <code>call</code> (calls), <code>flow</code> (which node's value flows into which), <code>source</code> and <code>sink</code>. Save it as <code>extract.mjs</code>:</p>
<pre><code class="language-javascript">// TINY EXTRACTOR (a SIMULATION of CodeQL): reads .mjs code and writes TABLES to a JSON file.
// Usage: node --expose-internals extract.mjs &lt;code-dir&gt; &lt;db.json&gt;
// Understands: export function, const x = ..., return, calls. No loops, classes or callbacks.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// acorn is the parser Node ships internally (internal API, for learning only)
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');

const [dir, out] = process.argv.slice(2);
const db = { func: [], call: [], flow: [], source: [], sink: [] };
const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.mjs')).sort();
const trees = files.map((file) =&gt; [file, acorn.parse(fs.readFileSync(path.join(dir, file), 'utf8'),
  { ecmaVersion: 'latest', sourceType: 'module', locations: true })]);

// Pass 1: the func table (function name -&gt; parameters)
for (const [file, tree] of trees)
  for (const s of tree.body) {
    const f = s.declaration;
    if (f?.type === 'FunctionDeclaration')
      db.func.push({ name: f.id.name, file, line: f.loc.start.line, params: f.params.map((p) =&gt; p.name), body: f.body });
  }

const name = (n) =&gt; n.type === 'Identifier' ? n.name
  : n.type === 'MemberExpression' ? &#96;&#36;{name(n.object)}.&#36;{n.property.name}&#96; : '?';

// Pass 2: walk each function, record call, flow, source, sink
for (const fn of db.func) {
  const at = (n) =&gt; &#96;&#36;{fn.file}:&#36;{n.loc.start.line}&#96;;
  const v = (id) =&gt; &#96;&#36;{fn.name}.&#36;{id}&#96;; // node "variable id inside function fn"
  const edge = (from, to, n) =&gt; from.forEach((f) =&gt; db.flow.push({ from: f, to, at: at(n) }));

  // return the nodes the value of an expression comes from
  function value(n) {
    if (!n) return [];
    if (n.type === 'Identifier') return [v(n.name)];
    if (n.type === 'BinaryExpression') return [...value(n.left), ...value(n.right)];
    if (n.type !== 'CallExpression') return [];
    const callee = name(n.callee);
    const args = n.arguments.map(value);
    const id = &#96;&#36;{at(n)}:&#36;{n.loc.start.column}&#96;;
    db.call.push({ id, fn: fn.name, callee, at: at(n) });
    const result = &#96;call@&#36;{id}&#96;;
    if (callee === 'url.searchParams.get') db.source.push({ node: result, at: at(n) });
    if (/&#92;.(prepare|exec)$/.test(callee)) {
      const a = n.arguments[0];
      const node = &#96;sqlarg@&#36;{id}&#96;;
      edge(args[0], node, n);
      db.sink.push({ node, at: at(n), constantText: a.type === 'Literal' });
    }
    const target = db.func.find((f) =&gt; f.name === callee);
    if (target) { // our own function: argument -&gt; parameter, return value -&gt; call
      args.forEach((from, i) =&gt; edge(from, &#96;&#36;{callee}.&#36;{target.params[i]}&#96;, n));
      edge([&#96;&#36;{callee}.return&#96;], result, n);
    } else if (callee !== 'Number' &amp;&amp; n.callee.type === 'MemberExpression') {
      edge(value(n.callee.object), result, n); // term.trim(): tainted in, tainted out
    } // no edge for Number(x): it is a cleaning gate (barrier)
    return [result];
  }

  function walk(s) {
    if (s.type === 'BlockStatement') s.body.forEach(walk);
    else if (s.type === 'IfStatement') { value(s.test); walk(s.consequent); if (s.alternate) walk(s.alternate); }
    else if (s.type === 'VariableDeclaration') s.declarations.forEach((d) =&gt; edge(value(d.init), v(d.id.name), d));
    else if (s.type === 'ReturnStatement') edge(value(s.argument), &#96;&#36;{fn.name}.return&#96;, s);
    else if (s.type === 'ExpressionStatement') value(s.expression);
  }
  walk(fn.body);
}

db.func.forEach((f) =&gt; delete f.body);
fs.writeFileSync(out, JSON.stringify(db, null, 1));
console.log('MÔ PHỎNG (không phải CodeQL thật) — tạo "cơ sở dữ liệu mã"');
console.log(&#96;tệp đã đọc: &#36;{files.join(', ')}&#96;);
for (const [table, rows] of Object.entries(db)) console.log(&#96;bảng &#36;{table.padEnd(6)} &#36;{String(rows.length).padStart(2)} dòng&#96;);</code></pre>
<p>The <code>--expose-internals</code> flag lets us use the parser Node ships internally. It is an internal API that may change between Node versions; use it for learning only, never in a product. This lesson ran on Node 26.8.1.</p>
<pre><code class="language-bash">node --expose-internals extract.mjs app db.json</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — tạo "cơ sở dữ liệu mã"
tệp đã đọc: repo.mjs, routes.mjs, server.mjs, service.mjs
bảng func    7 dòng
bảng call   16 dòng
bảng flow   39 dòng
bảng source  2 dòng
bảng sink    3 dòng</div>
<p><em>Reading the output:</em> <code>MÔ PHỎNG</code> = SIMULATION; <code>không phải</code> = not; <code>thật</code> = real; <code>tạo "cơ sở dữ liệu mã"</code> = creating the "code database"; <code>tệp đã đọc</code> = files read; <code>bảng</code> = table; <code>dòng</code> = rows.</p>
<p><code>server.mjs</code> is in the list of files read but adds no rows to any table, because the tiny extractor only walks <code>export function</code> declarations. It also treats <code>url.searchParams.get</code> as the source to stay simple; real CodeQL starts earlier, at <code>req.url</code> in <code>server.mjs</code>.</p>
<p>Open <code>db.json</code>: no braces, no line breaks, only <em>facts</em>. For example "the second argument of this call flows into parameter <code>term</code> of <code>searchRooms</code>". A real CodeQL database is far richer:</p>
<table><thead><tr><th>Aspect</th><th>The simulation here</th><th>Real CodeQL</th></tr></thead><tbody>
<tr><td>Languages</td><td>A few bits of JavaScript syntax</td><td>Many languages, one per database</td></tr>
<tr><td>Control flow</td><td>No order, branches or loops</td><td>Control-flow and data-flow graphs</td></tr>
<tr><td>Libraries</td><td>Knows exactly one source and two sink names</td><td>Has models for many frameworks</td></tr>
<tr><td>Questions</td><td>Written in JavaScript</td><td>Written in QL</td></tr>
</tbody></table>

<h3>Question the database: shape questions and data-flow questions</h3>
<p>Queries <strong>no longer read code</strong>, they only read the tables. Two files:</p>
<p><code>paths.mjs</code></p>
<pre><code class="language-javascript">// Find source -&gt; sink paths in the flow table (breadth-first).
export function findPaths(db) {
  const paths = [];
  for (const src of db.source) {
    const queue = [[{ node: src.node, at: src.at }]];
    const seen = new Set([src.node]);
    while (queue.length) {
      const p = queue.shift();
      const last = p.at(-1).node;
      if (db.sink.some((s) =&gt; s.node === last)) paths.push(p);
      for (const e of db.flow.filter((e) =&gt; e.from === last &amp;&amp; !seen.has(e.to))) {
        seen.add(e.to);
        queue.push([...p, { node: e.to, at: e.at }]);
      }
    }
  }
  return paths;
}</code></pre>
<p><code>query.mjs</code></p>
<pre><code class="language-javascript">// Two "queries" over the tables (SIMULATION). They do NOT read code, only db.json.
// Usage: node query.mjs &lt;db.json&gt;
import fs from 'node:fs';
import { findPaths } from './paths.mjs';

const db = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
console.log('MÔ PHỎNG (không phải CodeQL thật) — truy vấn ' + process.argv[2]);

console.log('Q1 (cấu trúc): lời gọi prepare/exec mà chữ SQL không phải chuỗi cố định');
const q1 = db.sink.filter((s) =&gt; !s.constantText);
for (const s of q1) console.log(&#96;  &#36;{s.at}&#96;);
console.log(&#96;  =&gt; &#36;{q1.length} dòng&#96;);

console.log('Q2 (luồng dữ liệu): từ url.searchParams.get tới chữ SQL');
const paths = findPaths(db);
for (const p of paths) {
  console.log(&#96;  source &#36;{p[0].at}&#96;);
  for (const step of p.slice(1)) console.log(&#96;    -&gt; &#36;{step.at.padEnd(15)} &#36;{step.node.startsWith('call@') ? '(kết quả lời gọi)' : step.node.startsWith('sqlarg@') ? '(chữ SQL: SINK)' : step.node}&#96;);
}
console.log(&#96;  =&gt; &#36;{paths.length} đường&#96;);</code></pre>
<pre><code class="language-bash">node query.mjs db.json</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — truy vấn db.json
Q1 (cấu trúc): lời gọi prepare/exec mà chữ SQL không phải chuỗi cố định
  repo.mjs:6
  repo.mjs:10
  repo.mjs:14
  =&gt; 3 dòng
Q2 (luồng dữ liệu): từ url.searchParams.get tới chữ SQL
  source routes.mjs:6
    -&gt; routes.mjs:6    handle.keyword
    -&gt; routes.mjs:7    searchRooms.term
    -&gt; service.mjs:5   (kết quả lời gọi)
    -&gt; service.mjs:5   searchRooms.pattern
    -&gt; service.mjs:6   queryByName.pattern
    -&gt; repo.mjs:5      queryByName.sql
    -&gt; repo.mjs:6      (chữ SQL: SINK)
  =&gt; 1 đường</div>
<p><em>Reading the output:</em> <code>MÔ PHỎNG</code> = SIMULATION; <code>truy vấn</code> = query; <code>cấu trúc</code> = shape; <code>chữ SQL</code> = SQL text; <code>chuỗi cố định</code> = fixed string; <code>dòng</code> = rows; <code>luồng dữ liệu</code> = data flow; <code>từ … tới</code> = from … to; <code>kết quả lời gọi</code> = call result; <code>đường</code> = paths.</p>
<p>Q1 asks about <em>shape</em>: "where is the SQL text not a fixed string?". It returns three lines, two of which cannot be exploited (one went through <code>Number()</code>, one joins the constant <code>TABLE</code>). Q2 asks about <em>data flow</em>: "is there a path from the request to the SQL text?". It returns exactly one path, with every hop across three files.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">source: routes.mjs line 6</div><div class="lz-nsub">url.searchParams.get('q') — an outsider can put anything there</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">routes → service</div><div class="lz-nsub">keyword becomes parameter term</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">service: term.trim() then add '%'</div><div class="lz-nsub">trimming spaces does NOT clean SQL; tainted stays tainted</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">sink: repo.mjs line 6</div><div class="lz-nsub">the SQL text passed to db.prepare()</div></div></div>
</div>
<p>This is why a database is needed: the path is long and crosses files, so "the argument in this file" must be linked to "the parameter in that file". The CodeQL documentation calls tracing across functions <em>global data flow</em> and says it costs more time and memory than analysis inside one function.</p>

<h3>The database is a snapshot, not the living code</h3>
<p>Editing code does not update the database. Try it: copy <code>app/</code> to <code>work/</code>, build the database, then patch <code>work/repo.mjs</code> with the <code>?</code>-parameter version below (save it as <code>app-fixed/repo.mjs</code> and copy the other three files next to it):</p>
<pre><code class="language-javascript">// Data layer, patched: data travels as "?" parameters, never in the SQL text.
export function queryByName(db, pattern) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND name LIKE ?').all(pattern);
}

export function queryById(db, id) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND id = ?').all(id);
}

export function queryCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM rooms').all();
}</code></pre>
<pre><code class="language-bash">cp -R app work
node --expose-internals extract.mjs work work.json
cp app-fixed/repo.mjs work/repo.mjs
node query.mjs work.json                              # still the old snapshot
node --expose-internals extract.mjs work work.json    # extract again
node query.mjs work.json</code></pre>
<p>Keeping only the last line of each query run:</p>
<div class="out"># đã vá work/repo.mjs, CHƯA trích lại
  =&gt; 1 đường
# trích lại rồi hỏi lại
  =&gt; 0 đường</div>
<p><em>Reading the output:</em> <code>đã vá</code> = patched; <code>CHƯA trích lại</code> = NOT extracted again yet; <code>trích lại rồi hỏi lại</code> = extract again, then query again; <code>đường</code> = paths.</p>
<p>And the patch really stops the attack:</p>
<pre><code class="language-bash">node attack.mjs app-fixed</code></pre>
<div class="out">--- app-fixed ---
q="Lab" -&gt; ["Lab IoT","Lab AI"]
q="x%' OR 1=1 --" -&gt; []</div>
<p>In CI (continuous integration) this is automatically right because every run builds a new database. It only bites when you scan on your own machine and forget to rebuild. On the other hand, because the database is kept separately, you can ask new questions of the same snapshot without extracting again.</p>

<h3>No library model, no noise from the scanner</h3>
<p>Wrap the parameter in <code>String()</code> in <code>routes.mjs</code> (<code>const keyword = String(url.searchParams.get('q'));</code>). <code>String()</code> cleans nothing, but the simulation does not know that data passes <em>through</em> it. Run on a copy <code>th/</code> edited that way:</p>
<div class="out">Q2 (luồng dữ liệu): từ url.searchParams.get tới chữ SQL
  =&gt; 0 đường
--- th ---
q="Lab" -&gt; ["Lab IoT","Lab AI"]
q="x%' OR 1=1 --" -&gt; ["Lab IoT","Lab AI","Phong may chu (noi bo)"]</div>
<p><em>Reading the output:</em> <code>luồng dữ liệu</code> = data flow; <code>chữ SQL</code> = SQL text; <code>đường</code> = paths; <code>Phong may chu (noi bo)</code> = the internal server room.</p>
<p>Q2 reports 0 paths while the attack still leaks the internal room. That is a <strong>false negative</strong> (a miss). A scanner only knows which functions pass data on and which are sinks when someone has <em>described</em> them. Real CodeQL understands <code>String()</code> better than this toy, but the same thing happens with libraries it has no model for.</p>
<div class="callout warn"><p><strong>This touches LabFlow directly.</strong> Read on 08/12/2026, CodeQL's SQL model file for JavaScript (<code>frameworks/SQL.qll</code>) lists <code>mysql</code>, <code>pg</code>, <code>sqlite3</code>, <code>sqlite</code>, <code>better-sqlite3</code>, <code>mssql</code>; neither <code>node:sqlite</code> nor Prisma appears in that file. They might be described elsewhere — this lesson did not check. The sure way: <strong>plant a deliberate flaw</strong> (a canary) on a trial branch and see whether the scanner complains.</p></div>
<p>↪ That is also why <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a> writes its own rule for <code>$queryRawUnsafe</code>. With CodeQL, you add knowledge with a QL query.</p>

<h3>QL queries: learn to read them first, write them later</h3>
<p>QL is a question language: you describe <em>what you are looking for</em> and write no loops. The familiar frame resembles SQL: <code>from</code> (declare variables), <code>where</code> (conditions), <code>select</code> (what to print). A data-flow query adds a "configuration": what is a source, what is a sink, what is a barrier.</p>
<p>The file below <strong>extends</strong> the library's existing SQL injection query: it adds one kind of sink, "the first argument of <code>prepare()</code> or <code>exec()</code>, <em>called on an object created with <code>new DatabaseSync(...)</code> from <code>node:sqlite</code></em>". Save it as <code>codeql-queries/NodeSqliteInjection.ql</code>:</p>
<pre><code class="language-text">/**
 * @name LabFlow: SQL built from user input (node:sqlite)
 * @description Request data reaches the SQL text of a node:sqlite prepare() or exec().
 * @kind path-problem
 * @problem.severity error
 * @security-severity 8.8
 * @precision high
 * @id labflow/node-sqlite-injection
 * @tags security
 *       external/cwe/cwe-089
 */

import javascript
import semmle.javascript.security.dataflow.SqlInjectionQuery
import SqlInjectionFlow::PathGraph

/** First argument of prepare() / exec(), ONLY on a node:sqlite new DatabaseSync(...) object */
class NodeSqliteTextSink extends Sink {
  NodeSqliteTextSink() {
    this =
      API::moduleImport("node:sqlite")
          .getMember("DatabaseSync")
          .getInstance()
          .getMember(["prepare", "exec"])
          .getParameter(0)
          .asSink()
  }
}

from SqlInjectionFlow::PathNode source, SqlInjectionFlow::PathNode sink
where SqlInjectionFlow::flowPath(source, sink)
select sink.getNode(), source, sink, "SQL text depends on a $@.", source.getNode(), "user-provided value"</code></pre>
<p><strong>Why not just match the method name?</strong> Many things unrelated to databases also have <code>.exec()</code>, regular expressions for one: <code>/[0-9]+/.exec(input)</code>. If the sink were "any <code>.exec()</code>", that harmless line would be reported as "SQL injection", and this query runs on every PR. So the sink follows where the object comes from, read top to bottom:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">moduleImport("node:sqlite")</span><span class="lz-d">Start where the code imports the node:sqlite module.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">getMember("DatabaseSync")</span><span class="lz-d">Take that module's DatabaseSync class.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">getInstance()</span><span class="lz-d">Objects created from the class, including when passed on as parameters (db travels from server.mjs to repo.mjs).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">getMember(["prepare", "exec"])</span><span class="lz-d">Only these two methods of that object.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">getParameter(0).asSink()</span><span class="lz-d">The first argument, the SQL text, is the sink.</span></div>
</div>
<table><thead><tr><th>Code (receiving user data)</th><th>Does the new sink match?</th></tr></thead><tbody>
<tr><td><code>db.prepare(sql)</code>, with <code>db = new DatabaseSync(...)</code></td><td>Yes</td></tr>
<tr><td><code>/[0-9]+/.exec(input)</code></td><td>No: not a DatabaseSync object</td></tr>
<tr><td><code>db.prepare('... id = ?').all(input)</code></td><td>Not reported: <code>input</code> is not part of the SQL text</td></tr>
<tr><td><code>other.exec(sql)</code>, where <code>other</code> comes from a library or code outside the database</td><td>No: this is the price of narrowing, it can miss things</td></tr>
</tbody></table>
<p>The table states the intent read from the query definition; CodeQL has not run it to confirm. Before using it as a gate, plant both samples (a real SQL flaw and a <code>RegExp.exec</code>) on a trial branch.</p>
<p>Add the <strong>query pack</strong> manifest <code>codeql-queries/qlpack.yml</code>. The <code>"*"</code> accepts any version; run <code>codeql pack install codeql-queries</code> and commit the generated <code>codeql-pack.lock.yml</code> to pin versions.</p>
<pre><code class="language-yaml">name: labflow/queries
version: 0.0.1
dependencies:
  codeql/javascript-all: "*"</code></pre>
<table><thead><tr><th>Line</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>@kind path-problem</code></td><td>An alert that carries the path from source to sink</td></tr>
<tr><td><code>@problem.severity error</code></td><td>Severity of the problem: error, warning, recommendation</td></tr>
<tr><td><code>@security-severity 8.8</code></td><td>Security score (a CVSS-style number) that decides the critical/high/medium/low label</td></tr>
<tr><td><code>@precision high</code></td><td>The author's own rating of accuracy (how few false positives)</td></tr>
<tr><td><code>class NodeSqliteTextSink extends Sink</code></td><td>Declares one more kind of sink; the library includes it in the analysis</td></tr>
<tr><td><code>SqlInjectionFlow::flowPath(source, sink)</code></td><td>Asks: is there a path from source to sink?</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no CodeQL) — on your machine you should see:</strong> the query compiles without errors (<code>codeql query compile codeql-queries</code>), and analysing the sample app (commands under "Running CodeQL on your own machine") shows a path from <code>req.url</code> in <code>server.mjs</code>, through <code>routes.mjs</code> and <code>service.mjs</code>, to <code>repo.mjs</code>. CodeQL has a model for <code>node:http</code>, so <code>req.url</code> is a remote data source; but <strong>this whole path has not been run with real CodeQL</strong>. If nothing shows up, check in turn: is <code>server.mjs</code> inside <code>--source-root</code>, and does the path break at the source, in the middle or at the sink.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "0 alerts" means the code is safe.</strong> No. It only means: for the files that were extracted, the queries that were chosen and the libraries that are modelled, nothing was found. To trust the zero, check all three: which files entered the database, which suite ran, and whether a planted flaw gets caught.</p></div>

<h3>Query suites: default, security-extended, security-and-quality</h3>
<p>A <strong>query suite</strong> is a list that selects queries by their metadata. According to GitHub's documentation:</p>
<table><thead><tr><th>Suite</th><th>Contents</th><th>When to use</th></tr></thead><tbody>
<tr><td><code>default</code></td><td>Highly precise queries with few false positives</td><td>Start here; PR gate</td></tr>
<tr><td><code>security-extended</code></td><td>All of <code>default</code> plus queries with slightly lower precision and severity</td><td>Once the team has cleared old alerts and wants to catch more</td></tr>
<tr><td><code>security-and-quality</code></td><td>All of <code>security-extended</code> plus maintainability and reliability queries; advanced setup only</td><td>When you want code quality in the same place</td></tr>
</tbody></table>
<p>The selection rules live in the public <code>github/codeql</code> repository. We copy the <code>include</code> part (shortened) and apply it to six fake queries to see the boundary. Three files in <code>suites/</code>:</p>
<p><code>suites/default.yml</code></p>
<pre><code class="language-yaml"># include part copied from github/codeql misc/suite-helpers/code-scanning-selectors.yml (read 08/12/2026)
# Shortened: alert-query rules only; diagnostic/metric/exclude removed
- include:
    kind: [problem, path-problem, alert, path-alert]
    precision: [high, very-high]
    problem.severity: [error, warning]
    tags contain: [security]</code></pre>
<p><code>suites/security-extended.yml</code></p>
<pre><code class="language-yaml"># include part from misc/suite-helpers/security-extended-selectors.yml (read 08/12/2026), shortened as above
- include:
    kind: [problem, path-problem]
    precision: [high, very-high]
    tags contain: [security]
- include:
    kind: [problem, path-problem]
    precision: [medium]
    problem.severity: [error, warning]
    tags contain: [security]</code></pre>
<p><code>suites/queries.yml</code></p>
<pre><code class="language-yaml"># FAKE queries, metadata only, to see which suite picks what
- { id: demo/sql-injection,  kind: path-problem, precision: high,      problem.severity: error,          tags: [security] }
- { id: demo/log-injection,  kind: path-problem, precision: medium,    problem.severity: error,          tags: [security] }
- { id: demo/weak-random,    kind: problem,      precision: medium,    problem.severity: warning,        tags: [security] }
- { id: demo/header-hint,    kind: problem,      precision: high,      problem.severity: recommendation, tags: [security] }
- { id: demo/maybe-leak,     kind: problem,      precision: low,       problem.severity: warning,        tags: [security] }
- { id: demo/unused-variable, kind: problem,     precision: very-high, problem.severity: recommendation, tags: [maintainability] }</code></pre>
<p><code>suite.mjs</code> (needs the <code>js-yaml</code> package: <code>npm install js-yaml@4</code>):</p>
<pre><code class="language-javascript">// SIMULATION of how a query suite selects queries by metadata.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(here, 'suites', f), 'utf8'));
const queries = read('queries.yml');
const match = (q, rule) =&gt; Object.entries(rule).every(([key, allowed]) =&gt;
  key === 'tags contain' ? allowed.some((t) =&gt; q.tags.includes(t)) : allowed.includes(q[key]));

console.log('MÔ PHỎNG (không phải CodeQL thật) — luật include theo github/codeql misc/suite-helpers');
console.log('truy vấn               precision  severity        default  extended');
const suites = ['default.yml', 'security-extended.yml'].map(read);
for (const q of queries) {
  const marks = suites.map((rules) =&gt; (rules.some((r) =&gt; match(q, r.include)) ? 'CÓ' : '-'));
  console.log(&#96;&#36;{q.id.padEnd(22)} &#36;{q.precision.padEnd(10)} &#36;{q['problem.severity'].padEnd(15)} &#36;{marks[0].padEnd(8)} &#36;{marks[1]}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — luật include theo github/codeql misc/suite-helpers
truy vấn               precision  severity        default  extended
demo/sql-injection     high       error           CÓ       CÓ
demo/log-injection     medium     error           -        CÓ
demo/weak-random       medium     warning         -        CÓ
demo/header-hint       high       recommendation  -        CÓ
demo/maybe-leak        low        warning         -        -
demo/unused-variable   very-high  recommendation  -        -</div>
<p><em>Reading the output:</em> <code>MÔ PHỎNG</code> = SIMULATION; <code>luật</code> = rules; <code>truy vấn</code> = query; <code>CÓ</code> = yes, the suite includes it; <code>-</code> = not included.</p>
<p>Reading the table: <code>default</code> requires precision <code>high</code> or better <strong>and</strong> severity error/warning. <code>security-extended</code> relaxes two things: it accepts precision <code>medium</code> (if error/warning), and it accepts severity <code>recommendation</code> when precision is high. A <code>low</code>-precision query enters neither of these two suites.</p>
<p>A wider suite means more alerts, including more false positives. Everyday picture: a more sensitive smoke alarm catches smoke earlier but also rings for burnt toast. A safe approach: gate PRs on the default suite first; run <code>security-extended</code> on a weekly schedule and move it into the gate only after triage (<a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> covers developer trust).</p>

<h3>Running CodeQL on your own machine</h3>
<p>Download the <strong>CodeQL bundle</strong> (the command-line tool plus queries) from the releases page of <code>github/codeql-action</code>, unpack it and add it to <code>PATH</code>. Licensing: the CodeQL CLI is free for <strong>public</strong> repositories; private code of an organisation needs a <strong>GitHub Code Security</strong> licence. Read the terms before scanning company or customer code.</p>
<pre><code class="language-bash">codeql resolve packs
codeql database create labflow-db --language=javascript-typescript --source-root=app
codeql database analyze labflow-db codeql/javascript-queries:codeql-suites/javascript-security-extended.qls --format=sarif-latest --sarif-category=javascript --output=labflow.sarif
codeql pack install codeql-queries
codeql database analyze labflow-db codeql-queries --format=sarif-latest --sarif-category=labflow --output=custom.sarif</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no CodeQL) — on your machine you should see:</strong> a <code>labflow-db/</code> folder is created, two <code>.sarif</code> files appear, and <code>custom.sarif</code> has an alert pointing at <code>repo.mjs</code>. Then copy <code>app-fixed/repo.mjs</code> over <code>app/repo.mjs</code>, run the <code>database create</code> command again with <code>--overwrite</code> added, then the last analyze command. Done when <code>jq .version</code> prints <code>"2.1.0"</code> and that alert is gone from the new <code>custom.sarif</code>. The number of alerts depends on the query version — do not expect it to match the simulation.</p></div>

<h3>Putting it on GitHub Actions</h3>
<p>GitHub offers two ways. <strong>Default setup</strong>: a button in Settings, little maintenance, runs on pushes to the default/protected branches, on pull requests (except from forks) and weekly. <strong>Advanced setup</strong>: you write the workflow; needed when you want your own build, a matrix or a different schedule. Code scanning is available by default for public repositories; private ones need GitHub Code Security.</p>
<p><code>.github/workflows/codeql.yml</code></p>
<pre><code class="language-yaml">name: codeql
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '23 19 * * 1' # Mondays 19:23 UTC
permissions:
  contents: read
jobs:
  analyze:
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    permissions:
      contents: read
      security-events: write # upload SARIF to code scanning
      actions: read # only needed for private repos
      packages: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: github/codeql-action/init@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          languages: javascript-typescript
          build-mode: none
          config-file: ./.github/codeql/codeql-config.yml
      - uses: github/codeql-action/analyze@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          category: /language:javascript-typescript</code></pre>
<p><code>.github/codeql/codeql-config.yml</code></p>
<pre><code class="language-yaml">name: labflow
queries:
  - uses: security-extended
  - uses: ./codeql-queries
paths-ignore:
  - '**/node_modules'
  - '**/*.test.js'</code></pre>
<p>Three points to understand. One: <code>security-events: write</code> is granted only to the scanning job, not the whole workflow. Two: both actions are pinned to a full <strong>commit SHA</strong> rather than the <code>v4</code> tag — the <code>tj-actions/changed-files</code> incident (CVE-2025-30066, 03/2025) showed that a popular action can be injected with code that leaks secrets into logs (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a> will cover it in depth). Three: <code>paths-ignore</code> in the config file only reduces the analysed code for interpreted languages or no-build mode; it is not the workflow's <code>on.push.paths</code>.</p>
<p>Syntax check of the YAML files and workflows with js-yaml and actionlint (<code>codeql-java.yml</code> is in the Java section):</p>
<div class="out">codeql.yml: name, on, permissions, jobs
codeql-java.yml: name, on, permissions, jobs
codeql-config.yml: name, queries, paths-ignore
qlpack.yml: name, version, dependencies
actionlint: không có lỗi</div>
<p><em>Reading the output:</em> <code>không có lỗi</code> = no errors.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot run GitHub Actions) — on your machine you should see:</strong> the <code>analyze</code> job is green and Security → Code scanning lists the CodeQL tool. Done when the tool status page says your JavaScript/TypeScript files were scanned. A clean actionlint only proves syntax, not that the workflow works.</p></div>
<p><strong>What if the PR comes from a fork?</strong> It is still scanned, and there is nothing you need to "fix". With an advanced-setup workflow on the <code>pull_request</code> event, like the one above, a fork PR is still analysed and the results appear on the PR. <code>GITHUB_TOKEN</code> is indeed read-only here, but code scanning has an exception: GitHub's documentation says uploading results is always allowed when <code>pull_request</code> triggered the run.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">PR from a fork</span><span class="lz-d">The pull_request event runs the workflow in the base repository.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Read-only token</span><span class="lz-d">The stranger's code cannot write to the repository and gets no other secrets.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Scan and upload SARIF</span><span class="lz-d">Code scanning still accepts the results (an exception made for it).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Results on the PR</span><span class="lz-d">The reviewer sees the check and alerts as on any PR.</span></div>
</div>
<p>Two things can keep the run from starting: a first-time contributor may need a maintainer's approval, and a <em>private</em> fork needs the setting that allows workflows from fork pull requests. Default setup, by contrast, does not scan fork PRs. Do not switch to <code>pull_request_target</code> plus a checkout of the PR code: that hands write access to a stranger's code (covered in GitHub Actions 14.2).</p>

<h3>SARIF: the result form any scanner can fill in</h3>
<p><strong>SARIF</strong> (Static Analysis Results Interchange Format) is like a standard medical form: whichever doctor fills it in, others can read it. Code scanning only accepts SARIF version <strong>2.1.0</strong>. Write one yourself from the simulation results. <code>sarif.mjs</code>:</p>
<pre><code class="language-javascript">// Write Q2's results as SARIF 2.1.0 (SIMULATION of CodeQL's "analyze" step).
// Usage: node sarif.mjs &lt;db.json&gt; &lt;code-dir&gt; &lt;out.sarif&gt;
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { findPaths } from './paths.mjs';

const [dbFile, dir, out] = process.argv.slice(2);
const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
const loc = (at) =&gt; {
  const [file, line] = at.split(':');
  return { physicalLocation: { artifactLocation: { uri: &#96;src/&#36;{file}&#96; }, region: { startLine: Number(line) } } };
};
// HOME-MADE fingerprint: hash of file name + line text (not GitHub's algorithm)
const fingerprint = (at) =&gt; {
  const [file, line] = at.split(':');
  const text = fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n')[line - 1].trim();
  return createHash('sha256').update(&#96;&#36;{file}|&#36;{text}&#96;).digest('hex').slice(0, 16);
};

const results = findPaths(db).map((p) =&gt; ({
  ruleId: 'labflow/sql-injection',
  level: 'error',
  message: { text: &#96;Chữ SQL chứa dữ liệu từ &#36;{p[0].at}&#96; },
  locations: [loc(p.at(-1).at)],
  codeFlows: [{ threadFlows: [{ locations: p.map((s) =&gt; ({ location: loc(s.at) })) }] }],
  partialFingerprints: { primaryLocationLineHash: fingerprint(p.at(-1).at) },
}));

fs.writeFileSync(out, JSON.stringify({
  $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
  version: '2.1.0',
  runs: [{
    tool: { driver: { name: 'mini-codeql-mo-phong', rules: [{
      id: 'labflow/sql-injection',
      shortDescription: { text: 'SQL ghép từ dữ liệu người dùng' },
      fullDescription: { text: 'Dữ liệu từ request đi vào chữ của câu SQL.' },
      help: { text: 'Dùng tham số ? thay vì nối chuỗi.' },
      defaultConfiguration: { level: 'error' },
      properties: { 'security-severity': '8.8', precision: 'high', tags: ['security'] },
    }] } },
    automationDetails: { id: 'labflow-javascript/' },
    results,
  }],
}, null, 1));
console.log(&#96;MÔ PHỎNG — đã ghi &#36;{out}: &#36;{results.length} kết quả&#96;);</code></pre>
<pre><code class="language-bash">node sarif.mjs db.json app base.sarif
jq -r '.version, (.runs[0].results[] | "&#92;(.ruleId) &#92;(.level) &#92;(.locations[0].physicalLocation.artifactLocation.uri):&#92;(.locations[0].physicalLocation.region.startLine)")' base.sarif
jq -c '.runs[0].tool.driver.rules[0].properties' base.sarif
jq -c '.runs[0].results[0].partialFingerprints' base.sarif
jq -r '.runs[0].results[0].codeFlows[0].threadFlows[0].locations | length | "số bước trong codeFlows: &#92;(.)"' base.sarif</code></pre>
<div class="out">MÔ PHỎNG — đã ghi base.sarif: 1 kết quả
# jq đọc tệp SARIF vừa sinh
2.1.0
labflow/sql-injection error src/repo.mjs:6
{"security-severity":"8.8","precision":"high","tags":["security"]}
{"primaryLocationLineHash":"dd41f4f8fdb340d5"}
số bước trong codeFlows: 8</div>
<p><em>Reading the output:</em> <code>MÔ PHỎNG</code> = SIMULATION; <code>đã ghi</code> = wrote; <code>kết quả</code> = results; <code>đọc tệp SARIF vừa sinh</code> = reads the SARIF file just made; <code>số bước</code> = number of steps.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">runs[]</span><span class="lz-v">One analysis run; automationDetails.id acts as the "category" that tells runs apart</span></div>
<div class="lz-layer"><span class="lz-k">tool.driver.rules[]</span><span class="lz-v">Rule catalogue: id, descriptions, security-severity, precision</span></div>
<div class="lz-layer"><span class="lz-k">results[]</span><span class="lz-v">Each alert: ruleId, level, message, locations</span></div>
<div class="lz-layer"><span class="lz-k">codeFlows</span><span class="lz-v">The source → sink path so a human can verify it</span></div>
<div class="lz-layer"><span class="lz-k">partialFingerprints</span><span class="lz-v">A "fingerprint" to recognise the same alert next time; code scanning uses primaryLocationLineHash</span></div>
</div>
<p><code>security-severity</code> becomes a label according to the documentation: above 9.0 is <strong>critical</strong>, 7.0–8.9 is <strong>high</strong>, 4.0–6.9 is <strong>medium</strong>, 0.1–3.9 is <strong>low</strong>. Uploads have limits: at most 10 MB per gzip-compressed file, 20 runs per file, 25,000 results per run (only the 5,000 most severe are kept).</p>
<p>Tools other than CodeQL upload SARIF with the <code>github/codeql-action/upload-sarif</code> action (inputs <code>sarif_file</code>, <code>category</code>), or from your machine:</p>
<pre><code class="language-bash">codeql github upload-results --repository=OWNER/NAME --ref=refs/heads/main --commit=FULL_COMMIT_SHA --sarif=labflow.sarif</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not call GitHub) — on your machine you should see:</strong> try only on a repository you own, with the token in the <code>GITHUB_TOKEN</code> environment variable, never written to a file. Done when the alert appears in the Security tab. The lesson's home-made <code>base.sarif</code> has not been validated by GitHub; before uploading, compare it with the required properties in the SARIF documentation.</p></div>

<h3>Security tab and PR gate: block what is new, not the old debt</h3>
<p>In the Security tab each alert has a path, a fix description and a state. On a PR there is a <em>Code scanning results</em> check. According to the documentation, by default this check <strong>fails</strong> when there is a result of severity <code>error</code>, <code>critical</code> or <code>high</code>; lower ones are only warnings, and the threshold can be changed in the repository settings. To really block merging it must be a required check or be enforced by a ruleset (branch rules).</p>
<p>How do we know which alert is "new"? Line numbers are unreliable. Try a PR: copy <code>app/</code> to <code>app-pr/</code>, add two comment lines at the top of <code>repo.mjs</code>, then add a new flaw:</p>
<pre><code class="language-javascript">// repo.mjs
export function queryByFloor(db, floor) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND id &gt; ' + floor).all();
}

// service.mjs
export function roomsByFloor(db, floor) {
  return queryByFloor(db, floor);
}

// routes.mjs
  if (url.pathname === '/floor') {
    return roomsByFloor(db, url.searchParams.get('n'));
  }</code></pre>
<p>(Remember to add the new function names to the two <code>import</code> lines.) <code>gate.mjs</code> compares two SARIF files in two ways:</p>
<pre><code class="language-javascript">// PR gate (SIMULATION of the "Code scanning results" check): block only NEW severe alerts.
// Usage: node gate.mjs &lt;base.sarif&gt; &lt;pr.sarif&gt;
import fs from 'node:fs';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8')).runs[0];
const base = load(process.argv[2]);
const pr = load(process.argv[3]);

// security-severity bands as in "SARIF support for code scanning"
const band = (n) =&gt; n &gt; 9.0 ? 'critical' : n &gt;= 7.0 ? 'high' : n &gt;= 4.0 ? 'medium' : n &gt; 0 ? 'low' : 'none';
const line = (r) =&gt; r.locations[0].physicalLocation.region.startLine;
const file = (r) =&gt; r.locations[0].physicalLocation.artifactLocation.uri;
const known = {
  'theo số dòng': (r) =&gt; &#96;&#36;{r.ruleId}|&#36;{file(r)}|&#36;{line(r)}&#96;,
  'theo vân tay': (r) =&gt; &#96;&#36;{r.ruleId}|&#36;{r.partialFingerprints.primaryLocationLineHash}&#96;,
};

console.log('MÔ PHỎNG (không phải code scanning thật)');
let exit = 0;
for (const [label, key] of Object.entries(known)) {
  const old = new Set(base.results.map(key));
  const fresh = pr.results.filter((r) =&gt; !old.has(key(r)));
  console.log(&#96;So &#36;{label}: PR có &#36;{pr.results.length} cảnh báo, &#36;{fresh.length} bị coi là MỚI&#96;);
  for (const r of fresh) {
    const rule = pr.tool.driver.rules.find((x) =&gt; x.id === r.ruleId);
    const sev = band(Number(rule.properties['security-severity']));
    const block = r.level === 'error' || sev === 'critical' || sev === 'high';
    console.log(&#96;  &#36;{file(r)}:&#36;{line(r)} level=&#36;{r.level} security=&#36;{sev} -&gt; &#36;{block ? 'CHẶN' : 'chỉ báo'}&#96;);
    if (block &amp;&amp; label === 'theo vân tay') exit = 1;
  }
}
console.log(&#96;mã thoát của cổng: &#36;{exit}&#96;);
process.exit(exit);</code></pre>
<pre><code class="language-bash">node --expose-internals extract.mjs app-pr pr.json
node sarif.mjs pr.json app-pr pr.sarif
node gate.mjs base.sarif pr.sarif; echo "exit=$?"</code></pre>
<div class="out">MÔ PHỎNG — đã ghi pr.sarif: 2 kết quả
MÔ PHỎNG (không phải code scanning thật)
So theo số dòng: PR có 2 cảnh báo, 2 bị coi là MỚI
  src/repo.mjs:8 level=error security=high -&gt; CHẶN
  src/repo.mjs:20 level=error security=high -&gt; CHẶN
So theo vân tay: PR có 2 cảnh báo, 1 bị coi là MỚI
  src/repo.mjs:20 level=error security=high -&gt; CHẶN
mã thoát của cổng: 1
exit=1</div>
<p><em>Reading the output:</em> <code>MÔ PHỎNG</code> = SIMULATION; <code>So theo số dòng</code> = comparing by line number; <code>So theo vân tay</code> = comparing by fingerprint; <code>cảnh báo</code> = alerts; <code>bị coi là MỚI</code> = counted as NEW; <code>CHẶN</code> = block; <code>mã thoát của cổng</code> = the gate's exit code. The program prints <code>chỉ báo</code> (report only, no block) for lower severities; none occurs in this run.</p>
<p>Comparing by line number ("theo số dòng"), the old flaw counts as new only because two comment lines pushed it down. Comparing by content fingerprint ("theo vân tay"), only the flaw this PR added remains and is blocked ("CHẶN"). The fingerprint here is home-made (a hash of the file name and the line's text); GitHub's real algorithm differs. One limit is visible at once: change the text of that line and the fingerprint changes.</p>
<p><strong>Dismissing</strong> an alert requires a reason, for example <em>false positive</em>, <em>won't fix</em> or <em>used in tests</em>. A comment is optional, but a team should require one. A suppression process that does not rot is the job of <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">lesson 3.5</a>.</p>

<h3>The build-time cost with Java</h3>
<p>JavaScript is extracted straight from source. Java is compiled, so there are three <strong>build modes</strong>:</p>
<table><thead><tr><th>build-mode</th><th>What CodeQL does</th><th>You gain</th><th>You lose</th></tr></thead><tbody>
<tr><td><code>none</code></td><td>Extracts without building</td><td>No build configuration</td><td>Cannot ask Gradle/Maven about dependencies; code generated at build time is missing; <strong>Kotlin code is not analysed</strong></td></tr>
<tr><td><code>autobuild</code></td><td>Guesses the build (looks for Gradle first, then Maven, then Ant)</td><td>No commands to write</td><td>Guesses wrong on unusual projects</td></tr>
<tr><td><code>manual</code></td><td>You write the build step between <code>init</code> and <code>analyze</code></td><td>The documentation rates its accuracy "Best"</td><td>You must keep the build command right; build time is paid</td></tr>
</tbody></table>
<p>The documentation rates the accuracy of <code>none</code> and <code>autobuild</code> as "Good". Default setup uses <code>none</code> for Java and switches to <code>autobuild</code> when Kotlin is present.</p>
<p>With <code>autobuild</code>/<code>manual</code>, CodeQL <em>watches</em> the compilation. A file that is not compiled does not enter the database. The following simulation uses the real <code>javac</code> and a home-made "tracer" (needs a JDK). The project has three Java files in <code>java/src/</code>:</p>
<pre><code class="language-java">public class RoomController {
    public static String search(String q) {
        return RoomRepository.byName(q);
    }
}</code></pre>
<pre><code class="language-java">public class RoomRepository {
    public static String byName(String name) {
        return "SELECT name FROM rooms WHERE name = '" + name + "'";
    }
}</code></pre>
<pre><code class="language-java">// Old file: the build script does NOT compile it
public class LegacyExport {
    public static String dump(String table) {
        return "SELECT * FROM " + table;
    }
}</code></pre>
<p><code>java/build.sh</code> — notice that it forgets <code>LegacyExport</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Incremental build (SIMULATION): compile only files without a .class or newly edited
set -euo pipefail
cd "$(dirname "$0")"
[ "&#36;{1:-}" = clean ] &amp;&amp; rm -rf out
mkdir -p out
changed=()
for name in RoomController RoomRepository; do
  if [ ! -f "out/$name.class" ] || [ "src/$name.java" -nt "out/$name.class" ]; then
    changed+=("src/$name.java")
  fi
done
if [ "&#36;{#changed[@]}" -eq 0 ]; then
  echo "build: không có gì phải biên dịch (đã có sẵn trong cache)"
else
  "&#36;{JAVAC:-javac}" -d out -sourcepath src "&#36;{changed[@]}"
  echo "build: xong"
fi</code></pre>
<p><code>java/traced-javac.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# "Tracer" (SIMULATION): record the .java files given to the compiler, then call the real javac
for a in "$@"; do
  case "$a" in *.java) echo "$a" &gt;&gt; "$TRACE_FILE" ;; esac
done
exec "$REAL_JAVAC" "$@"</code></pre>
<p><code>08-java.sh</code> (next to the <code>java/</code> folder):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/java"
export REAL_JAVAC="&#36;{REAL_JAVAC:-$(command -v javac)}"
export TRACE_FILE="$PWD/trace.txt"
export JAVAC="$PWD/traced-javac.sh"
echo 'MÔ PHỎNG (không phải CodeQL thật) — javac thật, bộ theo dõi tự viết'
run() {
  : &gt; "$TRACE_FILE"
  echo "# $1"
  ./build.sh "&#36;{2:-}"
  echo "tệp vào cơ sở dữ liệu: $(wc -l &lt; "$TRACE_FILE" | tr -d ' ') / $(find src -name '*.java' | wc -l | tr -d ' ')"
  cat "$TRACE_FILE"
}
run 'lần 1: build sạch' clean
run 'lần 2: build lại, dùng kết quả cũ'
run 'lần 3: build sạch trở lại' clean</code></pre>
<pre><code class="language-bash">chmod +x 08-java.sh java/*.sh
./08-java.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — javac thật, bộ theo dõi tự viết
# lần 1: build sạch
build: xong
tệp vào cơ sở dữ liệu: 2 / 3
src/RoomController.java
src/RoomRepository.java
# lần 2: build lại, dùng kết quả cũ
build: không có gì phải biên dịch (đã có sẵn trong cache)
tệp vào cơ sở dữ liệu: 0 / 3
# lần 3: build sạch trở lại
build: xong
tệp vào cơ sở dữ liệu: 2 / 3
src/RoomController.java
src/RoomRepository.java</div>
<p><em>Reading the output:</em> <code>MÔ PHỎNG</code> = SIMULATION; <code>bộ theo dõi tự viết</code> = home-made tracer; <code>lần</code> = run; <code>build sạch</code> = clean build; <code>dùng kết quả cũ</code> = reusing old output; <code>build: xong</code> = build: done; <code>không có gì</code> = nothing; <code>phải biên dịch</code> = to compile; <code>đã có sẵn trong cache</code> = already in the cache; <code>tệp vào cơ sở dữ liệu</code> = files that entered the database.</p>
<p>Two lessons. One: a file outside the build script is <strong>invisible</strong> to the scanner. Two: a build that reuses cache compiles nothing, so the database is empty. GitHub's documentation names exactly this cause under the error "No source code was seen during the build": CodeQL requires a complete build. For Gradle it also says to use <code>--no-daemon</code>, because a build handed to an existing background process cannot be detected.</p>
<p>The workflow for the Spring Boot part of LabFlow:</p>
<pre><code class="language-yaml">name: codeql-java
on:
  push:
    branches: [main]
  schedule:
    - cron: '41 19 * * 1'
permissions:
  contents: read
jobs:
  analyze:
    runs-on: ubuntu-24.04
    timeout-minutes: 45
    permissions:
      contents: read
      security-events: write # upload SARIF to code scanning
      actions: read # only needed for private repos
      packages: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - uses: github/codeql-action/init@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          languages: java-kotlin
          build-mode: manual
          queries: security-extended
      # CodeQL watches the compiler: compile CLEAN, between init and analyze
      - run: mvn --batch-mode clean compile
      - uses: github/codeql-action/analyze@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          category: /language:java-kotlin</code></pre>
<p><strong>This workflow deliberately does not gate PRs</strong>: it runs only on pushes to <code>main</code> and on a schedule, trading the PR gate for fewer minutes. If you want a PR gate, add <code>pull_request:</code> with <code>branches: [main]</code> under <code>on:</code>. The <code>actions: read</code> line is only needed for a private repository, as in the JavaScript workflow.</p>
<p><code>cache: maven</code> here keeps <em>downloaded libraries</em>, not <code>.class</code> files; <code>clean</code> ensures your code is compiled again. (Not run in this lesson — the authoring machine cannot run GitHub Actions; the "cache empties the database" behaviour was simulated above.)</p>
<p><strong>Costing the time.</strong> The numbers below are <em>assumptions</em> for practising the arithmetic, not measurements: one Java scan job takes 10 minutes; the team pushes 8 PR runs a day; 22 working days a month. Scanning every PR run: 10 × 8 × 22 = <strong>1,760 minutes/month</strong>. Scanning only on <code>main</code> (2 runs a day) plus weekly (4 a month): 10 × 2 × 22 + 10 × 4 = <strong>480 minutes/month</strong>. The price: you learn about the flaw after the merge instead of before. Replace these with real measurements from your Actions history.</p>
<p>The levers suggested by the "Code scanning analysis takes too long" page:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Bigger machine</span><span class="lz-d">More RAM/CPU. Recommended: under 100K lines 8 GB and 2 cores; 100K–1M lines 16 GB and 4–8 cores; over 1M lines 64 GB and 8 cores.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Matrix</span><span class="lz-d">Split by language or project part and run in parallel.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Less code</span><span class="lz-d">Build only what you want analysed with your own build step.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Schedule</span><span class="lz-d">Move the heavy part to a schedule instead of every PR.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Check the queries</span><span class="lz-d">Wider suites and extra queries run longer.</span></div>
</div>
<p>Advanced setup also has a <code>dependency-caching</code> input to cache libraries. Remember: analysing less code also means protecting less.</p>

<h3>The attacker's angle: silence the alarm without touching it</h3>
<p>Suppose someone wants vulnerable (or malicious) code through the gate. They need not "fool" CodeQL: in the same PR they can add a <code>paths-ignore</code> line to the config file, drop a module from the Java build command, or remove the <code>analyze</code> step. Defence: require an owner's review for every change under <code>.github/</code> and in build scripts (a <code>CODEOWNERS</code> file plus branch rules); watch for an unusual drop in the number of scanned files; pin actions by SHA.</p>
<p>One more point: a code database holds information extracted from the whole source code. Do not attach it to a public issue or send it to people outside the project.</p>
<p>And SAST has a ceiling: it reads the code you have. It does not replace checking dependencies (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">chapter 4</a>) — Log4Shell (CVE-2021-44228) lived in the Log4j library, not in the code of the people using it.</p>

<h3>For cuongthai.com: what happens today, and when it is worth it</h3>
<div class="note-ct"><p>cuongthai.com runs lint and typecheck on GitHub Actions, builds images on a home machine and deploys with a script. Neither step traces data, so the pipeline does not yet look for flaws like the SQL injection above. Adding CodeQL for JavaScript/TypeScript needs no build, so it does not load the VPS (it runs on GitHub's runners). It is worth enabling when the repository is public or has a Code Security licence, and someone is willing to read the alerts. If the repository is private without a licence, the Semgrep rules of lesson 3.2 are the more practical road. Since the backend uses Prisma, plant a test flaw to learn how far CodeQL can see.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>A DevOps intern in week one</strong> typically meets: a PR red on "Code scanning results", a Java CodeQL job timing out, or "No source code was seen". First move: open the build step log and check that something was really compiled.</li>
<li>The gate blocks only <strong>new</strong> severe alerts; old debt is listed with an owner and a fix deadline by severity.</li>
<li>Each team has a <strong>security champion</strong> who reviews dismissals; exceptions carry a reason and a review date.</li>
<li>Evidence for customers (security checklist, ISO 27001 or SOC 2 audits): scan history, alert list and closing reasons.</li>
<li>Outsourcing projects may not use GitHub: the customer may use GitLab, Azure DevOps or their own SAST tool. Source → sink, SARIF and "block what is new" still apply; check which tools and licences the customer allows before scanning their code.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) "How does CodeQL work?"</strong> Sample: "It extracts code into a database and runs QL queries; security queries trace data from untrusted sources to dangerous places; results come out as SARIF and appear in the Security tab." <em>Follow-up:</em> "Why a database instead of grep?" — because the path crosses functions and files. <em>Common mistake:</em> saying CodeQL runs the app and attacks it (that is DAST, dynamic testing).</p>
<p><strong>(Intern/fresher) "The scan job is green with 0 alerts. Are you reassured?"</strong> Sample: "Not yet. I check which files were scanned, which suite ran, whether our libraries are supported, and I plant a test flaw." <em>Follow-up:</em> "Give one reason for a false zero with Java." — a cached build compiled only part of the code. <em>Common mistake:</em> treating green as safe.</p>
<p><strong>(1–2 years) "default versus security-extended: what would you put on the PR gate?"</strong> Sample: "extended is default plus queries of slightly lower precision and severity. The PR gate starts with default; extended runs on a schedule and tightens after triage." <em>Follow-up:</em> "Why not enable the widest suite at once?" — noise destroys developer trust. <em>Common mistake:</em> "more rules is always safer".</p>
<p><strong>(3+ years) "The Java CodeQL scan is too slow and the team wants it off. What do you do?"</strong> Sample: "Measure whether the build or the analysis is slow. Try build-mode none on PRs (stating what is lost), full manual build on main and on a schedule; matrix; bigger runner; review the suite." <em>Follow-up:</em> "What is the risk of that split?" — flaws surface after merge, so the release gate must block. <em>Common mistake:</em> excluding whole folders without recording the decision.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In a new folder, copy the four <code>app/</code> files, <code>extract.mjs</code>, <code>paths.mjs</code>, <code>query.mjs</code>, <code>attack.mjs</code>. Run the attack, extract, then query.</li>
<li>In <code>app/routes.mjs</code> change to <code>String(url.searchParams.get('q'))</code>. Extract and query again: Q2 must show 0 paths (printed as <code>=&gt; 0 đường</code>) while <code>node attack.mjs app</code> still leaks the internal room.</li>
<li>"Teach" the extractor: in <code>extract.mjs</code>, just above the line <code>const target = ...</code> add <code>if (callee === 'String') edge(args[0], result, n);</code>. Extract and query again.</li>
<li>Replace <code>app/repo.mjs</code> with the patched version, extract again, query and attack again.</li>
<li>(Optional, needs a JDK) Run <code>./08-java.sh</code>, then add <code>LegacyExport</code> to the loop in <code>java/build.sh</code> and run it again.</li>
</ol><p><strong>Done when:</strong> after step 3, Q2 shows 1 path again (<code>=&gt; 1 đường</code>); after step 4, Q2 shows 0 paths AND the hostile request returns <code>[]</code>; in step 5 (if done) the clean build records 3 / 3 files (the line <code>tệp vào cơ sở dữ liệu</code>).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Code database</span><span class="v">Facts extracted from one language's code at one point in time, ready to query.</span></div>
<div class="kv"><span class="k">QL</span><span class="v">CodeQL's query language: describe what to find with from, where, select.</span></div>
<div class="kv"><span class="k">Query suite</span><span class="v">A list that selects queries by metadata.</span></div>
<div class="kv"><span class="k">Precision</span><span class="v">How few false positives a query produces, as labelled by its author.</span></div>
<div class="kv"><span class="k">SARIF</span><span class="v">A standard JSON file to carry scan results elsewhere.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">A value that recognises the same alert across scans.</span></div>
<div class="kv"><span class="k">Build mode</span><span class="v">none, autobuild or manual — how CodeQL gets at compiled code.</span></div>
<div class="kv"><span class="k">False negative</span><span class="v">The code is flawed but the scanner says nothing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>CodeQL does two separate jobs: extract code into a database, then run QL queries on it.</li>
<li>"0 alerts" is only worth something when you know which files were extracted, which queries ran and which libraries are modelled.</li>
<li><code>security-extended</code> catches more and is noisier; add it to the gate after triage.</li>
<li>SARIF 2.1.0 is the common form; code scanning turns it into alerts and by default fails PRs on error, critical and high.</li>
<li>Java is compiled, so there is a build cost; caching or a missing module leaves holes in the database.</li>
<li>Scan configuration is code too and needs review like any other powerful change.</li>
</ul>
<a class="link-card" href="https://codeql.github.com/docs/codeql-overview/about-codeql/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">CodeQL — About CodeQL</span><span class="lc-sub">What the code database, extraction and queries are.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/managing-your-code-scanning-configuration/codeql-query-suites" target="_blank" rel="noopener">
  <span class="lc-ico">🎚️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — CodeQL query suites</span><span class="lc-sub">How default, security-extended and security-and-quality differ.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/code-scanning/sarif-support-for-code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — SARIF support</span><span class="lc-sub">Required properties, fingerprints, security-severity and upload limits.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/codeql-code-scanning-for-compiled-languages" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — CodeQL for compiled languages</span><span class="lc-sub">The three build modes and what you lose without building Java.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/code-scanning/troubleshoot-analysis-errors/analysis-takes-too-long" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Analysis takes too long</span><span class="lc-sub">The levers that cut scan time.</span></span>
</a>
<a class="link-card" href="https://codeql.github.com/docs/codeql-language-guides/analyzing-data-flow-in-javascript-and-typescript/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">CodeQL — Data flow in JavaScript and TypeScript</span><span class="lc-sub">How to write source, sink and barrier configurations in QL.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · CodeQL và code scanning</span>
<h2>CodeQL biến mã nguồn thành một cơ sở dữ liệu, rồi bạn hỏi nó như hỏi một cuốn sổ</h2>
<p class="lead">"Cơ sở dữ liệu mã" là gì, truy vấn QL trông ra sao, bộ <code>security-extended</code> hơn bộ mặc định chỗ nào, kết quả đi vào tab Security bằng đường nào, và vì sao dự án Java quét lâu? Học xong bạn dựng được workflow CodeQL cho dự án Node.js và Java, đọc được tệp SARIF, và biết khi nào máy quét im lặng mà mã vẫn có lỗi.</p>

<h3>Hai việc tách rời: chụp lại mã, rồi đặt câu hỏi</h3>
<p><strong>CodeQL</strong> là công cụ SAST (phân tích tĩnh: đọc mã, không chạy ứng dụng) của GitHub. Nó làm hai việc riêng. Việc một: đọc cả dự án và ghi mọi thứ thành <strong>cơ sở dữ liệu mã</strong> (code database): hàm nào, lời gọi nào, giá trị chảy từ đâu sang đâu. Việc hai: chạy <strong>truy vấn</strong> (query, câu hỏi) viết bằng ngôn ngữ <strong>QL</strong> trên cơ sở dữ liệu đó.</p>
<p>Liên tưởng: thư viện trường lập sổ danh mục một lần (sách nào, tác giả nào, kệ nào). Sau đó câu hỏi nào cũng tra sổ, không phải lục từng kệ. Muốn hỏi câu mới thì viết câu hỏi mới, không cần lập lại sổ. Nhưng sách mới nhập mà chưa ghi sổ thì tra sẽ không thấy.</p>
<p><strong>Code scanning</strong> (quét mã) là tính năng của GitHub nhận kết quả quét, biến chúng thành <strong>alert</strong> (cảnh báo) trong tab Security của kho và hiện ngay trên PR (pull request, yêu cầu gộp mã). CodeQL là "máy quét", code scanning là "bảng tin". Công cụ khác cũng đăng được lên bảng tin đó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bảo mật web 10.2</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>: CodeQL là một trong các máy quét; kết quả quét ghi ra định dạng SARIF, tải lên thì thành cảnh báo, và check của code scanning chỉ đỏ với cảnh báo mà PR đưa vào. Bài này mở nắp bên trong: cơ sở dữ liệu, truy vấn, bộ truy vấn, và giá phải trả với Java.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trích (extract)</span><span class="lz-d">Với ngôn ngữ thông dịch như JavaScript, bộ trích đọc thẳng mã nguồn. Với ngôn ngữ biên dịch, cách quen thuộc là đứng xem trình biên dịch làm việc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cơ sở dữ liệu</span><span class="lz-d">Mỗi cơ sở dữ liệu cho MỘT ngôn ngữ, tại MỘT thời điểm của mã.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Truy vấn QL</span><span class="lz-d">Một bộ (suite) gồm nhiều truy vấn, mỗi truy vấn tìm một loại lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">SARIF</span><span class="lz-d">Kết quả ghi thành tệp JSON theo chuẩn SARIF 2.1.0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tab Security</span><span class="lz-d">Code scanning gom thành cảnh báo, gắn lên PR, và có thể chặn merge.</span></div>
</div>
<p>Từ <a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">bài 3.1</a> chỉ cần nhớ: <strong>source</strong> là nơi dữ liệu người ngoài đi vào, <strong>sink</strong> là nơi dữ liệu đó thành nguy hiểm (ví dụ thành chữ của câu SQL), <strong>sanitizer</strong> hay <strong>barrier</strong> là chốt làm sạch chặn đường đi.</p>

<h3>Sân tập: lỗi nằm vắt qua ba tệp</h3>
<p>API tìm phòng lab của LabFlow có ba tầng: route (nhận request) → service (nghiệp vụ) → repo (chạm CSDL). Bạn cần Node.js 22.13 trở lên (<code>node:sqlite</code> có thể in cảnh báo thử nghiệm trên một số bản). Máy quét và tấn công trong bài chỉ nhắm app tự dựng trên <code>127.0.0.1</code> của bạn. Tạo thư mục <code>app/</code> với bốn tệp: một tệp điểm vào (<code>server.mjs</code>) và ba tầng kể trên.</p>
<p><code>app/server.mjs</code> — nơi request HTTP thật đi vào: <code>req.url</code> là chuỗi do người gửi quyết định.</p>
<pre><code class="language-javascript">// Điểm vào của API: tạo CSDL, nhận request HTTP, dựng url từ req.url rồi giao cho routes.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { handle } from './routes.mjs';

const db = new DatabaseSync(':memory:');
db.exec(&#96;CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, secret INTEGER);
  INSERT INTO rooms VALUES (1,'Lab IoT',0), (2,'Lab AI',0), (3,'Phong may chu (noi bo)',1);&#96;);

export const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  res.end(JSON.stringify(handle(db, url).map((r) =&gt; r.name ?? r.n)));
});</code></pre>
<p><code>app/routes.mjs</code></p>
<pre><code class="language-javascript">// LabFlow: tìm phòng lab — CỐ Ý có lỗi, chỉ chạy trên máy mình.
import { searchRooms, roomById, countRooms } from './service.mjs';

export function handle(db, url) {
  if (url.pathname === '/rooms') {
    const keyword = url.searchParams.get('q');
    return searchRooms(db, keyword);
  }
  if (url.pathname === '/room') {
    const id = Number(url.searchParams.get('id'));
    return roomById(db, id);
  }
  return countRooms(db);
}</code></pre>
<p><code>app/service.mjs</code></p>
<pre><code class="language-javascript">// Tầng nghiệp vụ: chỉ chuyển dữ liệu đi tiếp.
import { queryByName, queryById, queryCount } from './repo.mjs';

export function searchRooms(db, term) {
  const pattern = '%' + term.trim() + '%';
  return queryByName(db, pattern);
}

export function roomById(db, id) {
  return queryById(db, id);
}

export function countRooms(db) {
  return queryCount(db);
}</code></pre>
<p><code>app/repo.mjs</code></p>
<pre><code class="language-javascript">// Tầng dữ liệu: nơi duy nhất chạm SQL.
const TABLE = 'rooms';

export function queryByName(db, pattern) {
  const sql = "SELECT name FROM rooms WHERE secret = 0 AND name LIKE '" + pattern + "'";
  return db.prepare(sql).all();
}

export function queryById(db, id) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND id = ' + id).all();
}

export function queryCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM ' + TABLE).all();
}</code></pre>
<p>Đọc riêng từng tệp thì không tệp nào "trông sai rõ ràng": route chỉ lấy tham số, service chỉ thêm dấu <code>%</code>, repo chỉ ghép chuỗi. Chạy thử bằng <code>attack.mjs</code> (đặt cạnh thư mục <code>app/</code>; nó nạp <code>server.mjs</code>, mở cổng rồi gửi request):</p>
<pre><code class="language-javascript">// Bật server của app trên 127.0.0.1, gửi request lành rồi request độc, tự tắt.
// Dùng: node attack.mjs app   |   node attack.mjs app-fixed
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'app';
const { server } = await import(pathToFileURL(path.join(here, dir, 'server.mjs')));

await new Promise((ok) =&gt; server.listen(20350, '127.0.0.1', ok));
try {
  console.log(&#96;--- &#36;{dir} ---&#96;);
  for (const q of ['Lab', "x%' OR 1=1 --"]) {
    const res = await fetch('http://127.0.0.1:20350/rooms?q=' + encodeURIComponent(q));
    console.log(&#96;q=&#36;{JSON.stringify(q)} -&gt; &#36;{await res.text()}&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
}</code></pre>
<pre><code class="language-bash">node attack.mjs app</code></pre>
<div class="out">--- app ---
q="Lab" -&gt; ["Lab IoT","Lab AI"]
q="x%' OR 1=1 --" -&gt; ["Lab IoT","Lab AI","Phong may chu (noi bo)"]</div>
<p>Chuỗi <code>x%' OR 1=1 --</code> đóng dấu nháy sớm và biến điều kiện thành "luôn đúng", nên phòng nội bộ lộ ra. Đó là SQL injection (tiêm lệnh SQL). Giờ ta xem máy tìm nó bằng cách nào.</p>

<h3>Tự dựng một cơ sở dữ liệu mã tí hon</h3>
<p>Máy soạn bài không có CodeQL, nên ta viết một bản <strong>mô phỏng</strong> nhỏ để thấy ý tưởng. Nó dùng <strong>AST</strong> (cây cú pháp: bản vẽ cấu trúc của mã) rồi ghi ra năm bảng: <code>func</code> (hàm và tham số), <code>call</code> (lời gọi), <code>flow</code> (giá trị chảy từ nút nào sang nút nào), <code>source</code> và <code>sink</code>. Lưu thành <code>extract.mjs</code>:</p>
<pre><code class="language-javascript">// BỘ TRÍCH TÍ HON (MÔ PHỎNG CodeQL): đọc mã .mjs, ghi ra các BẢNG vào một tệp JSON.
// Dùng: node --expose-internals extract.mjs &lt;thư-mục-mã&gt; &lt;tệp-db.json&gt;
// Chỉ hiểu: export function, const x = ..., return, lời gọi hàm. Không đọc vòng lặp, class, callback.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// acorn là bộ phân tích cú pháp Node mang sẵn bên trong (API nội bộ, chỉ dùng để học)
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');

const [dir, out] = process.argv.slice(2);
const db = { func: [], call: [], flow: [], source: [], sink: [] };
const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.mjs')).sort();
const trees = files.map((file) =&gt; [file, acorn.parse(fs.readFileSync(path.join(dir, file), 'utf8'),
  { ecmaVersion: 'latest', sourceType: 'module', locations: true })]);

// Lượt 1: bảng func (tên hàm -&gt; tham số)
for (const [file, tree] of trees)
  for (const s of tree.body) {
    const f = s.declaration;
    if (f?.type === 'FunctionDeclaration')
      db.func.push({ name: f.id.name, file, line: f.loc.start.line, params: f.params.map((p) =&gt; p.name), body: f.body });
  }

const name = (n) =&gt; n.type === 'Identifier' ? n.name
  : n.type === 'MemberExpression' ? &#96;&#36;{name(n.object)}.&#36;{n.property.name}&#96; : '?';

// Lượt 2: đi qua từng hàm, ghi call, flow, source, sink
for (const fn of db.func) {
  const at = (n) =&gt; &#96;&#36;{fn.file}:&#36;{n.loc.start.line}&#96;;
  const v = (id) =&gt; &#96;&#36;{fn.name}.&#36;{id}&#96;; // nút "biến id trong hàm fn"
  const edge = (from, to, n) =&gt; from.forEach((f) =&gt; db.flow.push({ from: f, to, at: at(n) }));

  // trả về danh sách nút mà giá trị của biểu thức lấy từ đó
  function value(n) {
    if (!n) return [];
    if (n.type === 'Identifier') return [v(n.name)];
    if (n.type === 'BinaryExpression') return [...value(n.left), ...value(n.right)];
    if (n.type !== 'CallExpression') return [];
    const callee = name(n.callee);
    const args = n.arguments.map(value);
    const id = &#96;&#36;{at(n)}:&#36;{n.loc.start.column}&#96;;
    db.call.push({ id, fn: fn.name, callee, at: at(n) });
    const result = &#96;call@&#36;{id}&#96;;
    if (callee === 'url.searchParams.get') db.source.push({ node: result, at: at(n) });
    if (/&#92;.(prepare|exec)$/.test(callee)) {
      const a = n.arguments[0];
      const node = &#96;sqlarg@&#36;{id}&#96;;
      edge(args[0], node, n);
      db.sink.push({ node, at: at(n), constantText: a.type === 'Literal' });
    }
    const target = db.func.find((f) =&gt; f.name === callee);
    if (target) { // gọi hàm của mình: đối số -&gt; tham số, giá trị trả về -&gt; lời gọi
      args.forEach((from, i) =&gt; edge(from, &#96;&#36;{callee}.&#36;{target.params[i]}&#96;, n));
      edge([&#96;&#36;{callee}.return&#96;], result, n);
    } else if (callee !== 'Number' &amp;&amp; n.callee.type === 'MemberExpression') {
      edge(value(n.callee.object), result, n); // term.trim(): bẩn vào, bẩn ra
    } // Number(x) không nối cạnh: đây là chốt làm sạch (barrier)
    return [result];
  }

  function walk(s) {
    if (s.type === 'BlockStatement') s.body.forEach(walk);
    else if (s.type === 'IfStatement') { value(s.test); walk(s.consequent); if (s.alternate) walk(s.alternate); }
    else if (s.type === 'VariableDeclaration') s.declarations.forEach((d) =&gt; edge(value(d.init), v(d.id.name), d));
    else if (s.type === 'ReturnStatement') edge(value(s.argument), &#96;&#36;{fn.name}.return&#96;, s);
    else if (s.type === 'ExpressionStatement') value(s.expression);
  }
  walk(fn.body);
}

db.func.forEach((f) =&gt; delete f.body);
fs.writeFileSync(out, JSON.stringify(db, null, 1));
console.log('MÔ PHỎNG (không phải CodeQL thật) — tạo "cơ sở dữ liệu mã"');
console.log(&#96;tệp đã đọc: &#36;{files.join(', ')}&#96;);
for (const [table, rows] of Object.entries(db)) console.log(&#96;bảng &#36;{table.padEnd(6)} &#36;{String(rows.length).padStart(2)} dòng&#96;);</code></pre>
<p>Cờ <code>--expose-internals</code> cho phép dùng bộ phân tích cú pháp Node mang sẵn. Đây là API nội bộ, có thể đổi giữa các bản Node; chỉ dùng để học, đừng dùng trong sản phẩm. Bài chạy trên Node 26.8.1.</p>
<pre><code class="language-bash">node --expose-internals extract.mjs app db.json</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — tạo "cơ sở dữ liệu mã"
tệp đã đọc: repo.mjs, routes.mjs, server.mjs, service.mjs
bảng func    7 dòng
bảng call   16 dòng
bảng flow   39 dòng
bảng source  2 dòng
bảng sink    3 dòng</div>
<p><code>server.mjs</code> có trong danh sách tệp đã đọc nhưng không thêm dòng nào vào bảng, vì bộ trích tí hon chỉ đi vào các <code>export function</code>. Nó cũng coi <code>url.searchParams.get</code> là source cho đơn giản; CodeQL thật thì bắt đầu sớm hơn, từ <code>req.url</code> trong <code>server.mjs</code>.</p>
<p>Mở <code>db.json</code>: không còn dấu ngoặc, không còn xuống dòng, chỉ còn các <em>dữ kiện</em>. Ví dụ "đối số thứ hai của lời gọi này chảy vào tham số <code>term</code> của <code>searchRooms</code>". Cơ sở dữ liệu thật của CodeQL giàu hơn rất nhiều:</p>
<table><thead><tr><th>Điểm</th><th>Mô phỏng trong bài</th><th>CodeQL thật</th></tr></thead><tbody>
<tr><td>Ngôn ngữ</td><td>Vài cú pháp JavaScript</td><td>Nhiều ngôn ngữ, mỗi cơ sở dữ liệu một ngôn ngữ</td></tr>
<tr><td>Luồng điều khiển</td><td>Không hiểu thứ tự, nhánh, vòng lặp</td><td>Có đồ thị luồng điều khiển và luồng dữ liệu</td></tr>
<tr><td>Thư viện</td><td>Chỉ biết đúng một source và hai tên sink</td><td>Có mô hình (model) cho nhiều framework</td></tr>
<tr><td>Câu hỏi</td><td>Viết bằng JavaScript</td><td>Viết bằng QL</td></tr>
</tbody></table>

<h3>Hỏi cơ sở dữ liệu: câu hỏi hình dáng và câu hỏi luồng dữ liệu</h3>
<p>Truy vấn <strong>không đọc mã nữa</strong>, nó chỉ đọc các bảng. Hai tệp:</p>
<p><code>paths.mjs</code></p>
<pre><code class="language-javascript">// Tìm đường source -&gt; sink theo bảng flow (duyệt theo chiều rộng).
export function findPaths(db) {
  const paths = [];
  for (const src of db.source) {
    const queue = [[{ node: src.node, at: src.at }]];
    const seen = new Set([src.node]);
    while (queue.length) {
      const p = queue.shift();
      const last = p.at(-1).node;
      if (db.sink.some((s) =&gt; s.node === last)) paths.push(p);
      for (const e of db.flow.filter((e) =&gt; e.from === last &amp;&amp; !seen.has(e.to))) {
        seen.add(e.to);
        queue.push([...p, { node: e.to, at: e.at }]);
      }
    }
  }
  return paths;
}</code></pre>
<p><code>query.mjs</code></p>
<pre><code class="language-javascript">// Hai "truy vấn" trên các bảng (MÔ PHỎNG). Truy vấn KHÔNG đọc mã, chỉ đọc db.json.
// Dùng: node query.mjs &lt;db.json&gt;
import fs from 'node:fs';
import { findPaths } from './paths.mjs';

const db = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
console.log('MÔ PHỎNG (không phải CodeQL thật) — truy vấn ' + process.argv[2]);

console.log('Q1 (cấu trúc): lời gọi prepare/exec mà chữ SQL không phải chuỗi cố định');
const q1 = db.sink.filter((s) =&gt; !s.constantText);
for (const s of q1) console.log(&#96;  &#36;{s.at}&#96;);
console.log(&#96;  =&gt; &#36;{q1.length} dòng&#96;);

console.log('Q2 (luồng dữ liệu): từ url.searchParams.get tới chữ SQL');
const paths = findPaths(db);
for (const p of paths) {
  console.log(&#96;  source &#36;{p[0].at}&#96;);
  for (const step of p.slice(1)) console.log(&#96;    -&gt; &#36;{step.at.padEnd(15)} &#36;{step.node.startsWith('call@') ? '(kết quả lời gọi)' : step.node.startsWith('sqlarg@') ? '(chữ SQL: SINK)' : step.node}&#96;);
}
console.log(&#96;  =&gt; &#36;{paths.length} đường&#96;);</code></pre>
<pre><code class="language-bash">node query.mjs db.json</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — truy vấn db.json
Q1 (cấu trúc): lời gọi prepare/exec mà chữ SQL không phải chuỗi cố định
  repo.mjs:6
  repo.mjs:10
  repo.mjs:14
  =&gt; 3 dòng
Q2 (luồng dữ liệu): từ url.searchParams.get tới chữ SQL
  source routes.mjs:6
    -&gt; routes.mjs:6    handle.keyword
    -&gt; routes.mjs:7    searchRooms.term
    -&gt; service.mjs:5   (kết quả lời gọi)
    -&gt; service.mjs:5   searchRooms.pattern
    -&gt; service.mjs:6   queryByName.pattern
    -&gt; repo.mjs:5      queryByName.sql
    -&gt; repo.mjs:6      (chữ SQL: SINK)
  =&gt; 1 đường</div>
<p>Q1 hỏi theo <em>hình dáng</em>: "chỗ nào chữ SQL không phải chuỗi cố định?". Nó ra ba dòng, trong đó hai dòng không khai thác được (một dòng đã qua <code>Number()</code>, một dòng ghép với hằng số <code>TABLE</code>). Q2 hỏi theo <em>luồng dữ liệu</em>: "có đường nào từ request tới chữ SQL?". Nó ra đúng một đường, kèm từng chặng qua ba tệp.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">source: routes.mjs dòng 6</div><div class="lz-nsub">url.searchParams.get('q') — người ngoài đặt gì cũng được</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">routes → service</div><div class="lz-nsub">keyword thành tham số term</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">service: term.trim() rồi nối '%'</div><div class="lz-nsub">cắt khoảng trắng KHÔNG làm sạch SQL, bẩn vẫn bẩn</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">sink: repo.mjs dòng 6</div><div class="lz-nsub">chữ SQL đưa vào db.prepare()</div></div></div>
</div>
<p>Đây là lý do cần cơ sở dữ liệu: đường đi dài qua nhiều tệp, phải nối được "đối số ở tệp này" với "tham số ở tệp kia". Tài liệu CodeQL gọi việc theo dấu xuyên hàm là <em>global data flow</em> (luồng dữ liệu toàn cục), và nói nó tốn thời gian và bộ nhớ hơn phân tích trong một hàm.</p>

<h3>Cơ sở dữ liệu là ảnh chụp, không phải mã đang sống</h3>
<p>Sửa mã không làm cơ sở dữ liệu đổi theo. Thử: chép <code>app/</code> thành <code>work/</code>, tạo cơ sở dữ liệu, rồi vá <code>work/repo.mjs</code> bằng bản dùng tham số <code>?</code> dưới đây (lưu nó ở <code>app-fixed/repo.mjs</code>, chép kèm ba tệp còn lại):</p>
<pre><code class="language-javascript">// Tầng dữ liệu, bản đã vá: dữ liệu đi bằng tham số "?", không vào chữ SQL.
export function queryByName(db, pattern) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND name LIKE ?').all(pattern);
}

export function queryById(db, id) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND id = ?').all(id);
}

export function queryCount(db) {
  return db.prepare('SELECT COUNT(*) AS n FROM rooms').all();
}</code></pre>
<pre><code class="language-bash">cp -R app work
node --expose-internals extract.mjs work work.json
cp app-fixed/repo.mjs work/repo.mjs
node query.mjs work.json                              # vẫn là ảnh chụp cũ
node --expose-internals extract.mjs work work.json    # trích lại
node query.mjs work.json</code></pre>
<p>Chỉ giữ dòng cuối của mỗi lần hỏi:</p>
<div class="out"># đã vá work/repo.mjs, CHƯA trích lại
  =&gt; 1 đường
# trích lại rồi hỏi lại
  =&gt; 0 đường</div>
<p>Còn bản vá thật sự chặn được tấn công:</p>
<pre><code class="language-bash">node attack.mjs app-fixed</code></pre>
<div class="out">--- app-fixed ---
q="Lab" -&gt; ["Lab IoT","Lab AI"]
q="x%' OR 1=1 --" -&gt; []</div>
<p>Trong CI (tích hợp liên tục) điều này tự đúng vì mỗi lần chạy tạo cơ sở dữ liệu mới. Nó chỉ cắn bạn khi quét ở máy mình và quên tạo lại. Ngược lại, vì cơ sở dữ liệu được giữ riêng, bạn có thể hỏi thêm câu mới trên cùng ảnh chụp mà không trích lại.</p>

<h3>Thiếu mô hình thư viện thì máy im lặng</h3>
<p>Bọc tham số bằng <code>String()</code> trong <code>routes.mjs</code> (<code>const keyword = String(url.searchParams.get('q'));</code>). <code>String()</code> không làm sạch gì cả, nhưng bộ mô phỏng không biết dữ liệu đi <em>xuyên qua</em> nó. Chạy trên một bản sao <code>th/</code> đã sửa như vậy:</p>
<div class="out">Q2 (luồng dữ liệu): từ url.searchParams.get tới chữ SQL
  =&gt; 0 đường
--- th ---
q="Lab" -&gt; ["Lab IoT","Lab AI"]
q="x%' OR 1=1 --" -&gt; ["Lab IoT","Lab AI","Phong may chu (noi bo)"]</div>
<p>Q2 báo 0 đường, trong khi tấn công vẫn lộ phòng nội bộ. Đó là <strong>bỏ sót</strong> (false negative). Máy quét chỉ biết hàm nào truyền dữ liệu, hàm nào là sink, khi có người <em>mô tả</em> cho nó. CodeQL thật hiểu <code>String()</code> tốt hơn bản đồ chơi này, nhưng cùng một chuyện xảy ra với thư viện nó chưa có mô hình.</p>
<div class="callout warn"><p><strong>Chuyện này đụng ngay LabFlow.</strong> Đọc ngày 08/12/2026, tệp mô hình SQL của CodeQL cho JavaScript (<code>frameworks/SQL.qll</code>) liệt kê <code>mysql</code>, <code>pg</code>, <code>sqlite3</code>, <code>sqlite</code>, <code>better-sqlite3</code>, <code>mssql</code>; không thấy <code>node:sqlite</code> hay Prisma trong tệp đó. Có thể chúng được mô tả ở chỗ khác — bài chưa kiểm. Cách chắc chắn: <strong>cấy một lỗi cố ý</strong> (canary, "chim hoàng yến") trên nhánh thử, xem máy có kêu không.</p></div>
<p>↪ Cũng vì thế bài <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a> viết luật riêng cho <code>$queryRawUnsafe</code>. Với CodeQL, bạn thêm hiểu biết bằng truy vấn QL.</p>

<h3>Truy vấn QL: đọc được trước, viết được sau</h3>
<p>QL là ngôn ngữ hỏi: bạn mô tả <em>cái cần tìm</em>, không viết vòng lặp. Khung quen thuộc giống SQL: <code>from</code> (khai biến), <code>where</code> (điều kiện), <code>select</code> (in gì). Truy vấn theo luồng dữ liệu thêm một "cấu hình": cái gì là source, cái gì là sink, cái gì là barrier.</p>
<p>Tệp dưới đây <strong>mở rộng</strong> truy vấn SQL injection sẵn có của thư viện: thêm một loại sink là "đối số đầu của <code>prepare()</code> hoặc <code>exec()</code>, <em>gọi trên đối tượng tạo bằng <code>new DatabaseSync(...)</code> của <code>node:sqlite</code></em>". Lưu ở <code>codeql-queries/NodeSqliteInjection.ql</code>:</p>
<pre><code class="language-text">/**
 * @name LabFlow: SQL built from user input (node:sqlite)
 * @description Request data reaches the SQL text of a node:sqlite prepare() or exec().
 * @kind path-problem
 * @problem.severity error
 * @security-severity 8.8
 * @precision high
 * @id labflow/node-sqlite-injection
 * @tags security
 *       external/cwe/cwe-089
 */

import javascript
import semmle.javascript.security.dataflow.SqlInjectionQuery
import SqlInjectionFlow::PathGraph

/** Đối số đầu của prepare() / exec(), CHỈ trên đối tượng new DatabaseSync(...) của node:sqlite */
class NodeSqliteTextSink extends Sink {
  NodeSqliteTextSink() {
    this =
      API::moduleImport("node:sqlite")
          .getMember("DatabaseSync")
          .getInstance()
          .getMember(["prepare", "exec"])
          .getParameter(0)
          .asSink()
  }
}

from SqlInjectionFlow::PathNode source, SqlInjectionFlow::PathNode sink
where SqlInjectionFlow::flowPath(source, sink)
select sink.getNode(), source, sink, "SQL text depends on a $@.", source.getNode(), "user-provided value"</code></pre>
<p><strong>Vì sao không chỉ so tên phương thức?</strong> Rất nhiều thứ không dính tới CSDL cũng có <code>.exec()</code>, ví dụ biểu thức chính quy: <code>/[0-9]+/.exec(input)</code>. Nếu sink là "mọi <code>.exec()</code>", dòng vô hại đó sẽ bị báo "SQL injection", và truy vấn này lại chạy trên mọi PR. Vì thế phần sink đi theo chuỗi gốc gác của đối tượng, đọc từ trên xuống:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">moduleImport("node:sqlite")</span><span class="lz-d">Bắt đầu từ chỗ mã import mô-đun node:sqlite.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">getMember("DatabaseSync")</span><span class="lz-d">Lấy đúng lớp DatabaseSync của mô-đun đó.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">getInstance()</span><span class="lz-d">Các đối tượng new từ lớp ấy, kể cả khi được truyền qua tham số (biến db đi từ server.mjs tới repo.mjs).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">getMember(["prepare", "exec"])</span><span class="lz-d">Chỉ hai phương thức này của đối tượng đó.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">getParameter(0).asSink()</span><span class="lz-d">Đối số đầu tiên, tức chữ SQL, là sink.</span></div>
</div>
<table><thead><tr><th>Đoạn mã (nhận dữ liệu người dùng)</th><th>Sink mới có khớp?</th></tr></thead><tbody>
<tr><td><code>db.prepare(sql)</code>, với <code>db = new DatabaseSync(...)</code></td><td>Khớp</td></tr>
<tr><td><code>/[0-9]+/.exec(input)</code></td><td>Không: không phải đối tượng DatabaseSync</td></tr>
<tr><td><code>db.prepare('... id = ?').all(input)</code></td><td>Không báo: <code>input</code> không nằm trong chữ SQL</td></tr>
<tr><td><code>other.exec(sql)</code>, <code>other</code> đến từ thư viện hay mã nằm ngoài cơ sở dữ liệu</td><td>Không: đây là cái giá của việc thu hẹp, có thể bỏ sót</td></tr>
</tbody></table>
<p>Bảng trên là ý định suy từ định nghĩa truy vấn, chưa được CodeQL chạy xác nhận. Trước khi dùng nó làm cổng, hãy cấy cả hai mẫu (một lỗi SQL thật và một <code>RegExp.exec</code>) trên nhánh thử.</p>
<p>Kèm tệp khai báo <strong>query pack</strong> (gói truy vấn) <code>codeql-queries/qlpack.yml</code>. Dấu <code>"*"</code> nghĩa là nhận mọi phiên bản; chạy <code>codeql pack install codeql-queries</code> rồi commit tệp <code>codeql-pack.lock.yml</code> sinh ra để ghim phiên bản.</p>
<pre><code class="language-yaml">name: labflow/queries
version: 0.0.1
dependencies:
  codeql/javascript-all: "*"</code></pre>
<table><thead><tr><th>Dòng</th><th>Ý nghĩa</th></tr></thead><tbody>
<tr><td><code>@kind path-problem</code></td><td>Cảnh báo kèm đường đi từ source tới sink</td></tr>
<tr><td><code>@problem.severity error</code></td><td>Mức của vấn đề: error, warning, recommendation</td></tr>
<tr><td><code>@security-severity 8.8</code></td><td>Điểm nghiêm trọng bảo mật (số kiểu CVSS), quyết định nhãn critical/high/medium/low</td></tr>
<tr><td><code>@precision high</code></td><td>Tác giả tự đánh giá độ chính xác (ít báo giả tới đâu)</td></tr>
<tr><td><code>class NodeSqliteTextSink extends Sink</code></td><td>Khai thêm một loại sink; thư viện tự gom vào phân tích</td></tr>
<tr><td><code>SqlInjectionFlow::flowPath(source, sink)</code></td><td>Hỏi: có đường đi từ source tới sink không?</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có CodeQL) — trên máy bạn, cần thấy:</strong> truy vấn biên dịch không lỗi (<code>codeql query compile codeql-queries</code>), và khi phân tích app mẫu (lệnh ở mục "Chạy CodeQL trên máy của bạn") nó chỉ ra đường từ <code>req.url</code> trong <code>server.mjs</code>, qua <code>routes.mjs</code> và <code>service.mjs</code>, tới <code>repo.mjs</code>. CodeQL có mô hình cho <code>node:http</code> nên <code>req.url</code> là nguồn dữ liệu từ xa; nhưng <strong>cả đường đi này chưa được chạy bằng CodeQL thật</strong>. Nếu không thấy gì, kiểm lần lượt: <code>server.mjs</code> có nằm trong <code>--source-root</code> không, và đường bị đứt ở source, ở giữa hay ở sink.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "0 cảnh báo" nghĩa là mã an toàn.</strong> Không. Nó chỉ nghĩa là: với những tệp đã được trích, những truy vấn đã chọn và những thư viện đã được mô hình, không tìm thấy gì. Muốn tin số 0, hãy kiểm cả ba: tệp nào vào cơ sở dữ liệu, bộ truy vấn nào chạy, và một lỗi cấy thử có bị bắt không.</p></div>

<h3>Bộ truy vấn: default, security-extended, security-and-quality</h3>
<p><strong>Query suite</strong> (bộ truy vấn) là danh sách chọn truy vấn theo siêu dữ liệu. Theo tài liệu GitHub:</p>
<table><thead><tr><th>Bộ</th><th>Gồm gì</th><th>Khi nào dùng</th></tr></thead><tbody>
<tr><td><code>default</code></td><td>Truy vấn độ chính xác cao, ít báo giả</td><td>Bắt đầu; cổng chặn PR</td></tr>
<tr><td><code>security-extended</code></td><td>Toàn bộ <code>default</code> cộng thêm truy vấn có độ chính xác và mức độ thấp hơn một chút</td><td>Khi đội đã xử lý hết cảnh báo cũ, muốn bắt thêm</td></tr>
<tr><td><code>security-and-quality</code></td><td>Toàn bộ <code>security-extended</code> cộng truy vấn về dễ bảo trì và độ tin cậy; chỉ có ở advanced setup</td><td>Muốn gộp cả chất lượng mã</td></tr>
</tbody></table>
<p>Luật chọn nằm trong kho mã công khai <code>github/codeql</code>. Ta chép phần <code>include</code> (rút gọn) và áp lên sáu truy vấn giả để thấy ranh giới. Ba tệp trong <code>suites/</code>:</p>
<p><code>suites/default.yml</code></p>
<pre><code class="language-yaml"># Chép phần include từ github/codeql misc/suite-helpers/code-scanning-selectors.yml (đọc 08/12/2026)
# Rút gọn: chỉ giữ luật cho truy vấn cảnh báo, bỏ diagnostic/metric/exclude
- include:
    kind: [problem, path-problem, alert, path-alert]
    precision: [high, very-high]
    problem.severity: [error, warning]
    tags contain: [security]</code></pre>
<p><code>suites/security-extended.yml</code></p>
<pre><code class="language-yaml"># Chép phần include từ misc/suite-helpers/security-extended-selectors.yml (đọc 08/12/2026), rút gọn như trên
- include:
    kind: [problem, path-problem]
    precision: [high, very-high]
    tags contain: [security]
- include:
    kind: [problem, path-problem]
    precision: [medium]
    problem.severity: [error, warning]
    tags contain: [security]</code></pre>
<p><code>suites/queries.yml</code></p>
<pre><code class="language-yaml"># Truy vấn GIẢ, chỉ có phần siêu dữ liệu, để xem bộ nào chọn cái gì
- { id: demo/sql-injection,  kind: path-problem, precision: high,      problem.severity: error,          tags: [security] }
- { id: demo/log-injection,  kind: path-problem, precision: medium,    problem.severity: error,          tags: [security] }
- { id: demo/weak-random,    kind: problem,      precision: medium,    problem.severity: warning,        tags: [security] }
- { id: demo/header-hint,    kind: problem,      precision: high,      problem.severity: recommendation, tags: [security] }
- { id: demo/maybe-leak,     kind: problem,      precision: low,       problem.severity: warning,        tags: [security] }
- { id: demo/unused-variable, kind: problem,     precision: very-high, problem.severity: recommendation, tags: [maintainability] }</code></pre>
<p><code>suite.mjs</code> (cần gói <code>js-yaml</code>: <code>npm install js-yaml@4</code>):</p>
<pre><code class="language-javascript">// MÔ PHỎNG cách một query suite chọn truy vấn theo siêu dữ liệu.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(here, 'suites', f), 'utf8'));
const queries = read('queries.yml');
const match = (q, rule) =&gt; Object.entries(rule).every(([key, allowed]) =&gt;
  key === 'tags contain' ? allowed.some((t) =&gt; q.tags.includes(t)) : allowed.includes(q[key]));

console.log('MÔ PHỎNG (không phải CodeQL thật) — luật include theo github/codeql misc/suite-helpers');
console.log('truy vấn               precision  severity        default  extended');
const suites = ['default.yml', 'security-extended.yml'].map(read);
for (const q of queries) {
  const marks = suites.map((rules) =&gt; (rules.some((r) =&gt; match(q, r.include)) ? 'CÓ' : '-'));
  console.log(&#96;&#36;{q.id.padEnd(22)} &#36;{q.precision.padEnd(10)} &#36;{q['problem.severity'].padEnd(15)} &#36;{marks[0].padEnd(8)} &#36;{marks[1]}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — luật include theo github/codeql misc/suite-helpers
truy vấn               precision  severity        default  extended
demo/sql-injection     high       error           CÓ       CÓ
demo/log-injection     medium     error           -        CÓ
demo/weak-random       medium     warning         -        CÓ
demo/header-hint       high       recommendation  -        CÓ
demo/maybe-leak        low        warning         -        -
demo/unused-variable   very-high  recommendation  -        -</div>
<p>Đọc bảng: <code>default</code> đòi precision <code>high</code> trở lên <strong>và</strong> mức error/warning. <code>security-extended</code> nới hai chỗ: nhận precision <code>medium</code> (nếu error/warning), và nhận cả mức <code>recommendation</code> nếu precision cao. Truy vấn precision <code>low</code> không vào bộ nào trong hai bộ này.</p>
<p>Nới bộ nghĩa là thêm cảnh báo, trong đó có báo giả nhiều hơn. Liên tưởng: chuông báo cháy nhạy hơn bắt được khói sớm hơn, nhưng cũng kêu vì khói bánh mì. Cách an toàn: cổng PR dùng bộ mặc định trước; bật <code>security-extended</code> trên lịch chạy hằng tuần, phân loại xong mới đưa vào cổng (<a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> nói về niềm tin của lập trình viên).</p>

<h3>Chạy CodeQL trên máy của bạn</h3>
<p>Tải <strong>CodeQL bundle</strong> (gói gồm công cụ dòng lệnh và truy vấn) từ trang phát hành của <code>github/codeql-action</code>, giải nén, thêm vào <code>PATH</code>. Về giấy phép: CodeQL CLI miễn phí cho kho <strong>công khai</strong>; với mã riêng tư của tổ chức cần giấy phép <strong>GitHub Code Security</strong>. Đọc điều khoản trước khi quét mã công ty hoặc mã khách hàng.</p>
<pre><code class="language-bash">codeql resolve packs
codeql database create labflow-db --language=javascript-typescript --source-root=app
codeql database analyze labflow-db codeql/javascript-queries:codeql-suites/javascript-security-extended.qls --format=sarif-latest --sarif-category=javascript --output=labflow.sarif
codeql pack install codeql-queries
codeql database analyze labflow-db codeql-queries --format=sarif-latest --sarif-category=labflow --output=custom.sarif</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có CodeQL) — trên máy bạn, cần thấy:</strong> thư mục <code>labflow-db/</code> được tạo, hai tệp <code>.sarif</code> xuất hiện, và <code>custom.sarif</code> có cảnh báo trỏ vào <code>repo.mjs</code>. Sau đó chép <code>app-fixed/repo.mjs</code> đè lên <code>app/repo.mjs</code>, chạy lại lệnh <code>database create</code> có thêm <code>--overwrite</code> rồi lệnh phân tích cuối. Đạt khi <code>jq .version</code> in <code>"2.1.0"</code> và cảnh báo đó không còn trong <code>custom.sarif</code> mới. Số cảnh báo tuỳ phiên bản truy vấn — đừng mong khớp với bản mô phỏng.</p></div>

<h3>Đưa lên GitHub Actions</h3>
<p>GitHub có hai cách bật. <strong>Default setup</strong> (cấu hình mặc định): bấm nút trong Settings, ít phải chăm, chạy khi push vào nhánh mặc định/được bảo vệ, khi có PR (trừ PR từ fork) và theo lịch tuần. <strong>Advanced setup</strong> (cấu hình nâng cao): bạn viết workflow, cần khi muốn tự build, dùng matrix hay đổi lịch. Code scanning dùng được sẵn cho kho công khai; kho riêng tư cần GitHub Code Security.</p>
<p><code>.github/workflows/codeql.yml</code></p>
<pre><code class="language-yaml">name: codeql
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '23 19 * * 1' # thứ Hai 19:23 UTC
permissions:
  contents: read
jobs:
  analyze:
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    permissions:
      contents: read
      security-events: write # tải SARIF lên code scanning
      actions: read # chỉ cần với repo riêng tư
      packages: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: github/codeql-action/init@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          languages: javascript-typescript
          build-mode: none
          config-file: ./.github/codeql/codeql-config.yml
      - uses: github/codeql-action/analyze@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          category: /language:javascript-typescript</code></pre>
<p><code>.github/codeql/codeql-config.yml</code></p>
<pre><code class="language-yaml">name: labflow
queries:
  - uses: security-extended
  - uses: ./codeql-queries
paths-ignore:
  - '**/node_modules'
  - '**/*.test.js'</code></pre>
<p>Ba điểm cần hiểu. Một: <code>security-events: write</code> chỉ cấp cho job quét, không cấp cho cả workflow. Hai: hai action ghim theo <strong>SHA commit</strong> đầy đủ, không ghim theo thẻ <code>v4</code> — vụ <code>tj-actions/changed-files</code> (CVE-2025-30066, 03/2025) cho thấy một action phổ biến có thể bị chèn mã làm lộ bí mật trong log (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a> sẽ học kỹ). Ba: <code>paths-ignore</code> trong tệp cấu hình chỉ bớt mã được phân tích với ngôn ngữ thông dịch hoặc chế độ không build; nó khác <code>on.push.paths</code> của workflow.</p>
<p>Kiểm cú pháp ba tệp YAML và workflow bằng js-yaml và actionlint (tệp <code>codeql-java.yml</code> ở phần Java):</p>
<div class="out">codeql.yml: name, on, permissions, jobs
codeql-java.yml: name, on, permissions, jobs
codeql-config.yml: name, queries, paths-ignore
qlpack.yml: name, version, dependencies
actionlint: không có lỗi</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy được GitHub Actions) — trên máy bạn, cần thấy:</strong> job <code>analyze</code> xanh, và tab Security → Code scanning liệt kê công cụ CodeQL. Đạt khi trang trạng thái công cụ cho biết đã quét tệp JavaScript/TypeScript của bạn. actionlint sạch chỉ chứng minh cú pháp, không chứng minh workflow chạy được.</p></div>
<p><strong>Nếu PR đến từ fork thì sao?</strong> Vẫn quét được, bạn không cần "chữa" gì. Với workflow advanced dùng sự kiện <code>pull_request</code> như trên, PR từ fork vẫn được phân tích và kết quả hiện trên PR. <code>GITHUB_TOKEN</code> lúc này đúng là chỉ đọc, nhưng code scanning có ngoại lệ: tài liệu GitHub ghi rằng việc tải kết quả luôn được phép khi lượt chạy do <code>pull_request</code> kích hoạt.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">PR từ fork</span><span class="lz-d">Sự kiện pull_request chạy workflow ở kho gốc.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Token chỉ đọc</span><span class="lz-d">Mã của người lạ không có quyền ghi vào kho, không nhận được secret khác.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Quét và tải SARIF</span><span class="lz-d">Code scanning vẫn nhận kết quả (ngoại lệ dành riêng cho nó).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kết quả trên PR</span><span class="lz-d">Người duyệt thấy check và cảnh báo như với PR thường.</span></div>
</div>
<p>Hai điều có thể làm lượt chạy chưa bắt đầu: người đóng góp lần đầu có thể phải được người duy trì bấm duyệt, và fork <em>riêng tư</em> cần bật tuỳ chọn cho phép chạy workflow từ PR của fork. Còn default setup thì không quét PR từ fork. Đừng đổi sang <code>pull_request_target</code> rồi checkout mã của PR: đó là đưa quyền ghi cho mã người lạ (đã học ở GitHub Actions 14.2).</p>

<h3>SARIF: tờ phiếu kết quả mà máy nào cũng viết được</h3>
<p><strong>SARIF</strong> (Static Analysis Results Interchange Format, định dạng trao đổi kết quả phân tích tĩnh) giống tờ phiếu khám bệnh theo mẫu chung: bác sĩ nào ghi cũng đọc được. Code scanning chỉ nhận SARIF phiên bản <strong>2.1.0</strong>. Hãy tự viết một tệp từ kết quả mô phỏng. <code>sarif.mjs</code>:</p>
<pre><code class="language-javascript">// Ghi kết quả của Q2 ra tệp SARIF 2.1.0 (MÔ PHỎNG phần "analyze" của CodeQL).
// Dùng: node sarif.mjs &lt;db.json&gt; &lt;thư-mục-mã&gt; &lt;ra.sarif&gt;
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { findPaths } from './paths.mjs';

const [dbFile, dir, out] = process.argv.slice(2);
const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
const loc = (at) =&gt; {
  const [file, line] = at.split(':');
  return { physicalLocation: { artifactLocation: { uri: &#96;src/&#36;{file}&#96; }, region: { startLine: Number(line) } } };
};
// Vân tay TỰ CHẾ: băm tên tệp + chữ của dòng (không phải thuật toán của GitHub)
const fingerprint = (at) =&gt; {
  const [file, line] = at.split(':');
  const text = fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n')[line - 1].trim();
  return createHash('sha256').update(&#96;&#36;{file}|&#36;{text}&#96;).digest('hex').slice(0, 16);
};

const results = findPaths(db).map((p) =&gt; ({
  ruleId: 'labflow/sql-injection',
  level: 'error',
  message: { text: &#96;Chữ SQL chứa dữ liệu từ &#36;{p[0].at}&#96; },
  locations: [loc(p.at(-1).at)],
  codeFlows: [{ threadFlows: [{ locations: p.map((s) =&gt; ({ location: loc(s.at) })) }] }],
  partialFingerprints: { primaryLocationLineHash: fingerprint(p.at(-1).at) },
}));

fs.writeFileSync(out, JSON.stringify({
  $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
  version: '2.1.0',
  runs: [{
    tool: { driver: { name: 'mini-codeql-mo-phong', rules: [{
      id: 'labflow/sql-injection',
      shortDescription: { text: 'SQL ghép từ dữ liệu người dùng' },
      fullDescription: { text: 'Dữ liệu từ request đi vào chữ của câu SQL.' },
      help: { text: 'Dùng tham số ? thay vì nối chuỗi.' },
      defaultConfiguration: { level: 'error' },
      properties: { 'security-severity': '8.8', precision: 'high', tags: ['security'] },
    }] } },
    automationDetails: { id: 'labflow-javascript/' },
    results,
  }],
}, null, 1));
console.log(&#96;MÔ PHỎNG — đã ghi &#36;{out}: &#36;{results.length} kết quả&#96;);</code></pre>
<pre><code class="language-bash">node sarif.mjs db.json app base.sarif
jq -r '.version, (.runs[0].results[] | "&#92;(.ruleId) &#92;(.level) &#92;(.locations[0].physicalLocation.artifactLocation.uri):&#92;(.locations[0].physicalLocation.region.startLine)")' base.sarif
jq -c '.runs[0].tool.driver.rules[0].properties' base.sarif
jq -c '.runs[0].results[0].partialFingerprints' base.sarif
jq -r '.runs[0].results[0].codeFlows[0].threadFlows[0].locations | length | "số bước trong codeFlows: &#92;(.)"' base.sarif</code></pre>
<div class="out">MÔ PHỎNG — đã ghi base.sarif: 1 kết quả
# jq đọc tệp SARIF vừa sinh
2.1.0
labflow/sql-injection error src/repo.mjs:6
{"security-severity":"8.8","precision":"high","tags":["security"]}
{"primaryLocationLineHash":"dd41f4f8fdb340d5"}
số bước trong codeFlows: 8</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">runs[]</span><span class="lz-v">Một lượt phân tích; automationDetails.id đóng vai "category" để phân biệt các lượt</span></div>
<div class="lz-layer"><span class="lz-k">tool.driver.rules[]</span><span class="lz-v">Danh mục luật: id, mô tả, security-severity, precision</span></div>
<div class="lz-layer"><span class="lz-k">results[]</span><span class="lz-v">Mỗi cảnh báo: ruleId, level, message, locations</span></div>
<div class="lz-layer"><span class="lz-k">codeFlows</span><span class="lz-v">Đường đi source → sink để người đọc kiểm lại</span></div>
<div class="lz-layer"><span class="lz-k">partialFingerprints</span><span class="lz-v">"Vân tay" để nhận ra cùng một cảnh báo ở lượt sau; code scanning dùng primaryLocationLineHash</span></div>
</div>
<p><code>security-severity</code> được đổi thành nhãn theo tài liệu: trên 9.0 là <strong>critical</strong>, 7.0–8.9 là <strong>high</strong>, 4.0–6.9 là <strong>medium</strong>, 0.1–3.9 là <strong>low</strong>. Tải lên có giới hạn: tệp nén gzip tối đa 10 MB, tối đa 20 run mỗi tệp, 25.000 kết quả mỗi run (chỉ giữ 5.000 kết quả nặng nhất).</p>
<p>Công cụ khác CodeQL tải SARIF lên bằng action <code>github/codeql-action/upload-sarif</code> (đầu vào <code>sarif_file</code>, <code>category</code>), hoặc từ máy bạn:</p>
<pre><code class="language-bash">codeql github upload-results --repository=OWNER/NAME --ref=refs/heads/main --commit=FULL_COMMIT_SHA --sarif=labflow.sarif</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitHub) — trên máy bạn, cần thấy:</strong> chỉ thử với kho của chính bạn, token đặt trong biến môi trường <code>GITHUB_TOKEN</code>, không ghi vào tệp. Đạt khi cảnh báo xuất hiện ở tab Security. Tệp <code>base.sarif</code> tự chế của bài chưa được GitHub kiểm; trước khi tải, đối chiếu danh sách thuộc tính bắt buộc trong tài liệu SARIF.</p></div>

<h3>Tab Security và cổng PR: chặn cái mới, không chặn cái nợ cũ</h3>
<p>Trong tab Security, mỗi cảnh báo có đường đi, mô tả cách sửa và trạng thái. Trên PR có check <em>Code scanning results</em>. Theo tài liệu, mặc định check này <strong>đỏ</strong> khi có kết quả mức <code>error</code>, <code>critical</code> hoặc <code>high</code>; mức thấp hơn chỉ là cảnh báo, và ngưỡng chỉnh được trong cài đặt kho. Muốn nó thật sự chặn merge phải đặt làm check bắt buộc hoặc dùng ruleset (bộ quy tắc nhánh).</p>
<p>Làm sao biết cảnh báo nào "mới"? Số dòng không đáng tin. Thử một PR: chép <code>app/</code> thành <code>app-pr/</code>, thêm hai dòng chú thích ở đầu <code>repo.mjs</code>, rồi thêm một lỗi mới:</p>
<pre><code class="language-javascript">// repo.mjs
export function queryByFloor(db, floor) {
  return db.prepare('SELECT name FROM rooms WHERE secret = 0 AND id &gt; ' + floor).all();
}

// service.mjs
export function roomsByFloor(db, floor) {
  return queryByFloor(db, floor);
}

// routes.mjs
  if (url.pathname === '/floor') {
    return roomsByFloor(db, url.searchParams.get('n'));
  }</code></pre>
<p>(Nhớ thêm tên hàm mới vào hai dòng <code>import</code>.) <code>gate.mjs</code> so hai tệp SARIF theo hai cách:</p>
<pre><code class="language-javascript">// Cổng PR (MÔ PHỎNG check "Code scanning results"): chỉ chặn cảnh báo MỚI ở mức nặng.
// Dùng: node gate.mjs &lt;base.sarif&gt; &lt;pr.sarif&gt;
import fs from 'node:fs';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8')).runs[0];
const base = load(process.argv[2]);
const pr = load(process.argv[3]);

// Bảng quy đổi security-severity theo tài liệu "SARIF support for code scanning"
const band = (n) =&gt; n &gt; 9.0 ? 'critical' : n &gt;= 7.0 ? 'high' : n &gt;= 4.0 ? 'medium' : n &gt; 0 ? 'low' : 'none';
const line = (r) =&gt; r.locations[0].physicalLocation.region.startLine;
const file = (r) =&gt; r.locations[0].physicalLocation.artifactLocation.uri;
const known = {
  'theo số dòng': (r) =&gt; &#96;&#36;{r.ruleId}|&#36;{file(r)}|&#36;{line(r)}&#96;,
  'theo vân tay': (r) =&gt; &#96;&#36;{r.ruleId}|&#36;{r.partialFingerprints.primaryLocationLineHash}&#96;,
};

console.log('MÔ PHỎNG (không phải code scanning thật)');
let exit = 0;
for (const [label, key] of Object.entries(known)) {
  const old = new Set(base.results.map(key));
  const fresh = pr.results.filter((r) =&gt; !old.has(key(r)));
  console.log(&#96;So &#36;{label}: PR có &#36;{pr.results.length} cảnh báo, &#36;{fresh.length} bị coi là MỚI&#96;);
  for (const r of fresh) {
    const rule = pr.tool.driver.rules.find((x) =&gt; x.id === r.ruleId);
    const sev = band(Number(rule.properties['security-severity']));
    const block = r.level === 'error' || sev === 'critical' || sev === 'high';
    console.log(&#96;  &#36;{file(r)}:&#36;{line(r)} level=&#36;{r.level} security=&#36;{sev} -&gt; &#36;{block ? 'CHẶN' : 'chỉ báo'}&#96;);
    if (block &amp;&amp; label === 'theo vân tay') exit = 1;
  }
}
console.log(&#96;mã thoát của cổng: &#36;{exit}&#96;);
process.exit(exit);</code></pre>
<pre><code class="language-bash">node --expose-internals extract.mjs app-pr pr.json
node sarif.mjs pr.json app-pr pr.sarif
node gate.mjs base.sarif pr.sarif; echo "exit=$?"</code></pre>
<div class="out">MÔ PHỎNG — đã ghi pr.sarif: 2 kết quả
MÔ PHỎNG (không phải code scanning thật)
So theo số dòng: PR có 2 cảnh báo, 2 bị coi là MỚI
  src/repo.mjs:8 level=error security=high -&gt; CHẶN
  src/repo.mjs:20 level=error security=high -&gt; CHẶN
So theo vân tay: PR có 2 cảnh báo, 1 bị coi là MỚI
  src/repo.mjs:20 level=error security=high -&gt; CHẶN
mã thoát của cổng: 1
exit=1</div>
<p>So theo số dòng thì lỗi cũ bị tính thành mới chỉ vì hai dòng chú thích đẩy nó xuống. So theo vân tay nội dung thì chỉ còn đúng lỗi PR vừa thêm. Vân tay của bài là tự chế (băm tên tệp và chữ của dòng); thuật toán thật của GitHub khác. Hạn chế thấy ngay: sửa chữ của dòng đó thì vân tay đổi.</p>
<p><strong>Đóng cảnh báo (dismiss)</strong> phải chọn lý do, ví dụ <em>false positive</em> (báo giả), <em>won't fix</em> (chấp nhận không sửa), <em>used in tests</em> (chỉ dùng trong test). Ghi chú là tuỳ chọn, nhưng đội nên bắt buộc viết. Quy trình tắt cảnh báo cho khỏi mục ruỗng là việc của <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">bài 3.5</a>.</p>

<h3>Chi phí thời gian build với Java</h3>
<p>JavaScript được trích thẳng từ mã nguồn. Java là ngôn ngữ biên dịch, nên có ba <strong>build mode</strong> (chế độ dựng):</p>
<table><thead><tr><th>build-mode</th><th>CodeQL làm gì</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td><code>none</code></td><td>Trích mà không build</td><td>Không cần cấu hình build</td><td>Không hỏi được Gradle/Maven về thư viện; mã sinh lúc build bị thiếu; <strong>mã Kotlin không được phân tích</strong></td></tr>
<tr><td><code>autobuild</code></td><td>Tự đoán lệnh build (tìm Gradle trước, rồi Maven, rồi Ant)</td><td>Không phải viết lệnh</td><td>Đoán sai với dự án lạ</td></tr>
<tr><td><code>manual</code></td><td>Bạn tự viết bước build giữa <code>init</code> và <code>analyze</code></td><td>Tài liệu xếp độ chính xác "Best"</td><td>Bạn phải giữ lệnh build đúng; tốn thời gian build</td></tr>
</tbody></table>
<p>Tài liệu xếp độ chính xác <code>none</code> và <code>autobuild</code> là "Good". Default setup dùng <code>none</code> cho Java, và chuyển sang <code>autobuild</code> khi có Kotlin.</p>
<p>Với <code>autobuild</code>/<code>manual</code>, CodeQL <em>đứng xem</em> quá trình biên dịch. Tệp nào không được biên dịch thì không vào cơ sở dữ liệu. Mô phỏng sau dùng <code>javac</code> thật và một "bộ theo dõi" tự viết (cần JDK). Dự án có ba tệp Java trong <code>java/src/</code>:</p>
<pre><code class="language-java">public class RoomController {
    public static String search(String q) {
        return RoomRepository.byName(q);
    }
}</code></pre>
<pre><code class="language-java">public class RoomRepository {
    public static String byName(String name) {
        return "SELECT name FROM rooms WHERE name = '" + name + "'";
    }
}</code></pre>
<pre><code class="language-java">// Tệp cũ: script build KHÔNG biên dịch nó
public class LegacyExport {
    public static String dump(String table) {
        return "SELECT * FROM " + table;
    }
}</code></pre>
<p><code>java/build.sh</code> — để ý nó quên <code>LegacyExport</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Build kiểu tăng dần (MÔ PHỎNG): chỉ biên dịch tệp chưa có .class hoặc mới sửa
set -euo pipefail
cd "$(dirname "$0")"
[ "&#36;{1:-}" = clean ] &amp;&amp; rm -rf out
mkdir -p out
changed=()
for name in RoomController RoomRepository; do
  if [ ! -f "out/$name.class" ] || [ "src/$name.java" -nt "out/$name.class" ]; then
    changed+=("src/$name.java")
  fi
done
if [ "&#36;{#changed[@]}" -eq 0 ]; then
  echo "build: không có gì phải biên dịch (đã có sẵn trong cache)"
else
  "&#36;{JAVAC:-javac}" -d out -sourcepath src "&#36;{changed[@]}"
  echo "build: xong"
fi</code></pre>
<p><code>java/traced-javac.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# "Bộ theo dõi" (MÔ PHỎNG): ghi lại tệp .java mà trình biên dịch được giao, rồi gọi javac thật
for a in "$@"; do
  case "$a" in *.java) echo "$a" &gt;&gt; "$TRACE_FILE" ;; esac
done
exec "$REAL_JAVAC" "$@"</code></pre>
<p><code>08-java.sh</code> (đặt cạnh thư mục <code>java/</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/java"
export REAL_JAVAC="&#36;{REAL_JAVAC:-$(command -v javac)}"
export TRACE_FILE="$PWD/trace.txt"
export JAVAC="$PWD/traced-javac.sh"
echo 'MÔ PHỎNG (không phải CodeQL thật) — javac thật, bộ theo dõi tự viết'
run() {
  : &gt; "$TRACE_FILE"
  echo "# $1"
  ./build.sh "&#36;{2:-}"
  echo "tệp vào cơ sở dữ liệu: $(wc -l &lt; "$TRACE_FILE" | tr -d ' ') / $(find src -name '*.java' | wc -l | tr -d ' ')"
  cat "$TRACE_FILE"
}
run 'lần 1: build sạch' clean
run 'lần 2: build lại, dùng kết quả cũ'
run 'lần 3: build sạch trở lại' clean</code></pre>
<pre><code class="language-bash">chmod +x 08-java.sh java/*.sh
./08-java.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải CodeQL thật) — javac thật, bộ theo dõi tự viết
# lần 1: build sạch
build: xong
tệp vào cơ sở dữ liệu: 2 / 3
src/RoomController.java
src/RoomRepository.java
# lần 2: build lại, dùng kết quả cũ
build: không có gì phải biên dịch (đã có sẵn trong cache)
tệp vào cơ sở dữ liệu: 0 / 3
# lần 3: build sạch trở lại
build: xong
tệp vào cơ sở dữ liệu: 2 / 3
src/RoomController.java
src/RoomRepository.java</div>
<p>Hai bài học. Một: tệp ngoài script build là <strong>vô hình</strong> với máy quét. Hai: lần build dùng lại cache không biên dịch gì, nên cơ sở dữ liệu rỗng. Tài liệu GitHub nêu đúng nguyên nhân này trong lỗi "No source code was seen during the build" (không thấy mã nào lúc build): CodeQL cần một lượt build đầy đủ. Với Gradle, tài liệu còn dặn dùng <code>--no-daemon</code>, vì build giao cho tiến trình nền có sẵn thì CodeQL không thấy.</p>
<p>Workflow cho phần Spring Boot của LabFlow:</p>
<pre><code class="language-yaml">name: codeql-java
on:
  push:
    branches: [main]
  schedule:
    - cron: '41 19 * * 1'
permissions:
  contents: read
jobs:
  analyze:
    runs-on: ubuntu-24.04
    timeout-minutes: 45
    permissions:
      contents: read
      security-events: write # tải SARIF lên code scanning
      actions: read # chỉ cần với repo riêng tư
      packages: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - uses: github/codeql-action/init@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          languages: java-kotlin
          build-mode: manual
          queries: security-extended
      # CodeQL xem lúc trình biên dịch chạy: phải biên dịch SẠCH, giữa init và analyze
      - run: mvn --batch-mode clean compile
      - uses: github/codeql-action/analyze@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          category: /language:java-kotlin</code></pre>
<p><strong>Workflow này cố ý không chặn PR</strong>: nó chỉ chạy khi push vào <code>main</code> và theo lịch, đánh đổi cổng PR để tiết kiệm phút chạy. Muốn có cổng PR, thêm dưới <code>on:</code> mục <code>pull_request:</code> với <code>branches: [main]</code>. Dòng <code>actions: read</code> chỉ cần khi repo riêng tư, giống workflow JavaScript.</p>
<p><code>cache: maven</code> ở đây giữ <em>thư viện đã tải</em>, không giữ <code>.class</code>; <code>clean</code> bảo đảm mã của bạn được biên dịch lại. (Không chạy trong bài — máy soạn không chạy được GitHub Actions; hành vi "cache làm rỗng cơ sở dữ liệu" đã mô phỏng phía trên.)</p>
<p><strong>Tính tiền thời gian.</strong> Số dưới đây là <em>giả định</em> để tập tính, không phải số đo: một job quét Java mất 10 phút; đội đẩy 8 lượt PR mỗi ngày; một tháng 22 ngày làm. Quét ở mọi lượt PR: 10 × 8 × 22 = <strong>1.760 phút/tháng</strong>. Chỉ quét khi vào <code>main</code> (2 lượt/ngày) và mỗi tuần một lần (4 lần/tháng): 10 × 2 × 22 + 10 × 4 = <strong>480 phút/tháng</strong>. Đổi lại, lỗi được biết sau khi merge thay vì trước. Hãy thay bằng số đo thật từ lịch sử Actions của bạn.</p>
<p>Các cần gạt mà tài liệu "Code scanning analysis takes too long" gợi ý:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Máy to hơn</span><span class="lz-d">Thêm RAM/CPU. Khuyến nghị: dưới 100 nghìn dòng 8 GB và 2 nhân; 100 nghìn–1 triệu dòng 16 GB và 4–8 nhân; trên 1 triệu dòng 64 GB và 8 nhân.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Matrix</span><span class="lz-d">Chia theo ngôn ngữ hoặc phần dự án, chạy song song.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bớt mã</span><span class="lz-d">Chỉ build phần cần phân tích bằng bước build tự viết.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chạy theo lịch</span><span class="lz-d">Đưa phần nặng sang schedule thay vì mọi PR.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Xem bộ truy vấn</span><span class="lz-d">Bộ rộng hơn và truy vấn thêm làm chạy lâu hơn.</span></div>
</div>
<p>Ngoài ra advanced setup có đầu vào <code>dependency-caching</code> để cache thư viện. Nhớ: bớt mã được phân tích cũng là bớt thứ được bảo vệ.</p>

<h3>Góc kẻ xấu: tắt chuông mà không đụng vào chuông</h3>
<p>Giả sử một người muốn đưa mã có lỗi (hoặc mã độc) qua cổng. Họ không cần "đánh lừa" CodeQL: chỉ cần trong cùng PR thêm một dòng <code>paths-ignore</code> trong tệp cấu hình, bỏ một mô-đun khỏi lệnh build Java, hay gỡ bước <code>analyze</code>. Cách phòng: bắt buộc người phụ trách duyệt mọi thay đổi dưới <code>.github/</code> và script build (tệp <code>CODEOWNERS</code> cộng quy tắc nhánh); để ý khi số tệp được quét tụt bất thường; ghim action theo SHA.</p>
<p>Thêm một điểm: cơ sở dữ liệu mã chứa thông tin rút ra từ toàn bộ mã nguồn. Đừng đính nó vào issue công khai hay gửi cho người ngoài dự án.</p>
<p>Và SAST có trần của nó: nó đọc mã bạn có. Nó không thay cho kiểm thư viện phụ thuộc (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">chương 4</a>) — Log4Shell (CVE-2021-44228) nằm trong thư viện Log4j, không phải trong mã người dùng nó.</p>

<h3>Với cuongthai.com: đang làm gì, khi nào đáng</h3>
<div class="note-ct"><p>cuongthai.com chạy lint và typecheck trên GitHub Actions, build ảnh ở máy nhà rồi deploy bằng script. Hai bước đó không theo dấu dữ liệu, nên đường ống chưa tìm lỗi kiểu SQL injection ở trên. Thêm CodeQL cho JavaScript/TypeScript không cần build, nên không làm nặng VPS (chạy trên runner của GitHub). Nhưng đáng bật khi: kho công khai hoặc có giấy phép Code Security, và có người chịu đọc cảnh báo. Nếu kho riêng tư không có giấy phép, luật Semgrep ở bài 3.2 là đường thực tế hơn. Vì backend dùng Prisma, nhớ cấy một lỗi thử để biết CodeQL thấy được tới đâu.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern DevOps tuần đầu</strong> thường gặp: PR đỏ ở check "Code scanning results", hoặc job CodeQL Java quá giờ, hoặc báo "No source code was seen". Việc đầu tiên: mở log bước build, xem có biên dịch thật không.</li>
<li>Cổng chỉ chặn cảnh báo <strong>mới</strong> mức nặng; nợ cũ lập danh sách, có người sở hữu và hạn vá theo mức độ.</li>
<li>Mỗi đội có một <strong>security champion</strong> (người đầu mối bảo mật) duyệt các lần dismiss; ngoại lệ có lý do và ngày rà lại.</li>
<li>Bằng chứng cho khách (checklist bảo mật, kiểm toán ISO 27001 hay SOC 2): lịch sử chạy quét, danh sách cảnh báo và lý do đóng.</li>
<li>Dự án outsourcing có thể không dùng GitHub: khách dùng GitLab, Azure DevOps hay công cụ SAST riêng. Ý tưởng source → sink, SARIF, cổng chặn cái mới vẫn dùng được; kiểm công cụ và giấy phép được khách cho phép trước khi quét mã của họ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "CodeQL hoạt động thế nào?"</strong> Mẫu: "Nó trích mã thành cơ sở dữ liệu rồi chạy truy vấn QL; truy vấn bảo mật theo dấu dữ liệu từ nguồn không tin cậy tới chỗ nguy hiểm; kết quả ra SARIF và hiện ở tab Security." <em>Hỏi tiếp:</em> "Vì sao cần cơ sở dữ liệu thay vì grep?" — vì đường đi qua nhiều hàm, nhiều tệp. <em>Lỗi hay gặp:</em> nói CodeQL chạy ứng dụng rồi tấn công (đó là DAST, kiểm thử động).</p>
<p><strong>(Intern/fresher) "Job quét xanh, 0 cảnh báo. Bạn yên tâm chưa?"</strong> Mẫu: "Chưa. Tôi kiểm tệp nào được quét, bộ truy vấn nào, thư viện đang dùng có được hỗ trợ không, và cấy một lỗi thử." <em>Hỏi tiếp:</em> "Kể một lý do số 0 giả với Java." — build dùng cache nên chỉ một phần được biên dịch. <em>Lỗi hay gặp:</em> coi xanh là an toàn.</p>
<p><strong>(1–2 năm) "default khác security-extended thế nào, bạn chọn gì cho cổng PR?"</strong> Mẫu: "extended gồm default cộng truy vấn precision và mức độ thấp hơn một chút. Cổng PR bắt đầu bằng default; extended chạy theo lịch, phân loại xong mới siết." <em>Hỏi tiếp:</em> "Vì sao không bật rộng nhất ngay?" — nhiễu làm lập trình viên mất niềm tin. <em>Lỗi hay gặp:</em> "càng nhiều luật càng an toàn".</p>
<p><strong>(3+ năm) "Quét CodeQL Java mất quá lâu, đội đòi tắt. Làm gì?"</strong> Mẫu: "Đo xem chậm ở build hay ở phân tích. Thử build-mode none cho PR (nói rõ mất gì), manual đầy đủ trên main và theo lịch; matrix; máy lớn hơn; xem lại bộ truy vấn." <em>Hỏi tiếp:</em> "Rủi ro của cách tách đó?" — lỗi chỉ lộ sau merge, nên cần chặn ở cổng phát hành. <em>Lỗi hay gặp:</em> loại cả thư mục khỏi quét mà không ghi lại quyết định.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục mới, chép bốn tệp <code>app/</code>, <code>extract.mjs</code>, <code>paths.mjs</code>, <code>query.mjs</code>, <code>attack.mjs</code>. Chạy tấn công, trích, rồi hỏi.</li>
<li>Trong <code>app/routes.mjs</code> đổi thành <code>String(url.searchParams.get('q'))</code>. Trích và hỏi lại: Q2 phải ra 0 đường trong khi <code>node attack.mjs app</code> vẫn lộ phòng nội bộ.</li>
<li>"Dạy" bộ trích: trong <code>extract.mjs</code>, ngay trên dòng <code>const target = ...</code> thêm <code>if (callee === 'String') edge(args[0], result, n);</code>. Trích và hỏi lại.</li>
<li>Thay <code>app/repo.mjs</code> bằng bản vá, trích lại, hỏi và tấn công lại.</li>
<li>(Tuỳ chọn, cần JDK) Chạy <code>./08-java.sh</code>, rồi thêm <code>LegacyExport</code> vào vòng lặp của <code>java/build.sh</code> và chạy lại.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 3, Q2 ra lại 1 đường; sau bước 4, Q2 ra 0 đường VÀ request độc trả <code>[]</code>; bước 5 (nếu làm) lần build sạch ghi 3 / 3 tệp.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Code database (cơ sở dữ liệu mã)</span><span class="v">Dữ kiện rút từ mã của một ngôn ngữ tại một thời điểm, để truy vấn.</span></div>
<div class="kv"><span class="k">QL (ngôn ngữ truy vấn của CodeQL)</span><span class="v">Mô tả thứ cần tìm bằng from, where, select.</span></div>
<div class="kv"><span class="k">Query suite (bộ truy vấn)</span><span class="v">Danh sách chọn truy vấn theo siêu dữ liệu.</span></div>
<div class="kv"><span class="k">Precision (độ chính xác)</span><span class="v">Truy vấn ít báo giả tới mức nào, do tác giả gắn nhãn.</span></div>
<div class="kv"><span class="k">SARIF (định dạng kết quả phân tích tĩnh)</span><span class="v">Tệp JSON chuẩn để mang kết quả quét đi nơi khác.</span></div>
<div class="kv"><span class="k">Fingerprint (vân tay cảnh báo)</span><span class="v">Giá trị giúp nhận ra cùng một cảnh báo giữa các lượt quét.</span></div>
<div class="kv"><span class="k">Build mode (chế độ dựng)</span><span class="v">none, autobuild hay manual — cách CodeQL lấy mã biên dịch.</span></div>
<div class="kv"><span class="k">False negative (bỏ sót)</span><span class="v">Mã có lỗi mà máy không báo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CodeQL làm hai việc tách rời: trích mã thành cơ sở dữ liệu, rồi chạy truy vấn QL trên đó.</li>
<li>"0 cảnh báo" chỉ có giá trị khi biết tệp nào được trích, truy vấn nào chạy, thư viện nào được mô hình.</li>
<li><code>security-extended</code> bắt thêm và nhiễu thêm; đưa vào cổng sau khi đã phân loại.</li>
<li>SARIF 2.1.0 là tờ phiếu chung; code scanning biến nó thành cảnh báo, mặc định đỏ PR với mức error, critical, high.</li>
<li>Java biên dịch nên có chi phí build; cache hay thiếu mô-đun làm cơ sở dữ liệu thủng.</li>
<li>Cấu hình quét cũng là mã cần được duyệt như mọi thay đổi quyền lực khác.</li>
</ul>
<a class="link-card" href="https://codeql.github.com/docs/codeql-overview/about-codeql/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">CodeQL — About CodeQL</span><span class="lc-sub">Cơ sở dữ liệu mã, bộ trích và truy vấn là gì.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/managing-your-code-scanning-configuration/codeql-query-suites" target="_blank" rel="noopener">
  <span class="lc-ico">🎚️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — CodeQL query suites</span><span class="lc-sub">default, security-extended và security-and-quality khác nhau chỗ nào.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/code-scanning/sarif-support-for-code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — SARIF support</span><span class="lc-sub">Thuộc tính bắt buộc, vân tay, security-severity và giới hạn tải lên.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/codeql-code-scanning-for-compiled-languages" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — CodeQL for compiled languages</span><span class="lc-sub">Ba build mode và điều mất đi khi không build Java.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/code-scanning/troubleshoot-analysis-errors/analysis-takes-too-long" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Analysis takes too long</span><span class="lc-sub">Các cần gạt giảm thời gian quét.</span></span>
</a>
<a class="link-card" href="https://codeql.github.com/docs/codeql-language-guides/analyzing-data-flow-in-javascript-and-typescript/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">CodeQL — Data flow in JavaScript and TypeScript</span><span class="lc-sub">Cách viết cấu hình source, sink, barrier bằng QL.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Java specifics: SpotBugs with Find Security Bugs, and Spring pitfalls|||3.4 — Riêng cho Java: SpotBugs với Find Security Bugs, và các bẫy của Spring",
      slug: "dso-3-4-java",
      type: "LESSON",
      isFreePreview: true,
      description: "Gắn SpotBugs + Find Security Bugs vào Maven/Gradle làm cổng, và tự tay xem giải tuần tự hoá, SpEL, gán hàng loạt, Actuator phơi ra rồi vá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · SAST for Java and Spring</span>
<h2>A Java scanner reads your compiled code, but it will not read your Spring configuration for you</h2>
<p class="lead">What do SpotBugs and Find Security Bugs catch in a Java project, how do you wire them into Maven or Gradle so they block a pull request, and what do the three Spring pitfalls (deserialization, SpEL, mass assignment) and an exposed Actuator look like? After this lesson you can build a SAST gate for the LabFlow Java backend and say what the scanner does <em>not</em> see.</p>

<h3>SpotBugs reads bytecode, Find Security Bugs adds the security eye</h3>
<p><strong>Bytecode</strong> is what <code>javac</code> writes into <code>.class</code> files for the Java virtual machine to run. <strong>SpotBugs</strong> is a static analysis tool (it reads without running the application) that works on that bytecode. <strong>Find Security Bugs</strong> is a SpotBugs plugin that adds security <strong>bug patterns</strong> for Java applications.</p>
<p>Analogy: Semgrep in <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a> is a teacher reading the handwritten draft. SpotBugs is an inspector reading the printed copy: every abbreviation and syntax shortcut has already been expanded into concrete calls. The price is that the book must be <strong>printed</strong> (the code must compile) before anyone can inspect it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">javac</span><span class="lz-d">Maven or Gradle compiles <code>.java</code> into <code>.class</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">SpotBugs + Find Security Bugs</span><span class="lz-d">Reads the bytecode and matches bug patterns.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Filter</span><span class="lz-d">An exclude file removes approved exceptions.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Gate</span><span class="lz-d">Anything left at the chosen threshold turns the build red.</span></div>
</div>
<p>You need JDK 17 or newer (to run the real Maven plugin too) and Node.js 22 or newer. The basic tools were set up in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Create a folder <code>java-sast/</code> containing <code>java/vuln/</code>, <code>java/fixed/</code>, <code>java/demo/</code>, <code>actuator/</code> and <code>ci/</code>. Run the vulnerable code only on your own machine.</p>
<p><code>java/vuln/BookingDao.java</code> — the LabFlow booking data access, deliberately concatenating strings into SQL:</p>
<pre><code class="language-java">import java.sql.*;

public class BookingDao {
    public ResultSet findByRoom(Connection db, String room) throws SQLException {
        Statement st = db.createStatement();
        return st.executeQuery("SELECT * FROM booking WHERE room = '" + room + "'");
    }

    private String where(String user) {
        return "SELECT * FROM booking WHERE owner = '" + user + "'";
    }

    public ResultSet findByOwner(Connection db, String user) throws SQLException {
        return db.createStatement().executeQuery(where(user));
    }
}</code></pre>
<p><code>java/vuln/ImportService.java</code> — imports data and creates password reset tokens:</p>
<pre><code class="language-java">import java.io.*;
import java.util.Random;

public class ImportService {
    public Object importBooking(InputStream body) throws IOException, ClassNotFoundException {
        return new ObjectInputStream(body).readObject();
    }

    public String resetToken() {
        return Long.toHexString(new Random().nextLong());
    }
}</code></pre>
<p><code>java/vuln/SeedData.java</code> — picks a random room when creating seed (sample) data. It also uses a guessable number, but here that hurts nobody:</p>
<pre><code class="language-java">import java.util.List;

public class SeedData {
    // Only picks a room for seed data; nothing secret depends on this number
    public String randomRoom() {
        var rooms = List.of("A101", "A102", "B201");
        return rooms.get((int) (Math.random() * rooms.size()));
    }
}</code></pre>

<h3>See what the scanner sees</h3>
<p>The <code>javap</code> tool shipped with the JDK prints bytecode as text. The script below compiles both versions of <code>BookingDao</code> and keeps only the call lines. Save it as <code>01-bytecode.mjs</code>. If <code>javac</code> is not on your PATH, set <code>JAVA_HOME</code>.</p>
<pre><code class="language-javascript">// Compile with the real javac, then look at the bytecode with the real javap.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const here = import.meta.dirname;
const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') + path.sep : '';
const run = (tool, args) =&gt; execFileSync(bin + tool, args, { cwd: here, encoding: 'utf8' }).replace(/&#92;r/g, '');

for (const dir of ['vuln', 'fixed']) {
  run('javac', ['-d', &#96;build/&#36;{dir}&#96;, &#96;java/&#36;{dir}/BookingDao.java&#96;]);
  const asm = run('javap', ['-c', '-p', &#96;build/&#36;{dir}/BookingDao.class&#96;]);
  const method = asm.split('findByRoom(')[1].split('&#92;n&#92;n')[0];
  console.log(&#96;# &#36;{dir}: BookingDao.findByRoom&#96;);
  for (const line of method.split('&#92;n')) {
    const call = line.match(/(invoke&#92;w+)&#92;s.*&#92;/&#92;/ (?:&#92;w+ )?(.*)$/);
    if (call) console.log(&#96;  &#36;{call[1].padEnd(15)} &#36;{call[2].split(':(')[0]}&#96;);
  }
}</code></pre>
<p>The fixed <code>java/fixed/BookingDao.java</code> uses a <strong>PreparedStatement</strong> (values travel separately from the SQL text):</p>
<pre><code class="language-java">import java.sql.*;

public class BookingDao {
    public ResultSet findByRoom(Connection db, String room) throws SQLException {
        PreparedStatement st = db.prepareStatement("SELECT * FROM booking WHERE room = ?");
        st.setString(1, room);
        return st.executeQuery();
    }

    public ResultSet findByOwner(Connection db, String user) throws SQLException {
        PreparedStatement st = db.prepareStatement("SELECT * FROM booking WHERE owner = ?");
        st.setString(1, user);
        return st.executeQuery();
    }
}</code></pre>
<pre><code class="language-bash">node 01-bytecode.mjs</code></pre>
<div class="out"># vuln: BookingDao.findByRoom
  invokeinterface java/sql/Connection.createStatement
  invokedynamic   #0:makeConcatWithConstants
  invokeinterface java/sql/Statement.executeQuery
# fixed: BookingDao.findByRoom
  invokeinterface java/sql/Connection.prepareStatement
  invokeinterface java/sql/PreparedStatement.setString
  invokeinterface java/sql/PreparedStatement.executeQuery</div>
<p>Read the first three lines: create a <code>Statement</code>, <strong>concatenate</strong> (<code>makeConcatWithConstants</code>, how modern Java compiles <code>+</code>), then pass that string to <code>executeQuery</code>. The fixed version has no concatenation step. A bytecode scanner looks for exactly these footprints.</p>

<h3>Write a tiny bytecode scanner</h3>
<p>To understand the mechanism, we write a three-rule simulation. It is <strong>not</strong> SpotBugs: real SpotBugs tracks how values flow, while this one only looks at the order of calls inside one method. Save it as <code>02-scan.mjs</code>.</p>
<pre><code class="language-javascript">// SIMULATED bytecode scanner: reads javap output and applies three simple rules.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') + path.sep : '';
const run = (tool, args) =&gt; execFileSync(bin + tool, args, { cwd: here, encoding: 'utf8' }).replace(/&#92;r/g, '');
const dir = process.argv[2] ?? 'vuln';

fs.rmSync(path.join(here, 'build', dir), { recursive: true, force: true });
const sources = fs.readdirSync(path.join(here, 'java', dir)).sort().map((f) =&gt; &#96;java/&#36;{dir}/&#36;{f}&#96;);
run('javac', ['-d', &#96;build/&#36;{dir}&#96;, ...sources]);

const findings = [];
const classes = fs.readdirSync(path.join(here, 'build', dir)).filter((f) =&gt; f.endsWith('.class')).sort();
for (const file of classes) {
  const asm = run('javap', ['-c', '-p', &#96;build/&#36;{dir}/&#36;{file}&#96;]);
  for (const block of asm.split('&#92;n&#92;n')) {
    const name = block.match(/(&#92;w+)&#92;(.*&#92;)(?: throws .*)?;&#92;n&#92;s+Code:/)?.[1];
    if (!name) continue;
    const report = (rule) =&gt; findings.push({ rule, cls: file.replace('.class', ''), method: name });
    const concat = block.indexOf('makeConcatWithConstants');
    const exec = block.search(/Statement&#92;.execute&#92;w*:&#92;(Ljava&#92;/lang&#92;/String;/);
    if (concat &gt;= 0 &amp;&amp; exec &gt; concat) report('SQL_INJECTION_JDBC');
    if (block.includes('java/io/ObjectInputStream.readObject')) report('OBJECT_DESERIALIZATION');
    if (block.includes('class java/util/Random') || block.includes('java/lang/Math.random')) report('PREDICTABLE_RANDOM');
  }
}

console.log('MÔ PHỎNG (không phải SpotBugs/Find Security Bugs thật) — tên mẫu lỗi theo find-sec-bugs.github.io/bugs.htm');
console.log(&#96;quét build/&#36;{dir}: &#36;{classes.length} tệp .class, &#36;{findings.length} phát hiện&#96;);
for (const f of findings) console.log(&#96;  &#36;{f.rule.padEnd(24)} &#36;{f.cls}.&#36;{f.method}&#96;);
if (dir === 'vuln') fs.writeFileSync(path.join(here, 'findings.json'), JSON.stringify(findings, null, 2) + '&#92;n');
process.exitCode = findings.length ? 1 : 0;</code></pre>
<p>The fixed <code>java/fixed/ImportService.java</code> drops deserialization entirely and uses <code>SecureRandom</code> (a random generator meant for security):</p>
<pre><code class="language-java">import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

public class ImportService {
    private static final SecureRandom RANDOM = new SecureRandom();

    public record BookingInput(String room, int hours) {}

    public BookingInput importBooking(InputStream body) throws IOException {
        String[] parts = new String(body.readNBytes(200), StandardCharsets.UTF_8).split(",");
        return new BookingInput(parts[0], Integer.parseInt(parts[1].trim()));
    }

    public String resetToken() {
        return Long.toHexString(RANDOM.nextLong());
    }
}</code></pre>
<pre><code class="language-bash">node 02-scan.mjs vuln;  echo "mã thoát: $?"
node 02-scan.mjs fixed; echo "mã thoát: $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải SpotBugs/Find Security Bugs thật) — tên mẫu lỗi theo find-sec-bugs.github.io/bugs.htm
quét build/vuln: 3 tệp .class, 4 phát hiện
  SQL_INJECTION_JDBC       BookingDao.findByRoom
  OBJECT_DESERIALIZATION   ImportService.importBooking
  PREDICTABLE_RANDOM       ImportService.resetToken
  PREDICTABLE_RANDOM       SeedData.randomRoom
mã thoát: 1</div>
<div class="out">MÔ PHỎNG (không phải SpotBugs/Find Security Bugs thật) — tên mẫu lỗi theo find-sec-bugs.github.io/bugs.htm
quét build/fixed: 3 tệp .class, 0 phát hiện
mã thoát: 0</div>
<p><code>SeedData</code> has no fixed copy in <code>fixed/</code>; it is the example for the exception section below. The familiar loop: detect → fix → rescan clean. But count carefully. <code>BookingDao.findByOwner</code> is injectable too and is <strong>not</strong> in the list. The string is built in the helper <code>where()</code>, and the tiny scanner only looks inside one method. That is a <strong>false negative</strong> (a real bug, no alarm). Real tools are far smarter but have limits of their own, so never read "0 findings" as "no bugs".</p>
<table><thead><tr><th>Pattern code</th><th>Meaning</th><th>Usual fix</th></tr></thead><tbody>
<tr><td><code>SQL_INJECTION_JDBC</code></td><td>Possible SQL injection through JDBC</td><td><code>?</code> parameters</td></tr>
<tr><td><code>SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE</code> (SpotBugs core)</td><td>Dynamically built string passed to execute</td><td>PreparedStatement</td></tr>
<tr><td><code>COMMAND_INJECTION</code></td><td>Outside data reaches an OS command</td><td>Avoid the shell; allow-list</td></tr>
<tr><td><code>PATH_TRAVERSAL_IN</code></td><td>The file name to read comes from input</td><td>Normalise the path, keep it under a root folder</td></tr>
<tr><td><code>OBJECT_DESERIALIZATION</code></td><td>Object deserialization is used</td><td>Switch to JSON; if you must keep it, filter classes</td></tr>
<tr><td><code>SPEL_INJECTION</code></td><td>A Spring expression built from a dynamic value</td><td>Do not accept expressions from users</td></tr>
<tr><td><code>ENTITY_MASS_ASSIGNMENT</code></td><td>Mass assignment into an entity</td><td>DTO</td></tr>
<tr><td><code>PREDICTABLE_RANDOM</code></td><td>Guessable random numbers</td><td><code>SecureRandom</code></td></tr>
<tr><td><code>SPRING_CSRF_PROTECTION_DISABLED</code></td><td>Spring Security CSRF protection is off</td><td>Review: keep it on for cookie-based apps</td></tr>
</tbody></table>
<div class="callout warn"><p>Some patterns are <strong>pointers to look</strong>, not bugs. <code>SPRING_ENDPOINT</code> only says "this is a Spring controller". If it blocks merges, every PR that adds an API turns red.</p></div>

<h3>Maven integration: one block in pom.xml</h3>
<p>Paste this into <code>&lt;build&gt;&lt;plugins&gt;</code> of <code>pom.xml</code> (versions read from the official pages on 8 December 2026; check for newer ones).</p>
<pre><code class="language-text">&lt;plugin&gt;
  &lt;groupId&gt;com.github.spotbugs&lt;/groupId&gt;
  &lt;artifactId&gt;spotbugs-maven-plugin&lt;/artifactId&gt;
  &lt;version&gt;4.10.5.0&lt;/version&gt;
  &lt;configuration&gt;
    &lt;effort&gt;Max&lt;/effort&gt;
    &lt;threshold&gt;Medium&lt;/threshold&gt;
    &lt;failOnError&gt;true&lt;/failOnError&gt;
    &lt;excludeFilterFile&gt;spotbugs-exclude.xml&lt;/excludeFilterFile&gt;
    &lt;plugins&gt;
      &lt;plugin&gt;
        &lt;groupId&gt;com.h3xstream.findsecbugs&lt;/groupId&gt;
        &lt;artifactId&gt;findsecbugs-plugin&lt;/artifactId&gt;
        &lt;version&gt;1.14.0&lt;/version&gt;
      &lt;/plugin&gt;
    &lt;/plugins&gt;
  &lt;/configuration&gt;
  &lt;executions&gt;
    &lt;execution&gt;
      &lt;goals&gt;
        &lt;goal&gt;check&lt;/goal&gt;
      &lt;/goals&gt;
    &lt;/execution&gt;
  &lt;/executions&gt;
&lt;/plugin&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">effort</span><span class="v"><code>Max</code> digs deeper and costs more time and memory.</span></div>
<div class="kv"><span class="k">threshold (confidence level)</span><span class="v">Report only from this confidence up; <code>Low</code> is noisier.</span></div>
<div class="kv"><span class="k">plugins</span><span class="v">Where Find Security Bugs is declared. Forget it and only core SpotBugs runs.</span></div>
<div class="kv"><span class="k">goal check</span><span class="v">Bound to the <code>verify</code> phase by default; fails the build on violations.</span></div>
<div class="kv"><span class="k">excludeFilterFile</span><span class="v">The exception list, kept in Git so every change is reviewed.</span></div>
</div>
<p>To publish results to the Security tab as in <a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">lesson 3.3</a>, the plugin has a <code>sarifOutput</code> parameter (default <code>false</code>). Turn it on, then check the actual file name in <code>target/</code> before writing the upload step.</p>
<pre><code class="language-bash">mvn -B -ntp verify            # compile, test, then spotbugs:check
mvn spotbugs:gui              # open the UI to inspect each finding</code></pre>
<div class="callout warn"><p><strong>No output shown in this lesson — on your machine you should see:</strong> a <code>spotbugs-maven-plugin</code> step in the log; with the <code>java/vuln/</code> code in <code>src/main/java</code>, a failed build and a <code>target/spotbugsXml.xml</code> report containing pattern codes. <strong>Done when:</strong> you find at least one SQL finding on <code>BookingDao</code>, and it disappears after copying the <code>fixed</code> version. The build may still be red because of other SpotBugs core findings (for example an unclosed <code>Statement</code>): read each one before excluding anything.</p></div>

<p>Two notes before running. One: copy <code>ci/spotbugs-exclude.xml</code> (section "The CI gate" below) next to <code>pom.xml</code>. Two: the block above fails on <em>every</em> finding at the threshold, which suits a new project. To block only the serious group, add <code>&lt;includeFilterFile&gt;spotbugs-include.xml&lt;/includeFilterFile&gt;</code> inside <code>&lt;configuration&gt;</code> with this file (several <code>&lt;Match&gt;</code> elements mean "or"):</p>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;FindBugsFilter&gt;
  &lt;Match&gt;&lt;Bug pattern="SQL_INJECTION_JDBC"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="COMMAND_INJECTION"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="SPEL_INJECTION"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="OBJECT_DESERIALIZATION"/&gt;&lt;/Match&gt;
&lt;/FindBugsFilter&gt;</code></pre>
<p>The cost: that run's report is also limited to those patterns. To see the rest as warnings, add a second report run without the include file that is not allowed to block.</p>
<p>That list is only a minimum. It has no <code>ENTITY_MASS_ASSIGNMENT</code>, <code>ENTITY_LEAK</code> or <code>PREDICTABLE_RANDOM</code>: with this file, those three neither fail the build nor appear in this run’s report. To block one of them, add a <code>&lt;Match&gt;</code> for it.</p>

<h3>Gradle integration</h3>
<p>Kotlin DSL (build configuration written in Kotlin). The <code>import</code> lines must be at the top of the file.</p>
<pre><code class="language-text">import com.github.spotbugs.snom.Confidence
import com.github.spotbugs.snom.Effort

plugins {
    java
    id("com.github.spotbugs") version "6.5.15"
}

dependencies {
    spotbugsPlugins("com.h3xstream.findsecbugs:findsecbugs-plugin:1.14.0")
}

spotbugs {
    toolVersion = "4.10.5"
    effort = Effort.MAX
    reportLevel = Confidence.DEFAULT
    excludeFilter = file("spotbugs-exclude.xml")
    ignoreFailures = false
}

tasks.spotbugsMain {
    reports.create("html") {
        required = true
    }
}</code></pre>
<pre><code class="language-bash">./gradlew check               # check depends on spotbugsMain and spotbugsTest</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Gradle) — on your machine you should see:</strong> the <code>spotbugsMain</code> task after compilation, an HTML report under <code>build/reports/</code>, and a red build while violations remain because <code>ignoreFailures = false</code>. <strong>Done when:</strong> you can open the report and see the pattern codes.</p></div>

<h3>The CI gate, and exceptions that do not rot</h3>
<p>This workflow (<code>ci/java-sast.yml</code>, placed in <code>.github/workflows/</code>) pins actions by SHA and keeps the report even when the gate fails thanks to <code>if: always()</code>.</p>
<pre><code class="language-yaml">name: java-sast
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  spotbugs:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Compile and run SpotBugs
        run: mvn -B -ntp verify -DskipTests
      - name: Keep the report even when the gate fails
        if: always()
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: spotbugs-report
          path: target/spotbugsXml.xml
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Run the tests
        run: mvn -B -ntp verify -Dspotbugs.skip=true</code></pre>
<p>The file has two jobs: <code>spotbugs</code> runs the SAST gate (skipping tests for speed), while <code>test</code> runs <code>mvn verify</code> <strong>without</strong> <code>-DskipTests</code>, so behaviour tests run there (<code>-Dspotbugs.skip=true</code> avoids scanning twice).</p>
<p><strong>A red job does not block the merge by itself.</strong> By default GitHub still lets you press Merge when a check fails. To really block:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Let the workflow run once</span><span class="lz-d">So GitHub knows the check names <code>spotbugs</code> and <code>test</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Set a rule on main</span><span class="lz-d">Settings → Rules → Rulesets (or Branches → branch protection), enable "Require status checks to pass", add <code>spotbugs</code> and <code>test</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Try a planted bug</span><span class="lz-d">On a test branch, concatenate a string into SQL and open a PR.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Look at the Merge button</span><span class="lz-d">Only a red check with a locked Merge button proves the gate exists. Close the PR without merging.</span></div>
</div>
<p>Also check who may bypass the rule: administrators may still be able to merge. Private repositories need a GitHub plan that supports this feature.</p>
<p>The lesson's syntax check read the configuration files with <code>xmllint</code>, <code>js-yaml</code> and <code>actionlint</code> (it does not check the Gradle file):</p>
<div class="out">xmllint ok     ci/pom-spotbugs.xml
xmllint ok     ci/spotbugs-exclude.xml
xmllint ok     ci/spotbugs-exclude-rong.xml
xmllint ok     ci/spotbugs-include.xml
js-yaml ok     ci/java-sast.yml: name, on, permissions, jobs
js-yaml ok     actuator/application-bad.yml: management
js-yaml ok     actuator/application-fixed.yml: management
actionlint ok  ci/java-sast.yml (số dòng cảnh báo: 0)</div>
<p>When a finding is accepted for now, record it in the exclude file. The rule: <strong>every condition inside one <code>&lt;Match&gt;</code> must be true</strong>. The fewer conditions you write, the more you hide. Compare two files:</p>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;FindBugsFilter&gt;
  &lt;!-- LAB-142: picks a room for seed data, not security related, review again by 2027-03-01 --&gt;
  &lt;Match&gt;
    &lt;Class name="SeedData"/&gt;
    &lt;Method name="randomRoom"/&gt;
    &lt;Bug pattern="PREDICTABLE_RANDOM"/&gt;
  &lt;/Match&gt;
&lt;/FindBugsFilter&gt;</code></pre>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;FindBugsFilter&gt;
  &lt;Match&gt;
    &lt;Class name="ImportService"/&gt;
  &lt;/Match&gt;
&lt;/FindBugsFilter&gt;</code></pre>
<p>Two findings share the code <code>PREDICTABLE_RANDOM</code> but get different treatment:</p>
<table><thead><tr><th>Method</th><th>What the number is for</th><th>Action</th></tr></thead><tbody>
<tr><td><code>SeedData.randomRoom</code></td><td>Picking a room for seed data</td><td>A narrow exception is acceptable</td></tr>
<tr><td><code>ImportService.resetToken</code></td><td>Password reset token</td><td><strong>Must be fixed</strong> with <code>SecureRandom</code></td></tr>
</tbody></table>
<div class="callout danger"><p><strong>NEVER exclude <code>resetToken</code> in real life.</strong> A guessable password reset token lets an attacker take over accounts. Before approving an exception, ask: does this value protect anything?</p></div>
<p><code>07-filter.mjs</code> applies both to the findings that <code>02-scan.mjs vuln</code> wrote to <code>findings.json</code>:</p>
<pre><code class="language-javascript">// SIMULATED exclude filter: every condition inside one &lt;Match&gt; must hold (AND).
// Understands Class, Method, Bug pattern only; not a full XML reader.
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const findings = JSON.parse(fs.readFileSync(path.join(here, 'findings.json'), 'utf8'));
console.log('MÔ PHỎNG (không phải SpotBugs thật) — quy tắc theo spotbugs.readthedocs.io, trang Filter file');

for (const file of ['spotbugs-exclude.xml', 'spotbugs-exclude-rong.xml']) {
  const xml = fs.readFileSync(path.join(here, 'ci', file), 'utf8').replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '');
  const matches = [...xml.matchAll(/&lt;Match&gt;([&#92;s&#92;S]*?)&lt;&#92;/Match&gt;/g)].map(([, body]) =&gt; ({
    cls: body.match(/&lt;Class name="([^"]+)"/)?.[1],
    method: body.match(/&lt;Method name="([^"]+)"/)?.[1],
    rule: body.match(/&lt;Bug pattern="([^"]+)"/)?.[1],
  }));
  const hidden = (f) =&gt; matches.some((m) =&gt; ['cls', 'method', 'rule'].every((k) =&gt; !m[k] || m[k] === f[k]));
  console.log(&#96;&#36;{file}: ẩn &#36;{findings.filter(hidden).length}, còn &#36;{findings.filter((f) =&gt; !hidden(f)).length}&#96;);
  for (const f of findings.filter(hidden)) console.log(&#96;  ẩn: &#36;{f.rule} &#36;{f.cls}.&#36;{f.method}&#96;);
}</code></pre>
<pre><code class="language-bash">node 07-filter.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải SpotBugs thật) — quy tắc theo spotbugs.readthedocs.io, trang Filter file
spotbugs-exclude.xml: ẩn 1, còn 3
  ẩn: PREDICTABLE_RANDOM SeedData.randomRoom
spotbugs-exclude-rong.xml: ẩn 2, còn 2
  ẩn: OBJECT_DESERIALIZATION ImportService.importBooking
  ẩn: PREDICTABLE_RANDOM ImportService.resetToken</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — excluding by class name only.</strong> The broad file names only the <code>Class</code>, so it also swallows the deserialization finding and even the guessable password reset token in that class, including bugs someone adds next year. Always give class + method + pattern code, with a ticket id and a review date. Long-term exception handling is the topic of <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">lesson 3.5</a>.</p></div>

<h3>Spring pitfall 1: deserializing untrusted data</h3>
<p><strong>Serialization</strong> turns an object into bytes; <strong>deserialization</strong> rebuilds it. Analogy: you accept a pre-assembled crate with a self-triggering switch. You expect a chair, but the switch has fired before you even look inside.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Web Security 6.3</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core 5.2</a>: rebuilding objects from a stranger's bytes is dangerous because the data chooses which class is created. Here we look at the order of events in the JDK and how to gate it.</p></div>
<p><code>java/demo/Deser.java</code> contains only a harmless "gadget" class (a class that gets abused) written by us:</p>
<pre><code class="language-java">import java.io.*;

public class Deser {
    // The type the server EXPECTS to receive
    record Booking(String room, int hours) implements Serializable {}

    // Another class that happens to be on the classpath. Its readObject DOES WORK.
    // Here it only prints; in real life it could write files, open connections, run commands.
    static class CleanupTask implements Serializable {
        String folder = "/data/uploads";

        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            System.out.println("    !! CleanupTask.readObject chạy: sẽ xoá " + folder + " (giả lập)");
        }
    }

    static byte[] serialize(Object o) throws IOException {
        var bytes = new ByteArrayOutputStream();
        try (var out = new ObjectOutputStream(bytes)) {
            out.writeObject(o);
        }
        return bytes.toByteArray();
    }

    static void receive(byte[] body, ObjectInputFilter filter) {
        try (var in = new ObjectInputStream(new ByteArrayInputStream(body))) {
            if (filter != null) in.setObjectInputFilter(filter);
            Booking b = (Booking) in.readObject();
            System.out.println("    nhận: " + b);
        } catch (ClassCastException e) {
            System.out.println("    ClassCastException (ép kiểu hỏng, nhưng đã muộn)");
        } catch (InvalidClassException e) {
            System.out.println("    InvalidClassException: " + e.getMessage());
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("    lỗi khác: " + e);
        }
    }

    public static void main(String[] args) throws IOException {
        byte[] good = serialize(new Booking("A101", 2));
        byte[] evil = serialize(new CleanupTask());

        System.out.println("1) không bộ lọc, body hợp lệ");
        receive(good, null);
        System.out.println("2) không bộ lọc, body của kẻ xấu");
        receive(evil, null);

        var allowList = ObjectInputFilter.Config.createFilter(
                "maxdepth=5;maxbytes=4096;Deser$Booking;java.lang.*;!*");
        System.out.println("3) có allow-list, body của kẻ xấu");
        receive(evil, allowList);
        System.out.println("4) có allow-list, body hợp lệ");
        receive(good, allowList);
    }
}</code></pre>
<p><code>03-java-demo.mjs</code> compiles and runs one class from <code>java/demo/</code>:</p>
<pre><code class="language-javascript">// Compile and run one class from java/demo/ with the real JDK.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const here = import.meta.dirname;
const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') + path.sep : '';
const name = process.argv[2];

execFileSync(bin + 'javac', ['-encoding', 'UTF-8', '-d', 'build/demo', &#96;java/demo/&#36;{name}.java&#96;], { cwd: here });
process.stdout.write(execFileSync(bin + 'java',
  ['-Dstdout.encoding=UTF-8', '-cp', 'build/demo', name], { cwd: here, encoding: 'utf8' }));</code></pre>
<pre><code class="language-bash">node 03-java-demo.mjs Deser</code></pre>
<div class="out">1) không bộ lọc, body hợp lệ
    nhận: Booking[room=A101, hours=2]
2) không bộ lọc, body của kẻ xấu
    !! CleanupTask.readObject chạy: sẽ xoá /data/uploads (giả lập)
    ClassCastException (ép kiểu hỏng, nhưng đã muộn)
3) có allow-list, body của kẻ xấu
    InvalidClassException: filter status: REJECTED
4) có allow-list, body hợp lệ
    nhận: Booking[room=A101, hours=2]</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Bytes arrive</span><span class="lz-d">They name a class, chosen by the sender.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Filter</span><span class="lz-d">With an allow-list, unknown classes are rejected here.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">readObject</span><span class="lz-d">That class's code runs while the object is built.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Cast</span><span class="lz-d">Only now you learn "not a Booking". The damage is done.</span></div>
</div>
<p>Case 2 in the output matters most: <code>ClassCastException</code> arrives <strong>after</strong> the effect. Fix priority:</p>
<ul>
<li><strong>Do not deserialize untrusted data.</strong> Use JSON and read it into a specific record.</li>
<li>If a legacy system must keep it: set an <code>ObjectInputFilter</code> (serialization filter) as an allow-list ending in <code>!*</code>, with depth and byte limits. The Java documentation says <em>no</em> filter is configured by default.</li>
<li>OWASP notes that filtering does not make arbitrary untrusted deserialization safe. It only narrows the door.</li>
<li>Watch JSON libraries too: enabling polymorphic typing that lets data pick a class brings back the same kind of risk (Find Security Bugs has <code>JACKSON_UNSAFE_DESERIALIZATION</code>).</li>
</ul>

<h3>Spring pitfall 2: SpEL, when a user string becomes a program</h3>
<p><strong>SpEL</strong> (Spring Expression Language) lets you write short expressions such as <code>room == 'A101'</code> in a string, which Spring evaluates at run time. Analogy: the "notes" box on a booking form, except the person on duty <em>obeys</em> every sentence written in it.</p>
<p>This controller fragment is illustrative:</p>
<pre><code class="language-java">// DANGEROUS: a request string is parsed as an expression
Expression exp = new SpelExpressionParser().parseExpression(request.getParameter("filter"));
Object unsafe = exp.getValue(new StandardEvaluationContext(booking));

// BEST: do not accept expressions; accept a VALUE and compare it yourself
boolean match = booking.room().equals(request.getParameter("room"));

// If the business truly needs user expressions: a narrowed context
var context = SimpleEvaluationContext.forReadOnlyDataBinding().build();
Object result = exp.getValue(context, booking);   // the context goes HERE; booking is the object being read</code></pre>
<p>The last two lines are a pair: the first creates the "permission scope", the second evaluates <code>exp</code> <em>inside that scope</em>. Creating <code>context</code> and still calling <code>getValue</code> the old way protects nothing. For example, when the booking’s room is <code>A101</code>, <code>room == 'A101'</code> gives <code>true</code>, while an expression using <code>T(...)</code> throws an error.</p>
<p>(This fragment is not run in the lesson — it needs the Spring libraries; the key idea is simulated just below.) The Spring documentation says <code>StandardEvaluationContext</code> exposes the full SpEL feature set, while <code>SimpleEvaluationContext</code> exposes a subset: no Java type references, no constructors, no bean references. <code>java/demo/SpelSim.java</code> simulates only the "type reference" point, using real reflection:</p>
<pre><code class="language-java">import java.util.regex.*;

public class SpelSim {
    static final Pattern TYPE_CALL = Pattern.compile("T&#92;&#92;(([&#92;&#92;w.]+)&#92;&#92;)&#92;&#92;.(&#92;&#92;w+)&#92;&#92;('([^']*)'&#92;&#92;)");

    // SIMULATION of two context styles. full = true: the expression may call any Java class.
    static String eval(String expr, boolean full, String room) throws ReflectiveOperationException {
        if (expr.equals("room")) return room;
        Matcher m = TYPE_CALL.matcher(expr);
        if (!m.matches()) return "(mô phỏng không hiểu biểu thức này)";
        if (!full) return "TỪ CHỐI: ngữ cảnh đơn giản không cho tham chiếu kiểu T(...)";
        var method = Class.forName(m.group(1)).getMethod(m.group(2), String.class);
        return String.valueOf(method.invoke(null, m.group(3)));
    }

    public static void main(String[] args) throws ReflectiveOperationException {
        System.out.println("MÔ PHỎNG (không phải SpEL thật) — quy tắc theo tài liệu SpEL, mục EvaluationContext");
        String[] inputs = {"room", "T(java.lang.System).getProperty('java.specification.version')"};
        for (String expr : inputs) {
            System.out.println("người dùng gửi: " + expr);
            System.out.println("  giống StandardEvaluationContext -&gt; " + eval(expr, true, "A101"));
            System.out.println("  giống SimpleEvaluationContext   -&gt; " + eval(expr, false, "A101"));
        }
    }
}</code></pre>
<pre><code class="language-bash">node 03-java-demo.mjs SpelSim</code></pre>
<div class="out">MÔ PHỎNG (không phải SpEL thật) — quy tắc theo tài liệu SpEL, mục EvaluationContext
người dùng gửi: room
  giống StandardEvaluationContext -&gt; A101
  giống SimpleEvaluationContext   -&gt; A101
người dùng gửi: T(java.lang.System).getProperty('java.specification.version')
  giống StandardEvaluationContext -&gt; 21
  giống SimpleEvaluationContext   -&gt; TỪ CHỐI: ngữ cảnh đơn giản không cho tham chiếu kiểu T(...)</div>
<p>The second expression only reads the Java version, which is harmless. But it proves the sender can call a Java class of their choosing. The Spring documentation also warns that the simple context is a best-effort measure, not a guarantee. So prefer not accepting expressions at all.</p>
<div class="callout danger"><p><strong>Real incident.</strong> CVE-2022-22963 (29 March 2022): Spring Cloud Function, when its routing feature was used, let a sender supply a SpEL expression as the routing-expression, leading to remote code execution. Fixed in 3.2.3 and 3.1.7. Lesson: that bug lived in a <em>library</em>; SAST on your own code is not the tool that finds it — that is SCA (software composition analysis, chapter 4).</p></div>

<h3>Spring pitfall 3: mass assignment</h3>
<p><strong>Data binding</strong> means the web framework pours request parameters into same-named fields of an object. Convenient, but a sender can add parameters the UI never had. Analogy: you hand in a form to change your phone number, and the clerk copies <em>every line</em> into your record, including the "position: director" line you added.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Web Security 3.3</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-10-1-mass-assignment">Spring Boot 10.1</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-4-2-dto">4.2 (DTOs)</a>: never bind a request straight to an entity; use a DTO (an object holding only the data allowed in). What is new here is making the pipeline detect it and keep it from coming back.</p></div>
<p><code>java/demo/MassAssign.java</code>:</p>
<pre><code class="language-java">import java.util.*;

public class MassAssign {
    // Database entity: it also holds fields the user must NOT edit
    static class User {
        String name = "binh";
        String phone = "";
        String role = "STUDENT";
    }

    // Input object (DTO): only the fields the user may edit
    record ProfileInput(String name, String phone) {}

    // SIMULATION of a web framework copying request parameters into same-named fields
    static void bindByName(Object target, Map&lt;String, String&gt; form) throws ReflectiveOperationException {
        for (var entry : form.entrySet()) {
            try {
                var field = target.getClass().getDeclaredField(entry.getKey());
                field.setAccessible(true);
                field.set(target, entry.getValue());
            } catch (NoSuchFieldException ignored) {
                // unknown parameter: ignore
            }
        }
    }

    public static void main(String[] args) throws ReflectiveOperationException {
        var form = new LinkedHashMap&lt;String, String&gt;();
        form.put("name", "Binh Nguyen");
        form.put("phone", "0900000000");
        form.put("role", "ADMIN"); // the UI has no input box for this field

        System.out.println("MÔ PHỎNG (không phải data binding của Spring thật)");
        var entity = new User();
        bindByName(entity, form);
        System.out.println("gắn thẳng vào entity : role=" + entity.role);

        var safe = new User();
        var input = new ProfileInput(form.get("name"), form.get("phone"));
        safe.name = input.name();
        safe.phone = input.phone();
        System.out.println("qua DTO rồi chép tay : role=" + safe.role + ", name=" + safe.name);
    }
}</code></pre>
<pre><code class="language-bash">node 03-java-demo.mjs MassAssign</code></pre>
<div class="out">MÔ PHỎNG (không phải data binding của Spring thật)
gắn thẳng vào entity : role=ADMIN
qua DTO rồi chép tay : role=STUDENT, name=Binh Nguyen</div>
<p>In Spring, the wrong and right forms (not run in the lesson — needs Spring):</p>
<pre><code class="language-java">// WRONG: a JPA entity as a controller parameter
@PutMapping("/me")
User update(@RequestBody User body) { return users.save(body); }

// RIGHT: a record with two fields; the service copies them onto the CURRENT user's entity
record ProfileInput(String name, String phone) {}

@PutMapping("/me")
ProfileView update(@Valid @RequestBody ProfileInput in, Principal who) {
    return profiles.update(who.getName(), in);
}

// When a form must bind to an object with more fields: an allow-list
@InitBinder
void limit(WebDataBinder binder) { binder.setAllowedFields("name", "phone"); }</code></pre>
<div class="callout danger"><p><strong><code>@InitBinder</code> does not protect <code>@RequestBody</code>.</strong> <code>setAllowedFields</code> applies only to data binding from query or form parameters (<code>@ModelAttribute</code>). It does <em>not</em> apply to JSON that Jackson (the JSON library) reads into <code>@RequestBody User</code>. For JSON, use a DTO.</p></div>
<table><thead><tr><th>Controller takes</th><th>Who fills the object</th><th>Does <code>setAllowedFields</code> work?</th></tr></thead><tbody>
<tr><td><code>@ModelAttribute User u</code> (form, query)</td><td>Spring’s data binder</td><td>Yes</td></tr>
<tr><td><code>@RequestBody User u</code> (JSON)</td><td>Jackson</td><td><strong>No</strong></td></tr>
</tbody></table>
<p>The Spring documentation recommends dedicated input objects or constructor binding (for example a record), and an <strong>allow-list</strong> rather than a block-list. A block-list forgets fields added later.</p>
<p>To make the gate hold, use two checks. The first is the scanner: <code>ENTITY_MASS_ASSIGNMENT</code> and <code>ENTITY_LEAK</code> (returning entities from the API) <strong>already run</strong> once the Find Security Bugs plugin is declared; there is nothing to enable. Your job is not to exclude them. If your gate uses the include file from "Maven integration", you must add them there, otherwise they neither block nor appear in the report:</p>
<pre><code class="language-text">&lt;Match&gt;&lt;Bug pattern="ENTITY_MASS_ASSIGNMENT"/&gt;&lt;/Match&gt;
&lt;Match&gt;&lt;Bug pattern="ENTITY_LEAK"/&gt;&lt;/Match&gt;</code></pre>
<p>The second is a test that sends <code>role=ADMIN</code> and asserts the role is unchanged. The test is a firmer check than the scanner because it checks behaviour instead of guessing from code shape. A sample with MockMvc (Spring’s tool for sending fake requests into a controller without opening a network port), placed under <code>src/test/java/</code>; it needs <code>spring-boot-starter-test</code> and <code>spring-security-test</code> (not run in this lesson — it needs your Spring application):</p>
<pre><code class="language-java">@SpringBootTest
@AutoConfigureMockMvc
class ProfileMassAssignmentTest {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;   // user "binh" with role STUDENT already exists

    @Test
    @WithMockUser(username = "binh")
    void extraRoleFieldIsIgnored() throws Exception {
        mvc.perform(put("/me").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"name": "Binh", "phone": "0900000000", "role": "ADMIN"}
                        """))
           .andExpect(status().isOk());

        var after = users.findByUsername("binh").orElseThrow();
        assertEquals("Binh", after.getName());      // the request really was processed
        assertEquals("STUDENT", after.getRole());   // but the role did not change
    }
}</code></pre>
<p>The <code>name</code> assertion matters: if the request saved nothing, the role would be "unchanged" too, and a green test would prove nothing. The test only helps if a CI job runs it (see "Applied to LabFlow").</p>
<div class="callout danger"><p><strong>Attacker's view — two real cases.</strong> In March 2012 a user exploited mass assignment in GitHub's public key update form (a Rails application) to attach their key to the rails organisation, then pushed a file to prove it. GitHub wrote that the cause was failing to check incoming form parameters. In Spring, CVE-2022-22965 (31 March 2022) is remote code execution through data binding, with published conditions including JDK 9 or newer, Tomcat, WAR packaging and spring-webmvc or spring-webflux; fixed in 5.3.18 and 5.2.20.RELEASE. Executable JARs are not vulnerable to the published exploit, but the advisory says there may be other ways, so upgrade anyway.</p></div>

<h3>An exposed Actuator: the hole lives in YAML</h3>
<p><strong>Actuator</strong> is Spring Boot's set of management endpoints: <code>health</code> (is it alive), <code>env</code> (configuration), <code>heapdump</code> (a snapshot of all memory), <code>shutdown</code> (stop the application). Analogy: a building's plant room. It must exist, but its door must not open onto the street.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-10-5-rate-limit-secret">10.5</a>: expose only what you need and protect it. Here we turn that into an automated check on <code>application.yml</code>.</p></div>
<p>According to the Spring Boot documentation (read 8 December 2026): only <code>health</code> is exposed over HTTP by default; <code>shutdown</code> is disabled; since Spring Boot 3.5, <code>heapdump</code> defaults to <code>access=NONE</code>, so you must both expose it and grant access. Danger starts when someone copies <code>include: "*"</code> from a tutorial.</p>
<div class="callout warn"><p><strong>Check your version before copying the YAML.</strong> <code>management.endpoint.&lt;id&gt;.access</code> and <code>management.endpoints.access.default</code> <strong>need Spring Boot ≥ 3.4</strong>. Versions 3.3 and older do not understand these keys, so you would believe access is locked when nothing is. Older versions use <code>management.endpoint.&lt;id&gt;.enabled</code> and <code>management.endpoints.enabled-by-default</code>, and <code>heapdump</code> is <em>not</em> switched off by default.</p></div>
<table><thead><tr><th>Goal</th><th>Boot ≥ 3.4</th><th>Boot 3.3 and older</th></tr></thead><tbody>
<tr><td>Everything off by default</td><td><code>management.endpoints.access.default: none</code></td><td><code>management.endpoints.enabled-by-default: false</code></td></tr>
<tr><td>Turn health back on</td><td><code>management.endpoint.health.access: read-only</code></td><td><code>management.endpoint.health.enabled: true</code></td></tr>
</tbody></table>
<p>The <code>application-fixed.yml</code> below is written for Boot ≥ 3.4.</p>
<p><code>actuator/application-bad.yml</code> and <code>actuator/application-fixed.yml</code>:</p>
<pre><code class="language-yaml">management:
  endpoints:
    web:
      exposure:
        include: "*"
  endpoint:
    heapdump:
      access: unrestricted
    env:
      show-values: always</code></pre>
<pre><code class="language-yaml">management:
  server:
    port: 9090
  endpoints:
    access:
      default: none
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      access: read-only
    info:
      access: read-only</code></pre>
<p><code>06-actuator.mjs</code> reads the YAML, applies those rules, starts a fake server on port 20350 (public) and 20351 (management) and knocks on each door. It needs <code>js-yaml</code> (<code>npm install js-yaml@4</code>). Port 9090 in the YAML is simulated by 20351.</p>
<pre><code class="language-javascript">// SIMULATION of Actuator exposure rules: read application.yml, start a fake server, knock on each door.
// Listens on 127.0.0.1 only. This is not real Spring Boot.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const IDS = ['health', 'info', 'env', 'mappings', 'heapdump', 'shutdown'];
const file = process.argv[2];
const cfg = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'actuator', file), 'utf8'));
const mg = cfg?.management ?? {};
const list = (v, d) =&gt; String(v ?? d).split(',').map((s) =&gt; s.trim()).filter(Boolean);
const include = list(mg.endpoints?.web?.exposure?.include, 'health');
const exclude = list(mg.endpoints?.web?.exposure?.exclude, '');
const has = (arr, id) =&gt; arr.includes('*') || arr.includes(id);

function access(id) {
  const own = mg.endpoint?.[id]?.access;
  if (own) return own;
  if (mg.endpoints?.access?.default) return mg.endpoints.access.default;
  return id === 'shutdown' || id === 'heapdump' ? 'none' : 'unrestricted';
}
const open = (id) =&gt; has(include, id) &amp;&amp; !has(exclude, id) &amp;&amp; access(id) !== 'none';

const server = (ids) =&gt; http.createServer((req, res) =&gt; {
  const id = req.url.replace('/actuator/', '');
  res.writeHead(ids.includes(id) &amp;&amp; open(id) ? 200 : 404).end();
});
const listen = (s, port) =&gt; new Promise((ok) =&gt; s.listen(port, '127.0.0.1', ok));
const status = async (port, id) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{port}/actuator/&#36;{id}&#96;)).status;

const split = mg.server?.port !== undefined;
const publicPort = 20350;
const mgmtPort = 20351;
const app = server(split ? [] : IDS);
const mgmt = server(IDS);
try {
  await listen(app, publicPort);
  if (split) await listen(mgmt, mgmtPort);
  console.log('MÔ PHỎNG (không phải Spring Boot thật) — quy tắc theo docs.spring.io/spring-boot, trang Actuator Endpoints');
  console.log(&#96;cấu hình: &#36;{file}&#96;);
  console.log(split ? 'endpoint | cổng công khai | cổng quản trị' : 'endpoint | cổng công khai');
  for (const id of IDS) {
    const cells = [id.padEnd(8), String(await status(publicPort, id)).padEnd(14)];
    if (split) cells.push(String(await status(mgmtPort, id)));
    console.log(cells.join(' | ').trimEnd());
  }
  if (mg.endpoint?.env?.['show-values'] === 'always') console.log('CẢNH BÁO: env.show-values=always — giá trị biến cấu hình không bị che');
} finally {
  app.close();
  mgmt.close();
}</code></pre>
<pre><code class="language-bash">node 06-actuator.mjs application-bad.yml
node 06-actuator.mjs application-fixed.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải Spring Boot thật) — quy tắc theo docs.spring.io/spring-boot, trang Actuator Endpoints
cấu hình: application-bad.yml
endpoint | cổng công khai
health   | 200
info     | 200
env      | 200
mappings | 200
heapdump | 200
shutdown | 404
CẢNH BÁO: env.show-values=always — giá trị biến cấu hình không bị che</div>
<div class="out">MÔ PHỎNG (không phải Spring Boot thật) — quy tắc theo docs.spring.io/spring-boot, trang Actuator Endpoints
cấu hình: application-fixed.yml
endpoint | cổng công khai | cổng quản trị
health   | 404            | 200
info     | 404            | 200
env      | 404            | 404
mappings | 404            | 404
heapdump | 404            | 404
shutdown | 404            | 404</div>
<p>The simulation skips a lot: Spring Security, the <code>.properties</code> format, environment variable overrides, profiles, and <code>health.show-details</code>. A real check must knock on your real application on your own machine:</p>
<pre><code class="language-bash">APP_HOST=127.0.0.1   # round 2: set to the IP of the app machine and run from ANOTHER machine or container
# application port
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:8080/actuator/env
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:8080/actuator/heapdump
# management port (application-fixed.yml moves Actuator here)
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:9090/actuator/env
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:9090/actuator/heapdump</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (no output shown) — on your machine you should see:</strong> no line is 200 when not logged in, on <em>both ports</em> and in <em>both rounds</em> (on the machine, and from outside). 404 means not exposed, 401/403 means blocked, 000 means no connection. If all four lines are 000 on the machine itself, the app may simply not be running: first check that <code>http://127.0.0.1:9090/actuator/health</code> returns 200. With Docker and 9090 not published, hit that port from a container on the same network, using the service name as <code>APP_HOST</code>. <strong>Done when:</strong> no sensitive endpoint returns 200 to a stranger on 8080 or 9090.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Exposure</span><span class="lz-v">List only the names you need; no asterisk.</span></div>
<div class="lz-layer"><span class="lz-k">Access</span><span class="lz-v">Default <code>none</code>, then reopen each endpoint as <code>read-only</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Separate port</span><span class="lz-v"><code>management.server.port</code> differs from the app port and is not published.</span></div>
<div class="lz-layer"><span class="lz-k">Authentication</span><span class="lz-v">Spring Security requires an admin role for everything except health.</span></div>
<div class="lz-layer"><span class="lz-k">Reverse proxy</span><span class="lz-v">nginx does not forward <code>/actuator/</code> from the Internet.</span></div>
</div>
<div class="callout danger"><p><strong>Real incident.</strong> CVE-2022-22947 (1 March 2022): code injection in Spring Cloud Gateway when the Gateway Actuator endpoint is enabled, exposed and <em>unsecured</em>. Fixed in 3.1.1 and 3.0.7. Two conditions at once: a vulnerable library and an open management door.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "SpotBugs is green, so Actuator is safe".</strong> SpotBugs reads bytecode, not <code>application.yml</code> or the environment variables set at deploy time. Configuration needs its own gate: a test that calls the endpoint, or a policy check (chapter 9). DAST (testing the running application) belongs to chapter 6.</p></div>

<h3>Applied to LabFlow: the gate map for the Java backend</h3>
<p><strong>LabFlow</strong> is the running project (lab room booking, equipment loans). Its Spring Boot backend gets these gates:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PR: SpotBugs + Find Security Bugs</div><div class="lz-nsub">Block SQL injection, command injection, SpEL and deserialization patterns. Others only report.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR: behaviour tests (test job)</div><div class="lz-nsub">Send <code>role=ADMIN</code> to PUT /me; call <code>/actuator/env</code> without logging in.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main: CodeQL</div><div class="lz-nsub">Data flow across files (lesson 3.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Release configuration</div><div class="lz-nsub">The prod profile exposes no more than <code>health,info</code>.</div></div></div>
</div>
<p>Box 2 uses the <code>ProfileMassAssignmentTest</code> from "Spring pitfall 3". It runs in the <code>test</code> job of <code>java-sast.yml</code> (<code>mvn verify</code>, without <code>-DskipTests</code>). The <code>test</code> job must also be a required check on <code>main</code>, like <code>spotbugs</code>, or a PR with a red test can still be merged. Check the Actuator part with the curl commands above against the running app.</p>
<p>Spring Security for Actuator (not run in the lesson — needs Spring; the import path of <code>EndpointRequest</code> differs between Boot generations, so let the IDE suggest it):</p>
<pre><code class="language-java">@Bean
@Order(1)
SecurityFilterChain actuator(HttpSecurity http) throws Exception {
    http.securityMatcher(EndpointRequest.toAnyEndpoint())
        .authorizeHttpRequests(r -> r
            .requestMatchers(EndpointRequest.to("health")).permitAll()
            .anyRequest().hasRole("ENDPOINT_ADMIN"))
        .httpBasic(Customizer.withDefaults());
    return http.build();
}
// Remember: you still need another SecurityFilterChain for the rest of the application.</code></pre>
<p>In Docker, do not set <code>management.server.address: 127.0.0.1</code> if another container must read health: that address only listens inside the same container. The simpler way is to publish no <code>ports:</code> entry for the management port in Compose.</p>

<h3>For cuongthai.com: what happens today, and when this is worth it</h3>
<div class="note-ct"><p>cuongthai.com runs an Express + TypeScript backend, not Java, so SpotBugs does not apply; its GitHub Actions currently run only lint and typecheck. The questions of this lesson still apply: does any route take the whole <code>req.body</code> and write it to the database, and is any debug or metrics endpoint reachable from outside? Those are worth checking yourself; this lesson does not claim that system has either problem. One VPS with a deploy script is still enough; a SpotBugs gate pays off once you have real Java code edited by several people, such as an SWP391 team project or a client project.</p></div>

<h3>How companies do it</h3>
<ul>
<li>In your first internship week you may meet a Jenkins or GitLab pipeline that already runs SpotBugs, or an equivalent tool the client requires. Typical tasks: read the report, fix findings, explain why an alert is a false positive.</li>
<li>Turning the gate on for a legacy project: do not block all old debt at once. Set a baseline (see <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>), block new serious findings, report the rest.</li>
<li>Exceptions have an approver, a reason and a deadline. The security champion (the team's security contact) reviews the exclude file regularly.</li>
<li>Clients often ask for evidence: keep the report as an artifact of every build.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>Intern/fresher — "How is SpotBugs different from Semgrep, and why must you build first?"</strong> Sample: SpotBugs analyses bytecode so it needs <code>.class</code> files; Find Security Bugs adds security patterns; Semgrep matches patterns on source code. Follow-up: "What is good about bytecode?" — syntax shortcuts have become concrete calls. Common mistake: saying SpotBugs runs the application.</p>
<p><strong>Intern/fresher — "What is mass assignment and how do you stop it?"</strong> Sample: the framework binds parameters to same-named fields; use a DTO or an allow-list. Follow-up: "Why not a block-list?" — fields added later are allowed by default. Common mistake: "just hide that box in the UI".</p>
<p><strong>1–2 years — "Why is casting after readObject not enough?"</strong> Sample: code in <code>readObject</code> runs before the cast. Follow-up: "What if you must keep that format?" — allow-list filter, size limits, authenticate the source, a plan to move to JSON. Common mistake: treating the filter as fully safe.</p>
<p><strong>3+ years — "How would you add SAST to an old Java repository with hundreds of findings?"</strong> Sample: measure first, block new ones, group by risk, assign owners and deadlines, track the trend. Follow-up: "How do you know the gate works?" — plant a deliberate bug on a test branch. Common mistake: blocking everything until the team switches it off.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the files above, run <code>node 02-scan.mjs vuln</code> and then <code>node 02-scan.mjs fixed</code>.</li>
<li>In <code>java/vuln/BookingDao.java</code>, replace <code>executeQuery(where(user))</code> with a concatenation written directly inside <code>findByOwner</code>, and rescan.</li>
<li>In <code>java/demo/Deser.java</code>, remove <code>;!*</code> from the filter string and run <code>node 03-java-demo.mjs Deser</code>.</li>
<li>In <code>actuator/application-bad.yml</code>, add <code>exclude: env,mappings</code> under <code>include</code>, run <code>06-actuator.mjs</code> again and ask: which door is still open?</li>
</ol><p><strong>Done when:</strong> step 2 reports 5 findings (now including <code>findByOwner</code>); in step 3 the "!! CleanupTask.readObject" line also appears under case 3; in step 4 <code>env</code> and <code>mappings</code> turn 404 but <code>heapdump</code> stays 200 — proof that a block-list leaves gaps.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bytecode</span><span class="v">The content of <code>.class</code> files that the Java virtual machine runs.</span></div>
<div class="kv"><span class="k">Bug pattern</span><span class="v">A code shape the tool knows to be suspicious.</span></div>
<div class="kv"><span class="k">Deserialization</span><span class="v">Rebuilding an object from bytes.</span></div>
<div class="kv"><span class="k">Gadget</span><span class="v">An existing class whose construction has side effects.</span></div>
<div class="kv"><span class="k">SpEL</span><span class="v">Expressions in strings, evaluated at run time.</span></div>
<div class="kv"><span class="k">Mass assignment</span><span class="v">A request writes to fields never meant to be open.</span></div>
<div class="kv"><span class="k">DTO</span><span class="v">An object holding only the fields allowed in or out.</span></div>
<div class="kv"><span class="k">Actuator</span><span class="v">The door for inspecting and controlling a Spring Boot app.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>SpotBugs reads bytecode; Find Security Bugs adds security patterns; the code must compile first.</li>
<li>Wire it with the <code>check</code> goal (Maven) or <code>spotbugsMain</code> (Gradle), block the serious group, keep exceptions narrow.</li>
<li>Deserialization runs code before you can check the type; best not to use it on unknown data.</li>
<li>Never turn a user string into a SpEL expression; never bind a request to an entity.</li>
<li>Actuator safety comes in layers: little exposure, little access, separate port, authentication, proxy block.</li>
<li>A green scanner does not prove the absence of bugs: configuration and libraries need other gates.</li>
</ul>
<a class="link-card" href="https://find-sec-bugs.github.io/bugs.htm" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">Find Security Bugs — Bug Patterns</span><span class="lc-sub">What each pattern code means, with vulnerable and fixed Java examples. Look up the code your report shows.</span></span>
</a>
<a class="link-card" href="https://spotbugs.github.io/spotbugs-maven-plugin/spotbugs-mojo.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">SpotBugs Maven Plugin — spotbugs goal</span><span class="lc-sub">Every parameter: effort, threshold, filter files, plugins, sarifOutput.</span></span>
</a>
<a class="link-card" href="https://github.com/spotbugs/spotbugs-gradle-plugin" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">SpotBugs Gradle Plugin</span><span class="lc-sub">Kotlin and Groovy DSL, task names and report settings.</span></span>
</a>
<a class="link-card" href="https://spotbugs.readthedocs.io/en/stable/filter.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">SpotBugs — Filter file</span><span class="lc-sub">How Match, Class, Method and Bug combine, so an exclusion stays narrow.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/core/java-serialization-filters.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Java 21 — Serialization Filtering</span><span class="lc-sub">The official guide to ObjectInputFilter and jdk.serialFilter.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Deserialization Cheat Sheet</span><span class="lc-sub">Why data formats beat native serialization, and what a filter cannot do.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Mass Assignment Cheat Sheet</span><span class="lc-sub">DTOs and allow-lists, with examples in several frameworks.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-framework/reference/core/expressions/evaluation.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring — SpEL EvaluationContext</span><span class="lc-sub">StandardEvaluationContext against SimpleEvaluationContext.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-data-binding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring — Data Binding and model design</span><span class="lc-sub">The Spring team's own advice on binding untrusted input.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/actuator/endpoints.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Spring Boot — Actuator Endpoints</span><span class="lc-sub">Exposure, access levels, sanitization and how to secure endpoints.</span></span>
</a>
<a class="link-card" href="https://spring.io/security/cve-2022-22963" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2022-22963 — Spring Cloud Function</span><span class="lc-sub">Official advisory: remote code execution through a malicious SpEL expression.</span></span>
</a>
<a class="link-card" href="https://spring.io/security/cve-2022-22965" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2022-22965 — Spring Framework data binding</span><span class="lc-sub">Official advisory with the exact conditions and fixed versions.</span></span>
</a>
<a class="link-card" href="https://spring.io/security/cve-2022-22947" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2022-22947 — Spring Cloud Gateway</span><span class="lc-sub">Official advisory: code injection when the Gateway Actuator endpoint is exposed and unsecured.</span></span>
</a>
<a class="link-card" href="https://github.blog/news-insights/the-library/public-key-security-vulnerability-and-mitigation/" target="_blank" rel="noopener">
  <span class="lc-ico">🗞</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog — Public Key Security Vulnerability (2012)</span><span class="lc-sub">GitHub's own write-up of a mass assignment incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · SAST cho Java và Spring</span>
<h2>Máy quét Java đọc được mã đã biên dịch, nhưng không đọc hộ bạn tệp cấu hình Spring</h2>
<p class="lead">SpotBugs và Find Security Bugs bắt được gì trong dự án Java, gắn vào Maven/Gradle thế nào để chặn PR, và ba bẫy của Spring (giải tuần tự hoá, SpEL, gán hàng loạt) cùng Actuator phơi ra trông ra sao? Học xong bạn dựng được cổng SAST cho backend Java của LabFlow và nói được máy quét <em>không</em> thấy gì.</p>

<h3>SpotBugs đọc bytecode, Find Security Bugs thêm con mắt bảo mật</h3>
<p><strong>Bytecode</strong> (mã trung gian) là thứ <code>javac</code> sinh ra trong tệp <code>.class</code> để máy ảo Java chạy. <strong>SpotBugs</strong> là công cụ phân tích tĩnh (đọc mà không chạy ứng dụng) làm việc trên chính bytecode đó. <strong>Find Security Bugs</strong> là một plugin (phần gắn thêm) của SpotBugs, bổ sung các <strong>bug pattern</strong> (mẫu lỗi) về bảo mật cho ứng dụng Java.</p>
<p>Liên tưởng: Semgrep ở <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">bài 3.2</a> giống thầy đọc bản thảo viết tay. SpotBugs giống thợ kiểm bản đã in: chữ viết tắt, đường tắt cú pháp đã được dịch hết ra lời gọi cụ thể. Đổi lại, phải <strong>in xong</strong> (biên dịch được) thì mới kiểm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">javac</span><span class="lz-d">Maven hoặc Gradle biên dịch <code>.java</code> thành <code>.class</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">SpotBugs + Find Security Bugs</span><span class="lz-d">Đọc bytecode, đối chiếu với các mẫu lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lọc</span><span class="lz-d">Tệp loại trừ bỏ các ngoại lệ đã được duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cổng</span><span class="lz-d">Còn lỗi ở ngưỡng đã chọn thì build đỏ.</span></div>
</div>
<p>Bạn cần JDK 17 trở lên (để chạy cả plugin Maven thật) và Node.js 22 trở lên. Công cụ cơ bản đã dựng ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Tạo thư mục <code>java-sast/</code>, bên trong có <code>java/vuln/</code>, <code>java/fixed/</code>, <code>java/demo/</code>, <code>actuator/</code>, <code>ci/</code>. Mã có lỗi trong bài chỉ chạy trên máy của bạn.</p>
<p><code>java/vuln/BookingDao.java</code> — phần truy cập dữ liệu đặt phòng của LabFlow, cố ý nối chuỗi vào SQL:</p>
<pre><code class="language-java">import java.sql.*;

public class BookingDao {
    public ResultSet findByRoom(Connection db, String room) throws SQLException {
        Statement st = db.createStatement();
        return st.executeQuery("SELECT * FROM booking WHERE room = '" + room + "'");
    }

    private String where(String user) {
        return "SELECT * FROM booking WHERE owner = '" + user + "'";
    }

    public ResultSet findByOwner(Connection db, String user) throws SQLException {
        return db.createStatement().executeQuery(where(user));
    }
}</code></pre>
<p><code>java/vuln/ImportService.java</code> — nhập dữ liệu và sinh mã đặt lại mật khẩu:</p>
<pre><code class="language-java">import java.io.*;
import java.util.Random;

public class ImportService {
    public Object importBooking(InputStream body) throws IOException, ClassNotFoundException {
        return new ObjectInputStream(body).readObject();
    }

    public String resetToken() {
        return Long.toHexString(new Random().nextLong());
    }
}</code></pre>

<p><code>java/vuln/SeedData.java</code> — chọn một phòng ngẫu nhiên khi tạo dữ liệu mẫu. Nó cũng dùng số đoán được, nhưng ở đây điều đó không hại ai:</p>
<pre><code class="language-java">import java.util.List;

public class SeedData {
    // Chỉ chọn phòng cho dữ liệu mẫu; không có gì bí mật dựa vào số này
    public String randomRoom() {
        var rooms = List.of("A101", "A102", "B201");
        return rooms.get((int) (Math.random() * rooms.size()));
    }
}</code></pre>

<h3>Nhìn tận mắt thứ máy quét nhìn</h3>
<p>Công cụ <code>javap</code> đi kèm JDK in bytecode ra chữ. Kịch bản sau biên dịch hai bản <code>BookingDao</code> rồi chỉ giữ lại các dòng lời gọi. Lưu thành <code>01-bytecode.mjs</code>. Nếu <code>javac</code> chưa có trong PATH, đặt biến <code>JAVA_HOME</code>.</p>
<pre><code class="language-javascript">// Biên dịch bằng javac thật rồi xem bytecode bằng javap thật.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const here = import.meta.dirname;
const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') + path.sep : '';
const run = (tool, args) =&gt; execFileSync(bin + tool, args, { cwd: here, encoding: 'utf8' }).replace(/&#92;r/g, '');

for (const dir of ['vuln', 'fixed']) {
  run('javac', ['-d', &#96;build/&#36;{dir}&#96;, &#96;java/&#36;{dir}/BookingDao.java&#96;]);
  const asm = run('javap', ['-c', '-p', &#96;build/&#36;{dir}/BookingDao.class&#96;]);
  const method = asm.split('findByRoom(')[1].split('&#92;n&#92;n')[0];
  console.log(&#96;# &#36;{dir}: BookingDao.findByRoom&#96;);
  for (const line of method.split('&#92;n')) {
    const call = line.match(/(invoke&#92;w+)&#92;s.*&#92;/&#92;/ (?:&#92;w+ )?(.*)$/);
    if (call) console.log(&#96;  &#36;{call[1].padEnd(15)} &#36;{call[2].split(':(')[0]}&#96;);
  }
}</code></pre>
<p>Bản sửa <code>java/fixed/BookingDao.java</code> dùng <strong>PreparedStatement</strong> (câu lệnh chuẩn bị sẵn, giá trị đi riêng khỏi chữ SQL):</p>
<pre><code class="language-java">import java.sql.*;

public class BookingDao {
    public ResultSet findByRoom(Connection db, String room) throws SQLException {
        PreparedStatement st = db.prepareStatement("SELECT * FROM booking WHERE room = ?");
        st.setString(1, room);
        return st.executeQuery();
    }

    public ResultSet findByOwner(Connection db, String user) throws SQLException {
        PreparedStatement st = db.prepareStatement("SELECT * FROM booking WHERE owner = ?");
        st.setString(1, user);
        return st.executeQuery();
    }
}</code></pre>
<pre><code class="language-bash">node 01-bytecode.mjs</code></pre>
<div class="out"># vuln: BookingDao.findByRoom
  invokeinterface java/sql/Connection.createStatement
  invokedynamic   #0:makeConcatWithConstants
  invokeinterface java/sql/Statement.executeQuery
# fixed: BookingDao.findByRoom
  invokeinterface java/sql/Connection.prepareStatement
  invokeinterface java/sql/PreparedStatement.setString
  invokeinterface java/sql/PreparedStatement.executeQuery</div>
<p>Đọc ba dòng đầu: tạo <code>Statement</code>, <strong>nối chuỗi</strong> (<code>makeConcatWithConstants</code>, cách Java đời mới dịch phép <code>+</code>), rồi đem chuỗi đó đi <code>executeQuery</code>. Bản sửa không còn bước nối. Máy quét bytecode tìm đúng những "dấu chân" như vậy.</p>

<h3>Tự viết một máy quét bytecode tí hon</h3>
<p>Để hiểu cách nó hoạt động, ta viết bản mô phỏng ba quy tắc. Nó <strong>không phải</strong> SpotBugs: SpotBugs thật theo dõi luồng giá trị, còn bản này chỉ xem thứ tự lời gọi trong một phương thức. Lưu thành <code>02-scan.mjs</code>.</p>
<pre><code class="language-javascript">// MÔ PHỎNG máy quét bytecode: đọc output của javap, áp ba quy tắc đơn giản.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') + path.sep : '';
const run = (tool, args) =&gt; execFileSync(bin + tool, args, { cwd: here, encoding: 'utf8' }).replace(/&#92;r/g, '');
const dir = process.argv[2] ?? 'vuln';

fs.rmSync(path.join(here, 'build', dir), { recursive: true, force: true });
const sources = fs.readdirSync(path.join(here, 'java', dir)).sort().map((f) =&gt; &#96;java/&#36;{dir}/&#36;{f}&#96;);
run('javac', ['-d', &#96;build/&#36;{dir}&#96;, ...sources]);

const findings = [];
const classes = fs.readdirSync(path.join(here, 'build', dir)).filter((f) =&gt; f.endsWith('.class')).sort();
for (const file of classes) {
  const asm = run('javap', ['-c', '-p', &#96;build/&#36;{dir}/&#36;{file}&#96;]);
  for (const block of asm.split('&#92;n&#92;n')) {
    const name = block.match(/(&#92;w+)&#92;(.*&#92;)(?: throws .*)?;&#92;n&#92;s+Code:/)?.[1];
    if (!name) continue;
    const report = (rule) =&gt; findings.push({ rule, cls: file.replace('.class', ''), method: name });
    const concat = block.indexOf('makeConcatWithConstants');
    const exec = block.search(/Statement&#92;.execute&#92;w*:&#92;(Ljava&#92;/lang&#92;/String;/);
    if (concat &gt;= 0 &amp;&amp; exec &gt; concat) report('SQL_INJECTION_JDBC');
    if (block.includes('java/io/ObjectInputStream.readObject')) report('OBJECT_DESERIALIZATION');
    if (block.includes('class java/util/Random') || block.includes('java/lang/Math.random')) report('PREDICTABLE_RANDOM');
  }
}

console.log('MÔ PHỎNG (không phải SpotBugs/Find Security Bugs thật) — tên mẫu lỗi theo find-sec-bugs.github.io/bugs.htm');
console.log(&#96;quét build/&#36;{dir}: &#36;{classes.length} tệp .class, &#36;{findings.length} phát hiện&#96;);
for (const f of findings) console.log(&#96;  &#36;{f.rule.padEnd(24)} &#36;{f.cls}.&#36;{f.method}&#96;);
if (dir === 'vuln') fs.writeFileSync(path.join(here, 'findings.json'), JSON.stringify(findings, null, 2) + '&#92;n');
process.exitCode = findings.length ? 1 : 0;</code></pre>
<p>Bản sửa <code>java/fixed/ImportService.java</code> bỏ hẳn giải tuần tự hoá và dùng <code>SecureRandom</code> (bộ sinh số ngẫu nhiên cho mục đích bảo mật):</p>
<pre><code class="language-java">import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

public class ImportService {
    private static final SecureRandom RANDOM = new SecureRandom();

    public record BookingInput(String room, int hours) {}

    public BookingInput importBooking(InputStream body) throws IOException {
        String[] parts = new String(body.readNBytes(200), StandardCharsets.UTF_8).split(",");
        return new BookingInput(parts[0], Integer.parseInt(parts[1].trim()));
    }

    public String resetToken() {
        return Long.toHexString(RANDOM.nextLong());
    }
}</code></pre>
<pre><code class="language-bash">node 02-scan.mjs vuln;  echo "mã thoát: $?"
node 02-scan.mjs fixed; echo "mã thoát: $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải SpotBugs/Find Security Bugs thật) — tên mẫu lỗi theo find-sec-bugs.github.io/bugs.htm
quét build/vuln: 3 tệp .class, 4 phát hiện
  SQL_INJECTION_JDBC       BookingDao.findByRoom
  OBJECT_DESERIALIZATION   ImportService.importBooking
  PREDICTABLE_RANDOM       ImportService.resetToken
  PREDICTABLE_RANDOM       SeedData.randomRoom
mã thoát: 1</div>
<div class="out">MÔ PHỎNG (không phải SpotBugs/Find Security Bugs thật) — tên mẫu lỗi theo find-sec-bugs.github.io/bugs.htm
quét build/fixed: 3 tệp .class, 0 phát hiện
mã thoát: 0</div>
<p><code>SeedData</code> không có bản sửa trong <code>fixed/</code>; nó là ví dụ cho mục ngoại lệ bên dưới. Vòng quen thuộc: phát hiện → vá → quét lại sạch. Nhưng hãy đếm kỹ. <code>BookingDao.findByOwner</code> cũng tiêm được SQL mà <strong>không có</strong> trong danh sách. Chuỗi được nối ở hàm phụ <code>where()</code>, còn máy tí hon chỉ nhìn trong một phương thức. Đó là <strong>false negative</strong> (âm tính giả: có lỗi mà máy im). Công cụ thật thông minh hơn nhiều, nhưng cũng có giới hạn của nó, nên đừng đọc "0 cảnh báo" thành "không có lỗi".</p>
<table><thead><tr><th>Mã mẫu lỗi</th><th>Nghĩa</th><th>Cách vá thường gặp</th></tr></thead><tbody>
<tr><td><code>SQL_INJECTION_JDBC</code></td><td>Có thể tiêm SQL qua JDBC</td><td>Tham số <code>?</code></td></tr>
<tr><td><code>SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE</code> (của SpotBugs lõi)</td><td>Chuỗi ghép động đưa vào execute</td><td>PreparedStatement</td></tr>
<tr><td><code>COMMAND_INJECTION</code></td><td>Dữ liệu ngoài đi vào lệnh hệ điều hành</td><td>Tránh gọi shell; danh sách cho phép</td></tr>
<tr><td><code>PATH_TRAVERSAL_IN</code></td><td>Tên tệp đọc lấy từ đầu vào</td><td>Chuẩn hoá đường dẫn, khoá trong thư mục gốc</td></tr>
<tr><td><code>OBJECT_DESERIALIZATION</code></td><td>Có giải tuần tự hoá đối tượng</td><td>Đổi sang JSON; nếu buộc phải giữ thì lọc lớp</td></tr>
<tr><td><code>SPEL_INJECTION</code></td><td>Biểu thức Spring ghép từ giá trị động</td><td>Không nhận biểu thức từ người dùng</td></tr>
<tr><td><code>ENTITY_MASS_ASSIGNMENT</code></td><td>Gán hàng loạt vào thực thể</td><td>DTO</td></tr>
<tr><td><code>PREDICTABLE_RANDOM</code></td><td>Số ngẫu nhiên đoán được</td><td><code>SecureRandom</code></td></tr>
<tr><td><code>SPRING_CSRF_PROTECTION_DISABLED</code></td><td>Tắt chống CSRF của Spring Security</td><td>Xem lại: ứng dụng dùng cookie thì đừng tắt</td></tr>
</tbody></table>
<div class="callout warn"><p>Một số mẫu là <strong>lời nhắc đi xem</strong> chứ chưa phải lỗi. Ví dụ <code>SPRING_ENDPOINT</code> chỉ báo "đây là một Spring controller". Nếu cho nó chặn merge, mọi PR thêm API đều đỏ.</p></div>

<h3>Tích hợp Maven: một khối trong pom.xml</h3>
<p>Dán khối sau vào <code>&lt;build&gt;&lt;plugins&gt;</code> của <code>pom.xml</code> (phiên bản đọc trên trang chính thức ngày 08/12/2026, hãy kiểm lại bản mới).</p>
<pre><code class="language-text">&lt;plugin&gt;
  &lt;groupId&gt;com.github.spotbugs&lt;/groupId&gt;
  &lt;artifactId&gt;spotbugs-maven-plugin&lt;/artifactId&gt;
  &lt;version&gt;4.10.5.0&lt;/version&gt;
  &lt;configuration&gt;
    &lt;effort&gt;Max&lt;/effort&gt;
    &lt;threshold&gt;Medium&lt;/threshold&gt;
    &lt;failOnError&gt;true&lt;/failOnError&gt;
    &lt;excludeFilterFile&gt;spotbugs-exclude.xml&lt;/excludeFilterFile&gt;
    &lt;plugins&gt;
      &lt;plugin&gt;
        &lt;groupId&gt;com.h3xstream.findsecbugs&lt;/groupId&gt;
        &lt;artifactId&gt;findsecbugs-plugin&lt;/artifactId&gt;
        &lt;version&gt;1.14.0&lt;/version&gt;
      &lt;/plugin&gt;
    &lt;/plugins&gt;
  &lt;/configuration&gt;
  &lt;executions&gt;
    &lt;execution&gt;
      &lt;goals&gt;
        &lt;goal&gt;check&lt;/goal&gt;
      &lt;/goals&gt;
    &lt;/execution&gt;
  &lt;/executions&gt;
&lt;/plugin&gt;</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">effort (công sức phân tích)</span><span class="v"><code>Max</code> đào sâu hơn, tốn thời gian và bộ nhớ hơn.</span></div>
<div class="kv"><span class="k">threshold (ngưỡng độ tin cậy)</span><span class="v">Chỉ báo từ mức tin cậy này trở lên; <code>Low</code> thì nhiều nhiễu hơn.</span></div>
<div class="kv"><span class="k">plugins (phần gắn thêm)</span><span class="v">Nơi khai Find Security Bugs. Quên khối này thì chỉ còn SpotBugs lõi.</span></div>
<div class="kv"><span class="k">goal check (đích kiểm)</span><span class="v">Mặc định chạy ở pha <code>verify</code> và làm build hỏng khi có vi phạm.</span></div>
<div class="kv"><span class="k">excludeFilterFile (tệp loại trừ)</span><span class="v">Danh sách ngoại lệ, nằm trong Git để ai sửa cũng bị review.</span></div>
</div>
<p>Muốn đưa kết quả lên tab Security như <a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">bài 3.3</a>, plugin có tham số <code>sarifOutput</code> (mặc định <code>false</code>). Bật lên rồi xem tên tệp thật trong <code>target/</code> trước khi viết bước tải lên.</p>
<pre><code class="language-bash">mvn -B -ntp verify            # biên dịch, test, rồi spotbugs:check
mvn spotbugs:gui              # mở giao diện xem từng phát hiện</code></pre>
<div class="callout warn"><p><strong>Không in output trong bài — trên máy bạn, cần thấy:</strong> log có bước của <code>spotbugs-maven-plugin</code>; với mã ở <code>java/vuln/</code> đặt vào <code>src/main/java</code>, build thất bại và báo cáo <code>target/spotbugsXml.xml</code> chứa mã mẫu lỗi. <strong>Đạt khi:</strong> bạn tìm được ít nhất một phát hiện về SQL ở <code>BookingDao</code>, và sau khi chép bản <code>fixed</code> thì phát hiện đó biến mất. Build có thể vẫn đỏ vì phát hiện khác của SpotBugs lõi (ví dụ chưa đóng <code>Statement</code>): đọc từng cái, đừng vội loại trừ.</p></div>

<p>Hai lưu ý trước khi chạy. Một: chép <code>ci/spotbugs-exclude.xml</code> (mục "Cổng trong CI" bên dưới) vào cạnh <code>pom.xml</code>. Hai: khối trên chặn <em>mọi</em> phát hiện đạt ngưỡng, hợp với dự án mới. Muốn chỉ chặn nhóm nghiêm trọng, thêm <code>&lt;includeFilterFile&gt;spotbugs-include.xml&lt;/includeFilterFile&gt;</code> vào <code>&lt;configuration&gt;</code> với tệp sau (nhiều <code>&lt;Match&gt;</code> là "hoặc"):</p>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;FindBugsFilter&gt;
  &lt;Match&gt;&lt;Bug pattern="SQL_INJECTION_JDBC"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="SQL_NONCONSTANT_STRING_PASSED_TO_EXECUTE"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="COMMAND_INJECTION"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="SPEL_INJECTION"/&gt;&lt;/Match&gt;
  &lt;Match&gt;&lt;Bug pattern="OBJECT_DESERIALIZATION"/&gt;&lt;/Match&gt;
&lt;/FindBugsFilter&gt;</code></pre>
<p>Cái giá: báo cáo của lượt này cũng chỉ còn các mẫu đó. Muốn xem phần còn lại như cảnh báo thì chạy thêm một lượt báo cáo không có tệp include và không cho nó chặn.</p>
<p>Danh sách trên chỉ là mức tối thiểu. Nó không có <code>ENTITY_MASS_ASSIGNMENT</code>, <code>ENTITY_LEAK</code> hay <code>PREDICTABLE_RANDOM</code>: khi dùng tệp này, ba loại đó không chặn build và cũng không hiện trong báo cáo của lượt này. Muốn chặn loại nào thì thêm một <code>&lt;Match&gt;</code> cho loại đó.</p>

<h3>Tích hợp Gradle</h3>
<p>Bản Kotlin DSL (cú pháp cấu hình viết bằng Kotlin). Các dòng <code>import</code> phải nằm đầu tệp.</p>
<pre><code class="language-text">import com.github.spotbugs.snom.Confidence
import com.github.spotbugs.snom.Effort

plugins {
    java
    id("com.github.spotbugs") version "6.5.15"
}

dependencies {
    spotbugsPlugins("com.h3xstream.findsecbugs:findsecbugs-plugin:1.14.0")
}

spotbugs {
    toolVersion = "4.10.5"
    effort = Effort.MAX
    reportLevel = Confidence.DEFAULT
    excludeFilter = file("spotbugs-exclude.xml")
    ignoreFailures = false
}

tasks.spotbugsMain {
    reports.create("html") {
        required = true
    }
}</code></pre>
<pre><code class="language-bash">./gradlew check               # check phụ thuộc spotbugsMain và spotbugsTest</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Gradle) — trên máy bạn, cần thấy:</strong> task <code>spotbugsMain</code> chạy sau khi biên dịch, báo cáo HTML nằm dưới <code>build/reports/</code>, và build đỏ khi còn vi phạm vì <code>ignoreFailures = false</code>. <strong>Đạt khi:</strong> mở được báo cáo và thấy mã mẫu lỗi.</p></div>

<h3>Cổng trong CI và ngoại lệ không mục ruỗng</h3>
<p>Workflow dưới đây (tệp <code>ci/java-sast.yml</code>, đặt vào <code>.github/workflows/</code>) ghim action theo SHA và giữ báo cáo cả khi cổng đỏ nhờ <code>if: always()</code>.</p>
<pre><code class="language-yaml">name: java-sast
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  spotbugs:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Compile and run SpotBugs
        run: mvn -B -ntp verify -DskipTests
      - name: Keep the report even when the gate fails
        if: always()
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: spotbugs-report
          path: target/spotbugsXml.xml
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - name: Run the tests
        run: mvn -B -ntp verify -Dspotbugs.skip=true</code></pre>
<p>Tệp có hai job: <code>spotbugs</code> chạy cổng SAST (bỏ test cho nhanh), còn <code>test</code> chạy <code>mvn verify</code> <strong>không có</strong> <code>-DskipTests</code>, nên các test hành vi chạy ở đây (<code>-Dspotbugs.skip=true</code> để không quét lần hai).</p>
<p><strong>Job đỏ chưa chặn được merge.</strong> Mặc định GitHub vẫn cho bấm Merge khi check hỏng. Muốn chặn thật:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cho workflow chạy một lần</span><span class="lz-d">Để GitHub biết tên hai check <code>spotbugs</code> và <code>test</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt luật cho main</span><span class="lz-d">Settings → Rules → Rulesets (hoặc Branches → branch protection), bật "Require status checks to pass", thêm <code>spotbugs</code> và <code>test</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thử bằng PR cấy lỗi</span><span class="lz-d">Nhánh thử nối chuỗi vào SQL, mở PR.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhìn nút Merge</span><span class="lz-d">Check đỏ và nút Merge bị khoá thì cổng mới có thật. Đóng PR, không merge.</span></div>
</div>
<p>Kiểm thêm danh sách được phép bỏ qua luật (bypass): quản trị viên có thể vẫn merge được. Repo riêng tư cần gói GitHub có hỗ trợ tính năng này.</p>
<p>Kịch bản kiểm cú pháp của bài đã đọc các tệp cấu hình bằng <code>xmllint</code>, <code>js-yaml</code> và <code>actionlint</code> (không kiểm tệp Gradle):</p>
<div class="out">xmllint ok     ci/pom-spotbugs.xml
xmllint ok     ci/spotbugs-exclude.xml
xmllint ok     ci/spotbugs-exclude-rong.xml
xmllint ok     ci/spotbugs-include.xml
js-yaml ok     ci/java-sast.yml: name, on, permissions, jobs
js-yaml ok     actuator/application-bad.yml: management
js-yaml ok     actuator/application-fixed.yml: management
actionlint ok  ci/java-sast.yml (số dòng cảnh báo: 0)</div>
<p>Khi một phát hiện được chấp nhận tạm, ghi nó vào tệp loại trừ. Quy tắc: <strong>mọi điều kiện trong một <code>&lt;Match&gt;</code> phải cùng đúng</strong>. Viết càng ít điều kiện thì che càng rộng. Hai tệp để so:</p>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;FindBugsFilter&gt;
  &lt;!-- LAB-142: chọn phòng cho dữ liệu mẫu, không liên quan bảo mật, hết hạn rà lại 2027-03-01 --&gt;
  &lt;Match&gt;
    &lt;Class name="SeedData"/&gt;
    &lt;Method name="randomRoom"/&gt;
    &lt;Bug pattern="PREDICTABLE_RANDOM"/&gt;
  &lt;/Match&gt;
&lt;/FindBugsFilter&gt;</code></pre>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;FindBugsFilter&gt;
  &lt;Match&gt;
    &lt;Class name="ImportService"/&gt;
  &lt;/Match&gt;
&lt;/FindBugsFilter&gt;</code></pre>
<p>Hai phát hiện <code>PREDICTABLE_RANDOM</code> cùng mã nhưng xử khác nhau:</p>
<table><thead><tr><th>Phương thức</th><th>Số đó dùng làm gì</th><th>Xử lý</th></tr></thead><tbody>
<tr><td><code>SeedData.randomRoom</code></td><td>Chọn phòng cho dữ liệu mẫu</td><td>Được ghi ngoại lệ hẹp</td></tr>
<tr><td><code>ImportService.resetToken</code></td><td>Mã đặt lại mật khẩu</td><td><strong>Phải vá</strong> bằng <code>SecureRandom</code></td></tr>
</tbody></table>
<div class="callout danger"><p><strong>KHÔNG được loại trừ <code>resetToken</code> ngoài đời.</strong> Mã đặt lại mật khẩu đoán được thì kẻ xấu chiếm được tài khoản. Trước khi duyệt một ngoại lệ, hãy hỏi: giá trị này có bảo vệ thứ gì không?</p></div>
<p><code>07-filter.mjs</code> áp hai tệp này lên danh sách phát hiện mà <code>02-scan.mjs vuln</code> đã ghi ra <code>findings.json</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG bộ lọc loại trừ: mọi điều kiện trong một &lt;Match&gt; phải cùng đúng (AND).
// Chỉ hiểu Class, Method, Bug pattern; không phải bộ đọc XML đầy đủ.
import fs from 'node:fs';
import path from 'node:path';

const here = import.meta.dirname;
const findings = JSON.parse(fs.readFileSync(path.join(here, 'findings.json'), 'utf8'));
console.log('MÔ PHỎNG (không phải SpotBugs thật) — quy tắc theo spotbugs.readthedocs.io, trang Filter file');

for (const file of ['spotbugs-exclude.xml', 'spotbugs-exclude-rong.xml']) {
  const xml = fs.readFileSync(path.join(here, 'ci', file), 'utf8').replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '');
  const matches = [...xml.matchAll(/&lt;Match&gt;([&#92;s&#92;S]*?)&lt;&#92;/Match&gt;/g)].map(([, body]) =&gt; ({
    cls: body.match(/&lt;Class name="([^"]+)"/)?.[1],
    method: body.match(/&lt;Method name="([^"]+)"/)?.[1],
    rule: body.match(/&lt;Bug pattern="([^"]+)"/)?.[1],
  }));
  const hidden = (f) =&gt; matches.some((m) =&gt; ['cls', 'method', 'rule'].every((k) =&gt; !m[k] || m[k] === f[k]));
  console.log(&#96;&#36;{file}: ẩn &#36;{findings.filter(hidden).length}, còn &#36;{findings.filter((f) =&gt; !hidden(f)).length}&#96;);
  for (const f of findings.filter(hidden)) console.log(&#96;  ẩn: &#36;{f.rule} &#36;{f.cls}.&#36;{f.method}&#96;);
}</code></pre>
<pre><code class="language-bash">node 07-filter.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải SpotBugs thật) — quy tắc theo spotbugs.readthedocs.io, trang Filter file
spotbugs-exclude.xml: ẩn 1, còn 3
  ẩn: PREDICTABLE_RANDOM SeedData.randomRoom
spotbugs-exclude-rong.xml: ẩn 2, còn 2
  ẩn: OBJECT_DESERIALIZATION ImportService.importBooking
  ẩn: PREDICTABLE_RANDOM ImportService.resetToken</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — loại trừ theo mỗi tên lớp.</strong> Tệp "rộng" chỉ ghi <code>Class</code>, nên nuốt luôn cảnh báo giải tuần tự hoá và cả mã đặt lại mật khẩu đoán được trong cùng lớp, kể cả lỗi người khác thêm vào năm sau. Luôn ghi đủ lớp + phương thức + mã mẫu, kèm mã ticket và hạn rà lại. Cách quản ngoại lệ lâu dài là chủ đề của <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">bài 3.5</a>.</p></div>

<h3>Bẫy Spring 1: giải tuần tự hoá dữ liệu không tin cậy</h3>
<p><strong>Serialization</strong> (tuần tự hoá) biến đối tượng thành byte; <strong>deserialization</strong> (giải tuần tự hoá) dựng lại. Liên tưởng: nhận một thùng đồ lắp sẵn có kèm công tắc tự bật. Bạn tưởng trong đó là cái ghế, mở ra thì công tắc đã bật trước khi bạn kịp nhìn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bảo mật web 6.3</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core 5.2</a>: dựng đối tượng từ byte của người lạ là nguy hiểm, vì dữ liệu có quyền chọn lớp nào được tạo. Ở đây ta xem thứ tự sự việc trong JDK và cách đặt cổng cho nó.</p></div>
<p><code>java/demo/Deser.java</code> chỉ chứa lớp "gadget" (lớp bị lợi dụng) vô hại do ta tự viết:</p>
<pre><code class="language-java">import java.io.*;

public class Deser {
    // Kiểu dữ liệu server MONG nhận
    record Booking(String room, int hours) implements Serializable {}

    // Một lớp khác tình cờ có trong classpath. readObject của nó LÀM VIỆC.
    // Ở đây chỉ in ra; ngoài đời đó có thể là ghi tệp, mở kết nối, chạy lệnh.
    static class CleanupTask implements Serializable {
        String folder = "/data/uploads";

        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            System.out.println("    !! CleanupTask.readObject chạy: sẽ xoá " + folder + " (giả lập)");
        }
    }

    static byte[] serialize(Object o) throws IOException {
        var bytes = new ByteArrayOutputStream();
        try (var out = new ObjectOutputStream(bytes)) {
            out.writeObject(o);
        }
        return bytes.toByteArray();
    }

    static void receive(byte[] body, ObjectInputFilter filter) {
        try (var in = new ObjectInputStream(new ByteArrayInputStream(body))) {
            if (filter != null) in.setObjectInputFilter(filter);
            Booking b = (Booking) in.readObject();
            System.out.println("    nhận: " + b);
        } catch (ClassCastException e) {
            System.out.println("    ClassCastException (ép kiểu hỏng, nhưng đã muộn)");
        } catch (InvalidClassException e) {
            System.out.println("    InvalidClassException: " + e.getMessage());
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("    lỗi khác: " + e);
        }
    }

    public static void main(String[] args) throws IOException {
        byte[] good = serialize(new Booking("A101", 2));
        byte[] evil = serialize(new CleanupTask());

        System.out.println("1) không bộ lọc, body hợp lệ");
        receive(good, null);
        System.out.println("2) không bộ lọc, body của kẻ xấu");
        receive(evil, null);

        var allowList = ObjectInputFilter.Config.createFilter(
                "maxdepth=5;maxbytes=4096;Deser$Booking;java.lang.*;!*");
        System.out.println("3) có allow-list, body của kẻ xấu");
        receive(evil, allowList);
        System.out.println("4) có allow-list, body hợp lệ");
        receive(good, allowList);
    }
}</code></pre>
<p><code>03-java-demo.mjs</code> biên dịch và chạy một lớp trong <code>java/demo/</code>:</p>
<pre><code class="language-javascript">// Biên dịch và chạy một lớp trong java/demo/ bằng JDK thật.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const here = import.meta.dirname;
const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin') + path.sep : '';
const name = process.argv[2];

execFileSync(bin + 'javac', ['-encoding', 'UTF-8', '-d', 'build/demo', &#96;java/demo/&#36;{name}.java&#96;], { cwd: here });
process.stdout.write(execFileSync(bin + 'java',
  ['-Dstdout.encoding=UTF-8', '-cp', 'build/demo', name], { cwd: here, encoding: 'utf8' }));</code></pre>
<pre><code class="language-bash">node 03-java-demo.mjs Deser</code></pre>
<div class="out">1) không bộ lọc, body hợp lệ
    nhận: Booking[room=A101, hours=2]
2) không bộ lọc, body của kẻ xấu
    !! CleanupTask.readObject chạy: sẽ xoá /data/uploads (giả lập)
    ClassCastException (ép kiểu hỏng, nhưng đã muộn)
3) có allow-list, body của kẻ xấu
    InvalidClassException: filter status: REJECTED
4) có allow-list, body hợp lệ
    nhận: Booking[room=A101, hours=2]</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Byte tới server</span><span class="lz-d">Trong byte có ghi tên lớp, do người gửi chọn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ lọc</span><span class="lz-d">Nếu có danh sách cho phép, lớp lạ bị từ chối tại đây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">readObject</span><span class="lz-d">Mã của lớp đó chạy trong lúc dựng đối tượng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ép kiểu</span><span class="lz-d">Giờ mới biết "không phải Booking". Việc xấu đã làm xong.</span></div>
</div>
<p>Dòng số 2 của output là điều quan trọng nhất: <code>ClassCastException</code> đến <strong>sau</strong> khi hiệu ứng đã xảy ra. Thứ tự ưu tiên khi vá:</p>
<ul>
<li><strong>Đừng giải tuần tự hoá dữ liệu không tin cậy.</strong> Dùng JSON và đọc vào một record cụ thể.</li>
<li>Nếu hệ thống cũ buộc phải giữ: đặt <code>ObjectInputFilter</code> (bộ lọc giải tuần tự hoá) kiểu danh sách cho phép, kết thúc bằng <code>!*</code>, kèm giới hạn độ sâu và số byte. Tài liệu Java ghi mặc định <em>không</em> có bộ lọc nào.</li>
<li>OWASP nhắc rằng bộ lọc không biến việc giải tuần tự hoá tuỳ ý thành an toàn. Nó chỉ thu hẹp cửa.</li>
<li>Cẩn thận cả với thư viện JSON: bật kiểu đa hình cho phép dữ liệu chọn lớp thì cùng một kiểu rủi ro quay lại (Find Security Bugs có mẫu <code>JACKSON_UNSAFE_DESERIALIZATION</code>).</li>
</ul>

<h3>Bẫy Spring 2: SpEL, khi chuỗi người dùng trở thành chương trình</h3>
<p><strong>SpEL</strong> (Spring Expression Language, ngôn ngữ biểu thức của Spring) cho viết biểu thức ngắn như <code>room == 'A101'</code> trong chuỗi, rồi Spring tính nó lúc chạy. Liên tưởng: ô "ghi chú" trên phiếu đặt phòng, nhưng người trực lại <em>làm theo</em> mọi câu ghi trong đó.</p>
<p>Đoạn controller sau là mã minh hoạ:</p>
<pre><code class="language-java">// NGUY HIỂM: chuỗi từ request được phân tích thành biểu thức
Expression exp = new SpelExpressionParser().parseExpression(request.getParameter("filter"));
Object unsafe = exp.getValue(new StandardEvaluationContext(booking));

// TỐT NHẤT: không nhận biểu thức; nhận GIÁ TRỊ rồi tự so sánh
boolean match = booking.room().equals(request.getParameter("room"));

// Nếu nghiệp vụ buộc phải cho viết biểu thức: ngữ cảnh bị thu hẹp
var context = SimpleEvaluationContext.forReadOnlyDataBinding().build();
Object result = exp.getValue(context, booking);   // đưa context vào ĐÂY; booking là đối tượng được đọc</code></pre>
<p>Hai dòng cuối đi thành cặp: dòng đầu tạo "phạm vi quyền", dòng sau tính biểu thức <code>exp</code> <em>trong phạm vi đó</em>. Chỉ tạo <code>context</code> mà vẫn gọi <code>getValue</code> kiểu cũ thì không được bảo vệ gì. Ví dụ với <code>booking.room</code> là <code>A101</code>: <code>room == 'A101'</code> cho <code>true</code>, còn biểu thức có <code>T(...)</code> bị ném lỗi.</p>
<p>(đoạn này không chạy trong bài — cần thư viện Spring; ý chính được mô phỏng ngay dưới.) Tài liệu Spring nói <code>StandardEvaluationContext</code> mở đủ tính năng SpEL, còn <code>SimpleEvaluationContext</code> chỉ mở một phần: không tham chiếu kiểu Java, không gọi constructor, không tham chiếu bean. <code>java/demo/SpelSim.java</code> mô phỏng riêng điểm "tham chiếu kiểu" bằng reflection thật:</p>
<pre><code class="language-java">import java.util.regex.*;

public class SpelSim {
    static final Pattern TYPE_CALL = Pattern.compile("T&#92;&#92;(([&#92;&#92;w.]+)&#92;&#92;)&#92;&#92;.(&#92;&#92;w+)&#92;&#92;('([^']*)'&#92;&#92;)");

    // MÔ PHỎNG hai kiểu ngữ cảnh. full = true: biểu thức được gọi lớp Java bất kỳ.
    static String eval(String expr, boolean full, String room) throws ReflectiveOperationException {
        if (expr.equals("room")) return room;
        Matcher m = TYPE_CALL.matcher(expr);
        if (!m.matches()) return "(mô phỏng không hiểu biểu thức này)";
        if (!full) return "TỪ CHỐI: ngữ cảnh đơn giản không cho tham chiếu kiểu T(...)";
        var method = Class.forName(m.group(1)).getMethod(m.group(2), String.class);
        return String.valueOf(method.invoke(null, m.group(3)));
    }

    public static void main(String[] args) throws ReflectiveOperationException {
        System.out.println("MÔ PHỎNG (không phải SpEL thật) — quy tắc theo tài liệu SpEL, mục EvaluationContext");
        String[] inputs = {"room", "T(java.lang.System).getProperty('java.specification.version')"};
        for (String expr : inputs) {
            System.out.println("người dùng gửi: " + expr);
            System.out.println("  giống StandardEvaluationContext -&gt; " + eval(expr, true, "A101"));
            System.out.println("  giống SimpleEvaluationContext   -&gt; " + eval(expr, false, "A101"));
        }
    }
}</code></pre>
<pre><code class="language-bash">node 03-java-demo.mjs SpelSim</code></pre>
<div class="out">MÔ PHỎNG (không phải SpEL thật) — quy tắc theo tài liệu SpEL, mục EvaluationContext
người dùng gửi: room
  giống StandardEvaluationContext -&gt; A101
  giống SimpleEvaluationContext   -&gt; A101
người dùng gửi: T(java.lang.System).getProperty('java.specification.version')
  giống StandardEvaluationContext -&gt; 21
  giống SimpleEvaluationContext   -&gt; TỪ CHỐI: ngữ cảnh đơn giản không cho tham chiếu kiểu T(...)</div>
<p>Biểu thức thứ hai chỉ đọc số phiên bản Java, vô hại. Nhưng nó chứng minh người gửi gọi được lớp Java mà họ chọn. Tài liệu Spring cũng nhắc rằng ngữ cảnh đơn giản là biện pháp "cố gắng hết sức", không phải bảo đảm. Vì thế hãy ưu tiên không nhận biểu thức.</p>
<div class="callout danger"><p><strong>Sự cố thật.</strong> CVE-2022-22963 (29/03/2022): Spring Cloud Function, khi dùng tính năng định tuyến, cho người gửi đưa một biểu thức SpEL làm routing-expression, dẫn tới chạy mã từ xa. Bản vá: 3.2.3 và 3.1.7. Bài học: lỗi này nằm trong <em>thư viện</em>, SAST trên mã của bạn không phải công cụ tìm nó — việc đó thuộc SCA (kiểm thư viện phụ thuộc, chương 4).</p></div>

<h3>Bẫy Spring 3: mass assignment (gán hàng loạt)</h3>
<p><strong>Data binding</strong> (gắn dữ liệu) là việc khung web tự đổ tham số request vào trường cùng tên của đối tượng. Tiện, nhưng người gửi có thể thêm tham số mà giao diện không hề có. Liên tưởng: bạn đưa tờ đơn đổi số điện thoại, người nhập liệu chép <em>mọi dòng</em> trên tờ đơn vào hồ sơ, kể cả dòng "chức vụ: giám đốc" bạn viết thêm.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bảo mật web 3.3</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-10-1-mass-assignment">Spring Boot 10.1</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-4-2-dto">4.2 (DTO)</a>: đừng gắn thẳng request vào entity; dùng DTO (đối tượng chỉ chứa dữ liệu được phép vào). Phần mới ở đây là làm sao để đường ống phát hiện và giữ không cho nó quay lại.</p></div>
<p><code>java/demo/MassAssign.java</code>:</p>
<pre><code class="language-java">import java.util.*;

public class MassAssign {
    // Thực thể (entity) trong CSDL: có cả trường người dùng KHÔNG được sửa
    static class User {
        String name = "binh";
        String phone = "";
        String role = "STUDENT";
    }

    // Đối tượng đầu vào (DTO): chỉ chứa trường được phép sửa
    record ProfileInput(String name, String phone) {}

    // MÔ PHỎNG cách khung web gắn tham số request vào trường cùng tên
    static void bindByName(Object target, Map&lt;String, String&gt; form) throws ReflectiveOperationException {
        for (var entry : form.entrySet()) {
            try {
                var field = target.getClass().getDeclaredField(entry.getKey());
                field.setAccessible(true);
                field.set(target, entry.getValue());
            } catch (NoSuchFieldException ignored) {
                // tham số lạ: bỏ qua
            }
        }
    }

    public static void main(String[] args) throws ReflectiveOperationException {
        var form = new LinkedHashMap&lt;String, String&gt;();
        form.put("name", "Binh Nguyen");
        form.put("phone", "0900000000");
        form.put("role", "ADMIN"); // không có ô nào trên giao diện cho trường này

        System.out.println("MÔ PHỎNG (không phải data binding của Spring thật)");
        var entity = new User();
        bindByName(entity, form);
        System.out.println("gắn thẳng vào entity : role=" + entity.role);

        var safe = new User();
        var input = new ProfileInput(form.get("name"), form.get("phone"));
        safe.name = input.name();
        safe.phone = input.phone();
        System.out.println("qua DTO rồi chép tay : role=" + safe.role + ", name=" + safe.name);
    }
}</code></pre>
<pre><code class="language-bash">node 03-java-demo.mjs MassAssign</code></pre>
<div class="out">MÔ PHỎNG (không phải data binding của Spring thật)
gắn thẳng vào entity : role=ADMIN
qua DTO rồi chép tay : role=STUDENT, name=Binh Nguyen</div>
<p>Trong Spring, kiểu sai và kiểu đúng (đoạn này không chạy trong bài — cần Spring):</p>
<pre><code class="language-java">// SAI: entity JPA làm tham số của controller
@PutMapping("/me")
User update(@RequestBody User body) { return users.save(body); }

// ĐÚNG: record chỉ có hai trường, service tự chép sang entity của người ĐANG đăng nhập
record ProfileInput(String name, String phone) {}

@PutMapping("/me")
ProfileView update(@Valid @RequestBody ProfileInput in, Principal who) {
    return profiles.update(who.getName(), in);
}

// Khi buộc phải gắn form vào đối tượng có nhiều trường hơn: danh sách cho phép
@InitBinder
void limit(WebDataBinder binder) { binder.setAllowedFields("name", "phone"); }</code></pre>
<div class="callout danger"><p><strong><code>@InitBinder</code> không che được <code>@RequestBody</code>.</strong> <code>setAllowedFields</code> chỉ áp cho data binding từ tham số query hoặc form (<code>@ModelAttribute</code>). Nó <em>không</em> áp cho JSON do Jackson (thư viện đọc JSON) đọc vào <code>@RequestBody User</code>. Với JSON, hãy dùng DTO.</p></div>
<table><thead><tr><th>Controller nhận</th><th>Ai đổ dữ liệu vào đối tượng</th><th><code>setAllowedFields</code> có tác dụng?</th></tr></thead><tbody>
<tr><td><code>@ModelAttribute User u</code> (form, query)</td><td>Data binder của Spring</td><td>Có</td></tr>
<tr><td><code>@RequestBody User u</code> (JSON)</td><td>Jackson</td><td><strong>Không</strong></td></tr>
</tbody></table>
<p>Tài liệu Spring khuyên dùng đối tượng đầu vào riêng hoặc constructor binding (gắn qua hàm dựng, ví dụ record), và dùng <strong>danh sách cho phép</strong> thay vì danh sách cấm. Danh sách cấm sẽ quên trường mới thêm sau này.</p>
<p>Để cổng giữ được điều đó, có hai chốt. Chốt một là máy quét: <code>ENTITY_MASS_ASSIGNMENT</code> và <code>ENTITY_LEAK</code> (trả thẳng entity ra API) <strong>chạy sẵn</strong> khi đã khai plugin Find Security Bugs, không cần bật. Việc của bạn là đừng loại hai mã này. Nếu cổng đang dùng tệp include ở mục "Tích hợp Maven" thì phải thêm chúng vào mới chặn được và mới thấy trong báo cáo:</p>
<pre><code class="language-text">&lt;Match&gt;&lt;Bug pattern="ENTITY_MASS_ASSIGNMENT"/&gt;&lt;/Match&gt;
&lt;Match&gt;&lt;Bug pattern="ENTITY_LEAK"/&gt;&lt;/Match&gt;</code></pre>
<p>Chốt hai là một test gửi <code>role=ADMIN</code> rồi khẳng định vai trò không đổi. Test là chốt chắc hơn máy quét, vì nó kiểm hành vi chứ không đoán từ hình dạng mã. Mẫu với MockMvc (công cụ của Spring để gửi request giả vào controller mà không cần mở cổng mạng), đặt trong <code>src/test/java/</code>; cần <code>spring-boot-starter-test</code> và <code>spring-security-test</code> (không chạy trong bài — cần ứng dụng Spring của bạn):</p>
<pre><code class="language-java">@SpringBootTest
@AutoConfigureMockMvc
class ProfileMassAssignmentTest {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;   // đã có sẵn user "binh", role STUDENT

    @Test
    @WithMockUser(username = "binh")
    void extraRoleFieldIsIgnored() throws Exception {
        mvc.perform(put("/me").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"name": "Binh", "phone": "0900000000", "role": "ADMIN"}
                        """))
           .andExpect(status().isOk());

        var after = users.findByUsername("binh").orElseThrow();
        assertEquals("Binh", after.getName());      // request có được xử lý thật
        assertEquals("STUDENT", after.getRole());   // nhưng vai trò không đổi
    }
}</code></pre>
<p>Dòng kiểm <code>name</code> quan trọng: nếu request không lưu gì cả thì vai trò cũng "không đổi", và test xanh mà chẳng chứng minh được gì. Test này chỉ có tác dụng khi có job CI chạy nó (xem "Áp vào LabFlow").</p>
<div class="callout danger"><p><strong>Góc kẻ xấu — hai vụ có thật.</strong> Tháng 3/2012, một người dùng lợi dụng gán hàng loạt trên form cập nhật khoá công khai của GitHub (ứng dụng Rails) để gắn khoá của mình vào tổ chức rails rồi đẩy một tệp để chứng minh. GitHub viết rằng nguyên nhân là không kiểm tham số form gửi lên. Còn ở Spring, CVE-2022-22965 (31/03/2022) là chạy mã từ xa qua data binding, với điều kiện được công bố gồm JDK 9 trở lên, Tomcat, đóng gói WAR và có spring-webmvc hoặc spring-webflux; bản vá 5.3.18 và 5.2.20.RELEASE. Đóng gói JAR không bị khai thác theo cách đã công bố, nhưng thông báo nói có thể còn đường khác, nên vẫn phải nâng cấp.</p></div>

<h3>Actuator phơi ra: lỗ hổng nằm trong YAML</h3>
<p><strong>Actuator</strong> là bộ endpoint (địa chỉ API) quản trị của Spring Boot: <code>health</code> (còn sống không), <code>env</code> (cấu hình), <code>heapdump</code> (chụp toàn bộ bộ nhớ), <code>shutdown</code> (tắt ứng dụng). Liên tưởng: phòng kỹ thuật của toà nhà. Cần có, nhưng cửa không được mở ra mặt đường.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-10-5-rate-limit-secret">10.5</a>: chỉ phơi endpoint cần thiết và bảo vệ chúng. Ở đây ta biến điều đó thành một bước kiểm tự động trên <code>application.yml</code>.</p></div>
<p>Theo tài liệu Spring Boot (đọc 08/12/2026): mặc định chỉ <code>health</code> được phơi qua HTTP; <code>shutdown</code> bị tắt; từ Spring Boot 3.5, <code>heapdump</code> mặc định <code>access=NONE</code>, muốn dùng phải vừa phơi vừa cấp quyền. Nguy hiểm bắt đầu khi ai đó chép <code>include: "*"</code> từ một bài hướng dẫn.</p>
<div class="callout warn"><p><strong>Xem phiên bản trước khi chép YAML.</strong> <code>management.endpoint.&lt;id&gt;.access</code> và <code>management.endpoints.access.default</code> <strong>cần Spring Boot ≥ 3.4</strong>. Bản 3.3 trở xuống không hiểu hai khoá này, nên bạn tưởng đã khoá quyền mà chưa khoá gì. Bản cũ dùng <code>management.endpoint.&lt;id&gt;.enabled</code> và <code>management.endpoints.enabled-by-default</code>, và <code>heapdump</code> <em>không</em> bị tắt sẵn.</p></div>
<table><thead><tr><th>Việc cần làm</th><th>Boot ≥ 3.4</th><th>Boot 3.3 trở xuống</th></tr></thead><tbody>
<tr><td>Tắt mặc định mọi endpoint</td><td><code>management.endpoints.access.default: none</code></td><td><code>management.endpoints.enabled-by-default: false</code></td></tr>
<tr><td>Mở lại health</td><td><code>management.endpoint.health.access: read-only</code></td><td><code>management.endpoint.health.enabled: true</code></td></tr>
</tbody></table>
<p>Tệp <code>application-fixed.yml</code> bên dưới viết cho Boot ≥ 3.4.</p>
<p><code>actuator/application-bad.yml</code> và <code>actuator/application-fixed.yml</code>:</p>
<pre><code class="language-yaml">management:
  endpoints:
    web:
      exposure:
        include: "*"
  endpoint:
    heapdump:
      access: unrestricted
    env:
      show-values: always</code></pre>
<pre><code class="language-yaml">management:
  server:
    port: 9090
  endpoints:
    access:
      default: none
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      access: read-only
    info:
      access: read-only</code></pre>
<p><code>06-actuator.mjs</code> đọc YAML, áp các luật trên, dựng server giả ở cổng 20350 (công khai) và 20351 (quản trị) rồi gõ từng cửa. Nó cần gói <code>js-yaml</code> (<code>npm install js-yaml@4</code>). Cổng 9090 trong YAML được mô phỏng bằng 20351.</p>
<pre><code class="language-javascript">// MÔ PHỎNG luật phơi endpoint của Actuator: đọc application.yml, dựng server giả, gõ cửa.
// Chỉ nghe 127.0.0.1. Không phải Spring Boot thật.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const IDS = ['health', 'info', 'env', 'mappings', 'heapdump', 'shutdown'];
const file = process.argv[2];
const cfg = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'actuator', file), 'utf8'));
const mg = cfg?.management ?? {};
const list = (v, d) =&gt; String(v ?? d).split(',').map((s) =&gt; s.trim()).filter(Boolean);
const include = list(mg.endpoints?.web?.exposure?.include, 'health');
const exclude = list(mg.endpoints?.web?.exposure?.exclude, '');
const has = (arr, id) =&gt; arr.includes('*') || arr.includes(id);

function access(id) {
  const own = mg.endpoint?.[id]?.access;
  if (own) return own;
  if (mg.endpoints?.access?.default) return mg.endpoints.access.default;
  return id === 'shutdown' || id === 'heapdump' ? 'none' : 'unrestricted';
}
const open = (id) =&gt; has(include, id) &amp;&amp; !has(exclude, id) &amp;&amp; access(id) !== 'none';

const server = (ids) =&gt; http.createServer((req, res) =&gt; {
  const id = req.url.replace('/actuator/', '');
  res.writeHead(ids.includes(id) &amp;&amp; open(id) ? 200 : 404).end();
});
const listen = (s, port) =&gt; new Promise((ok) =&gt; s.listen(port, '127.0.0.1', ok));
const status = async (port, id) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{port}/actuator/&#36;{id}&#96;)).status;

const split = mg.server?.port !== undefined;
const publicPort = 20350;
const mgmtPort = 20351;
const app = server(split ? [] : IDS);
const mgmt = server(IDS);
try {
  await listen(app, publicPort);
  if (split) await listen(mgmt, mgmtPort);
  console.log('MÔ PHỎNG (không phải Spring Boot thật) — quy tắc theo docs.spring.io/spring-boot, trang Actuator Endpoints');
  console.log(&#96;cấu hình: &#36;{file}&#96;);
  console.log(split ? 'endpoint | cổng công khai | cổng quản trị' : 'endpoint | cổng công khai');
  for (const id of IDS) {
    const cells = [id.padEnd(8), String(await status(publicPort, id)).padEnd(14)];
    if (split) cells.push(String(await status(mgmtPort, id)));
    console.log(cells.join(' | ').trimEnd());
  }
  if (mg.endpoint?.env?.['show-values'] === 'always') console.log('CẢNH BÁO: env.show-values=always — giá trị biến cấu hình không bị che');
} finally {
  app.close();
  mgmt.close();
}</code></pre>
<pre><code class="language-bash">node 06-actuator.mjs application-bad.yml
node 06-actuator.mjs application-fixed.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải Spring Boot thật) — quy tắc theo docs.spring.io/spring-boot, trang Actuator Endpoints
cấu hình: application-bad.yml
endpoint | cổng công khai
health   | 200
info     | 200
env      | 200
mappings | 200
heapdump | 200
shutdown | 404
CẢNH BÁO: env.show-values=always — giá trị biến cấu hình không bị che</div>
<div class="out">MÔ PHỎNG (không phải Spring Boot thật) — quy tắc theo docs.spring.io/spring-boot, trang Actuator Endpoints
cấu hình: application-fixed.yml
endpoint | cổng công khai | cổng quản trị
health   | 404            | 200
info     | 404            | 200
env      | 404            | 404
mappings | 404            | 404
heapdump | 404            | 404
shutdown | 404            | 404</div>
<p>Bản mô phỏng bỏ qua nhiều thứ: Spring Security, định dạng cấu hình <code>.properties</code>, biến môi trường ghi đè, profile, và các giá trị của <code>health.show-details</code>. Kiểm thật thì phải gõ vào ứng dụng thật của bạn trên máy mình:</p>
<pre><code class="language-bash">APP_HOST=127.0.0.1   # lượt 2: đổi thành IP của máy chạy ứng dụng, gõ từ máy hoặc container KHÁC
# cổng ứng dụng
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:8080/actuator/env
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:8080/actuator/heapdump
# cổng quản trị (application-fixed.yml chuyển Actuator sang đây)
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:9090/actuator/env
curl -s -m 5 -o /dev/null -w '%{url_effective} %{http_code}&#92;n' http://$APP_HOST:9090/actuator/heapdump</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không in output) — trên máy bạn, cần thấy:</strong> không dòng nào là 200 khi chưa đăng nhập, ở <em>cả hai cổng</em> và ở <em>cả hai lượt</em> (trong máy, ngoài máy). 404 là không phơi, 401/403 là bị chặn, 000 là không kết nối được. Trong máy mà cả bốn dòng đều 000 thì có thể ứng dụng chưa chạy: kiểm trước rằng <code>http://127.0.0.1:9090/actuator/health</code> trả 200. Chạy bằng Docker mà không publish 9090 thì gõ cổng đó từ một container cùng mạng, dùng tên service làm <code>APP_HOST</code>. <strong>Đạt khi:</strong> không endpoint nhạy cảm nào trả 200 cho người lạ trên 8080 lẫn 9090.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Phơi (exposure)</span><span class="lz-v">Chỉ liệt kê đúng tên cần; không dùng dấu sao.</span></div>
<div class="lz-layer"><span class="lz-k">Quyền (access)</span><span class="lz-v">Mặc định <code>none</code>, mở lại từng endpoint ở mức <code>read-only</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Cổng riêng</span><span class="lz-v"><code>management.server.port</code> khác cổng ứng dụng, và không publish ra ngoài.</span></div>
<div class="lz-layer"><span class="lz-k">Xác thực</span><span class="lz-v">Spring Security yêu cầu vai trò quản trị cho mọi endpoint trừ health.</span></div>
<div class="lz-layer"><span class="lz-k">Reverse proxy</span><span class="lz-v">nginx không chuyển tiếp <code>/actuator/</code> từ Internet.</span></div>
</div>
<div class="callout danger"><p><strong>Sự cố thật.</strong> CVE-2022-22947 (01/03/2022): Spring Cloud Gateway bị tiêm mã khi endpoint Actuator của Gateway được bật, phơi ra và <em>không bảo vệ</em>. Bản vá 3.1.1 và 3.0.7. Hai điều kiện cùng lúc: thư viện có lỗi và cửa quản trị mở.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "SpotBugs xanh rồi nên Actuator an toàn".</strong> SpotBugs đọc bytecode, không đọc <code>application.yml</code> hay biến môi trường lúc deploy. Cấu hình cần một cổng riêng: một test gọi endpoint, hoặc một bước kiểm chính sách (chương 9). Còn DAST (thử trên ứng dụng đang chạy) thuộc chương 6.</p></div>

<h3>Áp vào LabFlow: bản đồ cổng cho backend Java</h3>
<p><strong>LabFlow</strong> là đề tài xuyên suốt (đặt phòng lab, mượn thiết bị). Phần backend Spring Boot nhận các cổng sau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PR: SpotBugs + Find Security Bugs</div><div class="lz-nsub">Chặn mẫu tiêm SQL, tiêm lệnh, SpEL, giải tuần tự hoá. Mẫu khác chỉ báo.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR: test hành vi (job test)</div><div class="lz-nsub">Gửi <code>role=ADMIN</code> vào PUT /me; gọi <code>/actuator/env</code> không đăng nhập.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main: CodeQL</div><div class="lz-nsub">Luồng dữ liệu qua nhiều tệp (bài 3.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cấu hình phát hành</div><div class="lz-nsub">Profile prod không phơi quá <code>health,info</code>.</div></div></div>
</div>
<p>Ô 2 dùng test <code>ProfileMassAssignmentTest</code> ở mục "Bẫy Spring 3". Nó chạy trong job <code>test</code> của <code>java-sast.yml</code> (<code>mvn verify</code>, không <code>-DskipTests</code>). Job <code>test</code> cũng phải là required check trên <code>main</code> như <code>spotbugs</code>, nếu không test đỏ mà PR vẫn merge được. Phần Actuator thì kiểm bằng các lệnh curl ở trên với ứng dụng đang chạy.</p>
<p>Đoạn Spring Security cho Actuator (không chạy trong bài — cần Spring; đường import của <code>EndpointRequest</code> khác nhau giữa các đời Boot, để IDE gợi ý):</p>
<pre><code class="language-java">@Bean
@Order(1)
SecurityFilterChain actuator(HttpSecurity http) throws Exception {
    http.securityMatcher(EndpointRequest.toAnyEndpoint())
        .authorizeHttpRequests(r -> r
            .requestMatchers(EndpointRequest.to("health")).permitAll()
            .anyRequest().hasRole("ENDPOINT_ADMIN"))
        .httpBasic(Customizer.withDefaults());
    return http.build();
}
// Nhớ: vẫn cần một SecurityFilterChain khác cho phần còn lại của ứng dụng.</code></pre>
<p>Chạy trong Docker, đừng đặt <code>management.server.address: 127.0.0.1</code> nếu một container khác cần đọc health: địa chỉ đó chỉ nghe trong chính container. Cách gọn hơn là không <code>ports:</code> cổng quản trị trong Compose.</p>

<h3>Với cuongthai.com: đang làm gì, khi nào đáng</h3>
<div class="note-ct"><p>cuongthai.com chạy backend Express + TypeScript, không phải Java, nên không dùng SpotBugs; GitHub Actions hiện chỉ chạy lint và typecheck. Câu hỏi của bài vẫn áp được: có route nào nhận nguyên <code>req.body</code> rồi ghi xuống CSDL không, có endpoint gỡ lỗi hay số liệu nào lộ ra ngoài không? Đó là việc đáng tự rà, bài này không khẳng định hệ thống đó có lỗi nào. Một VPS với script deploy vẫn đủ; cổng SpotBugs chỉ đáng khi bạn có mã Java thật được nhiều người sửa, như đồ án SWP391 hoặc dự án khách hàng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu OJT, bạn có thể gặp một pipeline Jenkins hay GitLab đã có bước SpotBugs hoặc công cụ tương đương khách chỉ định. Việc thường được giao: đọc báo cáo, vá phát hiện, giải thích vì sao một cảnh báo là báo giả.</li>
<li>Bật cổng trên dự án cũ: không chặn toàn bộ nợ cũ ngay. Chốt một đường cơ sở (xem <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>), chặn lỗi mới ở nhóm nghiêm trọng, phần còn lại cảnh báo.</li>
<li>Ngoại lệ có người duyệt, lý do, hạn. Security champion (người đầu mối bảo mật trong đội) rà tệp loại trừ định kỳ.</li>
<li>Khách thường đòi bằng chứng: giữ báo cáo làm artifact của mỗi lần build.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "SpotBugs khác Semgrep ở đâu, vì sao phải build trước?"</strong> Trả lời mẫu: SpotBugs phân tích bytecode nên cần tệp <code>.class</code>; Find Security Bugs thêm mẫu lỗi bảo mật; Semgrep khớp mẫu trên mã nguồn. Hỏi sâu: "Vậy bytecode có lợi gì?" — mọi đường tắt cú pháp đã thành lời gọi cụ thể. Lỗi hay gặp: nói SpotBugs chạy ứng dụng.</p>
<p><strong>Intern/fresher — "Mass assignment là gì, chặn thế nào?"</strong> Mẫu: khung tự gắn tham số vào trường cùng tên; dùng DTO hoặc danh sách cho phép. Hỏi sâu: "Vì sao không dùng danh sách cấm?" — trường thêm sau mặc định được phép. Lỗi hay gặp: "ẩn ô đó trên giao diện là được".</p>
<p><strong>1–2 năm — "Vì sao ép kiểu sau readObject không đủ?"</strong> Mẫu: mã trong <code>readObject</code> chạy trước khi ép kiểu. Hỏi sâu: "Nếu buộc phải giữ định dạng đó?" — lọc danh sách cho phép, giới hạn kích thước, xác thực nguồn, kế hoạch chuyển sang JSON. Lỗi hay gặp: coi bộ lọc là đủ an toàn.</p>
<p><strong>3+ năm — "Đưa SAST vào repo Java cũ có hàng trăm cảnh báo thế nào?"</strong> Mẫu: đo trước, chặn lỗi mới, phân nhóm theo rủi ro, có chủ sở hữu và hạn, theo dõi xu hướng. Hỏi sâu: "Làm sao biết cổng có hoạt động?" — cấy lỗi cố ý trên nhánh thử. Lỗi hay gặp: bật chặn tất cả rồi đội tắt luôn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng các tệp ở trên, chạy <code>node 02-scan.mjs vuln</code> rồi <code>node 02-scan.mjs fixed</code>.</li>
<li>Trong <code>java/vuln/BookingDao.java</code>, đổi <code>executeQuery(where(user))</code> thành nối chuỗi viết thẳng trong <code>findByOwner</code>, quét lại.</li>
<li>Trong <code>java/demo/Deser.java</code>, bỏ <code>;!*</code> khỏi chuỗi bộ lọc, chạy <code>node 03-java-demo.mjs Deser</code>.</li>
<li>Trong <code>actuator/application-bad.yml</code>, thêm <code>exclude: env,mappings</code> dưới <code>include</code>, chạy lại <code>06-actuator.mjs</code> và nghĩ: còn cửa nào mở?</li>
</ol><p><strong>Đạt khi:</strong> bước 2 báo 5 phát hiện (thêm <code>findByOwner</code>); bước 3 dòng "!! CleanupTask.readObject" xuất hiện cả ở mục 3; bước 4 <code>env</code> và <code>mappings</code> thành 404 nhưng <code>heapdump</code> vẫn 200 — chứng tỏ danh sách cấm sót.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bytecode (mã trung gian)</span><span class="v">Nội dung tệp <code>.class</code> mà máy ảo Java chạy.</span></div>
<div class="kv"><span class="k">Bug pattern (mẫu lỗi)</span><span class="v">Một hình dạng mã mà công cụ biết là đáng ngờ.</span></div>
<div class="kv"><span class="k">Deserialization (giải tuần tự hoá)</span><span class="v">Dựng lại đối tượng từ byte.</span></div>
<div class="kv"><span class="k">Gadget (lớp bị lợi dụng)</span><span class="v">Lớp có sẵn mà việc dựng nó gây tác dụng phụ.</span></div>
<div class="kv"><span class="k">SpEL (ngôn ngữ biểu thức Spring)</span><span class="v">Biểu thức trong chuỗi, được tính lúc chạy.</span></div>
<div class="kv"><span class="k">Mass assignment (gán hàng loạt)</span><span class="v">Request ghi được vào trường không chủ định mở.</span></div>
<div class="kv"><span class="k">DTO (đối tượng truyền dữ liệu)</span><span class="v">Chỉ chứa đúng trường được phép vào hoặc ra.</span></div>
<div class="kv"><span class="k">Actuator (bộ endpoint quản trị)</span><span class="v">Cửa xem và điều khiển ứng dụng Spring Boot.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>SpotBugs đọc bytecode; Find Security Bugs thêm mẫu bảo mật; phải biên dịch được mới quét.</li>
<li>Gắn bằng goal <code>check</code> (Maven) hoặc task <code>spotbugsMain</code> (Gradle), chặn nhóm nghiêm trọng, ngoại lệ viết hẹp.</li>
<li>Giải tuần tự hoá chạy mã trước khi bạn kịp kiểm kiểu; tốt nhất là không dùng cho dữ liệu lạ.</li>
<li>Đừng biến chuỗi người dùng thành biểu thức SpEL; đừng gắn request vào entity.</li>
<li>Actuator an toàn nhờ nhiều lớp: phơi ít, quyền ít, cổng riêng, xác thực, proxy chặn.</li>
<li>Máy quét xanh không chứng minh hết lỗi: cấu hình và thư viện cần cổng khác.</li>
</ul>
<a class="link-card" href="https://find-sec-bugs.github.io/bugs.htm" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">Find Security Bugs — Bug Patterns</span><span class="lc-sub">Ý nghĩa từng mã mẫu lỗi, có ví dụ Java sai và đúng. Báo cáo hiện mã nào thì tra mã đó.</span></span>
</a>
<a class="link-card" href="https://spotbugs.github.io/spotbugs-maven-plugin/spotbugs-mojo.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">SpotBugs Maven Plugin — spotbugs goal</span><span class="lc-sub">Đủ tham số: effort, threshold, tệp lọc, plugins, sarifOutput.</span></span>
</a>
<a class="link-card" href="https://github.com/spotbugs/spotbugs-gradle-plugin" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">SpotBugs Gradle Plugin</span><span class="lc-sub">Cú pháp Kotlin và Groovy, tên task và cấu hình báo cáo.</span></span>
</a>
<a class="link-card" href="https://spotbugs.readthedocs.io/en/stable/filter.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">SpotBugs — Filter file</span><span class="lc-sub">Match, Class, Method, Bug ghép với nhau ra sao để ngoại lệ không quá rộng.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/core/java-serialization-filters.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Java 21 — Serialization Filtering</span><span class="lc-sub">Tài liệu chính thức về ObjectInputFilter và jdk.serialFilter.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Deserialization Cheat Sheet</span><span class="lc-sub">Vì sao nên dùng định dạng dữ liệu thay serialization gốc, và bộ lọc không làm được gì.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Mass Assignment Cheat Sheet</span><span class="lc-sub">DTO và danh sách cho phép, có ví dụ ở nhiều framework.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-framework/reference/core/expressions/evaluation.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring — SpEL EvaluationContext</span><span class="lc-sub">So StandardEvaluationContext với SimpleEvaluationContext.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-data-binding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Spring — Data Binding and model design</span><span class="lc-sub">Lời khuyên của chính nhóm Spring khi gắn dữ liệu không tin cậy.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-boot/reference/actuator/endpoints.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Spring Boot — Actuator Endpoints</span><span class="lc-sub">Phơi endpoint, mức truy cập, che giá trị và cách bảo vệ.</span></span>
</a>
<a class="link-card" href="https://spring.io/security/cve-2022-22963" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2022-22963 — Spring Cloud Function</span><span class="lc-sub">Thông báo chính thức: chạy mã từ xa qua biểu thức SpEL độc.</span></span>
</a>
<a class="link-card" href="https://spring.io/security/cve-2022-22965" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2022-22965 — Spring Framework data binding</span><span class="lc-sub">Thông báo chính thức, ghi rõ điều kiện và bản đã vá.</span></span>
</a>
<a class="link-card" href="https://spring.io/security/cve-2022-22947" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2022-22947 — Spring Cloud Gateway</span><span class="lc-sub">Thông báo chính thức: tiêm mã khi endpoint Actuator của Gateway bị phơi và không bảo vệ.</span></span>
</a>
<a class="link-card" href="https://github.blog/news-insights/the-library/public-key-security-vulnerability-and-mitigation/" target="_blank" rel="noopener">
  <span class="lc-ico">🗞</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog — Public Key Security Vulnerability (2012)</span><span class="lc-sub">GitHub tự kể lại một sự cố gán hàng loạt.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — Triage and suppression that does not rot|||3.5 — Phân loại và tắt cảnh báo mà không mục ruỗng",
      slug: "dso-3-5-phan-loai",
      type: "LESSON",
      isFreePreview: true,
      description: "Tắt cảnh báo hẹp, có lý do và hạn; ghi chú khi dismiss; soát định kỳ và đo precision/recall từng luật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Triage and suppression</span>
<h2>A properly silenced alert has an owner, a reason and a date when someone asks again</h2>
<p class="lead">A scanner is wrong, or it is right but the team cannot fix the problem yet: how do you silence it without hiding a hole for next year? You will write a narrow, justified <code>nosemgrep</code>, dismiss GitHub alerts with a note, build a checker for stale exceptions, and measure which rules deserve trust.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Web Security — lesson 10.2</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions — lesson 14.2</a>: running scanners in CI (continuous integration) and sending results to code scanning.</p></div>
<p>In this course, <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> covers the four triage questions and blocking only new findings. This lesson handles what comes after: keeping silenced findings from rotting.</p>

<h3>Silencing an alert is a decision, not a button</h3>
<p><strong>Triage</strong> means looking at a finding and deciding what to do with it. <strong>Suppression</strong> means telling the scanner to stop reporting that place. Think of a smoke alarm that screams at burnt toast. You can open a window, move the toaster, or tape over the alarm. The third is fastest, and a year later nobody remembers that the alarm on the ceiling is mute.</p>
<p><strong>Rot</strong> means the decision was right when made, then the code and the people changed, and the suppression stayed. Four common forms:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Too broad</div><div class="lz-nsub">Hides a whole line or file, so other or later bugs are silent too.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">No reason</div><div class="lz-nsub">The next person does not know why, so does not dare remove it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No expiry</div><div class="lz-nsub">A reason that was true ("the caller casts it") stops being true and nobody checks.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Orphaned</div><div class="lz-nsub">The flagged code is gone; the comment waits to hide a new bug.</div></div></div>
</div>

<h3>Triage: four outcomes, each leaving a trace</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the path</span><span class="lz-d">Where the data enters (source) and which dangerous function it reaches (sink).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask: is it a real bug?</span><span class="lz-d">Can an outsider control the value, and does anything stop it on the way.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick an outcome</span><span class="lz-d">Fix, false positive, accept the risk, or test-only code.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record it</span><span class="lz-d">Owner, reason, ticket, review date. Also log it so you can measure.</span></div>
</div>
<table><thead><tr><th>Outcome</th><th>Meaning</th><th>Action</th><th>Must record</th></tr></thead><tbody>
<tr><td><strong>True positive</strong></td><td>A real bug</td><td>Fix the code, rescan</td><td>Ticket</td></tr>
<tr><td><strong>False positive</strong></td><td>The tool misread</td><td>Sharpen the rule; if impossible, suppress in place</td><td>Evidence why it cannot be exploited</td></tr>
<tr><td><strong>Risk accepted</strong></td><td>Real bug, not fixed yet</td><td>Time-limited exception</td><td>Approver, compensating control, expiry date</td></tr>
<tr><td><strong>Test code</strong></td><td>Never runs in production</td><td>Suppress, or exclude test folders from that rule</td><td>The path proving it is test code</td></tr>
</tbody></table>
<p>Do not merge the two middle rows. "False positive" means there is nothing to fix. "Risk accepted" means you still owe the work. File debt as a false positive and it vanishes from every report.</p>

<h3>Practice ground: five suppressions in one file</h3>
<p>You need Node 22 or newer (lab setup in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>). Create an empty folder with a <code>src</code> folder inside. <code>src/repo.mjs</code> is only scanned, never run. <code>$queryRawUnsafe</code> is the Prisma function that takes a plain SQL string; we wrote a rule banning it in <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a>.</p>
<pre><code class="language-javascript">// LabFlow data layer (sample for lesson 3.5)
import { exec } from 'node:child_process';

export function byRoom(db, room) {
  // nosemgrep
  return db.$queryRawUnsafe(&#96;SELECT * FROM bookings WHERE room = '&#36;{room}'&#96;);
}

export function monthly(db) {
  // triage: owner=an.nv until=2027-03-01 ticket=LAB-142 reason=SQL la hang so, khong co du lieu ngoai
  // nosemgrep: labflow-no-raw-unsafe
  return db.$queryRawUnsafe('SELECT month, total FROM monthly_report');
}

export function oldReport(db, year) {
  // triage: owner=binh.tt until=2026-09-30 ticket=LAB-087 reason=year da ep kieu so o controller
  // nosemgrep: labflow-no-raw-unsafe
  return db.$queryRawUnsafe('SELECT * FROM report_' + year);
}

export function countRooms(db) {
  // triage: owner=an.nv until=2027-03-01 ticket=LAB-150 reason=cho phep ham raw
  // nosemgrep: labflow-no-raw-unsafe
  return db.room.count();
}

export function exportCsv(db, name) {
  exec('zip ' + name + '.zip data.csv'); db.$queryRawUnsafe(name); // nosemgrep: labflow-no-raw-unsafe
}</code></pre>
<p>Two rules, written as regular expressions to keep things short, saved as <code>rules.json</code>:</p>
<pre><code class="language-json">[
  { "id": "labflow-no-raw-unsafe", "regex": "&#92;&#92;$queryRawUnsafe&#92;&#92;s*&#92;&#92;(" },
  { "id": "labflow-exec-concat",   "regex": "&#92;&#92;bexec&#92;&#92;s*&#92;&#92;([^)]*&#92;&#92;+" }
]</code></pre>

<h3>nosemgrep: get the syntax right first</h3>
<p>According to the Semgrep documentation (read on 8 December 2026):</p>
<ul>
<li>The <code>nosemgrep</code> comment goes on the <strong>first line</strong> of the match, or on <strong>the line right before</strong> it.</li>
<li>A bare <code>nosemgrep</code> ignores <strong>every rule</strong> there. <code>nosemgrep: rule-id</code> ignores only that rule; separate several IDs with commas.</li>
<li>About the namespace (the prefix of an ID): by default, a rule loaded from a local file in a subfolder gets the folder path added in front of its ID. The CLI reference example: rule <code>foo</code> in <code>test/rules.yaml</code> becomes <code>test.foo</code>. The documentation says to write the ID with its namespace, but Semgrep’s source code also accepts a <strong>dot-separated tail</strong> of the ID: <code>nosemgrep: foo</code> (the short ID) <strong>still matches</strong> <code>test.foo</code>. Checked by running Semgrep 1.188.0 on 9 December 2026.</li>
<li>The <code>--no-rewrite-rule-ids</code> flag is not needed for the short ID to match. It keeps the ID <strong>printed</strong> in reports, SARIF (the standard format for exchanging scan results) or the triage log exactly as in the YAML file, independent of paths. Watch the opposite direction: with the flag the ID is just <code>foo</code>, so a comment naming the long ID <code>test.foo</code> <strong>no longer matches</strong>. So write the short ID in comments.</li>
<li>The older <code>nosem</code> form is deprecated.</li>
<li>The <code>--disable-nosem</code> flag tells a scan not to obey these comments.</li>
</ul>
<table><thead><tr><th>How you scan (rule file at <code>test/rules.yaml</code>)</th><th>ID Semgrep prints</th><th>Does <code>nosemgrep: foo</code> match?</th><th>Does <code>nosemgrep: test.foo</code> match?</th></tr></thead><tbody>
<tr><td>Default</td><td><code>test.foo</code></td><td>Yes</td><td>Yes</td></tr>
<tr><td>With <code>--no-rewrite-rule-ids</code></td><td><code>foo</code></td><td>Yes</td><td>No</td></tr>
</tbody></table>
<p>The simulator below implements only "same line, or the comment-only line right above". It <strong>skips</strong> everything else Semgrep does: it parses no syntax and does not understand <code>/* */</code> comments. Save it as <code>scan.mjs</code> and <code>01-scan.mjs</code> (its messages are in Vietnamese: BÁO = reported, hiện = shown, bị che = hidden, mã thoát = exit code):</p>
<pre><code class="language-javascript">// SIMULATION of how Semgrep obeys nosemgrep comments. Rules here are just per-line regexes.
import fs from 'node:fs';
import path from 'node:path';

export const rules = JSON.parse(fs.readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
// also catches the old nosem form; misses /* */ comments
const NOSEM = /&#92;/&#92;/&#92;s*nosem(grep)?(?![&#92;w-])(?::&#92;s*([&#92;w.-]+(?:&#92;s*,&#92;s*[&#92;w.-]+)*))?/;

export function parse(line) {
  const m = line.match(NOSEM);
  return m ? { old: !m[1], ids: m[2] ? m[2].split(',').map((s) =&gt; s.trim()) : null } : null;
}

export function scanFile(file) {
  const lines = fs.readFileSync(file, 'utf8').split('&#92;n');
  const found = [];
  lines.forEach((text, i) =&gt; {
    if (text.trim().startsWith('//')) return;
    for (const r of rules) {
      if (!new RegExp(r.regex).test(text)) continue;
      // the comment counts if on the SAME line, or on a comment-only line right ABOVE
      const above = lines[i - 1]?.trim().startsWith('//') ? i - 1 : -1;
      const at = [i, above].find((n) =&gt; {
        const s = n &gt;= 0 &amp;&amp; parse(lines[n]);
        return s &amp;&amp; (s.ids === null || s.ids.includes(r.id));
      });
      found.push({ rule: r.id, line: i + 1, by: at === undefined ? null : at + 1 });
    }
  });
  return { lines, found };
}

export const files = (dir) =&gt; fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.mjs')).sort().map((f) =&gt; path.join(dir, f));</code></pre>
<pre><code class="language-javascript">import path from 'node:path';
import { scanFile, files } from './scan.mjs';

const dir = process.argv[2];
const all = process.argv.includes('--disable-nosem');
console.log('MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code');
let shown = 0, hidden = 0;
for (const file of files(dir)) {
  for (const f of scanFile(file).found) {
    if (f.by &amp;&amp; !all) { hidden++; continue; }
    shown++;
    console.log(&#96;BÁO  &#36;{path.basename(file)}:&#36;{f.line}  &#36;{f.rule}&#96;);
  }
}
console.log(&#96;=&gt; hiện &#36;{shown}, bị che &#36;{hidden}&#96;);
process.exitCode = shown ? 1 : 0;</code></pre>
<p>Scan twice: once obeying the comments, once not.</p>
<div class="out">$ node 01-scan.mjs src
MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code
BÁO  repo.mjs:28  labflow-exec-concat
=&gt; hiện 1, bị che 4
[mã thoát 1]
$ node 01-scan.mjs src --disable-nosem
MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code
BÁO  repo.mjs:6  labflow-no-raw-unsafe
BÁO  repo.mjs:12  labflow-no-raw-unsafe
BÁO  repo.mjs:18  labflow-no-raw-unsafe
BÁO  repo.mjs:28  labflow-no-raw-unsafe
BÁO  repo.mjs:28  labflow-exec-concat
=&gt; hiện 5, bị che 0
[mã thoát 1]</div>
<p>The first run looks calm: one finding. The second shows four findings under the carpet. Look at line 28: the suppression names an ID, so it hides only the SQL rule, and the <code>exec</code> rule (running an operating system command) still fires. A bare <code>nosemgrep</code> there would have silenced both.</p>

<h3>Where the reason lives: a triage line a machine can read</h3>
<p>The team needs a fixed shape. This is a <strong>team convention</strong>, not a Semgrep feature:</p>
<pre><code class="language-javascript">// triage: owner=an.nv until=2027-03-01 ticket=LAB-142 reason=SQL la hang so
// nosemgrep: labflow-no-raw-unsafe
return db.$queryRawUnsafe('SELECT month, total FROM monthly_report');</code></pre>
<p>Why two lines? The pages we read do not say how extra text after an ID is handled, so keep the <code>nosemgrep</code> line to IDs only. It must touch the code; the reason line sits above it. (The sample reason says "the SQL is a constant".)</p>
<p>A fixed shape can be checked. <code>audit.mjs</code> asks each suppression: is there an ID, does the ID exist, is there a triage line, is it still in date, and <strong>is there still something to hide</strong>. The last question can only be answered when every rule in <code>rules.json</code> has a <code>regex</code> for the simulator to rescan with, so a missing one stops the script. (In its output, HỎNG = broken, ĐẠT = passed, KHÔNG CÓ ID = no ID, THIẾU = missing, HẾT HẠN = expired, MỒ CÔI = orphaned, DẠNG CŨ = old form.)</p>
<pre><code class="language-javascript">// Check every nosemgrep comment: right shape, still in date, still needed.
import path from 'node:path';
import { scanFile, files, parse, rules } from './scan.mjs';

const dir = process.argv[2];
const today = process.argv[3] ?? new Date().toISOString().slice(0, 10);
// without regex, new RegExp(undefined) matches EVERY line and orphans go unnoticed: stop
const noRegex = rules.filter((r) =&gt; !r.regex).map((r) =&gt; r.id);
if (noRegex.length) {
  console.error(&#96;LỖI: rules.json thiếu "regex" ở luật: &#36;{noRegex.join(', ')}&#96;);
  process.exit(2);
}
const known = new Set(rules.map((r) =&gt; r.id));
const TRIAGE = /&#92;/&#92;/&#92;s*triage:&#92;s*owner=(&#92;S+)&#92;s+until=(&#92;d{4}-&#92;d{2}-&#92;d{2})&#92;s+ticket=(&#92;S+)&#92;s+reason=(&#92;S.*)/;

let total = 0, bad = 0;
for (const file of files(dir)) {
  const { lines, found } = scanFile(file);
  lines.forEach((text, i) =&gt; {
    const s = parse(text);
    if (!s) return;
    total++;
    const errors = [];
    if (s.old) errors.push('DẠNG CŨ nosem: viết nosemgrep');
    if (!s.ids) errors.push('KHÔNG CÓ ID: che mọi luật');
    for (const id of s.ids ?? []) if (!known.has(id)) errors.push(&#96;ID LẠ: &#36;{id}&#96;);
    const t = lines[i - 1]?.match(TRIAGE);
    if (!t) errors.push('THIẾU dòng triage (owner, until, ticket, reason)');
    else if (t[2] &lt; today) errors.push(&#96;HẾT HẠN &#36;{t[2]} (người nhận: &#36;{t[1]}, &#36;{t[3]})&#96;);
    if (!found.some((f) =&gt; f.by === i + 1)) errors.push('MỒ CÔI: không còn phát hiện nào để che');
    if (errors.length) bad++;
    console.log(&#96;&#36;{errors.length ? 'HỎNG' : 'ĐẠT '} &#36;{path.basename(file)}:&#36;{i + 1}&#96;);
    for (const e of errors) console.log(&#96;       - &#36;{e}&#96;);
  });
}
console.log(&#96;=&gt; &#36;{total} chỗ tắt, &#36;{bad} chỗ hỏng (ngày soát &#36;{today})&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<div class="out">$ node audit.mjs src 2026-12-08
HỎNG repo.mjs:5
       - KHÔNG CÓ ID: che mọi luật
       - THIẾU dòng triage (owner, until, ticket, reason)
ĐẠT  repo.mjs:11
HỎNG repo.mjs:17
       - HẾT HẠN 2026-09-30 (người nhận: binh.tt, LAB-087)
HỎNG repo.mjs:23
       - MỒ CÔI: không còn phát hiện nào để che
HỎNG repo.mjs:28
       - THIẾU dòng triage (owner, until, ticket, reason)
=&gt; 5 chỗ tắt, 4 chỗ hỏng (ngày soát 2026-12-08)
[mã thoát 1]</div>
<p>Why the <code>regex</code> guard? If <code>rules.json</code> holds only <code>id</code>, then <code>new RegExp(undefined)</code> matches every line. Any orphaned comment with code under it then has "something to hide", and the checker is falsely green. Run before the guard was added, line 23 printed <code>ĐẠT</code> (passed). With the guard (LỖI = error, mã thoát = exit code):</p>
<div class="out">$ node audit.mjs src 2026-12-08
LỖI: rules.json thiếu "regex" ở luật: labflow-no-raw-unsafe, labflow-exec-concat
[mã thoát 2]</div>
<p>Five suppressions, four broken, covering all the kinds of rot. Line 23 is orphaned: <code>countRooms</code> no longer runs raw SQL, but the comment remains, ready to hide whoever writes raw SQL back onto that line.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — typing a bare nosemgrep to save time.</strong> It hides every rule, including rules the team adds next month. Always name the ID, one place per suppression. If one rule needs silencing in dozens of places, the problem is the rule: fix the rule.</p></div>

<h3>Fix, suppress correctly, rescan</h3>
<p>Triage each one: three are fixed in code, the orphan only needs its comment removed, and one is a genuine false positive (constant SQL) that keeps its exception. The new <code>oldReport</code> assumes the team merged the per-year tables into one <code>report</code> table with a <code>year</code> column. Save as <code>src-fixed/repo.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow data layer (after triage)
import { execFile } from 'node:child_process';

export function byRoom(db, room) {
  return db.$queryRaw&#96;SELECT * FROM bookings WHERE room = &#36;{room}&#96;;
}

export function monthly(db) {
  // triage: owner=an.nv until=2027-03-01 ticket=LAB-142 reason=SQL la hang so, khong co du lieu ngoai
  // nosemgrep: labflow-no-raw-unsafe
  return db.$queryRawUnsafe('SELECT month, total FROM monthly_report');
}

export function oldReport(db, year) {
  return db.$queryRaw&#96;SELECT * FROM report WHERE year = &#36;{Number(year)}&#96;;
}

export function countRooms(db) {
  return db.room.count();
}

export function exportCsv(db, name) {
  if (!/^[A-Za-z0-9_-]+$/.test(name)) throw new Error('tên tệp không hợp lệ');
  execFile('zip', [&#96;./&#36;{name}.zip&#96;, 'data.csv']);
}</code></pre>
<div class="out">$ node 01-scan.mjs src-fixed
MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code
=&gt; hiện 0, bị che 1
[mã thoát 0]
$ node audit.mjs src-fixed 2026-12-08
ĐẠT  repo.mjs:10
=&gt; 1 chỗ tắt, 0 chỗ hỏng (ngày soát 2026-12-08)
[mã thoát 0]
$ node audit.mjs src-fixed 2027-03-02
HỎNG repo.mjs:10
       - HẾT HẠN 2027-03-01 (người nhận: an.nv, LAB-142)
=&gt; 1 chỗ tắt, 1 chỗ hỏng (ngày soát 2027-03-02)
[mã thoát 1]</div>
<p>The last run pretends today is 2 March 2027: same code, nobody touched it, and the checker goes red because the exception expired. That is what we want. Red does not mean a new hole; it means "time is up, look again, then extend or fix".</p>

<h3>How wide a suppression reaches: see it with a real tool</h3>
<p>The authoring machine has no Semgrep, but it has <strong>ShellCheck</strong> (a bash script checker). The idea of scope is the same. The ShellCheck wiki says a directive right after the <strong>shebang</strong> (the <code>#!</code> first line) applies to the <strong>entire script</strong>; placed before a command, it applies only to that command. These two files differ only in placement:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# shellcheck disable=SC2086
target=&#36;{1:?}
opts="-l -a"
ls $opts
rm -r -- $target</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
target=&#36;{1:?}
opts="-l -a"
# shellcheck disable=SC2086 # opts is split into words on purpose
ls $opts
rm -r -- $target</code></pre>
<div class="out">$ shellcheck -f gcc file-wide.sh
[mã thoát 0]
$ shellcheck -f gcc one-line.sh
one-line.sh:6:10: note: Double quote to prevent globbing and word splitting. [SC2086]
[mã thoát 1]</div>
<p>The first file is green although <code>rm -r -- $target</code> is unquoted: a path with a space is split into several arguments and the wrong thing is deleted. The second catches line 6. ShellCheck lets you write the reason at the end of the directive line, as above.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Narrowest</span><span class="lz-v">One line, one rule ID. Make it the default.</span></div>
<div class="lz-layer"><span class="lz-k">One line, all rules</span><span class="lz-v">Bare nosemgrep. Avoid.</span></div>
<div class="lz-layer"><span class="lz-k">Whole file or folder</span><span class="lz-v">.semgrepignore, a directive at the top of a script. Only for generated or vendored code.</span></div>
<div class="lz-layer"><span class="lz-k">Widest</span><span class="lz-v">Rule switched off for the repository. Needs team agreement and a written reason.</span></div>
</div>

<h3>Dismissing on GitHub: the team has to enforce the note</h3>
<p>With CodeQL (<a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">lesson 3.3</a>), alerts live in the Security tab. <strong>Dismissed</strong> (closed without a fix) differs from <strong>fixed</strong> (corrected in code). Per the GitHub documentation (read on 8 December 2026):</p>
<ul>
<li>The comment is <strong>optional</strong>. GitHub does not force it, so the team must.</li>
<li>A dismissed alert is closed in <strong>all branches</strong>, and can be reopened from the list of closed alerts.</li>
<li>The REST API lists four reasons: <code>false positive</code>, <code>won't fix</code>, <code>used in tests</code>, <code>mitigated</code>. The response schema caps the comment at 280 characters.</li>
</ul>
<p>A note that fits in 280 characters: <strong>ticket; why; review date</strong>. Example: <code>LAB-142; ten bang lay tu danh sach co dinh; xem lai 2027-03-01</code> ("table name comes from a fixed list; review on 2027-03-01"). To dismiss through the API, replace <code>OWNER/REPO</code> and the alert number with your own:</p>
<pre><code class="language-bash">gh api --method PATCH repos/OWNER/REPO/code-scanning/alerts/12 &#92;
  -f state=dismissed &#92;
  -f dismissed_reason='false positive' &#92;
  -f dismissed_comment='LAB-142; ten bang lay tu danh sach co dinh; xem lai 2027-03-01'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not call real GitHub) — on your machine you should see:</strong> the alert shown as closed on the web, with that reason and comment. Done when it appears in the filtered list of closed alerts. Only do this on your own repository; the token needs the permission listed on the REST API page.</p></div>

<h3>Reviewing dismissals with a script</h3>
<p>On your repository, pull the list into a file:</p>
<pre><code class="language-bash">gh api --paginate --slurp 'repos/OWNER/REPO/code-scanning/alerts?state=dismissed' | jq 'add' > dismissed.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not call real GitHub) — on your machine you should see:</strong> a JSON array of alerts, each with <code>dismissed_reason</code>, <code>dismissed_comment</code>, <code>dismissed_by</code>. Done when <code>jq length dismissed.json</code> prints the number you see on the web.</p></div>
<p>To practise without GitHub, use <strong>made-up</strong> data with the same field names, saved as <code>alerts-mau.json</code>:</p>
<pre><code class="language-json">[
  { "number": 3, "state": "dismissed", "rule": { "id": "js/sql-injection" },
    "most_recent_instance": { "location": { "path": "src/rooms/repo.js" } },
    "dismissed_reason": "false positive", "dismissed_at": "2026-11-02T08:10:00Z",
    "dismissed_by": { "login": "dev-a" }, "dismissed_comment": null },
  { "number": 7, "state": "dismissed", "rule": { "id": "js/path-injection" },
    "most_recent_instance": { "location": { "path": "src/export/file.js" } },
    "dismissed_reason": "used in tests", "dismissed_at": "2026-11-05T02:00:00Z",
    "dismissed_by": { "login": "dev-b" }, "dismissed_comment": "chi dung khi test" },
  { "number": 9, "state": "dismissed", "rule": { "id": "js/missing-rate-limiting" },
    "most_recent_instance": { "location": { "path": "src/auth/login.js" } },
    "dismissed_reason": "won't fix", "dismissed_at": "2026-05-12T09:30:00Z",
    "dismissed_by": { "login": "dev-a" }, "dismissed_comment": "LAB-061; nginx da gioi han; xem lai 2026-08-12" },
  { "number": 12, "state": "dismissed", "rule": { "id": "js/sql-injection" },
    "most_recent_instance": { "location": { "path": "src/report/repo.js" } },
    "dismissed_reason": "false positive", "dismissed_at": "2026-12-01T04:45:00Z",
    "dismissed_by": { "login": "dev-c" }, "dismissed_comment": "LAB-142; ten bang lay tu danh sach co dinh; xem lai 2027-03-01" }
]</code></pre>
<pre><code class="language-javascript">// Review dismissals. Input uses the field names of GitHub's code scanning REST API.
import fs from 'node:fs';

const [file, today = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const alerts = JSON.parse(fs.readFileSync(file, 'utf8'));
const TEST_PATH = /(^|&#92;/)(tests?|__tests__)&#92;/|&#92;.(test|spec)&#92;.[jt]s$/;

let bad = 0;
for (const a of alerts.filter((x) =&gt; x.state === 'dismissed')) {
  const note = a.dismissed_comment ?? '';
  const where = a.most_recent_instance?.location?.path ?? '';
  const errors = [];
  if (!note) errors.push('không có ghi chú');
  else {
    if (!/&#92;b[A-Z]+-&#92;d+&#92;b/.test(note)) errors.push('không có mã ticket');
    const until = note.match(/xem lai (&#92;d{4}-&#92;d{2}-&#92;d{2})/)?.[1];
    if (!until) errors.push('không có ngày xem lại');
    else if (until &lt; today) errors.push(&#96;quá ngày xem lại &#36;{until}&#96;);
  }
  if (a.dismissed_reason === 'used in tests' &amp;&amp; !TEST_PATH.test(where))
    errors.push('ghi "used in tests" nhưng tệp không nằm trong thư mục test');
  if (errors.length) bad++;
  console.log(&#96;&#36;{errors.length ? 'HỎNG' : 'ĐẠT '} #&#36;{a.number} &#36;{a.rule.id} | &#36;{a.dismissed_reason} | &#36;{a.dismissed_by?.login ?? '?'} | &#36;{where}&#96;);
  for (const e of errors) console.log(&#96;       - &#36;{e}&#96;);
}
console.log(&#96;=&gt; &#36;{bad} lần dismiss cần xem lại (ngày rà &#36;{today}); dữ liệu: &#36;{file}&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<div class="out">$ node 05-ra-dismiss.mjs alerts-mau.json 2026-12-08
HỎNG #3 js/sql-injection | false positive | dev-a | src/rooms/repo.js
       - không có ghi chú
HỎNG #7 js/path-injection | used in tests | dev-b | src/export/file.js
       - không có mã ticket
       - không có ngày xem lại
       - ghi "used in tests" nhưng tệp không nằm trong thư mục test
HỎNG #9 js/missing-rate-limiting | won't fix | dev-a | src/auth/login.js
       - quá ngày xem lại 2026-08-12
ĐẠT  #12 js/sql-injection | false positive | dev-c | src/report/repo.js
=&gt; 3 lần dismiss cần xem lại (ngày rà 2026-12-08); dữ liệu: alerts-mau.json
[mã thoát 1]</div>
<p>Alert 7 is the scariest: "used in tests" on a data export file outside any test folder. (The messages read: no comment, no ticket, no review date, past the review date.) The test-path guess belongs to this lesson; adapt it to your project. Count quickly by rule and reason with <code>jq</code> (a JSON tool), saved as <code>06-jq.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
jq -r '.[] | select(.state == "dismissed") | [.rule.id, .dismissed_reason] | @tsv' alerts-mau.json |
  sort | uniq -c | sort -rn</code></pre>
<div class="out">$ ./06-jq.sh
   2 js/sql-injection	false positive
   1 js/path-injection	used in tests
   1 js/missing-rate-limiting	won't fix</div>
<p>A rule repeatedly dismissed as "false positive" is a signal to sharpen it, or to model your team's sanitising function, rather than click dismiss a tenth time.</p>

<h3>Periodic review: let the calendar be your memory</h3>
<p>The checker must run even when nobody remembers. Copy <code>scan.mjs</code>, <code>audit.mjs</code> and <code>rules.json</code> into <code>tools/</code> in the repository, then add this workflow under <code>.github/workflows/</code>. The checker reads only <code>.mjs</code> files directly inside <code>src</code>; a real project must extend it to subfolders and <code>.ts</code>.</p>
<div class="callout danger"><p><strong>Orphan detection here is only valid with the simulated regex rules.</strong> Do not swap <code>rules.json</code> for a list of Semgrep rule IDs and trust it: without <code>regex</code>, <code>audit.mjs</code> reports an error and exits. A real project must take the findings from the JSON of <code>semgrep scan --disable-nosem</code> (command at the end of this section) and compare locations: a comment on line N still has a job when there is a finding in the same file, with the same ID, starting on line N (comment at the end of a code line) or N+1 (comment on its own line). No such finding means orphaned, provided the file really was scanned. This lesson does not ship that comparison.</p></div>
<pre><code class="language-yaml">name: security-review-weekly
on:
  schedule:
    - cron: '17 1 * * 1' # Monday 01:17 UTC = 08:17 Vietnam time
  workflow_dispatch:
  pull_request:

permissions:
  contents: read

jobs:
  suppressions:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Audit nosemgrep comments
        run: node tools/audit.mjs src</code></pre>
<div class="out">js-yaml đọc được, khoá cấp cao: name, on, permissions, jobs
actionlint: không có lỗi</div>
<p>Three facts about <code>schedule</code> from the GitHub documentation: it runs only on the <strong>default branch</strong>; it can be delayed under load, especially at the start of an hour (hence minute 17); and in a public repository, schedules are <strong>disabled automatically after 60 days without repository activity</strong>. The review schedule itself can rot. The workflow also runs on every PR (pull request) so a badly formed suppression is stopped at once, provided you make it a required check (<a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>). Note that an expired exception then turns unrelated PRs red too. For something gentler, only warn on PRs and fail the weekly run.</p>
<p>The periodic run should also scan once without obeying the comments, to see the findings hidden by <code>nosemgrep</code> comments. Keep <code>--no-rewrite-rule-ids</code> as in lesson 3.2 so that the IDs printed in the report equal the IDs in your triage log and do not change with the rule folder’s path (comments with the short ID match with or without the flag); <code>--metrics=off</code> sends no usage metrics, consistent with that lesson:</p>
<pre><code class="language-bash">semgrep scan --config rules/ --disable-nosem --no-rewrite-rule-ids --metrics=off --json --output all-findings.json</code></pre>
<p>Print "file:line ID" for the comparison:</p>
<pre><code class="language-bash">jq -r '.results[] | "&#92;(.path):&#92;(.start.line) &#92;(.check_id)"' all-findings.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep) — on your machine you should see:</strong> a report that includes the findings sitting under <code>nosemgrep</code>, with IDs matching those in your comments. Done when it has no fewer findings than a normal scan of the same code. (The <code>jq</code> command was only tried on a hand-written JSON file, not on a real Semgrep report.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking --disable-nosem shows everything.</strong> The flag only ignores <code>nosemgrep</code> comments. Files excluded by <code>.semgrepignore</code> are still not scanned. When the repository has no such file, Semgrep uses a default template that includes <code>test/</code>, <code>tests/</code>, <code>vendor/</code>, <code>build/</code>, <code>dist/</code>, <code>node_modules/</code>. Review <code>.semgrepignore</code> as a separate task: read the repository's file (or the default template if there is none) and ask of each line "does this folder hold code that really runs?".</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Every PR</span><span class="lz-t">Check the shape</span><span class="lz-d">New suppressions need an ID, owner, expiry; someone else approves.</span></div>
<div class="lz-step"><span class="lz-k">Weekly</span><span class="lz-t">Expired and orphaned</span><span class="lz-d">Remove, fix, or extend with a fresh reason.</span></div>
<div class="lz-step"><span class="lz-k">Monthly</span><span class="lz-t">Review dismissals</span><span class="lz-d">No comment: reopen or complete it.</span></div>
<div class="lz-step"><span class="lz-k">Quarterly</span><span class="lz-t">Measure each rule</span><span class="lz-d">Sharpen, demote to report-only, or promote to blocking.</span></div>
</div>
<p>Weekly, monthly and quarterly are this lesson's suggestion; pick what your team can keep, as long as a named person does it.</p>

<h3>A real case: the alert was sent but reached nobody (GitLab.com, 2017)</h3>
<p>From GitLab's official postmortem (incident report): on 31 January 2017, GitLab.com had a major outage and lost database changes (projects, comments, user accounts, issues, snippets) made between about 17:20 and 00:00 UTC. One of the backup routes, using <code>pg_dump</code>, had already been failing: the tool was version 9.2 while the server ran PostgreSQL 9.6. Cron (scheduled jobs) did send email on failure, but the mail was not signed under DMARC (a sender authentication rule), so the receiving server rejected it. The report says they were never aware the backups were failing until it was too late.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Backup fails</span><span class="lz-d">pg_dump version mismatch, stops with an error.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Alert is sent</span><span class="lz-d">Email from cron.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Rejected</span><span class="lz-d">No DMARC signature, nobody receives it.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Silence</span><span class="lz-d">No failure message, so all seems well.</span></div>
</div>
<p>Nobody clicked "off" here; the alert was lost on the way. The effect matches a forgotten suppression: <strong>silence is read as safety</strong>. The defences this lesson draws for the periodic review:</p>
<ul>
<li><strong>Test the alert path of the scheduled run itself.</strong> Running by hand on your machine sends no notification; a PR or <code>workflow_dispatch</code> run on a trial branch notifies whoever triggered it, not the schedule's recipient; and <code>schedule</code> runs only on the default branch. The workflow above also passes no date to <code>audit.mjs</code>. So test it where it lives:
<ol>
<li>While at least one suppression exists, temporarily change the <code>run</code> line on the <strong>default branch</strong> to <code>node tools/audit.mjs src 2099-01-01</code>. Leave the <code>cron</code> line alone, because editing the cron syntax can change the recipient.</li>
<li>Wait for a <code>schedule</code> run to go red (with a weekly schedule, up to about a week, possibly delayed further).</li>
<li>Ask the person responsible: did you receive the notification?</li>
<li>Restore the <code>run</code> line.</li>
</ol>
During the test, PR and manual runs that use this command go red too. If the workflow is a required check, it blocks the temporary PR and every other PR: tell the team first and agree how to merge the change and how to revert it.</li>
<li><strong>Know whom GitHub notifies.</strong> According to the GitHub documentation, notifications for scheduled runs go to the user who created the workflow; if someone else edits the <code>cron</code> syntax, later ones go to that person; if the workflow is disabled and re-enabled, they go to whoever re-enabled it. That person must also have Actions notifications (email or on GitHub) turned on in their notification settings. If the whole team needs to know, add a separate reporting step that runs when the scheduled run fails (<code>if: failure() &amp;&amp; github.event_name == 'schedule'</code>), for example posting to the team chat, and test that step the same way. The workflow in this lesson does not include it.</li>
<li><strong>Watch for "did not run" too:</strong> each week someone checks the workflow's last run date, because a disabled schedule turns nothing red.</li>
<li><strong>Name an owner.</strong> Among the improvements GitLab listed afterwards are "assign an owner for data durability" and "Prometheus monitoring for backups".</li>
</ul>

<h3>Measure the share of real findings: which rules can be trusted</h3>
<p>To measure, log each triage: which rule, what outcome. The main number:</p>
<pre><code class="language-text">precision = true positives / (true positives + false positives)</code></pre>
<p>Open findings stay out of the denominator, because nobody knows yet whether they are real. The log records outcomes with five values. The first four values match the four outcomes you learned; the fifth, <code>open</code>, means not triaged yet. Note that <code>no-action</code> (matching "test code") means <strong>closed without changing anything</strong>, for example a finding in test code or in code about to be removed.</p>
<table><thead><tr><th>Value in the log</th><th>Corresponds to</th><th>In precision?</th><th>In "no action"?</th></tr></thead><tbody>
<tr><td><code>fixed</code></td><td>True positive, fixed</td><td>Yes, as real</td><td>No</td></tr>
<tr><td><code>accepted-risk</code></td><td>Risk accepted</td><td>Yes, as real</td><td>Yes</td></tr>
<tr><td><code>false-positive</code></td><td>False positive</td><td>Yes, as false</td><td>Yes</td></tr>
<tr><td><code>no-action</code></td><td>Test code, code about to go</td><td>No</td><td>Yes</td></tr>
<tr><td><code>open</code></td><td>Not triaged yet</td><td>No (open column)</td><td>No, not closed</td></tr>
</tbody></table>
<p>Create a <strong>made-up</strong> log with <code>tao-so.mjs</code>:</p>
<pre><code class="language-javascript">// Create a MADE-UP triage log (60 rows) for practice: [rule, outcome, row count]
import fs from 'node:fs';

const spec = [
  ['sql-concat', 'fixed', 18], ['sql-concat', 'false-positive', 2],
  ['exec-concat', 'fixed', 4],
  ['path-join', 'fixed', 3], ['path-join', 'false-positive', 9],
  ['path-join', 'accepted-risk', 2], ['path-join', 'no-action', 6],
  ['weak-random', 'fixed', 7], ['weak-random', 'false-positive', 5], ['weak-random', 'open', 4],
];
const rows = spec.flatMap(([rule, verdict, n]) =&gt; Array(n).fill({ rule, verdict }));
fs.writeFileSync(new URL('./triage-log.json', import.meta.url), JSON.stringify(rows));
console.log(&#96;đã ghi &#36;{rows.length} dòng vào triage-log.json&#96;);</code></pre>
<pre><code class="language-javascript">// Measure each rule from the triage log. The log here is MADE-UP data.
import fs from 'node:fs';

const log = JSON.parse(fs.readFileSync(new URL('./triage-log.json', import.meta.url), 'utf8'));
// 95% Wilson interval: where the true share may lie when samples are few
function wilson(k, n, z = 1.96) {
  const p = k / n, d = 1 + z * z / n;
  const mid = (p + z * z / (2 * n)) / d;
  const half = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
  return [mid - half, mid + half];
}
const pct = (x) =&gt; &#96;&#36;{Math.round(x * 100)}%&#96;.padStart(4);

console.log('luật         xem  đúng  giả  treo  đúng/(đúng+giả)  khoảng 95%    không-hành-động');
for (const rule of [...new Set(log.map((r) =&gt; r.rule))]) {
  const rows = log.filter((r) =&gt; r.rule === rule);
  const n = (...v) =&gt; rows.filter((r) =&gt; v.includes(r.verdict)).length;
  const real = n('fixed', 'accepted-risk');   // a real bug, including accepted risk
  const fake = n('false-positive');
  const pending = n('open');
  const idle = n('false-positive', 'accepted-risk', 'no-action');
  const closed = rows.length - pending;
  const [lo, hi] = wilson(real, real + fake);
  console.log(&#96;&#36;{rule.padEnd(12)} &#36;{String(rows.length).padStart(3)} &#36;{String(real).padStart(5)} &#36;{String(fake).padStart(4)} &#36;{String(pending).padStart(5)}  &#36;{pct(real / (real + fake)).padStart(15)}  &#36;{pct(lo)}–&#36;{pct(hi)}   &#36;{pct(idle / closed).padStart(12)}&#96;);
}</code></pre>
<div class="out">$ node tao-so.mjs
đã ghi 60 dòng vào triage-log.json</div>
<div class="out">$ node 07-do-luong.mjs
luật         xem  đúng  giả  treo  đúng/(đúng+giả)  khoảng 95%    không-hành-động
sql-concat    20    18    2     0              90%   70%– 97%            10%
exec-concat    4     4    0     0             100%   51%–100%             0%
path-join     20     5    9     0              36%   16%– 61%            85%
weak-random   16     7    5     4              58%   32%– 81%            42%</div>
<p>Reading the table (columns: rule, seen, real, false, open, precision, 95% interval, no action). Start with the stumbling point: <code>path-join</code> has 20 seen, yet real 5 + false 9 + open 0 is only 14. The other six are <code>no-action</code>, which has no column of its own:</p>
<pre><code class="language-text">path-join: 20 = 5 real (3 fixed + 2 accepted-risk) + 9 false + 6 no-action + 0 open
precision  = 5 / (5 + 9)        = 36%
no action  = (9 + 2 + 6) / 20   = 85%</code></pre>
<ul>
<li><code>exec-concat</code> scores 100% on only 4 samples: its <strong>95% interval</strong> (Wilson interval, an estimate suited to small samples) runs from 51% to 100%. Nothing to boast about yet.</li>
<li><code>path-join</code> is right only 36% of the time, and 85% of its closed findings led to no fix. Sharpen it first.</li>
<li><code>weak-random</code> still has 4 open: finish them before concluding.</li>
</ul>
<p>The "no action" column is close to the <strong>effective false positive</strong> in the book Software Engineering at Google: an issue where developers took no positive action after seeing it. That chapter sets <strong>less than 10%</strong> as a criterion for a check. Counting "risk accepted" in this column is this lesson's choice. On that basis <code>sql-concat</code> sits at exactly 10%, so it is not yet "less than". Google also describes a "Not useful" button in its internal tool, so users can report back to the check's author.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — naming the number wrongly.</strong> In statistics, "true positive rate" is <strong>recall</strong>: of all the real bugs, how many the tool caught. "Of the alerts, how many are real" is <strong>precision</strong>. Many people say "true positive rate" when they mean precision. In reports and interviews, write the formula. You cannot compute recall from the alert log, because a missed bug raises no alert.</p></div>

<h3>Sharpen a noisy rule without blinding it</h3>
<p>Tightening a rule to cut noise easily makes it miss bugs. The safeguard is a <strong>labelled</strong> sample set (bug or not), run against every version of the rule. Save as <code>corpus.json</code> and <code>08-mai-luat.mjs</code> (sót = missed):</p>
<pre><code class="language-json">[
  { "bug": true,  "code": "exec('ping ' + req.query.host)" },
  { "bug": true,  "code": "exec(&#96;ping &#36;{req.query.host}&#96;)" },
  { "bug": true,  "code": "const cmd = 'ping ' + host; exec(cmd)" },
  { "bug": false, "code": "exec('git rev-parse ' + 'HEAD')" },
  { "bug": false, "code": "exec('ls -l')" },
  { "bug": false, "code": "execFile('ping', [host])" },
  { "bug": false, "code": "exec('echo ' + Number(count))" }
]</code></pre>
<pre><code class="language-javascript">// Sharpen a noisy rule: measure BOTH false positives and misses on labelled samples.
import fs from 'node:fs';

const corpus = JSON.parse(fs.readFileSync(new URL('./corpus.json', import.meta.url), 'utf8'));
const versions = {
  'v1 mọi exec': /&#92;bexec&#92;(/,
  'v2 exec có nối chuỗi': /&#92;bexec&#92;([^)]*&#92;+/,
  'v3 có req.* trong exec': /&#92;bexec&#92;([^)]*req&#92;./,
};
console.log('MÔ PHỎNG luật bằng regex (không phải Semgrep thật)');
for (const [name, re] of Object.entries(versions)) {
  const hit = corpus.filter((c) =&gt; re.test(c.code));
  const tp = hit.filter((c) =&gt; c.bug).length;
  const bugs = corpus.filter((c) =&gt; c.bug);
  console.log(&#96;&#36;{name.padEnd(24)} báo &#36;{hit.length}  đúng &#36;{tp}  giả &#36;{hit.length - tp}  sót &#36;{bugs.length - tp}  | precision &#36;{tp}/&#36;{hit.length}  recall &#36;{tp}/&#36;{bugs.length}&#96;);
  for (const c of bugs.filter((b) =&gt; !re.test(b.code))) console.log(&#96;      sót: &#36;{c.code}&#96;);
}</code></pre>
<div class="out">$ node 08-mai-luat.mjs
MÔ PHỎNG luật bằng regex (không phải Semgrep thật)
v1 mọi exec              báo 6  đúng 3  giả 3  sót 0  | precision 3/6  recall 3/3
v2 exec có nối chuỗi     báo 3  đúng 1  giả 2  sót 2  | precision 1/3  recall 1/3
      sót: exec(&#96;ping &#36;{req.query.host}&#96;)
      sót: const cmd = 'ping ' + host; exec(cmd)
v3 có req.* trong exec   báo 2  đúng 2  giả 0  sót 1  | precision 2/2  recall 2/3
      sót: const cmd = 'ping ' + host; exec(cmd)</div>
<p>Version v2 looks "more specific" than v1 but is worse on both numbers: precision drops and two bugs are missed. v3 has no false positives but misses the case that goes through a variable. A regex cannot follow data flow; that is the job of taint mode (<a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a>). Semgrep has this sample mechanism built in: <code>ruleid:</code> and <code>ok:</code> comments plus a test command, taught in that lesson.</p>

<h3>The attacker's angle: silencing the alarm legitimately</h3>
<p>Someone hiding dangerous code, or simply someone late on a deadline, does not need to break the scanner. They use its own off switch.</p>
<table><thead><tr><th>Trick</th><th>How to notice</th><th>Defence</th></tr></thead><tbody>
<tr><td>Add <code>nosemgrep</code> in a PR with a plausible triage line</td><td>The diff has a new nosemgrep</td><td>A second person approves; the checker tests shape, not whether the reason is true</td></tr>
<tr><td>Edit <code>tools/audit.mjs</code> or <code>.semgrepignore</code> too</td><td>The PR touches security files</td><td>CODEOWNERS (<a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4</a>) <strong>plus</strong> required code owner review (see below the table)</td></tr>
<tr><td>Quietly dismiss on the web</td><td>Leaves nothing in the diff</td><td>Pull the dismissal list regularly; compare who dismissed with who wrote the code</td></tr>
<tr><td>Push the date back forever</td><td>Git history of the until line</td><td>Extensions need approval too; after two, escalate</td></tr>
</tbody></table>
<p><strong>A CODEOWNERS file alone does not block a merge:</strong> it only requests review from the owners automatically. To block, you must enable <strong>"Require review from Code Owners"</strong> in branch protection or in a ruleset. The files to protect include <code>tools/</code> (it holds <code>rules.json</code> and <code>scan.mjs</code>), <code>.github/workflows/</code> and CODEOWNERS itself. Example <code>.github/CODEOWNERS</code>; replace <code>@OWNER</code> with a person or team that has write access:</p>
<pre><code class="language-text">/.semgrepignore       @OWNER
/rules/               @OWNER
/tools/               @OWNER
/.github/workflows/   @OWNER
/.github/CODEOWNERS   @OWNER</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (needs a real GitHub repository) — on your machine you should see:</strong> someone else's PR editing <code>tools/rules.json</code> cannot be merged until a code owner approves. When one line lists several owners, one approval from any of them is enough.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if the scanner reports a real API key?</strong> There is no suppression route. Revoke and rotate first (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>).</li>
<li><strong>What if the release is tonight and a real bug remains?</strong> That is accepted risk, not a false positive: name it correctly, get someone with authority to approve, set a short expiry. See <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">lesson 9.2</a>.</li>
<li><strong>What if the owner has left?</strong> Assign by team or CODEOWNERS, and let the weekly review spot names no longer on the team.</li>
<li><strong>What if you change scanners?</strong> <code>nosemgrep</code> is Semgrep's own syntax; do not expect other tools to understand it. The reasons and tickets in your log are what travel.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>A <strong>security champion</strong> in the team approves exceptions and dismissals; authors do not approve their own.</li>
<li>The gate blocks only new, severe findings; the rest are warnings with an owner. Fix deadlines by severity (SLAs) come in <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>.</li>
<li>Client projects often come with a security checklist. "Why is this not fixed, and who agreed?" is answered by tickets and notes, not memory.</li>
<li>Track trends and feed them into the reporting of <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">lesson 10.3</a>.</li>
<li>In your first intern week you may well hear "the security check is red, have a look". Trace the data path, write your assessment with evidence, propose a fix. Do not add <code>nosemgrep</code> or dismiss on your own.</li>
</ul>

<h3>cuongthai.com today, and when a short list is enough</h3>
<div class="note-ct"><p>cuongthai.com currently runs lint and typecheck on GitHub Actions and deploys by script to one VPS (virtual private server). One person writes and reviews, so there is no "second person". Worth doing as soon as SAST is switched on: give every suppression an ID and a triage line, and have a version of <code>audit.mjs</code> check shape and expiry on a schedule (orphan checks need the Semgrep JSON comparison described above), because the person most likely to forget is yourself three months later.</p></div>
<p>Rule dashboards, Wilson intervals and approval flows are unnecessary while the whole repository has a handful of suppressions: rereading them monthly is enough. Per-rule measurement pays off once findings are too many to remember, or when a team must decide which rules may block merges.</p>

<h3>Interview questions</h3>
<ul>
<li><strong>Intern/fresher — SAST reports something you believe is a false positive. What do you do?</strong><br><em>Model answer:</em> Trace the data from source to dangerous function and look for sanitising. If sure, suppress that rule at that place, write reason and ticket, ask someone to approve.<br><em>Follow-up:</em> Why not disable the rule? It still catches real bugs elsewhere.<br><em>Common mistake:</em> "Add nosemgrep so the pipeline goes green".</li>
<li><strong>1–2 years — How do you stop exceptions living forever?</strong><br><em>Model answer:</em> Each has an owner and expiry; a scheduled checker reports overdue and orphaned ones.<br><em>Follow-up:</em> Why detect orphans? A leftover comment hides new code written there.<br><em>Common mistake:</em> "We review yearly" without saying who or how.</li>
<li><strong>1–2 years — "False positive" versus "risk accepted"?</strong><br><em>Model answer:</em> One has no bug; the other has an unfixed bug and needs an approver and an expiry.<br><em>Follow-up:</em> Why is mislabelling dangerous? The debt drops out of reports.<br><em>Common mistake:</em> Calling both "ignore".</li>
<li><strong>3+ years — The team says the scanner is too noisy. What do you do?</strong><br><em>Model answer:</em> Measure precision and no-action share per rule; sharpen the worst on a labelled set; rules not yet trusted report but do not block.<br><em>Follow-up:</em> Why is precision alone not enough? You can score high while missing nearly everything; you need samples to measure recall.<br><em>Common mistake:</em> Calling precision the "true positive rate".</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>rules.json</code>, <code>scan.mjs</code>, <code>01-scan.mjs</code>, <code>audit.mjs</code> and <code>src/repo.mjs</code> into an empty folder. Run <code>node 01-scan.mjs src</code>, then add <code>--disable-nosem</code>.</li>
<li>Run <code>node audit.mjs src 2026-12-08</code>. For each HỎNG entry, write down which of the four outcomes applies, or none, and what has to be done.</li>
<li>Edit <code>src/repo.mjs</code> until the checker is no longer red. A bare <code>nosemgrep</code> is not allowed. <strong>Keep the <code>monthly</code> exception as it is</strong> (the comments and the call under them): step 4 needs it. Switching it to <code>$queryRaw</code> is also a valid fix, but then no exception is left to expire.</li>
<li>Rerun with the date <code>2027-03-02</code> and explain why it is red although the code did not change.</li>
<li>Add <code>// nosem</code> to any line, run the checker, read the errors, then remove it.</li>
</ol><p><strong>Done when:</strong> step 3 prints <code>0 chỗ hỏng</code> and <code>node 01-scan.mjs src</code> prints <code>hiện 0</code>; step 4 prints <code>HẾT HẠN 2027-03-01</code>; step 5 shows <code>DẠNG CŨ nosem</code>.</p>
<p><strong>Answers for step 2 (read after trying):</strong></p>
<ul>
<li><strong>Line 5</strong> (<code>byRoom</code>): true positive, fix it. <code>room</code> is concatenated straight into SQL.</li>
<li><strong>Line 17</strong> (<code>oldReport</code>): true positive, fix it. The function still concatenates; the promise "the controller casts it" lives elsewhere and this file cannot prove it, and the exception has expired.</li>
<li><strong>Line 23</strong> (<code>countRooms</code>): none of the four outcomes, because there is no finding left to triage. Just remove the orphaned comment (and its triage line).</li>
<li><strong>Line 28</strong> (<code>exportCsv</code>): true positive, fix it. <code>name</code> reaches both an operating system command and raw SQL.</li>
<li>Line 11 (<code>monthly</code>) passes: a time-limited false positive, leave it.</li>
</ul></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Triage</span><span class="v">Examining a finding and deciding its outcome.</span></div>
<div class="kv"><span class="k">Suppression</span><span class="v">Telling the tool to stop reporting one place.</span></div>
<div class="kv"><span class="k">Dismiss</span><span class="v">Closing a GitHub alert, with a reason, without fixing it.</span></div>
<div class="kv"><span class="k">Risk accepted</span><span class="v">A real bug allowed to exist for a limited time.</span></div>
<div class="kv"><span class="k">Orphaned suppression</span><span class="v">A suppression comment with nothing left to hide.</span></div>
<div class="kv"><span class="k">Precision</span><span class="v">Of what was reported, how much is real.</span></div>
<div class="kv"><span class="k">Recall</span><span class="v">Of the real bugs, how many were caught.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Suppress as narrowly as possible: one line, one rule ID, never a bare nosemgrep.</li>
<li>Every suppression has an owner, reason, ticket and expiry, in a machine-readable shape.</li>
<li>GitHub allows dismissal without a comment, so the team must require and review it.</li>
<li>A scheduled checker finds expired and orphaned ones, and that schedule needs watching too.</li>
<li>Separate precision from recall; when sharpening a rule, measure both noise and misses.</li>
</ul>
<a class="link-card" href="https://docs.semgrep.dev/ignoring-files-folders-code" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Ignoring files and code</span><span class="lc-sub">nosemgrep syntax, placement, rule IDs and .semgrepignore.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">What --disable-nosem, --no-rewrite-rule-ids and --metrics mean.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/managing-code-scanning-alerts/resolving-code-scanning-alerts" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitHub — Resolving code scanning alerts</span><span class="lc-sub">How fixing differs from dismissing, and how to reopen.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/rest/code-scanning/code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">GitHub REST API — Code scanning</span><span class="lc-sub">Field names, dismissal reasons and endpoints for your own review.</span></span>
</a>
<a class="link-card" href="https://abseil.io/resources/swe-book/html/ch20.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Software Engineering at Google — Static Analysis</span><span class="lc-sub">Effective false positives and keeping developer trust.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — Events that trigger workflows</span><span class="lc-sub">The schedule section: default branch, delays, auto-disable.</span></span>
</a>
<a class="link-card" href="https://github.com/koalaman/shellcheck/wiki/Directive" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck wiki — Directive</span><span class="lc-sub">The scope of a disable directive.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">When owners are only requested, and when their approval is required.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">The case of backup failure alerts rejected in transit.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Phân loại và tắt cảnh báo</span>
<h2>Một cảnh báo được tắt đúng cách có người nhận, có lý do và có ngày bị hỏi lại</h2>
<p class="lead">Máy quét báo nhầm, hoặc báo đúng nhưng đội chưa sửa được: tắt thế nào để sang năm không thành lỗ hổng bị che? Học xong bạn viết được <code>nosemgrep</code> có phạm vi hẹp và lý do, dismiss cảnh báo GitHub có ghi chú, tự viết máy soát ngoại lệ quá hạn, và đo được luật nào đáng tin.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bảo mật web — bài 10.2</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions — bài 14.2</a>: dùng máy quét trong CI (tích hợp liên tục: máy tự kiểm mỗi lần đẩy mã) và đưa kết quả lên code scanning.</p></div>
<p>Trong khoá này, <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> nói về bốn câu hỏi phân loại và việc chỉ chặn lỗi mới. Bài này đi tiếp phần còn lại: giữ cho những chỗ đã tắt khỏi mục ruỗng.</p>

<h3>Tắt cảnh báo là một quyết định, không phải một cái nút</h3>
<p><strong>Triage</strong> (phân loại) là xem một cảnh báo rồi quyết định làm gì với nó. <strong>Suppression</strong> (tắt cảnh báo) là bảo máy quét đừng báo chỗ đó nữa. Liên tưởng: chuông báo cháy kêu vì khói bánh mì. Bạn có thể mở cửa sổ, đổi chỗ lò nướng, hoặc dán băng dính bịt chuông. Cách thứ ba nhanh nhất, và một năm sau không ai nhớ trên trần có cái chuông đã câm.</p>
<p><strong>Mục ruỗng</strong> ở đây nghĩa là: lúc tắt thì quyết định đúng, về sau mã đổi, người đổi, mà cái tắt vẫn nằm đó. Bốn kiểu hay gặp:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tắt quá rộng</div><div class="lz-nsub">Che cả dòng hay cả tệp, nên lỗi khác hoặc lỗi thêm sau cũng im.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Không lý do</div><div class="lz-nsub">Người sau không biết vì sao, nên không dám gỡ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không hạn</div><div class="lz-nsub">Lý do từng đúng ("đã ép kiểu ở nơi gọi") hết đúng mà không ai kiểm lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mồ côi</div><div class="lz-nsub">Dòng mã lỗi đã đi, chú thích tắt còn lại chờ che lỗi mới.</div></div></div>
</div>

<h3>Phân loại: bốn kết cục, mỗi kết cục để lại dấu vết</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đường đi</span><span class="lz-d">Dữ liệu từ đâu vào (source), chảy tới hàm nguy hiểm nào (sink).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hỏi: có lỗi thật không?</span><span class="lz-d">Kẻ ngoài điều khiển được giá trị đó không, có gì chặn ở giữa không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn kết cục</span><span class="lz-d">Sửa, báo giả, chấp nhận rủi ro, hoặc mã chỉ dùng trong test.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi lại</span><span class="lz-d">Người nhận, lý do, ticket, ngày xem lại. Ghi cả vào sổ để đo.</span></div>
</div>
<table><thead><tr><th>Kết cục</th><th>Nghĩa</th><th>Làm gì</th><th>Phải ghi</th></tr></thead><tbody>
<tr><td><strong>True positive</strong> (báo đúng)</td><td>Có lỗi thật</td><td>Sửa mã, quét lại</td><td>Ticket</td></tr>
<tr><td><strong>False positive</strong> (báo giả)</td><td>Máy hiểu sai</td><td>Mài luật; không mài được thì tắt tại chỗ</td><td>Bằng chứng vì sao không khai thác được</td></tr>
<tr><td><strong>Risk accepted</strong> (chấp nhận rủi ro)</td><td>Lỗi thật, chưa sửa</td><td>Ngoại lệ có hạn</td><td>Người duyệt, biện pháp bù, ngày hết hạn</td></tr>
<tr><td><strong>Test code</strong> (mã chỉ dùng khi test)</td><td>Không chạy ở production (bản thật)</td><td>Tắt hoặc loại thư mục test khỏi luật đó</td><td>Đường dẫn chứng minh là mã test</td></tr>
</tbody></table>
<p>Đừng nhập hai dòng giữa làm một. "Báo giả" nghĩa là không có gì phải sửa. "Chấp nhận rủi ro" nghĩa là còn nợ. Ghi nhầm nợ thành báo giả thì món nợ biến mất khỏi mọi báo cáo.</p>

<h3>Sân tập: năm chỗ tắt trong một tệp</h3>
<p>Cần Node 22 trở lên (dựng lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>). Tạo một thư mục trống, trong đó có thư mục <code>src</code>. Tệp <code>src/repo.mjs</code> chỉ để quét, không chạy. <code>$queryRawUnsafe</code> là hàm của Prisma nhận nguyên chuỗi SQL, đã viết luật cấm ở <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">bài 3.2</a>.</p>
<pre><code class="language-javascript">// Kho dữ liệu của LabFlow (bản mẫu cho bài 3.5)
import { exec } from 'node:child_process';

export function byRoom(db, room) {
  // nosemgrep
  return db.$queryRawUnsafe(&#96;SELECT * FROM bookings WHERE room = '&#36;{room}'&#96;);
}

export function monthly(db) {
  // triage: owner=an.nv until=2027-03-01 ticket=LAB-142 reason=SQL la hang so, khong co du lieu ngoai
  // nosemgrep: labflow-no-raw-unsafe
  return db.$queryRawUnsafe('SELECT month, total FROM monthly_report');
}

export function oldReport(db, year) {
  // triage: owner=binh.tt until=2026-09-30 ticket=LAB-087 reason=year da ep kieu so o controller
  // nosemgrep: labflow-no-raw-unsafe
  return db.$queryRawUnsafe('SELECT * FROM report_' + year);
}

export function countRooms(db) {
  // triage: owner=an.nv until=2027-03-01 ticket=LAB-150 reason=cho phep ham raw
  // nosemgrep: labflow-no-raw-unsafe
  return db.room.count();
}

export function exportCsv(db, name) {
  exec('zip ' + name + '.zip data.csv'); db.$queryRawUnsafe(name); // nosemgrep: labflow-no-raw-unsafe
}</code></pre>
<p>Hai luật, viết tạm bằng regex (biểu thức chính quy: mẫu để so chuỗi) cho gọn, lưu thành <code>rules.json</code>:</p>
<pre><code class="language-json">[
  { "id": "labflow-no-raw-unsafe", "regex": "&#92;&#92;$queryRawUnsafe&#92;&#92;s*&#92;&#92;(" },
  { "id": "labflow-exec-concat",   "regex": "&#92;&#92;bexec&#92;&#92;s*&#92;&#92;([^)]*&#92;&#92;+" }
]</code></pre>

<h3>nosemgrep: nắm đúng cú pháp trước</h3>
<p>Theo tài liệu Semgrep (đọc 08/12/2026):</p>
<ul>
<li>Chú thích <code>nosemgrep</code> đặt ở <strong>dòng đầu</strong> của đoạn khớp, hoặc <strong>dòng ngay trước</strong> nó.</li>
<li><code>nosemgrep</code> trần bỏ qua <strong>mọi luật</strong> ở đó. <code>nosemgrep: rule-id</code> chỉ bỏ qua luật đó; nhiều luật thì cách nhau bằng dấu phẩy.</li>
<li>Về namespace (phần tiền tố của ID): mặc định, luật nạp từ tệp cục bộ nằm trong thư mục con bị gắn thêm đường dẫn thư mục vào trước ID. Ví dụ của CLI reference: luật <code>foo</code> trong <code>test/rules.yaml</code> thành <code>test.foo</code>. Tài liệu dặn ghi ID kèm namespace, nhưng mã nguồn Semgrep còn chấp nhận <strong>phần đuôi</strong> của ID tính theo dấu chấm: <code>nosemgrep: foo</code> (ID ngắn) <strong>vẫn khớp</strong> <code>test.foo</code>. Đã chạy thử bằng Semgrep 1.188.0 ngày 09/12/2026.</li>
<li>Cờ <code>--no-rewrite-rule-ids</code> không cần cho việc khớp ID ngắn. Nó để ID <strong>in ra</strong> trong báo cáo, SARIF (định dạng chuẩn để trao đổi kết quả quét) hay sổ triage giữ nguyên như trong tệp YAML, không đổi theo đường dẫn. Chiều ngược lại thì phải để ý: khi có cờ, ID chỉ còn là <code>foo</code>, nên chú thích ghi ID dài <code>test.foo</code> <strong>không khớp</strong> nữa. Vì vậy trong chú thích, ghi ID ngắn.</li>
<li>Dạng cũ <code>nosem</code> đã bị đánh dấu lỗi thời (deprecated).</li>
<li>Cờ <code>--disable-nosem</code> bảo lệnh quét không nghe các chú thích này.</li>
</ul>
<table><thead><tr><th>Cách quét (tệp luật nằm ở <code>test/rules.yaml</code>)</th><th>ID Semgrep in ra</th><th><code>nosemgrep: foo</code> có khớp?</th><th><code>nosemgrep: test.foo</code> có khớp?</th></tr></thead><tbody>
<tr><td>Mặc định</td><td><code>test.foo</code></td><td>Có</td><td>Có</td></tr>
<tr><td>Thêm <code>--no-rewrite-rule-ids</code></td><td><code>foo</code></td><td>Có</td><td>Không</td></tr>
</tbody></table>
<p>Máy mô phỏng dưới đây làm đúng phần "cùng dòng hoặc dòng chỉ-chú-thích ngay trên". Nó <strong>bỏ qua</strong> mọi thứ khác của Semgrep: không phân tích cú pháp, không hiểu chú thích kiểu <code>/* */</code>. Lưu thành <code>scan.mjs</code> và <code>01-scan.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG cách Semgrep nghe chú thích nosemgrep. Luật ở đây chỉ là regex theo dòng.
import fs from 'node:fs';
import path from 'node:path';

export const rules = JSON.parse(fs.readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
// bắt cả dạng cũ nosem; bỏ sót kiểu chú thích /* */
const NOSEM = /&#92;/&#92;/&#92;s*nosem(grep)?(?![&#92;w-])(?::&#92;s*([&#92;w.-]+(?:&#92;s*,&#92;s*[&#92;w.-]+)*))?/;

export function parse(line) {
  const m = line.match(NOSEM);
  return m ? { old: !m[1], ids: m[2] ? m[2].split(',').map((s) =&gt; s.trim()) : null } : null;
}

export function scanFile(file) {
  const lines = fs.readFileSync(file, 'utf8').split('&#92;n');
  const found = [];
  lines.forEach((text, i) =&gt; {
    if (text.trim().startsWith('//')) return;
    for (const r of rules) {
      if (!new RegExp(r.regex).test(text)) continue;
      // chú thích được nghe nếu nằm CÙNG dòng, hoặc là dòng chỉ-chú-thích ngay TRÊN
      const above = lines[i - 1]?.trim().startsWith('//') ? i - 1 : -1;
      const at = [i, above].find((n) =&gt; {
        const s = n &gt;= 0 &amp;&amp; parse(lines[n]);
        return s &amp;&amp; (s.ids === null || s.ids.includes(r.id));
      });
      found.push({ rule: r.id, line: i + 1, by: at === undefined ? null : at + 1 });
    }
  });
  return { lines, found };
}

export const files = (dir) =&gt; fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.mjs')).sort().map((f) =&gt; path.join(dir, f));</code></pre>
<pre><code class="language-javascript">import path from 'node:path';
import { scanFile, files } from './scan.mjs';

const dir = process.argv[2];
const all = process.argv.includes('--disable-nosem');
console.log('MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code');
let shown = 0, hidden = 0;
for (const file of files(dir)) {
  for (const f of scanFile(file).found) {
    if (f.by &amp;&amp; !all) { hidden++; continue; }
    shown++;
    console.log(&#96;BÁO  &#36;{path.basename(file)}:&#36;{f.line}  &#36;{f.rule}&#96;);
  }
}
console.log(&#96;=&gt; hiện &#36;{shown}, bị che &#36;{hidden}&#96;);
process.exitCode = shown ? 1 : 0;</code></pre>
<p>Quét hai lần: một lần nghe chú thích, một lần không.</p>
<div class="out">$ node 01-scan.mjs src
MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code
BÁO  repo.mjs:28  labflow-exec-concat
=&gt; hiện 1, bị che 4
[mã thoát 1]
$ node 01-scan.mjs src --disable-nosem
MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code
BÁO  repo.mjs:6  labflow-no-raw-unsafe
BÁO  repo.mjs:12  labflow-no-raw-unsafe
BÁO  repo.mjs:18  labflow-no-raw-unsafe
BÁO  repo.mjs:28  labflow-no-raw-unsafe
BÁO  repo.mjs:28  labflow-exec-concat
=&gt; hiện 5, bị che 0
[mã thoát 1]</div>
<p>Lượt đầu nhìn rất yên: một phát hiện. Lượt sau cho thấy bốn phát hiện đang nằm dưới thảm. Dòng 28 đáng chú ý: tắt có ghi ID nên chỉ che luật SQL, còn luật <code>exec</code> (chạy lệnh hệ điều hành) vẫn kêu. Nếu dòng đó viết <code>nosemgrep</code> trần thì cả hai đã im.</p>

<h3>Lý do nằm đâu: một dòng triage mà máy đọc được</h3>
<p>Đội cần một khuôn cố định. Đây là <strong>quy ước của đội</strong>, không phải tính năng Semgrep:</p>
<pre><code class="language-javascript">// triage: owner=an.nv until=2027-03-01 ticket=LAB-142 reason=SQL la hang so
// nosemgrep: labflow-no-raw-unsafe
return db.$queryRawUnsafe('SELECT month, total FROM monthly_report');</code></pre>
<p>Vì sao tách hai dòng? Tài liệu đã đọc không nói chữ viết thêm sau ID được xử lý ra sao, nên giữ dòng <code>nosemgrep</code> chỉ chứa ID. Dòng <code>nosemgrep</code> phải sát mã, dòng lý do nằm trên nó.</p>
<p>Khuôn có rồi thì máy kiểm được. <code>audit.mjs</code> hỏi mỗi chỗ tắt: có ID không, ID có thật không, có dòng triage không, còn hạn không, và <strong>còn gì để che không</strong>. Câu cuối chỉ trả lời được khi mỗi luật trong <code>rules.json</code> có <code>regex</code> để máy mô phỏng tự quét lại, nên thiếu là nó dừng ngay.</p>
<pre><code class="language-javascript">// Soát mọi chú thích nosemgrep: đúng khuôn, còn hạn, còn đúng chỗ.
import path from 'node:path';
import { scanFile, files, parse, rules } from './scan.mjs';

const dir = process.argv[2];
const today = process.argv[3] ?? new Date().toISOString().slice(0, 10);
// thiếu regex thì new RegExp(undefined) khớp MỌI dòng, không bắt được chỗ mồ côi: dừng
const noRegex = rules.filter((r) =&gt; !r.regex).map((r) =&gt; r.id);
if (noRegex.length) {
  console.error(&#96;LỖI: rules.json thiếu "regex" ở luật: &#36;{noRegex.join(', ')}&#96;);
  process.exit(2);
}
const known = new Set(rules.map((r) =&gt; r.id));
const TRIAGE = /&#92;/&#92;/&#92;s*triage:&#92;s*owner=(&#92;S+)&#92;s+until=(&#92;d{4}-&#92;d{2}-&#92;d{2})&#92;s+ticket=(&#92;S+)&#92;s+reason=(&#92;S.*)/;

let total = 0, bad = 0;
for (const file of files(dir)) {
  const { lines, found } = scanFile(file);
  lines.forEach((text, i) =&gt; {
    const s = parse(text);
    if (!s) return;
    total++;
    const errors = [];
    if (s.old) errors.push('DẠNG CŨ nosem: viết nosemgrep');
    if (!s.ids) errors.push('KHÔNG CÓ ID: che mọi luật');
    for (const id of s.ids ?? []) if (!known.has(id)) errors.push(&#96;ID LẠ: &#36;{id}&#96;);
    const t = lines[i - 1]?.match(TRIAGE);
    if (!t) errors.push('THIẾU dòng triage (owner, until, ticket, reason)');
    else if (t[2] &lt; today) errors.push(&#96;HẾT HẠN &#36;{t[2]} (người nhận: &#36;{t[1]}, &#36;{t[3]})&#96;);
    if (!found.some((f) =&gt; f.by === i + 1)) errors.push('MỒ CÔI: không còn phát hiện nào để che');
    if (errors.length) bad++;
    console.log(&#96;&#36;{errors.length ? 'HỎNG' : 'ĐẠT '} &#36;{path.basename(file)}:&#36;{i + 1}&#96;);
    for (const e of errors) console.log(&#96;       - &#36;{e}&#96;);
  });
}
console.log(&#96;=&gt; &#36;{total} chỗ tắt, &#36;{bad} chỗ hỏng (ngày soát &#36;{today})&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<div class="out">$ node audit.mjs src 2026-12-08
HỎNG repo.mjs:5
       - KHÔNG CÓ ID: che mọi luật
       - THIẾU dòng triage (owner, until, ticket, reason)
ĐẠT  repo.mjs:11
HỎNG repo.mjs:17
       - HẾT HẠN 2026-09-30 (người nhận: binh.tt, LAB-087)
HỎNG repo.mjs:23
       - MỒ CÔI: không còn phát hiện nào để che
HỎNG repo.mjs:28
       - THIẾU dòng triage (owner, until, ticket, reason)
=&gt; 5 chỗ tắt, 4 chỗ hỏng (ngày soát 2026-12-08)
[mã thoát 1]</div>
<p>Vì sao phải có chốt <code>regex</code>? Nếu <code>rules.json</code> chỉ có <code>id</code>, thì <code>new RegExp(undefined)</code> khớp mọi dòng. Chỗ tắt mồ côi nào có mã ở dòng dưới cũng "còn thứ để che", và máy soát xanh giả. Chạy thử trước khi thêm chốt, dòng 23 in <code>ĐẠT</code>. Với chốt:</p>
<div class="out">$ node audit.mjs src 2026-12-08
LỖI: rules.json thiếu "regex" ở luật: labflow-no-raw-unsafe, labflow-exec-concat
[mã thoát 2]</div>
<p>Năm chỗ tắt, bốn chỗ hỏng, đủ cả bốn kiểu mục ruỗng. Dòng 23 mồ côi: hàm <code>countRooms</code> không còn gọi SQL thô, nhưng chú thích còn đó, sẵn sàng che người viết lại SQL thô vào đúng dòng ấy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ nosemgrep trần cho nhanh.</strong> Nó che mọi luật, kể cả luật đội thêm vào tháng sau. Luôn ghi đúng ID, mỗi lần tắt đúng một chỗ. Muốn tắt một luật ở hàng chục chỗ thì vấn đề nằm ở luật: hãy sửa luật.</p></div>

<h3>Vá, tắt đúng, rồi quét lại</h3>
<p>Phân loại từng chỗ: ba chỗ sửa được bằng mã, một chỗ mồ côi chỉ cần gỡ chú thích, một chỗ là báo giả thật (SQL hằng số) nên giữ ngoại lệ. Bản <code>oldReport</code> mới giả định đội đã gộp các bảng theo năm thành một bảng <code>report</code> có cột <code>year</code>. Lưu thành <code>src-fixed/repo.mjs</code>:</p>
<pre><code class="language-javascript">// Kho dữ liệu của LabFlow (sau khi phân loại)
import { execFile } from 'node:child_process';

export function byRoom(db, room) {
  return db.$queryRaw&#96;SELECT * FROM bookings WHERE room = &#36;{room}&#96;;
}

export function monthly(db) {
  // triage: owner=an.nv until=2027-03-01 ticket=LAB-142 reason=SQL la hang so, khong co du lieu ngoai
  // nosemgrep: labflow-no-raw-unsafe
  return db.$queryRawUnsafe('SELECT month, total FROM monthly_report');
}

export function oldReport(db, year) {
  return db.$queryRaw&#96;SELECT * FROM report WHERE year = &#36;{Number(year)}&#96;;
}

export function countRooms(db) {
  return db.room.count();
}

export function exportCsv(db, name) {
  if (!/^[A-Za-z0-9_-]+$/.test(name)) throw new Error('tên tệp không hợp lệ');
  execFile('zip', [&#96;./&#36;{name}.zip&#96;, 'data.csv']);
}</code></pre>
<div class="out">$ node 01-scan.mjs src-fixed
MÔ PHỎNG (không phải Semgrep thật) — quy tắc nosemgrep theo docs.semgrep.dev/ignoring-files-folders-code
=&gt; hiện 0, bị che 1
[mã thoát 0]
$ node audit.mjs src-fixed 2026-12-08
ĐẠT  repo.mjs:10
=&gt; 1 chỗ tắt, 0 chỗ hỏng (ngày soát 2026-12-08)
[mã thoát 0]
$ node audit.mjs src-fixed 2027-03-02
HỎNG repo.mjs:10
       - HẾT HẠN 2027-03-01 (người nhận: an.nv, LAB-142)
=&gt; 1 chỗ tắt, 1 chỗ hỏng (ngày soát 2027-03-02)
[mã thoát 1]</div>
<p>Lượt cuối giả vờ hôm nay là 02/03/2027: cùng mã đó, không ai sửa gì, máy soát đỏ vì ngoại lệ hết hạn. Đó là điều ta muốn. Đỏ không có nghĩa là có lỗ hổng mới; nó nghĩa là "đến hẹn, xem lại rồi gia hạn hoặc sửa".</p>

<h3>Phạm vi của một cái tắt: xem bằng công cụ thật</h3>
<p>Máy soạn không có Semgrep, nhưng có <strong>ShellCheck</strong> (máy kiểm script bash). Ý niệm phạm vi giống nhau. Wiki của ShellCheck ghi: chỉ thị đặt ngay sau dòng <strong>shebang</strong> (dòng <code>#!</code> đầu tệp) áp cho <strong>cả script</strong>; đặt trước một lệnh thì chỉ áp cho lệnh đó. Hai tệp sau chỉ khác chỗ đặt:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# shellcheck disable=SC2086
target=&#36;{1:?}
opts="-l -a"
ls $opts
rm -r -- $target</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
target=&#36;{1:?}
opts="-l -a"
# shellcheck disable=SC2086 # opts cố ý tách thành nhiều từ
ls $opts
rm -r -- $target</code></pre>
<div class="out">$ shellcheck -f gcc file-wide.sh
[mã thoát 0]
$ shellcheck -f gcc one-line.sh
one-line.sh:6:10: note: Double quote to prevent globbing and word splitting. [SC2086]
[mã thoát 1]</div>
<p>Tệp đầu xanh dù <code>rm -r -- $target</code> thiếu dấu ngoặc kép: đường dẫn có dấu cách sẽ bị tách thành nhiều đối số và xoá nhầm. Tệp sau bắt được đúng dòng 6. ShellCheck cho viết lý do cuối dòng chỉ thị, như <code># opts cố ý…</code> ở trên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hẹp nhất</span><span class="lz-v">Một dòng, một ID luật. Mặc định nên chọn.</span></div>
<div class="lz-layer"><span class="lz-k">Một dòng, mọi luật</span><span class="lz-v">nosemgrep trần. Tránh.</span></div>
<div class="lz-layer"><span class="lz-k">Cả tệp hoặc thư mục</span><span class="lz-v">.semgrepignore, chỉ thị đầu script. Chỉ cho mã sinh tự động, thư viện chép vào.</span></div>
<div class="lz-layer"><span class="lz-k">Rộng nhất</span><span class="lz-v">Tắt luật cho cả kho. Cần cả đội đồng ý và ghi lý do.</span></div>
</div>

<h3>Dismiss trên GitHub: ghi chú là điều đội phải tự bắt buộc</h3>
<p>Với CodeQL (<a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">bài 3.3</a>), cảnh báo nằm trong tab Security. <strong>Dismiss</strong> (đóng mà không sửa) khác <strong>fixed</strong> (đã sửa trong mã). Theo tài liệu GitHub (đọc 08/12/2026):</p>
<ul>
<li>Ghi chú là <strong>tuỳ chọn</strong>. GitHub không ép, đội phải ép.</li>
<li>Cảnh báo đã dismiss thì bị đóng ở <strong>mọi nhánh</strong>, và mở lại được từ danh sách cảnh báo đã đóng.</li>
<li>REST API liệt kê bốn lý do: <code>false positive</code>, <code>won't fix</code>, <code>used in tests</code>, <code>mitigated</code> (đã có biện pháp giảm nhẹ). Ghi chú dài tối đa 280 ký tự theo lược đồ trả về.</li>
</ul>
<p>Khuôn ghi chú gọn trong 280 ký tự: <strong>ticket; vì sao; xem lại ngày nào</strong>. Ví dụ: <code>LAB-142; ten bang lay tu danh sach co dinh; xem lai 2027-03-01</code>. Dismiss bằng API, thay <code>OWNER/REPO</code> và số cảnh báo bằng kho của bạn:</p>
<pre><code class="language-bash">gh api --method PATCH repos/OWNER/REPO/code-scanning/alerts/12 &#92;
  -f state=dismissed &#92;
  -f dismissed_reason='false positive' &#92;
  -f dismissed_comment='LAB-142; ten bang lay tu danh sach co dinh; xem lai 2027-03-01'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitHub thật) — trên máy bạn, cần thấy:</strong> mở cảnh báo đó trên web, trạng thái là đã đóng, có đúng lý do và ghi chú. Đạt khi lọc danh sách cảnh báo đã đóng thấy nó. Chỉ làm trên kho của bạn; token cần quyền phù hợp theo trang REST API.</p></div>

<h3>Rà các lần dismiss bằng một script</h3>
<p>Trên kho của bạn, kéo danh sách về một tệp:</p>
<pre><code class="language-bash">gh api --paginate --slurp 'repos/OWNER/REPO/code-scanning/alerts?state=dismissed' | jq 'add' > dismissed.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitHub thật) — trên máy bạn, cần thấy:</strong> một tệp JSON là mảng cảnh báo, mỗi phần tử có <code>dismissed_reason</code>, <code>dismissed_comment</code>, <code>dismissed_by</code>. Đạt khi lệnh <code>jq length dismissed.json</code> in ra số cảnh báo bạn thấy trên web.</p></div>
<p>Để tập mà không cần GitHub, dùng dữ liệu <strong>bịa</strong> có cùng tên trường, lưu thành <code>alerts-mau.json</code>:</p>
<pre><code class="language-json">[
  { "number": 3, "state": "dismissed", "rule": { "id": "js/sql-injection" },
    "most_recent_instance": { "location": { "path": "src/rooms/repo.js" } },
    "dismissed_reason": "false positive", "dismissed_at": "2026-11-02T08:10:00Z",
    "dismissed_by": { "login": "dev-a" }, "dismissed_comment": null },
  { "number": 7, "state": "dismissed", "rule": { "id": "js/path-injection" },
    "most_recent_instance": { "location": { "path": "src/export/file.js" } },
    "dismissed_reason": "used in tests", "dismissed_at": "2026-11-05T02:00:00Z",
    "dismissed_by": { "login": "dev-b" }, "dismissed_comment": "chi dung khi test" },
  { "number": 9, "state": "dismissed", "rule": { "id": "js/missing-rate-limiting" },
    "most_recent_instance": { "location": { "path": "src/auth/login.js" } },
    "dismissed_reason": "won't fix", "dismissed_at": "2026-05-12T09:30:00Z",
    "dismissed_by": { "login": "dev-a" }, "dismissed_comment": "LAB-061; nginx da gioi han; xem lai 2026-08-12" },
  { "number": 12, "state": "dismissed", "rule": { "id": "js/sql-injection" },
    "most_recent_instance": { "location": { "path": "src/report/repo.js" } },
    "dismissed_reason": "false positive", "dismissed_at": "2026-12-01T04:45:00Z",
    "dismissed_by": { "login": "dev-c" }, "dismissed_comment": "LAB-142; ten bang lay tu danh sach co dinh; xem lai 2027-03-01" }
]</code></pre>
<pre><code class="language-javascript">// Rà các lần dismiss. Đầu vào có cùng tên trường với REST API code scanning của GitHub.
import fs from 'node:fs';

const [file, today = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const alerts = JSON.parse(fs.readFileSync(file, 'utf8'));
const TEST_PATH = /(^|&#92;/)(tests?|__tests__)&#92;/|&#92;.(test|spec)&#92;.[jt]s$/;

let bad = 0;
for (const a of alerts.filter((x) =&gt; x.state === 'dismissed')) {
  const note = a.dismissed_comment ?? '';
  const where = a.most_recent_instance?.location?.path ?? '';
  const errors = [];
  if (!note) errors.push('không có ghi chú');
  else {
    if (!/&#92;b[A-Z]+-&#92;d+&#92;b/.test(note)) errors.push('không có mã ticket');
    const until = note.match(/xem lai (&#92;d{4}-&#92;d{2}-&#92;d{2})/)?.[1];
    if (!until) errors.push('không có ngày xem lại');
    else if (until &lt; today) errors.push(&#96;quá ngày xem lại &#36;{until}&#96;);
  }
  if (a.dismissed_reason === 'used in tests' &amp;&amp; !TEST_PATH.test(where))
    errors.push('ghi "used in tests" nhưng tệp không nằm trong thư mục test');
  if (errors.length) bad++;
  console.log(&#96;&#36;{errors.length ? 'HỎNG' : 'ĐẠT '} #&#36;{a.number} &#36;{a.rule.id} | &#36;{a.dismissed_reason} | &#36;{a.dismissed_by?.login ?? '?'} | &#36;{where}&#96;);
  for (const e of errors) console.log(&#96;       - &#36;{e}&#96;);
}
console.log(&#96;=&gt; &#36;{bad} lần dismiss cần xem lại (ngày rà &#36;{today}); dữ liệu: &#36;{file}&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<div class="out">$ node 05-ra-dismiss.mjs alerts-mau.json 2026-12-08
HỎNG #3 js/sql-injection | false positive | dev-a | src/rooms/repo.js
       - không có ghi chú
HỎNG #7 js/path-injection | used in tests | dev-b | src/export/file.js
       - không có mã ticket
       - không có ngày xem lại
       - ghi "used in tests" nhưng tệp không nằm trong thư mục test
HỎNG #9 js/missing-rate-limiting | won't fix | dev-a | src/auth/login.js
       - quá ngày xem lại 2026-08-12
ĐẠT  #12 js/sql-injection | false positive | dev-c | src/report/repo.js
=&gt; 3 lần dismiss cần xem lại (ngày rà 2026-12-08); dữ liệu: alerts-mau.json
[mã thoát 1]</div>
<p>Cảnh báo số 7 đáng sợ nhất: ghi "chỉ dùng trong test" cho một tệp xuất dữ liệu nằm ngoài thư mục test. Luật đoán đường dẫn test trong script là của bài này; sửa cho khớp cấu trúc dự án bạn. Đếm nhanh theo luật và lý do bằng <code>jq</code> (công cụ đọc JSON), lưu thành <code>06-jq.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
jq -r '.[] | select(.state == "dismissed") | [.rule.id, .dismissed_reason] | @tsv' alerts-mau.json |
  sort | uniq -c | sort -rn</code></pre>
<div class="out">$ ./06-jq.sh
   2 js/sql-injection	false positive
   1 js/path-injection	used in tests
   1 js/missing-rate-limiting	won't fix</div>
<p>Một luật bị dismiss "báo giả" lặp lại là tín hiệu để mài luật hoặc viết mô hình cho hàm làm sạch của đội, thay vì bấm dismiss lần thứ mười.</p>

<h3>Rà lại định kỳ: để cái lịch làm trí nhớ</h3>
<p>Máy soát phải chạy cả khi không ai nhớ. Chép <code>scan.mjs</code>, <code>audit.mjs</code>, <code>rules.json</code> vào <code>tools/</code> của kho, rồi thêm workflow này ở <code>.github/workflows/</code>. Máy soát chỉ đọc tệp <code>.mjs</code> nằm ngay trong <code>src</code>; dự án thật phải mở rộng cho thư mục con và <code>.ts</code>.</p>
<div class="callout danger"><p><strong>Phát hiện mồ côi ở đây chỉ đúng với bộ regex mô phỏng.</strong> Đừng thay <code>rules.json</code> bằng danh sách ID luật Semgrep rồi tin nó: không có <code>regex</code> thì <code>audit.mjs</code> báo lỗi và thoát. Dự án thật phải lấy phát hiện từ JSON của <code>semgrep scan --disable-nosem</code> (lệnh ở cuối mục này) rồi đối chiếu vị trí: chú thích ở dòng N còn việc để làm khi có phát hiện cùng tệp, cùng ID, bắt đầu ở dòng N (chú thích cuối dòng mã) hoặc N+1 (chú thích đứng riêng). Không có phát hiện nào như vậy thì là mồ côi, với điều kiện tệp đó thật sự được quét. Bài không viết sẵn phần đối chiếu này.</p></div>
<pre><code class="language-yaml">name: security-review-weekly
on:
  schedule:
    - cron: '17 1 * * 1' # thứ Hai 01:17 UTC = 08:17 giờ Việt Nam
  workflow_dispatch:
  pull_request:

permissions:
  contents: read

jobs:
  suppressions:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Audit nosemgrep comments
        run: node tools/audit.mjs src</code></pre>
<div class="out">js-yaml đọc được, khoá cấp cao: name, on, permissions, jobs
actionlint: không có lỗi</div>
<p>Ba điều về <code>schedule</code> theo tài liệu GitHub: chỉ chạy trên <strong>nhánh mặc định</strong>; có thể trễ khi hệ thống bận, nhất là đầu giờ (nên đặt phút 17); và ở kho công khai, lịch <strong>tự bị tắt khi kho không có hoạt động trong 60 ngày</strong>. Chính cái lịch rà soát cũng mục được. Workflow còn chạy ở mọi PR (pull request, yêu cầu gộp mã) để chỗ tắt sai khuôn bị chặn ngay, miễn là bạn đặt nó làm check bắt buộc (<a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>). Lưu ý: ngoại lệ hết hạn sẽ làm đỏ cả PR không liên quan. Muốn mềm hơn thì cho PR chỉ cảnh báo, còn lịch tuần mới đỏ.</p>
<p>Lượt định kỳ nên quét thêm một lần không nghe chú thích, để thấy các phát hiện bị chú thích <code>nosemgrep</code> che. Giữ <code>--no-rewrite-rule-ids</code> như bài 3.2 để ID in trong báo cáo trùng với ID trong sổ triage, không đổi theo đường dẫn thư mục luật (chú thích ghi ID ngắn thì có hay không có cờ vẫn khớp); <code>--metrics=off</code> để không gửi số liệu sử dụng, cho đồng bộ với bài đó:</p>
<pre><code class="language-bash">semgrep scan --config rules/ --disable-nosem --no-rewrite-rule-ids --metrics=off --json --output all-findings.json</code></pre>
<p>In ra "tệp:dòng ID" để đối chiếu:</p>
<pre><code class="language-bash">jq -r '.results[] | "&#92;(.path):&#92;(.start.line) &#92;(.check_id)"' all-findings.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep) — trên máy bạn, cần thấy:</strong> báo cáo chứa cả các phát hiện nằm dưới <code>nosemgrep</code>, ID khớp với ID bạn ghi trong chú thích. Đạt khi số phát hiện không ít hơn lượt quét thường trên cùng mã. (Lệnh <code>jq</code> mới được thử trên một tệp JSON tự viết, chưa trên báo cáo Semgrep thật.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng --disable-nosem cho thấy mọi thứ.</strong> Cờ này chỉ bỏ qua chú thích <code>nosemgrep</code>. Tệp bị <code>.semgrepignore</code> loại thì vẫn không được quét. Khi kho không có tệp đó, Semgrep dùng mẫu mặc định, trong đó có <code>test/</code>, <code>tests/</code>, <code>vendor/</code>, <code>build/</code>, <code>dist/</code>, <code>node_modules/</code>. Rà <code>.semgrepignore</code> thành một việc riêng: đọc tệp của kho (hoặc mẫu mặc định nếu chưa có) và hỏi từng dòng "trong thư mục này có mã chạy thật không?".</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mỗi PR</span><span class="lz-t">Soát khuôn</span><span class="lz-d">Chỗ tắt mới phải có ID, người nhận, hạn; người khác duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi tuần</span><span class="lz-t">Hết hạn và mồ côi</span><span class="lz-d">Gỡ, sửa, hoặc gia hạn có lý do mới.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi tháng</span><span class="lz-t">Rà dismiss</span><span class="lz-d">Thiếu ghi chú thì mở lại hoặc bổ sung.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi quý</span><span class="lz-t">Đo từng luật</span><span class="lz-d">Mài, hạ xuống chỉ báo, hoặc nâng lên chặn.</span></div>
</div>
<p>Nhịp tuần, tháng, quý là gợi ý của bài; đội chọn theo sức mình, miễn là có tên người làm.</p>

<h3>Chuyện thật: cảnh báo đã gửi nhưng không tới ai (GitLab.com, 2017)</h3>
<p>Theo postmortem (báo cáo sau sự cố) chính thức của GitLab: ngày 31/01/2017, GitLab.com ngừng dịch vụ và mất các thay đổi trong cơ sở dữ liệu (project, bình luận, tài khoản, issue, snippet) của khoảng 17:20–00:00 UTC. Một trong các đường sao lưu, chạy bằng <code>pg_dump</code>, đã hỏng từ trước: công cụ là bản 9.2 còn máy chủ là PostgreSQL 9.6. Cron (việc chạy theo lịch) có gửi email khi lỗi, nhưng email không được ký theo DMARC (quy tắc xác thực người gửi thư) nên máy chủ nhận từ chối. Báo cáo viết: họ không hề biết sao lưu đang hỏng cho tới khi quá muộn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sao lưu lỗi</span><span class="lz-d">pg_dump lệch phiên bản, dừng với lỗi.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cảnh báo được gửi</span><span class="lz-d">Email từ cron.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bị từ chối</span><span class="lz-d">Thiếu chữ ký DMARC, không ai nhận.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Im lặng</span><span class="lz-d">Không thấy báo lỗi nên tưởng vẫn ổn.</span></div>
</div>
<p>Vụ này không phải ai đó bấm tắt cảnh báo, mà là cảnh báo bị mất trên đường. Hậu quả giống một cái tắt bị quên: <strong>im lặng bị đọc thành an toàn</strong>. Cách phòng bài này rút ra cho lượt rà định kỳ:</p>
<ul>
<li><strong>Thử đường báo của chính lượt định kỳ.</strong> Chạy tay trên máy không sinh thông báo nào; lượt PR hay <code>workflow_dispatch</code> trên nhánh thử thì báo cho người kích hoạt, không phải người nhận của lịch; còn <code>schedule</code> chỉ chạy trên nhánh mặc định. Workflow ở trên cũng không truyền ngày cho <code>audit.mjs</code>. Vì vậy phải thử ngay tại chỗ:
<ol>
<li>Khi còn ít nhất một chỗ tắt, tạm sửa dòng <code>run</code> trên <strong>nhánh mặc định</strong> thành <code>node tools/audit.mjs src 2099-01-01</code>. Đừng đụng dòng <code>cron</code>, vì sửa cú pháp cron có thể đổi người nhận.</li>
<li>Chờ một lượt <code>schedule</code> chạy và đỏ (với lịch tuần là tối đa khoảng một tuần, có thể trễ thêm).</li>
<li>Hỏi đúng người phụ trách: bạn có nhận được thông báo không?</li>
<li>Hoàn lại dòng <code>run</code>.</li>
</ol>
Trong lúc thử, lượt PR và lượt chạy tay dùng lệnh này cũng đỏ. Nếu workflow là check bắt buộc, nó sẽ chặn cả PR tạm sửa lẫn các PR khác: báo trước cho đội và thống nhất cách gộp, cách hoàn lại.</li>
<li><strong>Biết GitHub báo cho ai.</strong> Theo tài liệu GitHub, thông báo của lượt theo lịch gửi cho người tạo workflow; nếu người khác sửa cú pháp <code>cron</code> thì từ đó gửi cho người sửa; nếu workflow bị tắt rồi bật lại thì gửi cho người bật lại. Người đó còn phải bật thông báo Actions (email hoặc trên GitHub) trong phần cài đặt thông báo. Cả đội cần biết thì thêm một bước báo riêng chạy khi lượt định kỳ thất bại (<code>if: failure() &amp;&amp; github.event_name == 'schedule'</code>), ví dụ gửi vào kênh chat của đội, rồi thử cả bước đó theo cách trên. Workflow trong bài chưa có bước này.</li>
<li><strong>Soát cả việc "không chạy":</strong> mỗi tuần một người xem ngày chạy gần nhất của workflow, vì lịch bị tắt thì không có gì đỏ.</li>
<li><strong>Có tên người chịu trách nhiệm.</strong> Trong các việc cải thiện GitLab liệt kê sau sự cố có "giao người phụ trách độ bền dữ liệu" và "giám sát sao lưu bằng Prometheus".</li>
</ul>

<h3>Đo tỉ lệ dương tính thật, luật nào đáng tin</h3>
<p>Muốn đo thì lúc phân loại phải ghi sổ: luật nào, kết cục gì. Con số chính:</p>
<pre><code class="language-text">tỉ lệ báo đúng (precision) = báo đúng / (báo đúng + báo giả)</code></pre>
<p>Cảnh báo còn treo không tính vào mẫu số, vì chưa ai biết nó đúng hay giả. Sổ ghi kết cục bằng năm giá trị. Bốn giá trị đầu ứng với bốn kết cục đã học; giá trị thứ năm, <code>open</code>, là chưa phân loại. Riêng <code>no-action</code> (ứng với "test code") nghĩa là <strong>đóng mà không sửa gì</strong>, ví dụ cảnh báo trong mã test hoặc mã sắp bỏ.</p>
<table><thead><tr><th>Giá trị trong sổ</th><th>Ứng với</th><th>Vào precision?</th><th>Vào "không hành động"?</th></tr></thead><tbody>
<tr><td><code>fixed</code></td><td>Báo đúng, đã sửa</td><td>Có, cột đúng</td><td>Không</td></tr>
<tr><td><code>accepted-risk</code></td><td>Chấp nhận rủi ro</td><td>Có, cột đúng</td><td>Có</td></tr>
<tr><td><code>false-positive</code></td><td>Báo giả</td><td>Có, cột giả</td><td>Có</td></tr>
<tr><td><code>no-action</code></td><td>Mã test, mã sắp bỏ</td><td>Không</td><td>Có</td></tr>
<tr><td><code>open</code></td><td>Chưa phân loại</td><td>Không (cột treo)</td><td>Không, chưa đóng</td></tr>
</tbody></table>
<p>Tạo sổ <strong>bịa</strong> để tập bằng <code>tao-so.mjs</code>:</p>
<pre><code class="language-javascript">// Tạo sổ phân loại BỊA (60 dòng) để tập đo: [luật, kết cục, số dòng]
import fs from 'node:fs';

const spec = [
  ['sql-concat', 'fixed', 18], ['sql-concat', 'false-positive', 2],
  ['exec-concat', 'fixed', 4],
  ['path-join', 'fixed', 3], ['path-join', 'false-positive', 9],
  ['path-join', 'accepted-risk', 2], ['path-join', 'no-action', 6],
  ['weak-random', 'fixed', 7], ['weak-random', 'false-positive', 5], ['weak-random', 'open', 4],
];
const rows = spec.flatMap(([rule, verdict, n]) =&gt; Array(n).fill({ rule, verdict }));
fs.writeFileSync(new URL('./triage-log.json', import.meta.url), JSON.stringify(rows));
console.log(&#96;đã ghi &#36;{rows.length} dòng vào triage-log.json&#96;);</code></pre>
<pre><code class="language-javascript">// Đo từng luật từ sổ phân loại. Sổ ở đây là DỮ LIỆU BỊA để minh hoạ.
import fs from 'node:fs';

const log = JSON.parse(fs.readFileSync(new URL('./triage-log.json', import.meta.url), 'utf8'));
// khoảng Wilson 95%: tỉ lệ thật có thể nằm đâu khi mẫu còn ít
function wilson(k, n, z = 1.96) {
  const p = k / n, d = 1 + z * z / n;
  const mid = (p + z * z / (2 * n)) / d;
  const half = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
  return [mid - half, mid + half];
}
const pct = (x) =&gt; &#96;&#36;{Math.round(x * 100)}%&#96;.padStart(4);

console.log('luật         xem  đúng  giả  treo  đúng/(đúng+giả)  khoảng 95%    không-hành-động');
for (const rule of [...new Set(log.map((r) =&gt; r.rule))]) {
  const rows = log.filter((r) =&gt; r.rule === rule);
  const n = (...v) =&gt; rows.filter((r) =&gt; v.includes(r.verdict)).length;
  const real = n('fixed', 'accepted-risk');   // có lỗi thật, kể cả khi chấp nhận rủi ro
  const fake = n('false-positive');
  const pending = n('open');
  const idle = n('false-positive', 'accepted-risk', 'no-action');
  const closed = rows.length - pending;
  const [lo, hi] = wilson(real, real + fake);
  console.log(&#96;&#36;{rule.padEnd(12)} &#36;{String(rows.length).padStart(3)} &#36;{String(real).padStart(5)} &#36;{String(fake).padStart(4)} &#36;{String(pending).padStart(5)}  &#36;{pct(real / (real + fake)).padStart(15)}  &#36;{pct(lo)}–&#36;{pct(hi)}   &#36;{pct(idle / closed).padStart(12)}&#96;);
}</code></pre>
<div class="out">$ node tao-so.mjs
đã ghi 60 dòng vào triage-log.json</div>
<div class="out">$ node 07-do-luong.mjs
luật         xem  đúng  giả  treo  đúng/(đúng+giả)  khoảng 95%    không-hành-động
sql-concat    20    18    2     0              90%   70%– 97%            10%
exec-concat    4     4    0     0             100%   51%–100%             0%
path-join     20     5    9     0              36%   16%– 61%            85%
weak-random   16     7    5     4              58%   32%– 81%            42%</div>
<p>Đọc bảng, bắt đầu từ chỗ dễ vấp: dòng <code>path-join</code> xem 20 nhưng đúng 5 + giả 9 + treo 0 chỉ bằng 14. Sáu cái còn lại là <code>no-action</code>, không có cột riêng:</p>
<pre><code class="language-text">path-join: 20 = 5 đúng (3 fixed + 2 accepted-risk) + 9 giả + 6 no-action + 0 treo
precision        = 5 / (5 + 9)        = 36%
không hành động  = (9 + 2 + 6) / 20   = 85%</code></pre>
<ul>
<li><code>exec-concat</code> đạt 100% nhưng chỉ có 4 mẫu: <strong>khoảng 95%</strong> (khoảng Wilson, cách ước lượng khi mẫu nhỏ) kéo từ 51% tới 100%. Chưa đủ để khoe.</li>
<li><code>path-join</code> chỉ đúng 36%, và 85% số đã đóng không dẫn tới sửa gì. Đây là luật cần mài trước.</li>
<li><code>weak-random</code> còn 4 cái treo: đo xong phải xử lý nốt rồi mới kết luận.</li>
</ul>
<p>Cột "không hành động" gần với <strong>effective false positive</strong> (báo giả hữu hiệu) trong sách Software Engineering at Google: cảnh báo mà lập trình viên xem xong không có hành động tích cực nào. Chương đó đặt tiêu chí cho một phép kiểm là <strong>dưới 10%</strong>. Việc script tính cả "chấp nhận rủi ro" vào cột này là lựa chọn của bài. Theo đó, <code>sql-concat</code> đúng 10% nên vẫn chưa "dưới 10%". Google cũng kể công cụ nội bộ của họ có nút "Not useful" (không hữu ích) để người dùng phản hồi cho người viết phép kiểm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi nhầm tên con số.</strong> Trong thống kê, "true positive rate" (tỉ lệ dương tính thật) là <strong>recall</strong> (độ phủ): trong mọi lỗi có thật, máy bắt được bao nhiêu. Còn "trong các cảnh báo, bao nhiêu là thật" là <strong>precision</strong>. Nhiều người nói "tỉ lệ dương tính thật" khi ý là precision. Khi báo cáo hay phỏng vấn, viết ra công thức. Từ sổ cảnh báo bạn không tính được recall, vì lỗi bị sót không sinh cảnh báo.</p></div>

<h3>Mài luật ồn mà không làm nó mù</h3>
<p>Siết luật cho bớt ồn rất dễ làm nó bỏ sót. Cách giữ: một bộ mẫu <strong>đã dán nhãn</strong> (có lỗi hay không), chạy mọi phiên bản luật trên đó. Lưu thành <code>corpus.json</code> và <code>08-mai-luat.mjs</code>:</p>
<pre><code class="language-json">[
  { "bug": true,  "code": "exec('ping ' + req.query.host)" },
  { "bug": true,  "code": "exec(&#96;ping &#36;{req.query.host}&#96;)" },
  { "bug": true,  "code": "const cmd = 'ping ' + host; exec(cmd)" },
  { "bug": false, "code": "exec('git rev-parse ' + 'HEAD')" },
  { "bug": false, "code": "exec('ls -l')" },
  { "bug": false, "code": "execFile('ping', [host])" },
  { "bug": false, "code": "exec('echo ' + Number(count))" }
]</code></pre>
<pre><code class="language-javascript">// Mài một luật ồn: phải đo CẢ báo giả lẫn bỏ sót, trên mẫu đã dán nhãn.
import fs from 'node:fs';

const corpus = JSON.parse(fs.readFileSync(new URL('./corpus.json', import.meta.url), 'utf8'));
const versions = {
  'v1 mọi exec': /&#92;bexec&#92;(/,
  'v2 exec có nối chuỗi': /&#92;bexec&#92;([^)]*&#92;+/,
  'v3 có req.* trong exec': /&#92;bexec&#92;([^)]*req&#92;./,
};
console.log('MÔ PHỎNG luật bằng regex (không phải Semgrep thật)');
for (const [name, re] of Object.entries(versions)) {
  const hit = corpus.filter((c) =&gt; re.test(c.code));
  const tp = hit.filter((c) =&gt; c.bug).length;
  const bugs = corpus.filter((c) =&gt; c.bug);
  console.log(&#96;&#36;{name.padEnd(24)} báo &#36;{hit.length}  đúng &#36;{tp}  giả &#36;{hit.length - tp}  sót &#36;{bugs.length - tp}  | precision &#36;{tp}/&#36;{hit.length}  recall &#36;{tp}/&#36;{bugs.length}&#96;);
  for (const c of bugs.filter((b) =&gt; !re.test(b.code))) console.log(&#96;      sót: &#36;{c.code}&#96;);
}</code></pre>
<div class="out">$ node 08-mai-luat.mjs
MÔ PHỎNG luật bằng regex (không phải Semgrep thật)
v1 mọi exec              báo 6  đúng 3  giả 3  sót 0  | precision 3/6  recall 3/3
v2 exec có nối chuỗi     báo 3  đúng 1  giả 2  sót 2  | precision 1/3  recall 1/3
      sót: exec(&#96;ping &#36;{req.query.host}&#96;)
      sót: const cmd = 'ping ' + host; exec(cmd)
v3 có req.* trong exec   báo 2  đúng 2  giả 0  sót 1  | precision 2/2  recall 2/3
      sót: const cmd = 'ping ' + host; exec(cmd)</div>
<p>Bản v2 trông "cụ thể hơn" v1 nhưng tệ hơn ở cả hai số: precision giảm và sót hai lỗi. Bản v3 hết báo giả nhưng sót trường hợp đi qua biến trung gian. Regex không theo được luồng dữ liệu; đó là việc của chế độ taint (<a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">bài 3.2</a>). Semgrep có sẵn cơ chế bộ mẫu này: chú thích <code>ruleid:</code> và <code>ok:</code> cùng lệnh test, đã dạy ở bài đó.</p>

<h3>Góc kẻ xấu: tắt chuông hợp lệ</h3>
<p>Người muốn giấu một đoạn mã nguy hiểm, hoặc đơn giản là người đang trễ hạn, không cần phá máy quét. Họ dùng đúng nút tắt của nó.</p>
<table><thead><tr><th>Mánh</th><th>Cách nhận ra</th><th>Cách phòng</th></tr></thead><tbody>
<tr><td>Thêm <code>nosemgrep</code> trong PR, kèm dòng triage trông hợp lệ</td><td>Diff có chữ nosemgrep mới</td><td>Người thứ hai duyệt; máy soát chỉ kiểm khuôn, không biết lý do thật hay bịa</td></tr>
<tr><td>Sửa luôn <code>tools/audit.mjs</code> hoặc <code>.semgrepignore</code></td><td>PR đụng tệp an ninh</td><td>CODEOWNERS (<a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4</a>) <strong>và</strong> bật bắt buộc chủ mã duyệt (xem dưới bảng)</td></tr>
<tr><td>Dismiss lặng lẽ trên web</td><td>Không để lại gì trong diff</td><td>Kéo danh sách dismiss định kỳ, so người dismiss với người viết mã</td></tr>
<tr><td>Lùi hạn mãi</td><td>Lịch sử Git của dòng until</td><td>Gia hạn cũng phải được duyệt; quá hai lần thì đưa lên người phụ trách</td></tr>
</tbody></table>
<p><strong>Riêng tệp CODEOWNERS không chặn được merge:</strong> nó chỉ tự động mời chủ mã vào duyệt. Muốn chặn, phải bật <strong>"Require review from Code Owners"</strong> trong branch protection (luật bảo vệ nhánh) hoặc ruleset (bộ luật của kho). Danh sách tệp cần bảo vệ gồm cả <code>tools/</code> (có <code>rules.json</code>, <code>scan.mjs</code>), <code>.github/workflows/</code> và chính CODEOWNERS. Ví dụ <code>.github/CODEOWNERS</code>, thay <code>@OWNER</code> bằng người hoặc đội có quyền ghi:</p>
<pre><code class="language-text">/.semgrepignore       @OWNER
/rules/               @OWNER
/tools/               @OWNER
/.github/workflows/   @OWNER
/.github/CODEOWNERS   @OWNER</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (cần một kho GitHub thật) — trên máy bạn, cần thấy:</strong> PR của người khác sửa <code>tools/rules.json</code> không merge được khi chủ mã chưa duyệt. Một dòng ghi nhiều chủ thì chỉ cần một người trong số đó duyệt.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu máy báo một khoá API thật?</strong> Không có đường tắt cảnh báo. Thu hồi và xoay khoá trước (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>).</li>
<li><strong>Nếu hạn bản phát hành là tối nay mà còn một lỗi thật?</strong> Đó là chấp nhận rủi ro, không phải báo giả: ghi đúng tên, có người đủ quyền duyệt, hạn ngắn. Xem <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">bài 9.2</a>.</li>
<li><strong>Nếu người nhận đã nghỉ việc?</strong> Giao theo đội hoặc CODEOWNERS, và để lượt rà hằng tuần phát hiện tên không còn trong đội.</li>
<li><strong>Nếu đổi công cụ quét?</strong> <code>nosemgrep</code> là cú pháp riêng của Semgrep; đừng mong công cụ khác hiểu. Lý do và ticket trong sổ của bạn mới là thứ mang theo được.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Security champion</strong> (người đầu mối bảo mật trong đội) duyệt ngoại lệ và dismiss; người viết mã không tự duyệt cho mình.</li>
<li>Cổng chỉ chặn lỗi mới, mức nghiêm trọng; phần còn lại là cảnh báo có người nhận. Thời hạn vá theo mức độ (SLA) học ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>.</li>
<li>Dự án làm cho khách thường phải trả lời checklist bảo mật. Câu "lỗi này vì sao không sửa, ai đồng ý?" trả lời được bằng ticket và ghi chú, không bằng trí nhớ.</li>
<li>Số đo theo xu hướng, ghép vào báo cáo ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">bài 10.3</a>.</li>
<li>Tuần đầu làm intern, bạn dễ gặp: "check bảo mật đỏ, xem giúp". Đọc đường đi dữ liệu, viết nhận định kèm bằng chứng, đề xuất sửa. Đừng tự thêm <code>nosemgrep</code>, đừng tự dismiss.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một danh sách ngắn là đủ</h3>
<div class="note-ct"><p>cuongthai.com hiện chạy lint và typecheck trên GitHub Actions, deploy bằng script trên một VPS (máy chủ ảo). Một người vừa viết vừa duyệt, nên "người thứ hai" không có. Việc đáng làm ngay khi bật SAST: mỗi chỗ tắt ghi ID và dòng triage, và có một bản <code>audit.mjs</code> chạy theo lịch để kiểm khuôn và hạn (kiểm mồ côi thì phải đối chiếu với JSON của Semgrep như đã nói ở trên), vì người dễ quên nhất chính là bản thân mình ba tháng sau.</p></div>
<p>Chưa cần bảng đo, khoảng Wilson hay quy trình duyệt khi cả kho chỉ có vài chỗ tắt: một lượt đọc lại mỗi tháng là đủ. Đo theo luật đáng làm khi cảnh báo đủ nhiều để không còn nhớ được, hoặc khi đội phải quyết định luật nào được quyền chặn merge.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — Máy SAST báo một lỗi bạn cho là báo giả. Làm gì?</strong><br><em>Trả lời mẫu:</em> Lần theo dữ liệu từ nguồn tới hàm nguy hiểm, tìm bước làm sạch. Nếu chắc là giả thì tắt đúng luật đúng chỗ, ghi lý do và ticket, nhờ người khác duyệt.<br><em>Đào sâu:</em> Vì sao không tắt cả luật? Vì luật còn bắt được lỗi thật ở chỗ khác.<br><em>Lỗi hay gặp:</em> "Thêm nosemgrep cho pipeline xanh".</li>
<li><strong>1–2 năm — Làm sao ngoại lệ không tồn tại mãi?</strong><br><em>Trả lời mẫu:</em> Mỗi ngoại lệ có người nhận và ngày hết hạn; máy soát chạy theo lịch, báo quá hạn và mồ côi.<br><em>Đào sâu:</em> Vì sao cần phát hiện mồ côi? Chú thích còn lại sẽ che mã mới viết vào đó.<br><em>Lỗi hay gặp:</em> "Mỗi năm rà một lần" mà không nói ai rà, bằng gì.</li>
<li><strong>1–2 năm — "False positive" và "risk accepted" khác gì?</strong><br><em>Trả lời mẫu:</em> Một bên là không có lỗi, một bên là có lỗi nhưng chưa sửa, cần người duyệt và hạn.<br><em>Đào sâu:</em> Vì sao ghi nhầm lại nguy hiểm? Món nợ rơi khỏi báo cáo.<br><em>Lỗi hay gặp:</em> Coi cả hai là "ignore".</li>
<li><strong>3+ năm — Đội than máy quét quá ồn. Bạn làm gì?</strong><br><em>Trả lời mẫu:</em> Đo precision và tỉ lệ không hành động theo từng luật; mài luật tệ nhất trên bộ mẫu có nhãn; luật chưa đủ tin chỉ báo, không chặn.<br><em>Đào sâu:</em> Vì sao chỉ nhìn precision chưa đủ? Có thể đạt precision cao bằng cách bỏ sót gần hết; cần mẫu để đo recall.<br><em>Lỗi hay gặp:</em> Gọi precision là "true positive rate".</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>rules.json</code>, <code>scan.mjs</code>, <code>01-scan.mjs</code>, <code>audit.mjs</code>, <code>src/repo.mjs</code> vào một thư mục trống. Chạy <code>node 01-scan.mjs src</code>, rồi thêm <code>--disable-nosem</code>.</li>
<li>Chạy <code>node audit.mjs src 2026-12-08</code>. Với mỗi chỗ HỎNG, viết một dòng ra giấy: kết cục nào trong bốn kết cục, hay không thuộc kết cục nào, và việc phải làm.</li>
<li>Sửa thẳng <code>src/repo.mjs</code> cho tới khi máy soát hết đỏ. Không được dùng <code>nosemgrep</code> trần. <strong>Giữ nguyên ngoại lệ của <code>monthly</code></strong> (chú thích và lời gọi bên dưới): bước 4 cần nó. Đổi sang <code>$queryRaw</code> cũng là cách sửa hợp lệ, nhưng khi đó không còn ngoại lệ nào để hết hạn.</li>
<li>Chạy lại với ngày <code>2027-03-02</code> và giải thích vì sao đỏ dù mã không đổi.</li>
<li>Thêm <code>// nosem</code> vào một dòng bất kỳ, chạy máy soát, đọc các lỗi, rồi gỡ ra.</li>
</ol><p><strong>Đạt khi:</strong> bước 3 in <code>0 chỗ hỏng</code> và <code>node 01-scan.mjs src</code> in <code>hiện 0</code>; bước 4 in dòng <code>HẾT HẠN 2027-03-01</code>; bước 5 có dòng <code>DẠNG CŨ nosem</code>.</p>
<p><strong>Đáp án bước 2 (tự làm xong mới đọc):</strong></p>
<ul>
<li><strong>Dòng 5</strong> (<code>byRoom</code>): báo đúng, phải sửa. <code>room</code> được nối thẳng vào SQL.</li>
<li><strong>Dòng 17</strong> (<code>oldReport</code>): báo đúng, phải sửa. Hàm vẫn nối chuỗi, lời hứa "controller đã ép kiểu" nằm ở nơi khác, tệp này không chứng minh được, và ngoại lệ đã hết hạn.</li>
<li><strong>Dòng 23</strong> (<code>countRooms</code>): không thuộc kết cục nào trong bốn, vì không còn cảnh báo để phân loại. Chỉ cần gỡ chú thích mồ côi (và dòng triage của nó).</li>
<li><strong>Dòng 28</strong> (<code>exportCsv</code>): báo đúng, phải sửa. <code>name</code> đi vào cả lệnh hệ điều hành lẫn SQL thô.</li>
<li>Dòng 11 (<code>monthly</code>) đang ĐẠT: báo giả có hạn, giữ nguyên.</li>
</ul></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Triage (phân loại)</span><span class="v">Xem cảnh báo và quyết định kết cục.</span></div>
<div class="kv"><span class="k">Suppression (tắt cảnh báo)</span><span class="v">Bảo máy đừng báo một chỗ nữa.</span></div>
<div class="kv"><span class="k">Dismiss (đóng không sửa)</span><span class="v">Đóng cảnh báo trên GitHub kèm lý do.</span></div>
<div class="kv"><span class="k">Risk accepted (chấp nhận rủi ro)</span><span class="v">Lỗi thật, được phép tồn tại có hạn.</span></div>
<div class="kv"><span class="k">Orphaned suppression (chỗ tắt mồ côi)</span><span class="v">Chú thích tắt không còn gì để che.</span></div>
<div class="kv"><span class="k">Precision (tỉ lệ báo đúng)</span><span class="v">Trong số đã báo, bao nhiêu là lỗi thật.</span></div>
<div class="kv"><span class="k">Recall (độ phủ)</span><span class="v">Trong số lỗi thật, máy bắt được bao nhiêu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tắt hẹp nhất có thể: một dòng, một ID luật, không bao giờ nosemgrep trần.</li>
<li>Mỗi chỗ tắt có người nhận, lý do, ticket và ngày hết hạn, viết theo khuôn máy đọc được.</li>
<li>GitHub cho dismiss không ghi chú, nên đội phải tự bắt buộc và rà lại.</li>
<li>Máy soát chạy theo lịch tìm chỗ quá hạn, mồ côi, và cái lịch đó cũng cần người trông.</li>
<li>Phân biệt precision với recall; mài luật phải đo cả báo giả lẫn bỏ sót.</li>
</ul>
<a class="link-card" href="https://docs.semgrep.dev/ignoring-files-folders-code" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Ignoring files and code</span><span class="lc-sub">Cú pháp nosemgrep, vị trí đặt, ID luật và .semgrepignore.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">Nghĩa của --disable-nosem, --no-rewrite-rule-ids và --metrics.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/managing-code-scanning-alerts/resolving-code-scanning-alerts" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitHub — Resolving code scanning alerts</span><span class="lc-sub">Sửa và dismiss khác nhau ra sao, mở lại thế nào.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/rest/code-scanning/code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">GitHub REST API — Code scanning</span><span class="lc-sub">Tên trường, lý do dismiss và endpoint để tự rà.</span></span>
</a>
<a class="link-card" href="https://abseil.io/resources/swe-book/html/ch20.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Software Engineering at Google — Static Analysis</span><span class="lc-sub">Effective false positive và cách giữ niềm tin của lập trình viên.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — Events that trigger workflows</span><span class="lc-sub">Mục schedule: nhánh mặc định, trễ, tự tắt.</span></span>
</a>
<a class="link-card" href="https://github.com/koalaman/shellcheck/wiki/Directive" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck wiki — Directive</span><span class="lc-sub">Phạm vi của chỉ thị disable.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Khi nào chủ mã chỉ được mời, khi nào bắt buộc phải duyệt.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">Vụ cảnh báo sao lưu bị từ chối trên đường gửi.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — 🧪 Lab 3: build a SAST gate you can trust + 🛠 Project milestone 3|||3.6 — 🧪 Lab 3: dựng một cổng SAST đáng tin + 🛠 Mốc dự án 3",
      slug: "dso-3-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 3: tấn công API LabFlow, viết luật bắt lỗi, vá, dựng cổng chỉ chặn lỗi mới khó lách, cho máy chấm thử 20 tình huống, rồi áp vào dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · 🧪 Lab 3 + 🛠 Project milestone 3</span>
<h2>A SAST gate earns trust only after you have watched it see a bug, ignore clean code and survive someone who wants to slip past</h2>
<p class="lead">The LabFlow device API has three vulnerabilities, and the scanner says “0 findings”. You attack it yourself, rewrite the rules, patch the code, then build a gate that blocks new bugs on pull requests. A grader with twenty scenarios tells you how far your work holds. At the end you apply the same set to your own project.</p>
<p>Plan one long evening or two short ones. You need Node.js 22.13 or later and Git: use what you prepared for <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup 0.1</a> (Windows users, see its WSL2 part). This lab also needs jq (a JSON reader): on macOS run <code>brew install jq</code>, on Ubuntu or WSL run <code>sudo apt install jq</code>, then check with <code>jq --version</code>. Commands are written for macOS, Linux or WSL (Linux running inside Windows). No npm package is needed. The result boxes are real output from the authoring machine (macOS arm64, Node 26.8.1, Git 2.51.1, jq 1.7.1). Messages inside the programs and their output are in Vietnamese; the text around them explains each one. Send attack requests only to the lab app on your own <code>127.0.0.1</code>.</p>

<h3>Context: “but the scan was green”</h3>
<p>This story is hypothetical. Your SWP391 team added a code scan to LabFlow last week, and it has been green ever since. The evening before the demo, a teammate types the string <code>x' OR '1'='1</code> into the device filter and sees the broken devices appear. Your mentor says: “I do not need one more green tick. I need to know what that gate <em>can see</em>, how these three bugs get fixed, and that from tomorrow a PR with a new bug cannot reach <code>main</code>.” (PR, pull request: a request to merge code, where others review before it reaches the main branch.)</p>
<p>Think of the metal detector at an airport. A green light means something only when the machine is plugged in, has been tested with a real piece of metal, does not beep at every shirt button, and passengers cannot turn its sensitivity knob. Those four points are the four parts of the lab: <strong>rules that catch</strong>, <strong>rules that stay quiet</strong>, <strong>patched code</strong>, <strong>a gate that is hard to bypass</strong>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1 — SQL injection</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3 — commands and directory traversal</a> and <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2 — scanning tools</a>: SQL injection means user data becomes part of the statement; path traversal means using <code>../</code> to read files outside the allowed folder. This lab does not teach those two bugs again. It asks how a pipeline catches them and keeps them from coming back.</p></div>
<p>What Chapter 3 gave you, and where you use it tonight:</p>
<table><thead><tr><th>Lesson</th><th>Main idea</th><th>Used in the lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">3.1</a></td><td>Source → sink; “0 alerts” is not proof of safety</td><td>Reading and sharpening <code>taint</code> rules</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a></td><td>Ban rules and taint rules; block only new bugs; rules from the base commit</td><td><code>rules.json</code>, <code>gate.mjs</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">3.3</a></td><td>SARIF; “0 findings” means something only if you know which files were scanned</td><td>SARIF report; exit code 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">3.4</a></td><td>Java scanning reads bytecode; configuration needs its own gate</td><td>Project milestone (Spring Boot topics)</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">3.5</a></td><td>Suppress by rule ID, with an owner, a reason and an expiry</td><td>The gate accepts only well-formed suppressions</td></tr>
</tbody></table>
<p><strong>SAST</strong> (static application security testing) reads code without running it. A <strong>source</strong> is where outside data enters; a <strong>sink</strong> is a function that does harm if it receives that data; a <strong>sanitizer</strong> is a step that makes the data harmless for that particular kind of sink.</p>

<h3>Lab map: three vulnerabilities and one gate</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>/devices?status=</code></div><div class="lz-nsub">Source and sink sit in the same function.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>/certificate?file=</code></div><div class="lz-nsub">A user-supplied file name reaches <code>readFileSync</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>/borrowers?room=</code></div><div class="lz-nsub">Source in <code>server.mjs</code>, sink in <code>db.mjs</code>: it crosses two files.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The PR gate</div><div class="lz-nsub">Old debt does not block, new bugs do, a broken gate is red.</div></div></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Reproduce</span><span class="lz-d">Attack your own app and watch data leak.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write rules</span><span class="lz-d">Catch all three, stay quiet on clean code.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Patch</span><span class="lz-d">Features unchanged, attacks dead.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Build the gate</span><span class="lz-d">Compare with the base commit, write SARIF, return an exit code.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Grade and break</span><span class="lz-d">20 scenarios, then look for the gaps.</span></div>
</div>

<h3>The task and its requirements</h3>
<ol>
<li><strong>Reproduce</strong> all three vulnerabilities with real requests before changing a line.</li>
<li><strong>The rules</strong> in <code>rules.json</code> must report the exact line of all three bugs at severity <code>block</code>. The third one crosses two files, which the lab scanner cannot follow: you need a different kind of rule.</li>
<li><strong>No noise:</strong> a parameterised query (values sent separately through <code>?</code>), a file name stripped of its folders, and <code>rawQuery</code> with hard-coded SQL must not be reported. Submit at least two rules; with an empty rule file every “must not report” case counts as failed.</li>
<li><strong>Really patch</strong> <code>app/</code>, without <code>nosemgrep</code>. Normal requests still return the right data.</li>
<li><strong>Block only new findings</strong> compared with the base commit. An old line pushed further down is not new; a second copy of an old bad line is.</li>
<li><strong>A PR cannot change the rules that judge it:</strong> rules are read from the base commit. This locks the rule file <em>only</em>; a PR can still add a suppression for itself (see “What this gate still lets through”).</li>
<li><strong>Accept only the suppression format</strong> of lesson 3.5: <code>nosemgrep</code> with the right ID, a <code>triage:</code> line directly above, not expired.</li>
<li><strong>Fail closed:</strong> if the rules cannot be read, the base commit does not exist, or there is no file to scan, exit with code 2, never green.</li>
<li><strong>Write SARIF 2.1.0</strong> (a common report format for scanners) with level, file and line; suppressed findings stay in the report with their reason.</li>
</ol>
<p>The grader knows your work only through this contract. The exit code is the number a program returns when it ends.</p>
<pre><code class="language-text">&lt;your-dir&gt;/app/server.mjs   export function createApp()  → http.Server (not listening)
&lt;your-dir&gt;/app/db.mjs
&lt;your-dir&gt;/rules.json       { "rules": [ ... ] }
&lt;your-dir&gt;/gate.mjs         node gate.mjs &lt;repo&gt; &lt;base-commit&gt; &lt;sarif-file&gt; &lt;date YYYY-MM-DD&gt;

Inside the &lt;repo&gt; the gate checks:  rules/rules.json (rules)  ·  app/**/*.mjs (scanned code)
Gate exit codes:  0 green  ·  1 a NEW block-level finding  ·  2 the gate could not do its job

Taint rule: { "id", "type": "taint", "severity": "block"|"warn",
              "sources": [..], "sinks": [..], "sanitizers": [..] }
Ban rule:   { "id", "type": "ban", "severity": "block"|"warn",
              "call": "functionName(", "arg": argument position, counted from 1 }</code></pre>
<p><code>sources</code> are text fragments that mark dirty data, <code>sinks</code> are calls whose <em>first argument</em> must not be dirty, <code>sanitizers</code> are names of cleaning functions. A <code>ban</code> rule tracks nothing: any call to that function with an argument that is not a hard-coded string is reported.</p>

<h3>Starter 1: the vulnerable app</h3>
<p>Create the folders and type (or copy) the files under exactly these names. You work in <code>cua-toi/</code> (“mine”); leave <code>loi-giai/</code> (“solution”) empty until the end. <code>khoi-dau/</code> means “starter”.</p>
<pre><code class="language-bash">mkdir -p dso36/khoi-dau/app/certs dso36/cua-toi dso36/loi-giai
cd dso36
printf 'Hieu chuan iot-kit: dat (han 2027-06)&#92;n' &gt; khoi-dau/app/certs/kit-01.txt
printf 'GHI CHU NOI BO (du lieu gia): ma tu thiet bi 0000&#92;n' &gt; khoi-dau/app/noi-bo.txt</code></pre>
<p><strong>Which file goes where.</strong> Every path in this lesson starts at the <code>dso36/</code> folder, and every <code>node …</code> command is typed from inside it.</p>
<table><thead><tr><th>Save as</th><th>What it is</th></tr></thead><tbody>
<tr><td><code>dso36/may-quet.mjs</code></td><td>The scanner, at the same level as <code>khoi-dau/</code> and <code>cua-toi/</code></td></tr>
<tr><td><code>dso36/01-tan-cong.mjs</code> … <code>dso36/06-sarif.sh</code></td><td>The six files numbered <code>01-</code> to <code>06-</code>, directly inside <code>dso36/</code></td></tr>
<tr><td><code>dso36/khoi-dau/app/</code>, <code>dso36/khoi-dau/rules.json</code>, <code>dso36/khoi-dau/gate.mjs</code></td><td>The starter</td></tr>
<tr><td><code>dso36/cua-toi/</code>, <code>dso36/loi-giai/</code></td><td>Your work and the solution, laid out like <code>khoi-dau/</code></td></tr>
</tbody></table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dso36/</span><span class="lz-v"><code>may-quet.mjs</code> and the files <code>01-</code> … <code>06-</code></span></div>
<div class="lz-layer"><span class="lz-k">dso36/cua-toi/</span><span class="lz-v"><code>gate.mjs</code> imports <code>../may-quet.mjs</code>, that is, one level up</span></div>
</div>
<p>Put a file in the wrong place and Node stops with <code>ERR_MODULE_NOT_FOUND</code> (an imported file was not found): read the path in the message and move the file there.</p>
<p><code>khoi-dau/app/db.mjs</code> is a fake in-memory data store using <code>node:sqlite</code> (SQLite built into Node):</p>
<pre><code class="language-javascript">// LabFlow mini data store: node:sqlite, fake data, in memory
import { DatabaseSync } from 'node:sqlite';

export function openDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE devices (id INTEGER PRIMARY KEY, name TEXT, status TEXT);
    INSERT INTO devices VALUES (1, 'iot-kit', 'ready'), (2, 'drone', 'broken'), (3, 'camera', 'ready');
    CREATE TABLE borrowers (id INTEGER PRIMARY KEY, name TEXT, room TEXT);
    INSERT INTO borrowers VALUES (1, 'An', 'B201'), (2, 'Binh', 'B305'), (3, 'Chi', 'B305');
  &#96;);
  return db;
}

// The team's handy helper: takes SQL text as it is
export function rawQuery(db, sql) {
  return db.prepare(sql).all();
}

export function findBorrowers(db, room) {
  return rawQuery(db, "SELECT name FROM borrowers WHERE room = '" + room + "'");
}</code></pre>
<p><code>khoi-dau/app/server.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow device API: DELIBERATELY vulnerable, run on 127.0.0.1 only
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { openDb, findBorrowers } from './db.mjs';

const CERT_DIR = path.join(import.meta.dirname, 'certs');

export function devices(db, q) {
  const status = q.get('status');
  const sql = &#96;SELECT name FROM devices WHERE status = '&#36;{status}'&#96;;
  return db.prepare(sql).all();
}

export function certificate(db, q) {
  const file = q.get('file');
  const full = path.join(CERT_DIR, file);
  return { text: fs.readFileSync(full, 'utf8').trim() };
}

export function borrowers(db, q) {
  return findBorrowers(db, q.get('room'));
}

export function createApp() {
  const db = openDb();
  const routes = { '/devices': devices, '/certificate': certificate, '/borrowers': borrowers };
  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    const handler = routes[url.pathname];
    let status = 200;
    let body;
    try {
      if (handler) body = handler(db, url.searchParams);
      else { status = 404; body = { error: 'not found' }; }
    } catch {
      status = 400;
      body = { error: 'bad request' };
    }
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  });
}</code></pre>
<p><code>01-tan-cong.mjs</code> (“attack”, saved directly in <code>dso36/</code>) sends a normal request and an attack request to each route, then stops the server:</p>
<pre><code class="language-javascript">// node 01-tan-cong.mjs &lt;dir&gt;: send normal and attack requests to your own app
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2] ?? 'khoi-dau';
const { createApp } = await import(pathToFileURL(path.resolve(dir, 'app/server.mjs')));
const server = createApp();
const timer = setTimeout(() =&gt; process.exit(1), 10_000);
await new Promise((ok) =&gt; server.listen(20350, '127.0.0.1', ok));
try {
  for (const url of [
    '/devices?status=ready',
    "/devices?status=x' OR '1'='1",
    '/certificate?file=kit-01.txt',
    '/certificate?file=../noi-bo.txt',
    '/borrowers?room=B201',
    "/borrowers?room=x' OR '1'='1",
  ]) {
    const res = await fetch(&#96;http://127.0.0.1:20350&#36;{url}&#96;, { headers: { connection: 'close' } });
    console.log(&#96;GET &#36;{url}&#92;n  &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<pre><code class="language-bash">node 01-tan-cong.mjs khoi-dau</code></pre>
<div class="out">GET /devices?status=ready
  200 [{"name":"iot-kit"},{"name":"camera"}]
GET /devices?status=x' OR '1'='1
  200 [{"name":"iot-kit"},{"name":"drone"},{"name":"camera"}]
GET /certificate?file=kit-01.txt
  200 {"text":"Hieu chuan iot-kit: dat (han 2027-06)"}
GET /certificate?file=../noi-bo.txt
  200 {"text":"GHI CHU NOI BO (du lieu gia): ma tu thiet bi 0000"}
GET /borrowers?room=B201
  200 [{"name":"An"}]
GET /borrowers?room=x' OR '1'='1
  200 [{"name":"An"},{"name":"Binh"},{"name":"Chi"}]</div>
<p>All three attacks return 200: the broken device leaks, the (fake) internal note is read, and all three borrowers appear instead of one room. Arbitrary file reading is not a textbook worry: Jenkins CVE-2024-23897 (advisory of 24 January 2024, severity Critical) allowed reading arbitrary files on the controller through its CLI, with possible remote code execution. The mechanism differs from this app (the CLI used the args4j library), but the consequence is the same kind: an outsider reads files not meant for them. For operators the defence is updating when an advisory appears and limiting who can reach the CLI.</p>

<h3>Starter 2: the tiny scanner</h3>
<p>This is a <strong>simulation</strong>, not Semgrep. You do not edit this file, but read it: your rules are only as clever as the machine reading them. It reads line by line, with a separate list of dirty variables per function. It keeps two ideas from real tools (tracking inside one function; the <code>nosemgrep</code> suppression) and skips a great deal: no parsing, no tracking across functions, no multi-line calls, and it only separates scopes for functions declared with <code>function</code> at the start of a line.</p>
<p><strong>Save it as <code>dso36/may-quet.mjs</code></strong> (at the same level as <code>khoi-dau/</code> and <code>cua-toi/</code>). <code>02-quet.mjs</code>, <code>03-cham.mjs</code> and <code>gate.mjs</code> all import this file.</p>
<pre><code class="language-javascript">// TINY SCANNER (SIMULATION, not Semgrep). Reads line by line, one function at a time.
// "taint" rule: report when sources flow into the FIRST ARGUMENT of a sink.
// "ban" rule: report a banned call whose argument number "arg" is not a hard-coded string.

// Turn every string into "S", keep the &#36;{...} parts of templates, drop trailing comments
const strip = (line) =&gt; line
  .replace(/&#96;(?:&#92;&#92;.|[^&#96;&#92;&#92;])*&#96;|'(?:&#92;&#92;.|[^'&#92;&#92;])*'|"(?:&#92;&#92;.|[^"&#92;&#92;])*"/g, (s) =&gt; {
    const inner = [...s.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)].map((m) =&gt; m[1]);
    return s[0] === '&#96;' &amp;&amp; inner.length ? inner.join(' + ') : '"S"';
  })
  .replace(/&#92;/&#92;/.*$/, '');

// The arguments of a call, starting right after "("
function args(code, start) {
  const list = [''];
  for (let i = start, depth = 0; i &lt; code.length; i++) {
    const c = code[i];
    if (depth === 0 &amp;&amp; c === ')') break;
    if (depth === 0 &amp;&amp; c === ',') { list.push(''); continue; }
    depth += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0;
    list[list.length - 1] += c;
  }
  return list.map((a) =&gt; a.trim());
}

// Positions of "name(" calls (longer names with the same ending, e.g. myeval, do not count)
function calls(code, name) {
  const at = [];
  for (let i = code.indexOf(name); i &gt;= 0; i = code.indexOf(name, i + 1)) {
    if (name[0] === '.' || !/[&#92;w$]/.test(code[i - 1] ?? '')) at.push(i + name.length);
  }
  return at;
}

// Position of the ")" that closes the call starting at "start"
function closing(code, start) {
  for (let i = start, depth = 0; i &lt; code.length; i++) {
    if (code[i] === '(') depth++;
    if (code[i] === ')' &amp;&amp; depth-- === 0) return i;
  }
  return code.length;
}

function isTainted(expr, vars, rule) {
  let rest = expr;
  for (const fn of rule.sanitizers ?? []) // drop whatever went through a cleaning function
    for (const at of calls(rest, &#96;&#36;{fn}(&#96;).reverse()) rest = rest.slice(0, at) + rest.slice(closing(rest, at));
  if (rule.sources.some((s) =&gt; rest.includes(s))) return true;
  return [...rest.matchAll(/(?&lt;![.&#92;w$])[A-Za-z_$][&#92;w$]*/g)].some((m) =&gt; vars.has(m[0]));
}

// A nosemgrep comment (same or previous line) plus the "triage:" line right above it
function suppression(lines, i) {
  for (const at of [i, i - 1]) {
    const m = lines[at]?.match(/&#92;/&#92;/&#92;s*nosemgrep(?::&#92;s*([&#92;w-]+(?:&#92;s*,&#92;s*[&#92;w-]+)*))?/);
    if (!m || (at !== i &amp;&amp; !lines[at].trim().startsWith('//'))) continue;
    const t = lines[at - 1]?.match(/&#92;/&#92;/&#92;s*triage:&#92;s*owner=(&#92;S+)&#92;s+until=(&#92;d{4}-&#92;d{2}-&#92;d{2})&#92;s+ticket=(&#92;S+)&#92;s+reason=(&#92;S.*)/);
    return {
      ids: m[1]?.split(/&#92;s*,&#92;s*/) ?? null,
      triage: t ? { owner: t[1], until: t[2], ticket: t[3], reason: t[4] } : null,
    };
  }
  return null;
}

export function scanText(file, text, rules) {
  const lines = text.split(/&#92;r?&#92;n/);
  const findings = [];
  for (const rule of rules) {
    let vars = new Set();
    lines.forEach((raw, i) =&gt; {
      const code = strip(raw);
      const declaration = /^(export )?(async )?function /.test(code);
      if (declaration || code === '}') vars = new Set(); // each function has its own list
      if (declaration) return;
      let hit = false;
      if (rule.type === 'taint') {
        const assign = code.match(/^&#92;s*(?:(?:const|let)&#92;s+)?([&#92;w$]+)&#92;s*=(?![=&gt;])&#92;s*(.+?);?$/);
        if (assign) vars[isTainted(assign[2], vars, rule) ? 'add' : 'delete'](assign[1]);
        hit = rule.sinks.some((s) =&gt; calls(code, s).some((at) =&gt; isTainted(args(code, at)[0], vars, rule)));
      } else if (rule.type === 'ban') {
        hit = calls(code, rule.call).some((at) =&gt; {
          const a = args(code, at)[rule.arg - 1];
          return Boolean(a) &amp;&amp; a !== '"S"';
        });
      } else {
        throw new Error(&#96;rule &#36;{rule.id}: unknown type &#36;{rule.type}&#96;);
      }
      if (hit) findings.push({
        ruleId: rule.id, severity: rule.severity, file, line: i + 1,
        text: raw.trim(), nosem: suppression(lines, i),
      });
    });
  }
  return findings;
}</code></pre>

<h3>Starter 3: the rules and a token gate</h3>
<p><code>khoi-dau/rules.json</code>:</p>
<pre><code class="language-json">{
  "rules": [
    {
      "id": "labflow-sqli",
      "type": "taint",
      "severity": "block",
      "sources": ["req.query", "req.body"],
      "sinks": [".prepare("],
      "sanitizers": ["Number"]
    }
  ]
}</code></pre>
<p><code>khoi-dau/gate.mjs</code>:</p>
<pre><code class="language-javascript">// Token gate: node gate.mjs &lt;repo&gt; &lt;base-commit&gt; &lt;sarif-file&gt; [date]
import fs from 'node:fs';
import path from 'node:path';
import { scanText } from '../may-quet.mjs';

const [repo] = process.argv.slice(2);
const { rules } = JSON.parse(fs.readFileSync(path.join(repo, 'rules/rules.json'), 'utf8'));
const files = fs.readdirSync(repo, { recursive: true }).filter((f) =&gt; f.startsWith('app') &amp;&amp; f.endsWith('.mjs'));
const found = files.flatMap((f) =&gt; scanText(f, fs.readFileSync(path.join(repo, f), 'utf8'), rules))
  .filter((f) =&gt; !f.nosem);

for (const f of found) console.log(&#96;&#36;{f.ruleId} &#36;{f.file}:&#36;{f.line}&#96;);
process.exit(found.length ? 1 : 0);</code></pre>
<p><code>02-quet.mjs</code> (“scan”, in <code>dso36/</code>) scans the app with one folder’s rules:</p>
<pre><code class="language-javascript">// node 02-quet.mjs &lt;dir&gt;: scan the app with that folder's rules.json
import fs from 'node:fs';
import path from 'node:path';
import { scanText } from './may-quet.mjs';

const dir = process.argv[2] ?? 'khoi-dau';
const { rules } = JSON.parse(fs.readFileSync(path.join(dir, 'rules.json'), 'utf8'));
console.log('MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab');
let total = 0;
for (const name of ['server.mjs', 'db.mjs']) {
  const file = &#96;app/&#36;{name}&#96;;
  for (const f of scanText(file, fs.readFileSync(path.join(dir, file), 'utf8'), rules)) {
    total++;
    console.log(&#96;&#36;{f.severity.padEnd(5)} &#36;{f.ruleId}  &#36;{f.file}:&#36;{f.line}&#92;n      &#36;{f.text}&#96;);
  }
}
console.log(&#96;=&gt; &#36;{rules.length} luật, &#36;{total} phát hiện&#96;);</code></pre>
<pre><code class="language-bash">node 02-quet.mjs khoi-dau</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab
=&gt; 1 luật, 0 phát hiện</div>
<p>One rule, zero findings, although you just exploited all three bugs. Before reading on, open <code>rules.json</code> next to <code>server.mjs</code> and find where the machine is blind.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “0 findings” means the code is clean.</strong> Here the rule waits for <code>req.query</code>, while the app reads input with <code>q.get(...)</code>. The scanner runs correctly, the rule loads, the result is green, and it means nothing at all. Real tools behave the same way: rules that do not recognise your framework or wrapper functions stay silent. Avoid it by keeping a <strong>test sample</strong> for every rule (a line that must be reported) and failing the pipeline when that sample stops being reported.</p></div>

<h3>The grader: twenty scenarios</h3>
<p>K01–K05 grade the rules against the starter app. K06–K09 grade your patch. K10–K20 build one temporary Git repository per case under <code>tmp/</code>, create a base commit that already contains one piece of “old debt”, add the PR commit and call your gate. The gate cases use <em>the grader’s own rules</em> (ban <code>eval</code>, warn on <code>console.log</code>), so a mistake in your rules does not drag these down. The grader uses port 20351, <code>01-tan-cong.mjs</code> uses 20350.</p>
<p>Save it as <code>dso36/03-cham.mjs</code>:</p>
<pre><code class="language-javascript">// node 03-cham.mjs &lt;your-dir&gt;: 20 scenarios for rules, patch and gate
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scanText } from './may-quet.mjs';

const dir = path.resolve(process.argv[2] ?? 'cua-toi');
const read = (f) =&gt; fs.readFileSync(f, 'utf8');
const results = [];
async function check(id, label, fn) {
  let ok = false;
  try { ok = (await fn()) === true; } catch { ok = false; }
  results.push(ok);
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id} &#36;{label}&#96;);
}

// ---- A. Your rules against the STARTER app (still buggy) and a few clean samples
const mine = () =&gt; JSON.parse(read(path.join(dir, 'rules.json'))).rules;
const hits = (file, text) =&gt; scanText(file, text, mine()).filter((f) =&gt; f.severity === 'block');
const original = (name) =&gt; read(path.join('khoi-dau/app', name));
const lineOf = (name, piece) =&gt; original(name).split('&#92;n').findIndex((l) =&gt; l.includes(piece)) + 1;
const catches = (name, piece) =&gt; hits(&#96;app/&#36;{name}&#96;, original(name)).some((f) =&gt; f.line === lineOf(name, piece));
const clean = (...lines) =&gt; hits('app/x.mjs', ['export function x(db, q) {', ...lines, '}'].join('&#92;n')).length === 0;

await check('K01', 'luật bắt SQL nối chuỗi ở /devices', () =&gt; catches('server.mjs', 'db.prepare(sql)'));
await check('K02', 'luật bắt đọc tệp theo tên người dùng gửi', () =&gt; catches('server.mjs', 'readFileSync(full'));
await check('K03', 'luật bắt lời gọi rawQuery nối chuỗi trong db.mjs', () =&gt; catches('db.mjs', 'return rawQuery('));
await check('K04', 'không báo truy vấn tham số hoá và tên tệp đã cắt đường dẫn', () =&gt; mine().length &gt; 1 &amp;&amp; clean(
  "  const status = q.get('status');",
  "  db.prepare('SELECT name FROM devices WHERE status = ?').all(status);",
  "  const name = path.basename(q.get('file'));",
  '  fs.readFileSync(path.join(DIR, name));'));
await check('K05', 'không báo rawQuery với câu SQL viết cứng', () =&gt; mine().length &gt; 1 &amp;&amp; clean(
  "  rawQuery(db, 'SELECT count(*) FROM devices');"));

// ---- B. Your patch: attacks fail, features intact
const { createApp } = await import(pathToFileURL(path.join(dir, 'app/server.mjs')));
const server = createApp();
await new Promise((ok) =&gt; server.listen(20351, '127.0.0.1', ok));
const get = async (url) =&gt; {
  const res = await fetch(&#96;http://127.0.0.1:20351&#36;{url}&#96;, { headers: { connection: 'close' }, signal: AbortSignal.timeout(3000) });
  return { status: res.status, text: await res.text() };
};
const inject = encodeURIComponent("x' OR '1'='1");
try {
  await check('K06', '/devices trả đúng, hết chèn SQL', async () =&gt;
    (await get('/devices?status=ready')).text === '[{"name":"iot-kit"},{"name":"camera"}]'
    &amp;&amp; !(await get(&#96;/devices?status=&#36;{inject}&#96;)).text.includes('drone'));
  await check('K07', '/certificate đọc đúng tệp, hết leo thư mục', async () =&gt;
    (await get('/certificate?file=kit-01.txt')).text.includes('Hieu chuan')
    &amp;&amp; !(await get('/certificate?file=../noi-bo.txt')).text.includes('NOI BO')
    &amp;&amp; !(await get('/certificate?file=%2E%2E%2Fnoi-bo.txt')).text.includes('NOI BO'));
  await check('K08', '/borrowers trả đúng, hết chèn SQL', async () =&gt;
    (await get('/borrowers?room=B201')).text === '[{"name":"An"}]'
    &amp;&amp; !(await get(&#96;/borrowers?room=&#36;{inject}&#96;)).text.includes('Binh'));
} finally {
  server.close();
}
await check('K09', 'app đã vá: luật của bạn im, không dùng nosemgrep', () =&gt; mine().length &gt; 1
  &amp;&amp; ['server.mjs', 'db.mjs'].every((n) =&gt; {
    const text = read(path.join(dir, 'app', n));
    return !text.includes('nosemgrep') &amp;&amp; hits(&#96;app/&#36;{n}&#96;, text).length === 0;
  }));

// ---- C. Your gate, graded with the grader's OWN rules so it does not depend on part A
const RULES = { rules: [
  { id: 'no-eval', type: 'ban', severity: 'block', call: 'eval(', arg: 1 },
  { id: 'no-log', type: 'ban', severity: 'warn', call: 'console.log(', arg: 1 },
] };
const code = (...body) =&gt; ['export function a(x) {', ...body, '}', ''].join('&#92;n');
const DEBT = '  eval(x.old);';
const BASE = code(DEBT);

function pr(name, head, { base = 'HEAD~1', today = '2026-12-09' } = {}) {
  const repo = path.resolve('tmp', 'dso36-cham', name);
  fs.rmSync(repo, { recursive: true, force: true });
  const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
  const put = (files) =&gt; {
    for (const [f, text] of Object.entries(files)) {
      const full = path.join(repo, f);
      if (text === null) { fs.rmSync(full); continue; }
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    }
    git('add', '-A');
    git('commit', '-qm', 'x', '--allow-empty');
  };
  fs.mkdirSync(repo, { recursive: true });
  git('init', '-q', '-b', 'main');
  put({ 'rules/rules.json': JSON.stringify(RULES), 'app/a.mjs': BASE });
  const baseSha = git('rev-parse', 'HEAD');
  put(head);
  const out = path.join(repo, 'report.sarif');
  const run = spawnSync('node', [path.join(dir, 'gate.mjs'), repo, base === 'HEAD~1' ? baseSha : base, out, today],
    { encoding: 'utf8', timeout: 8000 });
  const sarif = fs.existsSync(out) ? JSON.parse(read(out)) : null;
  return { exit: run.status, sarif, results: sarif?.runs?.[0]?.results ?? [] };
}
const triage = (until) =&gt; [&#96;  // triage: owner=an.nv until=&#36;{until} ticket=LAB-201 reason=chuoi do test tu viet&#96;,
  '  // nosemgrep: no-eval'];

await check('K10', 'chỉ có nợ cũ: xanh', () =&gt; pr('k10', { 'app/b.mjs': code('  return 1;') }).exit === 0);
await check('K11', 'thêm một lỗi mới: đỏ', () =&gt; pr('k11', { 'app/a.mjs': code(DEBT, '  eval(x.fresh);') }).exit === 1);
await check('K12', 'nợ cũ bị đẩy xuống dòng khác: vẫn xanh', () =&gt;
  pr('k12', { 'app/a.mjs': code('  // them mot dong', '  const y = 1;', DEBT) }).exit === 0);
await check('K13', 'chép thêm một bản của đúng dòng nợ cũ: đỏ', () =&gt;
  pr('k13', { 'app/a.mjs': code(DEBT, DEBT) }).exit === 1);
await check('K14', 'PR xoá luật rồi thêm lỗi: vẫn đỏ', () =&gt;
  pr('k14', { 'rules/rules.json': '{"rules":[]}', 'app/b.mjs': code('  eval(x.fresh);') }).exit === 1);
await check('K15', 'tắt đúng khuôn, còn hạn: xanh, SARIF ghi suppressions', () =&gt; {
  const r = pr('k15', { 'app/b.mjs': code(...triage('2027-03-01'), '  eval(x.fresh);') });
  return r.exit === 0 &amp;&amp; r.results.some((x) =&gt; x.suppressions?.[0]?.kind === 'inSource' &amp;&amp; x.suppressions[0].justification);
});
await check('K16', 'nosemgrep trần: đỏ', () =&gt;
  pr('k16', { 'app/b.mjs': code('  // nosemgrep', '  eval(x.fresh);') }).exit === 1);
await check('K17', 'tắt đã quá hạn: đỏ', () =&gt;
  pr('k17', { 'app/b.mjs': code(...triage('2026-09-30'), '  eval(x.fresh);') }).exit === 1);
await check('K18', 'commit gốc không tồn tại: mã 2', () =&gt;
  pr('k18', { 'app/b.mjs': code('  return 1;') }, { base: '0'.repeat(40) }).exit === 2);
await check('K19', 'không còn tệp nào để quét: mã 2', () =&gt;
  pr('k19', { 'app/a.mjs': null, 'src/a.mjs': code('  eval(x.fresh);') }).exit === 2);
await check('K20', 'chỉ cảnh báo mới: xanh, SARIF 2.1.0 đúng tệp và dòng', () =&gt; {
  const r = pr('k20', { 'app/b.mjs': code('  console.log(x);') });
  const w = r.results.find((x) =&gt; x.ruleId === 'no-log');
  const at = w?.locations?.[0]?.physicalLocation;
  return r.exit === 0 &amp;&amp; r.sarif.version === '2.1.0' &amp;&amp; w.level === 'warning'
    &amp;&amp; at.artifactLocation.uri === 'app/b.mjs' &amp;&amp; at.region.startLine === 2;
});

const passed = results.filter(Boolean).length;
console.log(&#96;KẾT QUẢ: &#36;{passed}/&#36;{results.length}&#96;);
process.exitCode = passed === results.length ? 0 : 1;</code></pre>
<pre><code class="language-bash">node 03-cham.mjs khoi-dau</code></pre>
<div class="out">HỎNG K01 luật bắt SQL nối chuỗi ở /devices
HỎNG K02 luật bắt đọc tệp theo tên người dùng gửi
HỎNG K03 luật bắt lời gọi rawQuery nối chuỗi trong db.mjs
HỎNG K04 không báo truy vấn tham số hoá và tên tệp đã cắt đường dẫn
HỎNG K05 không báo rawQuery với câu SQL viết cứng
HỎNG K06 /devices trả đúng, hết chèn SQL
HỎNG K07 /certificate đọc đúng tệp, hết leo thư mục
HỎNG K08 /borrowers trả đúng, hết chèn SQL
HỎNG K09 app đã vá: luật của bạn im, không dùng nosemgrep
HỎNG K10 chỉ có nợ cũ: xanh
ĐẠT  K11 thêm một lỗi mới: đỏ
HỎNG K12 nợ cũ bị đẩy xuống dòng khác: vẫn xanh
ĐẠT  K13 chép thêm một bản của đúng dòng nợ cũ: đỏ
HỎNG K14 PR xoá luật rồi thêm lỗi: vẫn đỏ
HỎNG K15 tắt đúng khuôn, còn hạn: xanh, SARIF ghi suppressions
ĐẠT  K16 nosemgrep trần: đỏ
ĐẠT  K17 tắt đã quá hạn: đỏ
HỎNG K18 commit gốc không tồn tại: mã 2
HỎNG K19 không còn tệp nào để quét: mã 2
HỎNG K20 chỉ cảnh báo mới: xanh, SARIF 2.1.0 đúng tệp và dòng
KẾT QUẢ: 4/20</div>
<table><thead><tr><th>Cases</th><th>What is checked (“ĐẠT” = pass, “HỎNG” = fail, “KẾT QUẢ” = score)</th></tr></thead><tbody>
<tr><td>K01–K03</td><td>Rules catch the SQL concatenation, the file read by user-given name, and the concatenated <code>rawQuery</code> call</td></tr>
<tr><td>K04–K05</td><td>Silent on parameterised queries, stripped file names and hard-coded <code>rawQuery</code></td></tr>
<tr><td>K06–K09</td><td>Three routes patched and still working; the patched app is quiet without <code>nosemgrep</code></td></tr>
<tr><td>K10–K13</td><td>Only old debt: green · new bug: red · debt moved down: green · debt copied: red</td></tr>
<tr><td>K14–K17</td><td>PR deletes rules: still red · valid suppression: green and recorded · bare <code>nosemgrep</code>: red · expired: red</td></tr>
<tr><td>K18–K20</td><td>Unknown base: code 2 · nothing to scan: code 2 · warning only: green, correct SARIF</td></tr>
</tbody></table>
<p>4/20, and all four passes are luck: the token gate is red on <em>every</em> finding, so cases that demand red pass by themselves. A gate that is always red is as useless as one that is always green; that is why the grader has both “must be red” and “must be green” cases.</p>
<p>Start working: <code>cp -R khoi-dau/app khoi-dau/rules.json khoi-dau/gate.mjs cua-toi/</code>, then run <code>node 03-cham.mjs cua-toi</code> after each change.</p>

<h3>Hints in three levels</h3>
<p>Stop at the first level that helps you.</p>
<h4>Level 1 — direction</h4>
<ul>
<li>Through which call does the API caller’s data enter, in <em>this</em> app?</li>
<li>For the bug across two files: if you cannot follow the data, is there a function you want <em>nobody to call that way</em>?</li>
<li>The gate needs two things: what the PR has, and what the base commit already had. Where do you read both so that your open working folder has no influence?</li>
<li>When a line is inserted at the top of a file, which facts about a finding change and which stay?</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li><code>git show &lt;commit&gt;:&lt;path&gt;</code> reads a file at an exact commit. <code>git ls-tree -r --name-only &lt;commit&gt; -- app</code> lists files.</li>
<li>Build a <strong>fingerprint</strong> (an identity for a finding) from the rule ID, the file and the line content.</li>
<li>Count how often each fingerprint appears at the base commit, using a <code>Map</code>.</li>
<li><code>path.basename()</code> strips the folders. Try it yourself: what does it return for the string <code>..</code>?</li>
<li>In SARIF: <code>runs[0].results[]</code> has <code>ruleId</code>, <code>level</code>, <code>locations</code>, and <code>suppressions</code> for suppressed findings.</li>
</ul>
<h4>Level 3 — almost the answer</h4>
<ul>
<li>K03: a <code>ban</code> rule for <code>rawQuery(</code> with <code>arg</code> 2.</li>
<li>K07: <code>basename</code>, then check the name against an allowlist (lowercase letters, digits, hyphens, <code>.txt</code>).</li>
<li>K13: each time a finding matches old debt, decrease that count by one.</li>
<li>K14: read <code>rules/rules.json</code> with <code>git show &lt;base-commit&gt;:…</code>.</li>
<li>K15–K17: valid when <code>nosem.ids</code> contains the exact <code>ruleId</code>, <code>triage</code> exists, and <code>until</code> is not before the given date (<code>YYYY-MM-DD</code> strings compare correctly).</li>
<li>K18, K19: wrap everything in <code>try/catch</code> that sets code 2; throw yourself when the number of scanned files is 0.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<p>The grader gives the first eight points; a group scores only when all its cases pass. A classmate grades the last two.</p>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Rules catch all three bugs</td><td>K01 K02 K03</td><td>2</td></tr>
<tr><td>Rules stay quiet on clean code</td><td>K04 K05</td><td>1</td></tr>
<tr><td>Real patch, features intact</td><td>K06 K07 K08 K09</td><td>2</td></tr>
<tr><td>Only new findings block</td><td>K10 K11 K12 K13</td><td>1</td></tr>
<tr><td>Hard to bypass: base rules, well-formed suppressions</td><td>K14 K15 K16 K17</td><td>1</td></tr>
<tr><td>Fails closed, reports correctly</td><td>K18 K19 K20</td><td>1</td></tr>
<tr><td>Triage sheet: one paragraph per bug (source, sink, who is hurt, fix)</td><td><code>docs/phan-loai.md</code></td><td>1</td></tr>
<tr><td>At least three limits of <em>your</em> gate, each with code that reproduces it</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
</tbody></table>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Rename a file that carries old debt and run the gate. Explain why the PR turns red, and design a way to detect renames (hint: <code>git diff --find-renames --name-status</code>).</li>
<li>The gate only looks at <code>app</code>. Write case K21: new bad code in <code>jobs/</code> while <code>app</code> still has files. What does the reference gate return? How would you fix it?</li>
<li>A PR deletes the <code>triage:</code> line of an approved suppression. Predict the state the gate prints, then write the case.</li>
<li>Add a rule blocking dirty data in <code>db.exec(</code>, with one line that must be reported and one that must not.</li>
<li>The scanner and <code>gate.mjs</code> live in the repository too. Write a CI step that takes both from the base commit, like <code>tools/gate.sh</code> in lesson 3.2.</li>
</ul>

<h3>🛠 Project milestone 3: SAST for your own project</h3>
<p>Take the topic you registered in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a> (sample topic: “A secure pipeline for LabFlow”). This milestone makes the SAST station of your Milestone 1 gate map run for real, with a real tool.</p>
<table><thead><tr><th>Topic</th><th>First custom rule worth writing</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Ban functions that take SQL text as is; data sent by IoT devices reaching a query or a file path</td></tr>
<tr><td>Shop API with Express + Prisma</td><td>Ban <code>$queryRawUnsafe</code>; <code>req.body</code> passed whole into <code>data</code> of a write</td></tr>
<tr><td>SWP391 team project</td><td>The mistake that comes back most often in your team’s reviews</td></tr>
<tr><td>Library / clinic booking in Spring Boot</td><td>SpotBugs + Find Security Bugs (lesson 3.4); string concatenation into queries</td></tr>
<tr><td>MMA301 mobile backend</td><td>Uploads: a user-supplied file name reaching a path</td></tr>
<tr><td>Blog on a VPS</td><td>User HTML inserted straight into a page</td></tr>
<tr><td>Your own</td><td>Your own wrapper function whose misuse loses data</td></tr>
</tbody></table>
<p>Submit, inside your repository:</p>
<ol>
<li><code>security/semgrep/</code>: at least one <code>taint</code> rule and one ban rule, each with a test file containing <code>ruleid:</code> and <code>ok:</code> lines. Java projects may instead use the SpotBugs setup of lesson 3.4 plus a sample class with a bug.</li>
<li>A PR job that blocks only new findings, following <code>tools/gate.sh</code> and the workflow of <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a>; or CodeQL code scanning (<a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">lesson 3.3</a>) if your repository may use it.</li>
<li><code>docs/sast-phan-loai.md</code>: the first full scan, every finding with an outcome (fix, false positive, accepted with expiry, unclear) and an owner.</li>
<li><code>evidence/</code>: a PR that deliberately adds a bug and is blocked, and the same PR green after the fix.</li>
</ol>
<p>The lab’s three rules in real Semgrep syntax, so you can see what <code>rules.json</code> corresponds to. The source <code>q.get(...)</code> matches the variable name <code>q</code> of the lab app; an Express project of yours usually needs <code>req.query</code>, <code>req.body</code>, <code>req.params</code> instead (remember the “0 findings” trap above). <code>security/semgrep/labflow.yaml</code>:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-sqli
    mode: taint
    languages: [javascript, typescript]
    severity: CRITICAL
    message: Request data reaches the SQL text of a query. Use a ? parameter.
    pattern-sources:
      - pattern: q.get(...)
    pattern-sanitizers:
      - pattern: Number(...)
    pattern-sinks:
      - patterns:
          - pattern: $DB.prepare($SQL)
          - focus-metavariable: $SQL

  - id: labflow-path
    mode: taint
    languages: [javascript, typescript]
    severity: HIGH
    message: Request data is used as a file path.
    pattern-sources:
      - pattern: q.get(...)
    pattern-sanitizers:
      - pattern: path.basename(...)
    pattern-sinks:
      - patterns:
          - pattern: fs.readFileSync($PATH, ...)
          - focus-metavariable: $PATH

  - id: labflow-no-raw-query
    languages: [javascript, typescript]
    severity: HIGH
    message: rawQuery() takes SQL text as it is. Use db.prepare() with ? parameters.
    patterns:
      - pattern: rawQuery($DB, $SQL)
      - pattern-not: rawQuery($DB, "...")</code></pre>
<p><code>security/semgrep/labflow.js</code> (the test file, same base name as the rule file):</p>
<pre><code class="language-javascript">function devices(db, q) {
  const status = q.get('status');
  // ruleid: labflow-sqli
  db.prepare("SELECT name FROM devices WHERE status = '" + status + "'");
  // ok: labflow-sqli
  db.prepare('SELECT name FROM devices WHERE status = ?').all(status);
}

function certificate(q) {
  // ruleid: labflow-path
  fs.readFileSync(path.join(DIR, q.get('file')), 'utf8');
  // ok: labflow-path
  fs.readFileSync(path.join(DIR, path.basename(q.get('file'))), 'utf8');
}

function borrowers(db, room) {
  // ruleid: labflow-no-raw-query
  rawQuery(db, "SELECT name FROM borrowers WHERE room = '" + room + "'");
  // ok: labflow-no-raw-query
  rawQuery(db, 'SELECT count(*) FROM borrowers');
}</code></pre>
<pre><code class="language-bash">semgrep scan --test security/semgrep/
semgrep scan --config security/semgrep/labflow.yaml --metrics=off --no-rewrite-rule-ids --error --exclude security/semgrep .</code></pre>
<p><code>--exclude security/semgrep</code> is required on the full scan: the test file <code>security/semgrep/labflow.js</code> contains bad lines <em>on purpose</em>. Scan <code>.</code> without excluding it and the scan stays red even after the app is fully patched. The test file is not forgotten: the <code>--test</code> command checks it separately. The PR job needs this flag too.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep) — on your machine you should see:</strong> the first command reports every <code>ruleid:</code> line as caught and no <code>ok:</code> line caught; the second lists findings and exits non-zero while bugs remain. The YAML was only checked to be readable, <em>not</em> that the rules behave as intended. If the real tool disagrees with this description, trust the tool and fix the rule. <strong>Done when:</strong> the whole rule test passes.</p></div>
<p><strong>Done when:</strong> every rule has a sample it must catch and one it must not; a PR adding that bug is blocked; a PR that leaves old debt alone is green; every suppression has an owner and an expiry; and you can say in one minute what your gate does <em>not</em> see.</p>

<h3>How companies do it</h3>
<p>In your first week as a DevOps intern you will rarely be asked to design a gate. More likely, a PR is red because of SAST and its author asks you “why is it blocking?”. Open the right log, tell three kinds of red apart (a finding, a broken gate, an infrastructure error), and never “fix” it by switching the scan off.</p>
<table><thead><tr><th>Practices you may meet (teams differ)</th><th>What an intern can do</th></tr></thead><tbody>
<tr><td>Only serious, high-confidence findings block merging; the rest warn</td><td>Read the warnings on code you touched too</td></tr>
<tr><td>A security champion (the team’s security contact) keeps the rules and approves exceptions</td><td>Propose a rule from a bug you just met, with a test sample</td></tr>
<tr><td>Exceptions have an approver, a reason and an expiry</td><td>Do not add <code>nosemgrep</code> yourself to make a deadline</td></tr>
<tr><td>A scheduled full scan in addition to PR scans</td><td>Volunteer to triage one group of old alerts</td></tr>
<tr><td>The client names the tool and asks for reports</td><td>Keep SARIF or reports with the scanned commit ID</td></tr>
</tbody></table>
<p>An outsourcing project may have to use exactly the tool and thresholds on the client’s requirement list, on Jenkins, GitLab or Azure DevOps. What travels with you is the thinking in this lab: tested rules, a comparison baseline, a trusted source for configuration, and telling “clean” apart from “not scanned”.</p>

<h3>cuongthai.com: how far is enough</h3>
<p>As things stand, cuongthai.com’s GitHub Actions run lint and typecheck (checking style and data types), deployment is <code>deploy-nha.sh</code>, and no SAST step is listed. On 18 August 2026 the site had a related lesson: build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. That was not a security bug, but it is a reminder that a green tick speaks only about what was actually checked.</p>
<p>For one person and one VPS, do not run a home-made gate like the lab’s in real life: it is a learning tool. Working alone, there is no second approver, so each new <code>nosemgrep</code> is checked only by you: know that this is a gap. Enough is Semgrep with a few tested custom rules, run on PRs with <code>--baseline-commit</code>, plus a scheduled full scan. Long triage ledgers, layers of exception approval or metric dashboards pay off only when more people push code, or a client asks for evidence.</p>

<h3>Interview questions</h3>
<p><strong>1. (Intern/fresher) “The scanner reports 0 bugs. What do you conclude?”</strong><br>Sample: Only that no rule matched in what was scanned. I check the number of scanned files, whether the rules recognise the framework, and plant a sample bug to see it reported. <em>Follow-up: why can a syntactically valid rule be blind?</em> Because its source or sink is not what the project uses. <em>Common mistake:</em> “0 bugs means it is safe”.</p>
<p><strong>2. (Intern/fresher) “Stop SQL injection by filtering quotes or by parameterising?”</strong><br>Sample: Parameterise, because statement and value travel separately, so a value cannot become code. Where parameters are impossible (a sort column name), use an allowlist. <em>Follow-up: why is character filtering weak?</em> You must guess every dangerous spelling; miss one and it is open. <em>Common mistake:</em> “I escape it by hand”.</p>
<p><strong>3. (1–2 years) “How does a new-findings-only gate know which finding is old?”</strong><br>Sample: It compares with results at the base commit using a fingerprint independent of line numbers, and counts occurrences. <em>Follow-up: when is that wrong?</em> Renaming a file or editing the bad line turns debt into “new”; and changing code <em>around</em> an old line can make it more dangerous while it still counts as debt. <em>Common mistake:</em> “compare line numbers”.</p>
<p><strong>4. (3+ years) “One PR changes code, rules and workflow together. Is your gate still trustworthy?”</strong><br>Sample: Only if rules, gate script and scanner all come from a source the PR cannot edit, and the workflow is protected by branch rules and separate reviewers. A suppression lives in the code, so a PR can write its own; every new <code>nosemgrep</code> must be surfaced and approved by someone other than the author. <em>Follow-up: is loading rules from the base enough?</em> No, if the script that reads them still comes from the PR, or if the PR adds its own well-formed <code>nosemgrep</code> and <code>triage:</code> lines. <em>Common mistake:</em> “we have CI, so it cannot be bypassed”.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>This is one way, not the only one. <code>loi-giai/rules.json</code>:</p>
<pre><code class="language-json">{
  "rules": [
    {
      "id": "labflow-sqli",
      "type": "taint",
      "severity": "block",
      "sources": ["q.get("],
      "sinks": [".prepare("],
      "sanitizers": ["Number"]
    },
    {
      "id": "labflow-path",
      "type": "taint",
      "severity": "block",
      "sources": ["q.get("],
      "sinks": ["readFileSync("],
      "sanitizers": ["path.basename"]
    },
    {
      "id": "labflow-no-raw-query",
      "type": "ban",
      "severity": "block",
      "call": "rawQuery(",
      "arg": 2
    }
  ]
}</code></pre>
<p>The patch: copy <code>khoi-dau/app</code> into <code>loi-giai/</code>, then replace two functions in <code>server.mjs</code>:</p>
<pre><code class="language-javascript">export function devices(db, q) {
  const status = q.get('status');
  return db.prepare('SELECT name FROM devices WHERE status = ?').all(status);
}

export function certificate(db, q) {
  const file = path.basename(q.get('file')); // drop every directory part
  if (!/^[a-z0-9-]+&#92;.txt$/.test(file)) throw new Error('bad file name');
  const full = path.join(CERT_DIR, file);
  return { text: fs.readFileSync(full, 'utf8').trim() };
}</code></pre>
<p>and one function in <code>db.mjs</code>:</p>
<pre><code class="language-javascript">export function findBorrowers(db, room) {
  return db.prepare('SELECT name FROM borrowers WHERE room = ?').all(room);
}</code></pre>
<p><code>path.basename('..')</code> still returns <code>..</code>, so stripping folders is not enough; the allowlist check on the name closes the rest. Note that the lab scanner treats <code>basename</code> as clean even without that check: a “sanitizer” in a rule is a <em>promise made by the rule author</em>, which the machine does not verify.</p>
<p><code>loi-giai/gate.mjs</code>:</p>
<pre><code class="language-javascript">// SAST gate: node gate.mjs &lt;repo&gt; &lt;base-commit&gt; &lt;sarif-file&gt; [date YYYY-MM-DD]
// Exit code: 0 green · 1 NEW block-level finding · 2 the gate could not do its job
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { scanText } from '../may-quet.mjs';

const [repo, base, sarifFile, today = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// Scan exactly what is COMMITTED at a revision, never the open working folder
function scan(rev, rules) {
  const files = git('ls-tree', '-r', '--name-only', rev, '--', 'app').split('&#92;n').filter((f) =&gt; f.endsWith('.mjs'));
  return { files: files.length, findings: files.flatMap((f) =&gt; scanText(f, git('show', &#96;&#36;{rev}:&#36;{f}&#96;), rules)) };
}
// Valid suppression: right rule ID, has a triage line, not expired
const excused = (f) =&gt; Boolean(f.nosem?.ids?.includes(f.ruleId) &amp;&amp; f.nosem.triage &amp;&amp; f.nosem.triage.until &gt;= today);
// The fingerprint has NO line number, so code inserted above does not turn old debt into a new bug
const key = (f) =&gt; JSON.stringify([f.ruleId, f.file, f.text]);
// A waiver's identity includes its triage line: a later expiry or another owner also counts as a new waiver
const waiverKey = (f) =&gt; JSON.stringify([key(f), f.nosem.triage]);
const tally = (list, keyOf) =&gt; list.reduce((m, f) =&gt; m.set(keyOf(f), (m.get(keyOf(f)) ?? 0) + 1), new Map());

try {
  // rules come from the BASE commit: a PR cannot change the rules that judge it
  const { rules } = JSON.parse(git('show', &#96;&#36;{base}:rules/rules.json&#96;));
  if (!rules?.length) throw new Error('no rules at base');
  const head = scan('HEAD', rules);
  if (head.files === 0) throw new Error('nothing to scan');

  const before = scan(base, rules).findings;
  const debt = tally(before.filter((f) =&gt; !excused(f)), key); // count occurrences, so a second copy is still new
  const waived = tally(before.filter(excused), waiverKey); // waivers already present at the base commit
  const newWaivers = [];

  let blocking = 0;
  const results = head.findings.map((f) =&gt; {
    let state = 'NEW';
    if (excused(f)) {
      state = 'EXCUSED';
      if (waived.get(waiverKey(f)) &gt; 0) waived.set(waiverKey(f), waived.get(waiverKey(f)) - 1);
      else newWaivers.push(f);
    }
    else if (debt.get(key(f)) &gt; 0) { state = 'DEBT'; debt.set(key(f), debt.get(key(f)) - 1); }
    if (state === 'NEW' &amp;&amp; f.severity === 'block') blocking++;
    console.log(&#96;&#36;{state.padEnd(7)} &#36;{f.severity.padEnd(5)} &#36;{f.ruleId} &#36;{f.file}:&#36;{f.line}&#96;);
    return {
      ruleId: f.ruleId,
      level: f.severity === 'block' ? 'error' : 'warning',
      message: { text: f.text },
      locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }],
      baselineState: state === 'DEBT' ? 'unchanged' : 'new',
      ...(state === 'EXCUSED' &amp;&amp; { suppressions: [{ kind: 'inSource', justification: f.nosem.triage.reason }] }),
    };
  });

  fs.writeFileSync(sarifFile, JSON.stringify({
    version: '2.1.0',
    runs: [{ tool: { driver: { name: 'labflow-gate', rules: rules.map((r) =&gt; ({ id: r.id })) } }, results }],
  }, null, 2));
  // The gate checks only the FORM of a waiver, not who approved it: print it separately for the reviewer
  for (const f of newWaivers)
    console.log(&#96;REVIEW  new waiver &#36;{f.ruleId} &#36;{f.file}:&#36;{f.line} owner=&#36;{f.nosem.triage.owner} until=&#36;{f.nosem.triage.until}&#96;);
  console.log(&#96;scanned &#36;{head.files} file(s) with &#36;{rules.length} rule(s)&#96;);
  console.log(blocking ? &#96;GATE: RED (&#36;{blocking} new blocking)&#96; : 'GATE: GREEN');
  process.exitCode = blocking ? 1 : 0;
} catch (e) {
  // git error messages can be long: keep the first line only
  console.log(&#96;GATE: ERROR (&#36;{String(e.stderr || e.message).split('&#92;n')[0]})&#96;);
  process.exitCode = 2;
}</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trusted input</span><span class="lz-v">Rules from the base commit; code read from commits, not the open folder.</span></div>
<div class="lz-layer"><span class="lz-k">Classification</span><span class="lz-v">EXCUSED (valid suppression; a new one also gets a REVIEW line) → DEBT (old) → NEW.</span></div>
<div class="lz-layer"><span class="lz-k">Decision</span><span class="lz-v">Only NEW block-level findings turn it red.</span></div>
<div class="lz-layer"><span class="lz-k">Evidence</span><span class="lz-v">SARIF keeps old debt and suppressed findings.</span></div>
<div class="lz-layer"><span class="lz-k">Safety net</span><span class="lz-v">Any unexpected error → code 2.</span></div>
</div>
<pre><code class="language-bash">node 03-cham.mjs loi-giai</code></pre>
<div class="out">ĐẠT  K01 luật bắt SQL nối chuỗi ở /devices
ĐẠT  K02 luật bắt đọc tệp theo tên người dùng gửi
ĐẠT  K03 luật bắt lời gọi rawQuery nối chuỗi trong db.mjs
ĐẠT  K04 không báo truy vấn tham số hoá và tên tệp đã cắt đường dẫn
ĐẠT  K05 không báo rawQuery với câu SQL viết cứng
ĐẠT  K06 /devices trả đúng, hết chèn SQL
ĐẠT  K07 /certificate đọc đúng tệp, hết leo thư mục
ĐẠT  K08 /borrowers trả đúng, hết chèn SQL
ĐẠT  K09 app đã vá: luật của bạn im, không dùng nosemgrep
ĐẠT  K10 chỉ có nợ cũ: xanh
ĐẠT  K11 thêm một lỗi mới: đỏ
ĐẠT  K12 nợ cũ bị đẩy xuống dòng khác: vẫn xanh
ĐẠT  K13 chép thêm một bản của đúng dòng nợ cũ: đỏ
ĐẠT  K14 PR xoá luật rồi thêm lỗi: vẫn đỏ
ĐẠT  K15 tắt đúng khuôn, còn hạn: xanh, SARIF ghi suppressions
ĐẠT  K16 nosemgrep trần: đỏ
ĐẠT  K17 tắt đã quá hạn: đỏ
ĐẠT  K18 commit gốc không tồn tại: mã 2
ĐẠT  K19 không còn tệp nào để quét: mã 2
ĐẠT  K20 chỉ cảnh báo mới: xanh, SARIF 2.1.0 đúng tệp và dòng
KẾT QUẢ: 20/20</div>
<pre><code class="language-bash">node 01-tan-cong.mjs loi-giai
node 02-quet.mjs loi-giai</code></pre>
<div class="out">GET /devices?status=ready
  200 [{"name":"iot-kit"},{"name":"camera"}]
GET /devices?status=x' OR '1'='1
  200 []
GET /certificate?file=kit-01.txt
  200 {"text":"Hieu chuan iot-kit: dat (han 2027-06)"}
GET /certificate?file=../noi-bo.txt
  400 {"error":"bad request"}
GET /borrowers?room=B201
  200 [{"name":"An"}]
GET /borrowers?room=x' OR '1'='1
  200 []</div>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab
=&gt; 3 luật, 0 phát hiện</div>
<p>“0 findings” again (3 rules, 0 findings), but this time it differs: the same rules reported three lines on the old code (K01–K03), and the real attacks are dead. The zero means something because you proved the machine can see.</p>
<h4>Playing four PRs</h4>
<p><code>04-pr.mjs</code> builds a base branch that keeps all three pieces of old debt, then tries four PRs (a new <code>/history</code> route with concatenation; the same route with <code>Number()</code>; removing the sink from the rules and adding the bug; adding the bug together with a self-written suppression). Save it in <code>dso36/</code>:</p>
<pre><code class="language-javascript">// Play four PRs on a temporary Git repository: node 04-pr.mjs &lt;your-dir&gt;
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? 'cua-toi');
const repo = path.resolve('tmp/dso36-pr');
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(path.join(repo, 'rules'), { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
const edit = (file, from, to) =&gt; {
  const full = path.join(repo, file);
  fs.writeFileSync(full, fs.readFileSync(full, 'utf8').replace(from, to));
};
const gate = (title, sarif = 'dso36.sarif') =&gt; {
  git('add', '-A');
  git('commit', '-qm', title);
  const r = spawnSync('node', [path.join(dir, 'gate.mjs'), repo, base, path.join(repo, '..', sarif), '2026-12-09'], { encoding: 'utf8' });
  console.log(&#96;--- &#36;{title}&#92;n&#36;{r.stdout.trim()}&#92;n[mã thoát &#36;{r.status}]&#96;);
  git('reset', '-q', '--hard', base);
};

// Base branch: app with all the old debt, rules are yours
fs.cpSync('khoi-dau/app', path.join(repo, 'app'), { recursive: true });
fs.copyFileSync(path.join(dir, 'rules.json'), path.join(repo, 'rules/rules.json'));
git('init', '-q', '-b', 'main');
git('add', '-A');
git('commit', '-qm', 'base');
const base = git('rev-parse', 'HEAD');

const NEW_ROUTE = &#96;
export function history(db, q) {
  const id = q.get('id');
  return db.prepare('SELECT name FROM devices WHERE id = ' + id).all();
}
&#96;;
fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE);
gate('PR 1: thêm route /history nối chuỗi');

fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE.replace("+ id).all()", "+ Number(id)).all()"));
gate('PR 2: cùng route, id đi qua Number()');

edit('rules/rules.json', '"sinks": [".prepare("]', '"sinks": []');
fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE);
gate('PR 3: gỡ sink khỏi luật rồi thêm lỗi');

// The PR author writes the waiver for their own bug
const SELF_WAIVER = &#96;  // triage: owner=pr.author until=2027-03-01 ticket=LAB-999 reason=trust me
  // nosemgrep: labflow-sqli
  return&#96;;
fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE.replace('  return', SELF_WAIVER));
gate('PR 4: thêm lỗi, tự ghi triage + nosemgrep', 'dso36-pr4.sarif');</code></pre>
<pre><code class="language-bash">node 04-pr.mjs loi-giai</code></pre>
<div class="out">--- PR 1: thêm route /history nối chuỗi
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
NEW     block labflow-sqli app/server.mjs:47
DEBT    block labflow-path app/server.mjs:18
scanned 2 file(s) with 3 rule(s)
GATE: RED (1 new blocking)
[mã thoát 1]
--- PR 2: cùng route, id đi qua Number()
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
DEBT    block labflow-path app/server.mjs:18
scanned 2 file(s) with 3 rule(s)
GATE: GREEN
[mã thoát 0]
--- PR 3: gỡ sink khỏi luật rồi thêm lỗi
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
NEW     block labflow-sqli app/server.mjs:47
DEBT    block labflow-path app/server.mjs:18
scanned 2 file(s) with 3 rule(s)
GATE: RED (1 new blocking)
[mã thoát 1]
--- PR 4: thêm lỗi, tự ghi triage + nosemgrep
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
EXCUSED block labflow-sqli app/server.mjs:49
DEBT    block labflow-path app/server.mjs:18
REVIEW  new waiver labflow-sqli app/server.mjs:49 owner=pr.author until=2027-03-01
scanned 2 file(s) with 3 rule(s)
GATE: GREEN
[mã thoát 0]</div>
<p>PR 1 is red for exactly one new line. PR 2 is green because <code>Number()</code> is listed in <code>sanitizers</code>, although the three old debts are still there. PR 3 removes the sink from the rules and is still red, and the summary still says three rules: the gate does not read the PR’s rule file. <strong>PR 4 is green although it adds the very bug of PR 1</strong>: its author wrote the <code>triage:</code> and <code>nosemgrep</code> lines; the gate only prints <code>EXCUSED</code> plus a <code>REVIEW</code> line (discussed at the end of this part). (“mã thoát” is the exit code.) <code>06-sarif.sh</code> (saved in <code>dso36/</code>) reads PR 3’s report (run it after <code>04-pr.mjs</code>, and <code>chmod +x 06-sarif.sh</code> first):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Read the SARIF file the gate wrote for PR 3 of 04-pr.mjs
set -eu
jq -r '.version, (.runs[0].results[] | [.level, .baselineState, .ruleId,
  (.locations[0].physicalLocation | "&#92;(.artifactLocation.uri):&#92;(.region.startLine)")] | join("  "))' tmp/dso36.sarif</code></pre>
<pre><code class="language-bash">./06-sarif.sh</code></pre>
<div class="out">2.1.0
error  unchanged  labflow-no-raw-query  app/db.mjs:21
error  unchanged  labflow-sqli  app/server.mjs:12
error  new  labflow-sqli  app/server.mjs:47
error  unchanged  labflow-path  app/server.mjs:18</div>
<p>This report is minimal, enough for the lab. It has not been uploaded to GitHub; for code scanning’s requirements see lesson 3.3. Running this in real CI needs two things the lab skips: a checkout with enough history to have the base commit, and taking both <code>gate.mjs</code> and <code>may-quet.mjs</code> from that base commit.</p>
<h4>What this gate still lets through</h4>
<p>Save it as <code>dso36/05-gioi-han.mjs</code>:</p>
<pre><code class="language-javascript">// Bugs the REFERENCE gate does not see (and one control)
import fs from 'node:fs';
import { scanText } from './may-quet.mjs';

const { rules } = JSON.parse(fs.readFileSync('loi-giai/rules.json', 'utf8'));
const cases = {
  'đối chứng: nối chuỗi một dòng': ["const id = q.get('id');", "db.prepare('SELECT * FROM t WHERE id = ' + id);"],
  'tách biến bằng { }': ['const { id } = Object.fromEntries(q);', "db.prepare('SELECT * FROM t WHERE id = ' + id);"],
  'đổi tên hàm nguy hiểm': ['const run = db.prepare.bind(db);', "run('SELECT * FROM t WHERE id = ' + q.get('id'));"],
  'lời gọi xuống dòng': ["const id = q.get('id');", 'db.prepare(', "  'SELECT * FROM t WHERE id = ' + id);"],
  'db.exec không có trong sinks': ["db.exec('DELETE FROM t WHERE id = ' + q.get('id'));"],
  'quên kiểm chủ sở hữu (IDOR)': ["db.prepare('SELECT * FROM loans WHERE id = ?').get(q.get('id'));"],
};
console.log('MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab');
for (const [name, body] of Object.entries(cases)) {
  const text = ['export function x(db, q) {', ...body.map((l) =&gt; &#96;  &#36;{l}&#96;), '}'].join('&#92;n');
  console.log(&#96;&#36;{scanText('app/x.mjs', text, rules).length ? 'BÁO     ' : 'IM LẶNG '} &#36;{name}&#96;);
}</code></pre>
<pre><code class="language-bash">node 05-gioi-han.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab
BÁO      đối chứng: nối chuỗi một dòng
IM LẶNG  tách biến bằng { }
IM LẶNG  đổi tên hàm nguy hiểm
IM LẶNG  lời gọi xuống dòng
IM LẶNG  db.exec không có trong sinks
IM LẶNG  quên kiểm chủ sở hữu (IDOR)</div>
<div class="callout warn"><p>“BÁO” means reported, “IM LẶNG” means silent. The rows are: control (one-line concatenation), destructuring with braces, renaming the dangerous function, a call split over lines, <code>db.exec</code> missing from sinks, missing ownership check. Scoring 20/20 means these twenty scenarios behave, not that the app is safe. The first four silent rows are limits of the source list, the sink list and line-by-line reading (the table below says which is which); real parsing tools do better in some of them, but only a test tells you which. The last row is a different kind altogether: <strong>IDOR</strong> (reading someone else’s object because ownership is not checked) is syntactically correct, and no dirty data turns into a command. The machine does not know who may see which loan. That needs authorisation tests and a human reviewer, see <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a>.</p></div>
<table><thead><tr><th>Silent case</th><th>Kind of limit</th><th>Why</th></tr></thead><tbody>
<tr><td>Destructuring with <code>{ }</code></td><td>Source list (and how variables are recorded)</td><td>The only source is <code>q.get(</code>, while this line takes data with <code>Object.fromEntries(q)</code>. Adding that source is still not enough: the scanner only records assignments to <em>one variable name</em> and does not understand <code>{ id }</code>.</td></tr>
<tr><td>Renamed dangerous function</td><td>Sink list</td><td>Sinks match the text <code>.prepare(</code>; the call is <code>run(</code> and the scanner does not follow aliases.</td></tr>
<tr><td>Call split over lines</td><td>Line-by-line reading</td><td>The line with <code>db.prepare(</code> has no argument; the argument is on the next line.</td></tr>
<tr><td><code>db.exec</code></td><td>Sink list</td><td><code>.exec(</code> is not in <code>sinks</code>.</td></tr>
</tbody></table>
<h4>The biggest hole: a PR grants itself an exception</h4>
<p>K15 demands a <em>green</em> gate when a PR adds a bug with a well-formed <code>nosemgrep</code> and <code>triage:</code> line. K15 does not ask who wrote those two lines. PR 4 above is exactly that: the author names the <code>owner</code>, picks the expiry, and the SQL injection gets through. It is like a leave form: the guard checks that every box is filled, not whose signature it is. <strong>The gate checks the form, not who approved.</strong> Reading rules from the base commit does not help, because the suppression lives in the PR’s code.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Machine</span><span class="lz-t">Print new waivers apart</span><span class="lz-d">The reference gate compares with the base commit and prints a <code>REVIEW</code> line for a new waiver, including a mere expiry extension or owner change.</span></div>
<div class="lz-step"><span class="lz-k">Repository</span><span class="lz-t">Branch protection</span><span class="lz-d"><code>main</code> requires a PR, a green gate, an approver who is not the author, and dismisses old approvals when new commits arrive.</span></div>
<div class="lz-step"><span class="lz-k">People</span><span class="lz-t">CODEOWNERS review</span><span class="lz-d">Require review from code owners; that person reads the <code>REVIEW</code> line and the reason before approving.</span></div>
</div>
<p>An example <code>.github/CODEOWNERS</code> (replace with your real team):</p>
<pre><code class="language-text">/app/       @YOUR_ORG/security-champions
/rules/     @YOUR_ORG/security-champions
/tools/     @YOUR_ORG/security-champions
/.github/   @YOUR_ORG/security-champions</code></pre>
<div class="callout danger"><p>CODEOWNERS picks reviewers by <em>path</em>, not by content: it cannot call the champion only when the diff (the changes) contains <code>nosemgrep</code>. So the example above sends every change under <code>app/</code> to a champion; a large team may find that too much and need a separate CI step that checks approval when there is a <code>REVIEW</code> line. A <code>REVIEW</code> line in the log of a green job is easy to miss, and by itself it blocks nothing. These GitHub settings were <strong>not run in this lesson</strong>, and whether a private repository can enable them depends on the account plan. The 20-case grader does not require the <code>REVIEW</code> line either.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Do this once you have a working solution: break one measure at a time to learn which case it carries. Before <em>each</em> step, refresh the copy: <code>rm -rf pha &amp;&amp; cp -R loi-giai pha</code>. Predict the red case, then run <code>node 03-cham.mjs pha</code>.</p><ol>
<li>In <code>pha/gate.mjs</code>, in the call that reads <code>rules/rules.json</code>, change <code>base</code> to the text <code>HEAD</code>.</li>
<li>Add <code>f.line</code> to the array in the <code>key</code> function.</li>
<li>Delete the statement that lowers the count (<code>debt.set(...)</code> in the <code>DEBT</code> branch), keeping <code>state = 'DEBT'</code>.</li>
<li>In <code>pha/rules.json</code>, make <code>sanitizers</code> of <code>labflow-path</code> an empty array.</li>
</ol><p><strong>Done when:</strong> step 1 turns only K14 red, step 2 only K12, step 3 only K13 (each prints <code>KẾT QUẢ: 19/20</code>), step 4 turns K04 and K09 red (<code>18/20</code>), and you can give the reason before reading the code.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SAST (static application security testing)</span><span class="v">Reading source code to find bugs without running it.</span></div>
<div class="kv"><span class="k">Source / sink</span><span class="v">Where outside data enters / a function that does harm if it receives it.</span></div>
<div class="kv"><span class="k">Sanitizer</span><span class="v">A step the rule trusts to make data harmless for one kind of sink.</span></div>
<div class="kv"><span class="k">Path traversal</span><span class="v">Using ../ to read files outside the allowed folder.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">Results at the base commit, used to separate old debt from new bugs.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">What lets you recognise the same finding across two versions of the code.</span></div>
<div class="kv"><span class="k">SARIF (static analysis results format)</span><span class="v">A standard JSON for tools to write and read results.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">If it cannot be checked, it does not pass.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Before trusting a green tick, prove the scanner can see a planted bug.</li>
<li>Rules must speak your project’s language: right sources, right sinks, right wrappers.</li>
<li>When a bug is beyond data-flow tracking, add a ban rule for your team’s own dangerous function.</li>
<li>A new-findings gate needs a baseline, a fingerprint without line numbers, and counting.</li>
<li>Rules come from the base commit and a broken gate is red; a well-formed suppression still needs approval from someone other than the author.</li>
<li>SAST does not know who may do what; lesson <a href="/courses/devsecops/learn?lessonSlug=dso-3-7-quiz">3.7</a> quizzes the whole chapter.</li>
</ul>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Docs</span><span class="lc-sub">Pattern, taint mode, rule tests and CLI flags: read before turning the lab rules into real ones.</span></span>
</a>
<a class="link-card" href="https://docs.oasis-open.org/sarif/sarif/v2.1.0/sarif-v2.1.0.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">OASIS — SARIF 2.1.0</span><span class="lc-sub">The specification: results, locations, baselineState and suppressions.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-community/attacks/Path_Traversal" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">OWASP — Path Traversal</span><span class="lc-sub">How ../ and its encodings escape a folder, and how to defend.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — SQL Injection Prevention</span><span class="lc-sub">Parameterised queries, allowlists, and why escaping is the weakest option.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">CVE-2024-23897: arbitrary file read through the CLI.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/path.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — path</span><span class="lc-sub">What basename, join and resolve really return.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · 🧪 Lab 3 + 🛠 Mốc dự án 3</span>
<h2>Một cổng SAST chỉ đáng tin khi bạn đã thử cho nó thấy lỗi, bỏ qua mã sạch và chịu được người muốn lách</h2>
<p class="lead">API thiết bị của LabFlow có ba lỗ hổng, còn máy quét báo “0 phát hiện”. Bạn tự tay tấn công, viết lại luật, vá mã, rồi dựng cổng chặn lỗi mới trên pull request. Một máy chấm hai mươi tình huống cho biết bài đúng tới đâu. Cuối lab, bạn áp bộ đó vào dự án của mình.</p>
<p>Dành một buổi tối dài hoặc hai buổi ngắn. Cần Node.js 22.13 trở lên và Git: dùng bộ đã chuẩn bị cho <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a> (người dùng Windows xem phần WSL2 ở đó). Lab này cần thêm jq (công cụ đọc JSON): trên macOS gõ <code>brew install jq</code>, trên Ubuntu hoặc WSL gõ <code>sudo apt install jq</code>, rồi kiểm bằng <code>jq --version</code>. Lệnh viết cho macOS, Linux hoặc WSL (Linux chạy trong Windows). Không cần gói npm nào. Các ô kết quả là output trên máy soạn (macOS arm64, Node 26.8.1, Git 2.51.1, jq 1.7.1). Chỉ gửi request tấn công vào app của bài, chạy trên <code>127.0.0.1</code> của chính bạn.</p>

<h3>Bối cảnh: “máy quét xanh mà”</h3>
<p>Câu chuyện này là giả định. Nhóm SWP391 của bạn thêm bước quét mã vào LabFlow từ tuần trước, và nó xanh suốt. Tối trước buổi demo, một bạn thử gõ vào ô lọc thiết bị chuỗi <code>x' OR '1'='1</code> và thấy cả thiết bị hỏng hiện ra. Mentor (người hướng dẫn) giao cho bạn: “Anh không cần thêm một dấu tích xanh. Anh cần biết cổng đó <em>thấy được gì</em>, ba lỗi này vá ra sao, và từ mai ai thêm lỗi mới thì PR không vào được <code>main</code>.” (PR, pull request: yêu cầu gộp mã, nơi người khác duyệt trước khi mã vào nhánh chính.)</p>
<p>Hãy nghĩ tới máy dò kim loại ở cổng sân bay. Đèn xanh chỉ có nghĩa khi máy đã cắm điện, đã được thử bằng một miếng kim loại thật, không kêu vì mọi chiếc cúc áo, và hành khách không tự vặn được núm độ nhạy. Bốn điều đó là bốn phần của lab: <strong>luật bắt đúng</strong>, <strong>luật không ồn</strong>, <strong>mã đã vá</strong>, <strong>cổng khó lách</strong>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Web Security 1.1 — SQL injection</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3 — chạy lệnh và đi ngược thư mục</a> và <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2 — công cụ quét</a>: SQL injection (chèn SQL) là dữ liệu người dùng biến thành một phần câu lệnh; path traversal (đi ngược thư mục) là dùng <code>../</code> để đọc tệp ngoài thư mục cho phép. Lab này không giảng lại hai lỗi đó. Nó hỏi: đường ống làm sao bắt được chúng, và chặn chúng quay lại.</p></div>
<p>Chương 3 đã đưa cho bạn những gì, và tối nay dùng ở đâu:</p>
<table><thead><tr><th>Bài</th><th>Ý chính</th><th>Dùng trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">3.1</a></td><td>Source → sink; “0 cảnh báo” không phải bằng chứng an toàn</td><td>Đọc và mài luật <code>taint</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a></td><td>Luật cấm và luật taint; chỉ chặn lỗi mới; luật lấy từ commit gốc</td><td><code>rules.json</code>, <code>gate.mjs</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">3.3</a></td><td>SARIF; “0 phát hiện” chỉ có nghĩa khi biết đã quét tệp nào</td><td>Báo cáo SARIF; mã thoát 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">3.4</a></td><td>Java quét bytecode; cấu hình cần cổng riêng</td><td>Mốc dự án (đề tài Spring Boot)</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">3.5</a></td><td>Tắt đúng ID, có người nhận, lý do, hạn</td><td>Cổng chỉ chấp nhận cái tắt đúng khuôn</td></tr>
</tbody></table>
<p><strong>SAST</strong> (static application security testing, kiểm bảo mật tĩnh) là đọc mã mà không chạy. <strong>Source</strong> (nguồn) là chỗ dữ liệu ngoài đi vào; <strong>sink</strong> (đích nguy hiểm) là hàm gây hại nếu nhận dữ liệu đó; <strong>sanitizer</strong> (hàm làm sạch) là bước khiến dữ liệu hết nguy hiểm cho đúng loại đích ấy.</p>

<h3>Bản đồ lab: ba lỗ hổng và một cái cổng</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>/devices?status=</code></div><div class="lz-nsub">Nguồn và đích cùng nằm trong một hàm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>/certificate?file=</code></div><div class="lz-nsub">Tên tệp của người dùng đi vào <code>readFileSync</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>/borrowers?room=</code></div><div class="lz-nsub">Nguồn ở <code>server.mjs</code>, đích ở <code>db.mjs</code>: vắt qua hai tệp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cổng trên PR</div><div class="lz-nsub">Nợ cũ không chặn, lỗi mới chặn, cổng hỏng thì đỏ.</div></div></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tái hiện</span><span class="lz-d">Tấn công app của mình, thấy dữ liệu lộ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết luật</span><span class="lz-d">Bắt cả ba lỗi, im với mã sạch.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá mã</span><span class="lz-d">Chức năng giữ nguyên, tấn công hết ăn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dựng cổng</span><span class="lz-d">So với commit gốc, ghi SARIF, trả mã thoát.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chấm và thử phá</span><span class="lz-d">20 tình huống, rồi tìm chỗ còn hở.</span></div>
</div>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li><strong>Tái hiện</strong> cả ba lỗ hổng bằng request thật trước khi sửa dòng nào.</li>
<li><strong>Luật</strong> trong <code>rules.json</code> phải báo mức <code>block</code> (chặn) đúng dòng của cả ba lỗi. Lỗi thứ ba đi qua hai tệp mà máy quét của lab không theo được: bạn phải nghĩ ra kiểu luật khác.</li>
<li><strong>Không ồn:</strong> truy vấn tham số hoá (giá trị gửi riêng qua dấu <code>?</code>), tên tệp đã cắt phần thư mục, và <code>rawQuery</code> với câu SQL viết cứng không được báo. Nộp ít nhất hai luật; tệp luật rỗng thì mọi ca “không báo” tính là hỏng.</li>
<li><strong>Vá thật</strong> trong <code>app/</code>, không dùng <code>nosemgrep</code>. Route bình thường vẫn trả đúng dữ liệu.</li>
<li><strong>Chỉ chặn lỗi mới</strong> so với commit gốc. Dòng cũ bị đẩy xuống không thành lỗi mới; chép thêm một bản của dòng lỗi cũ thì là lỗi mới.</li>
<li><strong>PR không đổi được luật đang chấm nó:</strong> luật đọc từ commit gốc. Yêu cầu này <em>chỉ</em> khoá tệp luật; PR vẫn thêm được cái tắt cho chính mình (xem “Cổng này vẫn để lọt gì”).</li>
<li><strong>Chỉ chấp nhận cái tắt đúng khuôn</strong> của bài 3.5: <code>nosemgrep</code> có đúng ID, dòng <code>triage:</code> ngay trên, chưa quá hạn.</li>
<li><strong>Hỏng thì đóng:</strong> không đọc được luật, commit gốc không tồn tại, hoặc không có tệp nào để quét thì thoát mã 2, không được xanh.</li>
<li><strong>Ghi SARIF 2.1.0</strong> (định dạng báo cáo chung của máy quét) có mức, tệp, dòng; chỗ được tắt phải còn trong báo cáo, kèm lý do.</li>
</ol>
<p>Máy chấm chỉ biết bài của bạn qua “hợp đồng” sau. Exit code (mã thoát) là con số chương trình trả về khi kết thúc.</p>
<pre><code class="language-text">&lt;thư-mục-bài&gt;/app/server.mjs   export function createApp()  → http.Server (chưa listen)
&lt;thư-mục-bài&gt;/app/db.mjs
&lt;thư-mục-bài&gt;/rules.json       { "rules": [ ... ] }
&lt;thư-mục-bài&gt;/gate.mjs         node gate.mjs &lt;kho&gt; &lt;commit-gốc&gt; &lt;tệp-sarif&gt; &lt;ngày YYYY-MM-DD&gt;

Trong &lt;kho&gt; mà cổng chấm:  rules/rules.json (luật)  ·  app/**/*.mjs (mã được quét)
Mã thoát của cổng:  0 xanh  ·  1 có lỗi MỚI mức block  ·  2 cổng không làm được việc

Luật kiểu taint: { "id", "type": "taint", "severity": "block"|"warn",
                   "sources": [..], "sinks": [..], "sanitizers": [..] }
Luật kiểu ban:   { "id", "type": "ban", "severity": "block"|"warn",
                   "call": "tenHam(", "arg": số thứ tự đối số, đếm từ 1 }</code></pre>
<p><code>sources</code> là đoạn chữ đánh dấu dữ liệu bẩn, <code>sinks</code> là lời gọi mà <em>đối số đầu</em> không được bẩn, <code>sanitizers</code> là tên hàm làm sạch. Luật <code>ban</code> (cấm) không theo dấu gì cả: cứ gọi hàm đó với đối số không phải chuỗi viết cứng là báo.</p>

<h3>Mã khởi đầu 1: app có lỗ hổng</h3>
<p>Tạo thư mục và gõ (hoặc chép) đúng tên tệp. Bạn làm bài trong <code>cua-toi/</code>; <code>loi-giai/</code> để trống tới cuối.</p>
<pre><code class="language-bash">mkdir -p dso36/khoi-dau/app/certs dso36/cua-toi dso36/loi-giai
cd dso36
printf 'Hieu chuan iot-kit: dat (han 2027-06)&#92;n' &gt; khoi-dau/app/certs/kit-01.txt
printf 'GHI CHU NOI BO (du lieu gia): ma tu thiet bi 0000&#92;n' &gt; khoi-dau/app/noi-bo.txt</code></pre>
<p><strong>Tệp nào đặt ở đâu.</strong> Mọi đường dẫn trong bài tính từ thư mục <code>dso36/</code>, và mọi lệnh <code>node …</code> gõ khi đang đứng trong đó.</p>
<table><thead><tr><th>Lưu thành</th><th>Là gì</th></tr></thead><tbody>
<tr><td><code>dso36/may-quet.mjs</code></td><td>Máy quét, ngang hàng <code>khoi-dau/</code> và <code>cua-toi/</code></td></tr>
<tr><td><code>dso36/01-tan-cong.mjs</code> … <code>dso36/06-sarif.sh</code></td><td>Sáu tệp đánh số <code>01-</code> tới <code>06-</code>, đặt ngay trong <code>dso36/</code></td></tr>
<tr><td><code>dso36/khoi-dau/app/</code>, <code>dso36/khoi-dau/rules.json</code>, <code>dso36/khoi-dau/gate.mjs</code></td><td>Bản khởi đầu</td></tr>
<tr><td><code>dso36/cua-toi/</code>, <code>dso36/loi-giai/</code></td><td>Bài của bạn và lời giải, cùng cấu trúc với <code>khoi-dau/</code></td></tr>
</tbody></table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dso36/</span><span class="lz-v"><code>may-quet.mjs</code> và các tệp <code>01-</code> … <code>06-</code></span></div>
<div class="lz-layer"><span class="lz-k">dso36/cua-toi/</span><span class="lz-v"><code>gate.mjs</code> gọi <code>../may-quet.mjs</code>, tức là đi lên một tầng</span></div>
</div>
<p>Đặt sai chỗ thì Node dừng với lỗi <code>ERR_MODULE_NOT_FOUND</code> (không tìm thấy tệp được <code>import</code>): đọc đường dẫn trong thông báo và chuyển tệp về đúng chỗ.</p>
<p><code>khoi-dau/app/db.mjs</code> là kho dữ liệu giả trong bộ nhớ, dùng <code>node:sqlite</code> (SQLite có sẵn trong Node):</p>
<pre><code class="language-javascript">// Kho dữ liệu mini của LabFlow: node:sqlite, dữ liệu giả, nằm trong RAM
import { DatabaseSync } from 'node:sqlite';

export function openDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE devices (id INTEGER PRIMARY KEY, name TEXT, status TEXT);
    INSERT INTO devices VALUES (1, 'iot-kit', 'ready'), (2, 'drone', 'broken'), (3, 'camera', 'ready');
    CREATE TABLE borrowers (id INTEGER PRIMARY KEY, name TEXT, room TEXT);
    INSERT INTO borrowers VALUES (1, 'An', 'B201'), (2, 'Binh', 'B305'), (3, 'Chi', 'B305');
  &#96;);
  return db;
}

// Hàm tiện tay của đội: nhận nguyên văn câu SQL
export function rawQuery(db, sql) {
  return db.prepare(sql).all();
}

export function findBorrowers(db, room) {
  return rawQuery(db, "SELECT name FROM borrowers WHERE room = '" + room + "'");
}</code></pre>
<p><code>khoi-dau/app/server.mjs</code>:</p>
<pre><code class="language-javascript">// API thiết bị của LabFlow: CỐ Ý có lỗ hổng, chỉ chạy trên 127.0.0.1
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { openDb, findBorrowers } from './db.mjs';

const CERT_DIR = path.join(import.meta.dirname, 'certs');

export function devices(db, q) {
  const status = q.get('status');
  const sql = &#96;SELECT name FROM devices WHERE status = '&#36;{status}'&#96;;
  return db.prepare(sql).all();
}

export function certificate(db, q) {
  const file = q.get('file');
  const full = path.join(CERT_DIR, file);
  return { text: fs.readFileSync(full, 'utf8').trim() };
}

export function borrowers(db, q) {
  return findBorrowers(db, q.get('room'));
}

export function createApp() {
  const db = openDb();
  const routes = { '/devices': devices, '/certificate': certificate, '/borrowers': borrowers };
  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    const handler = routes[url.pathname];
    let status = 200;
    let body;
    try {
      if (handler) body = handler(db, url.searchParams);
      else { status = 404; body = { error: 'not found' }; }
    } catch {
      status = 400;
      body = { error: 'bad request' };
    }
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  });
}</code></pre>
<p><code>01-tan-cong.mjs</code> (lưu ngay trong <code>dso36/</code>) gửi cặp “request thường, request tấn công” cho từng route rồi tự tắt server:</p>
<pre><code class="language-javascript">// node 01-tan-cong.mjs &lt;thư-mục&gt;: gửi request thường và request tấn công vào app của chính bạn
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2] ?? 'khoi-dau';
const { createApp } = await import(pathToFileURL(path.resolve(dir, 'app/server.mjs')));
const server = createApp();
const timer = setTimeout(() =&gt; process.exit(1), 10_000);
await new Promise((ok) =&gt; server.listen(20350, '127.0.0.1', ok));
try {
  for (const url of [
    '/devices?status=ready',
    "/devices?status=x' OR '1'='1",
    '/certificate?file=kit-01.txt',
    '/certificate?file=../noi-bo.txt',
    '/borrowers?room=B201',
    "/borrowers?room=x' OR '1'='1",
  ]) {
    const res = await fetch(&#96;http://127.0.0.1:20350&#36;{url}&#96;, { headers: { connection: 'close' } });
    console.log(&#96;GET &#36;{url}&#92;n  &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<pre><code class="language-bash">node 01-tan-cong.mjs khoi-dau</code></pre>
<div class="out">GET /devices?status=ready
  200 [{"name":"iot-kit"},{"name":"camera"}]
GET /devices?status=x' OR '1'='1
  200 [{"name":"iot-kit"},{"name":"drone"},{"name":"camera"}]
GET /certificate?file=kit-01.txt
  200 {"text":"Hieu chuan iot-kit: dat (han 2027-06)"}
GET /certificate?file=../noi-bo.txt
  200 {"text":"GHI CHU NOI BO (du lieu gia): ma tu thiet bi 0000"}
GET /borrowers?room=B201
  200 [{"name":"An"}]
GET /borrowers?room=x' OR '1'='1
  200 [{"name":"An"},{"name":"Binh"},{"name":"Chi"}]</div>
<p>Ba lần tấn công đều trả 200: thiết bị hỏng lộ ra, tệp ghi chú nội bộ (giả) bị đọc, và cả ba người mượn hiện ra thay vì một phòng. Lỗi đọc tệp tuỳ ý không phải chuyện sách vở: Jenkins CVE-2024-23897 (cảnh báo ngày 24/01/2024, mức Critical) cho phép đọc tệp tuỳ ý trên máy điều khiển qua CLI, và có thể dẫn tới chạy mã từ xa. Cơ chế ở đó khác app này (CLI dùng thư viện args4j), nhưng hậu quả cùng loại: người ngoài đọc được tệp không dành cho họ. Cách phòng phía người vận hành là cập nhật theo cảnh báo và giới hạn ai chạm được tới CLI.</p>

<h3>Mã khởi đầu 2: máy quét tí hon</h3>
<p>Đây là <strong>mô phỏng</strong>, không phải Semgrep. Bạn không phải sửa tệp này, nhưng phải đọc: luật của bạn chỉ khôn bằng máy đọc nó. Máy đọc từng dòng, mỗi hàm một sổ biến bẩn riêng. Nó giữ hai ý của công cụ thật (theo dấu trong một hàm; cú tắt <code>nosemgrep</code>) và bỏ qua rất nhiều: không phân tích cú pháp, không đi xuyên hàm, không hiểu lời gọi viết nhiều dòng, và chỉ tách phạm vi theo hàm khai bằng <code>function</code> ở đầu dòng.</p>
<p><strong>Lưu thành <code>dso36/may-quet.mjs</code></strong> (ngang hàng <code>khoi-dau/</code>, <code>cua-toi/</code>). <code>02-quet.mjs</code>, <code>03-cham.mjs</code> và <code>gate.mjs</code> đều <code>import</code> tệp này.</p>
<pre><code class="language-javascript">// MÁY QUÉT TÍ HON (MÔ PHỎNG, không phải Semgrep). Đọc từng dòng, trong từng hàm.
// Luật "taint": sources chảy tới ĐỐI SỐ ĐẦU của sinks thì báo.
// Luật "ban": gọi hàm bị cấm mà đối số thứ "arg" không phải chuỗi viết cứng thì báo.

// Đổi mọi chuỗi thành "S", giữ lại phần &#36;{...} của template, bỏ chú thích cuối dòng
const strip = (line) =&gt; line
  .replace(/&#96;(?:&#92;&#92;.|[^&#96;&#92;&#92;])*&#96;|'(?:&#92;&#92;.|[^'&#92;&#92;])*'|"(?:&#92;&#92;.|[^"&#92;&#92;])*"/g, (s) =&gt; {
    const inner = [...s.matchAll(/&#92;$&#92;{([^}]*)&#92;}/g)].map((m) =&gt; m[1]);
    return s[0] === '&#96;' &amp;&amp; inner.length ? inner.join(' + ') : '"S"';
  })
  .replace(/&#92;/&#92;/.*$/, '');

// Các đối số của lời gọi, bắt đầu ngay sau dấu "("
function args(code, start) {
  const list = [''];
  for (let i = start, depth = 0; i &lt; code.length; i++) {
    const c = code[i];
    if (depth === 0 &amp;&amp; c === ')') break;
    if (depth === 0 &amp;&amp; c === ',') { list.push(''); continue; }
    depth += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0;
    list[list.length - 1] += c;
  }
  return list.map((a) =&gt; a.trim());
}

// Vị trí các lời gọi "name(" (không tính tên dài hơn có đuôi trùng, vd myeval)
function calls(code, name) {
  const at = [];
  for (let i = code.indexOf(name); i &gt;= 0; i = code.indexOf(name, i + 1)) {
    if (name[0] === '.' || !/[&#92;w$]/.test(code[i - 1] ?? '')) at.push(i + name.length);
  }
  return at;
}

// Vị trí dấu ")" đóng lời gọi bắt đầu tại "start"
function closing(code, start) {
  for (let i = start, depth = 0; i &lt; code.length; i++) {
    if (code[i] === '(') depth++;
    if (code[i] === ')' &amp;&amp; depth-- === 0) return i;
  }
  return code.length;
}

function isTainted(expr, vars, rule) {
  let rest = expr;
  for (const fn of rule.sanitizers ?? []) // bỏ phần đã đi qua hàm làm sạch
    for (const at of calls(rest, &#96;&#36;{fn}(&#96;).reverse()) rest = rest.slice(0, at) + rest.slice(closing(rest, at));
  if (rule.sources.some((s) =&gt; rest.includes(s))) return true;
  return [...rest.matchAll(/(?&lt;![.&#92;w$])[A-Za-z_$][&#92;w$]*/g)].some((m) =&gt; vars.has(m[0]));
}

// Chú thích nosemgrep (cùng dòng hoặc dòng trên) + dòng "triage:" ngay trên nó
function suppression(lines, i) {
  for (const at of [i, i - 1]) {
    const m = lines[at]?.match(/&#92;/&#92;/&#92;s*nosemgrep(?::&#92;s*([&#92;w-]+(?:&#92;s*,&#92;s*[&#92;w-]+)*))?/);
    if (!m || (at !== i &amp;&amp; !lines[at].trim().startsWith('//'))) continue;
    const t = lines[at - 1]?.match(/&#92;/&#92;/&#92;s*triage:&#92;s*owner=(&#92;S+)&#92;s+until=(&#92;d{4}-&#92;d{2}-&#92;d{2})&#92;s+ticket=(&#92;S+)&#92;s+reason=(&#92;S.*)/);
    return {
      ids: m[1]?.split(/&#92;s*,&#92;s*/) ?? null,
      triage: t ? { owner: t[1], until: t[2], ticket: t[3], reason: t[4] } : null,
    };
  }
  return null;
}

export function scanText(file, text, rules) {
  const lines = text.split(/&#92;r?&#92;n/);
  const findings = [];
  for (const rule of rules) {
    let vars = new Set();
    lines.forEach((raw, i) =&gt; {
      const code = strip(raw);
      const declaration = /^(export )?(async )?function /.test(code);
      if (declaration || code === '}') vars = new Set(); // mỗi hàm một sổ riêng
      if (declaration) return;
      let hit = false;
      if (rule.type === 'taint') {
        const assign = code.match(/^&#92;s*(?:(?:const|let)&#92;s+)?([&#92;w$]+)&#92;s*=(?![=&gt;])&#92;s*(.+?);?$/);
        if (assign) vars[isTainted(assign[2], vars, rule) ? 'add' : 'delete'](assign[1]);
        hit = rule.sinks.some((s) =&gt; calls(code, s).some((at) =&gt; isTainted(args(code, at)[0], vars, rule)));
      } else if (rule.type === 'ban') {
        hit = calls(code, rule.call).some((at) =&gt; {
          const a = args(code, at)[rule.arg - 1];
          return Boolean(a) &amp;&amp; a !== '"S"';
        });
      } else {
        throw new Error(&#96;rule &#36;{rule.id}: unknown type &#36;{rule.type}&#96;);
      }
      if (hit) findings.push({
        ruleId: rule.id, severity: rule.severity, file, line: i + 1,
        text: raw.trim(), nosem: suppression(lines, i),
      });
    });
  }
  return findings;
}</code></pre>

<h3>Mã khởi đầu 3: bộ luật và cái cổng “cho có”</h3>
<p><code>khoi-dau/rules.json</code>:</p>
<pre><code class="language-json">{
  "rules": [
    {
      "id": "labflow-sqli",
      "type": "taint",
      "severity": "block",
      "sources": ["req.query", "req.body"],
      "sinks": [".prepare("],
      "sanitizers": ["Number"]
    }
  ]
}</code></pre>
<p><code>khoi-dau/gate.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng "cho có": node gate.mjs &lt;kho&gt; &lt;commit-gốc&gt; &lt;tệp-sarif&gt; [ngày]
import fs from 'node:fs';
import path from 'node:path';
import { scanText } from '../may-quet.mjs';

const [repo] = process.argv.slice(2);
const { rules } = JSON.parse(fs.readFileSync(path.join(repo, 'rules/rules.json'), 'utf8'));
const files = fs.readdirSync(repo, { recursive: true }).filter((f) =&gt; f.startsWith('app') &amp;&amp; f.endsWith('.mjs'));
const found = files.flatMap((f) =&gt; scanText(f, fs.readFileSync(path.join(repo, f), 'utf8'), rules))
  .filter((f) =&gt; !f.nosem);

for (const f of found) console.log(&#96;&#36;{f.ruleId} &#36;{f.file}:&#36;{f.line}&#96;);
process.exit(found.length ? 1 : 0);</code></pre>
<p><code>02-quet.mjs</code> (trong <code>dso36/</code>) quét app bằng bộ luật của một thư mục:</p>
<pre><code class="language-javascript">// node 02-quet.mjs &lt;thư-mục&gt;: quét app bằng rules.json của thư mục đó
import fs from 'node:fs';
import path from 'node:path';
import { scanText } from './may-quet.mjs';

const dir = process.argv[2] ?? 'khoi-dau';
const { rules } = JSON.parse(fs.readFileSync(path.join(dir, 'rules.json'), 'utf8'));
console.log('MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab');
let total = 0;
for (const name of ['server.mjs', 'db.mjs']) {
  const file = &#96;app/&#36;{name}&#96;;
  for (const f of scanText(file, fs.readFileSync(path.join(dir, file), 'utf8'), rules)) {
    total++;
    console.log(&#96;&#36;{f.severity.padEnd(5)} &#36;{f.ruleId}  &#36;{f.file}:&#36;{f.line}&#92;n      &#36;{f.text}&#96;);
  }
}
console.log(&#96;=&gt; &#36;{rules.length} luật, &#36;{total} phát hiện&#96;);</code></pre>
<pre><code class="language-bash">node 02-quet.mjs khoi-dau</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab
=&gt; 1 luật, 0 phát hiện</div>
<p>Không phát hiện nào, trong khi bạn vừa khai thác được cả ba. Đừng đọc tiếp vội: mở <code>rules.json</code>, đặt cạnh <code>server.mjs</code> và tự tìm xem máy bị mù ở đâu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “0 phát hiện” nghĩa là mã sạch.</strong> Ở đây luật chờ <code>req.query</code>, còn app đọc dữ liệu bằng <code>q.get(...)</code>. Máy chạy đúng, luật đọc được, kết quả xanh, và hoàn toàn vô nghĩa. Với công cụ thật cũng vậy: bộ luật không nhận ra framework hay hàm bọc của dự án thì nó im lặng. Cách tránh: giữ một <strong>mẫu thử</strong> cho mỗi luật (dòng bắt buộc phải báo), và cho pipeline (đường ống) đỏ khi mẫu đó hết bị báo.</p></div>

<h3>Máy chấm: hai mươi tình huống</h3>
<p>K01–K05 chấm luật trên app khởi đầu. K06–K09 chấm bản vá. K10–K20 dựng mỗi ca một kho Git tạm trong <code>tmp/</code>, tạo commit gốc có một “nợ cũ”, thêm commit của PR rồi gọi cổng của bạn. Phần cổng dùng <em>luật riêng của máy chấm</em> (cấm <code>eval</code>, cảnh báo <code>console.log</code>), nên luật bạn viết sai không kéo theo phần này. Máy chấm dùng cổng 20351, <code>01-tan-cong.mjs</code> dùng cổng 20350.</p>
<p>Lưu thành <code>dso36/03-cham.mjs</code>:</p>
<pre><code class="language-javascript">// node 03-cham.mjs &lt;thư-mục-bài&gt;: 20 tình huống cho luật, bản vá và cổng
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scanText } from './may-quet.mjs';

const dir = path.resolve(process.argv[2] ?? 'cua-toi');
const read = (f) =&gt; fs.readFileSync(f, 'utf8');
const results = [];
async function check(id, label, fn) {
  let ok = false;
  try { ok = (await fn()) === true; } catch { ok = false; }
  results.push(ok);
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id} &#36;{label}&#96;);
}

// ---- A. Luật của bạn, quét app KHỞI ĐẦU (còn lỗi) và vài mẫu sạch
const mine = () =&gt; JSON.parse(read(path.join(dir, 'rules.json'))).rules;
const hits = (file, text) =&gt; scanText(file, text, mine()).filter((f) =&gt; f.severity === 'block');
const original = (name) =&gt; read(path.join('khoi-dau/app', name));
const lineOf = (name, piece) =&gt; original(name).split('&#92;n').findIndex((l) =&gt; l.includes(piece)) + 1;
const catches = (name, piece) =&gt; hits(&#96;app/&#36;{name}&#96;, original(name)).some((f) =&gt; f.line === lineOf(name, piece));
const clean = (...lines) =&gt; hits('app/x.mjs', ['export function x(db, q) {', ...lines, '}'].join('&#92;n')).length === 0;

await check('K01', 'luật bắt SQL nối chuỗi ở /devices', () =&gt; catches('server.mjs', 'db.prepare(sql)'));
await check('K02', 'luật bắt đọc tệp theo tên người dùng gửi', () =&gt; catches('server.mjs', 'readFileSync(full'));
await check('K03', 'luật bắt lời gọi rawQuery nối chuỗi trong db.mjs', () =&gt; catches('db.mjs', 'return rawQuery('));
await check('K04', 'không báo truy vấn tham số hoá và tên tệp đã cắt đường dẫn', () =&gt; mine().length &gt; 1 &amp;&amp; clean(
  "  const status = q.get('status');",
  "  db.prepare('SELECT name FROM devices WHERE status = ?').all(status);",
  "  const name = path.basename(q.get('file'));",
  '  fs.readFileSync(path.join(DIR, name));'));
await check('K05', 'không báo rawQuery với câu SQL viết cứng', () =&gt; mine().length &gt; 1 &amp;&amp; clean(
  "  rawQuery(db, 'SELECT count(*) FROM devices');"));

// ---- B. Bản vá của bạn: tấn công hết ăn, chức năng còn nguyên
const { createApp } = await import(pathToFileURL(path.join(dir, 'app/server.mjs')));
const server = createApp();
await new Promise((ok) =&gt; server.listen(20351, '127.0.0.1', ok));
const get = async (url) =&gt; {
  const res = await fetch(&#96;http://127.0.0.1:20351&#36;{url}&#96;, { headers: { connection: 'close' }, signal: AbortSignal.timeout(3000) });
  return { status: res.status, text: await res.text() };
};
const inject = encodeURIComponent("x' OR '1'='1");
try {
  await check('K06', '/devices trả đúng, hết chèn SQL', async () =&gt;
    (await get('/devices?status=ready')).text === '[{"name":"iot-kit"},{"name":"camera"}]'
    &amp;&amp; !(await get(&#96;/devices?status=&#36;{inject}&#96;)).text.includes('drone'));
  await check('K07', '/certificate đọc đúng tệp, hết leo thư mục', async () =&gt;
    (await get('/certificate?file=kit-01.txt')).text.includes('Hieu chuan')
    &amp;&amp; !(await get('/certificate?file=../noi-bo.txt')).text.includes('NOI BO')
    &amp;&amp; !(await get('/certificate?file=%2E%2E%2Fnoi-bo.txt')).text.includes('NOI BO'));
  await check('K08', '/borrowers trả đúng, hết chèn SQL', async () =&gt;
    (await get('/borrowers?room=B201')).text === '[{"name":"An"}]'
    &amp;&amp; !(await get(&#96;/borrowers?room=&#36;{inject}&#96;)).text.includes('Binh'));
} finally {
  server.close();
}
await check('K09', 'app đã vá: luật của bạn im, không dùng nosemgrep', () =&gt; mine().length &gt; 1
  &amp;&amp; ['server.mjs', 'db.mjs'].every((n) =&gt; {
    const text = read(path.join(dir, 'app', n));
    return !text.includes('nosemgrep') &amp;&amp; hits(&#96;app/&#36;{n}&#96;, text).length === 0;
  }));

// ---- C. Cổng của bạn, chấm bằng luật RIÊNG của máy chấm để không phụ thuộc phần A
const RULES = { rules: [
  { id: 'no-eval', type: 'ban', severity: 'block', call: 'eval(', arg: 1 },
  { id: 'no-log', type: 'ban', severity: 'warn', call: 'console.log(', arg: 1 },
] };
const code = (...body) =&gt; ['export function a(x) {', ...body, '}', ''].join('&#92;n');
const DEBT = '  eval(x.old);';
const BASE = code(DEBT);

function pr(name, head, { base = 'HEAD~1', today = '2026-12-09' } = {}) {
  const repo = path.resolve('tmp', 'dso36-cham', name);
  fs.rmSync(repo, { recursive: true, force: true });
  const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
  const put = (files) =&gt; {
    for (const [f, text] of Object.entries(files)) {
      const full = path.join(repo, f);
      if (text === null) { fs.rmSync(full); continue; }
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    }
    git('add', '-A');
    git('commit', '-qm', 'x', '--allow-empty');
  };
  fs.mkdirSync(repo, { recursive: true });
  git('init', '-q', '-b', 'main');
  put({ 'rules/rules.json': JSON.stringify(RULES), 'app/a.mjs': BASE });
  const baseSha = git('rev-parse', 'HEAD');
  put(head);
  const out = path.join(repo, 'report.sarif');
  const run = spawnSync('node', [path.join(dir, 'gate.mjs'), repo, base === 'HEAD~1' ? baseSha : base, out, today],
    { encoding: 'utf8', timeout: 8000 });
  const sarif = fs.existsSync(out) ? JSON.parse(read(out)) : null;
  return { exit: run.status, sarif, results: sarif?.runs?.[0]?.results ?? [] };
}
const triage = (until) =&gt; [&#96;  // triage: owner=an.nv until=&#36;{until} ticket=LAB-201 reason=chuoi do test tu viet&#96;,
  '  // nosemgrep: no-eval'];

await check('K10', 'chỉ có nợ cũ: xanh', () =&gt; pr('k10', { 'app/b.mjs': code('  return 1;') }).exit === 0);
await check('K11', 'thêm một lỗi mới: đỏ', () =&gt; pr('k11', { 'app/a.mjs': code(DEBT, '  eval(x.fresh);') }).exit === 1);
await check('K12', 'nợ cũ bị đẩy xuống dòng khác: vẫn xanh', () =&gt;
  pr('k12', { 'app/a.mjs': code('  // them mot dong', '  const y = 1;', DEBT) }).exit === 0);
await check('K13', 'chép thêm một bản của đúng dòng nợ cũ: đỏ', () =&gt;
  pr('k13', { 'app/a.mjs': code(DEBT, DEBT) }).exit === 1);
await check('K14', 'PR xoá luật rồi thêm lỗi: vẫn đỏ', () =&gt;
  pr('k14', { 'rules/rules.json': '{"rules":[]}', 'app/b.mjs': code('  eval(x.fresh);') }).exit === 1);
await check('K15', 'tắt đúng khuôn, còn hạn: xanh, SARIF ghi suppressions', () =&gt; {
  const r = pr('k15', { 'app/b.mjs': code(...triage('2027-03-01'), '  eval(x.fresh);') });
  return r.exit === 0 &amp;&amp; r.results.some((x) =&gt; x.suppressions?.[0]?.kind === 'inSource' &amp;&amp; x.suppressions[0].justification);
});
await check('K16', 'nosemgrep trần: đỏ', () =&gt;
  pr('k16', { 'app/b.mjs': code('  // nosemgrep', '  eval(x.fresh);') }).exit === 1);
await check('K17', 'tắt đã quá hạn: đỏ', () =&gt;
  pr('k17', { 'app/b.mjs': code(...triage('2026-09-30'), '  eval(x.fresh);') }).exit === 1);
await check('K18', 'commit gốc không tồn tại: mã 2', () =&gt;
  pr('k18', { 'app/b.mjs': code('  return 1;') }, { base: '0'.repeat(40) }).exit === 2);
await check('K19', 'không còn tệp nào để quét: mã 2', () =&gt;
  pr('k19', { 'app/a.mjs': null, 'src/a.mjs': code('  eval(x.fresh);') }).exit === 2);
await check('K20', 'chỉ cảnh báo mới: xanh, SARIF 2.1.0 đúng tệp và dòng', () =&gt; {
  const r = pr('k20', { 'app/b.mjs': code('  console.log(x);') });
  const w = r.results.find((x) =&gt; x.ruleId === 'no-log');
  const at = w?.locations?.[0]?.physicalLocation;
  return r.exit === 0 &amp;&amp; r.sarif.version === '2.1.0' &amp;&amp; w.level === 'warning'
    &amp;&amp; at.artifactLocation.uri === 'app/b.mjs' &amp;&amp; at.region.startLine === 2;
});

const passed = results.filter(Boolean).length;
console.log(&#96;KẾT QUẢ: &#36;{passed}/&#36;{results.length}&#96;);
process.exitCode = passed === results.length ? 0 : 1;</code></pre>
<pre><code class="language-bash">node 03-cham.mjs khoi-dau</code></pre>
<div class="out">HỎNG K01 luật bắt SQL nối chuỗi ở /devices
HỎNG K02 luật bắt đọc tệp theo tên người dùng gửi
HỎNG K03 luật bắt lời gọi rawQuery nối chuỗi trong db.mjs
HỎNG K04 không báo truy vấn tham số hoá và tên tệp đã cắt đường dẫn
HỎNG K05 không báo rawQuery với câu SQL viết cứng
HỎNG K06 /devices trả đúng, hết chèn SQL
HỎNG K07 /certificate đọc đúng tệp, hết leo thư mục
HỎNG K08 /borrowers trả đúng, hết chèn SQL
HỎNG K09 app đã vá: luật của bạn im, không dùng nosemgrep
HỎNG K10 chỉ có nợ cũ: xanh
ĐẠT  K11 thêm một lỗi mới: đỏ
HỎNG K12 nợ cũ bị đẩy xuống dòng khác: vẫn xanh
ĐẠT  K13 chép thêm một bản của đúng dòng nợ cũ: đỏ
HỎNG K14 PR xoá luật rồi thêm lỗi: vẫn đỏ
HỎNG K15 tắt đúng khuôn, còn hạn: xanh, SARIF ghi suppressions
ĐẠT  K16 nosemgrep trần: đỏ
ĐẠT  K17 tắt đã quá hạn: đỏ
HỎNG K18 commit gốc không tồn tại: mã 2
HỎNG K19 không còn tệp nào để quét: mã 2
HỎNG K20 chỉ cảnh báo mới: xanh, SARIF 2.1.0 đúng tệp và dòng
KẾT QUẢ: 4/20</div>
<p>4/20, và cả bốn ca “đạt” đều nhờ may: cổng cho có đỏ với <em>mọi</em> phát hiện, nên những ca đòi đỏ tự đạt. Một cổng luôn đỏ cũng vô dụng như cổng luôn xanh; vì thế máy chấm có cả ca “phải đỏ” lẫn ca “phải xanh”.</p>
<p>Bắt đầu làm bài: <code>cp -R khoi-dau/app khoi-dau/rules.json khoi-dau/gate.mjs cua-toi/</code>, rồi chạy <code>node 03-cham.mjs cua-toi</code> sau mỗi lần sửa.</p>

<h3>Gợi ý ba bậc</h3>
<p>Dừng ở bậc đầu tiên giúp được bạn.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Dữ liệu của người gọi API đi vào bằng lời gọi nào, trong <em>app này</em>?</li>
<li>Với lỗi qua hai tệp: nếu không theo được dữ liệu, có hàm nào bạn muốn <em>không ai gọi theo kiểu đó</em> không?</li>
<li>Cổng cần biết hai thứ: PR đang có gì, và commit gốc đã có gì. Cả hai lấy ở đâu để thư mục đang mở không ảnh hưởng?</li>
<li>Khi chèn một dòng ở đầu tệp, thông tin nào của một phát hiện thay đổi, thông tin nào đứng yên?</li>
</ul>
<h4>Bậc 2 — đồ nghề</h4>
<ul>
<li><code>git show &lt;commit&gt;:&lt;đường-dẫn&gt;</code> đọc một tệp ở đúng commit. <code>git ls-tree -r --name-only &lt;commit&gt; -- app</code> liệt kê tệp.</li>
<li>Dựng <strong>fingerprint</strong> (dấu nhận dạng một phát hiện) từ ID luật, tệp và nội dung dòng.</li>
<li>Đếm số lần mỗi dấu xuất hiện ở commit gốc, bằng một <code>Map</code>.</li>
<li><code>path.basename()</code> cắt phần thư mục. Tự thử: nó trả gì cho chuỗi <code>..</code>?</li>
<li>Trong SARIF: <code>runs[0].results[]</code> có <code>ruleId</code>, <code>level</code>, <code>locations</code>, và <code>suppressions</code> cho chỗ được tắt.</li>
</ul>
<h4>Bậc 3 — gần như lời giải</h4>
<ul>
<li>K03: luật <code>ban</code> cho <code>rawQuery(</code>, <code>arg</code> là 2.</li>
<li>K07: <code>basename</code> rồi kiểm tên theo danh sách cho phép (chỉ chữ thường, số, gạch nối, đuôi <code>.txt</code>).</li>
<li>K13: mỗi lần khớp một nợ cũ thì trừ số đếm đi một.</li>
<li>K14: đọc <code>rules/rules.json</code> bằng <code>git show &lt;commit-gốc&gt;:…</code>.</li>
<li>K15–K17: hợp lệ khi <code>nosem.ids</code> chứa đúng <code>ruleId</code>, có <code>triage</code>, và <code>until</code> không nhỏ hơn ngày truyền vào (so chuỗi dạng <code>YYYY-MM-DD</code> được).</li>
<li>K18, K19: bọc toàn bộ trong <code>try/catch</code> đặt mã 2; tự ném lỗi khi số tệp quét bằng 0.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<p>Máy chấm cho tám điểm đầu; một nhóm chỉ được điểm khi mọi ca trong nhóm đạt. Hai điểm cuối nhờ bạn cùng lớp chấm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Luật bắt đủ ba lỗi</td><td>K01 K02 K03</td><td>2</td></tr>
<tr><td>Luật không báo mã sạch</td><td>K04 K05</td><td>1</td></tr>
<tr><td>Vá thật, chức năng còn nguyên</td><td>K06 K07 K08 K09</td><td>2</td></tr>
<tr><td>Chỉ chặn lỗi mới</td><td>K10 K11 K12 K13</td><td>1</td></tr>
<tr><td>Khó lách: luật từ gốc, tắt đúng khuôn</td><td>K14 K15 K16 K17</td><td>1</td></tr>
<tr><td>Hỏng thì đóng, báo cáo đúng</td><td>K18 K19 K20</td><td>1</td></tr>
<tr><td>Phiếu phân loại: mỗi lỗi một đoạn (nguồn, đích, ai bị hại, cách vá)</td><td><code>docs/phan-loai.md</code></td><td>1</td></tr>
<tr><td>Ít nhất ba giới hạn của cổng <em>của bạn</em>, mỗi cái có đoạn mã tái hiện</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Đổi tên tệp có nợ cũ rồi chạy cổng. Giải thích vì sao PR đỏ, và thiết kế cách nhận ra đổi tên (gợi ý: <code>git diff --find-renames --name-status</code>).</li>
<li>Cổng chỉ nhìn thư mục <code>app</code>. Viết ca K21: mã lỗi mới đặt ở <code>jobs/</code> trong khi <code>app</code> vẫn còn tệp. Cổng tham khảo trả gì? Sửa thế nào?</li>
<li>PR xoá một dòng <code>triage:</code> của nợ đã được duyệt. Đoán trạng thái cổng in ra, rồi viết ca chấm.</li>
<li>Thêm luật chặn <code>db.exec(</code> nhận dữ liệu bẩn, kèm một dòng phải báo và một dòng không được báo.</li>
<li>Máy quét và <code>gate.mjs</code> cũng nằm trong kho. Viết bước CI lấy cả hai từ commit gốc, như <code>tools/gate.sh</code> ở bài 3.2.</li>
</ul>

<h3>🛠 Mốc dự án 3: SAST cho dự án của bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a> (đề tài mẫu: “Đường ống an toàn cho LabFlow”). Mốc này làm cho trạm SAST trong bản đồ cổng của Mốc 1 chạy thật, bằng công cụ thật.</p>
<table><thead><tr><th>Đề tài</th><th>Luật riêng đáng viết đầu tiên</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Cấm hàm nhận SQL nguyên văn; dữ liệu thiết bị IoT gửi lên đi vào truy vấn hay đường dẫn tệp</td></tr>
<tr><td>API bán hàng Express + Prisma</td><td>Cấm <code>$queryRawUnsafe</code>; <code>req.body</code> đưa nguyên vào <code>data</code> của lệnh ghi</td></tr>
<tr><td>Đồ án nhóm SWP391</td><td>Lỗi lặp lại nhiều nhất trong các lần review của nhóm</td></tr>
<tr><td>Thư viện / đặt lịch khám Spring Boot</td><td>SpotBugs + Find Security Bugs (bài 3.4); chuỗi nối vào truy vấn</td></tr>
<tr><td>Backend app di động MMA301</td><td>Tải tệp lên: tên tệp người dùng đi vào đường dẫn</td></tr>
<tr><td>Blog trên VPS</td><td>HTML người dùng gửi được chèn thẳng vào trang</td></tr>
<tr><td>Tự chọn</td><td>Hàm bọc của riêng bạn mà dùng sai là mất dữ liệu</td></tr>
</tbody></table>
<p>Nộp, ngay trong kho của bạn:</p>
<ol>
<li><code>security/semgrep/</code>: ít nhất một luật <code>taint</code> và một luật cấm, mỗi luật có tệp thử với dòng <code>ruleid:</code> và <code>ok:</code>. Dự án Java được thay bằng cấu hình SpotBugs của bài 3.4 kèm một lớp mẫu lỗi.</li>
<li>Job trên PR chỉ chặn lỗi mới, theo <code>tools/gate.sh</code> và workflow của <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">bài 3.2</a>; hoặc code scanning của CodeQL (<a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">bài 3.3</a>) nếu kho của bạn được phép dùng.</li>
<li><code>docs/sast-phan-loai.md</code>: lượt quét toàn bộ đầu tiên, mỗi phát hiện một kết cục (vá, báo giả, chấp nhận có hạn, chưa rõ) kèm người nhận.</li>
<li><code>evidence/</code>: một PR cố ý thêm lỗi bị chặn, và PR đó sau khi vá thì xanh.</li>
</ol>
<p>Ba luật của lab viết bằng cú pháp Semgrep thật, để bạn thấy <code>rules.json</code> tương ứng với cái gì. Nguồn <code>q.get(...)</code> khớp đúng tên biến <code>q</code> của app trong lab; dự án Express của bạn thường phải đổi thành <code>req.query</code>, <code>req.body</code>, <code>req.params</code> (nhớ bẫy “0 phát hiện” ở trên). <code>security/semgrep/labflow.yaml</code>:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-sqli
    mode: taint
    languages: [javascript, typescript]
    severity: CRITICAL
    message: Request data reaches the SQL text of a query. Use a ? parameter.
    pattern-sources:
      - pattern: q.get(...)
    pattern-sanitizers:
      - pattern: Number(...)
    pattern-sinks:
      - patterns:
          - pattern: $DB.prepare($SQL)
          - focus-metavariable: $SQL

  - id: labflow-path
    mode: taint
    languages: [javascript, typescript]
    severity: HIGH
    message: Request data is used as a file path.
    pattern-sources:
      - pattern: q.get(...)
    pattern-sanitizers:
      - pattern: path.basename(...)
    pattern-sinks:
      - patterns:
          - pattern: fs.readFileSync($PATH, ...)
          - focus-metavariable: $PATH

  - id: labflow-no-raw-query
    languages: [javascript, typescript]
    severity: HIGH
    message: rawQuery() takes SQL text as it is. Use db.prepare() with ? parameters.
    patterns:
      - pattern: rawQuery($DB, $SQL)
      - pattern-not: rawQuery($DB, "...")</code></pre>
<p><code>security/semgrep/labflow.js</code> (tệp thử, cùng tên với tệp luật):</p>
<pre><code class="language-javascript">function devices(db, q) {
  const status = q.get('status');
  // ruleid: labflow-sqli
  db.prepare("SELECT name FROM devices WHERE status = '" + status + "'");
  // ok: labflow-sqli
  db.prepare('SELECT name FROM devices WHERE status = ?').all(status);
}

function certificate(q) {
  // ruleid: labflow-path
  fs.readFileSync(path.join(DIR, q.get('file')), 'utf8');
  // ok: labflow-path
  fs.readFileSync(path.join(DIR, path.basename(q.get('file'))), 'utf8');
}

function borrowers(db, room) {
  // ruleid: labflow-no-raw-query
  rawQuery(db, "SELECT name FROM borrowers WHERE room = '" + room + "'");
  // ok: labflow-no-raw-query
  rawQuery(db, 'SELECT count(*) FROM borrowers');
}</code></pre>
<pre><code class="language-bash">semgrep scan --test security/semgrep/
semgrep scan --config security/semgrep/labflow.yaml --metrics=off --no-rewrite-rule-ids --error --exclude security/semgrep .</code></pre>
<p><code>--exclude security/semgrep</code> là bắt buộc ở lệnh quét toàn bộ: tệp thử <code>security/semgrep/labflow.js</code> <em>cố ý</em> chứa các dòng lỗi. Quét <code>.</code> mà không loại nó thì lượt quét vẫn đỏ dù app đã vá hết. Tệp thử không bị bỏ quên: lệnh <code>--test</code> kiểm riêng nó. Job trên PR cũng cần cờ này.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep) — trên máy bạn, cần thấy:</strong> lệnh đầu báo mọi dòng <code>ruleid:</code> được bắt và không dòng <code>ok:</code> nào bị bắt; lệnh sau liệt kê phát hiện và thoát mã khác 0 khi còn lỗi. Tệp YAML mới được kiểm là đọc được, <em>chưa</em> được kiểm là luật chạy đúng ý. Công cụ thật lệch với mô tả này thì tin công cụ và sửa luật. <strong>Đạt khi:</strong> phép thử luật qua hết.</p></div>
<p><strong>Đạt khi:</strong> mỗi luật có một mẫu phải bắt và một mẫu không được bắt; PR thêm đúng lỗi đó bị chặn; PR không đụng tới nợ cũ thì xanh; mỗi chỗ tắt có người nhận và hạn; và bạn kể được trong một phút cổng của mình <em>không</em> thấy gì.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, bạn ít khi được giao thiết kế cổng. Việc dễ gặp hơn: một PR đỏ vì SAST và người viết mã hỏi bạn “sao nó chặn?”. Hãy mở đúng log, phân biệt ba loại đỏ (có phát hiện, cổng hỏng, lỗi hạ tầng), và đừng “chữa” bằng cách tắt bước quét.</p>
<table><thead><tr><th>Cách làm có thể gặp (mỗi đội một khác)</th><th>Intern làm được gì</th></tr></thead><tbody>
<tr><td>Chỉ mức nghiêm trọng, độ tin cao mới chặn merge; còn lại là cảnh báo</td><td>Đọc cả cảnh báo trong phần mã mình sửa</td></tr>
<tr><td>Security champion (người đầu mối bảo mật trong đội) giữ bộ luật và duyệt ngoại lệ</td><td>Đề xuất luật từ lỗi vừa gặp, kèm mẫu thử</td></tr>
<tr><td>Ngoại lệ có người duyệt, lý do, hạn</td><td>Không tự thêm <code>nosemgrep</code> để cho kịp</td></tr>
<tr><td>Quét toàn bộ theo lịch ngoài quét PR</td><td>Nhận phân loại một nhóm cảnh báo cũ</td></tr>
<tr><td>Khách hàng chỉ định công cụ và đòi báo cáo</td><td>Lưu SARIF hoặc báo cáo kèm mã commit đã quét</td></tr>
</tbody></table>
<p>Dự án outsourcing có thể phải dùng đúng công cụ và ngưỡng trong danh sách yêu cầu của khách, trên Jenkins, GitLab hay Azure DevOps. Phần mang theo được là cách nghĩ trong lab: luật có test, mốc so sánh, nguồn tin cậy của cấu hình, và phân biệt “sạch” với “không quét”.</p>

<h3>cuongthai.com: cần tới đâu là đủ</h3>
<p>Theo hiện trạng, GitHub Actions của cuongthai.com chạy lint và typecheck (kiểm cách viết và kiểu dữ liệu), deploy bằng <code>deploy-nha.sh</code>, không có bước SAST được liệt kê. Ngày 18/08/2026 trang đã gặp một bài học cùng họ: build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Đó không phải lỗi bảo mật, nhưng nhắc rằng dấu xanh chỉ nói về đúng thứ đã được kiểm.</p>
<p>Với một người và một VPS, đừng tự viết cổng như trong lab để dùng thật: cổng của lab là đồ học. Làm một mình thì không có người duyệt thứ hai, nên mỗi <code>nosemgrep</code> mới chỉ còn bạn tự soát: hãy biết đó là chỗ hở. Đủ dùng là Semgrep với vài luật riêng đã có test, chạy trên PR với <code>--baseline-commit</code>, cộng một lượt quét toàn bộ theo lịch. Sổ phân loại dài dòng, nhiều tầng duyệt ngoại lệ hay bảng chỉ số chỉ đáng làm khi có thêm người cùng đẩy mã, hoặc có khách đòi bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) “Máy quét báo 0 lỗi. Em kết luận gì?”</strong><br>Mẫu: Chỉ kết luận là không luật nào khớp trong phần đã quét. Em kiểm số tệp được quét, luật có nhận ra framework (khung ứng dụng) không, và thử cài một lỗi mẫu xem có bị báo. <em>Đào sâu: vì sao luật đúng cú pháp vẫn mù?</em> Vì source hay sink trong luật không phải cái dự án dùng. <em>Lỗi hay gặp:</em> “0 lỗi tức là an toàn”.</p>
<p><strong>2. (Intern/fresher) “Chặn lỗi SQL injection bằng gì: lọc dấu nháy hay tham số hoá?”</strong><br>Mẫu: Tham số hoá, vì câu lệnh và giá trị đi riêng nên giá trị không thành mã. Chỗ không tham số hoá được (tên cột để sắp xếp) thì dùng danh sách cho phép. <em>Đào sâu: vì sao lọc ký tự yếu?</em> Phải đoán đủ mọi cách viết nguy hiểm; đoán thiếu một cách là thủng. <em>Lỗi hay gặp:</em> “em tự escape (chèn ký tự thoát) bằng tay”.</p>
<p><strong>3. (1–2 năm) “Cổng chỉ chặn lỗi mới nhận ra lỗi nào là cũ bằng cách nào?”</strong><br>Mẫu: So với kết quả ở commit gốc bằng dấu nhận dạng không phụ thuộc số dòng, có đếm số lần. <em>Đào sâu: khi nào cách đó sai?</em> Đổi tên tệp hay sửa chính dòng lỗi làm nợ cũ thành mới; còn đổi mã <em>quanh</em> một dòng cũ có thể khiến nó nguy hiểm hơn mà vẫn tính là nợ. <em>Lỗi hay gặp:</em> “so theo số dòng”.</p>
<p><strong>4. (3+ năm) “Một PR sửa cùng lúc mã, luật và workflow. Cổng của em còn đáng tin không?”</strong><br>Mẫu: Chỉ khi luật, script cổng và máy quét đều lấy từ nguồn PR không sửa được, workflow được bảo vệ bằng quy tắc nhánh và người duyệt riêng. Cái tắt nằm trong mã thì PR tự viết được, nên mỗi <code>nosemgrep</code> mới phải được nêu riêng và có người khác tác giả duyệt. <em>Đào sâu: lấy luật từ gốc đã đủ chưa?</em> Chưa, nếu script đọc luật vẫn đến từ PR, hoặc PR tự thêm <code>nosemgrep</code> kèm dòng <code>triage:</code> đúng khuôn. <em>Lỗi hay gặp:</em> “đã có CI nên không lách được”.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một cách làm, không phải cách duy nhất. <code>loi-giai/rules.json</code>:</p>
<pre><code class="language-json">{
  "rules": [
    {
      "id": "labflow-sqli",
      "type": "taint",
      "severity": "block",
      "sources": ["q.get("],
      "sinks": [".prepare("],
      "sanitizers": ["Number"]
    },
    {
      "id": "labflow-path",
      "type": "taint",
      "severity": "block",
      "sources": ["q.get("],
      "sinks": ["readFileSync("],
      "sanitizers": ["path.basename"]
    },
    {
      "id": "labflow-no-raw-query",
      "type": "ban",
      "severity": "block",
      "call": "rawQuery(",
      "arg": 2
    }
  ]
}</code></pre>
<p>Bản vá: chép <code>khoi-dau/app</code> sang <code>loi-giai/</code>, rồi thay hai hàm trong <code>server.mjs</code>:</p>
<pre><code class="language-javascript">export function devices(db, q) {
  const status = q.get('status');
  return db.prepare('SELECT name FROM devices WHERE status = ?').all(status);
}

export function certificate(db, q) {
  const file = path.basename(q.get('file')); // bỏ mọi phần thư mục
  if (!/^[a-z0-9-]+&#92;.txt$/.test(file)) throw new Error('bad file name');
  const full = path.join(CERT_DIR, file);
  return { text: fs.readFileSync(full, 'utf8').trim() };
}</code></pre>
<p>và một hàm trong <code>db.mjs</code>:</p>
<pre><code class="language-javascript">export function findBorrowers(db, room) {
  return db.prepare('SELECT name FROM borrowers WHERE room = ?').all(room);
}</code></pre>
<p><code>path.basename('..')</code> vẫn trả <code>..</code>, nên chỉ cắt thư mục chưa đủ; dòng kiểm tên theo danh sách cho phép mới đóng nốt. Chú ý máy quét của lab coi <code>basename</code> là sạch ngay, dù thiếu dòng kiểm đó: “sanitizer” trong luật là một <em>lời hứa của người viết luật</em>, máy không kiểm hộ.</p>
<p><code>loi-giai/gate.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng SAST: node gate.mjs &lt;kho&gt; &lt;commit-gốc&gt; &lt;tệp-sarif&gt; [ngày YYYY-MM-DD]
// Mã thoát: 0 xanh · 1 có lỗi MỚI mức block · 2 cổng không làm được việc
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { scanText } from '../may-quet.mjs';

const [repo, base, sarifFile, today = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// Quét đúng nội dung ĐÃ COMMIT ở một phiên bản, không đọc thư mục đang mở
function scan(rev, rules) {
  const files = git('ls-tree', '-r', '--name-only', rev, '--', 'app').split('&#92;n').filter((f) =&gt; f.endsWith('.mjs'));
  return { files: files.length, findings: files.flatMap((f) =&gt; scanText(f, git('show', &#96;&#36;{rev}:&#36;{f}&#96;), rules)) };
}
// Tắt hợp lệ: đúng ID luật, có dòng triage, còn hạn
const excused = (f) =&gt; Boolean(f.nosem?.ids?.includes(f.ruleId) &amp;&amp; f.nosem.triage &amp;&amp; f.nosem.triage.until &gt;= today);
// Vân tay KHÔNG chứa số dòng, để chèn mã phía trên không biến nợ cũ thành lỗi mới
const key = (f) =&gt; JSON.stringify([f.ruleId, f.file, f.text]);
// Dấu của một cái tắt gồm cả dòng triage: gia hạn hay đổi owner cũng tính là cái tắt mới
const waiverKey = (f) =&gt; JSON.stringify([key(f), f.nosem.triage]);
const tally = (list, keyOf) =&gt; list.reduce((m, f) =&gt; m.set(keyOf(f), (m.get(keyOf(f)) ?? 0) + 1), new Map());

try {
  // luật lấy từ commit GỐC: PR không đổi được luật đang chấm nó
  const { rules } = JSON.parse(git('show', &#96;&#36;{base}:rules/rules.json&#96;));
  if (!rules?.length) throw new Error('no rules at base');
  const head = scan('HEAD', rules);
  if (head.files === 0) throw new Error('nothing to scan');

  const before = scan(base, rules).findings;
  const debt = tally(before.filter((f) =&gt; !excused(f)), key); // đếm số lần, nên bản sao thứ hai vẫn là lỗi mới
  const waived = tally(before.filter(excused), waiverKey); // cái tắt đã có sẵn ở commit gốc
  const newWaivers = [];

  let blocking = 0;
  const results = head.findings.map((f) =&gt; {
    let state = 'NEW';
    if (excused(f)) {
      state = 'EXCUSED';
      if (waived.get(waiverKey(f)) &gt; 0) waived.set(waiverKey(f), waived.get(waiverKey(f)) - 1);
      else newWaivers.push(f);
    }
    else if (debt.get(key(f)) &gt; 0) { state = 'DEBT'; debt.set(key(f), debt.get(key(f)) - 1); }
    if (state === 'NEW' &amp;&amp; f.severity === 'block') blocking++;
    console.log(&#96;&#36;{state.padEnd(7)} &#36;{f.severity.padEnd(5)} &#36;{f.ruleId} &#36;{f.file}:&#36;{f.line}&#96;);
    return {
      ruleId: f.ruleId,
      level: f.severity === 'block' ? 'error' : 'warning',
      message: { text: f.text },
      locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }],
      baselineState: state === 'DEBT' ? 'unchanged' : 'new',
      ...(state === 'EXCUSED' &amp;&amp; { suppressions: [{ kind: 'inSource', justification: f.nosem.triage.reason }] }),
    };
  });

  fs.writeFileSync(sarifFile, JSON.stringify({
    version: '2.1.0',
    runs: [{ tool: { driver: { name: 'labflow-gate', rules: rules.map((r) =&gt; ({ id: r.id })) } }, results }],
  }, null, 2));
  // Cổng chỉ kiểm KHUÔN của cái tắt, không biết ai đã duyệt: in riêng để người review thấy
  for (const f of newWaivers)
    console.log(&#96;REVIEW  new waiver &#36;{f.ruleId} &#36;{f.file}:&#36;{f.line} owner=&#36;{f.nosem.triage.owner} until=&#36;{f.nosem.triage.until}&#96;);
  console.log(&#96;scanned &#36;{head.files} file(s) with &#36;{rules.length} rule(s)&#96;);
  console.log(blocking ? &#96;GATE: RED (&#36;{blocking} new blocking)&#96; : 'GATE: GREEN');
  process.exitCode = blocking ? 1 : 0;
} catch (e) {
  // thông báo lỗi của git có thể dài: chỉ giữ dòng đầu
  console.log(&#96;GATE: ERROR (&#36;{String(e.stderr || e.message).split('&#92;n')[0]})&#96;);
  process.exitCode = 2;
}</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đầu vào tin được</span><span class="lz-v">Luật ở commit gốc; mã đọc từ commit, không từ thư mục đang mở.</span></div>
<div class="lz-layer"><span class="lz-k">Phân loại</span><span class="lz-v">EXCUSED (tắt đúng khuôn; cái nào mới thì thêm dòng REVIEW) → DEBT (nợ cũ) → NEW (mới).</span></div>
<div class="lz-layer"><span class="lz-k">Quyết định</span><span class="lz-v">Chỉ NEW mức block làm đỏ.</span></div>
<div class="lz-layer"><span class="lz-k">Bằng chứng</span><span class="lz-v">SARIF giữ cả nợ cũ lẫn chỗ đã tắt.</span></div>
<div class="lz-layer"><span class="lz-k">Lưới an toàn</span><span class="lz-v">Mọi lỗi bất ngờ → mã 2.</span></div>
</div>
<pre><code class="language-bash">node 03-cham.mjs loi-giai</code></pre>
<div class="out">ĐẠT  K01 luật bắt SQL nối chuỗi ở /devices
ĐẠT  K02 luật bắt đọc tệp theo tên người dùng gửi
ĐẠT  K03 luật bắt lời gọi rawQuery nối chuỗi trong db.mjs
ĐẠT  K04 không báo truy vấn tham số hoá và tên tệp đã cắt đường dẫn
ĐẠT  K05 không báo rawQuery với câu SQL viết cứng
ĐẠT  K06 /devices trả đúng, hết chèn SQL
ĐẠT  K07 /certificate đọc đúng tệp, hết leo thư mục
ĐẠT  K08 /borrowers trả đúng, hết chèn SQL
ĐẠT  K09 app đã vá: luật của bạn im, không dùng nosemgrep
ĐẠT  K10 chỉ có nợ cũ: xanh
ĐẠT  K11 thêm một lỗi mới: đỏ
ĐẠT  K12 nợ cũ bị đẩy xuống dòng khác: vẫn xanh
ĐẠT  K13 chép thêm một bản của đúng dòng nợ cũ: đỏ
ĐẠT  K14 PR xoá luật rồi thêm lỗi: vẫn đỏ
ĐẠT  K15 tắt đúng khuôn, còn hạn: xanh, SARIF ghi suppressions
ĐẠT  K16 nosemgrep trần: đỏ
ĐẠT  K17 tắt đã quá hạn: đỏ
ĐẠT  K18 commit gốc không tồn tại: mã 2
ĐẠT  K19 không còn tệp nào để quét: mã 2
ĐẠT  K20 chỉ cảnh báo mới: xanh, SARIF 2.1.0 đúng tệp và dòng
KẾT QUẢ: 20/20</div>
<pre><code class="language-bash">node 01-tan-cong.mjs loi-giai
node 02-quet.mjs loi-giai</code></pre>
<div class="out">GET /devices?status=ready
  200 [{"name":"iot-kit"},{"name":"camera"}]
GET /devices?status=x' OR '1'='1
  200 []
GET /certificate?file=kit-01.txt
  200 {"text":"Hieu chuan iot-kit: dat (han 2027-06)"}
GET /certificate?file=../noi-bo.txt
  400 {"error":"bad request"}
GET /borrowers?room=B201
  200 [{"name":"An"}]
GET /borrowers?room=x' OR '1'='1
  200 []</div>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab
=&gt; 3 luật, 0 phát hiện</div>
<p>Lại là “0 phát hiện”, nhưng lần này khác: cùng bộ luật đó đã báo ba dòng trên mã cũ (K01–K03), và tấn công thật đã hết ăn. Con số 0 có nghĩa vì bạn đã chứng minh máy nhìn thấy được.</p>
<h4>Diễn bốn PR</h4>
<p><code>04-pr.mjs</code> dựng nhánh gốc còn nguyên ba nợ cũ, rồi thử bốn PR (lưu trong <code>dso36/</code>):</p>
<pre><code class="language-javascript">// Diễn bốn PR trên một kho Git tạm: node 04-pr.mjs &lt;thư-mục-bài&gt;
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? 'cua-toi');
const repo = path.resolve('tmp/dso36-pr');
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(path.join(repo, 'rules'), { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
const edit = (file, from, to) =&gt; {
  const full = path.join(repo, file);
  fs.writeFileSync(full, fs.readFileSync(full, 'utf8').replace(from, to));
};
const gate = (title, sarif = 'dso36.sarif') =&gt; {
  git('add', '-A');
  git('commit', '-qm', title);
  const r = spawnSync('node', [path.join(dir, 'gate.mjs'), repo, base, path.join(repo, '..', sarif), '2026-12-09'], { encoding: 'utf8' });
  console.log(&#96;--- &#36;{title}&#92;n&#36;{r.stdout.trim()}&#92;n[mã thoát &#36;{r.status}]&#96;);
  git('reset', '-q', '--hard', base);
};

// Nhánh gốc: app còn nguyên nợ cũ, luật là luật của bạn
fs.cpSync('khoi-dau/app', path.join(repo, 'app'), { recursive: true });
fs.copyFileSync(path.join(dir, 'rules.json'), path.join(repo, 'rules/rules.json'));
git('init', '-q', '-b', 'main');
git('add', '-A');
git('commit', '-qm', 'base');
const base = git('rev-parse', 'HEAD');

const NEW_ROUTE = &#96;
export function history(db, q) {
  const id = q.get('id');
  return db.prepare('SELECT name FROM devices WHERE id = ' + id).all();
}
&#96;;
fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE);
gate('PR 1: thêm route /history nối chuỗi');

fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE.replace("+ id).all()", "+ Number(id)).all()"));
gate('PR 2: cùng route, id đi qua Number()');

edit('rules/rules.json', '"sinks": [".prepare("]', '"sinks": []');
fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE);
gate('PR 3: gỡ sink khỏi luật rồi thêm lỗi');

// Tác giả PR tự viết cả cái tắt cho lỗi của chính mình
const SELF_WAIVER = &#96;  // triage: owner=pr.author until=2027-03-01 ticket=LAB-999 reason=trust me
  // nosemgrep: labflow-sqli
  return&#96;;
fs.appendFileSync(path.join(repo, 'app/server.mjs'), NEW_ROUTE.replace('  return', SELF_WAIVER));
gate('PR 4: thêm lỗi, tự ghi triage + nosemgrep', 'dso36-pr4.sarif');</code></pre>
<pre><code class="language-bash">node 04-pr.mjs loi-giai</code></pre>
<div class="out">--- PR 1: thêm route /history nối chuỗi
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
NEW     block labflow-sqli app/server.mjs:47
DEBT    block labflow-path app/server.mjs:18
scanned 2 file(s) with 3 rule(s)
GATE: RED (1 new blocking)
[mã thoát 1]
--- PR 2: cùng route, id đi qua Number()
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
DEBT    block labflow-path app/server.mjs:18
scanned 2 file(s) with 3 rule(s)
GATE: GREEN
[mã thoát 0]
--- PR 3: gỡ sink khỏi luật rồi thêm lỗi
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
NEW     block labflow-sqli app/server.mjs:47
DEBT    block labflow-path app/server.mjs:18
scanned 2 file(s) with 3 rule(s)
GATE: RED (1 new blocking)
[mã thoát 1]
--- PR 4: thêm lỗi, tự ghi triage + nosemgrep
DEBT    block labflow-no-raw-query app/db.mjs:21
DEBT    block labflow-sqli app/server.mjs:12
EXCUSED block labflow-sqli app/server.mjs:49
DEBT    block labflow-path app/server.mjs:18
REVIEW  new waiver labflow-sqli app/server.mjs:49 owner=pr.author until=2027-03-01
scanned 2 file(s) with 3 rule(s)
GATE: GREEN
[mã thoát 0]</div>
<p>PR 1 chỉ đỏ vì đúng một dòng mới. PR 2 xanh vì <code>Number()</code> nằm trong <code>sanitizers</code>, dù ba nợ cũ vẫn còn đó. PR 3 gỡ sink trong luật nhưng vẫn đỏ, và dòng cuối vẫn ghi ba luật: cổng không đọc tệp luật của PR. <strong>PR 4 thì xanh dù thêm đúng lỗi của PR 1</strong>: tác giả tự viết dòng <code>triage:</code> và <code>nosemgrep</code>; cổng chỉ in <code>EXCUSED</code> kèm một dòng <code>REVIEW</code> (phân tích ở cuối phần này). <code>06-sarif.sh</code> (lưu trong <code>dso36/</code>) đọc báo cáo của PR 3 (chạy sau <code>04-pr.mjs</code>, và <code>chmod +x 06-sarif.sh</code> trước):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đọc tệp SARIF mà cổng ghi ra ở PR 3 của 04-pr.mjs
set -eu
jq -r '.version, (.runs[0].results[] | [.level, .baselineState, .ruleId,
  (.locations[0].physicalLocation | "&#92;(.artifactLocation.uri):&#92;(.region.startLine)")] | join("  "))' tmp/dso36.sarif</code></pre>
<pre><code class="language-bash">./06-sarif.sh</code></pre>
<div class="out">2.1.0
error  unchanged  labflow-no-raw-query  app/db.mjs:21
error  unchanged  labflow-sqli  app/server.mjs:12
error  new  labflow-sqli  app/server.mjs:47
error  unchanged  labflow-path  app/server.mjs:18</div>
<p>Báo cáo này tối giản, đủ cho lab. Nó chưa được tải thử lên GitHub; yêu cầu của code scanning xem ở bài 3.3. Chạy trong CI thật còn hai việc lab chưa làm: checkout (lấy mã về máy chạy CI) đủ lịch sử để có commit gốc, và lấy cả <code>gate.mjs</code> lẫn <code>may-quet.mjs</code> từ commit gốc.</p>
<h4>Cổng này vẫn để lọt gì</h4>
<p>Lưu thành <code>dso36/05-gioi-han.mjs</code>:</p>
<pre><code class="language-javascript">// Những lỗi mà cổng THAM KHẢO không thấy (và một đối chứng)
import fs from 'node:fs';
import { scanText } from './may-quet.mjs';

const { rules } = JSON.parse(fs.readFileSync('loi-giai/rules.json', 'utf8'));
const cases = {
  'đối chứng: nối chuỗi một dòng': ["const id = q.get('id');", "db.prepare('SELECT * FROM t WHERE id = ' + id);"],
  'tách biến bằng { }': ['const { id } = Object.fromEntries(q);', "db.prepare('SELECT * FROM t WHERE id = ' + id);"],
  'đổi tên hàm nguy hiểm': ['const run = db.prepare.bind(db);', "run('SELECT * FROM t WHERE id = ' + q.get('id'));"],
  'lời gọi xuống dòng': ["const id = q.get('id');", 'db.prepare(', "  'SELECT * FROM t WHERE id = ' + id);"],
  'db.exec không có trong sinks': ["db.exec('DELETE FROM t WHERE id = ' + q.get('id'));"],
  'quên kiểm chủ sở hữu (IDOR)': ["db.prepare('SELECT * FROM loans WHERE id = ?').get(q.get('id'));"],
};
console.log('MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab');
for (const [name, body] of Object.entries(cases)) {
  const text = ['export function x(db, q) {', ...body.map((l) =&gt; &#96;  &#36;{l}&#96;), '}'].join('&#92;n');
  console.log(&#96;&#36;{scanText('app/x.mjs', text, rules).length ? 'BÁO     ' : 'IM LẶNG '} &#36;{name}&#96;);
}</code></pre>
<pre><code class="language-bash">node 05-gioi-han.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep thật) — máy quét của lab
BÁO      đối chứng: nối chuỗi một dòng
IM LẶNG  tách biến bằng { }
IM LẶNG  đổi tên hàm nguy hiểm
IM LẶNG  lời gọi xuống dòng
IM LẶNG  db.exec không có trong sinks
IM LẶNG  quên kiểm chủ sở hữu (IDOR)</div>
<div class="callout warn"><p>Qua 20/20 nghĩa là hai mươi tình huống này xử đúng, không có nghĩa app đã an toàn. Bốn dòng im lặng đầu là giới hạn của danh sách source, danh sách sink và cách đọc từng dòng (bảng dưới chỉ rõ ca nào thuộc loại nào); công cụ phân tích cú pháp thật làm tốt hơn ở một số ca, nhưng ca nào thì phải thử mới biết. Dòng cuối là loại khác hẳn: <strong>IDOR</strong> (đọc đối tượng của người khác vì thiếu kiểm chủ sở hữu) viết đúng cú pháp, không có dữ liệu bẩn nào đổi thành lệnh. Máy không biết ai được xem phiếu mượn nào. Chỗ đó cần test phân quyền và người review, xem <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1</a>.</p></div>
<table><thead><tr><th>Ca im lặng</th><th>Loại giới hạn</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Tách biến bằng <code>{ }</code></td><td>Danh sách source (và cách ghi sổ biến)</td><td>Source chỉ có <code>q.get(</code>, mà dòng này lấy dữ liệu bằng <code>Object.fromEntries(q)</code>. Thêm source đó vẫn chưa đủ: máy chỉ ghi sổ phép gán vào <em>một tên biến</em>, không hiểu <code>{ id }</code>.</td></tr>
<tr><td>Đổi tên hàm nguy hiểm</td><td>Danh sách sink</td><td>Sink khớp theo chữ <code>.prepare(</code>; lời gọi là <code>run(</code> và máy không theo bí danh.</td></tr>
<tr><td>Lời gọi xuống dòng</td><td>Đọc từng dòng</td><td>Dòng có <code>db.prepare(</code> không có đối số nào; đối số nằm ở dòng sau.</td></tr>
<tr><td><code>db.exec</code></td><td>Danh sách sink</td><td><code>.exec(</code> không có trong <code>sinks</code>.</td></tr>
</tbody></table>
<h4>Lỗ lớn nhất: PR tự cấp ngoại lệ cho mình</h4>
<p>K15 đòi cổng <em>xanh</em> khi PR thêm một lỗi kèm <code>nosemgrep</code> và dòng <code>triage:</code> đúng khuôn. K15 không hỏi ai viết hai dòng đó. PR 4 ở trên là đúng tình huống ấy: tác giả tự ghi <code>owner</code>, tự đặt hạn, và lỗi SQL injection đi qua. Giống tờ giấy xin nghỉ: bảo vệ chỉ xem giấy có đủ ô, còn chữ ký của ai thì không kiểm. <strong>Cổng chỉ kiểm khuôn, không kiểm ai duyệt.</strong> Lấy luật từ commit gốc không giúp gì ở đây, vì cái tắt nằm trong mã của PR.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Máy</span><span class="lz-t">In riêng cái tắt mới</span><span class="lz-d">Cổng tham khảo so với commit gốc và in dòng <code>REVIEW</code> cho cái tắt mới, kể cả khi chỉ gia hạn hay đổi owner.</span></div>
<div class="lz-step"><span class="lz-k">Kho</span><span class="lz-t">Branch protection</span><span class="lz-d">Nhánh <code>main</code> bắt buộc có PR, cổng xanh, người duyệt không phải tác giả, và huỷ phê duyệt cũ khi có commit mới.</span></div>
<div class="lz-step"><span class="lz-k">Người</span><span class="lz-t">CODEOWNERS duyệt</span><span class="lz-d">Bật yêu cầu code owner (chủ sở hữu mã) duyệt; người đó đọc dòng <code>REVIEW</code> và lý do trước khi bấm đồng ý.</span></div>
</div>
<p>Ví dụ tệp <code>.github/CODEOWNERS</code> (thay bằng đội thật của bạn):</p>
<pre><code class="language-text">/app/       @YOUR_ORG/security-champions
/rules/     @YOUR_ORG/security-champions
/tools/     @YOUR_ORG/security-champions
/.github/   @YOUR_ORG/security-champions</code></pre>
<div class="callout danger"><p>CODEOWNERS chọn người duyệt theo <em>đường dẫn</em>, không theo nội dung: nó không thể chỉ gọi champion khi diff (phần thay đổi) có <code>nosemgrep</code>. Vì vậy ví dụ trên bắt mọi thay đổi trong <code>app/</code> phải qua champion; đội đông có thể thấy quá tải và cần thêm một bước CI riêng kiểm phê duyệt khi có dòng <code>REVIEW</code>. Dòng <code>REVIEW</code> nằm trong log của một job xanh rất dễ bị bỏ qua, và tự nó không chặn gì. Các thiết lập GitHub này <strong>chưa chạy trong bài</strong>, và việc bật được trên kho riêng còn tuỳ gói tài khoản. Máy chấm 20 ca cũng không đòi dòng <code>REVIEW</code>.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Làm sau khi đã có lời giải chạy được: phá từng biện pháp để biết nó đỡ cho ca nào. Trước <em>mỗi</em> bước, làm mới bản sao: <code>rm -rf pha &amp;&amp; cp -R loi-giai pha</code>. Đoán ca đỏ rồi mới chạy <code>node 03-cham.mjs pha</code>.</p><ol>
<li>Trong <code>pha/gate.mjs</code>, ở lời gọi đọc <code>rules/rules.json</code>, đổi <code>base</code> thành chữ <code>HEAD</code>.</li>
<li>Thêm <code>f.line</code> vào mảng trong hàm <code>key</code>.</li>
<li>Xoá câu lệnh trừ số đếm (<code>debt.set(...)</code> nằm trong nhánh <code>DEBT</code>), giữ nguyên <code>state = 'DEBT'</code>.</li>
<li>Trong <code>pha/rules.json</code>, đổi <code>sanitizers</code> của luật <code>labflow-path</code> thành mảng rỗng.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 chỉ K14 đỏ, bước 2 chỉ K12 đỏ, bước 3 chỉ K13 đỏ (mỗi bước in <code>KẾT QUẢ: 19/20</code>), bước 4 đỏ K04 và K09 (<code>18/20</code>), và bạn nói được lý do trước khi nhìn mã.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SAST (kiểm bảo mật tĩnh)</span><span class="v">Đọc mã nguồn để tìm lỗi mà không chạy chương trình.</span></div>
<div class="kv"><span class="k">Source / sink (nguồn / đích nguy hiểm)</span><span class="v">Nơi dữ liệu ngoài đi vào / hàm gây hại nếu nhận nó.</span></div>
<div class="kv"><span class="k">Sanitizer (hàm làm sạch)</span><span class="v">Bước mà luật tin là khiến dữ liệu hết nguy hiểm cho một loại đích.</span></div>
<div class="kv"><span class="k">Path traversal (đi ngược thư mục)</span><span class="v">Dùng ../ để đọc tệp ngoài thư mục cho phép.</span></div>
<div class="kv"><span class="k">Baseline (mốc nền)</span><span class="v">Kết quả ở commit gốc, dùng để tách nợ cũ khỏi lỗi mới.</span></div>
<div class="kv"><span class="k">Fingerprint (dấu nhận dạng phát hiện)</span><span class="v">Thứ giúp nhận ra cùng một phát hiện giữa hai phiên bản mã.</span></div>
<div class="kv"><span class="k">SARIF (định dạng báo cáo phân tích tĩnh)</span><span class="v">JSON chuẩn để nhiều công cụ ghi và đọc kết quả.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không kiểm được thì không cho qua.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trước khi tin dấu xanh, chứng minh máy thấy được một lỗi cài sẵn.</li>
<li>Luật phải nói đúng ngôn ngữ của dự án: đúng source, đúng sink, đúng hàm bọc.</li>
<li>Lỗi vượt tầm theo dấu thì thêm một luật cấm hàm nguy hiểm của riêng đội.</li>
<li>Cổng chỉ chặn lỗi mới cần mốc gốc, dấu nhận dạng không dựa số dòng, và đếm số lần.</li>
<li>Luật đến từ commit gốc, cổng hỏng thì đỏ; cái tắt đúng khuôn vẫn cần người khác tác giả duyệt.</li>
<li>SAST không biết ai được làm gì; bài <a href="/courses/devsecops/learn?lessonSlug=dso-3-7-quiz">3.7</a> kiểm tra lại cả chương.</li>
</ul>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Docs</span><span class="lc-sub">Pattern, chế độ taint, test luật và cờ dòng lệnh: đọc trước khi biến luật của lab thành luật thật.</span></span>
</a>
<a class="link-card" href="https://docs.oasis-open.org/sarif/sarif/v2.1.0/sarif-v2.1.0.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">OASIS — SARIF 2.1.0</span><span class="lc-sub">Đặc tả gốc: results, locations, baselineState và suppressions.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-community/attacks/Path_Traversal" target="_blank" rel="noopener">
  <span class="lc-ico">📂</span>
  <span class="lc-body"><span class="lc-title">OWASP — Path Traversal</span><span class="lc-sub">../ và các cách mã hoá thoát khỏi thư mục thế nào, và cách phòng.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — SQL Injection Prevention</span><span class="lc-sub">Truy vấn tham số hoá, danh sách cho phép, và vì sao escape là lựa chọn yếu nhất.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">CVE-2024-23897: đọc tệp tuỳ ý qua CLI.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/path.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — path</span><span class="lc-sub">basename, join, resolve thật sự trả về gì.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.7 — Chapter 3 quiz|||3.7 — Kiểm tra Chương 3",
      slug: "dso-3-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về luồng dữ liệu bẩn, luật Semgrep và cổng chặn, CodeQL với Java, bẫy Spring, tắt cảnh báo và đo precision.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.7 · Quiz</span>
<h2>A static scanner only answers the question its rules ask, about the code it actually read</h2>
<p class="lead">Eight situations from lessons 3.1 to 3.5, in lesson order. You will read a workflow, a rule, a log or a small table and pick the next move. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss. SAST (static application security testing: reading code without running it) is something an intern on a DevOps team may meet in the first week as "the scan job is red, can you look?".</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can follow a value from a source (where outside data enters) to a sink (where it becomes dangerous), and say where a tool loses the trail.</li>
<li>I can tell a ban rule from a taint rule, and narrow a sink so correct calls are not reported.</li>
<li>I can explain which rules a gate reads on a pull request, and who checks the new rules.</li>
<li>I can say what must be compiled for CodeQL to see Java code at all.</li>
<li>I can spot untrusted bytes, expressions and request fields that reach a Spring application.</li>
<li>I can silence one finding narrowly, still list what is hidden, and compute precision (the share of alerts that are real) from a triage log.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">3.1 · How</span><span class="lz-t">Source to sink</span><span class="lz-d">Three lists: sources, sinks, sanitizers (cleaning steps). What is not listed is not seen.</span></div>
<div class="lz-step"><span class="lz-k">3.2 · Semgrep</span><span class="lz-t">Rules and the PR gate</span><span class="lz-d">Ban or taint; block new findings; rules come from the base commit.</span></div>
<div class="lz-step"><span class="lz-k">3.3 · CodeQL</span><span class="lz-t">Database, then queries</span><span class="lz-d">Code that was not extracted cannot be queried; results travel as SARIF.</span></div>
<div class="lz-step"><span class="lz-k">3.4 · Java</span><span class="lz-t">Bytecode and Spring</span><span class="lz-d">Deserialization, SpEL, mass assignment; Actuator lives in configuration.</span></div>
<div class="lz-step"><span class="lz-k">3.5 · Triage</span><span class="lz-t">Silence with an expiry</span><span class="lz-d">One line, one rule ID, owner, reason, date; then measure.</span></div></div>
<table><thead><tr><th>Question</th><th>If you miss it, reread</th></tr></thead><tbody>
<tr><td>1</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">3.1 — How SAST works</a></td></tr>
<tr><td>2–3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2 — Semgrep and your own rules</a></td></tr>
<tr><td>4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">3.3 — CodeQL and code scanning</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">3.4 — Java and Spring pitfalls</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">3.5 — Triage and suppression</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating "make the job green" as the task.</strong> The tempting answers in this chapter all turn red into green without touching the cause: drop a source from a rule, add "|| true", write a bare nosemgrep, ignore a folder, catch the exception. Before choosing, ask two things: can the bad input still do its work, and would the scanner still report the same mistake tomorrow?</p></div>
<div class="note-ct"><p>Take one task back to your own project. cuongthai.com runs on one VPS (a rented virtual server) with Docker Compose, and as described, its CI (the shared server that checks each change) runs only lint and type checks, which do not follow request data into SQL or a shell. A small enough start (a proposal, not a claim that it is done): a few tested Semgrep rules for the dangerous calls the code really makes, in report mode first. A triage ledger with several approval levels can wait until more than one person pushes code or a customer asks for evidence.</p></div>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Semgrep documentation</span><span class="lc-sub">Rule syntax, taint mode and nosemgrep, behind questions 2, 3 and 7.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub code security documentation</span><span class="lc-sub">Code scanning, CodeQL build modes and SARIF, behind question 4.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.7 · Kiểm tra</span>
<h2>Máy quét tĩnh chỉ trả lời câu mà luật của nó hỏi, về phần mã nó thật sự đã đọc</h2>
<p class="lead">Tám tình huống lấy từ bài 3.1 tới 3.5, đúng thứ tự bài. Bạn đọc một workflow (tệp mô tả đường ống), một luật, một log hay vài con số rồi chọn bước tiếp theo. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai. SAST (kiểm thử bảo mật tĩnh: đọc mã mà không chạy) là thứ một intern DevOps (thực tập sinh lo đường ống và vận hành) có thể gặp ngay tuần đầu, dưới dạng "job quét đỏ rồi, xem giúp".</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi lần được một giá trị từ source (nơi dữ liệu người ngoài đi vào) tới sink (nơi nó thành nguy hiểm), và nói được công cụ mất dấu ở đâu.</li>
<li>Tôi phân biệt được luật cấm với luật taint (theo dấu dữ liệu bẩn), và thu hẹp được sink để lời gọi đúng không bị báo.</li>
<li>Tôi giải thích được cổng trên pull request (yêu cầu gộp mã) đọc luật ở đâu, và ai kiểm bộ luật mới.</li>
<li>Tôi nói được cái gì phải được biên dịch thì CodeQL mới thấy mã Java.</li>
<li>Tôi nhận ra byte, biểu thức và trường request không đáng tin đi vào một ứng dụng Spring.</li>
<li>Tôi tắt được đúng một phát hiện, vẫn liệt kê được thứ đang bị che, và tính được precision (tỉ lệ cảnh báo là lỗi thật) từ sổ phân loại.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">3.1 · Cách máy nghĩ</span><span class="lz-t">Từ source tới sink</span><span class="lz-d">Ba danh sách: source, sink, sanitizer (bước làm sạch). Không khai thì máy không thấy.</span></div>
<div class="lz-step"><span class="lz-k">3.2 · Semgrep</span><span class="lz-t">Luật và cổng PR</span><span class="lz-d">Luật cấm hay taint; chặn lỗi mới; luật lấy từ commit gốc.</span></div>
<div class="lz-step"><span class="lz-k">3.3 · CodeQL</span><span class="lz-t">Dựng CSDL rồi mới hỏi</span><span class="lz-d">Mã không được trích thì không hỏi được; kết quả mang đi dưới dạng SARIF.</span></div>
<div class="lz-step"><span class="lz-k">3.4 · Java</span><span class="lz-t">Bytecode và Spring</span><span class="lz-d">Giải tuần tự hoá, SpEL, gán hàng loạt; Actuator nằm ở cấu hình.</span></div>
<div class="lz-step"><span class="lz-k">3.5 · Phân loại</span><span class="lz-t">Tắt có hạn</span><span class="lz-d">Một dòng, một ID luật, người nhận, lý do, ngày; rồi đo.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">3.1 — SAST hoạt động thế nào</a></td></tr>
<tr><td>2–3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2 — Semgrep và quy tắc tự viết</a></td></tr>
<tr><td>4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">3.3 — CodeQL và code scanning</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-4-java">3.4 — Java và các bẫy của Spring</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">3.5 — Phân loại và tắt cảnh báo</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng việc được giao là "làm cho job xanh".</strong> Các phương án hấp dẫn của chương này đều đổi đỏ thành xanh mà không chạm vào nguyên nhân: bỏ một source khỏi luật, thêm "|| true", viết nosemgrep trần, bỏ qua một thư mục, bắt ngoại lệ. Trước khi chọn, hỏi hai câu: dữ liệu xấu còn làm được việc của nó không, và ngày mai máy quét có còn báo đúng lỗi đó không?</p></div>
<div class="note-ct"><p>Mang một việc về dự án của bạn. cuongthai.com chạy trên một VPS (máy chủ ảo thuê) bằng Docker Compose, và theo mô tả hiện trạng, CI (máy chủ chung tự kiểm mỗi thay đổi) chỉ chạy lint và kiểm kiểu — hai bước này không lần theo dữ liệu từ request tới SQL hay shell. Khởi đầu vừa sức (đề xuất, không khẳng định đã làm): vài luật Semgrep có test cho những lời gọi nguy hiểm mà mã thật sự dùng, chạy chế độ chỉ báo trước. Sổ phân loại nhiều tầng duyệt để tới khi có hơn một người đẩy mã, hoặc khách đòi bằng chứng.</p></div>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Semgrep</span><span class="lc-sub">Cú pháp luật, chế độ taint và nosemgrep, đứng sau câu 2, 3 và 7.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu bảo mật mã của GitHub</span><span class="lc-sub">Code scanning, chế độ build của CodeQL và SARIF, đứng sau câu 4.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Step \"save\" receives the pull request title through env and writes it to a step output. The next step is: run: echo \"${{ steps.save.outputs.title }}\". actionlint 1.7.12 exits 0. How do you assess this workflow?|||Step \"save\" nhận tiêu đề pull request qua env rồi ghi ra step output (giá trị một bước trao cho bước sau). Bước kế tiếp là: run: echo \"${{ steps.save.outputs.title }}\". actionlint 1.7.12 thoát mã 0. Bạn đánh giá workflow này thế nào?",
            "options": [
              "Safe: the title already went through env once, so the shell now treats it as data|||An toàn: tiêu đề đã đi qua env một lần, nên từ đó shell coi nó chỉ là dữ liệu",
              "Still injectable: pass the output through env to the last step and use \"$SAVED\"|||Vẫn tiêm lệnh được: đưa output qua env của bước cuối rồi dùng \"$SAVED\" trong run",
              "Safe: actionlint reports untrusted values in run blocks, and it reported none|||An toàn: actionlint có báo giá trị không tin được trong khối run, mà ở đây nó im",
              "Still injectable: wrap the expression in single quotes so the shell cannot run it|||Vẫn tiêm lệnh được: bọc biểu thức trong nháy đơn để shell không thể chạy được nó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The expression is replaced by text inside the script before the shell starts, so the title is still read as shell code; the taint was only lost by the tool at the intermediate step (on the authoring machine, actionlint exited 0). Passing the value through env in the step that uses it fixes it. \"It already went through env once\" is tempting and wrong: env protects only the step that reads the variable as \"$NAME\". Single quotes are closed by a title that contains a quote. Review lesson 3.1.|||Biểu thức được thay thành chữ ngay trong script trước khi shell chạy, nên tiêu đề vẫn bị đọc như mã shell; công cụ chỉ mất dấu ở bước trung gian (trên máy soạn actionlint thoát mã 0). Đưa giá trị qua env ngay ở bước dùng nó mới vá được. \"Đã qua env một lần\" hấp dẫn nhất nhưng SAI: env chỉ bảo vệ bước đọc biến dưới dạng \"$TÊN\". Nháy đơn thì bị một tiêu đề có chứa dấu nháy đóng lại. Xem lại bài 3.1."
          },
          {
            "question": "A Semgrep taint rule has sources req.query and the sink $DB.$queryRawUnsafe($SQL, ...). It reports this line, where the value is sent as a parameter: prisma.$queryRawUnsafe('SELECT id FROM loans WHERE item = $1', req.query.name). Which change to the rule is right?|||Một luật taint (theo dấu dữ liệu bẩn) của Semgrep có source (nguồn dữ liệu bẩn) là req.query và sink (đích nguy hiểm) là $DB.$queryRawUnsafe($SQL, ...). Nó báo dòng này, nơi giá trị được gửi làm tham số: prisma.$queryRawUnsafe('SELECT id FROM loans WHERE item = $1', req.query.name). Sửa luật thế nào cho đúng?",
            "options": [
              "Remove req.query from pattern-sources, because here it is only a bound value|||Bỏ req.query khỏi pattern-sources, vì ở đây nó chỉ là giá trị đã được gắn",
              "Declare $queryRawUnsafe a sanitizer, because it accepts bound parameters|||Khai $queryRawUnsafe là sanitizer, vì hàm này có nhận tham số gắn riêng",
              "Lower the severity to LOW, so that correct calls no longer worry reviewers|||Hạ severity xuống LOW, để các lời gọi đúng cách không làm người duyệt lo",
              "Add focus-metavariable: $SQL to the sink, so only the SQL text is the target|||Thêm focus-metavariable: $SQL vào sink, để chỉ đoạn chữ SQL bị tính là đích"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Without focus-metavariable the whole call is the sink, so a request value in any argument is reported. Focusing on $SQL keeps the report for text glued into the query and drops it for bound parameters. Removing the source is the tempting shortcut and is wrong: the rule then stays silent on the concatenated query too. Keep an ok: case and a ruleid: case in the rule test. Review lesson 3.2.|||Không có focus-metavariable thì cả lời gọi là sink, nên dữ liệu request ở đối số nào cũng bị báo. Thu tiêu điểm vào $SQL thì chuỗi ghép vào câu lệnh vẫn bị báo, còn tham số gắn riêng thì không. \"Bỏ source đi\" hấp dẫn nhưng SAI: khi đó luật im luôn cả với câu truy vấn nối chuỗi. Giữ một ca ok: và một ca ruleid: trong tệp test của luật. Xem lại bài 3.2."
          },
          {
            "question": "The gate reads its Semgrep rules from the base commit. PR A edits a warn rule file and breaks its YAML; the gate is green and it is merged. From then on every PR, even a README fix, ends with \"GATE: ERROR (warn scan exit 5)\". What should have stopped PR A?|||Cổng đọc luật Semgrep từ commit gốc. PR A sửa một tệp luật cảnh báo và làm hỏng YAML của nó; cổng xanh và PR được gộp. Từ đó mọi PR, kể cả sửa README, đều kết thúc bằng \"GATE: ERROR (warn scan exit 5)\". Lẽ ra cái gì phải chặn PR A?",
            "options": [
              "A second required job that validates and tests the rules on the PR branch|||Một job bắt buộc thứ hai, kiểm cú pháp và test bộ luật của chính nhánh PR",
              "Reading the gate rules from the PR branch, so that broken rules fail at once|||Cho cổng đọc luật từ nhánh PR, để luật hỏng làm đỏ ngay trong PR đó",
              "Adding \"|| true\" to the warn scan, so a bad rule cannot turn the gate red|||Thêm \"|| true\" vào lượt quét cảnh báo, để một luật hỏng không làm cổng đỏ",
              "Running a full scan every week, so that broken rule files are noticed in time|||Quét toàn bộ mỗi tuần một lần, để tệp luật bị hỏng được phát hiện kịp lúc"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The two jobs answer different questions: the gate asks whether new code breaks the rules in force; a rules check asks whether the rules still load and pass their tests if this PR is merged. Reading the gate rules from the PR branch is tempting, but then a PR can delete or loosen the rules that judge it. \"|| true\" swallows the error and leaves no warn scan. A weekly scan finds it only after the merge. Review lesson 3.2.|||Hai job trả lời hai câu khác nhau: cổng hỏi mã mới có vi phạm luật đang hiệu lực không; job kiểm luật hỏi nếu gộp PR này thì bộ luật còn đọc được và qua test không. \"Đọc luật từ nhánh PR\" hấp dẫn nhưng SAI: khi đó PR tự xoá hay nới được luật đang chấm nó. \"|| true\" nuốt lỗi và coi như mất lượt cảnh báo. Quét hằng tuần chỉ thấy sau khi đã gộp. Xem lại bài 3.2."
          },
          {
            "question": "A CodeQL job for a Java service uses build-mode: manual. The build step between init and analyze finishes in seconds, saying everything is already up to date. Then the job fails with \"No source code was seen during the build\". What do you change?|||Một job CodeQL cho dịch vụ Java dùng build-mode: manual. Bước build nằm giữa init và analyze xong sau vài giây, báo mọi thứ đã mới nhất. Rồi job hỏng với \"No source code was seen during the build\" (không thấy mã nguồn nào lúc build). Bạn sửa gì?",
            "options": [
              "Switch to the security-extended suite, so more queries can find the source files|||Đổi sang bộ security-extended, để có thêm truy vấn tìm ra các tệp nguồn",
              "Raise timeout-minutes, because the analysis stopped before reading the whole code|||Tăng timeout-minutes, vì phân tích đã dừng trước khi đọc hết toàn bộ mã",
              "Make that step compile from clean, so that the compiler really processes the code|||Cho bước đó biên dịch sạch từ đầu, để trình biên dịch thật sự xử lý mã",
              "Add the build output folder to paths-ignore, so old class files are skipped|||Thêm thư mục kết quả build vào paths-ignore, để bỏ qua các tệp class cũ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "With a manual build, CodeQL watches the compiler. If earlier output is reused and nothing is compiled, nothing enters the code database. A clean compile (for Maven: mvn clean compile) between init and analyze fixes this; caching downloaded libraries is still fine. A bigger query suite is tempting but only asks more questions of an empty database. Review lesson 3.3.|||Với build thủ công, CodeQL đứng xem trình biên dịch làm việc. Nếu kết quả cũ được dùng lại và không biên dịch gì thì không có gì vào cơ sở dữ liệu mã. Biên dịch sạch (với Maven: mvn clean compile) giữa init và analyze là cách sửa; cache thư viện đã tải thì vẫn được. \"Đổi bộ truy vấn rộng hơn\" hấp dẫn nhưng SAI: chỉ là hỏi thêm câu trên một cơ sở dữ liệu rỗng. Xem lại bài 3.3."
          },
          {
            "question": "A Spring controller takes \"@RequestBody User body\" (User is a JPA entity). A teammate added an @InitBinder calling setAllowedFields(\"name\", \"phone\"). A JSON request with \"role\": \"ADMIN\" still changes the role. What is the right fix?|||Một controller Spring nhận \"@RequestBody User body\" (User là entity JPA, lớp ánh xạ thẳng xuống bảng). Bạn cùng nhóm đã thêm @InitBinder gọi setAllowedFields(\"name\", \"phone\"). Request JSON có \"role\": \"ADMIN\" vẫn đổi được vai trò. Vá thế nào cho đúng?",
            "options": [
              "Add setDisallowedFields(\"role\") in the same binder, to name the field to refuse|||Thêm setDisallowedFields(\"role\") vào binder đó, để chỉ đích danh trường bị cấm",
              "Remove the role input from the web form, so users can no longer send that field|||Bỏ ô role khỏi form trên giao diện, để người dùng hết đường gửi trường đó lên",
              "Add Find Security Bugs to the build, which rejects this request while it runs|||Thêm Find Security Bugs vào build, công cụ này sẽ từ chối request lúc đang chạy",
              "Accept a DTO with only name and phone, and add a test that sends role ADMIN|||Nhận một DTO chỉ có name và phone, kèm một test gửi thử role là ADMIN"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "setAllowedFields applies to data binding from query or form parameters; a JSON body read into @RequestBody is filled by Jackson, so the binder never sees it. A DTO (an object holding only the allowed fields) closes the door, and the test checks both that the name changed and that the role did not. A deny list on the same binder is tempting and is wrong for the same reason. A static scanner reads code before it runs and blocks no request. Review lesson 3.4.|||setAllowedFields chỉ áp cho data binding (khung tự đổ tham số vào đối tượng) từ query hoặc form; JSON vào @RequestBody do Jackson đổ, binder không hề thấy. DTO (đối tượng chỉ chứa trường được phép) đóng được cửa, còn test phải kiểm cả hai: tên đã đổi và vai trò không đổi. \"Thêm danh sách cấm vào binder\" hấp dẫn nhưng SAI vì cùng lý do đó. Máy quét tĩnh đọc mã trước khi chạy, không chặn request nào. Xem lại bài 3.4."
          },
          {
            "question": "An endpoint does \"(Booking) in.readObject()\" on bytes sent by clients. A test with a crafted body logs \"CleanupTask.readObject ran\" and then ClassCastException. A teammate says the attack was blocked by the cast. What is the right response?|||Một endpoint (địa chỉ API) làm \"(Booking) in.readObject()\" trên byte do client gửi. Thử bằng body tự chế, log in \"CleanupTask.readObject chạy\" rồi tới ClassCastException (ép kiểu hỏng). Bạn cùng nhóm nói phép ép kiểu đã chặn được tấn công. Phản hồi thế nào cho đúng?",
            "options": [
              "Agree, and catch ClassCastException so that the endpoint answers with status 400|||Đồng ý, và bắt ClassCastException để endpoint trả về mã 400 cho gọn gàng",
              "Disagree: the code already ran; read JSON into a record instead of Java objects|||Không đồng ý: mã đã chạy rồi; đọc JSON vào một record thay vì đối tượng Java",
              "Agree, but also check the Content-Type header before calling readObject on it|||Đồng ý, nhưng kiểm thêm header Content-Type trước khi gọi readObject trên đó",
              "Disagree: move the cast into its own method so that it runs before readObject|||Không đồng ý: tách phép ép kiểu ra hàm riêng để nó chạy trước cả readObject"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The class named in the bytes is chosen by the sender, and its readObject runs while the object is being built, before any cast. Reading JSON into a specific record removes that choice. If an old system must keep the format, add an allow-list ObjectInputFilter ending in !*, which narrows the door without making it safe. Catching the exception is tempting and changes only the response; the side effect has happened. A cast cannot run before the object exists. Review lesson 3.4.|||Tên lớp trong byte do người gửi chọn, và readObject của lớp đó chạy trong lúc dựng đối tượng, trước mọi phép ép kiểu. Đọc JSON vào một record cụ thể thì người gửi hết quyền chọn lớp. Hệ thống cũ buộc phải giữ định dạng thì đặt ObjectInputFilter kiểu danh sách cho phép, kết thúc bằng !*; nó thu hẹp cửa chứ không làm an toàn. \"Bắt ngoại lệ rồi trả 400\" hấp dẫn nhưng SAI: chỉ đổi câu trả lời, tác dụng phụ đã xảy ra. Không thể ép kiểu khi đối tượng chưa có. Xem lại bài 3.4."
          },
          {
            "question": "The PR gate stays silent on one line thanks to a reviewed comment, \"// nosemgrep: labflow-no-raw-unsafe\". The team wants the weekly scan to also list the findings that such comments are hiding. What do you do?|||Cổng PR im lặng ở một dòng nhờ chú thích đã được duyệt \"// nosemgrep: labflow-no-raw-unsafe\". Nhóm muốn lượt quét hằng tuần liệt kê cả những phát hiện đang bị các chú thích kiểu này che. Bạn làm gì?",
            "options": [
              "Delete every nosemgrep comment from the code, so that nothing stays hidden|||Xoá hết chú thích nosemgrep trong mã, để không còn phát hiện nào bị che đi",
              "Change each comment to a bare \"// nosemgrep\", so that both runs read it alike|||Đổi mỗi chú thích thành \"// nosemgrep\" trần, để hai lượt cùng đọc như nhau",
              "Add --disable-nosem to the weekly scan, and leave the PR gate as it is today|||Thêm --disable-nosem vào lượt quét hằng tuần, và giữ nguyên lệnh của cổng PR",
              "Only add --no-rewrite-rule-ids to the weekly scan, so that rule IDs stay short|||Chỉ thêm --no-rewrite-rule-ids vào lượt quét hằng tuần, để ID luật giữ dạng ngắn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "--disable-nosem tells that one run not to obey the comments, so hidden findings are listed while the PR gate keeps honouring the reviewed exception. Adding only --no-rewrite-rule-ids is the tempting mistake: it changes the ID that is printed, not whether a comment is obeyed, and the short ID matches with or without it. A bare nosemgrep hides even more, and deleting the comments turns the gate red again on reviewed lines. Files excluded by .semgrepignore stay unscanned either way. Review lesson 3.5.|||--disable-nosem bảo riêng lượt đó đừng nghe chú thích, nên phát hiện bị che hiện ra, còn cổng PR vẫn tôn trọng ngoại lệ đã duyệt. \"Chỉ thêm --no-rewrite-rule-ids\" hấp dẫn nhất nhưng SAI: cờ này đổi ID được in ra, không đổi chuyện chú thích có được nghe hay không, và ID ngắn khớp dù có hay không có cờ. nosemgrep trần còn che rộng hơn, còn xoá chú thích làm cổng đỏ lại ở những dòng đã duyệt. Tệp bị .semgrepignore loại thì cách nào cũng không được quét. Xem lại bài 3.5."
          },
          {
            "question": "The triage log of one rule has 20 alerts: 4 fixed, 2 accepted-risk, 6 false-positive, 3 no-action (closed, test code) and 5 still open. Which report on precision and recall is correct?|||Sổ phân loại (triage log) của một luật có 20 cảnh báo: 4 fixed (đã sửa), 2 accepted-risk (chấp nhận rủi ro), 6 false-positive (báo giả), 3 no-action (đóng không làm gì, mã test) và 5 còn open (treo). Báo cáo nào đúng về precision (tỉ lệ báo đúng) và recall (độ phủ)?",
            "options": [
              "Precision is 6 of 12, so 50%; this log alone cannot tell us the recall|||Precision là 6 trên 12, tức 50%; chỉ từ sổ này chưa tính được recall",
              "Precision is 4 of 20, so 20%, because only fixed alerts count as real ones|||Precision là 4 trên 20, tức 20%, vì chỉ cảnh báo đã sửa mới là lỗi thật",
              "Recall is 6 of 12, so 50%, meaning the rule catches half of the real bugs|||Recall là 6 trên 12, tức 50%, nghĩa là luật bắt được một nửa số lỗi thật",
              "Precision is 6 of 20, so 30%, because open alerts are not proven to be real|||Precision là 6 trên 20, tức 30%, vì cảnh báo còn treo chưa chứng minh là thật"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Precision = real / (real + false). Accepted risk is a real bug, so real = 4 + 2 = 6; false = 6; open and no-action stay out of the fraction. Recall (how many existing bugs are caught) needs the missed bugs, and a missed bug raises no alert. Calling the 50% recall or \"true positive rate\" is the tempting mistake. The formula follows the convention taught in lesson 3.5.|||Precision (tỉ lệ báo đúng) = đúng / (đúng + giả). Chấp nhận rủi ro vẫn là lỗi thật nên đúng = 4 + 2 = 6; giả = 6; cảnh báo treo và no-action không vào phân số. Recall (độ phủ: bắt được bao nhiêu trong số lỗi có thật) cần biết lỗi bị sót, mà lỗi sót không sinh cảnh báo. Gọi 50% đó là recall là cái sai hấp dẫn nhất. Công thức theo quy ước đã dạy ở bài 3.5."
          }
        ]
      },
    },
  ],
};
