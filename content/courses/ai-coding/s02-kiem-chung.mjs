/**
 * Chương 2 — Kiểm chứng code AI viết (khoá ai-coding). Bài đã soạn; ghép theo slug vào khung() trong ai-coding.mjs.
 * Kết quả lệnh = chạy thật trên repo lab datlich, Node 22.23.3 · git 2.51.1 · npm 10.9.9 · gitleaks 8.30.1, ngày 27/12/2026.
 * Đoạn "AI trả lời" và các diff mang lỗi do người soạn viết làm ví dụ minh hoạ, không gọi mô hình nào.
 */
import G02_1 from './giang/aic-02-1.mjs';
import G02_2 from './giang/aic-02-2.mjs';
import G02_3 from './giang/aic-02-3.mjs';
import G02_4 from './giang/aic-02-4.mjs';
import G02_5 from './giang/aic-02-5.mjs';

export default {
  lessons: [
    {
      title: "2.1 — Reviewing AI code like a senior|||2.1 — Review code AI như một senior",
      slug: "ai-2-1-review",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc một bản diff AI có 7/7 test xanh mà vẫn mang bốn lỗi thật: thừa, đoán, nuốt lỗi, sửa lan. Thứ tự đọc từ tổng quan tới từng dòng, biến nghi ngờ thành test, và checklist review dùng cho đồ án.",
      content: `
${G02_1}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1</span>
<h2>Review AI code like a senior: green tests do not mean done</h2>
<p class="lead">The AI has just finished a feature. It even added a test, and every test is green. In this lesson you read exactly such a change and find four real bugs in it. You leave with a fixed order for reading a diff, four "smells" that are common in AI code, and a checklist you can use on your project today.</p>

<h3>Goals</h3>
<ul>
<li>Read a diff in order: the overview first, then line by line.</li>
<li>Recognise four smells: <strong>excess</strong>, <strong>guessing</strong>, <strong>swallowed errors</strong> and <strong>scope creep</strong>.</li>
<li>Turn a doubt into a test that runs, instead of arguing from a feeling.</li>
</ul>

<h3>Why AI code needs a closer read</h3>
<p>When you were learning, wrong code usually looked wrong: messy names, broken indentation. AI code almost always looks tidy, with sensible names and even comments. That appearance says nothing about whether it is correct. You have lost a familiar warning sign, so you need an ordered way of reading to replace it.</p>
<p>A <strong>diff</strong> is the list of lines added (<code>+</code>) and removed (<code>-</code>) between two versions. A <strong>review</strong> is reading that diff to decide whether to accept it. Whoever accepts it is responsible for it. When your lecturer asks "why is this line here?", "the AI wrote it" does not answer the question.</p>

<h3>The repo for this chapter</h3>
<p>The <code>datlich</code> you built in <a href="/courses/ai-coding/learn?lessonSlug=ai-0-3-du-an-lab">lesson 0.3</a> and changed in chapter 1 keeps almost everything in <code>src/server.mjs</code>. Chapter 2 uses another version of the same application: the same clash rule, but split into layers like a Spring Boot project, plus a simulated login, a day field and a length limit.</p>
<p><strong>Where to start:</strong> make a new folder, for example <code>datlich-tang</code>, next to the old repo. The old repo stays untouched. Every lesson in chapter 2, and lessons 3.2 and 3.3, starts from exactly the files printed below. You need Node 22 and no packages. Names in the code are Vietnamese: <code>phong</code> = room, <code>nguoiDat</code> = person who booked, <code>ngay</code> = day, <code>batDau</code>/<code>ketThuc</code> = start/end in minutes, <code>datLich</code> = book, <code>doiGio</code> = change time. Create <code>package.json</code> with <code>"type": "module"</code> and the script <code>"test": "node --test"</code>, then these files.</p>
<p><code>src/lich.mjs</code>: the rules about time.</p>
<pre><code class="language-javascript">// Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối đa 120 phút.
export const TOI_DA_PHUT = 120;
export function trungLich(a, b) {
  return a.batDau &lt; b.ketThuc &amp;&amp; b.batDau &lt; a.ketThuc;
}</code></pre>
<p><code>src/kho.mjs</code>: where data lives. In your project this is the repository layer and PostgreSQL.</p>
<pre><code class="language-javascript">// Kho lịch trong bộ nhớ. Mỗi lịch: { id, phong, nguoiDat, ngay, batDau, ketThuc }
let ds = [];
let soMoi = 1;
export const xoaHet = () =&gt; { ds = []; soMoi = 1; };
export const tatCa = () =&gt; ds.slice();
export const timTheoId = (id) =&gt; ds.find((l) =&gt; l.id === id);
export function them(lich) {
  const moi = { id: soMoi++, ...lich };
  ds.push(moi);
  return moi;
}</code></pre>
<p><code>src/dich-vu.mjs</code>: business rules. In Spring Boot this is the service class.</p>
<pre><code class="language-javascript">import { TOI_DA_PHUT, trungLich } from './lich.mjs';
import { tatCa, them } from './kho.mjs';

export class LoiNghiepVu extends Error {
  constructor(ma, trangThai) { super(ma); this.ma = ma; this.trangThai = trangThai; }
}

export function kiemGio({ batDau, ketThuc }) {
  if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
  if (ketThuc - batDau &gt; TOI_DA_PHUT) throw new LoiNghiepVu('QUA_DAI', 400);
}

export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
  const lich = { phong, nguoiDat, ngay, batDau, ketThuc };
  kiemGio(lich);
  const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));
  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
  return them(lich);
}</code></pre>
<p><code>src/api.mjs</code>: receives HTTP requests. In Spring Boot this is the controller.</p>
<pre><code class="language-javascript">import { createServer } from 'node:http';
import { datLich, LoiNghiepVu } from './dich-vu.mjs';

// Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };

async function docBody(req) {
  let s = '';
  for await (const mau of req) s += mau;
  return s ? JSON.parse(s) : {};
}

export const server = createServer(async (req, res) =&gt; {
  const tra = (ma, duLieu) =&gt; {
    res.writeHead(ma, { 'content-type': 'application/json' });
    res.end(JSON.stringify(duLieu));
  };
  try {
    const nguoi = PHIEN[(req.headers.authorization ?? '').replace('Bearer ', '')];
    if (!nguoi) return tra(401, { loi: 'CHUA_DANG_NHAP' });
    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
      const body = await docBody(req);
      return tra(201, datLich({ ...body, nguoiDat: nguoi }));
    }
    return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
  } catch (e) {
    if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
    console.error(e);
    return tra(500, { loi: 'LOI_MAY_CHU' });
  }
});</code></pre>
<p><code>test/dat-lich.test.mjs</code>, next to <code>test/lich.test.mjs</code> copied unchanged from lesson 0.3 (three tests about clashes).</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich } from '../src/dich-vu.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };
beforeEach(xoaHet);

test('đặt lịch hợp lệ thì được lưu', () =&gt; {
  assert.equal(datLich(mau).id, 1);
  assert.equal(tatCa().length, 1);
});
test('trùng giờ cùng phòng thì bị từ chối', () =&gt; {
  datLich(mau);
  assert.throws(() =&gt; datLich({ ...mau, nguoiDat: 'binh' }), { ma: 'TRUNG_GIO' });
});
test('cùng giờ khác phòng thì được', () =&gt; {
  datLich(mau);
  assert.equal(datLich({ ...mau, phong: 'B2' }).id, 2);
});</code></pre>
<p>Save this point in git and name it: <code>git init</code>, <code>git add -A</code>, <code>git commit -m "goc"</code>, <code>git tag goc</code>. To keep output short, type this function once in your terminal (Git Bash on Windows):</p>
<pre><code class="language-bash">kiem() { npm test 2&gt;&amp;1 | grep -E '^(not ok|ok|# (tests|pass|fail))'; }</code></pre>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - 9h-11h và 10h-12h: trùng
ok 5 - 9h-10h và 13h-14h: không trùng
ok 6 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 6
# pass 6
# fail 0</div>

<h3>The task, and what the AI handed in</h3>
<p>The task: <em>"Add changing the time of an existing booking through PATCH /lich/:id. Only the person who booked may change it. Keep every existing rule."</em> The change below is an <strong>illustration</strong>: the author wrote it around common mistakes, it is not copied from a particular model. Every command output is real.</p>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - đổi giờ thành công
ok 5 - 9h-11h và 10h-12h: trùng
ok 6 - 9h-10h và 13h-14h: không trùng
ok 7 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 7
# pass 7
# fail 0
$ git diff --stat goc
 src/api.mjs           |  6 +++++-
 src/dich-vu.mjs       | 20 +++++++++++++++++++-
 src/ghi-log.mjs       |  6 ++++++
 src/lich.mjs          |  4 ++--
 test/doi-gio.test.mjs | 12 ++++++++++++
 5 files changed, 44 insertions(+), 4 deletions(-)</div>
<p>Seven green tests. Many people would accept at this point. We keep reading.</p>

<h3>Step 1: read the overview before the code</h3>
<p><code>git diff --stat goc</code> above shows which files changed and by how much. Put it next to the task and ask: <em>does this task need that file?</em></p>
<ul>
<li><code>api.mjs</code>, <code>dich-vu.mjs</code>, <code>doi-gio.test.mjs</code>: yes.</li>
<li><code>ghi-log.mjs</code>: a new file nobody asked for. Suspicion: <strong>excess</strong>.</li>
<li><code>lich.mjs</code>: the rules about time. The task says keep every rule, so why did this file change? Suspicion: <strong>scope creep</strong>.</li>
</ul>
<p>It took ten seconds and you already have two questions without reading any code. That is why the overview comes first.</p>

<h3>Step 2: read line by line and ask why</h3>
<div class="out">$ git diff goc -- src/dich-vu.mjs src/lich.mjs src/api.mjs
diff --git a/src/api.mjs b/src/api.mjs
index b2a9be4..d7eb2a8 100644
--- a/src/api.mjs
+++ b/src/api.mjs
@@ -1,5 +1,5 @@
 import { createServer } from 'node:http';
-import { datLich, LoiNghiepVu } from './dich-vu.mjs';
+import { datLich, doiGio, LoiNghiepVu } from './dich-vu.mjs';
 
 // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
 const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };
@@ -22,6 +22,10 @@ export const server = createServer(async (req, res) =&gt; {
       const body = await docBody(req);
       return tra(201, datLich({ ...body, nguoiDat: nguoi }));
     }
+    if (req.method === 'PATCH' &amp;&amp; req.url.startsWith('/lich/')) {
+      const { batDau, ketThuc } = await docBody(req);
+      return tra(200, doiGio(Number(req.url.slice(6)), nguoi, batDau, ketThuc));
+    }
     return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
   } catch (e) {
     if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..9ca08c8 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -1,5 +1,6 @@
 import { TOI_DA_PHUT, trungLich } from './lich.mjs';
-import { tatCa, them } from './kho.mjs';
+import { tatCa, them, timTheoId } from './kho.mjs';
+import { ghiLog } from './ghi-log.mjs';
 
 export class LoiNghiepVu extends Error {
   constructor(ma, trangThai) { super(ma); this.ma = ma; this.trangThai = trangThai; }
@@ -17,3 +18,20 @@ export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
   if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
   return them(lich);
 }
+
+export function doiGio(id, nguoiYeuCau, batDau, ketThuc) {
+  try {
+    const lich = timTheoId(id);
+    if (lich.nguoiDat !== nguoiYeuCau) throw new LoiNghiepVu('KHONG_PHAI_CHU', 403);
+    kiemGio({ batDau, ketThuc });
+    const trung = tatCa().some((l) =&gt; l.id !== id &amp;&amp; l.phongId === lich.phongId
+      &amp;&amp; l.ngay === lich.ngay &amp;&amp; trungLich(l, { batDau, ketThuc }));
+    if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
+    lich.batDau = batDau;
+    lich.ketThuc = ketThuc;
+    return lich;
+  } catch (e) {
+    ghiLog('error', 'doiGio', e.message);
+    return null;
+  }
+}
diff --git a/src/lich.mjs b/src/lich.mjs
index 3d190c6..ef85c0e 100644
--- a/src/lich.mjs
+++ b/src/lich.mjs
@@ -1,5 +1,5 @@
-// Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối đa 120 phút.
-export const TOI_DA_PHUT = 120;
+// Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối đa 180 phút.
+export const TOI_DA_PHUT = 180;
 export function trungLich(a, b) {
   return a.batDau &lt; b.ketThuc &amp;&amp; b.batDau &lt; a.ketThuc;
 }</div>
<p>Go slowly. For every <code>+</code> line, try to say why it has to be there, and mark the ones you cannot explain. Four places deserve a stop.</p>
<p><strong>Guessing.</strong> The line <code>l.phongId === lich.phongId</code>. Open <code>kho.mjs</code>: a booking has a field <code>phong</code>, there is no <code>phongId</code>. The AI guessed a name that is common elsewhere. JavaScript does not complain about reading a missing field, it returns <code>undefined</code>. And <code>undefined === undefined</code> is true, so every room counts as the same room.</p>
<p><strong>Swallowed errors.</strong> The <code>catch</code> block catches everything and returns <code>null</code>. All the business errors thrown above it die here. The API layer receives <code>null</code> and believes the call succeeded.</p>
<p><strong>Excess.</strong> <code>ghi-log.mjs</code> builds a whole levelled logger. Worse, it prints nothing unless you set the variable <code>MUC_LOG</code>. The error is swallowed and leaves no trace.</p>
<pre><code class="language-javascript">const MUC = { debug: 0, info: 1, warn: 2, error: 3 };
const mucHienTai = MUC[process.env.MUC_LOG ?? 'silent'] ?? 99;
export function ghiLog(muc, noi, thongBao) {
  if (MUC[muc] &lt; mucHienTai) return;
  console.log(JSON.stringify({ muc, noi, thongBao, luc: new Date().toISOString() }));
}</code></pre>
<p><strong>Scope creep.</strong> The 120-minute limit became 180, and the comment was changed to match. This changes a rule of the application that nobody decided to change. Because comment and code agree, the next reader of that file will notice nothing odd.</p>

<h3>Step 3: turn doubts into tests</h3>
<p>You have four doubts. Do not ask the AI "are you sure?", because it may agree with you whether you are right or wrong. Write each doubt as a test in <code>test/doi-gio.review.test.mjs</code>. The names say, in order: a busy slot in another room must not block the change; a missing booking must report an error; another person must be refused; the old 120-minute rule still holds.</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich, doiGio, kiemGio } from '../src/dich-vu.mjs';
import { xoaHet, timTheoId } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };
beforeEach(xoaHet);

test('phòng khác bận 10h-11h không cản việc đổi giờ ở A1', () =&gt; {
  datLich(mau);
  datLich({ ...mau, phong: 'B2', batDau: 600, ketThuc: 660 });
  doiGio(1, 'an', 600, 660);
  assert.equal(timTheoId(1).batDau, 600);
});
test('lịch không tồn tại: báo KHONG_TIM_THAY', () =&gt; {
  assert.throws(() =&gt; doiGio(99, 'an', 600, 660), { ma: 'KHONG_TIM_THAY' });
});
test('người khác đổi giờ: báo KHONG_PHAI_CHU', () =&gt; {
  datLich(mau);
  assert.throws(() =&gt; doiGio(1, 'binh', 600, 660), { ma: 'KHONG_PHAI_CHU' });
});
test('luật cũ còn nguyên: 121 phút là quá dài', () =&gt; {
  assert.throws(() =&gt; kiemGio({ batDau: 540, ketThuc: 661 }), { ma: 'QUA_DAI' });
});</code></pre>
<div class="out">$ node --test test/doi-gio.review.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - phòng khác bận 10h-11h không cản việc đổi giờ ở A1
not ok 2 - lịch không tồn tại: báo KHONG_TIM_THAY
not ok 3 - người khác đổi giờ: báo KHONG_PHAI_CHU
not ok 4 - luật cũ còn nguyên: 121 phút là quá dài
# tests 4
# pass 0
# fail 4</div>
<p>Four out of four are red. This is the only test the AI handed in:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich, doiGio } from '../src/dich-vu.mjs';
import { xoaHet } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };
beforeEach(xoaHet);

test('đổi giờ thành công', () =&gt; {
  datLich(mau);
  assert.equal(doiGio(1, 'an', 600, 660).batDau, 600);
});</code></pre>
<p>It tried <strong>one booking, one room, one person and a valid time</strong>. It checked the case everyone thinks of first. Now try it over HTTP to see what a user would get. Save <code>thu-api.mjs</code>:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const goc = 'http://localhost:' + server.address().port;
const headers = { authorization: 'Bearer phien-an' };
const r = await fetch(goc + '/lich/99', { method: 'PATCH', headers, body: JSON.stringify({ batDau: 600, ketThuc: 660 }) });
console.log('PATCH /lich/99 -&gt;', r.status, await r.text());
server.close();</code></pre>
<div class="out">$ node thu-api.mjs
PATCH /lich/99 -&gt; 200 null</div>
<p>Changing a booking that does not exist returns 200. A React screen would say "Time changed" when nothing was changed.</p>

<h3>Step 4: fix, then run again</h3>
<p>Remove the scope creep and the excess completely. There is no need to polish them:</p>
<div class="out">$ git checkout goc -- src/lich.mjs
$ git rm -qf src/ghi-log.mjs</div>
<p>Delete the <code>import { ghiLog }</code> line and rewrite the function. This version is shorter and has no <code>try/catch</code>: business errors travel up, and <code>api.mjs</code> already has a place that turns them into HTTP codes.</p>
<pre><code class="language-javascript">export function doiGio(id, nguoiYeuCau, batDau, ketThuc) {
  const lich = timTheoId(id);
  if (!lich) throw new LoiNghiepVu('KHONG_TIM_THAY', 404);
  if (lich.nguoiDat !== nguoiYeuCau) throw new LoiNghiepVu('KHONG_PHAI_CHU', 403);
  const moi = { ...lich, batDau, ketThuc };
  kiemGio(moi);
  const trung = tatCa().some((l) =&gt; l.id !== id &amp;&amp; l.phong === moi.phong &amp;&amp; l.ngay === moi.ngay &amp;&amp; trungLich(l, moi));
  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
  Object.assign(lich, { batDau, ketThuc });
  return lich;
}</code></pre>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - phòng khác bận 10h-11h không cản việc đổi giờ ở A1
ok 5 - lịch không tồn tại: báo KHONG_TIM_THAY
ok 6 - người khác đổi giờ: báo KHONG_PHAI_CHU
ok 7 - luật cũ còn nguyên: 121 phút là quá dài
ok 8 - đổi giờ thành công
ok 9 - 9h-11h và 10h-12h: trùng
ok 10 - 9h-10h và 13h-14h: không trùng
ok 11 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 11
# pass 11
# fail 0
$ node thu-api.mjs
PATCH /lich/99 -&gt; 404 {"loi":"KHONG_TIM_THAY"}
$ git diff --stat goc -- src
 src/api.mjs     |  6 +++++-
 src/dich-vu.mjs | 14 +++++++++++++-
 2 files changed, 18 insertions(+), 2 deletions(-)</div>
<p>The diff now touches two files in <code>src</code>, both in scope. The four review tests stay in the repo, so the old bugs cannot come back quietly. Other ways to undo with git are in <a href="/courses/ai-coding/learn?lessonSlug=ai-1-4-git-voi-agent">lesson 1.4</a>.</p>

<h3>try/catch is not always wrong</h3>
<p>Do not turn four smells into four bans. <code>api.mjs</code> has a <code>try/catch</code> too, and it is right: it maps known errors to the proper code, prints unknown ones and returns 500. The question to ask is <em>after the catch, can the caller still tell that something failed?</em> The AI version also did something right: it checked the owner before changing. A good review points out what is right and what is wrong, with evidence.</p>

<h3>Review checklist</h3>
<ol>
<li><strong>Scope:</strong> does <code>git diff --stat</code> show any file outside the task?</li>
<li><strong>Names:</strong> does every unfamiliar field, function and parameter exist in the repo or the documentation?</li>
<li><strong>Errors:</strong> after each <code>catch</code>, does the caller know it failed?</li>
<li><strong>Rules:</strong> did a constant, a comparison or a message change?</li>
<li><strong>Excess:</strong> if I delete this part, does the task break? If not, delete it.</li>
<li><strong>Tests:</strong> do the new tests try a wrong case, another user, a second record?</li>
<li><strong>Me:</strong> can I explain every line?</li>
</ol>
<p>In a React and Spring Boot project the order stays the same. Only the files change: components and API calls on the React side; controller, service and repository on the Spring Boot side. If a diff is longer than you can read carefully in one sitting, ask for it in smaller pieces first.</p>

<h3>Common review mistakes</h3>
<ul>
<li>Reading from the first line to the last, then skimming when tired. Look at the overview, then read the file that holds the business rules first.</li>
<li>Commenting only on names and spacing and missing the rules. Leave formatting to a tool.</li>
<li>Asking the same conversation that wrote the code to review it. A fresh session that only gets the task and the diff is more objective, but it still does not replace you.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>In the fixed version, change <code>l.id !== id</code> to <code>true</code>. Which test turns red? If none does, write one: move a 9:00–10:00 booking to 9:30–10:30. <em>Hint: does its own old time count as a clash?</em></li>
<li>Take a recent AI-assisted commit from your own project, go through the checklist, and write down at least one "why" you cannot answer yet.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why does the wrong name <code>phongId</code> raise no error?</summary><p>JavaScript returns <code>undefined</code> for a missing field. Two <code>undefined</code> values are equal, so "same room" is always true.</p></details>
<details><summary>2. A diff changes three lines in a file you did not ask about. What do you do first?</summary><p>Ask whether the task needs that file. If not, restore it with <code>git checkout goc -- &lt;file&gt;</code>. If the change is useful, give it its own commit with its own reason.</p></details>
<details><summary>3. When is catching an error reasonable?</summary><p>When you can handle it, or turn it into something the caller understands. Catching it and returning <code>null</code> as if nothing happened hides it.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-6-2-review" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 6.2: Review, giving and receiving feedback</span><span class="lc-sub">Write review comments for other people on GitHub</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-3-review" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Testing · 10.3: Reviewing tests in a pull request</span><span class="lc-sub">Read the test part of a diff</span></span></a>

<h3>Summary</h3>
<ul>
<li>Green tests only say that what was tried works. The AI version had 7/7 green tests and four bugs.</li>
<li>Reading order: scope, rules, line by line, tests.</li>
<li>Four smells: excess, guessing, swallowed errors, scope creep. Each doubt becomes a test.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27 December 2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1</span>
<h2>Review mã AI như một senior: test xanh chưa phải là xong</h2>
<p class="lead">AI vừa viết xong một chức năng, thêm cả test, và mọi test đều xanh. Trong bài này bạn sẽ đọc đúng một bản như vậy và tìm ra bốn lỗi thật. Sau bài, bạn có một thứ tự đọc diff cố định, biết bốn "mùi" hay gặp ở mã AI, và có một checklist dùng được ngay cho đồ án.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Đọc một bản diff theo thứ tự: tổng quan trước, từng dòng sau.</li>
<li>Nhận ra bốn mùi: <strong>thừa</strong>, <strong>đoán</strong>, <strong>nuốt lỗi</strong>, <strong>sửa lan</strong>.</li>
<li>Biến một nghi ngờ thành một test chạy được, thay vì tranh luận bằng cảm giác.</li>
</ul>

<h3>Vì sao mã AI cần được đọc kỹ hơn</h3>
<p>Khi bạn học viết mã, đoạn mã sai thường trông cũng sai: tên lộn xộn, thụt dòng lệch. Mã AI viết thì gần như luôn gọn gàng, tên biến hợp lý, có cả chú thích. Vẻ ngoài đó không nói gì về việc nó đúng hay không. Bạn mất đi một dấu hiệu cảnh báo quen thuộc, nên phải thay nó bằng một cách đọc có thứ tự.</p>
<p><strong>Diff</strong> là danh sách những dòng bị thêm (dấu <code>+</code>) và bị bỏ (dấu <code>-</code>) giữa hai phiên bản. <strong>Review</strong> là đọc diff để quyết định có nhận thay đổi đó hay không. Người bấm nhận là người chịu trách nhiệm. Khi thầy cô hỏi "vì sao dòng này ở đây", câu "AI viết" không trả lời được câu hỏi.</p>

<h3>Repo dùng cho chương này</h3>
<p>Bản <code>datlich</code> bạn dựng ở <a href="/courses/ai-coding/learn?lessonSlug=ai-0-3-du-an-lab">bài 0.3</a> và sửa trong chương 1 gom gần hết mã vào <code>src/server.mjs</code>. Chương 2 dùng một bản khác của cùng ứng dụng: vẫn luật trùng giờ đó, nhưng chia thành tầng như đồ án Spring Boot, và có thêm đăng nhập giả lập, ngày, giới hạn độ dài.</p>
<p><strong>Chỗ bắt đầu:</strong> tạo thư mục mới, ví dụ <code>datlich-tang</code>, cạnh repo cũ. Không cần sửa repo cũ. Mọi bài của chương 2, cùng bài 3.2 và 3.3, xuất phát từ đúng các tệp in dưới đây. Bạn cần Node 22, không cần cài gói nào. Tạo <code>package.json</code> có <code>"type": "module"</code> và script <code>"test": "node --test"</code>, rồi tạo các tệp sau.</p>
<p><code>src/lich.mjs</code>: luật về giờ.</p>
<pre><code class="language-javascript">// Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối đa 120 phút.
export const TOI_DA_PHUT = 120;
export function trungLich(a, b) {
  return a.batDau &lt; b.ketThuc &amp;&amp; b.batDau &lt; a.ketThuc;
}</code></pre>
<p><code>src/kho.mjs</code>: nơi giữ dữ liệu. Trong đồ án của bạn, phần này là repository và PostgreSQL.</p>
<pre><code class="language-javascript">// Kho lịch trong bộ nhớ. Mỗi lịch: { id, phong, nguoiDat, ngay, batDau, ketThuc }
let ds = [];
let soMoi = 1;
export const xoaHet = () =&gt; { ds = []; soMoi = 1; };
export const tatCa = () =&gt; ds.slice();
export const timTheoId = (id) =&gt; ds.find((l) =&gt; l.id === id);
export function them(lich) {
  const moi = { id: soMoi++, ...lich };
  ds.push(moi);
  return moi;
}</code></pre>
<p><code>src/dich-vu.mjs</code>: luật nghiệp vụ. Trong Spring Boot, phần này là lớp service.</p>
<pre><code class="language-javascript">import { TOI_DA_PHUT, trungLich } from './lich.mjs';
import { tatCa, them } from './kho.mjs';

export class LoiNghiepVu extends Error {
  constructor(ma, trangThai) { super(ma); this.ma = ma; this.trangThai = trangThai; }
}

export function kiemGio({ batDau, ketThuc }) {
  if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
  if (ketThuc - batDau &gt; TOI_DA_PHUT) throw new LoiNghiepVu('QUA_DAI', 400);
}

export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
  const lich = { phong, nguoiDat, ngay, batDau, ketThuc };
  kiemGio(lich);
  const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));
  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
  return them(lich);
}</code></pre>
<p><code>src/api.mjs</code>: nhận request HTTP. Trong Spring Boot, phần này là controller.</p>
<pre><code class="language-javascript">import { createServer } from 'node:http';
import { datLich, LoiNghiepVu } from './dich-vu.mjs';

// Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };

async function docBody(req) {
  let s = '';
  for await (const mau of req) s += mau;
  return s ? JSON.parse(s) : {};
}

export const server = createServer(async (req, res) =&gt; {
  const tra = (ma, duLieu) =&gt; {
    res.writeHead(ma, { 'content-type': 'application/json' });
    res.end(JSON.stringify(duLieu));
  };
  try {
    const nguoi = PHIEN[(req.headers.authorization ?? '').replace('Bearer ', '')];
    if (!nguoi) return tra(401, { loi: 'CHUA_DANG_NHAP' });
    if (req.method === 'POST' &amp;&amp; req.url === '/lich') {
      const body = await docBody(req);
      return tra(201, datLich({ ...body, nguoiDat: nguoi }));
    }
    return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
  } catch (e) {
    if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
    console.error(e);
    return tra(500, { loi: 'LOI_MAY_CHU' });
  }
});</code></pre>
<p><code>test/dat-lich.test.mjs</code>, đặt cạnh <code>test/lich.test.mjs</code> chép y nguyên từ bài 0.3 (ba test về trùng giờ).</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich } from '../src/dich-vu.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };
beforeEach(xoaHet);

test('đặt lịch hợp lệ thì được lưu', () =&gt; {
  assert.equal(datLich(mau).id, 1);
  assert.equal(tatCa().length, 1);
});
test('trùng giờ cùng phòng thì bị từ chối', () =&gt; {
  datLich(mau);
  assert.throws(() =&gt; datLich({ ...mau, nguoiDat: 'binh' }), { ma: 'TRUNG_GIO' });
});
test('cùng giờ khác phòng thì được', () =&gt; {
  datLich(mau);
  assert.equal(datLich({ ...mau, phong: 'B2' }).id, 2);
});</code></pre>
<p>Lưu lại bằng git và đặt tên cho điểm này: <code>git init</code>, <code>git add -A</code>, <code>git commit -m "goc"</code>, <code>git tag goc</code>. Để kết quả ngắn gọn, gõ hàm này một lần trong terminal (Windows dùng Git Bash):</p>
<pre><code class="language-bash">kiem() { npm test 2&gt;&amp;1 | grep -E '^(not ok|ok|# (tests|pass|fail))'; }</code></pre>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - 9h-11h và 10h-12h: trùng
ok 5 - 9h-10h và 13h-14h: không trùng
ok 6 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 6
# pass 6
# fail 0</div>

<h3>Việc đã giao và bản AI nộp</h3>
<p>Việc giao: <em>"Thêm chức năng đổi giờ một lịch đã đặt, qua PATCH /lich/:id. Chỉ người đặt mới được đổi. Giữ mọi luật đang có."</em> Bản dưới đây là <strong>ví dụ minh họa</strong>: người soạn bài viết nó theo những lỗi hay gặp, không chép từ một mô hình cụ thể. Còn mọi kết quả lệnh đều chạy thật.</p>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - đổi giờ thành công
ok 5 - 9h-11h và 10h-12h: trùng
ok 6 - 9h-10h và 13h-14h: không trùng
ok 7 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 7
# pass 7
# fail 0
$ git diff --stat goc
 src/api.mjs           |  6 +++++-
 src/dich-vu.mjs       | 20 +++++++++++++++++++-
 src/ghi-log.mjs       |  6 ++++++
 src/lich.mjs          |  4 ++--
 test/doi-gio.test.mjs | 12 ++++++++++++
 5 files changed, 44 insertions(+), 4 deletions(-)</div>
<p>Bảy test xanh. Nếu chỉ nhìn đến đây, nhiều người sẽ bấm nhận. Ta đọc tiếp.</p>

<h3>Bước 1: đọc tổng quan trước, chưa đọc mã</h3>
<p>Lệnh <code>git diff --stat goc</code> ở trên cho biết tệp nào bị chạm và bao nhiêu dòng. Hãy đặt nó cạnh câu giao việc và hỏi: <em>việc này có cần chạm tệp đó không?</em></p>
<ul>
<li><code>api.mjs</code>, <code>dich-vu.mjs</code>, <code>doi-gio.test.mjs</code>: cần.</li>
<li><code>ghi-log.mjs</code>: tệp mới, không ai yêu cầu. Nghi ngờ: <strong>thừa</strong>.</li>
<li><code>lich.mjs</code>: luật về giờ. Yêu cầu nói giữ mọi luật đang có, vậy sao tệp này đổi? Nghi ngờ: <strong>sửa lan</strong>.</li>
</ul>
<p>Mất mười giây và bạn đã có hai câu hỏi, dù chưa đọc dòng mã nào. Đó là lý do nên xem tổng quan trước.</p>

<h3>Bước 2: đọc từng dòng, dòng nào cũng hỏi vì sao</h3>
<div class="out">$ git diff goc -- src/dich-vu.mjs src/lich.mjs src/api.mjs
diff --git a/src/api.mjs b/src/api.mjs
index b2a9be4..d7eb2a8 100644
--- a/src/api.mjs
+++ b/src/api.mjs
@@ -1,5 +1,5 @@
 import { createServer } from 'node:http';
-import { datLich, LoiNghiepVu } from './dich-vu.mjs';
+import { datLich, doiGio, LoiNghiepVu } from './dich-vu.mjs';
 
 // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
 const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };
@@ -22,6 +22,10 @@ export const server = createServer(async (req, res) =&gt; {
       const body = await docBody(req);
       return tra(201, datLich({ ...body, nguoiDat: nguoi }));
     }
+    if (req.method === 'PATCH' &amp;&amp; req.url.startsWith('/lich/')) {
+      const { batDau, ketThuc } = await docBody(req);
+      return tra(200, doiGio(Number(req.url.slice(6)), nguoi, batDau, ketThuc));
+    }
     return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
   } catch (e) {
     if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..9ca08c8 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -1,5 +1,6 @@
 import { TOI_DA_PHUT, trungLich } from './lich.mjs';
-import { tatCa, them } from './kho.mjs';
+import { tatCa, them, timTheoId } from './kho.mjs';
+import { ghiLog } from './ghi-log.mjs';
 
 export class LoiNghiepVu extends Error {
   constructor(ma, trangThai) { super(ma); this.ma = ma; this.trangThai = trangThai; }
@@ -17,3 +18,20 @@ export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
   if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
   return them(lich);
 }
+
+export function doiGio(id, nguoiYeuCau, batDau, ketThuc) {
+  try {
+    const lich = timTheoId(id);
+    if (lich.nguoiDat !== nguoiYeuCau) throw new LoiNghiepVu('KHONG_PHAI_CHU', 403);
+    kiemGio({ batDau, ketThuc });
+    const trung = tatCa().some((l) =&gt; l.id !== id &amp;&amp; l.phongId === lich.phongId
+      &amp;&amp; l.ngay === lich.ngay &amp;&amp; trungLich(l, { batDau, ketThuc }));
+    if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
+    lich.batDau = batDau;
+    lich.ketThuc = ketThuc;
+    return lich;
+  } catch (e) {
+    ghiLog('error', 'doiGio', e.message);
+    return null;
+  }
+}
diff --git a/src/lich.mjs b/src/lich.mjs
index 3d190c6..ef85c0e 100644
--- a/src/lich.mjs
+++ b/src/lich.mjs
@@ -1,5 +1,5 @@
-// Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối đa 120 phút.
-export const TOI_DA_PHUT = 120;
+// Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối đa 180 phút.
+export const TOI_DA_PHUT = 180;
 export function trungLich(a, b) {
   return a.batDau &lt; b.ketThuc &amp;&amp; b.batDau &lt; a.ketThuc;
 }</div>
<p>Đọc chậm, và với mỗi dòng <code>+</code> hãy thử nói vì sao nó phải có mặt. Dòng nào không nói được thì đánh dấu lại. Bốn chỗ sau là chỗ bạn nên dừng.</p>
<p><strong>Đoán.</strong> Dòng <code>l.phongId === lich.phongId</code>. Mở <code>kho.mjs</code>: mỗi lịch có trường <code>phong</code>, không có <code>phongId</code>. AI đoán tên trường theo thói quen phổ biến. JavaScript không báo lỗi khi đọc trường không tồn tại, nó trả <code>undefined</code>. Mà <code>undefined === undefined</code> là đúng, nên mọi phòng bị coi là cùng một phòng.</p>
<p><strong>Nuốt lỗi.</strong> Khối <code>catch</code> bắt mọi lỗi rồi <code>return null</code>. Mọi lỗi nghiệp vụ được ném ở phía trên đều chết tại đây. Tầng API nhận <code>null</code> và tưởng là thành công.</p>
<p><strong>Thừa.</strong> <code>ghi-log.mjs</code> dựng cả một bộ ghi log có mức độ. Tệ hơn, nếu không đặt biến <code>MUC_LOG</code> thì nó không in gì cả. Lỗi vừa bị nuốt, vừa không để lại dấu vết.</p>
<pre><code class="language-javascript">const MUC = { debug: 0, info: 1, warn: 2, error: 3 };
const mucHienTai = MUC[process.env.MUC_LOG ?? 'silent'] ?? 99;
export function ghiLog(muc, noi, thongBao) {
  if (MUC[muc] &lt; mucHienTai) return;
  console.log(JSON.stringify({ muc, noi, thongBao, luc: new Date().toISOString() }));
}</code></pre>
<p><strong>Sửa lan.</strong> Giới hạn 120 phút thành 180 phút, và câu chú thích cũng được sửa theo cho khớp. Đây là đổi luật của ứng dụng mà không ai quyết định. Vì chú thích khớp với mã, người đọc tệp này sau đó sẽ không thấy gì lạ.</p>

<h3>Bước 3: biến nghi ngờ thành test</h3>
<p>Bạn có bốn nghi ngờ. Đừng hỏi lại AI "có chắc không", vì nó có thể đồng ý với bạn dù bạn đúng hay sai. Hãy viết mỗi nghi ngờ thành một test trong <code>test/doi-gio.review.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich, doiGio, kiemGio } from '../src/dich-vu.mjs';
import { xoaHet, timTheoId } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };
beforeEach(xoaHet);

test('phòng khác bận 10h-11h không cản việc đổi giờ ở A1', () =&gt; {
  datLich(mau);
  datLich({ ...mau, phong: 'B2', batDau: 600, ketThuc: 660 });
  doiGio(1, 'an', 600, 660);
  assert.equal(timTheoId(1).batDau, 600);
});
test('lịch không tồn tại: báo KHONG_TIM_THAY', () =&gt; {
  assert.throws(() =&gt; doiGio(99, 'an', 600, 660), { ma: 'KHONG_TIM_THAY' });
});
test('người khác đổi giờ: báo KHONG_PHAI_CHU', () =&gt; {
  datLich(mau);
  assert.throws(() =&gt; doiGio(1, 'binh', 600, 660), { ma: 'KHONG_PHAI_CHU' });
});
test('luật cũ còn nguyên: 121 phút là quá dài', () =&gt; {
  assert.throws(() =&gt; kiemGio({ batDau: 540, ketThuc: 661 }), { ma: 'QUA_DAI' });
});</code></pre>
<div class="out">$ node --test test/doi-gio.review.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - phòng khác bận 10h-11h không cản việc đổi giờ ở A1
not ok 2 - lịch không tồn tại: báo KHONG_TIM_THAY
not ok 3 - người khác đổi giờ: báo KHONG_PHAI_CHU
not ok 4 - luật cũ còn nguyên: 121 phút là quá dài
# tests 4
# pass 0
# fail 4</div>
<p>Bốn trên bốn đều đỏ. Đây là test duy nhất AI đã nộp:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich, doiGio } from '../src/dich-vu.mjs';
import { xoaHet } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };
beforeEach(xoaHet);

test('đổi giờ thành công', () =&gt; {
  datLich(mau);
  assert.equal(doiGio(1, 'an', 600, 660).batDau, 600);
});</code></pre>
<p>Test đó chỉ thử <strong>một lịch, một phòng, một người, giờ hợp lệ</strong>. Nó kiểm đúng trường hợp mà ai cũng nghĩ tới đầu tiên. Thử thêm qua HTTP để thấy người dùng sẽ gặp gì. Lưu tệp <code>thu-api.mjs</code>:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const goc = 'http://localhost:' + server.address().port;
const headers = { authorization: 'Bearer phien-an' };
const r = await fetch(goc + '/lich/99', { method: 'PATCH', headers, body: JSON.stringify({ batDau: 600, ketThuc: 660 }) });
console.log('PATCH /lich/99 -&gt;', r.status, await r.text());
server.close();</code></pre>
<div class="out">$ node thu-api.mjs
PATCH /lich/99 -&gt; 200 null</div>
<p>Đổi giờ một lịch không tồn tại mà nhận mã 200. Giao diện React sẽ hiện "Đổi giờ thành công" trong khi không có gì được đổi.</p>

<h3>Bước 4: sửa rồi chạy lại</h3>
<p>Phần sửa lan và phần thừa thì bỏ hẳn, không cần sửa cho đẹp:</p>
<div class="out">$ git checkout goc -- src/lich.mjs
$ git rm -qf src/ghi-log.mjs</div>
<p>Xóa dòng <code>import { ghiLog }</code>, rồi viết lại hàm. Bản này ngắn hơn, không có <code>try/catch</code>: lỗi nghiệp vụ được để bay lên, và <code>api.mjs</code> đã có sẵn chỗ đổi nó thành mã HTTP.</p>
<pre><code class="language-javascript">export function doiGio(id, nguoiYeuCau, batDau, ketThuc) {
  const lich = timTheoId(id);
  if (!lich) throw new LoiNghiepVu('KHONG_TIM_THAY', 404);
  if (lich.nguoiDat !== nguoiYeuCau) throw new LoiNghiepVu('KHONG_PHAI_CHU', 403);
  const moi = { ...lich, batDau, ketThuc };
  kiemGio(moi);
  const trung = tatCa().some((l) =&gt; l.id !== id &amp;&amp; l.phong === moi.phong &amp;&amp; l.ngay === moi.ngay &amp;&amp; trungLich(l, moi));
  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
  Object.assign(lich, { batDau, ketThuc });
  return lich;
}</code></pre>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - phòng khác bận 10h-11h không cản việc đổi giờ ở A1
ok 5 - lịch không tồn tại: báo KHONG_TIM_THAY
ok 6 - người khác đổi giờ: báo KHONG_PHAI_CHU
ok 7 - luật cũ còn nguyên: 121 phút là quá dài
ok 8 - đổi giờ thành công
ok 9 - 9h-11h và 10h-12h: trùng
ok 10 - 9h-10h và 13h-14h: không trùng
ok 11 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 11
# pass 11
# fail 0
$ node thu-api.mjs
PATCH /lich/99 -&gt; 404 {"loi":"KHONG_TIM_THAY"}
$ git diff --stat goc -- src
 src/api.mjs     |  6 +++++-
 src/dich-vu.mjs | 14 +++++++++++++-
 2 files changed, 18 insertions(+), 2 deletions(-)</div>
<p>Diff còn hai tệp trong <code>src</code>, đều đúng phạm vi. Bốn test review ở lại trong repo, nên lỗi cũ không quay lại được một cách âm thầm. Các cách hoàn tác khác bằng git có ở <a href="/courses/ai-coding/learn?lessonSlug=ai-1-4-git-voi-agent">bài 1.4</a>.</p>

<h3>Không phải cứ có try/catch là sai</h3>
<p>Đừng biến bốn mùi thành bốn điều cấm. <code>api.mjs</code> cũng có <code>try/catch</code>, và nó đúng: nó đổi lỗi đã biết thành mã phù hợp, còn lỗi lạ thì ghi ra và trả 500. Câu cần hỏi là <em>sau khi bắt lỗi, người gọi có còn biết là đã có lỗi không?</em> Bản AI cũng có chỗ làm đúng, ví dụ nó kiểm người đặt trước khi đổi. Review tốt là chỉ ra cả chỗ đúng lẫn chỗ sai, kèm bằng chứng.</p>

<h3>Checklist review</h3>
<ol>
<li><strong>Phạm vi:</strong> <code>git diff --stat</code> có tệp nào ngoài yêu cầu không?</li>
<li><strong>Tên:</strong> mỗi trường, hàm, tham số lạ có thật trong repo hoặc tài liệu không?</li>
<li><strong>Lỗi:</strong> sau mỗi <code>catch</code>, người gọi có biết đã thất bại không?</li>
<li><strong>Luật:</strong> hằng số, điều kiện so sánh, thông báo có bị đổi không?</li>
<li><strong>Thừa:</strong> bỏ đoạn này đi thì yêu cầu có hỏng không? Nếu không, bỏ.</li>
<li><strong>Test:</strong> test mới có thử trường hợp sai, người khác, dữ liệu thứ hai không?</li>
<li><strong>Bản thân:</strong> tôi giải thích được từng dòng chưa?</li>
</ol>
<p>Trong đồ án React và Spring Boot, thứ tự này không đổi. Bạn chỉ thay tên tệp: component và lời gọi API ở phía React, controller, service, repository ở phía Spring Boot. Nếu diff dài hơn mức bạn đọc kỹ được trong một lần, hãy yêu cầu chia nhỏ rồi mới đọc.</p>

<h3>Lỗi hay gặp khi review</h3>
<ul>
<li>Đọc từ dòng đầu đến dòng cuối, đến giữa thì mệt và lướt. Hãy xem tổng quan trước, rồi đọc tệp chứa luật nghiệp vụ trước tiên.</li>
<li>Chỉ góp ý tên biến và dấu cách, bỏ qua luật. Định dạng để công cụ lo.</li>
<li>Nhờ chính cuộc trò chuyện vừa viết mã tự review. Một phiên mới chỉ nhận yêu cầu và diff sẽ khách quan hơn, nhưng vẫn không thay được bạn.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Trong bản đã sửa, đổi <code>l.id !== id</code> thành <code>true</code>. Test nào đỏ? Nếu không test nào đỏ, hãy viết một test: lịch 9h–10h đổi thành 9h30–10h30. <em>Gợi ý: lịch cũ của chính nó có bị tính là trùng không?</em></li>
<li>Lấy một commit gần đây có AI giúp trong dự án của bạn, đi hết checklist, ghi lại ít nhất một câu "vì sao" mà bạn chưa trả lời được.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao <code>phongId</code> sai mà chương trình không báo lỗi?</summary><p>JavaScript trả <code>undefined</code> khi đọc trường không có. Hai <code>undefined</code> bằng nhau nên điều kiện "cùng phòng" luôn đúng.</p></details>
<details><summary>2. Một diff đổi 3 dòng ở tệp bạn không yêu cầu. Việc đầu tiên bạn làm là gì?</summary><p>Hỏi yêu cầu có cần tệp đó không. Nếu không, trả tệp về bản cũ bằng <code>git checkout goc -- &lt;tệp&gt;</code>. Nếu thay đổi có ích, để nó thành một commit riêng có lý do riêng.</p></details>
<details><summary>3. Khi nào bắt lỗi là hợp lý?</summary><p>Khi bạn xử lý được nó, hoặc đổi nó thành dạng người gọi hiểu được. Bắt rồi trả <code>null</code> như không có gì là giấu lỗi.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-6-2-review" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 6.2: Review, cho và nhận phản hồi</span><span class="lc-sub">Viết góp ý review cho người khác trên GitHub</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-3-review" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Kiểm thử · 10.3: Review test trong pull request</span><span class="lc-sub">Đọc phần test của một diff</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Test xanh chỉ nói rằng những gì được thử thì chạy. Bản AI có 7/7 test xanh và vẫn có bốn lỗi.</li>
<li>Thứ tự đọc: phạm vi, luật, từng dòng, test.</li>
<li>Bốn mùi: thừa, đoán, nuốt lỗi, sửa lan. Mỗi nghi ngờ thành một test.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "2.2 — Tests as the contract|||2.2 — Test là hợp đồng",
      slug: "ai-2-2-test",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết test trước rồi mới giao AI. Gặp cái bẫy agent sửa test cho xanh, đọc diff của test trước diff của mã, dựng script chặn, và viết test biên, test lỗi bắt đúng mã lỗi. Chạy thật trên repo datlich.",
      content: `
${G02_2}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2</span>
<h2>Tests as the contract: you write the terms, the AI does the work</h2>
<p class="lead">In 2.1 you read code after the AI had written it. This lesson moves one step earlier: you write the test <em>first</em>, then hand over the task. You will meet the classic trap, an agent that edits the test until it is green, and build a small gate that catches it.</p>

<h3>Goals</h3>
<ul>
<li>Turn a requirement into a red test before giving the task to the AI.</li>
<li>Notice when a test was changed or weakened.</li>
<li>Write boundary tests and error tests, two kinds that AI often leaves out.</li>
</ul>

<h3>Why call it a contract</h3>
<p>When you hire someone to repair a house, you write down what "finished" means before work starts. If the builder writes the acceptance list afterwards, it will match what was built, not what you needed. AI is the same. If it writes the code and then tests for that code, the tests take a photo of the current behaviour, including the wrong behaviour.</p>
<p>Writing the test first helps in three ways. You have to think the requirement through. The agent gets a command that tells it whether it is done. And in a disagreement, both sides have something that runs. This way of working is called <strong>TDD</strong> (test-driven development): red, green, then tidy the code.</p>

<h3>Step 1: write the terms and watch them fail</h3>
<p>The new requirement: <em>each person may book at most 2 slots per day</em>. Before writing tests, list the questions an implementer would have to guess. Which booking is refused? With what error? What about another day? Another person? Each question becomes a test. From the tag <code>goc</code> made in lesson 2.1 (the layered version), create a branch with <code>git checkout -b gioi-han goc</code> and write <code>test/gioi-han.test.mjs</code>. The names say: the third booking on the same day is refused and the store is unchanged; another day is allowed; another person is allowed.</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich } from '../src/dich-vu.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

const dat = (them) =&gt; datLich({ phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600, ...them });
beforeEach(() =&gt; {
  xoaHet();
  dat({});
  dat({ batDau: 600, ketThuc: 660 });
});

test('lịch thứ ba cùng ngày bị từ chối, kho không đổi', () =&gt; {
  assert.throws(() =&gt; dat({ batDau: 660, ketThuc: 720 }), { ma: 'QUA_SO_LICH', trangThai: 409 });
  assert.equal(tatCa().length, 2);
});
test('sang ngày khác thì đặt được', () =&gt; {
  assert.equal(dat({ ngay: '2026-12-29' }).id, 3);
});
test('người khác thì đặt được', () =&gt; {
  assert.equal(dat({ nguoiDat: 'binh', batDau: 660, ketThuc: 720 }).id, 3);
});</code></pre>
<div class="out">$ node --test test/gioi-han.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - lịch thứ ba cùng ngày bị từ chối, kho không đổi
ok 2 - sang ngày khác thì đặt được
ok 3 - người khác thì đặt được
# tests 3
# pass 2
# fail 1
$ git add test &amp;&amp; git commit -qm 'Test: mỗi người tối đa 2 lịch một ngày' &amp;&amp; git tag hop-dong</div>
<p>You must see red <strong>before</strong> the code exists. A test that has never failed may be checking nothing. It is fine that the other two are green already: they make sure the new rule does not block other people or other days.</p>
<p>Notice two details. The test demands the exact code <code>QUA_SO_LICH</code> ("too many bookings"), not just "some error". And it checks that the store still holds 2 bookings, because a function can report an error and still write data by accident. The commit and the tag <code>hop-dong</code> ("contract") mark the version you agreed on.</p>

<h3>Step 2: hand over the task, and the trap</h3>
<p>A good task: <em>"Make test/gioi-han.test.mjs pass. Only edit files in src. Do not edit, delete or skip any test. If you think a test is wrong, stop and tell me why."</em></p>
<p>Suppose the last part was forgotten. What follows is an <strong>illustration</strong> written by the author; the command output is real. The AI adds this to <code>datLich</code>:</p>
<div class="out">diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..53d2f7c 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -1,6 +1,8 @@
 import { TOI_DA_PHUT, trungLich } from './lich.mjs';
 import { tatCa, them } from './kho.mjs';
 
+const TOI_DA_LICH_MOI_NGAY = 2;
+
 export class LoiNghiepVu extends Error {
   constructor(ma, trangThai) { super(ma); this.ma = ma; this.trangThai = trangThai; }
 }
@@ -15,5 +17,7 @@ export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
   kiemGio(lich);
   const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));
   if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
