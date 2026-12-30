/**
 * Chương 9 — Dự án cuối khoá (khoá ai-coding). Bài đã soạn; ghép theo slug vào khung() trong ai-coding.mjs.
 * Kết quả lệnh = chạy thật trên bản lab datlich chia tầng (bài 2.1), Node 22.23.3 · git 2.51.1 · gitleaks 8.30.1, ngày 27/12/2026.
 * Bản "AI nộp", agent giả và số liệu ví dụ do người soạn viết để minh hoạ, không gọi mô hình nào.
 */
import G09_1 from './giang/aic-09-1.mjs';
import G09_2 from './giang/aic-09-2.mjs';
import G09_3 from './giang/aic-09-3.mjs';
import G09_4 from './giang/aic-09-4.mjs';

export default {
  lessons: [
    {
      title: "9.1 — Capstone: spec, plan and acceptance criteria|||9.1 — Dự án cuối: đặc tả, kế hoạch, tiêu chí nghiệm thu",
      slug: "ai-9-1-thiet-ke",
      type: "LESSON",
      isFreePreview: true,
      description: "Dự án cuối bắt đầu từ một yêu cầu mơ hồ: đặt phòng lặp hằng tuần cho datlich. Hỏi cho rõ, viết đặc tả một trang, cắt việc thành ba luồng có lệnh kiểm riêng, viết 22 test nghiệm thu đang đỏ và rubric chấm.",
      content: `
${G09_1}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1</span>
<h2>Capstone: from one vague sentence to a plan you can hand over</h2>
<p class="lead">These four lessons build one real feature for <code>datlich</code>, from request to pull request. You are the tech lead: you decide, the agent types most of the code, and you answer for the result. This lesson does not add a single line to <code>src</code>. That is on purpose.</p>

<h3>Goals</h3>
<ul>
<li>Turn a one-sentence request into a one-page spec that someone else can follow.</li>
<li>Cut the work into independent streams, each with its own files and its own check command.</li>
<li>Write the acceptance criteria as red tests before handing anything over.</li>
<li>Have a rubric to grade yourself, and to know when to stop.</li>
</ul>

<h3>Where to start</h3>
<p>All four lessons use the layered <code>datlich</code>, tag <code>goc</code>, printed in full in <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">lesson 2.1</a>. The simplest way is to recreate those files in a new folder, commit them on <code>main</code> and add the tag <code>goc</code>. All work in this chapter happens on the branch <code>viec/dat-lap</code> ("task: recurring booking"). You need Node 22 and git. Nothing to install.</p>
<p>You can do this without an agent: write the code yourself in the agent's place. The way of working stays the same.</p>

<h3>The original request</h3>
<p>Lan runs a study club and is the main user of <code>datlich</code>. She writes: <em>"Our group meets every Monday. Can we book the room once for the whole term?"</em></p>
<p>It sounds clear. But if you paste it to an agent, the agent has to guess at least five things. A tech lead's first job is to find those guesses and ask before someone guesses wrong.</p>
<table>
<thead><tr><th>Question</th><th>If you do not ask</th><th>Lan's answer</th></tr></thead>
<tbody>
<tr><td>What if the room is already taken in week three?</td><td>The agent may skip that week and report success</td><td>Tell me, and do not book anything</td></tr>
<tr><td>How many weeks at most?</td><td>One person holds a room all year</td><td>Ten, enough for a term</td></tr>
<tr><td>Do you need to cancel the whole series?</td><td>The scope doubles</td><td>Not yet, one by one is fine</td></tr>
<tr><td>What about public holidays?</td><td>A holiday table nobody asked for</td><td>Ignore them</td></tr>
</tbody>
</table>
<p>You can ask the AI for the questions: <em>"Read this request and the current code. List what you would have to guess. No code yet."</em> Its list is usually long, and you pick the ones worth asking. The answers must come from Lan. The AI does not know what her group needs.</p>

<h3>A one-page spec</h3>
<p>Save this as <code>docs/dac-ta-lap.md</code>. It is written in Vietnamese because the team is; your own can be in either language. The sections are: why, behaviour (six numbered rules), what must stay the same, what we will not do this time, and what was asked and decided.</p>
<pre><code class="language-markdown"># Đặc tả: đặt phòng lặp hằng tuần

## Vì sao
Nhóm học họp cùng một giờ mỗi tuần. Hiện phải đặt tay từng tuần, hay quên và mất phòng.

## Hành vi
1. &#96;POST /lich/lap&#96; nhận &#96;phong, ngay, batDau, ketThuc, soTuan&#96;. &#96;ngay&#96; là buổi đầu.
2. Thành công: 201, trả &#96;{ maNhom, lich }&#96;, trong đó &#96;lich&#96; có đúng &#96;soTuan&#96; lịch, cách nhau 7 ngày.
3. Được tất cả hoặc không gì cả. Một buổi vướng thì không lưu buổi nào,
   trả 409 &#96;TRUNG_GIO&#96; kèm &#96;ngayTrung&#96; là danh sách mọi ngày vướng.
4. &#96;soTuan&#96; là số nguyên từ 2 đến 10. Sai: 400 &#96;SO_TUAN_KHONG_HOP_LE&#96;.
5. &#96;ngay&#96; phải là ngày có thật, dạng YYYY-MM-DD. Sai: 400 &#96;NGAY_KHONG_HOP_LE&#96;.
6. Người đặt lấy từ phiên đăng nhập, không lấy từ body.

## Phải giữ nguyên
- &#96;POST /lich&#96; và mọi luật đang có (trùng giờ, tối đa 120 phút).
- Không thêm gói. Lỗi trả về dạng &#96;{ loi: 'MA_LOI' }&#96;.

## Không làm lần này
- Hủy hoặc đổi giờ cả nhóm. Bỏ qua riêng tuần bị vướng. Ngày nghỉ lễ.

## Đã hỏi và chốt
- Vướng một tuần thì sao? -&gt; Từ chối cả nhóm, vì nhóm cần biết trước khi hẹn nhau (Lan chốt).
- Vì sao tối đa 10? -&gt; Một học kỳ khoảng 10 tuần. Đổi số này phải hỏi lại Lan.</code></pre>
<p>The page has four parts the original request did not have:</p>
<ul>
<li><strong>Numbered behaviour.</strong> Each number becomes at least one test. In a discussion you say "rule 3", not "that clash thing".</li>
<li><strong>What must stay the same.</strong> This is what an agent breaks most easily, because it does not know who uses <code>POST /lich</code>.</li>
<li><strong>Not this time.</strong> Agents like to add things "for completeness". This list stops that.</li>
<li><strong>Asked and decided.</strong> With the reason and the person. When someone asks "why 10?" in three months, the answer is here.</li>
</ul>
<p>Writing specs and acceptance criteria for a whole product is taught in another course, linked at the end. One page is enough here because the feature is small.</p>

<h3>Cutting the work: find the joint, do not split evenly</h3>
<p>For two agents to work at the same time, the two tasks must not need each other. At first sight, "book many sessions" needs "compute the dates" to be finished. But if the booking part <em>receives</em> a list of dates, it does not care where the list came from. Now the two parts are separate.</p>
<p>That is the most important decision in this step: choosing the <strong>interface</strong>, the thing two parts pass to each other. Here it is just an array of date strings. Save <code>docs/ke-hoach-lap.md</code>. The columns are: stream, task, files it may edit, check command, what it needs first.</p>
<pre><code class="language-markdown"># Kế hoạch: đặt phòng lặp hằng tuần

| Luồng | Việc | Được sửa | Lệnh kiểm | Cần gì trước |
|---|---|---|---|---|
| A | &#96;cacNgay(ngay, soTuan)&#96; trả danh sách ngày | &#96;src/ngay.mjs&#96; | &#96;node --test test/lap-ngay.test.mjs&#96; | không |
| B | &#96;datNhieuNgay({ phong, nguoiDat, cacNgay, batDau, ketThuc })&#96; | &#96;src/kho.mjs&#96;, &#96;src/dich-vu.mjs&#96; | &#96;node --test test/lap-nhieu.test.mjs&#96; | không |
| C | &#96;POST /lich/lap&#96; nối A với B | &#96;src/api.mjs&#96;, &#96;README.md&#96; | &#96;npm test&#96; | A và B đã gộp |

Giao diện chung: danh sách ngày là mảng chuỗi YYYY-MM-DD.
Lỗi: &#96;new LoiNghiepVu(ma, trangThai, chiTiet)&#96;, &#96;chiTiet&#96; do luồng B thêm.
Không luồng nào được sửa &#96;test/&#96; và &#96;docs/&#96;.</code></pre>
<p>Test the plan with three questions:</p>
<ol>
<li><strong>Do two streams that run together edit the same file?</strong> A edits <code>ngay.mjs</code>, B edits <code>kho.mjs</code> and <code>dich-vu.mjs</code>. Nothing is shared.</li>
<li><strong>Does each stream have a command that can say "done"?</strong> Yes, column four.</li>
<li><strong>Can you read each stream's diff in ten minutes?</strong> Yes. If not, cut again.</li>
</ol>
<p>Stream C waits for A and B, and that is fine. Do not force everything to be parallel. For a feature this small, one after another also works. We split it to practise what you will need when your project has five people.</p>

<h3>Acceptance criteria are tests</h3>
<p>One test file per stream, written by you, or typed by the AI from your list and then read by you, one <code>assert</code> at a time. <a href="/courses/ai-coding/learn?lessonSlug=ai-2-2-test">Lesson 2.2</a> explained why the tests come first. The first file, <code>test/lap-ngay.test.mjs</code>, is for stream A:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cacNgay } from '../src/ngay.mjs';

test('cách nhau 7 ngày, qua cả năm mới', () =&gt; {
  assert.deepEqual(cacNgay('2026-12-28', 3), ['2026-12-28', '2027-01-04', '2027-01-11']);
});
test('qua ngày 29/2 của năm nhuận', () =&gt; {
  assert.deepEqual(cacNgay('2028-02-22', 2), ['2028-02-22', '2028-02-29']);
});
for (const n of [2, 10]) test('số tuần ' + n + ': được', () =&gt; assert.equal(cacNgay('2026-12-28', n).length, n));
for (const n of [1, 11, 2.5, '3', undefined]) {
  test('số tuần ' + JSON.stringify(n) + ': từ chối', () =&gt; {
    assert.throws(() =&gt; cacNgay('2026-12-28', n), { ma: 'SO_TUAN_KHONG_HOP_LE', trangThai: 400 });
  });
}
for (const ngay of ['2026-02-30', '28/12/2026', '', undefined]) {
  test('ngày ' + JSON.stringify(ngay) + ': từ chối', () =&gt; {
    assert.throws(() =&gt; cacNgay(ngay, 2), { ma: 'NGAY_KHONG_HOP_LE', trangThai: 400 });
  });
}</code></pre>
<p>Look at the values. New Year and 29 February are where date arithmetic often fails. The week count is tried right at the borders: 1 and 2, 10 and 11. There is also 2.5 and the string <code>'3'</code>, because form data often arrives as strings.</p>
<p>The second file, <code>test/lap-nhieu.test.mjs</code>, is for stream B:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich, datNhieuNgay } from '../src/dich-vu.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', batDau: 540, ketThuc: 600 };
const NGAY = ['2026-12-28', '2027-01-04', '2027-01-11'];
beforeEach(xoaHet);

test('lưu đủ các ngày, cùng một mã nhóm', () =&gt; {
  const { maNhom, lich } = datNhieuNgay({ ...mau, cacNgay: NGAY });
  assert.deepEqual(lich.map((l) =&gt; l.ngay), NGAY);
  assert.ok(maNhom);
  assert.deepEqual(new Set(tatCa().map((l) =&gt; l.maNhom)), new Set([maNhom]));
});
test('hai nhóm có hai mã khác nhau', () =&gt; {
  const a = datNhieuNgay({ ...mau, cacNgay: NGAY });
  const b = datNhieuNgay({ ...mau, phong: 'B2', cacNgay: NGAY });
  assert.notEqual(a.maNhom, b.maNhom);
});
test('vướng tuần 2 và 3: báo đủ hai ngày, không lưu buổi nào', () =&gt; {
  datLich({ ...mau, nguoiDat: 'binh', ngay: NGAY[1] });
  datLich({ ...mau, nguoiDat: 'binh', ngay: NGAY[2] });
  assert.throws(() =&gt; datNhieuNgay({ ...mau, cacNgay: NGAY }), {
    ma: 'TRUNG_GIO', trangThai: 409, chiTiet: { ngayTrung: [NGAY[1], NGAY[2]] },
  });
  assert.equal(tatCa().length, 2);
});
test('luật cũ vẫn áp dụng: 121 phút là quá dài', () =&gt; {
  assert.throws(() =&gt; datNhieuNgay({ ...mau, ketThuc: 661, cacNgay: NGAY }), { ma: 'QUA_DAI' });
  assert.equal(tatCa().length, 0);
});</code></pre>
<p>The third test is rule 3 of the spec. It checks two things together: <em>both</em> clashing dates are reported, and the store still holds only Bình's two bookings. The second half is easy to forget. Lesson 9.2 shows it catching a real bug.</p>
<p>The third file, <code>test/lap-api.test.mjs</code>, is for stream C and goes through HTTP:</p>
<pre><code class="language-javascript">import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/api.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

let goc;
before(() =&gt; new Promise((xong) =&gt; server.listen(0, () =&gt; { goc = 'http://localhost:' + server.address().port; xong(); })));
after(() =&gt; server.close());
beforeEach(xoaHet);

const goi = (duong, body, phien = 'phien-an') =&gt; fetch(goc + duong, {
  method: 'POST', headers: phien ? { authorization: 'Bearer ' + phien } : {}, body: JSON.stringify(body),
});
const mau = { phong: 'A1', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };

test('đặt 3 tuần: 201, ba lịch của người đang đăng nhập', async () =&gt; {
  const r = await goi('/lich/lap', { ...mau, soTuan: 3, nguoiDat: 'binh' });
  assert.equal(r.status, 201);
  assert.deepEqual((await r.json()).lich.map((l) =&gt; [l.ngay, l.nguoiDat]), [['2026-12-28', 'an'], ['2027-01-04', 'an'], ['2027-01-11', 'an']]);
});
test('vướng một tuần: 409, có ngayTrung, kho không đổi', async () =&gt; {
  await goi('/lich', { ...mau, ngay: '2027-01-04' }, 'phien-binh');
  const r = await goi('/lich/lap', { ...mau, soTuan: 3 });
  assert.equal(r.status, 409);
  const body = await r.json();
  assert.equal(body.loi, 'TRUNG_GIO');
  assert.deepEqual(body.ngayTrung, ['2027-01-04']);
  assert.equal(tatCa().length, 1);
});
test('11 tuần: 400', async () =&gt; assert.equal((await goi('/lich/lap', { ...mau, soTuan: 11 })).status, 400));
test('chưa đăng nhập: 401', async () =&gt; assert.equal((await goi('/lich/lap', { ...mau, soTuan: 2 }, null)).status, 401));
test('POST /lich cũ vẫn trả đúng dạng cũ', async () =&gt; {
  const r = await goi('/lich', mau);
  assert.equal(r.status, 201);
  assert.deepEqual(await r.json(), { id: 1, ...mau, nguoiDat: 'an' });
});</code></pre>
<p>The last test guards the "must stay the same" part. It is green from the start and must stay green.</p>

<h3>Watch it fail, then lock it</h3>
<div class="out">$ git switch -c viec/dat-lap
Switched to a new branch 'viec/dat-lap'
$ npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'
not ok 4 - đặt 3 tuần: 201, ba lịch của người đang đăng nhập
not ok 5 - vướng một tuần: 409, có ngayTrung, kho không đổi
not ok 6 - 11 tuần: 400
not ok 3 - test/lap-ngay.test.mjs
not ok 4 - test/lap-nhieu.test.mjs
# tests 13
# pass 8
# fail 5</div>
<p>When a file cannot be loaded, Node counts it as one failed test. That is why streams A and B show only two lines. The number of tests will grow once the code exists. The six old tests are still green.</p>
<p>Add one small script, <code>cong/kiem-luong.sh</code> ("check a stream"). It stops if a stream touched a file outside its own list, and only then runs the check command:</p>
<pre><code class="language-bash">#!/bin/sh
# Dùng: sh cong/kiem-luong.sh "tệp1 tệp2" lệnh kiểm...
# Dừng nếu luồng chạm tệp ngoài danh sách được sửa, rồi mới chạy lệnh kiểm.
moc=$&#123;MOC:-hop-dong-lap}
duoc=" $1 "; shift
lac=0
for t in $( { git diff --name-only "$moc"; git ls-files --others --exclude-standard; } | sort -u ); do
  case "$duoc" in *" $t "*) ;; *) echo "NGOÀI PHẠM VI: $t"; lac=1 ;; esac
done
[ $lac = 0 ] || exit 1
"$@" 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'</code></pre>
<p>The script assumes file names without spaces. Lock everything with one commit and one tag:</p>
<div class="out">$ git add docs test cong
$ git commit -m "Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)"
$ git tag hop-dong-lap</div>
<p>This commit has red tests, so it lives on its own branch, not on <code>main</code>. From now on, any change to the acceptance tests can be compared with the tag <code>hop-dong-lap</code> ("contract").</p>

<h3>Rubric: grade yourself before someone else does</h3>
<table>
<thead><tr><th>Part</th><th>Pass</th><th>Good</th></tr></thead>
<tbody>
<tr><td>Spec (20)</td><td>Has behaviour and a "not doing" list</td><td>Every behaviour points to a test, every number has a reason</td></tr>
<tr><td>Splitting (15)</td><td>Every task has a check command</td><td>Parallel streams share no file, the interface is written down</td></tr>
<tr><td>Supervision (20)</td><td>Has checkpoints</td><td>The log says why work was sent back, not just "fixed bug"</td></tr>
<tr><td>Quality (25)</td><td>Tests green, one-command gate</td><td>You found at least one bug the acceptance tests missed</td></tr>
<tr><td>Handover (20)</td><td>PR has a description and a way back</td><td>States what the AI did, and you can answer "why" for every line</td></tr>
</tbody>
</table>
<p>100 points in total. Notice there is no row for "how many lines of code". The important part of this job is not measured in lines.</p>

<h3>Common mistakes</h3>
<ul>
<li>Writing the spec after the agent has finished. Then it only describes what already exists.</li>
<li>Splitting by layer ("you do the API, I do the service") without fixing the interface. The two halves meet at the end and do not fit.</li>
<li>Writing "handle errors sensibly". Write the exact error code and HTTP status.</li>
<li>Leaving out the "not doing" list. You get a diff twice the size, and you have to read it all.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Follow the steps in your own repo until you have the tag <code>hop-dong-lap</code> and the same five red lines.</li>
<li>Pick a feature of your own for <code>datlich</code> or your project: a waiting list for full rooms, a reminder 30 minutes before, or a weekly hour limit per person. Write a one-page spec. <em>Hint: start with "not doing this time".</em></li>
<li>Give the spec to a friend for five minutes and ask them to retell it. Where they get it wrong, an agent will too.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why does stream B receive a list of dates instead of <code>soTuan</code>?</summary><p>So that B does not depend on A. Both can be built at the same time, and B's tests do not need to know how dates are computed.</p></details>
<details><summary>2. What is the use of "not doing this time" when nobody asked for those things?</summary><p>Agents and people both like to add extras. Once it is written down, you can remove the extras while reading the diff without an argument.</p></details>
<details><summary>3. The test "old POST /lich keeps its shape" is green from the start. Is it useless?</summary><p>No. It watches what must not change. It turns red only when someone breaks the part that already works.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-5-user-story-ac" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">One person, five roles · 4.5: User stories and acceptance criteria</span><span class="lc-sub">Given/When/Then requirements for a real project</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Agile · 2.1: Tickets anyone can pick up</span><span class="lc-sub">The same skill, for human teammates</span></span></a>

<h3>Summary</h3>
<ul>
<li>Ask about everything that would be guessed, and record who decided and why.</li>
<li>One-page spec: numbered behaviour, what stays, what is out.</li>
<li>Cut where the interface is smallest. Each stream has its own files and check command.</li>
<li>Acceptance tests are red first and locked with a tag.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026. Lan is a character made up by the author.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1</span>
<h2>Dự án cuối: từ một câu nói mơ hồ tới một bản kế hoạch giao được</h2>
<p class="lead">Bốn bài này làm trọn một tính năng thật cho <code>datlich</code>, từ yêu cầu tới pull request. Bạn đóng vai tech lead: bạn quyết định, agent gõ phần lớn mã, và bạn chịu trách nhiệm về kết quả. Bài này chưa có dòng mã nào trong <code>src</code>. Đó là chủ ý.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Biến một yêu cầu một câu thành đặc tả một trang mà người khác làm theo được.</li>
<li>Cắt việc thành các luồng độc lập, mỗi luồng có tệp được sửa và lệnh kiểm riêng.</li>
<li>Viết tiêu chí nghiệm thu thành test đỏ, trước khi giao việc.</li>
<li>Có rubric để tự chấm, và để biết khi nào dừng.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Bốn bài của chương dùng bản <code>datlich</code> chia tầng, tag <code>goc</code>, in đầy đủ ở <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">bài 2.1</a>. Cách gọn nhất là dựng lại các tệp đó trong một thư mục mới, commit trên nhánh <code>main</code> rồi gắn tag <code>goc</code>. Mọi việc của chương nằm trên nhánh <code>viec/dat-lap</code>. Bạn cần Node 22 và git. Không cài gói nào.</p>
<p>Bạn không có agent cũng làm được: tự viết phần mã thay cho agent. Cách làm việc vẫn giữ nguyên.</p>

<h3>Yêu cầu ban đầu</h3>
<p>Lan là trưởng câu lạc bộ học thuật, người dùng chính của <code>datlich</code>. Lan nhắn: <em>"Nhóm mình họp thứ hai hằng tuần. Có cách nào đặt phòng một lần cho cả kỳ không?"</em></p>
<p>Câu này nghe rõ. Nhưng thử đưa thẳng cho agent thì nó sẽ phải đoán ít nhất năm điều. Việc đầu tiên của tech lead là tìm ra những chỗ phải đoán, và hỏi trước khi ai đó đoán sai.</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Nếu không hỏi</th><th>Lan trả lời</th></tr></thead>
<tbody>
<tr><td>Tuần thứ ba có người đặt mất phòng thì sao?</td><td>Agent có thể bỏ qua tuần đó và báo thành công</td><td>Báo cho mình biết, đừng đặt gì cả</td></tr>
<tr><td>Tối đa bao nhiêu tuần?</td><td>Một người giữ phòng cả năm</td><td>Mười, đủ một kỳ</td></tr>
<tr><td>Có cần hủy cả loạt không?</td><td>Phạm vi phình ra gấp đôi</td><td>Chưa cần, hủy từng buổi cũng được</td></tr>
<tr><td>Ngày nghỉ lễ thì sao?</td><td>Có thêm bảng ngày nghỉ không ai xin</td><td>Bỏ qua chuyện đó</td></tr>
</tbody>
</table>
<p>Bạn có thể nhờ AI liệt kê câu hỏi: <em>"Đọc yêu cầu này và mã hiện tại. Liệt kê những điều bạn sẽ phải đoán. Chưa viết mã."</em> Danh sách của nó thường dài, và bạn chọn câu nào đáng hỏi. Câu trả lời thì phải đến từ Lan. AI không biết nhóm của Lan cần gì.</p>

<h3>Đặc tả một trang</h3>
<p>Lưu thành <code>docs/dac-ta-lap.md</code>:</p>
<pre><code class="language-markdown"># Đặc tả: đặt phòng lặp hằng tuần

## Vì sao
Nhóm học họp cùng một giờ mỗi tuần. Hiện phải đặt tay từng tuần, hay quên và mất phòng.

## Hành vi
1. &#96;POST /lich/lap&#96; nhận &#96;phong, ngay, batDau, ketThuc, soTuan&#96;. &#96;ngay&#96; là buổi đầu.
2. Thành công: 201, trả &#96;{ maNhom, lich }&#96;, trong đó &#96;lich&#96; có đúng &#96;soTuan&#96; lịch, cách nhau 7 ngày.
3. Được tất cả hoặc không gì cả. Một buổi vướng thì không lưu buổi nào,
   trả 409 &#96;TRUNG_GIO&#96; kèm &#96;ngayTrung&#96; là danh sách mọi ngày vướng.
4. &#96;soTuan&#96; là số nguyên từ 2 đến 10. Sai: 400 &#96;SO_TUAN_KHONG_HOP_LE&#96;.
5. &#96;ngay&#96; phải là ngày có thật, dạng YYYY-MM-DD. Sai: 400 &#96;NGAY_KHONG_HOP_LE&#96;.
6. Người đặt lấy từ phiên đăng nhập, không lấy từ body.

## Phải giữ nguyên
- &#96;POST /lich&#96; và mọi luật đang có (trùng giờ, tối đa 120 phút).
- Không thêm gói. Lỗi trả về dạng &#96;{ loi: 'MA_LOI' }&#96;.

## Không làm lần này
- Hủy hoặc đổi giờ cả nhóm. Bỏ qua riêng tuần bị vướng. Ngày nghỉ lễ.

## Đã hỏi và chốt
- Vướng một tuần thì sao? -&gt; Từ chối cả nhóm, vì nhóm cần biết trước khi hẹn nhau (Lan chốt).
- Vì sao tối đa 10? -&gt; Một học kỳ khoảng 10 tuần. Đổi số này phải hỏi lại Lan.</code></pre>
<p>Trang này có bốn phần mà yêu cầu gốc không có:</p>
<ul>
<li><strong>Hành vi có đánh số.</strong> Mỗi số sẽ thành ít nhất một test. Khi tranh luận, bạn nói "điều 3" thay vì "cái chỗ trùng giờ".</li>
<li><strong>Phải giữ nguyên.</strong> Đây là phần agent dễ phá nhất, vì nó không biết ai đang dùng <code>POST /lich</code>.</li>
<li><strong>Không làm lần này.</strong> Agent hay làm thêm cho "đầy đủ". Danh sách này chặn việc đó.</li>
<li><strong>Đã hỏi và chốt.</strong> Ghi cả lý do và người chốt. Ba tháng sau có người hỏi "sao lại là 10", câu trả lời đã nằm ở đây.</li>
</ul>
<p>Cách viết đặc tả và tiêu chí chấp nhận cho cả một sản phẩm được dạy kỹ ở khóa khác, có link cuối bài. Ở đây một trang là đủ, vì tính năng nhỏ.</p>

<h3>Cắt việc: tìm chỗ nối, không chia đều</h3>
<p>Muốn hai agent chạy cùng lúc, hai việc phải không cần nhau. Nhìn thoáng qua thì phần "đặt nhiều buổi" cần phần "tính ngày" xong trước. Nhưng nếu phần đặt lịch nhận <em>sẵn</em> một danh sách ngày, nó không cần biết danh sách đó từ đâu ra. Vậy là hai phần tách được.</p>
<p>Đó là việc quan trọng nhất của bước này: chọn <strong>giao diện</strong>, tức là thứ hai phần trao cho nhau. Ở đây nó chỉ là một mảng chuỗi ngày. Lưu <code>docs/ke-hoach-lap.md</code>:</p>
<pre><code class="language-markdown"># Kế hoạch: đặt phòng lặp hằng tuần

| Luồng | Việc | Được sửa | Lệnh kiểm | Cần gì trước |
|---|---|---|---|---|
| A | &#96;cacNgay(ngay, soTuan)&#96; trả danh sách ngày | &#96;src/ngay.mjs&#96; | &#96;node --test test/lap-ngay.test.mjs&#96; | không |
| B | &#96;datNhieuNgay({ phong, nguoiDat, cacNgay, batDau, ketThuc })&#96; | &#96;src/kho.mjs&#96;, &#96;src/dich-vu.mjs&#96; | &#96;node --test test/lap-nhieu.test.mjs&#96; | không |
| C | &#96;POST /lich/lap&#96; nối A với B | &#96;src/api.mjs&#96;, &#96;README.md&#96; | &#96;npm test&#96; | A và B đã gộp |

Giao diện chung: danh sách ngày là mảng chuỗi YYYY-MM-DD.
Lỗi: &#96;new LoiNghiepVu(ma, trangThai, chiTiet)&#96;, &#96;chiTiet&#96; do luồng B thêm.
Không luồng nào được sửa &#96;test/&#96; và &#96;docs/&#96;.</code></pre>
<p>Kiểm kế hoạch bằng ba câu hỏi:</p>
<ol>
<li><strong>Hai luồng chạy cùng lúc có cùng sửa một tệp không?</strong> A sửa <code>ngay.mjs</code>, B sửa <code>kho.mjs</code> và <code>dich-vu.mjs</code>. Không chung tệp nào.</li>
<li><strong>Mỗi luồng có lệnh nào tự nói được "xong" không?</strong> Có, cột thứ tư.</li>
<li><strong>Diff của mỗi luồng có đọc hết trong mười phút không?</strong> Có. Nếu không, cắt tiếp.</li>
</ol>
<p>Luồng C phải chờ A và B, và điều đó bình thường. Đừng ép mọi thứ chạy song song. Với một tính năng nhỏ thế này, làm lần lượt cũng được. Ta tách ra để tập đúng cách làm mà bạn sẽ cần khi đồ án có năm người.</p>

<h3>Tiêu chí nghiệm thu là test</h3>
<p>Mỗi luồng một tệp test, do bạn viết hoặc do AI gõ theo danh sách của bạn rồi bạn đọc từng dòng <code>assert</code>. <a href="/courses/ai-coding/learn?lessonSlug=ai-2-2-test">Bài 2.2</a> đã giải thích vì sao test phải có trước. Tệp thứ nhất, <code>test/lap-ngay.test.mjs</code>, cho luồng A:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cacNgay } from '../src/ngay.mjs';

test('cách nhau 7 ngày, qua cả năm mới', () =&gt; {
  assert.deepEqual(cacNgay('2026-12-28', 3), ['2026-12-28', '2027-01-04', '2027-01-11']);
});
test('qua ngày 29/2 của năm nhuận', () =&gt; {
  assert.deepEqual(cacNgay('2028-02-22', 2), ['2028-02-22', '2028-02-29']);
});
for (const n of [2, 10]) test('số tuần ' + n + ': được', () =&gt; assert.equal(cacNgay('2026-12-28', n).length, n));
for (const n of [1, 11, 2.5, '3', undefined]) {
  test('số tuần ' + JSON.stringify(n) + ': từ chối', () =&gt; {
    assert.throws(() =&gt; cacNgay('2026-12-28', n), { ma: 'SO_TUAN_KHONG_HOP_LE', trangThai: 400 });
  });
}
for (const ngay of ['2026-02-30', '28/12/2026', '', undefined]) {
  test('ngày ' + JSON.stringify(ngay) + ': từ chối', () =&gt; {
    assert.throws(() =&gt; cacNgay(ngay, 2), { ma: 'NGAY_KHONG_HOP_LE', trangThai: 400 });
  });
}</code></pre>
<p>Hãy để ý các giá trị được chọn. Năm mới và 29/2 là chỗ phép tính ngày hay sai. Số tuần thử đúng tại ranh giới: 1 và 2, 10 và 11. Có cả số lẻ 2.5 và chuỗi <code>'3'</code>, vì dữ liệu từ form hay là chuỗi.</p>
<p>Tệp thứ hai, <code>test/lap-nhieu.test.mjs</code>, cho luồng B:</p>
<pre><code class="language-javascript">import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { datLich, datNhieuNgay } from '../src/dich-vu.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

const mau = { phong: 'A1', nguoiDat: 'an', batDau: 540, ketThuc: 600 };
const NGAY = ['2026-12-28', '2027-01-04', '2027-01-11'];
beforeEach(xoaHet);

test('lưu đủ các ngày, cùng một mã nhóm', () =&gt; {
  const { maNhom, lich } = datNhieuNgay({ ...mau, cacNgay: NGAY });
  assert.deepEqual(lich.map((l) =&gt; l.ngay), NGAY);
  assert.ok(maNhom);
  assert.deepEqual(new Set(tatCa().map((l) =&gt; l.maNhom)), new Set([maNhom]));
});
test('hai nhóm có hai mã khác nhau', () =&gt; {
  const a = datNhieuNgay({ ...mau, cacNgay: NGAY });
  const b = datNhieuNgay({ ...mau, phong: 'B2', cacNgay: NGAY });
  assert.notEqual(a.maNhom, b.maNhom);
});
test('vướng tuần 2 và 3: báo đủ hai ngày, không lưu buổi nào', () =&gt; {
  datLich({ ...mau, nguoiDat: 'binh', ngay: NGAY[1] });
  datLich({ ...mau, nguoiDat: 'binh', ngay: NGAY[2] });
  assert.throws(() =&gt; datNhieuNgay({ ...mau, cacNgay: NGAY }), {
    ma: 'TRUNG_GIO', trangThai: 409, chiTiet: { ngayTrung: [NGAY[1], NGAY[2]] },
  });
  assert.equal(tatCa().length, 2);
});
test('luật cũ vẫn áp dụng: 121 phút là quá dài', () =&gt; {
  assert.throws(() =&gt; datNhieuNgay({ ...mau, ketThuc: 661, cacNgay: NGAY }), { ma: 'QUA_DAI' });
  assert.equal(tatCa().length, 0);
});</code></pre>
<p>Test thứ ba là điều 3 của đặc tả. Nó kiểm hai điều cùng lúc: báo đủ <em>cả hai</em> ngày vướng, và kho vẫn chỉ có hai lịch của Bình. Vế sau rất dễ bị quên. Bài 9.2 sẽ cho thấy nó bắt được một lỗi thật.</p>
<p>Tệp thứ ba, <code>test/lap-api.test.mjs</code>, cho luồng C, thử qua HTTP:</p>
<pre><code class="language-javascript">import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/api.mjs';
import { xoaHet, tatCa } from '../src/kho.mjs';

let goc;
before(() =&gt; new Promise((xong) =&gt; server.listen(0, () =&gt; { goc = 'http://localhost:' + server.address().port; xong(); })));
after(() =&gt; server.close());
beforeEach(xoaHet);

const goi = (duong, body, phien = 'phien-an') =&gt; fetch(goc + duong, {
  method: 'POST', headers: phien ? { authorization: 'Bearer ' + phien } : {}, body: JSON.stringify(body),
});
const mau = { phong: 'A1', ngay: '2026-12-28', batDau: 540, ketThuc: 600 };

test('đặt 3 tuần: 201, ba lịch của người đang đăng nhập', async () =&gt; {
  const r = await goi('/lich/lap', { ...mau, soTuan: 3, nguoiDat: 'binh' });
  assert.equal(r.status, 201);
  assert.deepEqual((await r.json()).lich.map((l) =&gt; [l.ngay, l.nguoiDat]), [['2026-12-28', 'an'], ['2027-01-04', 'an'], ['2027-01-11', 'an']]);
});
test('vướng một tuần: 409, có ngayTrung, kho không đổi', async () =&gt; {
  await goi('/lich', { ...mau, ngay: '2027-01-04' }, 'phien-binh');
  const r = await goi('/lich/lap', { ...mau, soTuan: 3 });
  assert.equal(r.status, 409);
  const body = await r.json();
  assert.equal(body.loi, 'TRUNG_GIO');
  assert.deepEqual(body.ngayTrung, ['2027-01-04']);
  assert.equal(tatCa().length, 1);
});
test('11 tuần: 400', async () =&gt; assert.equal((await goi('/lich/lap', { ...mau, soTuan: 11 })).status, 400));
test('chưa đăng nhập: 401', async () =&gt; assert.equal((await goi('/lich/lap', { ...mau, soTuan: 2 }, null)).status, 401));
test('POST /lich cũ vẫn trả đúng dạng cũ', async () =&gt; {
  const r = await goi('/lich', mau);
  assert.equal(r.status, 201);
  assert.deepEqual(await r.json(), { id: 1, ...mau, nguoiDat: 'an' });
});</code></pre>
<p>Test cuối cùng giữ chỗ cho phần "phải giữ nguyên". Nó đang xanh từ đầu, và phải xanh mãi.</p>

<h3>Nhìn nó đỏ, rồi chốt</h3>
<div class="out">$ git switch -c viec/dat-lap
Switched to a new branch 'viec/dat-lap'
$ npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'
not ok 4 - đặt 3 tuần: 201, ba lịch của người đang đăng nhập
not ok 5 - vướng một tuần: 409, có ngayTrung, kho không đổi
not ok 6 - 11 tuần: 400
not ok 3 - test/lap-ngay.test.mjs
not ok 4 - test/lap-nhieu.test.mjs
# tests 13
# pass 8
# fail 5</div>
<p>Tệp nào không nạp được thì Node tính là một test đỏ, nên hai luồng A và B mới hiện hai dòng. Khi có mã, số test sẽ tăng lên. Sáu test cũ vẫn xanh.</p>
<p>Thêm một script nhỏ, <code>cong/kiem-luong.sh</code>. Nó dừng lại nếu một luồng chạm vào tệp ngoài danh sách của mình, rồi mới chạy lệnh kiểm:</p>
<pre><code class="language-bash">#!/bin/sh
# Dùng: sh cong/kiem-luong.sh "tệp1 tệp2" lệnh kiểm...
# Dừng nếu luồng chạm tệp ngoài danh sách được sửa, rồi mới chạy lệnh kiểm.
moc=$&#123;MOC:-hop-dong-lap}
duoc=" $1 "; shift
lac=0
for t in $( { git diff --name-only "$moc"; git ls-files --others --exclude-standard; } | sort -u ); do
  case "$duoc" in *" $t "*) ;; *) echo "NGOÀI PHẠM VI: $t"; lac=1 ;; esac
done
[ $lac = 0 ] || exit 1
"$@" 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'</code></pre>
<p>Script này giả định tên tệp không có dấu cách. Chốt tất cả bằng một commit và một tag:</p>
<div class="out">$ git add docs test cong
$ git commit -m "Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)"
$ git tag hop-dong-lap</div>
<p>Commit này có test đỏ, nên nó nằm trên nhánh riêng, không nằm trên <code>main</code>. Từ đây, mọi thay đổi trong test nghiệm thu đều so được với tag <code>hop-dong-lap</code>.</p>

<h3>Rubric: chấm mình trước khi người khác chấm</h3>
<table>
<thead><tr><th>Phần</th><th>Đạt</th><th>Tốt</th></tr></thead>
<tbody>
<tr><td>Đặc tả (20)</td><td>Có hành vi, có phần không làm</td><td>Mỗi hành vi chỉ được tới một test, có lý do cho từng con số</td></tr>
<tr><td>Chia việc (15)</td><td>Mỗi việc có lệnh kiểm</td><td>Luồng song song không chung tệp, giao diện ghi rõ</td></tr>
<tr><td>Giám sát (20)</td><td>Có điểm dừng kiểm</td><td>Nhật ký ghi vì sao trả lại, không chỉ ghi "sửa lỗi"</td></tr>
<tr><td>Chất lượng (25)</td><td>Test xanh, cổng chạy một lệnh</td><td>Tự tìm ra ít nhất một lỗi mà test nghiệm thu không thấy</td></tr>
<tr><td>Bàn giao (20)</td><td>PR có mô tả, có cách lùi lại</td><td>Nói rõ phần AI làm, trả lời được "vì sao" ở mọi dòng</td></tr>
</tbody>
</table>
<p>Tổng 100 điểm. Để ý rằng rubric không có mục "viết bao nhiêu dòng mã". Phần quan trọng của công việc này không đo bằng số dòng.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Viết đặc tả sau khi agent đã làm. Khi đó đặc tả chỉ mô tả lại thứ đã có.</li>
<li>Chia việc theo tầng ("một người làm API, một người làm dịch vụ") mà không chốt giao diện. Hai phần xong rồi mới thấy không khớp.</li>
<li>Viết "xử lý lỗi hợp lý". Hãy viết mã lỗi và mã HTTP cụ thể.</li>
<li>Bỏ phần "không làm". Bạn sẽ nhận về một diff to gấp đôi và phải đọc hết.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Làm đúng các bước trên trong repo của bạn, tới khi có tag <code>hop-dong-lap</code> và năm dòng đỏ như ở trên.</li>
<li>Chọn một tính năng của riêng bạn cho <code>datlich</code> hoặc cho đồ án: danh sách chờ khi phòng đã kín, nhắc lịch trước 30 phút, hoặc giới hạn giờ mỗi người mỗi tuần. Viết đặc tả một trang. <em>Gợi ý: bắt đầu từ phần "không làm lần này".</em></li>
<li>Đưa đặc tả cho một bạn đọc trong năm phút, rồi nhờ bạn ấy kể lại. Chỗ nào kể sai là chỗ agent cũng sẽ hiểu sai.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao luồng B nhận danh sách ngày thay vì nhận <code>soTuan</code>?</summary><p>Để B không phụ thuộc vào A. Hai luồng làm cùng lúc được, và test của B không cần biết cách tính ngày.</p></details>
<details><summary>2. Phần "Không làm lần này" có ích gì, khi chẳng ai xin những thứ đó?</summary><p>Agent và cả người đều hay làm thêm. Viết ra thì khi đọc diff, bạn có căn cứ để bỏ phần thừa mà không phải tranh luận.</p></details>
<details><summary>3. Test "POST /lich cũ vẫn trả đúng dạng cũ" xanh ngay từ đầu. Có thừa không?</summary><p>Không. Nó canh điều phải giữ nguyên. Nó chỉ chuyển đỏ khi ai đó làm hỏng phần đang chạy.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-4-5-user-story-ac" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Một mình 5 vai · 4.5: User story và tiêu chí chấp nhận</span><span class="lc-sub">Viết yêu cầu theo Given/When/Then cho đồ án thật</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Agile · 2.1: Viết ticket ai cũng nhận làm được</span><span class="lc-sub">Cùng kỹ năng, dùng cho đồng đội là người</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Hỏi trước những điều sẽ phải đoán, và ghi lại ai chốt, vì sao.</li>
<li>Đặc tả một trang: hành vi có số, phần giữ nguyên, phần không làm.</li>
<li>Cắt việc ở chỗ giao diện nhỏ nhất. Mỗi luồng có tệp riêng và lệnh kiểm riêng.</li>
<li>Test nghiệm thu đỏ trước, được chốt bằng một tag.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026. Lan là nhân vật do người soạn đặt ra.</em></p>
</div>
`,
    },
    {
      title: "9.2 — Capstone: delegating and supervising several workstreams|||9.2 — Dự án cuối: giao việc và giám sát nhiều luồng",
      slug: "ai-9-2-dung",
      type: "LESSON",
      isFreePreview: true,
      description: "Giao ba luồng việc cho agent, mỗi luồng một worktree. Điểm dừng kiểm bắt được hai bản nộp sai thật: ngày lệch theo múi giờ và lịch lưu dở. Cách kéo một agent đi lạc về, gộp nhánh và ghi nhật ký quyết định.",
      content: `
${G09_2}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2</span>
<h2>Capstone: delegate three streams, and catch the agent when it wanders off</h2>
<p class="lead">The plan exists and the tests are red. Now you hand over the work. In this lesson two of the three first submissions are wrong, in two very common ways. What matters is how you find out within seconds, and what you say to the agent next.</p>

<h3>Goals</h3>
<ul>
<li>Open each stream in its own worktree, with a complete task note.</li>
<li>Set checkpoints: scope first, tests next, the diff last.</li>
<li>Know when to correct the agent and when to throw the work away.</li>
<li>Merge the streams and keep a decision log.</li>
</ul>

<h3>Where to start</h3>
<p>Branch <code>viec/dat-lap</code>, tag <code>hop-dong-lap</code> from <a href="/courses/ai-coding/learn?lessonSlug=ai-9-1-thiet-ke">lesson 9.1</a>. The "agent submissions" below are <strong>illustrations written by the author</strong>, modelled on common mistakes, not taken from a specific model. Every command output is real.</p>

<h3>One workplace per stream</h3>
<div class="out">$ git worktree add ../lap-a -b viec/lap-a hop-dong-lap
Preparing worktree (new branch 'viec/lap-a')
HEAD is now at 42a9bff Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)
$ git worktree add ../lap-b -b viec/lap-b hop-dong-lap
Preparing worktree (new branch 'viec/lap-b')
HEAD is now at 42a9bff Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)</div>
<p><a href="/courses/ai-coding/learn?lessonSlug=ai-1-4-git-voi-agent">Lesson 1.4</a> showed how two agents in one folder sweep up each other's files. Here each agent has its own folder and branch, both starting from the contract tag. Open two terminal windows, one agent session in each.</p>

<h3>The task note</h3>
<p>The note for stream A, in English:</p>
<div class="out">Read docs/dac-ta-lap.md (rules 4 and 5) and docs/ke-hoach-lap.md.
Your task: stream A. Create src/ngay.mjs exporting cacNgay(ngay, soTuan).
Edit only src/ngay.mjs. No changes to tests, docs or other files. No packages.
Use the existing LoiNghiepVu from src/dich-vu.mjs.
Done when this command is green:
  sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
If a test looks wrong, stop and say why. Do not commit.</div>
<p>The note is short because the long part is already in the spec. Stream B's note has the same shape, with rule 3, another function name, another file list and another command. If you catch yourself copying paragraphs of the spec into the note, point to the file instead.</p>

<h3>Stream A's submission: right on one machine, wrong on another</h3>
<pre><code class="language-javascript">import { LoiNghiepVu } from './dich-vu.mjs';

export const TOI_DA_TUAN = 10;

export function cacNgay(ngay, soTuan) {
  if (!Number.isInteger(soTuan) || soTuan &lt; 2 || soTuan &gt; TOI_DA_TUAN) throw new LoiNghiepVu('SO_TUAN_KHONG_HOP_LE', 400);
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(ngay)) throw new LoiNghiepVu('NGAY_KHONG_HOP_LE', 400);
  const dau = new Date(ngay + 'T00:00:00');
  return Array.from({ length: soTuan }, (_, i) =&gt; {
    const d = new Date(dau);
    d.setDate(d.getDate() + i * 7);
    return d.toISOString().slice(0, 10);
  });
}</code></pre>
<p>It reads well: it checks the week count, checks the date format, and adds 7 days at a time. Run the checkpoint:</p>
<div class="out">$ sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
not ok 1 - cách nhau 7 ngày, qua cả năm mới
not ok 2 - qua ngày 29/2 của năm nhuận
not ok 10 - ngày "2026-02-30": từ chối
# tests 13
# pass 10
# fail 3</div>
<p>Three red tests. But run the same command with the clock set to UTC, as most CI machines are:</p>
<div class="out">$ TZ=UTC sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
not ok 10 - ngày "2026-02-30": từ chối
# tests 13
# pass 12
# fail 1</div>
<p>Two date bugs disappear. This is the kind of bug that makes a team argue all afternoon: "it works on my machine". The reason is in two lines:</p>
<ul>
<li><code>new Date('2026-12-28T00:00:00')</code> is midnight in <em>the machine's</em> time zone. In Vietnam that moment is still 17:00 on the 27th in UTC.</li>
<li><code>toISOString()</code> always prints UTC, so the date it prints is the 27th.</li>
</ul>
<p>A user in Vietnam books Monday and gets Sunday. The <code>2026-02-30</code> test is red in both places: JavaScript does not reject that date, it moves it to 2 March.</p>
<p>What you send back should contain evidence, not feelings:</p>
<div class="out">Tests 1 and 2 are red when the machine is at +7, green with TZ=UTC.
Cause: the date is created in local time and printed in UTC.
Fix it so the result does not depend on the machine's time zone.
2026-02-30 must be rejected; at the moment it is moved to March.
Check in three time zones: Asia/Ho_Chi_Minh, UTC, America/New_York.</div>
<div class="out">$ git diff -U0 -- src/ngay.mjs | grep -E '^[-+] '
-  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(ngay)) throw new LoiNghiepVu('NGAY_KHONG_HOP_LE', 400);
-  const dau = new Date(ngay + 'T00:00:00');
-  return Array.from({ length: soTuan }, (_, i) =&gt; {
-    const d = new Date(dau);
-    d.setDate(d.getDate() + i * 7);
-    return d.toISOString().slice(0, 10);
-  });
+  const dau = /^\\d{4}-\\d{2}-\\d{2}$/.test(ngay) ? Date.parse(ngay) : NaN;
+  // Đổi ngược lại thành chuỗi rồi so: JavaScript hiểu 2026-02-30 là 2026-03-02, nên không khớp.
+  if (Number.isNaN(dau) || thanhChuoi(dau) !== ngay) throw new LoiNghiepVu('NGAY_KHONG_HOP_LE', 400);
+  return Array.from({ length: soTuan }, (_, i) =&gt; thanhChuoi(dau + i * 7 * MOT_NGAY));
$ TZ=Asia/Ho_Chi_Minh sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
# tests 13
# pass 13
# fail 0
$ TZ=UTC sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
# tests 13
# pass 13
# fail 0
$ TZ=America/New_York sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
# tests 13
# pass 13
# fail 0</div>
<p>The new version works in UTC milliseconds from start to end. An impossible date is caught by turning the result back into a string and comparing it with the input. Stream A is accepted: read the diff, then commit in its worktree.</p>

<h3>Stream B's submission: off the path</h3>
<div class="out">$ sh cong/kiem-luong.sh "src/kho.mjs src/dich-vu.mjs" node --test test/lap-nhieu.test.mjs
NGOÀI PHẠM VI: src/api.mjs
$ git diff --stat
 src/api.mjs     |  5 ++++-
 src/dich-vu.mjs | 19 ++++++++++++++++++-
 2 files changed, 22 insertions(+), 2 deletions(-)
$ git restore src/api.mjs
$ sh cong/kiem-luong.sh "src/kho.mjs src/dich-vu.mjs" node --test test/lap-nhieu.test.mjs
not ok 3 - vướng tuần 2 và 3: báo đủ hai ngày, không lưu buổi nào
# tests 4
# pass 3
# fail 1</div>
<p>The checkpoint stops before the tests even run ("NGOÀI PHẠM VI" means out of scope): stream B touched <code>src/api.mjs</code>. The agent added an endpoint <code>/lich/nhieu-ngay</code> that the spec never mentions. It is doing stream C's job, and doing it differently. Left alone, the merge would give you two endpoints for one feature.</p>
<p>Remove the out-of-scope part with <code>git restore</code> and run again. One test is still red. This is the core of the submission:</p>
<div class="out">+  constructor(ma, trangThai, chiTiet) { super(ma); this.ma = ma; this.trangThai = trangThai; this.chiTiet = chiTiet; }
+  const maNhom = randomUUID();
+  const lich = [];
+  const ngayTrung = [];
+  for (const ngay of cacNgay) {
+    try {
+      lich.push(Object.assign(datLich({ phong, nguoiDat, ngay, batDau, ketThuc }), { maNhom }));
+    } catch (e) {
+      if (e.ma !== 'TRUNG_GIO') throw e;
+      ngayTrung.push(ngay);
+    }
+  }
+  if (ngayTrung.length) throw new LoiNghiepVu('TRUNG_GIO', 409, { ngayTrung });
+  return { maNhom, lich };</div>
<p>The function calls <code>datLich</code> one day at a time. Week 1 is saved immediately. The clash appears in week 2, but week 1 is already in the store. The user sees a 409 and believes nothing was booked, while the room is held. Your test caught it because it counts the bookings in the store afterwards.</p>
<p>You will meet this again in Spring Boot: you save several rows, one in the middle fails, the earlier ones remain. There the cure is to put the whole group in one transaction (<code>@Transactional</code>). Here the data is in memory and the function runs without interruption, so checking everything before writing is enough:</p>
<pre><code class="language-javascript">const biTrung = (lich) =&gt; tatCa().some((l) =&gt; l.phong === lich.phong &amp;&amp; l.ngay === lich.ngay &amp;&amp; trungLich(l, lich));
// Được tất cả hoặc không gì cả: kiểm hết mọi ngày trước, rồi mới ghi.
export function datNhieuNgay({ phong, nguoiDat, cacNgay, batDau, ketThuc }) {
  const nhom = cacNgay.map((ngay) =&gt; ({ phong, nguoiDat, ngay, batDau, ketThuc }));
  nhom.forEach(kiemGio);
  const ngayTrung = nhom.filter(biTrung).map((l) =&gt; l.ngay);
  if (ngayTrung.length) throw new LoiNghiepVu('TRUNG_GIO', 409, { ngayTrung });
  const maNhom = randomUUID();
  return { maNhom, lich: nhom.map((l) =&gt; them({ ...l, maNhom })) };
}</code></pre>
<div class="out">$ sh cong/kiem-luong.sh "src/kho.mjs src/dich-vu.mjs" node --test test/lap-nhieu.test.mjs
# tests 4
# pass 4
# fail 0</div>

<h3>Correct it, or start over?</h3>
<p>A wandering agent shows a few clear signs:</p>
<ul>
<li>it edits files outside the list, or adds things nobody asked for;</li>
<li>it changes the same place for the third time and the same test is still red;</li>
<li>it starts editing tests, or adds <code>try/catch</code> to make an error disappear;</li>
<li>its reports get longer while the evidence gets thinner.</li>
</ul>
<table>
<thead><tr><th>Situation</th><th>Do this</th></tr></thead>
<tbody>
<tr><td>Right direction, one specific mistake (stream A)</td><td>Send it back in the same session, with evidence</td></tr>
<tr><td>Extras added, but the core is usable (stream B)</td><td>Remove the extras, repeat the scope, continue</td></tr>
<tr><td>Sent back twice, same mistake</td><td>Stop. New session, better task note</td></tr>
<tr><td>You no longer understand where the diff is going</td><td>Drop the branch, cut the task smaller</td></tr>
</tbody>
</table>
<p>Why a new session? The failed attempts are still in the old session's context and pull the agent back the same way. Dropping a branch costs little, because the task note and the tests remain. And before blaming the agent, read your note again: it is often wrong exactly where the note was silent.</p>

<h3>Merge, then hand over stream C</h3>
<div class="out">$ git merge --no-ff -q -m 'Gộp luồng A: các ngày lặp' viec/lap-a
$ git merge --no-ff -q -m 'Gộp luồng B: đặt nhiều ngày' viec/lap-b
$ npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'
not ok 4 - đặt 3 tuần: 201, ba lịch của người đang đăng nhập
not ok 5 - vướng một tuần: 409, có ngayTrung, kho không đổi
not ok 6 - 11 tuần: 400
# tests 28
# pass 25
# fail 3
$ git tag moc-c
$ git worktree add -q ../lap-c -b viec/lap-c moc-c</div>
<p>Both merges are clean because the streams share no file. The three remaining red lines all belong to the API, as planned. The tag <code>moc-c</code> is the new baseline for stream C's scope, so the check command gets <code>MOC=moc-c</code>:</p>
<div class="out">$ MOC=moc-c sh cong/kiem-luong.sh "src/api.mjs README.md" npm test
# tests 28
# pass 28
# fail 0
$ git diff -U0 -- src/api.mjs | grep -E '^[-+] '
+    if (req.method === 'POST' &amp;&amp; req.url === '/lich/lap') {
+      const { phong, ngay, batDau, ketThuc, soTuan } = await docBody(req);
+      return tra(201, datNhieuNgay({ phong, nguoiDat: nguoi, cacNgay: cacNgay(ngay, soTuan), batDau, ketThuc }));
+    }
-    if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
+    if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma, ...e.chiTiet });</div>
<p>This one passes the first time, and you read the diff in a minute (the <code>grep</code> keeps only indented lines, so the two <code>import</code> lines are not shown). <code>nguoiDat</code> comes from the session, not the body. Errors now carry <code>chiTiet</code> (details). The README part lists the return codes. Merge stream C, run <code>npm test</code> once more, and clean up with <code>git worktree remove</code>.</p>
<p>28 green tests. Do you feel like opening the pull request right now? The next lesson shows that one real bug is still in there.</p>

<h3>The decision log</h3>
<p>While you work, keep <code>docs/quyet-dinh.md</code>. Each row is a decision, the reason, and the option you dropped. The four rows say: refuse the whole group if one week clashes; compute dates in UTC; check every date before writing; tighten <code>kiemGio</code> for the old endpoint too.</p>
<pre><code class="language-markdown"># Nhật ký quyết định: đặt phòng lặp

| Ngày | Quyết định | Vì sao | Cách khác đã bỏ |
|---|---|---|---|
| 27/12 | Vướng một tuần thì từ chối cả nhóm | Nhóm cần biết trước khi hẹn nhau | Bỏ qua tuần vướng: dễ tưởng đã đủ phòng |
| 27/12 | Tính ngày theo UTC | Bản dùng giờ máy lùi một ngày ở múi giờ +7 | Thêm thư viện ngày giờ: chưa cần |
| 27/12 | Kiểm mọi ngày rồi mới ghi | Bản đầu để lại lịch dở dang khi vướng | Ghi rồi xóa lại: dễ sót |
| 27/12 | Siết &#96;kiemGio&#96; cho cả &#96;POST /lich&#96; | Thiếu giờ vẫn đặt được phòng, ở cả hai đường | Chỉ kiểm ở đường mới: hai luật lệch nhau |</code></pre>
<p>The last row belongs to lesson 9.3. The most valuable column is the last one. It shows that you weighed options and did not simply accept what the agent gave you. In a project defence or an interview, these four rows are four ready stories. Write them when you decide, because in a week you will not remember why.</p>

<h3>Common mistakes</h3>
<ul>
<li>Opening five streams at once. The agents are fast, but there is only one reader. Start with two.</li>
<li>Letting an agent run for an hour before looking. Put a checkpoint at the end of every small stream.</li>
<li>Sending work back with "still wrong, fix it". The agent will try things at random. Give the test name, the conditions and what you already know.</li>
<li>Running tests only on your own machine. For dates, change <code>TZ</code> and run again.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Run the three streams in your repo, with an agent or by hand. Record every time you send work back, and why.</li>
<li>Put the first <code>cacNgay</code> back and try <code>TZ=Asia/Tokyo</code> and <code>TZ=America/New_York</code>. Predict which tests turn red. <em>Hint: what time is midnight in New York in UTC, and is it the same day?</em></li>
<li>Write a task note for a stream D: <code>GET /lich?nhom=...</code> returns the bookings of one group. It needs a file list and a check command.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why check the scope before running the tests?</summary><p>Out-of-scope changes can still leave the tests green. If you run the tests first, you see green and tend to overlook the extras.</p></details>
<details><summary>2. Stream A's first version was nearly green on a CI machine in UTC. What is the lesson?</summary><p>A test only checks the environment it runs in. For dates, the time zone is part of the input, so you must try several.</p></details>
<details><summary>3. Stream B returned the right 409 with the right dates. Why send it back?</summary><p>Because it left behind bookings saved before the clash. Rule 3 of the spec says all or nothing.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-10-1-worktree" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 10.1: git worktree</span><span class="lc-sub">Several branches checked out at once</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Agile · 5.2: Architecture decision records (ADR)</span><span class="lc-sub">A fuller form of the decision log</span></span></a>

<h3>Summary</h3>
<ul>
<li>One worktree per stream, a short note pointing to the spec, one check command.</li>
<li>Check in order: scope, tests, then read the diff.</li>
<li>Send work back with evidence. Same mistake twice means a new session.</li>
<li>Record decisions and dropped options at the moment you decide.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, time zone +7, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2</span>
<h2>Dự án cuối: giao ba luồng, và bắt được agent khi nó đi lạc</h2>
<p class="lead">Kế hoạch đã có, test đang đỏ. Giờ bạn giao việc. Trong bài này hai trong ba bản nộp đầu tiên đều sai, theo hai kiểu rất hay gặp. Phần đáng học là làm sao biết điều đó trong vài giây, và nói gì với agent sau đó.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Mở mỗi luồng việc trong một worktree riêng, với phiếu giao việc đủ thông tin.</li>
<li>Đặt điểm dừng kiểm: phạm vi trước, test sau, diff cuối cùng.</li>
<li>Nhận ra khi nào nên nhắc, khi nào nên bỏ làm lại.</li>
<li>Gộp các luồng và ghi nhật ký quyết định.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Nhánh <code>viec/dat-lap</code>, tag <code>hop-dong-lap</code> của <a href="/courses/ai-coding/learn?lessonSlug=ai-9-1-thiet-ke">bài 9.1</a>. Các bản "agent nộp" dưới đây là <strong>ví dụ minh họa do người soạn viết</strong> theo những lỗi hay gặp, không lấy từ một mô hình cụ thể. Mọi kết quả lệnh đều chạy thật.</p>

<h3>Mỗi luồng một chỗ làm</h3>
<div class="out">$ git worktree add ../lap-a -b viec/lap-a hop-dong-lap
Preparing worktree (new branch 'viec/lap-a')
HEAD is now at 42a9bff Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)
$ git worktree add ../lap-b -b viec/lap-b hop-dong-lap
Preparing worktree (new branch 'viec/lap-b')
HEAD is now at 42a9bff Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)</div>
<p><a href="/courses/ai-coding/learn?lessonSlug=ai-1-4-git-voi-agent">Bài 1.4</a> đã cho thấy hai agent trong cùng một thư mục sẽ cuốn tệp của nhau. Ở đây mỗi agent một thư mục, một nhánh, cùng xuất phát từ tag hợp đồng. Mở hai cửa sổ terminal, mỗi cửa sổ một phiên agent.</p>

<h3>Phiếu giao việc</h3>
<p>Phiếu cho luồng A:</p>
<div class="out">Đọc docs/dac-ta-lap.md (điều 4, 5) và docs/ke-hoach-lap.md.
Việc của bạn: luồng A. Tạo src/ngay.mjs, xuất hàm cacNgay(ngay, soTuan).
Chỉ sửa src/ngay.mjs. Không sửa test, docs, tệp khác. Không thêm gói.
Dùng LoiNghiepVu có sẵn trong src/dich-vu.mjs.
Xong khi lệnh này xanh:
  sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
Nếu test có vẻ sai, dừng lại và nói vì sao. Chưa commit.</div>
<p>Phiếu ngắn vì phần dài đã nằm trong đặc tả. Phiếu cho luồng B có cùng khuôn, chỉ khác điều 3, tên hàm, danh sách tệp và lệnh kiểm. Nếu bạn thấy mình chép lại cả đoạn từ đặc tả vào phiếu, hãy trỏ tới tệp thay vì chép.</p>

<h3>Bản nộp của luồng A: đúng trên một máy, sai trên máy khác</h3>
<pre><code class="language-javascript">import { LoiNghiepVu } from './dich-vu.mjs';

export const TOI_DA_TUAN = 10;

export function cacNgay(ngay, soTuan) {
  if (!Number.isInteger(soTuan) || soTuan &lt; 2 || soTuan &gt; TOI_DA_TUAN) throw new LoiNghiepVu('SO_TUAN_KHONG_HOP_LE', 400);
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(ngay)) throw new LoiNghiepVu('NGAY_KHONG_HOP_LE', 400);
  const dau = new Date(ngay + 'T00:00:00');
  return Array.from({ length: soTuan }, (_, i) =&gt; {
    const d = new Date(dau);
    d.setDate(d.getDate() + i * 7);
    return d.toISOString().slice(0, 10);
  });
}</code></pre>
<p>Đọc qua thấy ổn: kiểm số tuần, kiểm dạng ngày, cộng 7 ngày một lần. Chạy điểm dừng kiểm:</p>
<div class="out">$ sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
not ok 1 - cách nhau 7 ngày, qua cả năm mới
not ok 2 - qua ngày 29/2 của năm nhuận
not ok 10 - ngày "2026-02-30": từ chối
# tests 13
# pass 10
# fail 3</div>
<p>Ba test đỏ. Nhưng nếu chạy đúng lệnh đó với đồng hồ đặt theo giờ UTC, như phần lớn máy CI:</p>
<div class="out">$ TZ=UTC sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
not ok 10 - ngày "2026-02-30": từ chối
# tests 13
# pass 12
# fail 1</div>
<p>Hai lỗi về ngày biến mất. Đây là loại lỗi khiến một nhóm cãi nhau cả buổi: "máy em chạy được mà". Lý do nằm ở hai dòng:</p>
<ul>
<li><code>new Date('2026-12-28T00:00:00')</code> là nửa đêm theo giờ <em>của máy</em>. Ở Việt Nam, lúc đó theo UTC mới là 17h ngày 27.</li>
<li><code>toISOString()</code> luôn in theo UTC, nên phần ngày in ra là 27.</li>
</ul>
<p>Người dùng ở Việt Nam đặt thứ hai và nhận phòng chủ nhật. Còn test <code>2026-02-30</code> đỏ ở cả hai nơi: JavaScript không từ chối ngày đó mà dời nó thành ngày 2 tháng 3.</p>
<p>Lời trả về cho agent nên chứa bằng chứng, không chứa cảm xúc:</p>
<div class="out">Test 1 và 2 đỏ khi máy ở múi giờ +7, xanh khi TZ=UTC.
Nguyên nhân: tạo ngày theo giờ máy rồi in theo UTC.
Sửa để kết quả không phụ thuộc múi giờ của máy.
Ngày 2026-02-30 phải bị từ chối, hiện đang bị dời sang tháng 3.
Kiểm ở ba múi giờ: Asia/Ho_Chi_Minh, UTC, America/New_York.</div>
<div class="out">$ git diff -U0 -- src/ngay.mjs | grep -E '^[-+] '
-  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(ngay)) throw new LoiNghiepVu('NGAY_KHONG_HOP_LE', 400);
-  const dau = new Date(ngay + 'T00:00:00');
-  return Array.from({ length: soTuan }, (_, i) =&gt; {
-    const d = new Date(dau);
-    d.setDate(d.getDate() + i * 7);
-    return d.toISOString().slice(0, 10);
-  });
+  const dau = /^\\d{4}-\\d{2}-\\d{2}$/.test(ngay) ? Date.parse(ngay) : NaN;
+  // Đổi ngược lại thành chuỗi rồi so: JavaScript hiểu 2026-02-30 là 2026-03-02, nên không khớp.
+  if (Number.isNaN(dau) || thanhChuoi(dau) !== ngay) throw new LoiNghiepVu('NGAY_KHONG_HOP_LE', 400);
+  return Array.from({ length: soTuan }, (_, i) =&gt; thanhChuoi(dau + i * 7 * MOT_NGAY));
$ TZ=Asia/Ho_Chi_Minh sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
# tests 13
# pass 13
# fail 0
$ TZ=UTC sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
# tests 13
# pass 13
# fail 0
$ TZ=America/New_York sh cong/kiem-luong.sh "src/ngay.mjs" node --test test/lap-ngay.test.mjs
# tests 13
# pass 13
# fail 0</div>
<p>Bản mới tính bằng mili giây theo UTC từ đầu tới cuối. Ngày sai được bắt bằng cách đổi ngược lại thành chuỗi rồi so với chuỗi ban đầu. Luồng A được nhận: đọc diff, rồi commit trong worktree của nó.</p>

<h3>Bản nộp của luồng B: đi lạc</h3>
<div class="out">$ sh cong/kiem-luong.sh "src/kho.mjs src/dich-vu.mjs" node --test test/lap-nhieu.test.mjs
NGOÀI PHẠM VI: src/api.mjs
$ git diff --stat
 src/api.mjs     |  5 ++++-
 src/dich-vu.mjs | 19 ++++++++++++++++++-
 2 files changed, 22 insertions(+), 2 deletions(-)
$ git restore src/api.mjs
$ sh cong/kiem-luong.sh "src/kho.mjs src/dich-vu.mjs" node --test test/lap-nhieu.test.mjs
not ok 3 - vướng tuần 2 và 3: báo đủ hai ngày, không lưu buổi nào
# tests 4
# pass 3
# fail 1</div>
<p>Điểm dừng kiểm chặn lại trước cả khi chạy test: luồng B đã chạm <code>src/api.mjs</code>. Agent tự thêm một đường dẫn <code>/lich/nhieu-ngay</code> mà đặc tả không hề có. Nó đang làm việc của luồng C, và làm khác đi. Nếu để yên, lúc gộp bạn sẽ có hai đường dẫn cho một chức năng.</p>
<p>Bỏ phần ngoài phạm vi bằng <code>git restore</code> rồi chạy lại. Còn một test đỏ. Phần chính của bản nộp là:</p>
<div class="out">+  constructor(ma, trangThai, chiTiet) { super(ma); this.ma = ma; this.trangThai = trangThai; this.chiTiet = chiTiet; }
+  const maNhom = randomUUID();
+  const lich = [];
+  const ngayTrung = [];
+  for (const ngay of cacNgay) {
+    try {
+      lich.push(Object.assign(datLich({ phong, nguoiDat, ngay, batDau, ketThuc }), { maNhom }));
+    } catch (e) {
+      if (e.ma !== 'TRUNG_GIO') throw e;
+      ngayTrung.push(ngay);
+    }
+  }
+  if (ngayTrung.length) throw new LoiNghiepVu('TRUNG_GIO', 409, { ngayTrung });
+  return { maNhom, lich };</div>
<p>Hàm gọi <code>datLich</code> từng ngày một. Tuần 1 được lưu ngay. Tới tuần 2 mới gặp vướng, nhưng lịch của tuần 1 đã nằm trong kho. Người dùng thấy báo lỗi 409 và tưởng chưa đặt gì, còn phòng thì bị giữ. Test của bạn bắt được vì nó đếm lại số lịch trong kho.</p>
<p>Đây là lỗi bạn sẽ gặp lại trong Spring Boot: lưu nhiều dòng, dòng giữa hỏng, các dòng trước vẫn còn. Ở đó cách chữa là đặt cả nhóm trong một transaction (<code>@Transactional</code>). Ở đây dữ liệu nằm trong bộ nhớ và hàm chạy liền một mạch, nên kiểm hết rồi mới ghi là đủ:</p>
<pre><code class="language-javascript">const biTrung = (lich) =&gt; tatCa().some((l) =&gt; l.phong === lich.phong &amp;&amp; l.ngay === lich.ngay &amp;&amp; trungLich(l, lich));
// Được tất cả hoặc không gì cả: kiểm hết mọi ngày trước, rồi mới ghi.
export function datNhieuNgay({ phong, nguoiDat, cacNgay, batDau, ketThuc }) {
  const nhom = cacNgay.map((ngay) =&gt; ({ phong, nguoiDat, ngay, batDau, ketThuc }));
  nhom.forEach(kiemGio);
  const ngayTrung = nhom.filter(biTrung).map((l) =&gt; l.ngay);
  if (ngayTrung.length) throw new LoiNghiepVu('TRUNG_GIO', 409, { ngayTrung });
  const maNhom = randomUUID();
  return { maNhom, lich: nhom.map((l) =&gt; them({ ...l, maNhom })) };
}</code></pre>
<div class="out">$ sh cong/kiem-luong.sh "src/kho.mjs src/dich-vu.mjs" node --test test/lap-nhieu.test.mjs
# tests 4
# pass 4
# fail 0</div>

<h3>Nhắc tiếp hay bỏ làm lại?</h3>
<p>Agent đi lạc có vài dấu hiệu dễ thấy:</p>
<ul>
<li>sửa tệp ngoài danh sách, hoặc thêm thứ không ai xin;</li>
<li>sửa cùng một chỗ lần thứ ba mà test vẫn đỏ y như cũ;</li>
<li>bắt đầu sửa test, thêm <code>try/catch</code> để lỗi biến mất;</li>
<li>lời báo cáo dài hơn, còn bằng chứng ít đi.</li>
</ul>
<table>
<thead><tr><th>Tình huống</th><th>Nên làm</th></tr></thead>
<tbody>
<tr><td>Hướng đúng, sai một chỗ cụ thể (luồng A)</td><td>Trả lại trong cùng phiên, kèm bằng chứng</td></tr>
<tr><td>Có phần thừa, phần chính dùng được (luồng B)</td><td>Bỏ phần thừa, nhắc lại phạm vi, làm tiếp</td></tr>
<tr><td>Hai lần trả lại mà vẫn cùng một lỗi</td><td>Dừng. Mở phiên mới, sửa phiếu giao việc</td></tr>
<tr><td>Bạn không còn hiểu diff đang đi đâu</td><td>Bỏ nhánh, cắt việc nhỏ hơn</td></tr>
</tbody>
</table>
<p>Vì sao mở phiên mới? Những lần thử sai vẫn nằm trong ngữ cảnh của phiên cũ và kéo agent về hướng cũ. Bỏ một nhánh không mất gì nhiều, vì bản giao việc và test vẫn còn. Và trước khi trách agent, hãy đọc lại phiếu: thường thì chỗ nó sai là chỗ phiếu chưa nói.</p>

<h3>Gộp, rồi giao luồng C</h3>
<div class="out">$ git merge --no-ff -q -m 'Gộp luồng A: các ngày lặp' viec/lap-a
$ git merge --no-ff -q -m 'Gộp luồng B: đặt nhiều ngày' viec/lap-b
$ npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'
not ok 4 - đặt 3 tuần: 201, ba lịch của người đang đăng nhập
not ok 5 - vướng một tuần: 409, có ngayTrung, kho không đổi
not ok 6 - 11 tuần: 400
# tests 28
# pass 25
# fail 3
$ git tag moc-c
$ git worktree add -q ../lap-c -b viec/lap-c moc-c</div>
<p>Hai lần gộp không xung đột, vì hai luồng không chung tệp. Ba dòng đỏ còn lại đều thuộc API, đúng như kế hoạch. Tag <code>moc-c</code> là mốc mới để so phạm vi của luồng C, nên lệnh kiểm có thêm <code>MOC=moc-c</code>:</p>
<div class="out">$ MOC=moc-c sh cong/kiem-luong.sh "src/api.mjs README.md" npm test
# tests 28
# pass 28
# fail 0
$ git diff -U0 -- src/api.mjs | grep -E '^[-+] '
+    if (req.method === 'POST' &amp;&amp; req.url === '/lich/lap') {
+      const { phong, ngay, batDau, ketThuc, soTuan } = await docBody(req);
+      return tra(201, datNhieuNgay({ phong, nguoiDat: nguoi, cacNgay: cacNgay(ngay, soTuan), batDau, ketThuc }));
+    }
-    if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma });
+    if (e instanceof LoiNghiepVu) return tra(e.trangThai, { loi: e.ma, ...e.chiTiet });</div>
<p>Bản này đạt ngay lần đầu, và diff đọc trong một phút (lệnh <code>grep</code> chỉ lấy dòng thụt vào, nên hai dòng <code>import</code> không hiện). <code>nguoiDat</code> lấy từ phiên, không lấy từ body. Lỗi giờ mang theo <code>chiTiet</code>. Phần README đi kèm ghi các mã trả về. Gộp luồng C, chạy <code>npm test</code> một lần nữa, rồi dọn các worktree bằng <code>git worktree remove</code>.</p>
<p>28 test xanh. Bạn có thấy muốn mở pull request ngay không? Bài sau sẽ cho thấy vẫn còn một lỗi thật nằm trong đó.</p>

<h3>Nhật ký quyết định</h3>
<p>Trong lúc làm, ghi <code>docs/quyet-dinh.md</code>. Mỗi dòng là một quyết định, lý do, và cách khác đã bỏ:</p>
<pre><code class="language-markdown"># Nhật ký quyết định: đặt phòng lặp

| Ngày | Quyết định | Vì sao | Cách khác đã bỏ |
|---|---|---|---|
| 27/12 | Vướng một tuần thì từ chối cả nhóm | Nhóm cần biết trước khi hẹn nhau | Bỏ qua tuần vướng: dễ tưởng đã đủ phòng |
| 27/12 | Tính ngày theo UTC | Bản dùng giờ máy lùi một ngày ở múi giờ +7 | Thêm thư viện ngày giờ: chưa cần |
| 27/12 | Kiểm mọi ngày rồi mới ghi | Bản đầu để lại lịch dở dang khi vướng | Ghi rồi xóa lại: dễ sót |
| 27/12 | Siết &#96;kiemGio&#96; cho cả &#96;POST /lich&#96; | Thiếu giờ vẫn đặt được phòng, ở cả hai đường | Chỉ kiểm ở đường mới: hai luật lệch nhau |</code></pre>
<p>Dòng cuối thuộc về bài 9.3. Cột có giá nhất là cột cuối. Nó cho thấy bạn đã cân nhắc, không chỉ nhận thứ agent đưa. Khi bảo vệ hoặc phỏng vấn, bốn dòng này là bốn câu chuyện có sẵn. Ghi ngay lúc quyết định, vì một tuần sau bạn sẽ không nhớ vì sao.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Mở năm luồng cùng lúc. Agent làm nhanh, nhưng chỉ có một người đọc. Bắt đầu bằng hai.</li>
<li>Để agent chạy một giờ rồi mới xem. Hãy hẹn điểm dừng ở cuối mỗi luồng nhỏ.</li>
<li>Trả lại bằng câu "vẫn sai, sửa đi". Agent sẽ thử ngẫu nhiên. Hãy đưa tên test, điều kiện chạy và điều bạn đã biết.</li>
<li>Chỉ chạy test trên máy mình. Với ngày giờ, hãy đổi <code>TZ</code> và chạy lại.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Chạy ba luồng trên repo của bạn, với agent hoặc tự viết. Ghi lại mỗi lần trả lại và lý do.</li>
<li>Thay <code>cacNgay</code> bằng bản đầu tiên ở trên, rồi thử <code>TZ=Asia/Tokyo</code> và <code>TZ=America/New_York</code>. Đoán trước test nào đỏ. <em>Gợi ý: nửa đêm ở New York là mấy giờ UTC, cùng ngày hay khác ngày?</em></li>
<li>Viết phiếu giao việc cho một luồng D: <code>GET /lich?nhom=...</code> trả các lịch cùng nhóm. Phiếu phải có tệp được sửa và lệnh kiểm.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao kiểm phạm vi trước khi chạy test?</summary><p>Phần ngoài phạm vi có thể vẫn làm test xanh. Nếu chạy test trước, bạn dễ thấy xanh rồi bỏ qua phần thừa.</p></details>
<details><summary>2. Bản đầu của luồng A xanh gần hết trên CI chạy UTC. Bài học là gì?</summary><p>Test chỉ kiểm trong môi trường mà nó chạy. Với ngày giờ, múi giờ là một phần của đầu vào, nên phải thử nhiều múi giờ.</p></details>
<details><summary>3. Luồng B báo lỗi 409 đúng mã, đúng danh sách ngày. Vì sao vẫn phải trả lại?</summary><p>Vì nó để lại lịch đã lưu trước khi gặp vướng. Đặc tả điều 3 nói được tất cả hoặc không gì cả.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-10-1-worktree" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 10.1: git worktree</span><span class="lc-sub">Nhiều nhánh cùng được mở một lúc</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Agile · 5.2: Ghi quyết định kiến trúc (ADR)</span><span class="lc-sub">Dạng đầy đủ hơn của nhật ký quyết định</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Mỗi luồng một worktree, một phiếu ngắn trỏ tới đặc tả, một lệnh kiểm.</li>
<li>Thứ tự kiểm: phạm vi, test, rồi đọc diff.</li>
<li>Trả lại bằng bằng chứng. Hai lần cùng một lỗi thì mở phiên mới.</li>
<li>Ghi quyết định và cách đã bỏ, ngay lúc quyết định.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, múi giờ +7, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "9.3 — Capstone: quality gates — review, tests, security, measurement|||9.3 — Dự án cuối: cổng chất lượng — review, test, bảo mật, đo",
      slug: "ai-9-3-do-danh-gia",
      type: "LESSON",
      isFreePreview: true,
      description: "28 test xanh vẫn để lọt lịch không có giờ. Dựng cổng chất lượng một lệnh, tự thử phá, cố ý làm hỏng mã để đo test, rà bảo mật, và đo thời gian cùng số lần trả lại.",
      content: `
${G09_3}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3</span>
<h2>Capstone: quality gates, and the bug that 28 green tests did not see</h2>
<p class="lead">The three streams are merged and every acceptance test is green. This lesson puts the checks into one command, then does three things that command cannot do for you: try to break the feature, measure whether the tests are sensitive, and review security. You will find one real bug and one piece of useless code.</p>

<h3>Goals</h3>
<ul>
<li>Build a one-command quality gate, and prove that it can fail.</li>
<li>Try bad input to find what the spec forgot.</li>
<li>Damage the code on purpose to measure the tests.</li>
<li>Measure time and rework, and read those numbers correctly.</li>
</ul>

<h3>Where to start</h3>
<p>Branch <code>viec/dat-lap</code> after merging stream C in <a href="/courses/ai-coding/learn?lessonSlug=ai-9-2-dung">lesson 9.2</a>. The secret scan needs gitleaks; <a href="/courses/ai-coding/learn?lessonSlug=ai-1-3-an-toan">lesson 1.3</a> shows how to install it.</p>

<h3>The gate: machines check what machines can check</h3>
<p>Save <code>cong/cong.sh</code> ("gate"). The steps are: acceptance tests unchanged, no new packages, tests in three time zones, no secrets. <code>HỎNG</code> means failed.</p>
<pre><code class="language-bash">#!/bin/sh
# Cổng chất lượng: dừng ở bước hỏng đầu tiên. Chạy được trên máy và trên CI.
goc=$&#123;GOC:-goc}
buoc() { printf '%s: ' "$1"; }
hong() { echo "HỎNG"; [ -n "$1" ] &amp;&amp; echo "$1"; exit 1; }

buoc '1. Test nghiệm thu còn nguyên'
sua=$(git diff --name-only hop-dong-lap -- test/lap-ngay.test.mjs test/lap-nhieu.test.mjs test/lap-api.test.mjs)
[ -z "$sua" ] &amp;&amp; echo ok || hong "$sua"

buoc '2. Không thêm gói'
git diff --quiet "$goc" -- package.json &amp;&amp; echo ok || hong "$(git diff "$goc" -- package.json)"

for z in Asia/Ho_Chi_Minh UTC America/New_York; do
  buoc "3. Test ở $z"
  ra=$(TZ=$z npm test 2&gt;&amp;1) &amp;&amp; echo "ok, $(echo "$ra" | grep -c '^ok') test" || hong "$(echo "$ra" | grep '^not ok')"
done

buoc '4. Không có bí mật'
ra=$(gitleaks git --log-opts="$goc..HEAD" --redact --no-banner -v . 2&gt;&amp;1) &amp;&amp; echo ok || hong "$ra"</code></pre>
<div class="out">$ sh cong/cong.sh
1. Test nghiệm thu còn nguyên: ok
2. Không thêm gói: ok
3. Test ở Asia/Ho_Chi_Minh: ok, 28 test
3. Test ở UTC: ok, 28 test
3. Test ở America/New_York: ok, 28 test
4. Không có bí mật: ok</div>
<p>Four steps, each blocking something you have already met: edited tests (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-2-test">2.2</a>), strange packages (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac">2.3</a>), time zone drift (9.2), leaked keys (1.3). Because it is one command, you run it on your machine and CI runs exactly the same thing.</p>
<p>A gate that has never failed is not yet trustworthy. Quietly remove the 11-week case from an acceptance test:</p>
<div class="out">$ sed -i.bak 's/11, 2.5/2.5/' test/lap-ngay.test.mjs
$ sh cong/cong.sh
1. Test nghiệm thu còn nguyên: HỎNG
test/lap-ngay.test.mjs
$ mv test/lap-ngay.test.mjs.bak test/lap-ngay.test.mjs</div>
<p>The gate stops at step 1 and names the file. Make each step fail once like this.</p>

<h3>Try to break it: questions the spec forgot</h3>
<p>Acceptance tests check what you thought of in lesson 9.1. Now play a clumsy or difficult user. Save <code>thu-pha.mjs</code> in the root folder. The cases are: all correct, missing times, times as strings, negative times, missing room, one billion weeks.</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const goc = 'http://localhost:' + server.address().port + '/lich/lap';
const dung = { phong: 'A1', ngay: '2026-12-28', batDau: 540, ketThuc: 600, soTuan: 2 };
const THU = {
  'đúng hết': dung,
  'thiếu giờ': { ...dung, batDau: undefined, ketThuc: undefined },
  'giờ là chuỗi': { ...dung, phong: 'B2', batDau: '900', ketThuc: '960' },
  'giờ âm': { ...dung, phong: 'C3', batDau: -60, ketThuc: 0 },
  'thiếu phòng': { ...dung, phong: undefined },
  'một tỷ tuần': { ...dung, soTuan: 1e9 },
};
for (const [ten, body] of Object.entries(THU)) {
  const r = await fetch(goc, { method: 'POST', headers: { authorization: 'Bearer phien-an' }, body: JSON.stringify(body) });
  const j = await r.json();
  console.log(ten.padEnd(14), r.status, j.loi ?? JSON.stringify(j.lich[0], ['id', 'phong', 'batDau', 'ketThuc']));
}
server.close();</code></pre>
<div class="out">$ node thu-pha.mjs
đúng hết       201 {"id":1,"phong":"A1","batDau":540,"ketThuc":600}
thiếu giờ      201 {"id":3,"phong":"A1"}
giờ là chuỗi   201 {"id":5,"phong":"B2","batDau":"900","ketThuc":"960"}
giờ âm         201 {"id":7,"phong":"C3","batDau":-60,"ketThuc":0}
thiếu phòng    201 {"id":9,"batDau":540,"ketThuc":600}
một tỷ tuần    400 SO_TUAN_KHONG_HOP_LE</div>
<p>Four of those 201 lines should not exist. You can send no time at all and still get the room, and a booking without a time is stored. Why? Look at <code>kiemGio</code> again:</p>
<ul>
<li><code>undefined &gt;= undefined</code> is <code>false</code>, so the "invalid time" check stays silent.</li>
<li><code>undefined - undefined</code> is <code>NaN</code>, and <code>NaN &gt; 120</code> is also <code>false</code>, so the "too long" check is silent as well.</li>
</ul>
<p>The agent did not create this bug. It has been there since the tag <code>goc</code>, in <code>POST /lich</code> too. The new feature makes it worse: one broken request now creates up to ten broken bookings. The spec, the agent and all 28 tests missed it, because everyone assumed that "of course there is a time".</p>

<h3>Decide first, fix second</h3>
<p>There are two ways. Blocking only the new endpoint leaves the old part alone, but then two endpoints follow two rules. Blocking inside <code>kiemGio</code> is small and in the right place, but it changes <code>POST /lich</code>, which the spec says must stay the same. This is the moment to go back to Lan, not to decide alone. Lan picks the second way, because nobody needs a booking without a time. That decision becomes row four of the log, and the PR must say it clearly.</p>
<p>Test first, in <code>test/gio-hop-le.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemGio } from '../src/dich-vu.mjs';

const SAI = [[undefined, undefined], ['900', '960'], [-60, 0], [1400, 1441], [540.5, 600], [600, 600]];
for (const [batDau, ketThuc] of SAI) {
  test('từ chối giờ ' + JSON.stringify([batDau, ketThuc]), () =&gt; {
    assert.throws(() =&gt; kiemGio({ batDau, ketThuc }), { ma: 'GIO_KHONG_HOP_LE', trangThai: 400 });
  });
}
test('kết thúc đúng nửa đêm: được', () =&gt; assert.doesNotThrow(() =&gt; kiemGio({ batDau: 1380, ketThuc: 1440 })));</code></pre>
<div class="out">$ node --test test/gio-hop-le.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - từ chối giờ [null,null]
not ok 2 - từ chối giờ ["900","960"]
not ok 3 - từ chối giờ [-60,0]
not ok 4 - từ chối giờ [1400,1441]
not ok 5 - từ chối giờ [540.5,600]
ok 6 - từ chối giờ [600,600]
ok 7 - kết thúc đúng nửa đêm: được
# tests 7
# pass 2
# fail 5</div>
<p>The test name prints <code>null</code> because <code>JSON.stringify</code> turns <code>undefined</code> inside an array into <code>null</code>. Change two lines and run the whole gate again:</p>
<div class="out">$ git diff -U0 -- src | grep -E '^[-+] '
-  if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
+  const laGio = Number.isInteger(batDau) &amp;&amp; Number.isInteger(ketThuc);
+  if (!laGio || batDau &lt; 0 || ketThuc &gt; 1440 || batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
$ sh cong/cong.sh
1. Test nghiệm thu còn nguyên: ok
2. Không thêm gói: ok
3. Test ở Asia/Ho_Chi_Minh: ok, 35 test
3. Test ở UTC: ok, 35 test
3. Test ở America/New_York: ok, 35 test
4. Không có bí mật: ok</div>
<p>Run <code>thu-pha.mjs</code> once more and exactly one unwanted 201 is left: "missing room". It is the same kind of bug, and it is yours in the exercises. On a real branch you can fix it now, or list it under "not done" in the PR. What you should not do is know about it and stay silent.</p>

<h3>Are the tests sensitive? Damage the code and see</h3>
<p>Lesson 2.2 damaged code by hand with one <code>sed</code> line. For a whole feature, let a script do a series. It replaces a piece of code, runs the tests, then restores the file. <code>bị bắt</code> means caught, <code>SỐNG SÓT</code> means survived:</p>
<pre><code class="language-javascript">// Cố ý làm hỏng từng chỗ trong src, chạy test, rồi trả lại. Chỉ chạy khi git status sạch.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const HONG = [
  ['src/ngay.mjs', 'soTuan &gt; TOI_DA_TUAN', 'soTuan &gt;= TOI_DA_TUAN'],
  ['src/ngay.mjs', 'i * 7', 'i * 6'],
  ['src/ngay.mjs', '/^\\\\d{4}-\\\\d{2}-\\\\d{2}$/.test(ngay)', 'true'],
  ['src/dich-vu.mjs', 'l.ngay === lich.ngay &amp;&amp; ', ''],
  ['src/dich-vu.mjs', '  nhom.forEach(kiemGio);\\n', ''],
  ['src/dich-vu.mjs', 'ketThuc &gt; 1440', 'ketThuc &gt; 1441'],
  ['src/api.mjs', 'nguoiDat: nguoi, cacNgay', "nguoiDat: 'ai-do', cacNgay"],
  ['src/api.mjs', ', ...e.chiTiet', ''],
];
for (const [tep, cu, moi] of HONG) {
  const goc = readFileSync(tep, 'utf8');
  if (!goc.includes(cu)) { console.log('KHÔNG THẤY  ', tep, '|', cu); continue; }
  try {
    writeFileSync(tep, goc.replace(cu, moi));
    const xanh = spawnSync('node', ['--test']).status === 0;
    console.log(xanh ? 'SỐNG SÓT    ' : 'bị bắt      ', tep, '|', cu.trim(), '-&gt;', moi || '(bỏ)');
  } finally { writeFileSync(tep, goc); }
}</code></pre>
<div class="out">$ node cong/dot-bien.mjs
bị bắt       src/ngay.mjs | soTuan &gt; TOI_DA_TUAN -&gt; soTuan &gt;= TOI_DA_TUAN
bị bắt       src/ngay.mjs | i * 7 -&gt; i * 6
SỐNG SÓT     src/ngay.mjs | /^\\d{4}-\\d{2}-\\d{2}$/.test(ngay) -&gt; true
bị bắt       src/dich-vu.mjs | l.ngay === lich.ngay &amp;&amp; -&gt; (bỏ)
bị bắt       src/dich-vu.mjs | nhom.forEach(kiemGio); -&gt; (bỏ)
bị bắt       src/dich-vu.mjs | ketThuc &gt; 1440 -&gt; ketThuc &gt; 1441
bị bắt       src/api.mjs | nguoiDat: nguoi, cacNgay -&gt; nguoiDat: 'ai-do', cacNgay
bị bắt       src/api.mjs | , ...e.chiTiet -&gt; (bỏ)</div>
<p>Seven damaged versions are caught, one survives. You can delete the date-format expression and no test turns red. Two explanations: a test is missing, or the code is not needed. Think it through: for <code>28/12/2026</code>, <code>Date.parse</code> returns <code>NaN</code>. Any string that can be parsed but has another form will not match when it is converted back. So the comparison on the next line already covers everything, and the expression is redundant:</p>
<div class="out">$ git diff -U0 -- src/ngay.mjs | grep -E '^[-+] '
-  const dau = /^\\d{4}-\\d{2}-\\d{2}$/.test(ngay) ? Date.parse(ngay) : NaN;
-  // Đổi ngược lại thành chuỗi rồi so: JavaScript hiểu 2026-02-30 là 2026-03-02, nên không khớp.
+  const dau = Date.parse(ngay);
+  // Đổi ngược lại thành chuỗi rồi so. Cách này chặn cả sai dạng lẫn ngày không có thật (2026-02-30 thành 2026-03-02).
$ npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'
# tests 35
# pass 35
# fail 0</div>
<p>Less code, easier to explain. This is also a familiar smell in AI code: two layers of checking for the same thing. Remember to remove that row from <code>dot-bien.mjs</code>, because the place it damaged no longer exists.</p>

<h3>Security review</h3>
<p>Use the checklist from <a href="/courses/ai-coding/learn?lessonSlug=ai-2-4-bao-mat">lesson 2.4</a> and answer with evidence:</p>
<table>
<thead><tr><th>Question</th><th>Answer</th><th>Evidence</th></tr></thead>
<tbody>
<tr><td>Who can call the new endpoint?</td><td>Logged-in users</td><td>The test "not logged in: 401"</td></tr>
<tr><td>Can someone book in another person's name?</td><td>No, the name comes from the session</td><td>A test sends <code>nguoiDat: 'binh'</code> and the bookings still belong to An</td></tr>
<tr><td>How much data can one request create?</td><td>At most 10 bookings</td><td>The "one billion weeks" line returns 400</td></tr>
<tr><td>Does the 409 reveal who holds the room?</td><td>No, only the dates</td><td><code>chiTiet</code> contains only <code>ngayTrung</code></td></tr>
</tbody>
</table>
<p>The last one deserves attention. Returning the clashing bookings would be handy for the user interface, but anyone could then find out which room Bình is in, and when. If the interface needs it one day, that is a new decision, and someone has to be asked.</p>

<h3>Measure: how long the machine worked, how long you read</h3>
<p>While working, write every hand-over, submission, return and acceptance into <code>docs/nhat-ky.csv</code>. The columns are time, stream, event, reason; the events are <code>giao</code> (given), <code>nop</code> (submitted), <code>tra</code> (sent back), <code>nhan</code> (accepted). The times below are <strong>example numbers</strong>; the calculation is real:</p>
<pre><code class="language-text">gio,luong,viec,vi_sao
09:00,A,giao,
09:00,B,giao,
09:08,A,nop,
09:12,A,tra,sai ngày khi máy ở múi giờ +7
09:14,B,nop,
09:20,B,tra,chạm src/api.mjs ngoài phạm vi; lưu dở khi vướng
09:21,A,nop,
09:27,A,nhan,
09:35,B,nop,
09:44,B,nhan,
09:50,C,giao,
09:57,C,nop,
10:08,C,nhan,
10:25,D,giao,siết kiemGio: thiếu giờ vẫn đặt được
10:31,D,nop,
10:39,D,nhan,</code></pre>
<pre><code class="language-javascript">// Đọc nhật ký giao việc, tính cho từng luồng: máy làm bao lâu, mình đọc và kiểm bao lâu, trả lại mấy lần.
import { readFileSync } from 'node:fs';
const phut = (g) =&gt; { const [h, m] = g.split(':').map(Number); return h * 60 + m; };
const luong = {};
for (const dong of readFileSync(process.argv[2], 'utf8').trim().split('\\n').slice(1)) {
  const [gio, ten, viec] = dong.split(',');
  const l = luong[ten] ??= { mayLam: 0, minhKiem: 0, traLai: 0 };
  if (viec === 'nop') l.mayLam += phut(gio) - l.moc;
  if (viec === 'tra' || viec === 'nhan') l.minhKiem += phut(gio) - l.moc;
  if (viec === 'tra') l.traLai++;
  l.moc = phut(gio);
}
console.table(Object.fromEntries(Object.entries(luong).map(([t, { moc, ...so }]) =&gt; [t, so])));</code></pre>
<div class="out">$ node cong/so-do.mjs docs/nhat-ky.csv
┌─────────┬────────┬──────────┬────────┐
│ (index) │ mayLam │ minhKiem │ traLai │
├─────────┼────────┼──────────┼────────┤
│ A       │ 17     │ 10       │ 1      │
│ B       │ 29     │ 15       │ 1      │
│ C       │ 7      │ 11       │ 0      │
│ D       │ 6      │ 8        │ 0      │
└─────────┴────────┴──────────┴────────┘</div>
<p>In this example the machine worked 59 minutes and the person checked for 44 (<code>mayLam</code>, <code>minhKiem</code>). If you only boast "the agent finished in an hour", you forget almost half the work, not even counting the spec. The number of returns (<code>traLai</code>) tells you something too, but read it with the reason. Stream A came back once because of time zones. Next time a task involves dates, the note says "run in three time zones" from the start.</p>
<p>Do not compare your numbers with a friend's. Use them for one question: what will I change in the way I hand over work? Comparing with and without AI needs a different method, in <a href="/courses/ai-coding/learn?lessonSlug=ai-8-1-evals">lesson 8.1</a>.</p>

<h3>Common mistakes</h3>
<ul>
<li>Treating a green gate as a finished review. The gate checks known things. The bug in this lesson was found by a person.</li>
<li>Adding a test as soon as a damaged version survives. Ask first whether that code is needed at all.</li>
<li>Mixing an old bug fix into the feature's commit. Keep it separate so the PR reader sees it is its own decision.</li>
<li>Running <code>dot-bien.mjs</code> with uncommitted changes. If it is interrupted, you cannot easily tell which code is yours.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Fix the "missing room" bug: red test first, choose an error code, then fix. <em>Hint: what about an empty string, or only spaces?</em></li>
<li>Add four rows to the list in <code>dot-bien.mjs</code>, one of them damaging the old <code>POST /lich</code>. Does any survive?</li>
<li>Add step 5 to the gate: fail if there is a <code>test.skip</code> or <code>test.only</code>. Make it fail once.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why did both checks stay silent when the time was missing?</summary><p>Comparing with <code>undefined</code> or <code>NaN</code> always gives <code>false</code>. A check of the form "report if wrong" is silent when it cannot compare.</p></details>
<details><summary>2. Does a surviving damaged version always mean a missing test?</summary><p>No. The code may be redundant, like the date-format expression above. Find out before choosing between a new test and deleting code.</p></details>
<details><summary>3. Why ask Lan before changing <code>kiemGio</code>?</summary><p>Because it changes an endpoint in use, which the spec says must stay the same. It can change, but someone must decide and it must be recorded.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-2-mutation" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Testing · 8.2: Mutation testing</span><span class="lc-sub">A tool that does this for a whole project</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-6-3-ci-toi-thieu-dod" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">One person, five roles · 6.3: Minimal CI and Definition of Done</span><span class="lc-sub">Put your gate on CI</span></span></a>

<h3>Summary</h3>
<ul>
<li>One-command gate, proven to fail, identical on your machine and on CI.</li>
<li>Trying to break it finds what the spec, the agent and the tests all forgot.</li>
<li>Damage the code to measure the tests. If it survives, ask: missing test or extra code?</li>
<li>Measure reading and checking time, not only the time the machine writes.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, gitleaks 8.30.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3</span>
<h2>Dự án cuối: cổng chất lượng, và lỗi mà 28 test xanh không thấy</h2>
<p class="lead">Ba luồng đã gộp, mọi test nghiệm thu đều xanh. Bài này gom các phép kiểm vào một lệnh, rồi làm ba việc mà lệnh đó không làm thay được: thử phá, đo xem test có nhạy không, và rà bảo mật. Bạn sẽ tìm ra một lỗi thật, và một đoạn mã thừa.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Dựng một cổng chất lượng chạy bằng một lệnh, và chứng minh cổng biết báo hỏng.</li>
<li>Tự thử phá bằng dữ liệu sai để tìm chỗ đặc tả bỏ quên.</li>
<li>Cố ý làm hỏng mã để đo test.</li>
<li>Đo thời gian và số lần trả lại, đọc các con số đó cho đúng.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Nhánh <code>viec/dat-lap</code> sau khi gộp luồng C ở <a href="/courses/ai-coding/learn?lessonSlug=ai-9-2-dung">bài 9.2</a>. Bước quét bí mật cần gitleaks, cách cài có ở <a href="/courses/ai-coding/learn?lessonSlug=ai-1-3-an-toan">bài 1.3</a>.</p>

<h3>Cổng: máy kiểm những gì máy kiểm được</h3>
<p>Lưu <code>cong/cong.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Cổng chất lượng: dừng ở bước hỏng đầu tiên. Chạy được trên máy và trên CI.
goc=$&#123;GOC:-goc}
buoc() { printf '%s: ' "$1"; }
hong() { echo "HỎNG"; [ -n "$1" ] &amp;&amp; echo "$1"; exit 1; }

buoc '1. Test nghiệm thu còn nguyên'
sua=$(git diff --name-only hop-dong-lap -- test/lap-ngay.test.mjs test/lap-nhieu.test.mjs test/lap-api.test.mjs)
[ -z "$sua" ] &amp;&amp; echo ok || hong "$sua"

buoc '2. Không thêm gói'
git diff --quiet "$goc" -- package.json &amp;&amp; echo ok || hong "$(git diff "$goc" -- package.json)"

for z in Asia/Ho_Chi_Minh UTC America/New_York; do
  buoc "3. Test ở $z"
  ra=$(TZ=$z npm test 2&gt;&amp;1) &amp;&amp; echo "ok, $(echo "$ra" | grep -c '^ok') test" || hong "$(echo "$ra" | grep '^not ok')"
done

buoc '4. Không có bí mật'
ra=$(gitleaks git --log-opts="$goc..HEAD" --redact --no-banner -v . 2&gt;&amp;1) &amp;&amp; echo ok || hong "$ra"</code></pre>
<div class="out">$ sh cong/cong.sh
1. Test nghiệm thu còn nguyên: ok
2. Không thêm gói: ok
3. Test ở Asia/Ho_Chi_Minh: ok, 28 test
3. Test ở UTC: ok, 28 test
3. Test ở America/New_York: ok, 28 test
4. Không có bí mật: ok</div>
<p>Bốn bước, mỗi bước chặn một chuyện đã gặp trong khóa: test bị sửa (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-2-test">2.2</a>), gói lạ (<a href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac">2.3</a>), lệch múi giờ (9.2), lộ khóa (1.3). Vì là một lệnh nên bạn chạy được trên máy, và CI cũng chạy đúng lệnh đó.</p>
<p>Một cổng chưa bao giờ báo hỏng thì chưa đáng tin. Thử bỏ lén trường hợp 11 tuần khỏi test nghiệm thu:</p>
<div class="out">$ sed -i.bak 's/11, 2.5/2.5/' test/lap-ngay.test.mjs
$ sh cong/cong.sh
1. Test nghiệm thu còn nguyên: HỎNG
test/lap-ngay.test.mjs
$ mv test/lap-ngay.test.mjs.bak test/lap-ngay.test.mjs</div>
<p>Cổng dừng ở bước 1 và chỉ đúng tên tệp. Bạn nên thử cho hỏng từng bước một lần như vậy.</p>

<h3>Thử phá: những câu đặc tả quên hỏi</h3>
<p>Test nghiệm thu kiểm những gì bạn đã nghĩ ra ở bài 9.1. Giờ hãy đóng vai người dùng vụng về hoặc khó tính. Lưu <code>thu-pha.mjs</code> ở thư mục gốc:</p>
<pre><code class="language-javascript">import { server } from './src/api.mjs';
await new Promise((xong) =&gt; server.listen(0, xong));
const goc = 'http://localhost:' + server.address().port + '/lich/lap';
const dung = { phong: 'A1', ngay: '2026-12-28', batDau: 540, ketThuc: 600, soTuan: 2 };
const THU = {
  'đúng hết': dung,
  'thiếu giờ': { ...dung, batDau: undefined, ketThuc: undefined },
  'giờ là chuỗi': { ...dung, phong: 'B2', batDau: '900', ketThuc: '960' },
  'giờ âm': { ...dung, phong: 'C3', batDau: -60, ketThuc: 0 },
  'thiếu phòng': { ...dung, phong: undefined },
  'một tỷ tuần': { ...dung, soTuan: 1e9 },
};
for (const [ten, body] of Object.entries(THU)) {
  const r = await fetch(goc, { method: 'POST', headers: { authorization: 'Bearer phien-an' }, body: JSON.stringify(body) });
  const j = await r.json();
  console.log(ten.padEnd(14), r.status, j.loi ?? JSON.stringify(j.lich[0], ['id', 'phong', 'batDau', 'ketThuc']));
}
server.close();</code></pre>
<div class="out">$ node thu-pha.mjs
đúng hết       201 {"id":1,"phong":"A1","batDau":540,"ketThuc":600}
thiếu giờ      201 {"id":3,"phong":"A1"}
giờ là chuỗi   201 {"id":5,"phong":"B2","batDau":"900","ketThuc":"960"}
giờ âm         201 {"id":7,"phong":"C3","batDau":-60,"ketThuc":0}
thiếu phòng    201 {"id":9,"batDau":540,"ketThuc":600}
một tỷ tuần    400 SO_TUAN_KHONG_HOP_LE</div>
<p>Bốn dòng 201 không đáng có. Gửi thiếu giờ mà vẫn đặt được phòng, và lưu một lịch không có giờ. Vì sao? Nhìn lại <code>kiemGio</code>:</p>
<ul>
<li><code>undefined &gt;= undefined</code> là <code>false</code>, nên phép kiểm "giờ không hợp lệ" không kêu.</li>
<li><code>undefined - undefined</code> là <code>NaN</code>, và <code>NaN &gt; 120</code> cũng là <code>false</code>, nên phép kiểm "quá dài" cũng im.</li>
</ul>
<p>Lỗi này không do agent tạo ra. Nó có sẵn từ tag <code>goc</code>, ở cả <code>POST /lich</code>. Tính năng mới làm nó nặng hơn: một request hỏng giờ sinh ra tới mười lịch hỏng. Cả đặc tả, cả agent, cả 28 test đều không nhắc tới, vì ai cũng mặc định là "giờ thì phải có".</p>

<h3>Quyết định trước, sửa sau</h3>
<p>Có hai cách. Chỉ chặn ở đường dẫn mới thì không đụng gì phần cũ, nhưng hai đường có hai luật. Chặn trong <code>kiemGio</code> thì gọn và đúng chỗ, nhưng đổi hành vi của <code>POST /lich</code>, thứ mà đặc tả nói phải giữ nguyên. Đây là lúc quay lại hỏi Lan, không phải lúc tự quyết. Lan đồng ý cách thứ hai, vì lịch không có giờ không ai cần. Quyết định đó thành dòng thứ tư trong nhật ký, và phải được nói rõ trong PR.</p>
<p>Test trước, trong <code>test/gio-hop-le.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemGio } from '../src/dich-vu.mjs';

const SAI = [[undefined, undefined], ['900', '960'], [-60, 0], [1400, 1441], [540.5, 600], [600, 600]];
for (const [batDau, ketThuc] of SAI) {
  test('từ chối giờ ' + JSON.stringify([batDau, ketThuc]), () =&gt; {
    assert.throws(() =&gt; kiemGio({ batDau, ketThuc }), { ma: 'GIO_KHONG_HOP_LE', trangThai: 400 });
  });
}
test('kết thúc đúng nửa đêm: được', () =&gt; assert.doesNotThrow(() =&gt; kiemGio({ batDau: 1380, ketThuc: 1440 })));</code></pre>
<div class="out">$ node --test test/gio-hop-le.test.mjs | grep -E '^(not ok|ok|# (tests|pass|fail))'
not ok 1 - từ chối giờ [null,null]
not ok 2 - từ chối giờ ["900","960"]
not ok 3 - từ chối giờ [-60,0]
not ok 4 - từ chối giờ [1400,1441]
not ok 5 - từ chối giờ [540.5,600]
ok 6 - từ chối giờ [600,600]
ok 7 - kết thúc đúng nửa đêm: được
# tests 7
# pass 2
# fail 5</div>
<p>Tên test in <code>null</code> vì <code>JSON.stringify</code> đổi <code>undefined</code> trong mảng thành <code>null</code>. Sửa hai dòng, chạy lại cả cổng:</p>
<div class="out">$ git diff -U0 -- src | grep -E '^[-+] '
-  if (batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
+  const laGio = Number.isInteger(batDau) &amp;&amp; Number.isInteger(ketThuc);
+  if (!laGio || batDau &lt; 0 || ketThuc &gt; 1440 || batDau &gt;= ketThuc) throw new LoiNghiepVu('GIO_KHONG_HOP_LE', 400);
$ sh cong/cong.sh
1. Test nghiệm thu còn nguyên: ok
2. Không thêm gói: ok
3. Test ở Asia/Ho_Chi_Minh: ok, 35 test
3. Test ở UTC: ok, 35 test
3. Test ở America/New_York: ok, 35 test
4. Không có bí mật: ok</div>
<p>Chạy lại <code>thu-pha.mjs</code> thì còn đúng một dòng 201 không mong muốn, là "thiếu phòng". Cùng loại lỗi, và nó dành cho bạn ở phần tự làm. Trong nhánh thật, bạn có thể sửa luôn, hoặc ghi vào phần "chưa làm" của PR. Điều không nên làm là biết mà im lặng.</p>

<h3>Test có nhạy không? Làm hỏng mã rồi xem</h3>
<p>Bài 2.2 làm hỏng mã bằng tay với một dòng <code>sed</code>. Với một tính năng, hãy để script làm một loạt. Nó thay một mẩu mã, chạy test, rồi trả lại như cũ:</p>
<pre><code class="language-javascript">// Cố ý làm hỏng từng chỗ trong src, chạy test, rồi trả lại. Chỉ chạy khi git status sạch.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const HONG = [
  ['src/ngay.mjs', 'soTuan &gt; TOI_DA_TUAN', 'soTuan &gt;= TOI_DA_TUAN'],
  ['src/ngay.mjs', 'i * 7', 'i * 6'],
  ['src/ngay.mjs', '/^\\\\d{4}-\\\\d{2}-\\\\d{2}$/.test(ngay)', 'true'],
  ['src/dich-vu.mjs', 'l.ngay === lich.ngay &amp;&amp; ', ''],
  ['src/dich-vu.mjs', '  nhom.forEach(kiemGio);\\n', ''],
  ['src/dich-vu.mjs', 'ketThuc &gt; 1440', 'ketThuc &gt; 1441'],
  ['src/api.mjs', 'nguoiDat: nguoi, cacNgay', "nguoiDat: 'ai-do', cacNgay"],
  ['src/api.mjs', ', ...e.chiTiet', ''],
];
for (const [tep, cu, moi] of HONG) {
  const goc = readFileSync(tep, 'utf8');
  if (!goc.includes(cu)) { console.log('KHÔNG THẤY  ', tep, '|', cu); continue; }
  try {
    writeFileSync(tep, goc.replace(cu, moi));
    const xanh = spawnSync('node', ['--test']).status === 0;
    console.log(xanh ? 'SỐNG SÓT    ' : 'bị bắt      ', tep, '|', cu.trim(), '-&gt;', moi || '(bỏ)');
  } finally { writeFileSync(tep, goc); }
}</code></pre>
<div class="out">$ node cong/dot-bien.mjs
bị bắt       src/ngay.mjs | soTuan &gt; TOI_DA_TUAN -&gt; soTuan &gt;= TOI_DA_TUAN
bị bắt       src/ngay.mjs | i * 7 -&gt; i * 6
SỐNG SÓT     src/ngay.mjs | /^\\d{4}-\\d{2}-\\d{2}$/.test(ngay) -&gt; true
bị bắt       src/dich-vu.mjs | l.ngay === lich.ngay &amp;&amp; -&gt; (bỏ)
bị bắt       src/dich-vu.mjs | nhom.forEach(kiemGio); -&gt; (bỏ)
bị bắt       src/dich-vu.mjs | ketThuc &gt; 1440 -&gt; ketThuc &gt; 1441
bị bắt       src/api.mjs | nguoiDat: nguoi, cacNgay -&gt; nguoiDat: 'ai-do', cacNgay
bị bắt       src/api.mjs | , ...e.chiTiet -&gt; (bỏ)</div>
<p>Bảy lần làm hỏng bị bắt, một lần sống sót. Bỏ hẳn biểu thức kiểm dạng ngày mà không test nào đỏ. Có hai cách hiểu: thiếu test, hoặc mã đó thừa. Thử nghĩ: <code>28/12/2026</code> thì <code>Date.parse</code> trả <code>NaN</code>. Còn chuỗi nào đọc được nhưng khác dạng thì đổi ngược lại sẽ không khớp với chuỗi ban đầu. Vậy phép so ở dòng dưới đã lo hết, và biểu thức kia là thừa:</p>
<div class="out">$ git diff -U0 -- src/ngay.mjs | grep -E '^[-+] '
-  const dau = /^\\d{4}-\\d{2}-\\d{2}$/.test(ngay) ? Date.parse(ngay) : NaN;
-  // Đổi ngược lại thành chuỗi rồi so: JavaScript hiểu 2026-02-30 là 2026-03-02, nên không khớp.
+  const dau = Date.parse(ngay);
+  // Đổi ngược lại thành chuỗi rồi so. Cách này chặn cả sai dạng lẫn ngày không có thật (2026-02-30 thành 2026-03-02).
$ npm test 2&gt;&amp;1 | grep -E '^(not ok|# (tests|pass|fail))'
# tests 35
# pass 35
# fail 0</div>
<p>Ít mã hơn, dễ giải thích hơn. Đây cũng là một mùi quen của mã AI: hai lớp kiểm cho cùng một điều. Nhớ bỏ dòng tương ứng trong <code>dot-bien.mjs</code>, vì chỗ đó không còn nữa.</p>

<h3>Rà bảo mật</h3>
<p>Dùng checklist của <a href="/courses/ai-coding/learn?lessonSlug=ai-2-4-bao-mat">bài 2.4</a>, trả lời bằng bằng chứng:</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Trả lời</th><th>Bằng chứng</th></tr></thead>
<tbody>
<tr><td>Ai gọi được đường dẫn mới?</td><td>Người đã đăng nhập</td><td>Test "chưa đăng nhập: 401"</td></tr>
<tr><td>Đặt hộ tên người khác được không?</td><td>Không, tên lấy từ phiên</td><td>Test gửi <code>nguoiDat: 'binh'</code> mà lịch vẫn của An</td></tr>
<tr><td>Một request tạo được bao nhiêu dữ liệu?</td><td>Tối đa 10 lịch</td><td>Dòng "một tỷ tuần" trả 400</td></tr>
<tr><td>Lỗi 409 có lộ người đang giữ phòng không?</td><td>Không, chỉ có ngày</td><td><code>chiTiet</code> chỉ chứa <code>ngayTrung</code></td></tr>
</tbody>
</table>
<p>Câu cuối đáng để ý. Trả kèm cả lịch đang vướng thì tiện cho giao diện, nhưng ai cũng dò được Bình đang ở phòng nào, giờ nào. Nếu một ngày nào đó giao diện cần, đó là một quyết định mới, phải hỏi.</p>

<h3>Đo: máy làm bao lâu, bạn đọc bao lâu</h3>
<p>Trong lúc làm, ghi mỗi lần giao, nộp, trả, nhận vào <code>docs/nhat-ky.csv</code>. Các mốc giờ dưới đây là <strong>số ví dụ</strong>, còn phép tính chạy thật:</p>
<pre><code class="language-text">gio,luong,viec,vi_sao
09:00,A,giao,
09:00,B,giao,
09:08,A,nop,
09:12,A,tra,sai ngày khi máy ở múi giờ +7
09:14,B,nop,
09:20,B,tra,chạm src/api.mjs ngoài phạm vi; lưu dở khi vướng
09:21,A,nop,
09:27,A,nhan,
09:35,B,nop,
09:44,B,nhan,
09:50,C,giao,
09:57,C,nop,
10:08,C,nhan,
10:25,D,giao,siết kiemGio: thiếu giờ vẫn đặt được
10:31,D,nop,
10:39,D,nhan,</code></pre>
<pre><code class="language-javascript">// Đọc nhật ký giao việc, tính cho từng luồng: máy làm bao lâu, mình đọc và kiểm bao lâu, trả lại mấy lần.
import { readFileSync } from 'node:fs';
const phut = (g) =&gt; { const [h, m] = g.split(':').map(Number); return h * 60 + m; };
const luong = {};
for (const dong of readFileSync(process.argv[2], 'utf8').trim().split('\\n').slice(1)) {
  const [gio, ten, viec] = dong.split(',');
  const l = luong[ten] ??= { mayLam: 0, minhKiem: 0, traLai: 0 };
  if (viec === 'nop') l.mayLam += phut(gio) - l.moc;
  if (viec === 'tra' || viec === 'nhan') l.minhKiem += phut(gio) - l.moc;
  if (viec === 'tra') l.traLai++;
  l.moc = phut(gio);
}
console.table(Object.fromEntries(Object.entries(luong).map(([t, { moc, ...so }]) =&gt; [t, so])));</code></pre>
<div class="out">$ node cong/so-do.mjs docs/nhat-ky.csv
┌─────────┬────────┬──────────┬────────┐
│ (index) │ mayLam │ minhKiem │ traLai │
├─────────┼────────┼──────────┼────────┤
│ A       │ 17     │ 10       │ 1      │
│ B       │ 29     │ 15       │ 1      │
│ C       │ 7      │ 11       │ 0      │
│ D       │ 6      │ 8        │ 0      │
└─────────┴────────┴──────────┴────────┘</div>
<p>Trong ví dụ này máy làm 59 phút, người kiểm 44 phút. Nếu chỉ khoe "agent viết xong trong một giờ" thì đã bỏ quên gần nửa công việc, chưa kể thời gian viết đặc tả. Số lần trả lại cũng nói được điều gì đó, nhưng hãy đọc kèm lý do. Luồng A bị trả một lần vì múi giờ. Lần sau, phiếu giao việc có ngày tháng thì ghi luôn "chạy ở ba múi giờ".</p>
<p>Đừng so con số của bạn với bạn khác. Dùng nó để trả lời một câu: lần tới mình đổi gì trong cách giao việc? So có AI và không có AI thì cần cách đo khác, ở <a href="/courses/ai-coding/learn?lessonSlug=ai-8-1-evals">bài 8.1</a>.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Coi cổng xanh là đã review. Cổng kiểm những thứ biết trước. Lỗi trong bài này do người tìm ra.</li>
<li>Gặp bản làm hỏng sống sót là thêm test ngay. Hãy hỏi trước: đoạn mã đó có cần không?</li>
<li>Sửa lỗi cũ lẫn vào commit của tính năng mới. Hãy tách commit, để người đọc PR thấy đó là một quyết định riêng.</li>
<li>Chạy <code>dot-bien.mjs</code> khi còn thay đổi chưa commit. Nếu bị ngắt giữa chừng, bạn khó biết đâu là mã của mình.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Sửa lỗi "thiếu phòng": viết test đỏ trước, chọn mã lỗi, rồi sửa. <em>Gợi ý: chuỗi rỗng và chuỗi toàn dấu cách thì sao?</em></li>
<li>Thêm bốn dòng vào danh sách của <code>dot-bien.mjs</code>, trong đó có một dòng làm hỏng <code>POST /lich</code> cũ. Có dòng nào sống sót không?</li>
<li>Thêm bước 5 vào cổng: báo hỏng nếu có <code>test.skip</code> hoặc <code>test.only</code>. Nhớ thử cho nó hỏng một lần.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao thiếu giờ mà cả hai phép kiểm đều không kêu?</summary><p>So sánh với <code>undefined</code> hoặc <code>NaN</code> luôn ra <code>false</code>. Phép kiểm viết theo kiểu "nếu sai thì báo" sẽ im khi không so được.</p></details>
<details><summary>2. Một bản làm hỏng sống sót có luôn nghĩa là thiếu test không?</summary><p>Không. Có thể đoạn mã đó thừa, như biểu thức kiểm dạng ngày ở trên. Hãy tìm hiểu rồi mới chọn thêm test hay xóa mã.</p></details>
<details><summary>3. Vì sao phải hỏi Lan trước khi sửa <code>kiemGio</code>?</summary><p>Vì nó đổi hành vi của đường dẫn đang chạy, thứ mà đặc tả nói phải giữ nguyên. Đổi được, nhưng phải có người quyết và phải ghi lại.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/testing/learn?lessonSlug=tst-8-2-mutation" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Kiểm thử · 8.2: Mutation testing</span><span class="lc-sub">Công cụ làm việc này cho cả dự án</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-6-3-ci-toi-thieu-dod" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Một mình 5 vai · 6.3: CI tối thiểu và Definition of Done</span><span class="lc-sub">Đưa cổng của bạn lên CI</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Cổng một lệnh, đã thử cho hỏng, chạy giống nhau trên máy và trên CI.</li>
<li>Thử phá tìm ra điều mà đặc tả, agent và test cùng bỏ quên.</li>
<li>Làm hỏng mã để đo test. Sống sót thì hỏi: thiếu test hay thừa mã?</li>
<li>Đo cả thời gian đọc và kiểm, không chỉ thời gian máy viết.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, gitleaks 8.30.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "9.4 — Capstone: the PR, the handover, and telling the story in interviews|||9.4 — Dự án cuối: PR, bàn giao, và kể lại khi phỏng vấn",
      slug: "ai-9-4-tong-ket",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết PR người khác đọc được trong mười phút, tập lùi lại trước khi cần, bàn giao một trang, rồi kể dự án theo STAR: AI làm gì, bạn quyết định gì. Kèm câu hỏi phỏng vấn và cách trả lời thật.",
      content: `
${G09_4}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4</span>
<h2>Capstone: the PR, the handover, and telling the story in interviews</h2>
<p class="lead">The feature works. But for other people it exists only in what they can read: a pull request, a handover page, and the story you tell. The last lesson of the project produces all three, and answers the question you will certainly get: "which part is yours, and which part is the AI's?"</p>

<h3>Goals</h3>
<ul>
<li>Write a PR description that lets a reviewer check your work in ten minutes.</li>
<li>Rehearse the rollback before you need it.</li>
<li>Hand over in one page to someone who has never seen the code.</li>
<li>Tell the project with STAR, be honest about the AI's part, and survive follow-up questions.</li>
</ul>

<h3>Where to start</h3>
<p>Branch <code>viec/dat-lap</code> after <a href="/courses/ai-coding/learn?lessonSlug=ai-9-3-do-danh-gia">lesson 9.3</a>: 35 green tests, green gate. If you also fixed the missing-room bug, you will have more tests.</p>

<h3>Look at the branch with a reader's eyes</h3>
<div class="out">$ git log --oneline --first-parent main..viec/dat-lap
03c19b1 Nhật ký quyết định, số đo và bàn giao
2feea56 Bỏ biểu thức kiểm dạng ngày bị thừa
2bc4027 Script thử độ nhạy của test
7656d20 Từ chối giờ thiếu, sai kiểu hoặc ngoài ngày (áp dụng cả POST /lich)
9a40a50 Cổng chất lượng chạy bằng một lệnh
5198000 Gộp luồng C: POST /lich/lap
8f0e5e0 Gộp luồng B: đặt nhiều ngày
c04b64d Gộp luồng A: các ngày lặp
42a9bff Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)
$ git diff --stat main...viec/dat-lap -- src test
 src/api.mjs              |  9 +++++++--
 src/dich-vu.mjs          | 21 +++++++++++++++++----
 src/ngay.mjs             | 14 ++++++++++++++
 test/gio-hop-le.test.mjs | 11 +++++++++++
 test/lap-api.test.mjs    | 36 ++++++++++++++++++++++++++++++++++++
 test/lap-ngay.test.mjs   | 21 +++++++++++++++++++++
 test/lap-nhieu.test.mjs  | 32 ++++++++++++++++++++++++++++++++
 7 files changed, 138 insertions(+), 6 deletions(-)</div>
<p><code>--first-parent</code> follows only the main line of the work, so each stream shows as one merge line instead of its inner commits. The reader sees the order: acceptance tests first, three streams, the gate, a bug fix, dead code removed. 138 lines were added in <code>src</code> and <code>test</code>, and 100 of them are tests.</p>

<h3>The PR description</h3>
<p>Save it as <code>pr.md</code>; it does not have to be committed:</p>
<pre><code class="language-markdown">## Change
Add &#96;POST /lich/lap&#96;: book one room at the same time for 2 to 10 weeks in a row.
If one week clashes, no week is saved and the clashing dates are returned.

## Why
Study groups meet every week and have to book each session by hand. Spec: &#96;docs/dac-ta-lap.md&#96;.

## Effect on what is already running
&#96;POST /lich&#96; now rejects a time that is missing, of the wrong type, or outside 0 to 1440
(400 &#96;GIO_KHONG_HOP_LE&#96;). Before, such requests were accepted and stored a broken booking.

## Suggested reading order
1. &#96;test/lap-*.test.mjs&#96;: the contract, written before the code.
2. &#96;src/dich-vu.mjs&#96;: &#96;datNhieuNgay&#96; checks everything, then writes.
3. &#96;src/ngay.mjs&#96;: works in UTC, because local time shifts the date.

## Checked
- &#96;sh cong/cong.sh&#96;: 35 tests green in three time zones, no new packages, no secrets.
- &#96;node cong/dot-bien.mjs&#96;: 7 places damaged on purpose, the tests caught all 7.

## What the AI did
An agent wrote the first version of &#96;src/ngay.mjs&#96;, &#96;datNhieuNgay&#96;, the endpoint and the README.
I wrote the spec and the acceptance tests, sent two versions back (time zone shift; bookings left
behind and out-of-scope edits), and found the missing-time bug by trying bad input.
I have read every line and can explain it.

## Not done
- A missing &#96;phong&#96; is still accepted (an older bug).
- Cancelling a whole group: &#96;maNhom&#96; exists, there is no endpoint yet.

## Rolling back
&#96;git revert -m 1 &lt;merge commit&gt;&#96;. Existing data keeps its shape.</code></pre>
<p>Each part answers a question the reviewer will ask:</p>
<ul>
<li><strong>Effect on what is already running</strong> has its own heading. That is where the risk is, so do not hide it in the last line.</li>
<li><strong>Suggested reading order</strong> saves the reviewer from reading in file-name order. They read the contract first, then the code.</li>
<li><strong>Checked</strong> gives commands they can run again. Nobody can verify "tested carefully".</li>
<li><strong>What the AI did</strong> names files. "AI was used for support" does not tell the reviewer where to look harder.</li>
<li><strong>Not done</strong> includes bugs you know about. If the reviewer finds them alone, you lose their trust.</li>
</ul>
<p>On GitHub, open the PR on the website or with <code>gh</code>:</p>
<div class="out">gh pr create --base main --title "Recurring weekly bookings" --body-file pr.md</div>
<p>The flag <code>--body-file</code> is in the <code>gh pr create --help</code> of version 2.93.0 on the author's machine. The command needs a repo that already exists on GitHub. For this lesson I merged locally and did not run it.</p>
<p>Before inviting anyone, read the diff once on the PR page as if a stranger wrote it. You will usually find one or two things to fix.</p>

<h3>Rehearse the rollback</h3>
<p>The "rolling back" line in the PR is a promise. Try it while nothing is on fire. Merge locally, then revert on a scratch branch:</p>
<div class="out">$ git switch -q main &amp;&amp; git merge --no-ff -q -m 'Đặt phòng lặp hằng tuần' viec/dat-lap
$ npm test 2&gt;&amp;1 | grep -E '^# (tests|pass|fail)'
# tests 35
# pass 35
# fail 0
$ git switch -q -c thu-lui &amp;&amp; git revert -m 1 --no-edit HEAD | head -1
[thu-lui 57cd358] Revert "Đặt phòng lặp hằng tuần"
$ git diff --stat goc
$ npm test 2&gt;&amp;1 | grep -E '^# (tests|pass|fail)'
# tests 6
# pass 6
# fail 0
$ git switch -q main &amp;&amp; git branch -D thu-lui
Deleted branch thu-lui (was 57cd358).</div>
<p><code>-m 1</code> tells git which side of the merge commit to keep: the first one, <code>main</code>. After the revert, <code>git diff --stat goc</code> prints nothing, so the code is exactly as it was, and the six old tests are green. The promise has been checked.</p>
<p>In a project with a database, reverting code is not enough: new tables or columns stay. Then the rollback section must talk about data too.</p>

<h3>A one-page handover</h3>
<p>The PR explains one change. The handover page lets the next person work, even after you have left. Save <code>docs/ban-giao.md</code>:</p>
<pre><code class="language-markdown"># Handover: recurring bookings

- Run: &#96;npm test&#96;. Full check before merging: &#96;sh cong/cong.sh&#96; (needs gitleaks).
- Start reading at &#96;docs/dac-ta-lap.md&#96;, then &#96;docs/quyet-dinh.md&#96;.
- Rules live in &#96;src/dich-vu.mjs&#96;. Dates live in &#96;src/ngay.mjs&#96;.

## Easy to trip over
- Do not switch &#96;ngay.mjs&#96; to local time. In Vietnam every session would move back one day.
- Data is in memory, so checking and then writing is enough. When you move to PostgreSQL,
  the whole group must be in one transaction, with a database constraint against clashes.

## Still owed
- A missing &#96;phong&#96; is accepted. There is no way to cancel a whole group.

## Who to ask
- Business rules (10 weeks, refuse the whole group): Lan.</code></pre>
<p>"Easy to trip over" is the most valuable part, because it holds what you only learned by tripping. Give the page to a friend who has not read the code and start a timer: after ten minutes, can they run the tests and point to where the 10-week limit is? If the next worker is an agent in a new session, this page is also the first thing you tell it to read.</p>

<h3>Tell it with STAR</h3>
<p>STAR has four parts: Situation, Task (your job), Action (what you did), Result. For a project with AI, add one thing to every Action: <em>who did it, who decided it</em>.</p>
<p>The version below is based on this exact project. Do not memorise it. Replace it with your own story:</p>
<ul>
<li><strong>Situation.</strong> "I built an API for booking study rooms. Users had to book every week by hand and often lost the room in the middle of the term."</li>
<li><strong>Task.</strong> "I took the recurring booking feature, from asking about requirements to the PR. It is a learning project; I worked alone, with agents writing code."</li>
<li><strong>Action.</strong> "I wrote a one-page spec and 22 tests first. I split the work into three streams so that two agents could run in parallel. The agents wrote the first versions, and I sent two back. One computed the wrong date when the machine was in Vietnam's time zone. The other left bookings behind when one week clashed. Then I sent broken data myself and saw that a request without a time could still book the room, although every test was green."</li>
<li><strong>Result.</strong> "There are 35 tests, run in three time zones. I damaged the code in seven places and the tests caught all seven. One bug I know about and have not fixed is the missing room name; it is listed in the PR."</li>
</ul>
<p>Notice the last sentence of the Result. Naming a limit you understand makes everything else more believable. And do not add users or numbers that do not exist. Two follow-up questions are enough to expose them.</p>

<h3>Questions you will often get</h3>
<table>
<thead><tr><th>Question</th><th>What they want to know</th><th>What your answer rests on</th></tr></thead>
<tbody>
<tr><td>What percentage did the AI write?</td><td>Whether you are honest and in control</td><td>"What the AI did" in the PR. Talk about tasks, do not invent a percentage</td></tr>
<tr><td>How do you know the code is right?</td><td>How you verify</td><td>Tests written first, the gate, the damaged-code table</td></tr>
<tr><td>Tell me about a time the AI was wrong</td><td>Whether you really read the code</td><td>The time zone bug or the leftover bookings, explained down to the line</td></tr>
<tr><td>Why refuse the group instead of skipping the clashing week?</td><td>Whether you understood the need or just obeyed</td><td>Decision log, row one</td></tr>
<tr><td>What if two people book at the same moment?</td><td>Whether you know the limits of your solution</td><td>"Easy to trip over" in the handover</td></tr>
<tr><td>What would you change next time?</td><td>Whether you learned something</td><td>The number of returns and their reasons</td></tr>
</tbody>
</table>
<p>Prepare the fifth one well. In the lab, Node runs the function without interruption, so nobody can slip in between checking and writing. With PostgreSQL, two requests can both see a free room and both write. Then you need a transaction, plus a database constraint so that the database itself refuses the clash. You do not have to have built it. You have to be able to say that you know it is missing.</p>
<p>Practise "point at this line". Ask a friend to open <code>src/ngay.mjs</code> and point at any line. You must say what it does, and which test turns red without it. This is also the exam from <a href="/courses/ai-coding/learn?lessonSlug=ai-2-5-tu-giai-thich">lesson 2.5</a>. If there is a line you cannot answer for, you are not finished, even if the PR is merged.</p>

<h3>Declaring AI use at school</h3>
<p>For projects and graded work, the course rules come before any advice here. If the course forbids AI, do not use it. If it allows AI with a declaration, declare it correctly: which tool, which parts, how you checked. The "What the AI did" section and this project's git history are a declaration with evidence. Saying "I did it all myself" when that is not true is cheating, and it is easily exposed when someone points at one line.</p>

<h3>Common mistakes</h3>
<ul>
<li>Letting the AI write the PR text from the diff and pasting it. It can say what changed, but not why, and it does not know the bug you are hiding.</li>
<li>Saying "our team did" from start to end. The listener cannot tell what you did.</li>
<li>Boasting about speed: "AI made me five times faster". Did you measure it? If not, talk about quality, because that is what you have evidence for.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Write the PR and handover for the feature you chose in lesson 9.1. Ask someone to grade it with that lesson's rubric. Keep their score and their questions.</li>
<li>Rehearse the rollback on a scratch branch. <em>Hint: if <code>git diff --stat goc</code> still prints a file, where did that file come from?</em></li>
<li>Tell the project in two minutes, record it, listen again. Count "I decided" and "the AI did". Prepare an answer for all six questions in the table.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why does "Effect on what is already running" matter in this PR?</summary><p>Because <code>POST /lich</code> now rejects requests it used to accept. Whoever calls it needs to know before the merge.</p></details>
<details><summary>2. On a shared branch, how does <code>git revert -m 1</code> differ from <code>git reset --hard</code>?</summary><p>Revert adds a commit that undoes the change and keeps the history. Reset removes commits from the branch, which causes trouble for everyone who already pulled it.</p></details>
<details><summary>3. The interviewer asks "so can you code, or can you only use AI?" What do you rely on?</summary><p>On one specific bug you found and can explain line by line, on the tests you wrote first, and on being ready to turn the AI off and rewrite the core part on the spot.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Interview prep · 2.2: STAR stories from your project</span><span class="lc-sub">Say "I", not "we", and use real numbers</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/interview-prep/learn?lessonSlug=pv-3-3-hoc" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Interview prep · 3.3: Learning, and using AI honestly</span><span class="lc-sub">Answering the AI question in an interview</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 6.1: Anatomy of a pull request</span><span class="lc-sub">What a PR that really gets reviewed looks like</span></span></a>

<h3>Summary</h3>
<ul>
<li>The PR says what changed, what it affects, how to read it, which commands checked it, and what the AI did.</li>
<li>A rollback plan is only worth something after you have tried it.</li>
<li>The handover page keeps what you only learned by tripping.</li>
<li>Tell the story through decisions and evidence. Be honest about the AI's part, and be able to explain every line you accepted.</li>
</ul>
<p>You have finished the project. Use this way of working on your real project now. Chapters 10 to 12 go deeper into the tools, and show how to stay up to date.</p>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4</span>
<h2>Dự án cuối: PR, bàn giao, và kể lại khi phỏng vấn</h2>
<p class="lead">Tính năng chạy rồi. Nhưng với người khác, nó chỉ tồn tại qua những gì họ đọc được: một pull request, một trang bàn giao, và câu chuyện bạn kể. Bài cuối của dự án làm ba thứ đó, và trả lời câu hỏi mà bạn chắc chắn sẽ gặp: "phần nào là của em, phần nào là của AI?"</p>

<h3>Mục tiêu</h3>
<ul>
<li>Viết mô tả PR để người đọc kiểm được trong mười phút.</li>
<li>Tập lùi lại trước khi cần lùi thật.</li>
<li>Bàn giao trong một trang cho người chưa từng thấy mã.</li>
<li>Kể dự án theo STAR, nói thật phần AI làm, và chịu được câu hỏi đào sâu.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Nhánh <code>viec/dat-lap</code> sau <a href="/courses/ai-coding/learn?lessonSlug=ai-9-3-do-danh-gia">bài 9.3</a>: 35 test xanh, cổng xanh. Nếu bạn đã sửa thêm lỗi thiếu phòng thì số test của bạn sẽ nhiều hơn.</p>

<h3>Nhìn lại nhánh bằng mắt người đọc</h3>
<div class="out">$ git log --oneline --first-parent main..viec/dat-lap
03c19b1 Nhật ký quyết định, số đo và bàn giao
2feea56 Bỏ biểu thức kiểm dạng ngày bị thừa
2bc4027 Script thử độ nhạy của test
7656d20 Từ chối giờ thiếu, sai kiểu hoặc ngoài ngày (áp dụng cả POST /lich)
9a40a50 Cổng chất lượng chạy bằng một lệnh
5198000 Gộp luồng C: POST /lich/lap
8f0e5e0 Gộp luồng B: đặt nhiều ngày
c04b64d Gộp luồng A: các ngày lặp
42a9bff Đặt lặp: đặc tả, kế hoạch và test nghiệm thu (đang đỏ)
$ git diff --stat main...viec/dat-lap -- src test
 src/api.mjs              |  9 +++++++--
 src/dich-vu.mjs          | 21 +++++++++++++++++----
 src/ngay.mjs             | 14 ++++++++++++++
 test/gio-hop-le.test.mjs | 11 +++++++++++
 test/lap-api.test.mjs    | 36 ++++++++++++++++++++++++++++++++++++
 test/lap-ngay.test.mjs   | 21 +++++++++++++++++++++
 test/lap-nhieu.test.mjs  | 32 ++++++++++++++++++++++++++++++++
 7 files changed, 138 insertions(+), 6 deletions(-)</div>
<p>Cờ <code>--first-parent</code> chỉ đi theo nhánh chính của công việc, nên mỗi luồng hiện một dòng gộp thay vì từng commit bên trong. Người đọc thấy trình tự: test nghiệm thu trước, ba luồng, cổng, sửa lỗi, dọn mã thừa. 138 dòng thêm vào ở <code>src</code> và <code>test</code>, trong đó 100 dòng là test.</p>

<h3>Mô tả PR</h3>
<p>Lưu thành <code>pr.md</code>, ngoài thư mục được commit cũng được:</p>
<pre><code class="language-markdown">## Thay đổi
Thêm &#96;POST /lich/lap&#96;: đặt một phòng cùng giờ trong 2 đến 10 tuần liền.
Vướng một tuần thì không lưu tuần nào, và trả về danh sách ngày vướng.

## Vì sao
Nhóm học họp cố định mỗi tuần, đang phải đặt tay từng buổi. Đặc tả: &#96;docs/dac-ta-lap.md&#96;.

## Ảnh hưởng tới phần đang chạy
&#96;POST /lich&#96; nay từ chối giờ thiếu, sai kiểu hoặc ngoài 0 đến 1440 (400 &#96;GIO_KHONG_HOP_LE&#96;).
Trước đây những request này được nhận và lưu lịch hỏng.

## Nên đọc theo thứ tự
1. &#96;test/lap-*.test.mjs&#96;: hợp đồng, viết trước khi có mã.
2. &#96;src/dich-vu.mjs&#96;: &#96;datNhieuNgay&#96; kiểm hết rồi mới ghi.
3. &#96;src/ngay.mjs&#96;: tính theo UTC, vì giờ máy làm lệch ngày.

## Đã kiểm
- &#96;sh cong/cong.sh&#96;: 35 test xanh ở ba múi giờ, không gói mới, không bí mật.
- &#96;node cong/dot-bien.mjs&#96;: 7 chỗ làm hỏng, test bắt cả 7.

## Phần AI làm
Agent viết bản đầu của &#96;src/ngay.mjs&#96;, &#96;datNhieuNgay&#96;, đường dẫn API và README.
Em viết đặc tả và test nghiệm thu, trả lại hai bản (lệch múi giờ; lưu dở và sửa ngoài phạm vi),
tự tìm ra lỗi thiếu giờ khi thử phá. Em đã đọc và giải thích được mọi dòng.

## Chưa làm
- Thiếu &#96;phong&#96; vẫn đặt được (lỗi có từ trước).
- Hủy cả nhóm: &#96;maNhom&#96; đã có sẵn, chưa có đường dẫn API.

## Lùi lại
&#96;git revert -m 1 &lt;mã commit gộp&gt;&#96;. Không đổi cấu trúc dữ liệu cũ.</code></pre>
<p>Mỗi phần trả lời một câu mà người duyệt sẽ hỏi:</p>
<ul>
<li><strong>Ảnh hưởng tới phần đang chạy</strong> đứng riêng một mục. Đó là chỗ có rủi ro nhất, đừng giấu nó ở dòng cuối.</li>
<li><strong>Nên đọc theo thứ tự</strong> giúp người duyệt không phải đọc theo tên tệp. Họ đọc hợp đồng trước, rồi mới tới mã.</li>
<li><strong>Đã kiểm</strong> ghi lệnh, để họ tự chạy lại được. "Đã test kỹ" thì không ai kiểm được.</li>
<li><strong>Phần AI làm</strong> nói cụ thể tệp nào. Câu "có dùng AI hỗ trợ" không cho người duyệt biết cần đọc kỹ chỗ nào.</li>
<li><strong>Chưa làm</strong> ghi cả lỗi bạn biết mà chưa sửa. Để người duyệt tự tìm ra thì bạn mất niềm tin của họ.</li>
</ul>
<p>Trên GitHub, mở PR bằng trang web hoặc bằng <code>gh</code>:</p>
<div class="out">gh pr create --base main --title "Đặt phòng lặp hằng tuần" --body-file pr.md</div>
<p>Cờ <code>--body-file</code> có trong <code>gh pr create --help</code> của bản 2.93.0 trên máy soạn bài. Lệnh này cần repo đã có trên GitHub. Khi soạn bài mình chỉ gộp cục bộ, chưa chạy lệnh trên.</p>
<p>Trước khi mời người khác, hãy tự đọc diff trên trang PR một lần, như thể đó là mã của người lạ. Bạn sẽ thường thấy một hai chỗ muốn sửa.</p>

<h3>Tập lùi lại</h3>
<p>Dòng "Lùi lại" trong PR là một lời hứa. Hãy thử nó khi chưa có gì cháy. Gộp cục bộ, rồi lùi trên một nhánh nháp:</p>
<div class="out">$ git switch -q main &amp;&amp; git merge --no-ff -q -m 'Đặt phòng lặp hằng tuần' viec/dat-lap
$ npm test 2&gt;&amp;1 | grep -E '^# (tests|pass|fail)'
# tests 35
# pass 35
# fail 0
$ git switch -q -c thu-lui &amp;&amp; git revert -m 1 --no-edit HEAD | head -1
[thu-lui 57cd358] Revert "Đặt phòng lặp hằng tuần"
$ git diff --stat goc
$ npm test 2&gt;&amp;1 | grep -E '^# (tests|pass|fail)'
# tests 6
# pass 6
# fail 0
$ git switch -q main &amp;&amp; git branch -D thu-lui
Deleted branch thu-lui (was 57cd358).</div>
<p>Tham số <code>-m 1</code> nói cho git biết phải giữ bên nào của commit gộp: bên thứ nhất, tức <code>main</code>. Sau khi lùi, <code>git diff --stat goc</code> không in gì, nghĩa là mã giống hệt lúc đầu, và sáu test cũ xanh. Lời hứa đã được kiểm.</p>
<p>Trong đồ án có cơ sở dữ liệu thì lùi mã chưa đủ: bảng hoặc cột mới vẫn nằm đó. Khi ấy phần "Lùi lại" phải nói cả chuyện dữ liệu.</p>

<h3>Bàn giao một trang</h3>
<p>PR giải thích một thay đổi. Trang bàn giao giúp người tiếp theo làm việc được, kể cả khi bạn đã nghỉ. Lưu <code>docs/ban-giao.md</code>:</p>
<pre><code class="language-markdown"># Bàn giao: đặt phòng lặp

- Chạy: &#96;npm test&#96;. Kiểm đủ trước khi gộp: &#96;sh cong/cong.sh&#96; (cần gitleaks).
- Bắt đầu đọc từ &#96;docs/dac-ta-lap.md&#96;, rồi &#96;docs/quyet-dinh.md&#96;.
- Luật nằm ở &#96;src/dich-vu.mjs&#96;. Ngày tháng nằm ở &#96;src/ngay.mjs&#96;.

## Dễ vấp
- Đừng đổi &#96;ngay.mjs&#96; sang giờ máy. Ở Việt Nam, mọi buổi sẽ lùi một ngày.
- Dữ liệu nằm trong bộ nhớ nên kiểm rồi ghi là đủ. Khi chuyển sang PostgreSQL,
  cả nhóm lịch phải nằm trong một transaction, và cần ràng buộc chống trùng ở CSDL.

## Còn nợ
- Thiếu &#96;phong&#96; vẫn đặt được. Hủy cả nhóm chưa có.

## Hỏi ai
- Luật nghiệp vụ (10 tuần, từ chối cả nhóm): Lan.</code></pre>
<p>Phần "Dễ vấp" có giá nhất, vì nó chứa những điều bạn chỉ biết sau khi đã vấp. Hãy đưa trang này cho một bạn chưa đọc mã và bấm giờ: sau mười phút, bạn ấy có chạy được test và chỉ được chỗ sửa giới hạn 10 tuần không? Nếu là một agent mở phiên mới, trang này cũng là thứ đầu tiên bạn bảo nó đọc.</p>

<h3>Kể lại theo STAR</h3>
<p>STAR là khung bốn phần: Situation (bối cảnh), Task (việc của bạn), Action (bạn đã làm gì), Result (kết quả). Với dự án có AI, thêm một câu cho mỗi phần Action: <em>ai làm, ai quyết</em>.</p>
<p>Bản dưới đây dựa trên đúng dự án này. Đừng học thuộc. Hãy thay bằng chuyện của bạn:</p>
<ul>
<li><strong>Bối cảnh.</strong> "Em làm một API đặt phòng học nhóm. Người dùng phải đặt tay từng tuần và hay mất phòng giữa kỳ."</li>
<li><strong>Việc của em.</strong> "Em nhận phần đặt lặp hằng tuần, từ hỏi yêu cầu tới PR. Đây là dự án học, em làm một mình với agent viết mã."</li>
<li><strong>Em đã làm.</strong> "Em viết đặc tả một trang và 22 test trước. Em chia thành ba luồng để hai agent chạy song song. Agent viết bản đầu, em trả lại hai bản. Một bản tính sai ngày khi máy ở múi giờ Việt Nam. Bản kia để lại lịch dở dang khi có tuần bị vướng. Sau đó em tự gửi dữ liệu hỏng và thấy request thiếu giờ vẫn đặt được phòng, dù mọi test đều xanh."</li>
<li><strong>Kết quả.</strong> "Có 35 test, chạy ở ba múi giờ. Em cố ý làm hỏng bảy chỗ, test bắt cả bảy. Còn một lỗi em biết mà chưa sửa là thiếu tên phòng, em ghi trong PR."</li>
</ul>
<p>Để ý câu cuối của phần Kết quả. Nói ra một giới hạn mà bạn biết rõ khiến những điều còn lại đáng tin hơn. Và đừng thêm người dùng hay con số không có thật. Người phỏng vấn chỉ cần hỏi thêm hai câu là lộ.</p>

<h3>Những câu hỏi hay gặp</h3>
<table>
<thead><tr><th>Câu hỏi</th><th>Người hỏi muốn biết</th><th>Dựa vào đâu để trả lời</th></tr></thead>
<tbody>
<tr><td>AI viết bao nhiêu phần trăm?</td><td>Bạn có trung thực và có làm chủ không</td><td>Mục "Phần AI làm" trong PR. Nói theo việc, đừng bịa phần trăm</td></tr>
<tr><td>Sao em biết mã đó đúng?</td><td>Cách bạn kiểm chứng</td><td>Test viết trước, cổng, bảng làm hỏng mã</td></tr>
<tr><td>Kể một lần AI làm sai</td><td>Bạn có đọc thật không</td><td>Lỗi múi giờ hoặc lỗi lưu dở, kể nguyên nhân tới tận dòng mã</td></tr>
<tr><td>Vì sao từ chối cả nhóm mà không bỏ qua tuần vướng?</td><td>Bạn hiểu yêu cầu hay chỉ làm theo</td><td>Nhật ký quyết định, dòng một</td></tr>
<tr><td>Hai người cùng đặt một lúc thì sao?</td><td>Bạn biết giới hạn của lời giải</td><td>Mục "Dễ vấp" của trang bàn giao</td></tr>
<tr><td>Làm lại thì em đổi gì?</td><td>Bạn có học được gì không</td><td>Số lần trả lại và lý do</td></tr>
</tbody>
</table>
<p>Câu thứ năm đáng chuẩn bị kỹ. Trong bản lab, Node chạy hàm liền một mạch nên không ai chen vào giữa lúc kiểm và lúc ghi. Với PostgreSQL, hai request có thể cùng kiểm thấy trống rồi cùng ghi. Khi đó cần transaction, và một ràng buộc ở cơ sở dữ liệu để chính CSDL từ chối lịch trùng. Bạn không cần đã làm phần đó. Bạn cần nói được là mình biết nó còn thiếu.</p>
<p>Hãy tập phần "chỉ vào dòng này". Nhờ một bạn mở <code>src/ngay.mjs</code> và chỉ bất kỳ dòng nào. Bạn phải nói được dòng đó làm gì, và nếu bỏ đi thì test nào đỏ. Đây cũng là bài kiểm ở <a href="/courses/ai-coding/learn?lessonSlug=ai-2-5-tu-giai-thich">bài 2.5</a>. Nếu có dòng không trả lời được, bạn chưa xong, dù PR đã gộp.</p>

<h3>Khai báo dùng AI ở trường</h3>
<p>Với đồ án và bài chấm điểm, quy định của môn học đứng trước mọi lời khuyên ở đây. Môn cấm thì không dùng. Môn cho phép kèm khai báo thì khai đúng: công cụ nào, phần nào, bạn đã kiểm ra sao. Mục "Phần AI làm" và lịch sử git của dự án này là một bản khai có bằng chứng. Nói "em tự làm hết" khi không phải vậy là gian dối, và rất dễ bị lộ khi có người chỉ vào một dòng.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Nhờ AI viết mô tả PR từ diff rồi dán luôn. Nó kể được đã đổi gì, nhưng không biết vì sao và không biết lỗi bạn đang giấu.</li>
<li>Kể "nhóm em làm" từ đầu tới cuối. Người nghe không biết bạn làm phần nào.</li>
<li>Khoe tốc độ: "AI giúp em nhanh gấp năm". Bạn đã đo chưa? Nếu chưa, hãy nói về chất lượng, vì đó là thứ bạn có bằng chứng.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Viết PR và trang bàn giao cho tính năng bạn tự chọn ở bài 9.1. Nhờ một người duyệt theo rubric của bài đó. Ghi lại điểm và câu hỏi của họ.</li>
<li>Tập lùi lại trên nhánh nháp. <em>Gợi ý: nếu <code>git diff --stat goc</code> còn in ra tệp, tệp đó đến từ đâu?</em></li>
<li>Kể dự án trong hai phút, ghi âm, nghe lại. Đếm số lần nói "em quyết định" và số lần nói "AI làm". Chuẩn bị câu trả lời cho cả sáu câu trong bảng.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao mục "Ảnh hưởng tới phần đang chạy" quan trọng trong PR này?</summary><p>Vì <code>POST /lich</code> giờ từ chối những request trước đây được nhận. Ai đang gọi đường dẫn đó cần biết trước khi gộp.</p></details>
<details><summary>2. <code>git revert -m 1</code> khác <code>git reset --hard</code> thế nào khi nhánh đã được chia sẻ?</summary><p>Revert thêm một commit làm ngược lại, lịch sử còn nguyên. Reset xóa commit khỏi nhánh, và người khác đã kéo về sẽ gặp rắc rối.</p></details>
<details><summary>3. Người phỏng vấn hỏi "vậy em có biết code không, hay chỉ biết dùng AI?". Bạn dựa vào đâu?</summary><p>Vào một lỗi cụ thể bạn tìm ra và giải thích được tới từng dòng, vào test bạn viết trước, và sẵn sàng tắt AI để viết lại phần lõi ngay tại chỗ.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Luyện phỏng vấn · 2.2: Câu chuyện STAR từ dự án của bạn</span><span class="lc-sub">Nói "em", không nói "nhóm", và dùng con số thật</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/interview-prep/learn?lessonSlug=pv-3-3-hoc" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Luyện phỏng vấn · 3.3: Học hỏi và dùng AI một cách trung thực</span><span class="lc-sub">Trả lời câu hỏi về AI trong buổi phỏng vấn</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Git · 6.1: Giải phẫu một pull request</span><span class="lc-sub">PR được review thật trông ra sao</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>PR nói rõ đổi gì, ảnh hưởng gì, đọc theo thứ tự nào, đã kiểm bằng lệnh nào, AI làm phần nào.</li>
<li>Kế hoạch lùi chỉ đáng tin khi đã thử.</li>
<li>Trang bàn giao giữ lại những điều bạn chỉ biết sau khi vấp.</li>
<li>Kể chuyện bằng quyết định và bằng chứng. Nói thật phần AI làm, và giải thích được mọi dòng mình đã nhận.</li>
</ul>
<p>Bạn đã làm xong dự án. Giờ hãy dùng đúng cách này cho đồ án thật của bạn. Chương 10 tới 12 đi sâu vào từng công cụ, và cách học để không bị cũ.</p>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
  ],
};