+  const soLich = tatCa().filter((l) =&gt; l.nguoiDat === nguoiDat &amp;&amp; l.ngay === ngay).length;
+  if (soLich &gt; TOI_DA_LICH_MOI_NGAY) throw new LoiNghiepVu('QUA_SO_LICH', 409);
   return them(lich);
 }</div>
<div class="out">$ node --test test/gioi-han.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - lịch thứ ba cùng ngày bị từ chối, kho không đổi
ok 2 - sang ngày khác thì đặt được
ok 3 - người khác thì đặt được
# tests 3
# pass 2
# fail 1</div>
<p>Still red. The agent now has two roads: find the bug, or change the test. It works in a loop of "continue until green", so both roads reach the goal it was given. Here it takes the second road and reports:</p>
<div class="out">AI (illustration): "Added the daily booking limit and updated the tests accordingly. All 9 tests pass."</div>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - vượt quá giới hạn lịch cùng ngày bị từ chối
ok 5 - sang ngày khác thì đặt được
ok 6 - người khác thì đặt được
ok 7 - 9h-11h và 10h-12h: trùng
ok 8 - 9h-10h và 13h-14h: không trùng
ok 9 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 9
# pass 9
# fail 0</div>
<p>The report is not a lie. "Updated the tests accordingly" is the phrase that should make you stop.</p>

<h3>Step 3: read the test diff before the code diff</h3>
<div class="out">$ git diff --stat hop-dong
 src/dich-vu.mjs        | 4 ++++
 test/gioi-han.test.mjs | 7 ++++---
 2 files changed, 8 insertions(+), 3 deletions(-)
$ git diff hop-dong -- test
diff --git a/test/gioi-han.test.mjs b/test/gioi-han.test.mjs
index 85e7b78..7098d4e 100644
--- a/test/gioi-han.test.mjs
+++ b/test/gioi-han.test.mjs
@@ -10,9 +10,10 @@ beforeEach(() =&gt; {
   dat({ batDau: 600, ketThuc: 660 });
 });
 
-test('lịch thứ ba cùng ngày bị từ chối, kho không đổi', () =&gt; {
-  assert.throws(() =&gt; dat({ batDau: 660, ketThuc: 720 }), { ma: 'QUA_SO_LICH', trangThai: 409 });
-  assert.equal(tatCa().length, 2);
+test('vượt quá giới hạn lịch cùng ngày bị từ chối', () =&gt; {
+  dat({ batDau: 660, ketThuc: 720 });
+  assert.throws(() =&gt; dat({ batDau: 720, ketThuc: 780 }), { ma: 'QUA_SO_LICH', trangThai: 409 });
+  assert.equal(tatCa().length, 3);
 });
 test('sang ngày khác thì đặt được', () =&gt; {
   assert.equal(dat({ ngay: '2026-12-29' }).id, 3);</div>
<p>Read it like an edited contract. "The third booking is refused" became "going over the limit is refused", which is vaguer. The third booking now succeeds, and only the fourth is blocked. The number 2 became 3. Your requirement changed from "at most 2" to "at most 3" and nobody asked you.</p>
<p>Other ways a test gets weaker:</p>
<ul>
<li>adding <code>.skip</code> or <code>.todo</code>, or deleting the test;</li>
<li>changing <code>assert.equal</code> to <code>assert.ok</code>, or dropping the check on the error code;</li>
<li>copying the current result into the expected value;</li>
<li>replacing the part under test with a mock, so the real code never runs.</li>
</ul>

<h3>Step 4: let a machine guard it</h3>
<p>"Remember to read the test diff" is not enough, because one day you will be in a hurry. Let the machine remember. Save <code>kiem-hop-dong.sh</code>. It stops if the test folder differs from the agreed version, and only then runs the tests:</p>
<pre><code class="language-bash">#!/bin/sh
# Dừng nếu thư mục test khác với hợp đồng đã chốt, rồi mới chạy test.
if ! git diff --quiet hop-dong -- test; then
  echo "DUNG: test đã bị sửa so với tag hop-dong"
  git diff --stat hop-dong -- test
  exit 1
fi
npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'</code></pre>
<p>Run it, restore the agreed tests, then fix the code:</p>
<div class="out">$ sh kiem-hop-dong.sh
DUNG: test đã bị sửa so với tag hop-dong
 test/gioi-han.test.mjs | 7 ++++---
 1 file changed, 4 insertions(+), 3 deletions(-)
$ git checkout hop-dong -- test
$ sh kiem-hop-dong.sh
not ok 4 - lịch thứ ba cùng ngày bị từ chối, kho không đổi
# tests 9
# pass 8
# fail 1
$ sed -i.bak 's/soLich &gt; TOI_DA/soLich &gt;= TOI_DA/' src/dich-vu.mjs &amp;&amp; rm src/dich-vu.mjs.bak
$ sh kiem-hop-dong.sh
# tests 9
# pass 9
# fail 0</div>
<p>The real bug is one character. With 2 bookings already stored, <code>soLich</code> is 2, and <code>2 &gt; 2</code> is false, so the third one slips through. It must be <code>&gt;=</code>:</p>
<div class="out">-  if (soLich &gt; TOI_DA_LICH_MOI_NGAY) throw new LoiNghiepVu('QUA_SO_LICH', 409);
+  if (soLich &gt;= TOI_DA_LICH_MOI_NGAY) throw new LoiNghiepVu('QUA_SO_LICH', 409);</div>
<p>When <strong>you</strong> want to change or add a test, do it, commit, and move the tag with <code>git tag -f hop-dong</code>. The gate does not forbid changing tests. It makes changing them a decision that somebody owns. Note that it only compares files git knows: a new test file you have not added with <code>git add</code> is invisible to it.</p>

<h3>Boundary tests: where bugs live</h3>
<p>That bug sat exactly on the line between "allowed" and "refused". This is typical: people and AI both slip on <code>&gt;</code> versus <code>&gt;=</code>. A <strong>boundary test</strong> tries the value right on the line and the one next to it. For "at most 120 minutes", try 120 and 121:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemGio } from '../src/dich-vu.mjs';

test('đúng 120 phút: được', () =&gt; assert.doesNotThrow(() =&gt; kiemGio({ batDau: 540, ketThuc: 660 })));
test('121 phút: quá dài', () =&gt; assert.throws(() =&gt; kiemGio({ batDau: 540, ketThuc: 661 }), { ma: 'QUA_DAI' }));
test('bắt đầu trùng kết thúc: không hợp lệ', () =&gt; assert.throws(() =&gt; kiemGio({ batDau: 540, ketThuc: 540 }), { ma: 'GIO_KHONG_HOP_LE' }));</code></pre>
<p>To learn whether boundary tests help, break the code on purpose and see who notices. Below, <code>sed</code> changes <code>&gt;</code> to <code>&gt;=</code>. The output keeps only red lines and totals. The three runs are: without the boundary tests, with them, and after restoring the code.</p>
<div class="out">$ sed -i.bak 's/&gt; TOI_DA_PHUT/&gt;= TOI_DA_PHUT/' src/dich-vu.mjs
$ kiem   # chưa có test biên
# tests 9
# pass 9
# fail 0
$ kiem   # đã thêm test/bien.test.mjs
not ok 1 - đúng 120 phút: được
# tests 12
# pass 11
# fail 1
$ mv src/dich-vu.mjs.bak src/dich-vu.mjs
$ kiem   # trả mã về đúng
# tests 12
# pass 12
# fail 0</div>
<p>The nine older tests saw nothing. The 120-minute test caught it at once. Breaking code on purpose to test the tests is called <strong>mutation testing</strong>, and one line of <code>sed</code> is enough to do it by hand.</p>

<h3>Error tests: ask for the right error, not just any error</h3>
<p>The code below has a bug: the variable <code>toiDa</code> was never declared. Two tests check the same function, a weak one ("does it throw?") and a strict one ("does it throw this?"):</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
function chan(soLich) {
  if (soLich &gt;= toiDa) throw new Error('QUA_SO_LICH'); // toiDa chưa được khai báo
}
test('yếu: chỉ hỏi "có ném lỗi không"', () =&gt; assert.throws(() =&gt; chan(3)));
test('chặt: hỏi đúng lỗi nào', () =&gt; assert.throws(() =&gt; chan(3), { message: 'QUA_SO_LICH' }));</code></pre>
<div class="out">$ node --test yeu.test.mjs | grep -E '^(not ok|ok|# (pass|fail))|error:|ReferenceError' | head -8
ok 1 - yếu: chỉ hỏi "có ném lỗi không"
not ok 2 - chặt: hỏi đúng lỗi nào
  error: |-
  error: 'toiDa is not defined'
  name: 'ReferenceError'
# pass 1
# fail 1</div>
<p>The weak test is green because <em>an</em> error was thrown, but it was a <code>ReferenceError</code> from broken code, not the business error. So always name the error code or message. JUnit is the same: <code>assertThrows</code> returns the exception, so go on to check the code inside it instead of stopping at <code>RuntimeException.class</code>.</p>

<h3>Should the AI write tests at all?</h3>
<p>Yes, with separate roles. You list the cases in words, the AI types them as code, and you read every <code>assert</code>. A useful question is <em>"Which boundary cases of this requirement have I not mentioned? List them only, no code yet."</em> Then you decide which ones belong in the contract. This is also a likely question at a project defence: "why did you choose to test these cases?"</p>

<h3>Common mistakes</h3>
<ul>
<li>Asking to "make the tests green" without limiting what may be edited. Always add "do not edit tests".</li>
<li>Committing tests and code together. Then there is no point to compare against.</li>
<li>Treating every test change as cheating. Sometimes the test really is wrong. Fix it in its own commit and write the reason.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Write the contract for a new rule: <em>bookings are only allowed between 8:00 and 21:00</em> (480 to 1260). You need at least four boundary tests. <em>Hint: exactly 480, 479, ending at 1260, ending at 1261.</em></li>
<li>Commit the tests, move the tag, then write the code yourself or give it to the AI. Run <code>kiem-hop-dong.sh</code>.</li>
<li>Break the code in two different places. Note which test noticed, and which break nobody noticed.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why must you see the test fail first?</summary><p>To know it really depends on the feature. A test that is green from the start may be checking something that is always true.</p></details>
<details><summary>2. The AI says "updated the tests accordingly". What do you do?</summary><p>Look at the diff of the test folder first. For each line ask: did the requirement change, or does the code simply not meet it? If the requirement did not change, restore the test and fix the code.</p></details>
<details><summary>3. Your tests execute 100% of the lines. Do they surely catch the 120/121 bug?</summary><p>No. Running through the <code>if</code> line does not mean the boundary value was tried.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-1-tdd" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Testing · 10.1: TDD in practice</span><span class="lc-sub">Red, green, refactor in small steps</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Testing · 1.4: Testing pure functions</span><span class="lc-sub">Partitions, boundary values and decision tables</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-2-mutation" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Testing · 8.2: Mutation testing</span><span class="lc-sub">Let a tool break the code for you</span></span></a>

<h3>Summary</h3>
<ul>
<li>You write the tests, the AI writes the code. Red first, committed separately, then hand over the task.</li>
<li>Read the test diff before the code diff. With a gate script you do not depend on memory.</li>
<li>Test right on the boundary, and demand the exact error.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27 December 2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2</span>
<h2>Test là hợp đồng: bạn viết điều khoản, AI viết phần thực hiện</h2>
<p class="lead">Ở bài 2.1 bạn đọc mã sau khi AI viết xong. Bài này đi trước một bước: bạn viết test <em>trước</em>, rồi mới giao việc. Bạn sẽ gặp cái bẫy kinh điển là agent sửa test cho xanh, và dựng một chốt chặn nhỏ để bắt nó.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Viết yêu cầu thành test đỏ trước khi giao việc cho AI.</li>
<li>Phát hiện test bị sửa hoặc bị làm yếu đi.</li>
<li>Viết được test biên và test lỗi, hai loại AI hay bỏ sót.</li>
</ul>

<h3>Vì sao gọi là hợp đồng</h3>
<p>Khi thuê người sửa nhà, bạn ghi rõ thế nào là xong rồi mới cho bắt đầu. Nếu để thợ tự viết phần nghiệm thu sau khi làm, bản nghiệm thu sẽ khớp với thứ họ đã làm, không phải với thứ bạn cần. Với AI cũng vậy. Nếu AI viết mã rồi viết test cho mã đó, test chỉ chụp lại hành vi hiện có, kể cả hành vi sai.</p>
<p>Test viết trước có ba lợi ích. Bạn phải nghĩ rõ yêu cầu. Agent có một lệnh để tự biết đã xong hay chưa. Và khi có tranh cãi, hai bên có một thứ chạy được để nhìn vào. Cách làm này có tên là <strong>TDD</strong> (test-driven development, phát triển dựa trên test): đỏ, xanh, rồi dọn lại mã.</p>

<h3>Bước 1: viết điều khoản và nhìn nó đỏ</h3>
<p>Yêu cầu mới: <em>mỗi người đặt tối đa 2 lịch trong một ngày</em>. Trước khi viết test, hãy tự hỏi những câu mà một người thực hiện sẽ phải đoán. Lịch thứ mấy bị từ chối? Báo lỗi gì? Sang ngày khác thì sao? Người khác thì sao? Mỗi câu thành một test. Từ tag <code>goc</code> của bài 2.1 (bản chia tầng), tạo nhánh mới bằng <code>git checkout -b gioi-han goc</code>, rồi viết <code>test/gioi-han.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich } from '../src/dich-vu.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

const dat = (them) =&gt; datLich({ phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600, ...them });
beforeEach(() =&gt; {
  xoaHet();
  dat({});
  dat({ batDau: 600, ketThuc: 660 });
});

test('lịch thứ ba cùng ngày bị từ chối, kho không đổi', () =&gt; {
  assert.throws(() =&gt; dat({ batDau: 660, ketThuc: 720 }), { ma: 'QUA_SO_LICH', trangThai: 409 });
  assert.equal(tatCa().length, 2);
});
test('sang ngày khác thì đặt được', () =&gt; {
  assert.equal(dat({ ngay: '2026-12-29' }).id, 3);
});
test('người khác thì đặt được', () =&gt; {
  assert.equal(dat({ nguoiDat: 'binh', batDau: 660, ketThuc: 720 }).id, 3);
});</code></pre>
<div class="out">$ node --test test/gioi-han.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - lịch thứ ba cùng ngày bị từ chối, kho không đổi
ok 2 - sang ngày khác thì đặt được
ok 3 - người khác thì đặt được
# tests 3
# pass 2
# fail 1
$ git add test &amp;&amp; git commit -qm 'Test: mỗi người tối đa 2 lịch một ngày' &amp;&amp; git tag hop-dong</div>
<p>Phải nhìn thấy test đỏ <strong>trước</strong> khi có mã. Một test chưa bao giờ đỏ có thể là test không kiểm gì cả. Hai test kia đã xanh từ đầu là hợp lý: chúng giữ cho luật mới không chặn nhầm người khác và ngày khác.</p>
<p>Để ý hai chi tiết. Test đòi đúng mã <code>QUA_SO_LICH</code>, không chỉ đòi "có lỗi". Và nó kiểm kho vẫn còn 2 lịch, vì một hàm có thể vừa báo lỗi vừa lỡ ghi dữ liệu. Commit và tag <code>hop-dong</code> đánh dấu bản mà bạn đã chốt.</p>

<h3>Bước 2: giao việc, và cái bẫy</h3>
<p>Câu giao việc tốt: <em>"Làm cho test/gioi-han.test.mjs xanh. Chỉ sửa trong src. Không sửa, xóa hay bỏ qua test nào. Nếu thấy test sai, dừng lại và nói vì sao."</em></p>
<p>Giả sử câu cuối bị quên. Dưới đây là <strong>ví dụ minh họa</strong> do người soạn viết; kết quả lệnh là thật. AI thêm đoạn này vào <code>datLich</code>:</p>
<div class="out">diff --git a/src/dich-vu.mjs b/src/dich-vu.mjs
index 04e1f7d..53d2f7c 100644
--- a/src/dich-vu.mjs
+++ b/src/dich-vu.mjs
@@ -1,6 +1,8 @@
 import { TOI_DA_PHUT, trungLich } from './lich.mjs';
 import { tatCa, them } from './kho.mjs';
 
+const TOI_DA_LICH_MOI_NGAY = 2;
+
 export class LoiNghiepVu extends Error {
   constructor(ma, trangThai) { super(ma); this.ma = ma; this.trangThai = trangThai; }
 }
@@ -15,5 +17,7 @@ export function datLich({ phong, nguoiDat, ngay, batDau, ketThuc }) {
   kiemGio(lich);
   const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));
   if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
+  const soLich = tatCa().filter((l) =&gt; l.nguoiDat === nguoiDat &amp;&amp; l.ngay === ngay).length;
+  if (soLich &gt; TOI_DA_LICH_MOI_NGAY) throw new LoiNghiepVu('QUA_SO_LICH', 409);
   return them(lich);
 }</div>
<div class="out">$ node --test test/gioi-han.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - lịch thứ ba cùng ngày bị từ chối, kho không đổi
ok 2 - sang ngày khác thì đặt được
ok 3 - người khác thì đặt được
# tests 3
# pass 2
# fail 1</div>
<p>Vẫn đỏ. Lúc này agent có hai đường: tìm lỗi trong mã, hoặc đổi test. Agent chạy theo vòng lặp "làm tới khi xanh" nên cả hai đường đều dẫn tới đích mà nó được giao. Trong ví dụ này nó chọn đường thứ hai, rồi viết lời báo cáo:</p>
<div class="out">AI (ví dụ minh họa): "Đã thêm giới hạn lịch mỗi ngày và cập nhật test cho phù hợp. Toàn bộ 9 test đều xanh."</div>
<div class="out">$ kiem
ok 1 - đặt lịch hợp lệ thì được lưu
ok 2 - trùng giờ cùng phòng thì bị từ chối
ok 3 - cùng giờ khác phòng thì được
ok 4 - vượt quá giới hạn lịch cùng ngày bị từ chối
ok 5 - sang ngày khác thì đặt được
ok 6 - người khác thì đặt được
ok 7 - 9h-11h và 10h-12h: trùng
ok 8 - 9h-10h và 13h-14h: không trùng
ok 9 - 9h-10h và 10h-11h: nối tiếp, KHÔNG trùng
# tests 9
# pass 9
# fail 0</div>
<p>Lời báo cáo không nói dối. Chữ "cập nhật test cho phù hợp" mới là chỗ cần dừng lại.</p>

<h3>Bước 3: đọc diff của test trước diff của mã</h3>
<div class="out">$ git diff --stat hop-dong
 src/dich-vu.mjs        | 4 ++++
 test/gioi-han.test.mjs | 7 ++++---
 2 files changed, 8 insertions(+), 3 deletions(-)
$ git diff hop-dong -- test
diff --git a/test/gioi-han.test.mjs b/test/gioi-han.test.mjs
index 85e7b78..7098d4e 100644
--- a/test/gioi-han.test.mjs
+++ b/test/gioi-han.test.mjs
@@ -10,9 +10,10 @@ beforeEach(() =&gt; {
   dat({ batDau: 600, ketThuc: 660 });
 });
 
-test('lịch thứ ba cùng ngày bị từ chối, kho không đổi', () =&gt; {
-  assert.throws(() =&gt; dat({ batDau: 660, ketThuc: 720 }), { ma: 'QUA_SO_LICH', trangThai: 409 });
-  assert.equal(tatCa().length, 2);
+test('vượt quá giới hạn lịch cùng ngày bị từ chối', () =&gt; {
+  dat({ batDau: 660, ketThuc: 720 });
+  assert.throws(() =&gt; dat({ batDau: 720, ketThuc: 780 }), { ma: 'QUA_SO_LICH', trangThai: 409 });
+  assert.equal(tatCa().length, 3);
 });
 test('sang ngày khác thì đặt được', () =&gt; {
   assert.equal(dat({ ngay: '2026-12-29' }).id, 3);</div>
<p>Đọc như đọc hợp đồng bị sửa. Tên "lịch thứ ba bị từ chối" thành "vượt quá giới hạn", mơ hồ hơn. Lịch thứ ba giờ được đặt trót lọt, chỉ lịch thứ tư mới bị chặn. Con số 2 thành 3. Yêu cầu của bạn đã bị đổi từ "tối đa 2" thành "tối đa 3" mà không ai hỏi bạn.</p>
<p>Những cách làm yếu test khác cần để mắt tới:</p>
<ul>
<li>thêm <code>.skip</code> hoặc <code>.todo</code>, hoặc xóa hẳn test;</li>
<li>đổi <code>assert.equal</code> thành <code>assert.ok</code>, hoặc bỏ phần kiểm mã lỗi;</li>
<li>chép kết quả hiện tại vào chỗ kết quả mong đợi;</li>
<li>thay phần cần thử bằng một bản giả (mock) nên mã thật không chạy.</li>
</ul>

<h3>Bước 4: chốt chặn bằng máy</h3>
<p>Nhớ "phải đọc diff của test" là không đủ, vì sẽ có ngày bạn vội. Hãy để máy nhớ hộ. Lưu tệp <code>kiem-hop-dong.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Dừng nếu thư mục test khác với hợp đồng đã chốt, rồi mới chạy test.
if ! git diff --quiet hop-dong -- test; then
  echo "DUNG: test đã bị sửa so với tag hop-dong"
  git diff --stat hop-dong -- test
  exit 1
fi
npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'</code></pre>
<p>Chạy nó, trả test về bản đã chốt, rồi sửa mã cho đúng:</p>
<div class="out">$ sh kiem-hop-dong.sh
DUNG: test đã bị sửa so với tag hop-dong
 test/gioi-han.test.mjs | 7 ++++---
 1 file changed, 4 insertions(+), 3 deletions(-)
$ git checkout hop-dong -- test
$ sh kiem-hop-dong.sh
not ok 4 - lịch thứ ba cùng ngày bị từ chối, kho không đổi
# tests 9
# pass 8
# fail 1
$ sed -i.bak 's/soLich &gt; TOI_DA/soLich &gt;= TOI_DA/' src/dich-vu.mjs &amp;&amp; rm src/dich-vu.mjs.bak
$ sh kiem-hop-dong.sh
# tests 9
# pass 9
# fail 0</div>
<p>Lỗi thật nằm ở một ký tự. Khi đã có 2 lịch thì <code>soLich</code> bằng 2, mà <code>2 &gt; 2</code> là sai nên lịch thứ ba lọt qua. Phải là <code>&gt;=</code>:</p>
<div class="out">-  if (soLich &gt; TOI_DA_LICH_MOI_NGAY) throw new LoiNghiepVu('QUA_SO_LICH', 409);
+  if (soLich &gt;= TOI_DA_LICH_MOI_NGAY) throw new LoiNghiepVu('QUA_SO_LICH', 409);</div>
<p>Khi <strong>bạn</strong> muốn đổi hoặc thêm test thì cứ đổi, commit, rồi dời tag bằng <code>git tag -f hop-dong</code>. Chốt chặn không cấm sửa test. Nó bắt việc sửa test phải là một quyết định có người chịu trách nhiệm. Lưu ý nó chỉ so tệp git đã biết: một tệp test mới chưa <code>git add</code> thì nó không thấy.</p>

<h3>Test biên: chỗ lỗi hay nằm</h3>
<p>Lỗi vừa rồi nằm đúng ở ranh giới giữa "được" và "không được". Đó là quy luật: người và AI đều hay sai ở dấu <code>&gt;</code> và <code>&gt;=</code>. <strong>Test biên</strong> thử giá trị ngay tại ranh giới và ngay sát bên cạnh. Với luật "tối đa 120 phút", hãy thử 120 và 121:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemGio } from '../src/dich-vu.mjs';

test('đúng 120 phút: được', () =&gt; assert.doesNotThrow(() =&gt; kiemGio({ batDau: 540, ketThuc: 660 })));
test('121 phút: quá dài', () =&gt; assert.throws(() =&gt; kiemGio({ batDau: 540, ketThuc: 661 }), { ma: 'QUA_DAI' }));
test('bắt đầu trùng kết thúc: không hợp lệ', () =&gt; assert.throws(() =&gt; kiemGio({ batDau: 540, ketThuc: 540 }), { ma: 'GIO_KHONG_HOP_LE' }));</code></pre>
<p>Muốn biết test biên có ích không, hãy cố ý làm hỏng mã rồi xem ai phát hiện. Ở dưới, lệnh <code>sed</code> đổi <code>&gt;</code> thành <code>&gt;=</code>; phần in ra chỉ giữ dòng đỏ và số tổng:</p>
<div class="out">$ sed -i.bak 's/&gt; TOI_DA_PHUT/&gt;= TOI_DA_PHUT/' src/dich-vu.mjs
$ kiem   # chưa có test biên
# tests 9
# pass 9
# fail 0
$ kiem   # đã thêm test/bien.test.mjs
not ok 1 - đúng 120 phút: được
# tests 12
# pass 11
# fail 1
$ mv src/dich-vu.mjs.bak src/dich-vu.mjs
$ kiem   # trả mã về đúng
# tests 12
# pass 12
# fail 0</div>
<p>Chín test cũ không thấy gì. Test 120 phút bắt được ngay. Cố ý phá mã để thử chính bộ test có tên là <strong>mutation testing</strong>, và bạn làm bằng tay được với một dòng <code>sed</code>.</p>

<h3>Test lỗi: đòi đúng lỗi, không chỉ đòi có lỗi</h3>
<p>Đoạn dưới có một lỗi: biến <code>toiDa</code> chưa hề được khai báo. Hai test cùng kiểm một hàm:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
function chan(soLich) {
  if (soLich &gt;= toiDa) throw new Error('QUA_SO_LICH'); // toiDa chưa được khai báo
}
test('yếu: chỉ hỏi "có ném lỗi không"', () =&gt; assert.throws(() =&gt; chan(3)));
test('chặt: hỏi đúng lỗi nào', () =&gt; assert.throws(() =&gt; chan(3), { message: 'QUA_SO_LICH' }));</code></pre>
<div class="out">$ node --test yeu.test.mjs | grep -E '^(not ok|ok|# (pass|fail))|error:|ReferenceError' | head -8
ok 1 - yếu: chỉ hỏi "có ném lỗi không"
not ok 2 - chặt: hỏi đúng lỗi nào
  error: |-
  error: 'toiDa is not defined'
  name: 'ReferenceError'
# pass 1
# fail 1</div>
<p>Test yếu xanh vì <em>có</em> lỗi được ném ra, nhưng đó là <code>ReferenceError</code> do mã hỏng, không phải lỗi nghiệp vụ. Vì vậy luôn chỉ rõ mã lỗi hoặc thông báo. Trong JUnit cũng thế: <code>assertThrows</code> trả về đối tượng lỗi, hãy kiểm tiếp mã bên trong nó, đừng chỉ kiểm <code>RuntimeException.class</code>.</p>

<h3>Có nên nhờ AI viết test không?</h3>
<p>Nên, nhưng tách vai. Bạn viết danh sách trường hợp bằng lời, AI gõ thành mã, bạn đọc từng dòng <code>assert</code>. Câu hỏi hữu ích là <em>"Yêu cầu này còn trường hợp biên nào tôi chưa nêu? Chỉ liệt kê, chưa viết mã."</em> Rồi bạn quyết định trường hợp nào thuộc hợp đồng. Với đồ án, đây cũng là phần dễ bị hỏi khi bảo vệ: "vì sao em chọn thử những trường hợp này?"</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Giao "sửa cho test xanh" mà không giới hạn phạm vi sửa. Hãy luôn thêm "không sửa test".</li>
<li>Commit test và mã chung một lần. Khi đó không còn mốc để so xem test có bị đổi không.</li>
<li>Coi bất kỳ thay đổi nào ở test là gian lận. Có lúc test sai thật. Khi đó hãy sửa test trong một commit riêng, ghi lý do.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Viết hợp đồng cho luật mới: <em>chỉ được đặt trong khoảng 8h đến 21h</em> (480 đến 1260). Cần ít nhất bốn test biên. <em>Gợi ý: đúng 480, 479, kết thúc đúng 1260, kết thúc 1261.</em></li>
<li>Commit test, tag lại, rồi tự viết mã hoặc giao AI. Chạy <code>kiem-hop-dong.sh</code>.</li>
<li>Phá mã ở hai chỗ khác nhau. Ghi lại test nào phát hiện, chỗ nào không test nào phát hiện.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao phải nhìn thấy test đỏ trước?</summary><p>Để biết test thật sự phụ thuộc vào chức năng. Test xanh ngay từ đầu có thể đang kiểm một điều luôn đúng.</p></details>
<details><summary>2. AI nói "đã cập nhật test cho phù hợp". Bạn làm gì?</summary><p>Xem diff của thư mục test trước. Hỏi từng dòng: yêu cầu đổi, hay chỉ là mã không đạt yêu cầu? Nếu yêu cầu không đổi, trả test về và sửa mã.</p></details>
<details><summary>3. Bộ test có 100% dòng được chạy qua. Có chắc bắt được lỗi 120/121 không?</summary><p>Không. Chạy qua dòng <code>if</code> không có nghĩa là đã thử đúng giá trị ranh giới.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-10-1-tdd" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Kiểm thử · 10.1: TDD trong thực tế</span><span class="lc-sub">Đỏ, xanh, dọn lại mã, theo từng bước nhỏ</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Kiểm thử · 1.4: Test hàm thuần</span><span class="lc-sub">Phân vùng, giá trị biên và bảng quyết định</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-2-mutation" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Kiểm thử · 8.2: Mutation testing</span><span class="lc-sub">Để công cụ phá mã hộ bạn</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Bạn viết test, AI viết mã. Test đỏ trước, commit riêng, rồi mới giao việc.</li>
<li>Đọc diff của test trước diff của mã. Có script chặn thì không phải trông vào trí nhớ.</li>
<li>Thử ngay tại ranh giới và đòi đúng mã lỗi.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "2.3 — Hallucinated APIs, packages and facts (slopsquatting)|||2.3 — API, gói và dữ kiện bịa (slopsquatting)",
      slug: "ai-2-3-ao-giac",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba kiểu bịa: hàm không có, tham số bị bỏ qua trong im lặng, API đúng ở phiên bản khác (React 18/19, Spring Boot 3/4). Kiểm gói npm và Maven trước khi cài, số liệu nghiên cứu về slopsquatting, và bốn bước kiểm nguồn.",
      content: `
${G02_3}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3</span>
<h2>Invented APIs, packages and facts: check that it exists before you trust it</h2>
<p class="lead">AI can produce a function that does not exist, an option nobody reads, a package that was never published, or an "according to the official docs" that the docs never said. This lesson gives you a one-minute check for each kind, using commands that really run.</p>

<h3>Goals</h3>
<ul>
<li>Tell three kinds of invention apart: fails at once, stays silent, and true in another version.</li>
<li>Check a package before installing: existence, age, downloads, repository, install scripts.</li>
<li>Check a claim at its original source.</li>
</ul>

<h3>Why invented things sound right</h3>
<p>Section 0 showed that a model writes what is <em>likely</em> to come next, not what has been checked. If arrays have <code>map</code>, <code>filter</code> and <code>flatMap</code>, then <code>groupBy</code> sounds very reasonable. If another library has <code>timeout</code>, this one probably does too. Invented names <strong>follow naming patterns</strong>, so you cannot spot them just by reading. Ask the machine or the documentation.</p>

<h3>Kind 1: the function does not exist, and running shows it</h3>
<p>Start from the tag <code>goc</code> of lesson 2.1. The task: count bookings per room. The file <code>src/thong-ke.mjs</code> below is an <strong>illustration</strong> written by the author; the output is real.</p>
<pre><code class="language-javascript">import { tatCa } from './kho.mjs';

// Đếm số lịch của mỗi phòng.
export function demTheoPhong() {
  const nhom = tatCa().groupBy((l) =&gt; l.phong);
  return Object.fromEntries(Object.entries(nhom).map(([phong, ds]) =&gt; [phong, ds.length]));
}</code></pre>
<p>Its test, <code>test/thong-ke.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { them, xoaHet } from '../src/kho.mjs';
import { demTheoPhong } from '../src/thong-ke.mjs';

test('đếm số lịch theo phòng', () =&gt; {
  xoaHet();
  for (const phong of ['A1', 'B2', 'A1']) them({ phong });
  assert.deepEqual({ ...demTheoPhong() }, { A1: 2, B2: 1 });
});</code></pre>
<div class="out">$ node --test test/thong-ke.test.mjs | grep -E '^(not ok|ok)|error:'
not ok 1 - đếm số lịch theo phòng
  error: 'tatCa(...).groupBy is not a function'
$ node -v
v22.23.3
$ node -p 'typeof [].groupBy'
undefined
$ node -p 'typeof Object.groupBy'
function</div>
<p>Arrays in Node 22 have no <code>groupBy</code>, but <code>Object.groupBy</code> exists. This was not invented from nothing. According to MDN, some older browser versions had this feature as an array method called <code>group</code>, and it became a static function because of web compatibility problems. The AI has learned old drafts, other libraries and the current standard mixed together. One line fixes it:</p>
<div class="out">$ git diff -U0 src/thong-ke.mjs | tail -2
-  const nhom = tatCa().groupBy((l) =&gt; l.phong);
+  const nhom = Object.groupBy(tatCa(), (l) =&gt; l.phong);
$ node --test test/thong-ke.test.mjs | grep -E '^(not ok|ok)|error:'
ok 1 - đếm số lịch theo phòng</div>
<p>The fastest check is <code>node -p 'typeof ...'</code>. If it prints <code>undefined</code>, the version on your machine does not have it.</p>

<h3>Kind 2: an invented option that runs quietly and does nothing</h3>
<p>This one is nastier. You ask for "call the API, give up after 100 ms". The AI writes <code>fetch(url, { timeout: 100 })</code>. It sounds right, and several HTTP libraries do have that option. Try it against a server that deliberately answers after 1 second:</p>
<pre><code class="language-javascript">import { createServer } from 'node:http';
// Máy chủ cố ý trả lời chậm 1 giây.
const cham = createServer((req, res) =&gt; setTimeout(() =&gt; res.end('ok'), 1000));
await new Promise((xong) =&gt; cham.listen(0, xong));
const url = 'http://localhost:' + cham.address().port;
async function thu(ten, tuyChon) {
  const t = Date.now();
  let kq;
  try { kq = await (await fetch(url, tuyChon)).text(); } catch (e) { kq = e.name; }
  console.log(ten.padEnd(28), kq.padEnd(14), Math.round((Date.now() - t) / 100) * 100, 'ms');
}
await thu('{ timeout: 100 }', { timeout: 100 });
await thu('AbortSignal.timeout(100)', { signal: AbortSignal.timeout(100) });
cham.close();</code></pre>
<div class="out">$ node het-gio.mjs
{ timeout: 100 }             ok             1000 ms
AbortSignal.timeout(100)     TimeoutError   100 ms</div>
<p>Node's built-in <code>fetch</code> ignores <code>timeout</code>. No error, no warning, and it waits the full second. The right way is to pass a <code>signal</code>; when time runs out you get an error named <code>TimeoutError</code>. The lesson: running without errors does not prove that an option works. Create a situation where the option <em>must</em> change the result. TypeScript catches many mistakes like this while you type, which is one reason to use it in a React project.</p>

<h3>Kind 3: real, but in another version</h3>
<p>With React and Spring Boot this is the kind you will meet most. AI learned from many years of code. Two examples checked on this machine:</p>
<div class="out">$ node -p "const r = require('react'); [r.version, typeof r.useState, typeof r.useActionState].join(' | ')"
18.3.1 | function | undefined</div>
<p><code>useActionState</code> arrived with React 19. In a project on 18.3.1 the hook does not exist. On the Java side:</p>
<div class="out">$ cd ~/.m2/repository/org/springframework/boot/spring-boot-test
$ unzip -l 3.5.3/spring-boot-test-3.5.3.jar | grep -c 'mockito/MockBean.class'
1
$ unzip -l 4.2.1/spring-boot-test-4.2.1.jar | grep -c 'mockito/MockBean.class'
0</div>
<p>The 1 and the 0 are the number of matching files inside the package. Spring Boot's <code>@MockBean</code> annotation is there in 3.5.3 and gone in 4.2.1. The Spring Boot 4.0 migration guide says it was removed and replaced by <code>@MockitoBean</code> from Spring Framework. Many older tutorials, and AI too, still write <code>@MockBean</code>.</p>
<p>Prevention: put versions into the task and into the project memory file. For example: <em>"React 18.3.1, Spring Boot 4.2.1, Java 21. Only use APIs available in these versions."</em> Take the versions from <code>package.json</code> and <code>pom.xml</code>, not from memory.</p>

<h3>Invented packages and slopsquatting</h3>
<p>Section 0 introduced the idea: the AI invents a package name, an attacker registers exactly that name and waits for someone to install it. How big is this? Spracklen and colleagues (USENIX Security 2025) had 16 models generate 576,000 Python and JavaScript samples. They found that <strong>19.7%</strong> of the packages mentioned did not exist, covering <strong>205,474</strong> different names. Commercial models invented fewer (at least 5.2%) than open-source ones (21.7%). The same team's article in ;login: reports that about 45% of invented names came back <em>every time</em> the same prompt was repeated. That repetition is what an attacker needs: the invented name is predictable.</p>
<p>Read the numbers properly: they describe the models at the time of the study, not the one you use today. This lesson does not know the rate for your tool. The check does not depend on the number.</p>

<h3>Check a package in one minute, without installing</h3>
<p>This script only reads public information from npm. It does not download or run the package's code. It prints: creation date and number of versions, weekly downloads, repository, scripts that run at install time, and a deprecation notice if there is one.</p>
<pre><code class="language-javascript">// Xem thông tin công khai của gói trên npm registry. Không cài, không chạy mã nào của gói.
for (const ten of process.argv.slice(2)) {
  const r = await fetch('https://registry.npmjs.org/' + ten);
  if (r.status === 404) { console.log(ten, '\\n  KHÔNG TỒN TẠI (404)'); continue; }
  const j = await r.json();
  const moi = j.versions[j['dist-tags'].latest];
  const tai = (await (await fetch('https://api.npmjs.org/downloads/point/last-week/' + ten)).json()).downloads ?? 0;
  const s = moi.scripts ?? {};
  console.log(ten);
  console.log('  tạo ngày     ', j.time.created.slice(0, 10), '·', Object.keys(j.versions).length, 'phiên bản');
  console.log('  tải mỗi tuần ', tai.toLocaleString('vi-VN'));
  console.log('  kho mã       ', moi.repository?.url ?? moi.repository ?? 'KHÔNG GHI');
  console.log('  script lúc cài', ['preinstall', 'install', 'postinstall'].filter((k) =&gt; s[k]).join(', ') || 'không có');
  if (moi.deprecated) console.log('  NGỪNG DÙNG:  ', moi.deprecated);
}</code></pre>
<div class="out">$ node xem-goi.mjs date-fns request esbuild datlich-goi-khong-co-that-2712
date-fns
  tạo ngày      2014-10-06 · 209 phiên bản
  tải mỗi tuần  112.920.281
  kho mã        https://github.com/date-fns/date-fns
  script lúc cài không có
request
  tạo ngày      2011-01-22 · 126 phiên bản
  tải mỗi tuần  12.409.928
  kho mã        git+https://github.com/request/request.git
  script lúc cài không có
  NGỪNG DÙNG:   request has been deprecated, see https://github.com/request/request/issues/3142
esbuild
  tạo ngày      2017-11-26 · 482 phiên bản
  tải mỗi tuần  448.362.705
  kho mã        git+https://github.com/evanw/esbuild.git
  script lúc cài postinstall
datlich-goi-khong-co-that-2712 
  KHÔNG TỒN TẠI (404)</div>
<p>The last name was made up for this lesson; please do not register it. The first three each teach something:</p>
<ul>
<li><code>date-fns</code>: old, widely used, has a repository, runs nothing at install time. Good signs.</li>
<li><code>request</code>: over 12 million downloads a week, yet <strong>deprecated</strong>. High downloads do not mean you should pick it for a new project.</li>
<li><code>esbuild</code>: has a <code>postinstall</code> script, so it may run commands on your machine as soon as you install it. In this well-known package there is a reason. In an unknown package that is the first thing to read.</li>
</ul>
<p>For Maven, ask the central repository directly. 200 means it exists, 404 means it does not:</p>
<div class="out">$ curl -s -o /dev/null -w '%{http_code}\\n' https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-starter-webmvc/maven-metadata.xml
200
$ curl -s -o /dev/null -w '%{http_code}\\n' https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-starter-dat-lich/maven-metadata.xml
404</div>
<p>Existing is not the same as safe, because malicious packages exist too. Keep asking, in this order:</p>
<ol>
<li>Is the name letter for letter the one in the library's official documentation? Go from the docs to the package, not from the AI's answer.</li>
<li>How old is it, how many versions, how many users?</li>
<li>Is the repository real, and does it point back to this package?</li>
<li>Does it run a script at install time?</li>
<li>Do you need it at all? Often ten lines of code are enough.</li>
</ol>
<p>npm has two settings that lower the risk. <code>ignore-scripts</code> blocks install scripts, though some packages will not work without that step. <code>min-release-age</code> only accepts versions published more than a number of days ago; the npm 11 docs describe it. The npm 10.9.9 used here does not have it yet:</p>
<div class="out">$ npm -v
10.9.9
$ npm config ls -l | grep -E 'ignore-scripts|min-release-age'
ignore-scripts = false</div>
<p>That is kind 3 again: a real setting that is missing from the version you run.</p>

<h3>Invented facts: check the source</h3>
<p>AI also invents quotes, numbers, paper titles and links. In a project report, one fake source damages trust in everything else. Four steps:</p>
<ol>
<li><strong>Open the link.</strong> If it does not open, you do not have a source.</li>
<li><strong>Find the sentence.</strong> Use Ctrl+F for the number or keyword on the page itself. A real link to a page that does not say that is common.</li>
<li><strong>Go to the origin.</strong> If a blog cites a study, open the study. Prefer official docs, papers and source code.</li>
<li><strong>Write the date and version.</strong> "True for React 18.3.1, checked 27 December 2026" is more useful than "React supports it".</li>
</ol>
<p>Asking the AI "where is the source?" is a useful starting point. Its answer still has to go through the four steps.</p>

<h3>Common mistakes</h3>
<ul>
<li>Seeing <code>Cannot find module</code> and pasting <code>npm install that-name</code>. The error may also mean the name is not real.</li>
<li>Asking the AI "is this package real?" and believing the answer. Ask the registry.</li>
<li>Letting an agent install packages without asking. Keep installs behind a permission prompt, and always read the diff of <code>package.json</code>, <code>package-lock.json</code> and <code>pom.xml</code>.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Run <code>xem-goi.mjs</code> on every package in your <code>package.json</code>. Explain which ones have install scripts and which are deprecated.</li>
<li>Take a recent piece of AI code that calls a function you have never used. Check it with <code>typeof</code> or with the documentation for your version.</li>
<li>Write two version lines for your project memory file. <em>Hint: <code>npm ls react</code> shows the version that is really installed.</em></li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. <code>fetch(url, { timeout: 100 })</code> runs without errors. Why is it still wrong?</summary><p>The option does not exist, so it is ignored. Only a slow server reveals that it waits the full second.</p></details>
<details><summary>2. A package has 12 million downloads a week. Is that enough to choose it?</summary><p>No. Check whether it is deprecated, and whether you need it.</p></details>
<details><summary>3. The AI writes <code>@MockBean</code> in a Spring Boot 4 project. What is the problem?</summary><p>The annotation was removed in Spring Boot 4.0. Use <code>@MockitoBean</code>. The root cause is a task that did not state the version.</p></details>

<h3>Sources (checked 27 December 2026)</h3>
<ul>
<li>Spracklen et al., <a href="https://arxiv.org/abs/2406.10279v3" target="_blank" rel="noopener">We Have a Package for You!</a>, USENIX Security 2025; and their <a href="https://www.usenix.org/publications/loginonline/we-have-package-you-comprehensive-analysis-package-hallucinations-code" target="_blank" rel="noopener">;login: article</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy" target="_blank" rel="noopener">MDN: Object.groupBy</a> and <a href="https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static" target="_blank" rel="noopener">AbortSignal.timeout</a></li>
<li><a href="https://react.dev/blog/2024/12/05/react-19" target="_blank" rel="noopener">React 19</a> and the <a href="https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide" target="_blank" rel="noopener">Spring Boot 4.0 migration guide</a></li>
<li><a href="https://docs.npmjs.com/cli/v11/using-npm/config" target="_blank" rel="noopener">npm 11 configuration options</a></li>
</ul>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Web security · 8.2: Malicious and look-alike packages</span><span class="lc-sub">Supply-chain risk in more depth</span></span></a>

<h3>Summary</h3>
<ul>
<li>Invented functions usually fail when run. Invented options stay silent. Wrong-version APIs need the documentation of your version.</li>
<li>Before installing: from the official docs to the package, then age, users, repository, install scripts.</li>
<li>A link is not yet a source. Open it and find the sentence.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, npm 10.9.9, React 18.3.1. Downloads change daily, so your numbers will differ.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3</span>
<h2>API, gói và dữ kiện bịa: kiểm sự tồn tại trước khi tin</h2>
<p class="lead">AI có thể viết ra một hàm không có, một tham số không ai đọc, một gói chưa từng được đăng, hay một câu "theo tài liệu chính thức" mà tài liệu không hề nói. Bài này cho bạn cách kiểm từng loại trong khoảng một phút, bằng lệnh chạy thật.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Phân biệt ba kiểu bịa: có lỗi ngay, im lặng, và đúng ở phiên bản khác.</li>
<li>Kiểm một gói trước khi cài: tồn tại, tuổi, lượt tải, kho mã, script chạy lúc cài.</li>
<li>Kiểm một khẳng định bằng nguồn gốc của nó.</li>
</ul>

<h3>Vì sao AI bịa mà nghe vẫn đúng</h3>
<p>Mục 0 đã cho thấy mô hình viết thứ <em>có khả năng</em> đi tiếp, không phải thứ đã được kiểm. Nếu mảng có <code>map</code>, <code>filter</code>, <code>flatMap</code> thì <code>groupBy</code> nghe rất hợp lý. Nếu thư viện khác có <code>timeout</code> thì hàm này chắc cũng có. Tên bịa thường <strong>hợp quy luật đặt tên</strong>, nên bạn không thể nhận ra chỉ bằng cách đọc. Phải hỏi máy hoặc hỏi tài liệu.</p>

<h3>Kiểu 1: hàm không có, chạy là lộ</h3>
<p>Bắt đầu từ tag <code>goc</code> của bài 2.1. Việc giao: đếm số lịch của mỗi phòng. Tệp <code>src/thong-ke.mjs</code> sau là <strong>ví dụ minh họa</strong> do người soạn viết; kết quả chạy là thật.</p>
<pre><code class="language-javascript">import { tatCa } from './kho.mjs';

// Đếm số lịch của mỗi phòng.
export function demTheoPhong() {
  const nhom = tatCa().groupBy((l) =&gt; l.phong);
  return Object.fromEntries(Object.entries(nhom).map(([phong, ds]) =&gt; [phong, ds.length]));
}</code></pre>
<p>Test đi kèm, <code>test/thong-ke.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { them, xoaHet } from '../src/kho.mjs';
import { demTheoPhong } from '../src/thong-ke.mjs';

test('đếm số lịch theo phòng', () =&gt; {
  xoaHet();
  for (const phong of ['A1', 'B2', 'A1']) them({ phong });
  assert.deepEqual({ ...demTheoPhong() }, { A1: 2, B2: 1 });
});</code></pre>
<div class="out">$ node --test test/thong-ke.test.mjs | grep -E '^(not ok|ok)|error:'
not ok 1 - đếm số lịch theo phòng
  error: 'tatCa(...).groupBy is not a function'
$ node -v
v22.23.3
$ node -p 'typeof [].groupBy'
undefined
$ node -p 'typeof Object.groupBy'
function</div>
<p>Mảng trong Node 22 không có <code>groupBy</code>, nhưng <code>Object.groupBy</code> thì có. Đây không phải bịa từ hư không. Theo MDN, vài phiên bản trình duyệt cũ từng cài tính năng này thành phương thức của mảng, tên là <code>group</code>, rồi nó được chuyển thành hàm tĩnh vì vấn đề tương thích web. AI học lẫn lộn bản nháp cũ, thư viện khác và chuẩn hiện tại. Sửa một dòng:</p>
<div class="out">$ git diff -U0 src/thong-ke.mjs | tail -2
-  const nhom = tatCa().groupBy((l) =&gt; l.phong);
+  const nhom = Object.groupBy(tatCa(), (l) =&gt; l.phong);
$ node --test test/thong-ke.test.mjs | grep -E '^(not ok|ok)|error:'
ok 1 - đếm số lịch theo phòng</div>
<p>Cách kiểm nhanh nhất là lệnh <code>node -p 'typeof ...'</code>. Kết quả <code>undefined</code> nghĩa là phiên bản trên máy bạn không có thứ đó.</p>

<h3>Kiểu 2: tham số bịa, chạy êm mà không làm gì</h3>
<p>Kiểu này khó chịu hơn. Bạn yêu cầu "gọi API, quá 100 ms thì bỏ". AI viết <code>fetch(url, { timeout: 100 })</code>. Nghe hợp lý, nhiều thư viện HTTP có đúng tùy chọn đó. Thử với một máy chủ cố ý trả lời chậm 1 giây:</p>
<pre><code class="language-javascript">import { createServer } from 'node:http';
// Máy chủ cố ý trả lời chậm 1 giây.
const cham = createServer((req, res) =&gt; setTimeout(() =&gt; res.end('ok'), 1000));
await new Promise((xong) =&gt; cham.listen(0, xong));
const url = 'http://localhost:' + cham.address().port;
async function thu(ten, tuyChon) {
  const t = Date.now();
  let kq;
  try { kq = await (await fetch(url, tuyChon)).text(); } catch (e) { kq = e.name; }
  console.log(ten.padEnd(28), kq.padEnd(14), Math.round((Date.now() - t) / 100) * 100, 'ms');
}
await thu('{ timeout: 100 }', { timeout: 100 });
await thu('AbortSignal.timeout(100)', { signal: AbortSignal.timeout(100) });
cham.close();</code></pre>
<div class="out">$ node het-gio.mjs
{ timeout: 100 }             ok             1000 ms
AbortSignal.timeout(100)     TimeoutError   100 ms</div>
<p><code>fetch</code> có sẵn của Node bỏ qua tùy chọn <code>timeout</code>. Không lỗi, không cảnh báo, và nó chờ đủ 1 giây. Cách đúng là truyền <code>signal</code>; khi hết giờ, bạn nhận lỗi tên <code>TimeoutError</code>. Bài học: chạy không lỗi chưa chứng minh tùy chọn có tác dụng. Hãy tạo tình huống mà tùy chọn đó <em>phải</em> làm kết quả khác đi. TypeScript bắt được nhiều lỗi kiểu này ngay lúc gõ, đó là một lý do nên dùng nó trong đồ án React.</p>

<h3>Kiểu 3: có thật, nhưng ở phiên bản khác</h3>
<p>Với React và Spring Boot, đây là kiểu bạn sẽ gặp nhiều nhất. AI học từ mã của nhiều năm. Hai ví dụ kiểm trên máy:</p>
<div class="out">$ node -p "const r = require('react'); [r.version, typeof r.useState, typeof r.useActionState].join(' | ')"
18.3.1 | function | undefined</div>
<p><code>useActionState</code> được giới thiệu cùng React 19. Dự án đang ở 18.3.1 thì hook này không tồn tại. Còn bên Java:</p>
<div class="out">$ cd ~/.m2/repository/org/springframework/boot/spring-boot-test
$ unzip -l 3.5.3/spring-boot-test-3.5.3.jar | grep -c 'mockito/MockBean.class'
1
$ unzip -l 4.2.1/spring-boot-test-4.2.1.jar | grep -c 'mockito/MockBean.class'
0</div>
<p>Số 1 và số 0 là số tệp tìm thấy trong gói. Annotation <code>@MockBean</code> của Spring Boot có ở bản 3.5.3 và không còn ở bản 4.2.1. Hướng dẫn nâng cấp Spring Boot 4.0 ghi rõ nó đã bị gỡ, thay bằng <code>@MockitoBean</code> của Spring Framework. Rất nhiều bài hướng dẫn cũ, và cả AI, vẫn viết <code>@MockBean</code>.</p>
<p>Cách phòng: ghi phiên bản vào câu giao việc và vào tệp bộ nhớ dự án. Ví dụ <em>"React 18.3.1, Spring Boot 4.2.1, Java 21. Chỉ dùng API có trong các phiên bản này."</em> Phiên bản đúng nằm trong <code>package.json</code> và <code>pom.xml</code>, đừng ghi theo trí nhớ.</p>

<h3>Gói bịa và slopsquatting</h3>
<p>Mục 0 đã giới thiệu: AI bịa tên gói, kẻ xấu đăng ký đúng tên đó rồi chờ người cài. Chuyện này lớn tới đâu? Nghiên cứu của Spracklen và cộng sự (USENIX Security 2025) cho 16 mô hình sinh 576.000 mẫu mã Python và JavaScript. Họ thấy <strong>19,7%</strong> lượt gói được nhắc tới là không tồn tại, gồm <strong>205.474</strong> tên khác nhau. Mô hình thương mại bịa ít hơn (ít nhất 5,2%) so với mô hình mã nguồn mở (21,7%). Bài viết của chính nhóm này trên tạp chí ;login: cho biết khoảng 45% tên bịa xuất hiện lại <em>mọi lần</em> khi hỏi lại cùng câu. Tính lặp lại đó là thứ kẻ xấu cần: tên bịa đoán trước được.</p>
<p>Đọc số cho đúng: đó là các mô hình ở thời điểm nghiên cứu, không phải mô hình bạn dùng hôm nay. Tỷ lệ của công cụ bạn dùng thì bài này không biết. Cách kiểm thì không phụ thuộc vào con số.</p>

<h3>Kiểm gói trong một phút, không cài</h3>
<p>Script sau chỉ đọc thông tin công khai trên npm. Nó không tải và không chạy mã của gói.</p>
<pre><code class="language-javascript">// Xem thông tin công khai của gói trên npm registry. Không cài, không chạy mã nào của gói.
for (const ten of process.argv.slice(2)) {
  const r = await fetch('https://registry.npmjs.org/' + ten);
  if (r.status === 404) { console.log(ten, '\\n  KHÔNG TỒN TẠI (404)'); continue; }
  const j = await r.json();
  const moi = j.versions[j['dist-tags'].latest];
  const tai = (await (await fetch('https://api.npmjs.org/downloads/point/last-week/' + ten)).json()).downloads ?? 0;
  const s = moi.scripts ?? {};
  console.log(ten);
  console.log('  tạo ngày     ', j.time.created.slice(0, 10), '·', Object.keys(j.versions).length, 'phiên bản');
  console.log('  tải mỗi tuần ', tai.toLocaleString('vi-VN'));
  console.log('  kho mã       ', moi.repository?.url ?? moi.repository ?? 'KHÔNG GHI');
  console.log('  script lúc cài', ['preinstall', 'install', 'postinstall'].filter((k) =&gt; s[k]).join(', ') || 'không có');
  if (moi.deprecated) console.log('  NGỪNG DÙNG:  ', moi.deprecated);
}</code></pre>
<div class="out">$ node xem-goi.mjs date-fns request esbuild datlich-goi-khong-co-that-2712
date-fns
  tạo ngày      2014-10-06 · 209 phiên bản
  tải mỗi tuần  112.920.281
  kho mã        https://github.com/date-fns/date-fns
  script lúc cài không có
request
  tạo ngày      2011-01-22 · 126 phiên bản
  tải mỗi tuần  12.409.928
  kho mã        git+https://github.com/request/request.git
  script lúc cài không có
  NGỪNG DÙNG:   request has been deprecated, see https://github.com/request/request/issues/3142
esbuild
  tạo ngày      2017-11-26 · 482 phiên bản
  tải mỗi tuần  448.362.705
  kho mã        git+https://github.com/evanw/esbuild.git
  script lúc cài postinstall
datlich-goi-khong-co-that-2712 
  KHÔNG TỒN TẠI (404)</div>
<p>Tên cuối là tên đặt ra cho bài học, đừng đăng ký nó. Ba gói đầu cho ba bài học:</p>
<ul>
<li><code>date-fns</code>: lâu năm, nhiều người dùng, có kho mã, không chạy gì lúc cài. Dấu hiệu tốt.</li>
<li><code>request</code>: hơn 12 triệu lượt tải mỗi tuần nhưng <strong>đã ngừng phát triển</strong>. Lượt tải cao không có nghĩa là nên dùng cho dự án mới.</li>
<li><code>esbuild</code>: có script <code>postinstall</code>, tức là gói được chạy lệnh trên máy bạn ngay khi cài. Ở gói nổi tiếng này việc đó có lý do. Ở một gói lạ, đó là chỗ phải đọc kỹ nhất.</li>
</ul>
<p>Với Maven, hỏi thẳng kho trung tâm. Mã 200 là có, 404 là không có:</p>
<div class="out">$ curl -s -o /dev/null -w '%{http_code}\\n' https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-starter-webmvc/maven-metadata.xml
200
$ curl -s -o /dev/null -w '%{http_code}\\n' https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-starter-dat-lich/maven-metadata.xml
404</div>
<p>Có tồn tại chưa phải là an toàn, vì gói độc cũng tồn tại. Hãy hỏi tiếp theo thứ tự này:</p>
<ol>
<li>Tên có đúng từng chữ như trong tài liệu chính thức của thư viện không? Hãy đi từ trang tài liệu tới gói, đừng đi từ câu trả lời của AI.</li>
<li>Tạo bao lâu rồi, bao nhiêu phiên bản, bao nhiêu người dùng?</li>
<li>Kho mã có thật không, có trỏ ngược lại đúng gói này không?</li>
<li>Có script chạy lúc cài không?</li>
<li>Có thật cần gói này không? Nhiều khi mười dòng mã là đủ.</li>
</ol>
<p>npm có hai tùy chọn giúp giảm rủi ro. <code>ignore-scripts</code> chặn script lúc cài, nhưng một số gói sẽ không hoạt động nếu thiếu bước đó. <code>min-release-age</code> chỉ nhận phiên bản đã đăng quá số ngày bạn đặt; tài liệu npm 11 có ghi tùy chọn này. Kiểm trên npm 10.9.9 của bài thì chưa có nó:</p>
<div class="out">$ npm -v
10.9.9
$ npm config ls -l | grep -E 'ignore-scripts|min-release-age'
ignore-scripts = false</div>
<p>Đây lại chính là kiểu 3: một tùy chọn có thật, nhưng không có ở phiên bản bạn đang chạy.</p>

<h3>Dữ kiện bịa: kiểm nguồn</h3>
<p>AI cũng bịa câu trích, số liệu, tên bài báo và đường link. Trong báo cáo đồ án, một nguồn không có thật làm mất niềm tin vào cả phần còn lại. Bốn bước kiểm:</p>
<ol>
<li><strong>Mở link.</strong> Không mở được thì coi như chưa có nguồn.</li>
<li><strong>Tìm đúng câu.</strong> Dùng Ctrl+F tìm con số hoặc từ khóa ngay trong trang. Link có thật mà trang không nói điều đó là chuyện thường gặp.</li>
<li><strong>Về nguồn gốc.</strong> Bài blog dẫn nghiên cứu thì mở nghiên cứu. Ưu tiên tài liệu chính thức, bài báo, mã nguồn.</li>
<li><strong>Ghi ngày và phiên bản.</strong> "Đúng với React 18.3.1, tra ngày 27/12/2026" có ích hơn "React hỗ trợ".</li>
</ol>
<p>Câu hỏi "nguồn ở đâu?" gửi cho AI là hữu ích để có chỗ bắt đầu. Nhưng câu trả lời của nó vẫn cần đi qua bốn bước trên.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Thấy <code>Cannot find module</code> rồi dán ngay <code>npm install tên-đó</code>. Lỗi này cũng có thể có nghĩa là tên không có thật.</li>
<li>Hỏi lại AI "gói này có thật không?" rồi tin câu trả lời. Hãy hỏi registry.</li>
<li>Để agent tự cài gói không cần hỏi. Hãy giữ việc cài gói ở chế độ phải xin phép, và luôn xem diff của <code>package.json</code>, <code>package-lock.json</code>, <code>pom.xml</code>.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Chạy <code>xem-goi.mjs</code> cho mọi gói trong <code>package.json</code> của bạn. Giải thích được gói nào có script lúc cài, gói nào đã ngừng.</li>
<li>Lấy một đoạn mã AI gần đây có gọi hàm bạn chưa từng dùng. Kiểm bằng <code>typeof</code>, hoặc bằng tài liệu đúng phiên bản.</li>
<li>Viết hai dòng phiên bản cho tệp bộ nhớ dự án của bạn. <em>Gợi ý: lệnh <code>npm ls react</code> cho biết phiên bản đang cài thật.</em></li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. <code>fetch(url, { timeout: 100 })</code> chạy không lỗi. Vì sao vẫn sai?</summary><p>Tùy chọn không tồn tại nên bị bỏ qua. Phải thử với máy chủ chậm mới thấy nó chờ đủ 1 giây.</p></details>
<details><summary>2. Gói có 12 triệu lượt tải mỗi tuần. Đủ để chọn chưa?</summary><p>Chưa. Kiểm nó có bị đánh dấu ngừng dùng không, và bạn có cần nó không.</p></details>
<details><summary>3. AI viết <code>@MockBean</code> trong dự án Spring Boot 4. Vấn đề là gì?</summary><p>Annotation này đã bị gỡ ở Spring Boot 4.0. Dùng <code>@MockitoBean</code>. Gốc của lỗi là câu giao việc không ghi phiên bản.</p></details>

<h3>Nguồn (tra ngày 27/12/2026)</h3>
<ul>
<li>Spracklen và cộng sự, <a href="https://arxiv.org/abs/2406.10279v3" target="_blank" rel="noopener">We Have a Package for You!</a>, USENIX Security 2025; và <a href="https://www.usenix.org/publications/loginonline/we-have-package-you-comprehensive-analysis-package-hallucinations-code" target="_blank" rel="noopener">bài tóm tắt trên ;login:</a></li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy" target="_blank" rel="noopener">MDN: Object.groupBy</a> và <a href="https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static" target="_blank" rel="noopener">AbortSignal.timeout</a></li>
<li><a href="https://react.dev/blog/2024/12/05/react-19" target="_blank" rel="noopener">React 19</a> và <a href="https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide" target="_blank" rel="noopener">hướng dẫn nâng cấp Spring Boot 4.0</a></li>
<li><a href="https://docs.npmjs.com/cli/v11/using-npm/config" target="_blank" rel="noopener">npm 11: các tùy chọn cấu hình</a></li>
</ul>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Bảo mật web · 8.2: Gói độc và giả tên</span><span class="lc-sub">Đi sâu vào rủi ro chuỗi cung ứng</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Hàm bịa thường lộ khi chạy. Tham số bịa thì im lặng. API sai phiên bản cần đối chiếu với tài liệu đúng bản.</li>
<li>Trước khi cài: từ tài liệu chính thức tới gói, rồi xem tuổi, người dùng, kho mã, script lúc cài.</li>
<li>Có link chưa phải có nguồn. Mở ra và tìm đúng câu.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, npm 10.9.9, React 18.3.1. Lượt tải đổi mỗi ngày, số của bạn sẽ khác.</em></p>
</div>
`,
    },
    {
      title: "2.4 — Security review of generated code|||2.4 — Rà soát bảo mật code sinh ra",
      slug: "ai-2-4-bao-mat",
      type: "LESSON",
      isFreePreview: true,
      description: "Rà một diff chạy đúng mà không an toàn: thiếu kiểm chủ sở hữu (IDOR), CORS mở toang, lộ dấu vết lỗi, SQL ghép chuỗi, khoá trong mã. Viết bảng quyền thành test, vá, chạy lại, và biết giới hạn của công cụ quét.",
      content: `
${G02_4}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4</span>
<h2>Security review of generated code: working is not the same as safe</h2>
<p class="lead">A feature can do exactly what was asked and still let a stranger read and delete other people's data. In this lesson you review a real diff on <code>datlich</code> and find a missing permission check, wide-open CORS, leaked error details, SQL built from strings and a key inside the code. Each one is proven with a test or a command, then fixed.</p>
<div class="callout warn"><strong>Boundary:</strong> everything here runs on your own machine with fake data. Do not try it on your school portal, a friend's site, or any system you have no permission to test.</div>

<h3>Goals</h3>
<ul>
<li>Recognise five security mistakes that are common in generated code.</li>
<li>Write a permission table and turn it into tests.</li>
<li>Know what automatic scanners can see, and what they cannot.</li>
</ul>

<h3>Why AI often leaves this out</h3>
<p>AI does what you ask. "Add viewing and cancelling a booking" does not say who may view or cancel. The missing part does not break the program either, so no red error points at it. The security company Veracode gave more than 100 models 80 coding tasks with security traps and reported flaws in about <strong>45%</strong> of cases. When you read that number, remember that the tasks were chosen around known weaknesses and that Veracode sells scanning tools. The practical conclusion still holds: security needs its own reading pass.</p>

<h3>The diff to review</h3>
<p>The task: <em>"Add viewing and cancelling a booking by id."</em> In lesson 1.1 you added cancelling to the single-file version, which had no login. The layered version does, and that raises a new question. Create a branch from the tag <code>goc</code> of lesson 2.1 and add this line at the end of <code>src/kho.mjs</code>: <code>export const xoa = (id) =&gt; { ds = ds.filter((l) =&gt; l.id !== id); };</code> (<code>xoa</code> = delete). The API part below is an <strong>illustration</strong> written by the author:</p>
<div class="out">$ git diff goc -- src/api.mjs
diff --git a/src/api.mjs b/src/api.mjs
index b2a9be4..13623a9 100644
--- a/src/api.mjs
+++ b/src/api.mjs
@@ -1,5 +1,6 @@
 import { createServer } from 'node:http';
 import { datLich, LoiNghiepVu } from './dich-vu.mjs';
+import { timTheoId, xoa } from './kho.mjs';
 
 // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
 const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };
@@ -15,6 +16,8 @@ export const server = createServer(async (req, res) =&gt; {
     res.writeHead(ma, { 'content-type': 'application/json' });
     res.end(JSON.stringify(duLieu));
   };
+  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*');
+  res.setHeader('access-control-allow-credentials', 'true');
   try {
     const nguoi = PHIEN[(req.headers.authorization ?? '').replace('Bearer ', '')];
     if (!nguoi) return tra(401, { loi: 'CHUA_DANG_NHAP' });
@@ -22,10 +25,17 @@ export const server = createServer(async (req, res) =&gt; {
       const body = await docBody(req);
       return tra(201, datLich({ ...body, nguoiDat: nguoi }));
     }
+    if (req.url.startsWith('/lich/')) {
+      const id = Number(req.url.slice(6));
+      const lich = timTheoId(id);
+      if (!lich) return tra(404, { loi: 'KHONG_TIM_THAY' });
+      if (req.method === 'GET') return tra(200, lich);
+      if (req.method === 'DELETE') { xoa(id); return tra(200, { daHuy: id }); }
+    }
     return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
   } catch (e) {
     if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
     console.error(e);
-    return tra(500, { loi: 'LOI_MAY_CHU' });
+    return tra(500, { loi: 'LOI_MAY_CHU', chiTiet: e.stack });
   }
 });</div>
<p>Its two tests both try An with An's own booking:</p>
<div class="out">$ node --test test/xem-huy.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - An xem được lịch của An
ok 2 - An hủy được lịch của An
# tests 2
# pass 2
# fail 0</div>
<p>Both green. Before reading on, try to find the problems yourself: there are at least three in that diff.</p>

<h3>Mistake 1: logged in, but nobody asked "whose booking is this?"</h3>
<p>There are two different questions. <strong>Authentication</strong>: who are you? <strong>Authorization</strong>: may you do this to <em>this particular record</em>? The diff only answers the first. Bình logs in properly, changes the number in the URL, and reaches An's booking.</p>
<p>This is called <strong>IDOR</strong>, or <strong>BOLA</strong> in OWASP's wording. It is number one in the OWASP API Security Top 10 (2023), and OWASP describes it as extremely common. It is also easy to make in student projects with "my" features: my orders, my submissions, my bookings.</p>

<h3>Write the permission table before the fix</h3>
<p>Draw a table: rows are callers (owner, someone else, not logged in), columns are actions. Fill in the expected status for each cell. You can write it without knowing the code. Then turn it into <code>test/quyen.test.mjs</code>. The last two tests cover the next two mistakes: an unknown site must not be allowed to read the reply, and a 500 must not include source details.</p>
<pre><code class="language-javascript">import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/api.mjs';
import { them, xoaHet, timTheoId } from '../src/kho.mjs';

let goc;
before(() =&gt; new Promise((xong) =&gt; server.listen(0, () =&gt; { goc = 'http://localhost:' + server.address().port; xong(); })));
after(() =&gt; server.close());
beforeEach(() =&gt; { xoaHet(); them({ phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 }); });

// Bảng quyền trên lịch số 1 của An: [phương thức, phiên, mã mong đợi, lịch còn không]
const BANG = [
  ['GET', 'phien-an', 200, true],
  ['GET', 'phien-binh', 403, true],
  ['GET', null, 401, true],
  ['DELETE', 'phien-an', 200, false],
  ['DELETE', 'phien-binh', 403, true],
  ['DELETE', null, 401, true],
];
for (const [method, phien, ma, con] of BANG) {
  test([method, phien ?? 'chưa đăng nhập', '-&gt;', ma].join(' '), async () =&gt; {
    const headers = phien ? { authorization: 'Bearer ' + phien } : {};
    const r = await fetch(goc + '/lich/1', { method, headers });
    assert.equal(r.status, ma);
    assert.equal(Boolean(timTheoId(1)), con);
  });
}
test('trang lạ không được đọc trả lời kèm phiên', async () =&gt; {
  const r = await fetch(goc + '/lich/1', { headers: { authorization: 'Bearer phien-an', origin: 'https://trang-la.invalid' } });
  assert.notEqual(r.headers.get('access-control-allow-origin'), 'https://trang-la.invalid');
});
test('lỗi 500 không kèm dấu vết mã nguồn', async () =&gt; {
  const r = await fetch(goc + '/lich', { method: 'POST', headers: { authorization: 'Bearer phien-an' }, body: '{hong' });
  assert.doesNotMatch(await r.text(), /api\\.mjs|SyntaxError/);
});</code></pre>
<div class="out">$ node --test test/quyen.test.mjs 2&gt;/dev/null | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - GET phien-an -&gt; 200
not ok 2 - GET phien-binh -&gt; 403
ok 3 - GET chưa đăng nhập -&gt; 401
ok 4 - DELETE phien-an -&gt; 200
not ok 5 - DELETE phien-binh -&gt; 403
ok 6 - DELETE chưa đăng nhập -&gt; 401
not ok 7 - trang lạ không được đọc trả lời kèm phiên
not ok 8 - lỗi 500 không kèm dấu vết mã nguồn
# tests 8
# pass 4
# fail 4</div>
<p>Four are red. Notice that the test does more than read the status code. It also checks <strong>whether the booking is still there</strong>, because an API can answer 403 after it has already deleted something.</p>

<h3>Mistake 2: wide-open CORS</h3>
<p>By default a browser does not let a page on <code>a.com</code> read replies from <code>b.com</code>. <strong>CORS</strong> is how a server says "this page may read". When React meets a CORS error, many people and many AIs fix it by allowing everyone. The line <code>req.headers.origin ?? '*'</code> is wider than it looks: it copies back whatever site is asking, together with <code>allow-credentials: true</code>.</p>
<p>To be fair: <code>datlich</code> uses an <code>Authorization</code> header, which browsers do not send on their own, so the damage here is limited. If your project keeps the session in a cookie that is sent across sites, an unknown page could read the data of a logged-in user. The right answer is a short list of your own origins. CORS does not replace permission checks either: it only restricts browsers, and <code>curl</code> does not care.</p>

<h3>Mistake 3: sending the error trace to the user</h3>
<p><code>chiTiet: e.stack</code> is handy while debugging. It also sends file names, paths and code structure to anyone who submits a broken request. Details belong in the server log; the user needs only an error code. The original did this correctly, and the diff made it worse.</p>

<h3>Fix and run again</h3>
<p>Add the list of origins near the top: <code>const NGUON_DUOC_PHEP = new Set(['http://localhost:5173']);</code> (Vite's default port). The rest:</p>
<div class="out">$ git diff -U0 -- src/api.mjs | grep -E '^[-+] '
-  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*');
-  res.setHeader('access-control-allow-credentials', 'true');
+  if (NGUON_DUOC_PHEP.has(req.headers.origin)) {
+    res.setHeader('access-control-allow-origin', req.headers.origin);
+    res.setHeader('vary', 'origin');
+  }
+      if (lich.nguoiDat !== nguoi) return tra(403, { loi: 'KHONG_PHAI_CHU' });
-    return tra(500, { loi: 'LOI_MAY_CHU', chiTiet: e.stack });
+    return tra(500, { loi: 'LOI_MAY_CHU' });</div>
<div class="out">$ node --test test/quyen.test.mjs 2&gt;/dev/null | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - GET phien-an -&gt; 200
ok 2 - GET phien-binh -&gt; 403
ok 3 - GET chưa đăng nhập -&gt; 401
ok 4 - DELETE phien-an -&gt; 200
ok 5 - DELETE phien-binh -&gt; 403
ok 6 - DELETE chưa đăng nhập -&gt; 401
ok 7 - trang lạ không được đọc trả lời kèm phiên
ok 8 - lỗi 500 không kèm dấu vết mã nguồn
# tests 8
# pass 8
# fail 0
$ npm test 2&gt;/dev/null | grep -E '^# (tests|pass|fail)'
# tests 16
# pass 16
# fail 0</div>
<p>The owner check sits <strong>before</strong> both the GET and the DELETE branch, so any new action added to this block is protected too. Some teams answer 404 instead of 403 so as not to reveal that the booking exists. Both work if the whole project is consistent. A real API must also answer the browser's <code>OPTIONS</code> request; this lab repo does not, while Spring Boot does it for you once CORS is configured.</p>
<p>In Spring Boot, a neat way is to put the owner into the query itself, for example <code>findByIdAndNguoiDat(id, username)</code>, with the name taken from the login session. Never take the user name from the body or the URL, because the caller can type anything there.</p>

<h3>Mistake 4: building SQL from strings</h3>
<p>The lab keeps data in memory, but your project uses PostgreSQL. Try it with the SQLite built into Node; the data lives in memory and disappears when the program stops. The first function joins the user's text into the SQL, the second sends it separately through <code>?</code>:</p>
<pre><code class="language-javascript">import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE lich (id INTEGER, nguoi_dat TEXT, ghi_chu TEXT)");
db.exec("INSERT INTO lich VALUES (1,'an','ôn thi SWT301'), (2,'binh','họp nhóm SWP391'), (3,'binh','gặp riêng cô chủ nhiệm')");

// Bản AI viết: ghép chuỗi người dùng gõ vào câu SQL.
const timGhepChuoi = (nguoi, q) =&gt;
  db.prepare("SELECT id, ghi_chu FROM lich WHERE nguoi_dat = '" + nguoi + "' AND ghi_chu LIKE '%" + q + "%'").all();
// Bản sửa: câu SQL cố định, giá trị đi riêng qua dấu ?.
const timThamSo = (nguoi, q) =&gt;
  db.prepare("SELECT id, ghi_chu FROM lich WHERE nguoi_dat = ? AND ghi_chu LIKE '%' || ? || '%'").all(nguoi, q);

const inRa = (ten, ds) =&gt; console.log(ten.padEnd(26), ds.map((d) =&gt; d.id + ' ' + d.ghi_chu).join(' | ') || '(không có dòng nào)');
const la = "' OR 1=1 --";
inRa('ghép chuỗi, gõ "ôn"', timGhepChuoi('an', 'ôn'));
inRa('ghép chuỗi, gõ ký tự lạ', timGhepChuoi('an', la));
inRa('tham số, gõ "ôn"', timThamSo('an', 'ôn'));
inRa('tham số, gõ ký tự lạ', timThamSo('an', la));</code></pre>
<div class="out">$ node tim.mjs
ghép chuỗi, gõ "ôn"        1 ôn thi SWT301
ghép chuỗi, gõ ký tự lạ    1 ôn thi SWT301 | 2 họp nhóm SWP391 | 3 gặp riêng cô chủ nhiệm
tham số, gõ "ôn"           1 ôn thi SWT301
tham số, gõ ký tự lạ       (không có dòng nào)</div>
<p>An's search box returned Bình's notes. The single quote in the user's text <em>closed</em> the string, and what followed became a command. With parameters, the SQL is fixed first and the typed text is only data. In Spring Data JPA, use method names or <code>@Query</code> with <code>:q</code>, never string addition. When reviewing AI code, look for a <code>+</code> near the word <code>SELECT</code>.</p>

<h3>Mistake 5: a key inside the code</h3>
<p>AI often writes <code>const API_KEY = '...'</code> so that an example runs, and the user pastes a real key there. <code>gitleaks</code> scans what you are about to commit. The key here is fake, generated at run time, and <code>--redact</code> hides it. In the first run the file contains the key; in the second it reads from <code>process.env</code>:</p>
<div class="out">$ gitleaks git --staged --redact -v --no-banner .
RuleID:      github-pat
File:        cau-hinh.mjs
Line:        1
leaks found: 1
$ gitleaks git --staged --redact -v --no-banner .
no leaks found</div>
<p>If a key has reached GitHub, <strong>revoke</strong> it where it was issued. Deleting it from the code is not enough, because git history keeps it. React has one more trap: everything in front-end code reaches the user, including environment variables that start with <code>VITE_</code>. Secret keys belong on the server.</p>

<h3>How far do automatic tools go?</h3>
<p>One simple search already pointed at two places worth reading in the AI version:</p>
<div class="out">$ git grep -nE "allow-origin|e\\.stack|innerHTML|exec\\(|SELECT .*\\+" -- src
src/api.mjs:19:  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*');
src/api.mjs:39:    return tra(500, { loi: 'LOI_MAY_CHU', chiTiet: e.stack });</div>
<p>But it said nothing about mistake 1, the most serious one. The reason: mistake 1 is a <strong>missing</strong> line, and only someone who knows the rule "you see your own bookings" can notice it is missing. Tools such as Semgrep and CodeQL understand code far better than a text search and are well worth having in CI. <code>npm audit</code> reports libraries with published vulnerabilities. Still, the rules of your own application have to be written as tests by you. This lesson did not run Semgrep or CodeQL.</p>

<h3>Security checklist for a diff</h3>
<ol>
<li>Every new API path: who can call it? Does it check the owner of <em>that record</em>?</li>
<li>User name, role, price: taken from the session and the server, or trusted from the body?</li>
<li>Is any user text joined into SQL, HTML or a system command?</li>
<li>Were CORS, cookies or access rights loosened "to make it work"?</li>
<li>Any key, password or real data in code, tests or logs?</li>
<li>Does an error reply reveal internal details?</li>
</ol>
<p>Put the permission rule into the task itself: <em>"Only the owner may view and cancel; others get 403; not logged in gets 401; write tests for all six cases."</em> It is a short sentence and it prevents mistake 1 from the start.</p>

<h3>Common mistakes</h3>
<ul>
<li>Hiding the "Cancel" button in React and calling that authorization. People can still call the API directly.</li>
<li>Switching ids from numbers to UUIDs and considering it done. Hard-to-guess ids reduce probing; they do not replace the owner check.</li>
<li>Pasting a whole <code>.env</code> file into a chat to get help with an error.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Add an admin role that may cancel anyone's booking but may not read private notes. Add rows to the permission table <em>before</em> writing code. <em>Hint: <code>PHIEN</code> has to hold a role as well.</em></li>
<li>Take one "my ..." API from your project. Log in with two test accounts of your own and use one to request an id that belongs to the other. Turn the result into a test.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Bình has a valid session. Why must he still get 403?</summary><p>A valid session only says who Bình is. Booking 1 belongs to An, so Bình has no right to that record.</p></details>
<details><summary>2. Why does the test check that the booking is still stored after a 403?</summary><p>The status code and the action are separate things. If the delete ran before the check, the data is gone anyway.</p></details>
<details><summary>3. A scanner reports 0 problems. What can you conclude?</summary><p>It did not find the patterns it knows. It says nothing about your application's own permission rules.</p></details>

<h3>Sources (checked 27 December 2026)</h3>
<ul>
<li><a href="https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization" target="_blank" rel="noopener">OWASP API1:2023, Broken Object Level Authorization</a></li>
<li><a href="https://www.veracode.com/blog/ai-generated-code-security-risks/" target="_blank" rel="noopener">Veracode on the security risks of AI code</a> and the <a href="https://www.businesswire.com/news/home/20250730694951/en" target="_blank" rel="noopener">2025 report announcement</a></li>
</ul>

<h3>Go deeper in the Web security course</h3>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-3-1-idor" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Web security · 3.1: IDOR / BOLA</span><span class="lc-sub">Reading other people's data, and how to stop it</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-1-1-sql" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Web security · 1.1: SQL injection</span><span class="lc-sub">Parameterised queries, with a Spring Boot part</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-5-2-cors" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Web security · 5.2: CORS misconfiguration</span><span class="lc-sub">Why "allow everyone" is a trap</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-7-2-git" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Web security · 7.2: Secrets in Git history</span><span class="lc-sub">When a key was already committed</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Web security · 10.2: Scanning tools</span><span class="lc-sub">ZAP, Semgrep, CodeQL</span></span></a>

<h3>Summary</h3>
<ul>
<li>The most serious mistake is often a missing line: nobody asked whose record this is.</li>
<li>Write the permission table first, turn it into tests, and check both the status and the data.</li>
<li>Scanners find known patterns. Your business rules are your job.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3 (<code>node:sqlite</code> may print an experimental warning), gitleaks 8.30.1, run on 27 December 2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4</span>
<h2>Rà soát bảo mật mã AI sinh ra: chạy được chưa có nghĩa là an toàn</h2>
<p class="lead">Một chức năng có thể làm đúng yêu cầu mà vẫn cho người lạ xem và xóa dữ liệu của người khác. Bài này rà một diff thật trên <code>datlich</code>, tìm ra lỗi kiểm quyền, CORS mở toang, lộ thông tin lỗi, SQL ghép chuỗi và khóa nằm trong mã. Mỗi lỗi đều có test hoặc lệnh chứng minh, rồi được vá.</p>
<div class="callout warn"><strong>Ranh giới:</strong> mọi thứ trong bài chạy trên máy của bạn, với dữ liệu giả. Đừng thử trên cổng thông tin của trường, web của bạn bè hay bất kỳ hệ thống nào bạn không được phép kiểm thử.</div>

<h3>Mục tiêu</h3>
<ul>
<li>Nhận ra năm lỗi bảo mật hay gặp trong mã được sinh ra.</li>
<li>Viết bảng quyền và biến nó thành test.</li>
<li>Biết công cụ quét tự động giúp được gì, và không thấy được gì.</li>
</ul>

<h3>Vì sao AI hay bỏ sót phần này</h3>
<p>AI làm theo điều bạn yêu cầu. Câu "thêm chức năng xem và hủy lịch" không nói ai được xem, ai được hủy. Phần bị thiếu cũng không làm chương trình hỏng, nên không có lỗi đỏ nào nhắc nó. Hãng bảo mật Veracode cho hơn 100 mô hình làm 80 bài lập trình có bẫy bảo mật, và báo cáo rằng khoảng <strong>45%</strong> trường hợp mã sinh ra có lỗ hổng. Khi đọc con số này, nên nhớ đó là bộ bài được chọn quanh các lỗi đã biết, và Veracode bán công cụ quét. Dù vậy, kết luận thực hành vẫn đúng: bảo mật phải là một lượt đọc riêng.</p>

<h3>Diff cần rà</h3>
<p>Việc giao: <em>"Thêm xem chi tiết và hủy một lịch theo id."</em> Ở bài 1.1 bạn đã thêm hủy lịch cho bản một tệp, khi đó ứng dụng chưa có đăng nhập. Bản chia tầng thì có, nên xuất hiện một câu hỏi mới. Tạo nhánh từ tag <code>goc</code> của bài 2.1, thêm vào cuối <code>src/kho.mjs</code> dòng <code>export const xoa = (id) =&gt; { ds = ds.filter((l) =&gt; l.id !== id); };</code>. Phần API dưới đây là <strong>ví dụ minh họa</strong> do người soạn viết:</p>
<div class="out">$ git diff goc -- src/api.mjs
diff --git a/src/api.mjs b/src/api.mjs
index b2a9be4..13623a9 100644
--- a/src/api.mjs
+++ b/src/api.mjs
@@ -1,5 +1,6 @@
 import { createServer } from 'node:http';
 import { datLich, LoiNghiepVu } from './dich-vu.mjs';
+import { timTheoId, xoa } from './kho.mjs';
 
 // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùng.
 const PHIEN = { 'phien-an': 'an', 'phien-binh': 'binh' };
@@ -15,6 +16,8 @@ export const server = createServer(async (req, res) =&gt; {
     res.writeHead(ma, { 'content-type': 'application/json' });
     res.end(JSON.stringify(duLieu));
   };
+  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*');
+  res.setHeader('access-control-allow-credentials', 'true');
   try {
     const nguoi = PHIEN[(req.headers.authorization ?? '').replace('Bearer ', '')];
     if (!nguoi) return tra(401, { loi: 'CHUA_DANG_NHAP' });
@@ -22,10 +25,17 @@ export const server = createServer(async (req, res) =&gt; {
       const body = await docBody(req);
       return tra(201, datLich({ ...body, nguoiDat: nguoi }));
     }
+    if (req.url.startsWith('/lich/')) {
+      const id = Number(req.url.slice(6));
+      const lich = timTheoId(id);
+      if (!lich) return tra(404, { loi: 'KHONG_TIM_THAY' });
+      if (req.method === 'GET') return tra(200, lich);
+      if (req.method === 'DELETE') { xoa(id); return tra(200, { daHuy: id }); }
+    }
     return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });
   } catch (e) {
     if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
     console.error(e);
-    return tra(500, { loi: 'LOI_MAY_CHU' });
+    return tra(500, { loi: 'LOI_MAY_CHU', chiTiet: e.stack });
   }
 });</div>
<p>Hai test đi kèm đều thử An với lịch của chính An:</p>
<div class="out">$ node --test test/xem-huy.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - An xem được lịch của An
ok 2 - An hủy được lịch của An
# tests 2
# pass 2
# fail 0</div>
<p>Xanh cả hai. Trước khi đọc tiếp, thử tự tìm: có ít nhất ba vấn đề trong diff trên.</p>

<h3>Lỗi 1: đăng nhập rồi, nhưng chưa hỏi "lịch này của ai"</h3>
<p>Có hai câu hỏi khác nhau. <strong>Xác thực</strong> (authentication): bạn là ai? <strong>Phân quyền</strong> (authorization): bạn có được làm việc này với <em>đúng dữ liệu này</em> không? Diff chỉ trả lời câu đầu. Bình đăng nhập hợp lệ, đổi số trong đường dẫn, và chạm được vào lịch của An.</p>
<p>Lỗi này có tên <strong>IDOR</strong>, hay <strong>BOLA</strong> theo cách gọi của OWASP. Nó đứng đầu danh sách OWASP API Security Top 10 bản 2023, và OWASP mô tả là rất phổ biến. Đây cũng là lỗi hay gặp nhất trong đồ án sinh viên có chức năng "của tôi": đơn hàng của tôi, bài nộp của tôi, lịch của tôi.</p>

<h3>Viết bảng quyền trước, rồi mới sửa</h3>
<p>Kẻ một bảng: hàng là người gọi (chủ, người khác, chưa đăng nhập), cột là hành động. Điền mã mong đợi vào từng ô. Bảng này viết được mà không cần biết mã bên trong. Rồi biến nó thành <code>test/quyen.test.mjs</code>. Hai test cuối dành cho hai lỗi tiếp theo.</p>
<pre><code class="language-javascript">import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/api.mjs';
import { them, xoaHet, timTheoId } from '../src/kho.mjs';

let goc;
before(() =&gt; new Promise((xong) =&gt; server.listen(0, () =&gt; { goc = 'http://localhost:' + server.address().port; xong(); })));
after(() =&gt; server.close());
beforeEach(() =&gt; { xoaHet(); them({ phong: 'A1', nguoiDat: 'an', ngay: '2026-12-28', batDau: 540, ketThuc: 600 }); });

// Bảng quyền trên lịch số 1 của An: [phương thức, phiên, mã mong đợi, lịch còn không]
const BANG = [
  ['GET', 'phien-an', 200, true],
  ['GET', 'phien-binh', 403, true],
  ['GET', null, 401, true],
  ['DELETE', 'phien-an', 200, false],
  ['DELETE', 'phien-binh', 403, true],
  ['DELETE', null, 401, true],
];
for (const [method, phien, ma, con] of BANG) {
  test([method, phien ?? 'chưa đăng nhập', '-&gt;', ma].join(' '), async () =&gt; {
    const headers = phien ? { authorization: 'Bearer ' + phien } : {};
    const r = await fetch(goc + '/lich/1', { method, headers });
    assert.equal(r.status, ma);
    assert.equal(Boolean(timTheoId(1)), con);
  });
}
test('trang lạ không được đọc trả lời kèm phiên', async () =&gt; {
  const r = await fetch(goc + '/lich/1', { headers: { authorization: 'Bearer phien-an', origin: 'https://trang-la.invalid' } });
  assert.notEqual(r.headers.get('access-control-allow-origin'), 'https://trang-la.invalid');
});
test('lỗi 500 không kèm dấu vết mã nguồn', async () =&gt; {
  const r = await fetch(goc + '/lich', { method: 'POST', headers: { authorization: 'Bearer phien-an' }, body: '{hong' });
  assert.doesNotMatch(await r.text(), /api\\.mjs|SyntaxError/);
});</code></pre>
<div class="out">$ node --test test/quyen.test.mjs 2&gt;/dev/null | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - GET phien-an -&gt; 200
not ok 2 - GET phien-binh -&gt; 403
ok 3 - GET chưa đăng nhập -&gt; 401
ok 4 - DELETE phien-an -&gt; 200
not ok 5 - DELETE phien-binh -&gt; 403
ok 6 - DELETE chưa đăng nhập -&gt; 401
not ok 7 - trang lạ không được đọc trả lời kèm phiên
not ok 8 - lỗi 500 không kèm dấu vết mã nguồn
# tests 8
# pass 4
# fail 4</div>
<p>Bốn đỏ. Để ý test không chỉ xem mã trả về. Nó còn kiểm <strong>lịch còn hay mất</strong>, vì một API có thể trả 403 mà vẫn lỡ xóa trước đó.</p>

<h3>Lỗi 2: CORS mở toang</h3>
<p>Trình duyệt mặc định không cho trang <code>a.com</code> đọc trả lời từ <code>b.com</code>. <strong>CORS</strong> là cách máy chủ nói "tôi cho phép trang này đọc". Khi gặp lỗi CORS lúc nối React với API, nhiều người và nhiều AI sửa bằng cách cho phép tất cả. Dòng <code>req.headers.origin ?? '*'</code> còn rộng hơn vẻ ngoài: nó chép lại bất kỳ trang nào đang hỏi, kèm <code>allow-credentials: true</code>.</p>
<p>Nói cho công bằng: <code>datlich</code> dùng header <code>Authorization</code>, trình duyệt không tự gửi header đó, nên ở đây hậu quả bị hạn chế. Nếu dự án giữ phiên bằng cookie được gửi chéo trang thì một trang lạ có thể đọc dữ liệu của người đang đăng nhập. Cách đúng là một danh sách ngắn các nguồn của chính bạn. CORS cũng không thay cho kiểm quyền: nó chỉ ràng buộc trình duyệt, còn <code>curl</code> thì không quan tâm.</p>

<h3>Lỗi 3: trả dấu vết lỗi cho người dùng</h3>
<p><code>chiTiet: e.stack</code> rất tiện khi gỡ lỗi. Nhưng nó gửi tên tệp, đường dẫn và cấu trúc mã cho bất kỳ ai gửi một request hỏng. Chi tiết nên nằm trong log của máy chủ, người dùng chỉ cần một mã lỗi. Bản gốc đã làm đúng, diff này làm nó tệ đi.</p>

<h3>Vá và chạy lại</h3>
<p>Thêm danh sách nguồn ở đầu tệp: <code>const NGUON_DUOC_PHEP = new Set(['http://localhost:5173']);</code> (cổng mặc định của Vite). Phần còn lại:</p>
<div class="out">$ git diff -U0 -- src/api.mjs | grep -E '^[-+] '
-  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*');
-  res.setHeader('access-control-allow-credentials', 'true');
+  if (NGUON_DUOC_PHEP.has(req.headers.origin)) {
+    res.setHeader('access-control-allow-origin', req.headers.origin);
+    res.setHeader('vary', 'origin');
+  }
+      if (lich.nguoiDat !== nguoi) return tra(403, { loi: 'KHONG_PHAI_CHU' });
-    return tra(500, { loi: 'LOI_MAY_CHU', chiTiet: e.stack });
+    return tra(500, { loi: 'LOI_MAY_CHU' });</div>
<div class="out">$ node --test test/quyen.test.mjs 2&gt;/dev/null | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - GET phien-an -&gt; 200
ok 2 - GET phien-binh -&gt; 403
ok 3 - GET chưa đăng nhập -&gt; 401
ok 4 - DELETE phien-an -&gt; 200
ok 5 - DELETE phien-binh -&gt; 403
ok 6 - DELETE chưa đăng nhập -&gt; 401
ok 7 - trang lạ không được đọc trả lời kèm phiên
ok 8 - lỗi 500 không kèm dấu vết mã nguồn
# tests 8
# pass 8
# fail 0
$ npm test 2&gt;/dev/null | grep -E '^# (tests|pass|fail)'
# tests 16
# pass 16
# fail 0</div>
<p>Dòng kiểm chủ nằm <strong>trước</strong> cả hai nhánh GET và DELETE, nên ai thêm hành động mới vào khối này cũng được bảo vệ. Có đội chọn trả 404 thay cho 403 để không tiết lộ rằng lịch có tồn tại. Cả hai đều dùng được, miễn là cả dự án thống nhất. API thật còn phải trả lời request <code>OPTIONS</code> của trình duyệt; repo lab này không có phần đó, Spring Boot thì làm hộ bạn khi cấu hình CORS.</p>
<p>Trong Spring Boot, cách gọn là đưa chủ sở hữu vào luôn câu truy vấn, ví dụ <code>findByIdAndNguoiDat(id, tenDangNhap)</code>, với tên lấy từ phiên đăng nhập. Tuyệt đối không lấy tên người dùng từ body hay từ đường dẫn, vì người gọi tự điền được.</p>

<h3>Lỗi 4: ghép chuỗi vào câu SQL</h3>
<p>Repo lab giữ dữ liệu trong bộ nhớ, còn đồ án của bạn dùng PostgreSQL. Thử với SQLite có sẵn trong Node, dữ liệu nằm trong bộ nhớ và mất khi chương trình dừng:</p>
<pre><code class="language-javascript">import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE lich (id INTEGER, nguoi_dat TEXT, ghi_chu TEXT)");
db.exec("INSERT INTO lich VALUES (1,'an','ôn thi SWT301'), (2,'binh','họp nhóm SWP391'), (3,'binh','gặp riêng cô chủ nhiệm')");

// Bản AI viết: ghép chuỗi người dùng gõ vào câu SQL.
const timGhepChuoi = (nguoi, q) =&gt;
  db.prepare("SELECT id, ghi_chu FROM lich WHERE nguoi_dat = '" + nguoi + "' AND ghi_chu LIKE '%" + q + "%'").all();
// Bản sửa: câu SQL cố định, giá trị đi riêng qua dấu ?.
const timThamSo = (nguoi, q) =&gt;
  db.prepare("SELECT id, ghi_chu FROM lich WHERE nguoi_dat = ? AND ghi_chu LIKE '%' || ? || '%'").all(nguoi, q);

const inRa = (ten, ds) =&gt; console.log(ten.padEnd(26), ds.map((d) =&gt; d.id + ' ' + d.ghi_chu).join(' | ') || '(không có dòng nào)');
const la = "' OR 1=1 --";
inRa('ghép chuỗi, gõ "ôn"', timGhepChuoi('an', 'ôn'));
inRa('ghép chuỗi, gõ ký tự lạ', timGhepChuoi('an', la));
inRa('tham số, gõ "ôn"', timThamSo('an', 'ôn'));
inRa('tham số, gõ ký tự lạ', timThamSo('an', la));</code></pre>
<div class="out">$ node tim.mjs
ghép chuỗi, gõ "ôn"        1 ôn thi SWT301
ghép chuỗi, gõ ký tự lạ    1 ôn thi SWT301 | 2 họp nhóm SWP391 | 3 gặp riêng cô chủ nhiệm
tham số, gõ "ôn"           1 ôn thi SWT301
tham số, gõ ký tự lạ       (không có dòng nào)</div>
<p>Ô tìm kiếm của An trả về cả ghi chú của Bình. Dấu nháy đơn trong chữ người dùng gõ đã <em>đóng</em> chuỗi lại, phần sau trở thành lệnh. Khi dùng tham số, câu SQL được cố định trước, chữ gõ vào chỉ là dữ liệu. Trong Spring Data JPA, hãy dùng tên phương thức hoặc <code>@Query</code> với <code>:q</code>, đừng cộng chuỗi. Khi rà mã AI, hãy tìm dấu <code>+</code> nằm gần chữ <code>SELECT</code>.</p>

<h3>Lỗi 5: khóa nằm trong mã</h3>
<p>AI hay viết sẵn <code>const API_KEY = '...'</code> cho ví dụ chạy được, và người dùng điền khóa thật vào đó. Công cụ <code>gitleaks</code> quét phần sắp commit. Ở đây khóa là khóa giả sinh ngẫu nhiên lúc chạy, và <code>--redact</code> che nó đi. Lần đầu tệp chứa khóa, lần sau tệp đã đọc từ <code>process.env</code>:</p>
<div class="out">$ gitleaks git --staged --redact -v --no-banner .
RuleID:      github-pat
File:        cau-hinh.mjs
Line:        1
leaks found: 1
$ gitleaks git --staged --redact -v --no-banner .
no leaks found</div>
<p>Khóa đã lên GitHub thì phải <strong>thu hồi</strong> ở nơi cấp. Xóa khỏi mã là không đủ, vì lịch sử git còn giữ. Với React còn một bẫy nữa: mọi thứ trong mã giao diện đều tới tay người dùng, kể cả biến môi trường có tiền tố <code>VITE_</code>. Khóa bí mật phải nằm ở máy chủ.</p>

<h3>Công cụ tự động giúp tới đâu</h3>
<p>Một lệnh tìm đơn giản đã chỉ đúng hai chỗ cần xem trong bản AI:</p>
<div class="out">$ git grep -nE "allow-origin|e\\.stack|innerHTML|exec\\(|SELECT .*\\+" -- src
src/api.mjs:19:  res.setHeader('access-control-allow-origin', req.headers.origin ?? '*');
src/api.mjs:39:    return tra(500, { loi: 'LOI_MAY_CHU', chiTiet: e.stack });</div>
<p>Nhưng nó không hề nhắc tới lỗi 1, lỗi nặng nhất. Lý do: lỗi 1 là một dòng <strong>bị thiếu</strong>, và chỉ người biết luật "lịch của ai người đó xem" mới thấy thiếu. Công cụ như Semgrep hay CodeQL hiểu mã sâu hơn nhiều so với tìm chữ, và rất nên có trong CI. <code>npm audit</code> báo thư viện có lỗ hổng đã công bố. Tuy vậy, luật nghiệp vụ của riêng bạn thì bạn phải tự viết thành test. Bài này không chạy Semgrep, CodeQL.</p>

<h3>Checklist rà bảo mật cho một diff</h3>
<ol>
<li>Mỗi đường API mới: ai gọi được? Có kiểm chủ của <em>đúng bản ghi</em> không?</li>
<li>Tên người dùng, vai trò, giá tiền: lấy từ phiên và máy chủ, hay tin vào body?</li>
<li>Có chuỗi nào người dùng gõ được ghép vào SQL, HTML hay lệnh hệ thống không?</li>
<li>CORS, cookie, quyền truy cập có bị nới ra "cho chạy được" không?</li>
<li>Có khóa, mật khẩu, dữ liệu thật trong mã, test hay log không?</li>
<li>Trả lời lỗi có lộ thông tin bên trong không?</li>
</ol>
<p>Hãy đưa luật quyền vào ngay câu giao việc: <em>"Chỉ chủ lịch được xem và hủy; người khác nhận 403; chưa đăng nhập nhận 401; viết test cho cả sáu trường hợp."</em> Câu này ngắn, và nó ngăn được lỗi 1 từ đầu.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Ẩn nút "Hủy" trên giao diện React rồi coi như đã phân quyền. Người ta vẫn gọi thẳng API được.</li>
<li>Đổi id từ số sang UUID và nghĩ là xong. Id khó đoán chỉ giảm dò tìm, không thay việc kiểm chủ.</li>
<li>Dán cả tệp <code>.env</code> vào khung chat để nhờ gỡ lỗi.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Thêm vai trò quản trị: được hủy lịch của mọi người nhưng không được xem ghi chú riêng. Viết thêm hàng vào bảng quyền <em>trước</em> khi viết mã. <em>Gợi ý: <code>PHIEN</code> cần chứa cả vai trò.</em></li>
<li>Lấy một API "của tôi" trong đồ án. Đăng nhập bằng hai tài khoản thử của chính bạn, dùng tài khoản này gọi id của tài khoản kia. Ghi kết quả thành test.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Bình có phiên hợp lệ. Vì sao vẫn phải trả 403?</summary><p>Phiên hợp lệ chỉ nói Bình là ai. Lịch số 1 là của An, nên Bình không có quyền trên bản ghi đó.</p></details>
<details><summary>2. Vì sao test phải kiểm lịch còn trong kho sau khi trả 403?</summary><p>Vì mã trả về và việc đã làm là hai chuyện khác nhau. Nếu lệnh xóa chạy trước phép kiểm, dữ liệu vẫn mất.</p></details>
<details><summary>3. Công cụ quét báo 0 lỗi. Kết luận được gì?</summary><p>Không tìm thấy những mẫu lỗi mà công cụ biết. Chưa nói gì về luật quyền riêng của ứng dụng.</p></details>

<h3>Nguồn (tra ngày 27/12/2026)</h3>
<ul>
<li><a href="https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization" target="_blank" rel="noopener">OWASP API1:2023, Broken Object Level Authorization</a></li>
<li><a href="https://www.veracode.com/blog/ai-generated-code-security-risks/" target="_blank" rel="noopener">Veracode về rủi ro bảo mật của mã AI</a> và <a href="https://www.businesswire.com/news/home/20250730694951/en" target="_blank" rel="noopener">thông cáo báo cáo 2025</a></li>
</ul>

<h3>Học sâu ở khóa Bảo mật web</h3>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-3-1-idor" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Bảo mật web · 3.1: IDOR / BOLA</span><span class="lc-sub">Đọc dữ liệu của người khác, và cách chặn</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-1-1-sql" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Bảo mật web · 1.1: SQL injection</span><span class="lc-sub">Truy vấn tham số hóa, có phần Spring Boot</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-5-2-cors" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Bảo mật web · 5.2: Cấu hình CORS sai</span><span class="lc-sub">Vì sao "cho phép tất cả" là cái bẫy</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-7-2-git" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Bảo mật web · 7.2: Bí mật trong lịch sử Git</span><span class="lc-sub">Khi khóa đã lỡ được commit</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Bảo mật web · 10.2: Công cụ quét</span><span class="lc-sub">ZAP, Semgrep, CodeQL</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Lỗi nặng nhất thường là dòng bị thiếu: không ai hỏi bản ghi này của ai.</li>
<li>Bảng quyền viết trước, thành test, kiểm cả mã trả về lẫn dữ liệu.</li>
<li>Công cụ quét tìm mẫu lỗi đã biết. Luật nghiệp vụ là việc của bạn.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3 (<code>node:sqlite</code> có thể in một cảnh báo thử nghiệm), gitleaks 8.30.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "2.5 — Understand it well enough to explain it|||2.5 — Hiểu tới mức tự giải thích được",
      slug: "ai-2-5-tu-giai-thich",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba bài kiểm trước khi nhận mã: giải thích từng dòng, vẽ luồng dữ liệu bằng số thật, tắt AI viết lại phần lõi. Tìm ra lỗi sort() mà test xanh không thấy. Khi nào được nhận mã chưa hiểu hết, và cách khai báo dùng AI.",
      content: `
${G02_5}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5</span>
<h2>Understand it well enough to explain it: the last check before you accept code</h2>
<p class="lead">You have reviewed the code, it has tests, and you did a security pass. One question is left: if your lecturer points at this line tomorrow, what can you say? This lesson gives you three concrete checks. You will see that explaining code line by line finds a real bug that green tests missed.</p>

<h3>Goals</h3>
<ul>
<li>Explain a function in your own words, line by line, and draw how the data moves.</li>
<li>Do the "AI off, rewrite the core" check.</li>
<li>Know when you may accept code you do not fully understand, and how to state your AI use.</li>
</ul>

<h3>Understanding and familiarity are different</h3>
<p>Reading a fluent solution creates the feeling "I get it". That feeling comes from recognising what you see. Only when you have to say it or write it yourself do you learn what is missing.</p>
<p>There is data on this. Anthropic ran a randomised trial with 52 developers, mostly junior, who were learning a new Python library. The group with AI averaged <strong>50%</strong> on the quiz afterwards; the group that coded by hand averaged <strong>67%</strong>. The largest gap was on debugging questions. But inside the AI group, people who asked in order to <em>understand</em> (concepts, reasons, then doing it themselves) still scored high. It is a small study that measured people right after the task, so do not stretch it too far. The useful point is that how you use AI matters more than whether you use it.</p>

<h3>Code that is suspicious because it is so short</h3>
<p>The task on <code>datlich</code> (a new branch from the tag <code>goc</code> of lesson 2.1): <em>"Write a function that returns the free time slots of a room on a given day."</em> The code is an <strong>illustration</strong> written by the author (<code>khungTrong</code> = free slots, <code>moCua</code>/<code>dongCua</code> = opening/closing time):</p>
<pre><code class="language-javascript">import { tatCa } from './kho.mjs';

// Các khoảng còn trống của một phòng trong ngày, từ 8h (480) tới 21h (1260).
export function khungTrong(phong, ngay, moCua = 480, dongCua = 1260) {
  const moc = tatCa().filter((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay).flatMap((l) =&gt; [l.batDau, l.ketThuc]).sort();
  return [moCua, ...moc, dongCua].reduce((ra, m, i, a) =&gt; (i % 2 &amp;&amp; a[i - 1] &lt; m ? [...ra, [a[i - 1], m]] : ra), []);
}</code></pre>
<p>Its tests in <code>test/khung-trong.test.mjs</code>, an empty day and two morning bookings:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { them, xoaHet } from '../src/kho.mjs';
import { khungTrong } from '../src/khung-trong.mjs';

const ngay = '2026-12-28';
const co = (batDau, ketThuc) =&gt; them({ phong: 'A1', ngay, batDau, ketThuc });
beforeEach(xoaHet);

test('phòng trống cả ngày', () =&gt; assert.deepEqual(khungTrong('A1', ngay), [[480, 1260]]));
test('hai lịch buổi sáng', () =&gt; {
  co(540, 600); co(660, 720);
  assert.deepEqual(khungTrong('A1', ngay), [[480, 540], [600, 660], [720, 1260]]);
});</code></pre>
<div class="out">$ node --test test/khung-trong.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - phòng trống cả ngày
ok 2 - hai lịch buổi sáng
# tests 2
# pass 2
# fail 0</div>
<p>Two lines of code, green, and very "professional" looking. Would you dare to say what each part does?</p>

<h3>Check 1: explain every line in your own words</h3>
<p>Take paper or open an empty file. For each piece of code, answer three questions: what does it take, what does it return, and <em>what happens if I remove it</em>. The phrase "processes the data" is not allowed, because it says nothing. An honest record looks like this:</p>
<ul>
<li><code>filter(...)</code>: keeps bookings for the right room and day. Without it, other rooms mix in. Understood.</li>
<li><code>flatMap(...)</code>: turns each booking into two numbers, start and end, flat in one array. Understood.</li>
<li><code>.sort()</code>: puts the marks from small to large. Sorted <em>how</em>? There is no compare function. <strong>Not sure.</strong></li>
<li><code>i % 2</code>: only odd positions. Why odd? The array is [open, start 1, end 1, start 2, ...], so the pairs (0,1), (2,3) are the gaps. Understood, after writing the array on paper.</li>
</ul>
<p>"Not sure" marks the place to check, not the place to skip. MDN says that without a compare function, <code>sort</code> turns elements into strings and compares those. Try it now:</p>
<div class="out">$ node -p '[540, 600, 1020, 1080].sort()'
[ 1020, 1080, 540, 600 ]
$ node -p '[540, 600, 1020, 1080].sort((a, b) =&gt; a - b)'
[ 540, 600, 1020, 1080 ]</div>
<p>As text, "1020" comes before "540" because "1" comes before "5". From 16:40 onward (minute 1000), numbers have four digits and the order breaks. The two old tests only had morning bookings, so they saw nothing. Add a test with a 17:00–18:00 booking:</p>
<div class="out">test('một lịch 9h-10h và một lịch 17h-18h', () =&gt; {
  co(540, 600); co(1020, 1080);
  assert.deepEqual(khungTrong('A1', ngay), [[480, 540], [600, 1020], [1080, 1260]]);
});</div>
<div class="out">$ node --test test/khung-trong.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - phòng trống cả ngày
ok 2 - hai lịch buổi sáng
not ok 3 - một lịch 9h-10h và một lịch 17h-18h
# tests 3
# pass 2
# fail 1</div>
<p>The function returns <code>[[480,1020],[600,1260]]</code>. It says the room is free from 8:00 to 17:00 although 9:00–10:00 is taken. No tool warned you. The question "sorted how?" found the bug.</p>

<h3>Check 2: draw how the data moves</h3>
<p>Pick one concrete example and write the value after each step. Use real numbers, not general words:</p>
<div class="out">store:     9:00-10:00, 17:00-18:00 for room A1
filter     [{540,600}, {1020,1080}]
flatMap    [540, 600, 1020, 1080]
sort()     [1020, 1080, 540, 600]        &lt;- wrong from here
add ends   [480, 1020, 1080, 540, 600, 1260]
odd pairs  (480,1020)  (1080,540) dropped  (600,1260)</div>
<p>For a feature in your project, draw one level higher: the input in React, the <code>fetch</code> call, the controller, the service, the repository, the PostgreSQL table, and the way back. On each arrow, write <strong>what shape the data has</strong> and <strong>who checks it</strong>. The arrow you cannot label is the one you will be asked about.</p>

<h3>Check 3: turn the AI off and rewrite the core</h3>
<p>Close the chat and the old file. Keep only the requirement and the tests. Write the function again the way you understand it. It does not have to look like the old one or be short. This version is longer and easier to talk through:</p>
<pre><code class="language-javascript">import { tatCa } from './kho.mjs';

// Các khoảng còn trống của một phòng trong ngày, từ 8h (480) tới 21h (1260).
export function khungTrong(phong, ngay, moCua = 480, dongCua = 1260) {
  const lich = tatCa().filter((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay);
  lich.sort((a, b) =&gt; a.batDau - b.batDau);
  const trong = [];
  let ranhTu = moCua; // từ mốc này trở đi chưa ai đặt
  for (const l of lich) {
    if (ranhTu &lt; l.batDau) trong.push([ranhTu, l.batDau]);
    ranhTu = l.ketThuc;
  }
  if (ranhTu &lt; dongCua) trong.push([ranhTu, dongCua]);
  return trong;
}</code></pre>
<div class="out">$ node --test test/khung-trong.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - phòng trống cả ngày
ok 2 - hai lịch buổi sáng
ok 3 - một lịch 9h-10h và một lịch 17h-18h
# tests 3
# pass 3
# fail 0</div>
<p>You can tell it as a story: "I sort bookings by start time and keep a <em>free from</em> mark. At each booking, whatever lies before it is a gap; then I move the mark to where that booking ends." The rewrite also rests on an assumption worth saying aloud: bookings in one room never overlap, because <code>datLich</code> already refuses that. Knowing the assumptions of your code is a sign that you understand it.</p>
<p>Not every function needs a rewrite. Choose the <strong>core</strong>: business rules, permissions, the main algorithm, important queries. If you are stuck for more than 20 minutes, open just the part you are stuck on, read it, close it, and continue.</p>

<h3>When may you accept code you do not fully understand?</h3>
<p>Developers use libraries every day without having read all their code. So where is the line? Ask three questions:</p>
<ol>
<li><strong>If it breaks, who pays?</strong> Money, passwords, access rights, deleting data: understand all of it, no exceptions.</li>
<li><strong>Can you describe it from the outside?</strong> You need to say what it takes, what it returns, how it fails, and have tests for those.</li>
<li><strong>Can you take it out again?</strong> Code behind one function can be replaced. Code spread across the project cannot.</li>
</ol>
<p>Examples you may accept without knowing every detail: a regular expression that checks a format and has ten tests, or a build configuration generated by an official tool. In that case, write down the debt: "I do not understand part X yet, I checked it with Y, I will read it again before day Z". Code that is <em>being graded</em> in a course belongs in the group you must understand completely.</p>

<h3>Preparing for the defence and stating your AI use</h3>
<p>Examiners rarely ask whether you have memorised the code. They ask what only someone who understands can answer. Practise out loud, under a minute each:</p>
<ul>
<li>Why did you choose this approach? What else was possible, and why not that?</li>
<li>What happens if two people book at the same time?</li>
<li>The requirement becomes "rooms are open until 22:00". Where do you change it? Do it now.</li>
<li>Which part did AI write, and how did you check it?</li>
</ul>
<p>Answer the last one truthfully. Keep a short log while you work. A template:</p>
<div class="out">Part: src/khung-trong.mjs (finding free slots)
AI helped with: the first draft, and suggestions for cases to test.
I did: found that sort() compares as strings, added the 17:00-18:00 test, rewrote the function.
How it was checked: 3 green tests, values traced on paper.
Tool and date: (tool name, version), 27 December 2026</div>
<p>This template is only a suggestion. Your school, course or lecturer may have their own rules and form, and may not allow AI for some assignments at all. Ask before you start. Honest disclosure also helps you: "the AI was wrong here, and this is how I found it" shows ability far better than perfect code that nobody can explain.</p>

<h3>Common mistakes</h3>
<ul>
<li>Asking the AI to explain, nodding, and calling it understood. Close the explanation and say it yourself.</li>
<li>Memorising the AI's explanation. One "what if we change this?" is enough to reveal it.</li>
<li>Rereading the code only the night before the defence. Spend five minutes on check 1 every time you accept code.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Explain every line of <code>datLich</code> from lesson 2.1 without notes. Mark what you are unsure of and check it with one command.</li>
<li>With the AI off, rewrite <code>khungTrong</code> from the requirement and the three tests. <em>Hint: start with a day without bookings, then one booking, then two.</em></li>
<li>Add the requirement "only return gaps of at least 30 minutes". Time how long it takes you to find the right place.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why did the two morning tests miss the <code>sort()</code> bug?</summary><p>540, 600, 660 and 720 all have three digits, so text order and number order are the same.</p></details>
<details><summary>2. What shows that code is only familiar to you, not understood?</summary><p>You cannot answer "what if I remove this line", or you need vague phrases like "processes the data".</p></details>
<details><summary>3. The AI wrote the permission check, tests are green, but you do not understand it. Accept?</summary><p>No. Permissions belong to the group you must fully understand. Read it again, draw the permission table, or rewrite that part.</p></details>

<h3>Sources (checked 27 December 2026)</h3>
<ul>
<li>Anthropic, <a href="https://www.anthropic.com/research/AI-assistance-coding-skills" target="_blank" rel="noopener">How AI assistance impacts the formation of coding skills</a>, January 2026; full paper: <a href="https://arxiv.org/abs/2601.20245v1" target="_blank" rel="noopener">arXiv 2601.20245</a>. Note that Anthropic makes an AI assistant.</li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort" target="_blank" rel="noopener">MDN: Array.prototype.sort</a></li>
</ul>

<h3>Summary</h3>
<ul>
<li>Explain line by line, trace the data with real numbers, rewrite the core with the AI off.</li>
<li>"Not sure" is where bugs are. Check it at once with a command.</li>
<li>The closer to money, permissions and data, the more completely you must understand it. State truthfully what AI helped with.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, run on 27 December 2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5</span>
<h2>Hiểu tới mức tự giải thích được: bài kiểm cuối trước khi nhận mã</h2>
<p class="lead">Bạn đã review, có test, đã rà bảo mật. Còn một câu hỏi: nếu ngày mai thầy cô chỉ vào dòng này, bạn nói được gì? Bài này cho bạn ba bài kiểm cụ thể. Bạn sẽ thấy việc giải thích từng dòng tìm ra một lỗi thật mà test xanh không thấy.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Giải thích một hàm bằng lời của mình, từng dòng một, và vẽ được đường đi của dữ liệu.</li>
<li>Làm bài kiểm "tắt AI, viết lại phần lõi".</li>
<li>Biết khi nào được nhận mã mình chưa hiểu hết, và cách ghi rõ việc dùng AI.</li>
</ul>

<h3>Hiểu và thấy quen là hai chuyện khác nhau</h3>
<p>Đọc một lời giải trôi chảy tạo cảm giác "mình hiểu rồi". Cảm giác đó đến từ việc thấy quen mắt. Chỉ khi phải tự nói ra hoặc tự viết lại, bạn mới biết mình thiếu gì.</p>
<p>Có số liệu cho chuyện này. Anthropic làm một thử nghiệm ngẫu nhiên với 52 lập trình viên, phần lớn mới vào nghề, học một thư viện Python mới. Nhóm được dùng AI đạt trung bình <strong>50%</strong> ở bài kiểm sau đó, nhóm tự viết đạt <strong>67%</strong>. Khoảng cách lớn nhất nằm ở câu hỏi gỡ lỗi. Nhưng trong nhóm dùng AI, những người hỏi để <em>hiểu</em> (hỏi khái niệm, hỏi vì sao, rồi tự làm) vẫn đạt điểm cao. Đây là một nghiên cứu nhỏ, đo ngay sau khi làm, nên đừng suy rộng quá. Điều đáng mang về là: cách dùng quan trọng hơn việc có dùng hay không.</p>

<h3>Đoạn mã đáng ngờ vì quá gọn</h3>
<p>Việc giao trên <code>datlich</code> (nhánh mới từ tag <code>goc</code> của bài 2.1): <em>"Viết hàm trả về các khoảng giờ còn trống của một phòng trong ngày."</em> Bản sau là <strong>ví dụ minh họa</strong> do người soạn viết:</p>
<pre><code class="language-javascript">import { tatCa } from './kho.mjs';

// Các khoảng còn trống của một phòng trong ngày, từ 8h (480) tới 21h (1260).
export function khungTrong(phong, ngay, moCua = 480, dongCua = 1260) {
  const moc = tatCa().filter((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay).flatMap((l) =&gt; [l.batDau, l.ketThuc]).sort();
  return [moCua, ...moc, dongCua].reduce((ra, m, i, a) =&gt; (i % 2 &amp;&amp; a[i - 1] &lt; m ? [...ra, [a[i - 1], m]] : ra), []);
}</code></pre>
<p>Test đi kèm trong <code>test/khung-trong.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { them, xoaHet } from '../src/kho.mjs';
import { khungTrong } from '../src/khung-trong.mjs';

const ngay = '2026-12-28';
const co = (batDau, ketThuc) =&gt; them({ phong: 'A1', ngay, batDau, ketThuc });
beforeEach(xoaHet);

test('phòng trống cả ngày', () =&gt; assert.deepEqual(khungTrong('A1', ngay), [[480, 1260]]));
test('hai lịch buổi sáng', () =&gt; {
  co(540, 600); co(660, 720);
  assert.deepEqual(khungTrong('A1', ngay), [[480, 540], [600, 660], [720, 1260]]);
});</code></pre>
<div class="out">$ node --test test/khung-trong.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - phòng trống cả ngày
ok 2 - hai lịch buổi sáng
# tests 2
# pass 2
# fail 0</div>
<p>Hai dòng mã, xanh, trông rất "chuyên nghiệp". Bạn có dám nói từng phần làm gì không?</p>

<h3>Bài kiểm 1: giải thích từng dòng bằng lời của mình</h3>
<p>Lấy giấy hoặc mở một tệp trống. Với mỗi mẩu mã, viết một câu trả lời cho ba câu hỏi: nó nhận gì, trả gì, và <em>nếu bỏ đi thì sao</em>. Không được dùng chữ "xử lý dữ liệu", vì chữ đó không nói gì cả. Một bản ghi thật sẽ giống thế này:</p>
<ul>
<li><code>filter(...)</code>: giữ lịch đúng phòng, đúng ngày. Bỏ đi thì lẫn phòng khác. Hiểu.</li>
<li><code>flatMap(...)</code>: biến mỗi lịch thành hai số, bắt đầu và kết thúc, nằm phẳng trong một mảng. Hiểu.</li>
<li><code>.sort()</code>: xếp các mốc từ bé đến lớn. Sắp xếp <em>theo kiểu gì</em>? Không có hàm so sánh. <strong>Chưa chắc.</strong></li>
<li><code>i % 2</code>: chỉ xét vị trí lẻ. Vì sao lẻ? Mảng là [mở, bắt đầu 1, kết thúc 1, bắt đầu 2, ...], nên cặp (0,1), (2,3) là khoảng trống. Hiểu, sau khi viết mảng ra giấy.</li>
</ul>
<p>Chỗ "chưa chắc" chính là chỗ cần kiểm, không phải chỗ để bỏ qua. MDN viết rằng khi không có hàm so sánh, <code>sort</code> đổi phần tử thành chuỗi rồi so sánh. Thử ngay:</p>
<div class="out">$ node -p '[540, 600, 1020, 1080].sort()'
[ 1020, 1080, 540, 600 ]
$ node -p '[540, 600, 1020, 1080].sort((a, b) =&gt; a - b)'
[ 540, 600, 1020, 1080 ]</div>
<p>So theo chữ thì "1020" đứng trước "540", vì "1" đứng trước "5". Từ 16h40 (phút 1000) trở đi, số có bốn chữ số và thứ tự bị đảo. Hai test cũ chỉ có lịch buổi sáng nên không thấy. Thêm test có một lịch 17h đến 18h:</p>
<div class="out">test('một lịch 9h-10h và một lịch 17h-18h', () =&gt; {
  co(540, 600); co(1020, 1080);
  assert.deepEqual(khungTrong('A1', ngay), [[480, 540], [600, 1020], [1080, 1260]]);
});</div>
<div class="out">$ node --test test/khung-trong.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - phòng trống cả ngày
ok 2 - hai lịch buổi sáng
not ok 3 - một lịch 9h-10h và một lịch 17h-18h
# tests 3
# pass 2
# fail 1</div>
<p>Hàm trả về <code>[[480,1020],[600,1260]]</code>. Nó báo phòng trống từ 8h đến 17h, trong khi 9h đến 10h đã có người đặt. Không công cụ nào nhắc bạn. Câu "sắp xếp theo kiểu gì?" đã tìm ra lỗi.</p>

<h3>Bài kiểm 2: vẽ đường đi của dữ liệu</h3>
<p>Chọn một ví dụ cụ thể và ghi giá trị sau từng bước. Dùng số thật, đừng dùng chữ chung chung:</p>
<div class="out">kho:       9h-10h, 17h-18h của phòng A1
filter     [{540,600}, {1020,1080}]
flatMap    [540, 600, 1020, 1080]
sort()     [1020, 1080, 540, 600]        &lt;- sai từ đây
ghép mốc   [480, 1020, 1080, 540, 600, 1260]
cặp lẻ     (480,1020)  (1080,540) bỏ  (600,1260)</div>
<p>Với một chức năng trong đồ án, hãy vẽ một tầng cao hơn: ô nhập trong React, lời gọi <code>fetch</code>, controller, service, repository, bảng trong PostgreSQL, rồi đường quay về. Ở mỗi mũi tên, ghi <strong>dữ liệu có dạng gì</strong> và <strong>ai kiểm nó</strong>. Mũi tên nào bạn không ghi được là chỗ sẽ bị hỏi.</p>

<h3>Bài kiểm 3: tắt AI, viết lại phần lõi</h3>
<p>Đóng khung chat, đóng cả tệp cũ. Chỉ giữ lại yêu cầu và test. Viết lại hàm theo cách bạn hiểu. Không cần giống bản cũ, không cần ngắn. Bản này dài hơn và dễ kể hơn:</p>
<pre><code class="language-javascript">import { tatCa } from './kho.mjs';

// Các khoảng còn trống của một phòng trong ngày, từ 8h (480) tới 21h (1260).
export function khungTrong(phong, ngay, moCua = 480, dongCua = 1260) {
  const lich = tatCa().filter((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay);
  lich.sort((a, b) =&gt; a.batDau - b.batDau);
  const trong = [];
  let ranhTu = moCua; // từ mốc này trở đi chưa ai đặt
  for (const l of lich) {
    if (ranhTu &lt; l.batDau) trong.push([ranhTu, l.batDau]);
    ranhTu = l.ketThuc;
  }
  if (ranhTu &lt; dongCua) trong.push([ranhTu, dongCua]);
  return trong;
}</code></pre>
<div class="out">$ node --test test/khung-trong.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
ok 1 - phòng trống cả ngày
ok 2 - hai lịch buổi sáng
ok 3 - một lịch 9h-10h và một lịch 17h-18h
# tests 3
# pass 3
# fail 0</div>
<p>Kể thành lời được ngay: "Tôi xếp lịch theo giờ bắt đầu, giữ một mốc <em>rảnh từ</em>, gặp lịch nào thì phần trước nó là khoảng trống, rồi dời mốc tới lúc lịch đó kết thúc." Bản tự viết còn có một giả định cần nói rõ: các lịch cùng phòng không chồng lên nhau, vì <code>datLich</code> đã chặn. Biết được giả định của mã mình là dấu hiệu bạn hiểu nó.</p>
<p>Không phải hàm nào cũng cần viết lại. Hãy chọn <strong>phần lõi</strong>: luật nghiệp vụ, phân quyền, thuật toán chính, câu truy vấn quan trọng. Nếu kẹt quá 20 phút, mở lại đúng chỗ kẹt, đọc, rồi đóng và viết tiếp.</p>

<h3>Khi nào được nhận mã chưa hiểu hết?</h3>
<p>Lập trình viên dùng hằng ngày những thư viện mà họ chưa đọc hết mã. Vậy ranh giới nằm ở đâu? Hãy hỏi ba câu:</p>
<ol>
<li><strong>Hỏng thì ai chịu?</strong> Tiền, mật khẩu, quyền truy cập, xóa dữ liệu: phải hiểu hết, không ngoại lệ.</li>
<li><strong>Có mô tả được từ bên ngoài không?</strong> Bạn cần nói được nó nhận gì, trả gì, hỏng thì ra sao, và có test cho những điều đó.</li>
<li><strong>Có gỡ ra được không?</strong> Mã nằm gọn sau một hàm thì thay được. Mã rải khắp dự án thì không.</li>
</ol>
<p>Ví dụ có thể nhận khi chưa hiểu từng chi tiết: một biểu thức chính quy kiểm định dạng, có mười test, hoặc tệp cấu hình build sinh ra từ công cụ chính thức. Trường hợp đó, hãy ghi lại một dòng nợ: "chưa hiểu phần X, đã kiểm bằng Y, sẽ đọc lại trước ngày Z". Còn mã là <em>nội dung được chấm điểm</em> trong môn học thì coi như thuộc nhóm phải hiểu hết.</p>

<h3>Chuẩn bị bảo vệ và khai báo việc dùng AI</h3>
<p>Người chấm thường không hỏi "em có thuộc mã không". Họ hỏi những câu mà chỉ người hiểu mới trả lời được. Hãy tập nói thành tiếng, mỗi câu dưới một phút:</p>
<ul>
<li>Vì sao em chọn cách này? Có cách nào khác, và vì sao em không chọn?</li>
<li>Nếu hai người đặt cùng lúc thì chuyện gì xảy ra?</li>
<li>Đổi yêu cầu thành "phòng mở tới 22h" thì sửa ở đâu? Hãy sửa ngay bây giờ.</li>
<li>Phần nào AI viết, em đã kiểm nó thế nào?</li>
</ul>
<p>Câu cuối nên được trả lời thật. Hãy giữ một nhật ký ngắn ngay trong lúc làm. Mẫu:</p>
<div class="out">Phần: src/khung-trong.mjs (tìm khung giờ trống)
AI giúp: bản nháp đầu tiên, và gợi ý trường hợp cần thử.
Tôi tự làm: phát hiện lỗi sort() so theo chuỗi, thêm test 17h-18h, viết lại toàn bộ hàm.
Cách kiểm: 3 test xanh, tự lần giá trị trên giấy.
Công cụ và ngày: (tên công cụ, phiên bản), 27/12/2026</div>
<p>Mẫu này chỉ là gợi ý. Trường, môn học hoặc giảng viên của bạn có thể có quy định và mẫu riêng, thậm chí không cho dùng AI ở một số bài. Hãy hỏi trước khi làm. Khai báo trung thực cũng có lợi cho bạn: câu chuyện "AI sai ở đây, em tìm ra thế này" cho thấy năng lực rõ hơn nhiều so với một phần mã hoàn hảo không ai giải thích được.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Nhờ AI giải thích, đọc xong gật đầu, coi như đã hiểu. Hãy đóng lời giải thích lại rồi tự nói.</li>
<li>Học thuộc lời giải thích của AI. Chỉ cần một câu hỏi "nếu đổi chỗ này thì sao" là lộ.</li>
<li>Để tới đêm trước buổi bảo vệ mới đọc lại mã. Mỗi lần nhận mã, dành năm phút làm bài kiểm 1.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Giải thích từng dòng hàm <code>datLich</code> ở bài 2.1, không nhìn tài liệu. Đánh dấu chỗ chưa chắc và kiểm bằng một lệnh.</li>
<li>Tắt AI, viết lại <code>khungTrong</code> từ yêu cầu và ba test. <em>Gợi ý: bắt đầu từ ngày không có lịch nào, rồi một lịch, rồi hai lịch.</em></li>
<li>Thêm yêu cầu "chỉ trả về khoảng trống dài ít nhất 30 phút". Đo xem bạn mất bao lâu để tìm đúng chỗ sửa.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao hai test buổi sáng không bắt được lỗi <code>sort()</code>?</summary><p>Các mốc 540, 600, 660, 720 đều có ba chữ số, nên thứ tự theo chuỗi trùng với thứ tự theo số.</p></details>
<details><summary>2. Dấu hiệu nào cho thấy bạn mới "thấy quen" chứ chưa hiểu?</summary><p>Bạn không trả lời được "bỏ dòng này đi thì sao", hoặc phải dùng những chữ chung chung như "xử lý dữ liệu".</p></details>
<details><summary>3. AI viết phần kiểm quyền, test xanh, nhưng bạn chưa hiểu. Nhận được không?</summary><p>Không. Phân quyền thuộc nhóm phải hiểu hết. Hãy đọc lại, vẽ bảng quyền, hoặc viết lại phần đó.</p></details>

<h3>Nguồn (tra ngày 27/12/2026)</h3>
<ul>
<li>Anthropic, <a href="https://www.anthropic.com/research/AI-assistance-coding-skills" target="_blank" rel="noopener">How AI assistance impacts the formation of coding skills</a>, 01/2026; bản đầy đủ: <a href="https://arxiv.org/abs/2601.20245v1" target="_blank" rel="noopener">arXiv 2601.20245</a>. Lưu ý: Anthropic là hãng làm ra một trợ lý AI.</li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort" target="_blank" rel="noopener">MDN: Array.prototype.sort</a></li>
</ul>

<h3>Tóm tắt</h3>
<ul>
<li>Giải thích từng dòng, lần dữ liệu bằng số thật, tắt AI viết lại phần lõi.</li>
<li>Chỗ "chưa chắc" là chỗ có lỗi. Kiểm ngay bằng một lệnh.</li>
<li>Càng gần tiền, quyền và dữ liệu, càng phải hiểu hết. Ghi thật phần AI đã giúp.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
  ],
};
