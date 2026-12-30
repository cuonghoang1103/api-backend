/**
 * Chương 11, lab và quiz (khoá ai-coding). Lab chạy THẬT 30/12/2026 trên bản sao datlich: bản gốc 1/12, bản không có tờ bàn giao 9/12,
 * bản có tờ bàn giao 11/12, sau khi soát chéo và sửa 12/12 với 40 test xanh.
 */
import { bang, cheo, ds, kiem, lk, ma, ra, so } from './_ch10.mjs';
import { cx, CX } from './_ch11.mjs';
import { cau } from './_quiz.mjs';

const VIEC21 = `
Nhóm em cần chỗ ngồi 90 phút. Giờ phải nhìn bảng rồi tự tính, hay tính nhầm.
Em muốn gọi GET /trong?phong=A101&phut=90 và nhận danh sách khoảng trống trong
ngày, mỗi khoảng là { "batDau": …, "ketThuc": … } tính bằng phút, từ sớm tới muộn.
- Phòng mở cửa từ 7:00 tới 22:00.
- Chỉ trả khoảng dài ít nhất bằng phut.
- Thiếu hoặc sai tham số thì trả 400.`;
const GIAO = `
Dừng ở đây. Viết BAN-GIAO.md cho người làm tiếp, người đó chưa đọc
cuộc trò chuyện này: đã xong gì, đã chốt gì và vì sao, bước tiếp theo,
lệnh kiểm. Dưới 15 dòng. Chỗ nào không biết thì ghi là không biết.`;
const KHO = `
// node cong-cu/cham-21.mjs : mười hai phép kiểm cho việc 21. Mỗi phép một server mới.
import { spawn } from 'node:child_process';
const P = 'phong=A101&phut=', NGAY = [[420, 1320]];
const KIEM = [
  // tên, lịch đã đặt [phòng, từ, đến], câu hỏi, mong nhận (mảng khoảng trống hoặc mã lỗi)
  ['phòng chưa ai đặt', [], P + 90, NGAY],
  ['đặt lộn thứ tự giờ', [['A101', 900, 960], ['A101', 600, 660]], P + 90, [[420, 600], [660, 900], [960, 1320]]],
  ['khe 89 phút thì bỏ', [['A101', 420, 600], ['A101', 689, 1320]], P + 90, []],
  ['khe đúng 90 thì lấy', [['A101', 420, 600], ['A101', 690, 1320]], P + 90, [[600, 690]]],
  ['lịch lấn ra ngoài giờ mở cửa', [['A101', 360, 480], ['A101', 1200, 1400]], P + 90, [[480, 1200]]],
  ['tên phòng gõ kiểu khác', [['a101 ', 600, 660]], P + 90, [[420, 600], [660, 1320]]],
  ['lịch của phòng khác', [['B202', 600, 660]], P + 90, NGAY],
  ['240 phút thì được', [], P + 240, NGAY],
  ['45 phút: không phải bội của 30', [], P + 45, 400],
  ['300 phút: quá 240', [], P + 300, 400],
  ['0 phút', [], P + 0, 400],
  ['giờ gửi là "09:00"', [['A101', '09:00', '10:30']], P + 90, 'không được báo trống lúc 9 giờ'],
];
let cong = 5300 + (process.pid % 900), dat = 0;
for (const [ten, lich, hoi, mong] of KIEM) {
  const may = spawn(process.execPath, ['src/server.mjs'], { env: { ...process.env, PORT: String(++cong) }, stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((xong) => may.stdout.once('data', xong));
  const goi = (duong, body) => fetch(\`http://localhost:\${cong}\${duong}\`,
    { method: body ? 'POST' : 'GET', body, signal: AbortSignal.timeout(2000) }).catch(() => ({ status: 'mất' }));
  let nhan = false;                                   // server có nhận lịch cuối cùng không
  for (const [phong, batDau, ketThuc] of lich)
    nhan = (await goi('/lich', JSON.stringify({ phong, nguoi: 'x', batDau, ketThuc }))).status === 201;
  const r = await goi('/trong?' + hoi);
  const ra = r.status === 200 ? (await r.json()).map((k) => [k.batDau, k.ketThuc]) : r.status;
  const ok = typeof mong === 'string'
    ? !nhan || !(Array.isArray(ra) && ra.some(([a, b]) => a <= 540 && b >= 630))
    : JSON.stringify(ra) === JSON.stringify(mong);
  if (ok) dat += 1;
  console.log(ok ? 'đạt ' : 'HỎNG', ten.padEnd(32), ok ? '' : 'nhận ' + JSON.stringify(ra));
  may.kill();
}
console.log(\`\${dat}/\${KIEM.length}\`);
process.exit(dat === KIEM.length ? 0 : 1);`;
const BANG = `
HỎNG 45 phút: không phải bội của 30   nhận [[420,1320]]
HỎNG 300 phút: quá 240                nhận [[420,1320]]
HỎNG giờ gửi là "09:00"               nhận [[420,1320]]
9/12
------------------------------------------------------
HỎNG giờ gửi là "09:00"               nhận [[420,1320]]
11/12`;
const MAU = `
+// Giờ là số phút. Nhận 540 và "540", không nhận "09:00", " ", hay một đối tượng.
+const laGio = (x) => (typeof x === 'number' || (typeof x === 'string' && x.trim() !== '')) && Number.isFinite(Number(x));
+      if (!laGio(moi.batDau) || !laGio(moi.ketThuc)) return traJson(res, 400, { loi: 'Giờ phải là số phút trong ngày, ví dụ 540' });
`;

import G11_7 from './giang/aic-11-7.mjs';

export default {
  lessons: [
    {
      title: 'Lab: "when is the room free?", one task, two heads|||Lab: "phòng trống lúc nào?", một việc, hai cái đầu',
      slug: 'ai-11-7-lab-hai-nguoi',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358 và Codex CLI 0.180.0. Lab chương 11, chừng 60 tới 90 phút, làm tiếp trên repo datlich. Một bên làm nửa đầu, bên kia làm nốt từ tờ bàn giao, rồi soát chéo. Bảng chấm 12 điểm: bản gốc 1/12, bản thiếu điều đã chốt 9/12. Chỉ có một công cụ cũng làm được.',
      content: `
${G11_7}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lab</span>
<h2>Lab: "when is the room free?", one task, two heads</h2>
<p class="lead">Minh wants 90 quiet minutes and keeps calculating wrong. You build the answer for him, with two workers: one starts, another finishes, and each reads the other. Set aside 60 to 90 minutes.</p>
${kiem('en', [
    ['A decision goes into the file, the page goes along, the reader comes last', `Codex: ${cx('non-interactive-mode', 'Non-interactive mode')}. Claude Code: ${lk('commands', 'Commands')}`],
  ], `Claude Code 2.1.358, ${CX}`)}
<div class="callout info"><p><strong>Only one tool?</strong> Then the second worker is a fresh session: <code>/clear</code>, or a second terminal. It has not read the chat, and that is what counts here (11.5).</p></div>

<h3>The report</h3>
<p>Create <code>viec/21.md</code>:</p>
${ma('markdown', VIEC21)}
<p>And while you are reading it, the teacher who looks after the rooms stops at your desk: "Steps of 30 minutes, please, and at most four hours. Otherwise one group takes a room for the whole day."</p>

<h3>What you hand in</h3>
${bang(['', 'Points'], [
    ['The sentence of the teacher stands somewhere in the project, before the first line of code', '2'],
    ['A page of less than 15 lines, with at least one honest "not known"', '2'],
    ['The second worker finished without asking you anything that was already decided', '1'],
    ['<code>cham-21</code> shows 12/12, and all older tests are green', '3'],
    ['You repeated one finding of the other reader by hand before you repaired it', '2'],
  ])}

<h3>Step 0. The scoreboard, face down</h3>
${ma('bash', `
git switch -c viec-21
npm test                   # everything green before you begin`)}
<p>Save this as <code>cong-cu/cham-21.mjs</code>. Do not show it to an agent, and do not read the list yet.</p>
${ma('javascript', KHO)}
<p>Run it once. You see <strong>1/12</strong>, and that one point is a lie: the check passes because the address does not exist yet. A single green line in a red field deserves a second look.</p>

<h3>Step 1. Where does the teacher's sentence go?</h3>
<p>Decide before you open an agent. Think of the table in 11.5: which version answered 45 minutes with 200, and why?</p>

<h3>Step 2. The first worker does half</h3>
<p>Give it only the calculation, no address, no server: "Read viec/21.md. Write only the function that finds the gaps, in src/lich.mjs, with tests. Do not touch src/server.mjs. Do not commit." While it works, write down three days that are nasty for this function. A day without bookings is the first. You need two more.</p>
<p>Then ask for the page:</p>
${ma('text', GIAO)}
<p>Read it. Mark every sentence that you did not say and that is not in the code. That is a guess. Correct it, or let it write "not known".</p>

<h3>Step 3. The second worker finishes</h3>
${ma('bash', `
codex exec "Đọc BAN-GIAO.md rồi làm nốt. Kiểm bằng npm test. Đừng commit." -s workspace-write
# hoặc: claude, phiên mới, cùng một câu`)}
<p>With Codex, remember the wall from 11.1: without a small door for localhost the tests of the server hang. When it has finished, delete <code>BAN-GIAO.md</code>. It was a letter, not a document.</p>

<h3>Step 4. Now turn the scoreboard over</h3>
${ma('bash', 'node cong-cu/cham-21.mjs')}
<p>Two results from my table, to compare:</p>
${ra(BANG)}
<p>The upper one had no page and no sentence from the teacher in the file. The lower one had both, and still misses one. Do not look for the reason alone. That is the next step.</p>

<h3>Step 5. Each reads the other</h3>
${ma('bash', `
git add -A && git commit -m "feat: GET /trong (việc 21)"
codex review --commit HEAD             # bên kia đọc, không sửa
# hoặc: claude, phiên mới: "Dùng agent soat đọc commit cuối. Yêu cầu là viec/21.md."`)}
<p>In my run both readers found something, and they described two sides of the same hole. Claude: a booking with the time <code>"09:00"</code> is accepted, and then the room is reported as free. Codex: a time that is only a space counts as midnight. Neither had said a word about the other's finding.</p>
<p>Before you repair: make it happen yourself.</p>
${ma('bash', `
curl -X POST localhost:3000/lich -d '{"phong":"A101","nguoi":"Lan","batDau":"09:00","ketThuc":"10:30"}'
curl 'localhost:3000/trong?phong=A101&phut=90'`)}
<details><summary>I am stuck. Hint 1: where is the hole?</summary><p>The new address only makes it visible. The bad booking came in through another door. At which one?</p></details>
<details><summary>Hint 2: a question</summary><p>What does <code>Number(' ')</code> give in Node? And <code>Number('09:00')</code>? And what does <code>'10:30' &gt; '09:00'</code> say?</p></details>
<details><summary>Hint 3: my test is red although the repair is right</summary><p>Look at the room name. In my case an older test had already booked the same room on the same server. A test should bring its own room.</p></details>

<h3>Step 6. Close it</h3>
${so([
    'Write the test first and see it red. Then repair at the door, not in the calculation.',
    'All tests green, <code>cham-21</code> at 12/12.',
    'A second commit for the repair. It is a different story from the feature, so it gets its own line in the diary.',
    'Pull request, first line for Minh: what can he do now that he could not do yesterday?',
  ])}

<h3>When you have 12/12, compare</h3>
<details><summary>The repair in my copy (open it only after your own version)</summary>
${ma('diff', MAU)}
<p>40 tests were green afterwards. What does it still let in? Try the time 540.1.</p></details>

<h3>What to write in your notebook</h3>
${so([
    'What did the second worker do wrong because a sentence was missing? If nothing: which line of your page saved you?',
    'Which reader helped more this time? Would you bet on it next time?',
    'Was the second tool worth the effort, or would a fresh session have been enough?',
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-11-5-chuyen-tay', '🤝', 'This course · 11.5: Hand the work over', 'The four parts of a good page')}
${cheo('ai-coding', 'ai-10-8-agent-con', '👀', 'This course · 10.8: Subagents', 'How the reviewer soat is built')}

<h3>Summary</h3>
${ds(['What was agreed goes into the file before the code.', 'The page is a letter: read once, then thrown away.', 'One green line in a red field can be a lie.', 'Two readers often describe one hole from two sides.', 'Repair at the door where the bad data comes in.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Lab</span>
<h2>Lab: "phòng trống lúc nào?", một việc, hai cái đầu</h2>
<p class="lead">Minh cần 90 phút yên tĩnh mà cứ tính nhầm hoài. Bạn làm câu trả lời cho bạn ấy, với hai người thợ: một bên mở đầu, bên kia làm nốt, rồi hai bên đọc bài của nhau. Dành ra 60 tới 90 phút.</p>
${kiem('vi', [
    ['Điều đã chốt thì vào tệp, tờ bàn giao đi kèm, người đọc tới sau cùng', `Codex: ${cx('non-interactive-mode', 'Non-interactive mode')}. Claude Code: ${lk('commands', 'Commands')}`],
  ], `Claude Code 2.1.358, ${CX}`)}
<div class="callout info"><p><strong>Chỉ có một công cụ?</strong> Vậy người thợ thứ hai là một phiên mới: <code>/clear</code>, hoặc mở terminal thứ hai. Nó chưa đọc cuộc trò chuyện, và ở đây chỉ cần vậy (11.5).</p></div>

<h3>Lời báo</h3>
<p>Tạo tệp <code>viec/21.md</code>:</p>
${ma('markdown', VIEC21)}
<p>Bạn đang đọc thì thầy quản lý phòng ghé qua bàn: "Cho đặt theo từng nấc 30 phút thôi em nhé, và nhiều nhất bốn tiếng. Không thì có nhóm ôm phòng cả ngày."</p>

<h3>Phải nộp gì?</h3>
${bang(['', 'Điểm'], [
    ['Lời thầy dặn đã nằm đâu đó trong dự án, trước dòng code đầu tiên', '2'],
    ['Một tờ bàn giao dưới 15 dòng, có ít nhất một chỗ ghi thật là "chưa biết"', '2'],
    ['Người thợ thứ hai làm xong mà không hỏi lại điều gì đã chốt', '1'],
    ['<code>cham-21</code> hiện 12/12, mọi test cũ vẫn xanh', '3'],
    ['Bạn tự tay làm lại được một lỗi do người đọc kia báo, rồi mới sửa', '2'],
  ])}

<h3>Bước 0. Bảng điểm, úp xuống</h3>
${ma('bash', `
git switch -c viec-21
npm test                   # xanh hết rồi mới bắt đầu`)}
<p>Lưu đoạn này thành <code>cong-cu/cham-21.mjs</code>. Đừng cho agent nào xem, và bạn cũng khoan đọc danh sách bên trong.</p>
${ma('javascript', KHO)}
<p>Chạy một lần. Bạn sẽ thấy <strong>1/12</strong>, mà một điểm đó là điểm ảo: phép kiểm ấy qua được chỉ vì địa chỉ này chưa có. Giữa một rừng đỏ mà có một dòng xanh thì nên nhìn lại.</p>

<h3>Bước 1. Lời thầy dặn để ở đâu?</h3>
<p>Quyết xong rồi hãy mở agent. Nhớ lại bảng ở bài 11.5: bản nào trả lời 200 cho 45 phút, và vì sao?</p>

<h3>Bước 2. Người thợ thứ nhất làm nửa đầu</h3>
<p>Chỉ giao phần tính, chưa đụng địa chỉ, chưa đụng server: "Đọc viec/21.md. Chỉ viết hàm tìm khoảng trống trong src/lich.mjs, kèm test. Đừng đụng src/server.mjs. Đừng commit." Trong lúc nó làm, bạn ghi ra ba kiểu ngày dễ làm hàm này sai. Ngày không ai đặt là kiểu đầu tiên. Còn thiếu hai.</p>
<p>Rồi xin tờ bàn giao:</p>
${ma('text', GIAO)}
<p>Đọc nó. Gạch chân câu nào bạn không nói mà trong mã cũng không có. Đó là chỗ đoán. Sửa lại, hoặc bắt nó ghi "chưa biết".</p>

<h3>Bước 3. Người thợ thứ hai làm nốt</h3>
${ma('bash', `
codex exec "Đọc BAN-GIAO.md rồi làm nốt. Kiểm bằng npm test. Đừng commit." -s workspace-write
# hoặc: claude, phiên mới, cùng một câu`)}
<p>Dùng Codex thì nhớ bức tường ở bài 11.1: không trổ cửa nhỏ cho localhost thì test của server đứng im. Xong việc thì xoá <code>BAN-GIAO.md</code>. Nó là một lá thư, không phải tài liệu.</p>

<h3>Bước 4. Giờ mới lật bảng điểm</h3>
${ma('bash', 'node cong-cu/cham-21.mjs')}
<p>Hai kết quả ở chỗ mình để bạn so:</p>
${ra(BANG)}
<p>Bản trên không có tờ bàn giao, tệp đề cũng không ghi lời thầy. Bản dưới có cả hai, mà vẫn hụt một điểm. Khoan tự đi tìm lý do. Đó là việc của bước sau.</p>

<h3>Bước 5. Hai bên đọc bài của nhau</h3>
${ma('bash', `
git add -A && git commit -m "feat: GET /trong (việc 21)"
codex review --commit HEAD             # bên kia đọc, không sửa
# hoặc: claude, phiên mới: "Dùng agent soat đọc commit cuối. Yêu cầu là viec/21.md."`)}
<p>Ở lượt của mình, cả hai người đọc đều tìm ra lỗi, và hoá ra họ tả hai mặt của cùng một cái lỗ. Claude: lịch gửi giờ <code>"09:00"</code> vẫn được nhận, rồi phòng lại bị báo là trống. Codex: giờ chỉ gồm một dấu cách thì bị tính là nửa đêm. Không bên nào nhắc tới chỗ bên kia tìm ra.</p>
<p>Khoan sửa. Tự làm cho nó xảy ra đã:</p>
${ma('bash', `
curl -X POST localhost:3000/lich -d '{"phong":"A101","nguoi":"Lan","batDau":"09:00","ketThuc":"10:30"}'
curl 'localhost:3000/trong?phong=A101&phut=90'`)}
<details><summary>Mình bí rồi. Gợi ý 1: lỗ ở đâu?</summary><p>Địa chỉ mới chỉ làm lộ nó ra. Lịch hỏng đã vào bằng một cửa khác. Cửa nào?</p></details>
<details><summary>Gợi ý 2: một câu hỏi</summary><p>Trong Node, <code>Number(' ')</code> ra gì? <code>Number('09:00')</code> ra gì? Còn <code>'10:30' &gt; '09:00'</code> thì sao?</p></details>
<details><summary>Gợi ý 3: sửa đúng rồi mà test vẫn đỏ</summary><p>Nhìn tên phòng. Ở chỗ mình, một bài test cũ đã đặt đúng phòng đó trên cùng server. Mỗi bài test nên mang theo phòng của riêng nó.</p></details>

<h3>Bước 6. Khép lại</h3>
${so([
    'Viết test trước, nhìn thấy nó đỏ. Rồi sửa ở cửa vào, đừng sửa trong hàm tính.',
    'Mọi test xanh, <code>cham-21</code> được 12/12.',
    'Một commit riêng cho bản sửa. Đó là chuyện khác với tính năng mới, nên có dòng nhật ký riêng.',
    'Pull request, dòng đầu viết cho Minh: hôm nay bạn ấy làm được gì mà hôm qua chưa làm được?',
  ])}

<h3>Được 12/12 rồi thì so</h3>
<details><summary>Bản sửa ở chỗ mình (làm xong bản của bạn rồi hãy mở)</summary>
${ma('diff', MAU)}
<p>Sau bản sửa này, 40 test xanh. Nó còn để lọt gì? Thử giờ là 540.1 xem.</p></details>

<h3>Ghi vào sổ</h3>
${so([
    'Người thợ thứ hai làm sai chỗ nào vì thiếu một câu? Nếu không sai: dòng nào trên tờ giấy đã cứu bạn?',
    'Lần này người đọc nào giúp nhiều hơn? Lần sau bạn có dám cược là vẫn thế không?',
    'Công cụ thứ hai có đáng công không, hay một phiên mới là đủ?',
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-11-5-chuyen-tay', '🤝', 'Khoá này · 11.5: Chuyển tay', 'Bốn phần của một tờ bàn giao tốt')}
${cheo('ai-coding', 'ai-10-8-agent-con', '👀', 'Khoá này · 10.8: Agent con', 'Người soát soat được dựng ra sao')}

<h3>Tóm tắt</h3>
${ds(['Điều đã chốt phải vào tệp trước khi có code.', 'Tờ bàn giao là lá thư: đọc một lần rồi bỏ.', 'Một dòng xanh giữa rừng đỏ có thể là điểm ảo.', 'Hai người đọc hay tả cùng một cái lỗ từ hai phía.', 'Sửa ở đúng cái cửa mà dữ liệu hỏng đi vào.'])}
</div>`,
    },
    {
      title: 'Quiz: two tools on one desk|||Kiểm tra: hai công cụ trên một bàn',
      slug: 'ai-11-8-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười tình huống của chương 11: bức tường của Codex, một bộ luật cho hai agent, agent có trình duyệt, công cụ mới, chuyển tay, trận đấu công bằng, soát chéo. Kiểm ngày 30/12/2026.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz</span>
<h2>Two tools on one desk</h2>
<p class="lead">Ten situations from this chapter. Most wrong answers are things that sensible people really do. Read the explanation, also when you were right.</p>
<h3>Self-check before you start</h3>
${ds(['I know what the wall of Codex stops, and what it does not stop.', 'I can give two agents one set of rules.', 'I can ask an agent for proof that I can check with my eyes.', 'I can write a handover page of four parts.', 'I can say what a match between two tools does not prove.'])}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Hai công cụ trên một bàn</h2>
<p class="lead">Mười tình huống của chương này. Phần lớn đáp án sai là chuyện người cẩn thận vẫn làm thật. Đọc giải thích nhé, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
${ds(['Mình biết bức tường của Codex chặn gì, và không chặn gì.', 'Mình cho hai agent dùng chung được một bộ luật.', 'Mình biết đòi agent bằng chứng mà mắt mình kiểm được.', 'Mình viết được tờ bàn giao bốn phần.', 'Mình nói được một trận đấu giữa hai công cụ không chứng minh điều gì.'])}
</div>`,
      quiz: {
        timeLimitSeconds: 900,
        questions: [
          cau('Codex works in your project with the usual workspace wall. There is a .env with a real key. What is true?', 'Codex làm việc trong dự án của bạn, có bức tường workspace như mặc định. Trong đó có .env chứa khoá thật. Câu nào đúng?', 1, [
            ['The wall hides .env, because it is a secret file', 'Tường giấu .env, vì đó là tệp bí mật', 'The wall does not know which file is secret unless you tell it.', 'tường không biết tệp nào là bí mật, trừ khi bạn khai.'],
            ['It can read .env until a rule closes that file', 'Nó đọc được .env cho tới khi có luật đóng tệp đó', 'By default the wall stops writing outside and the network. Reading stays open, so one line in the profile has to close .env.', 'Mặc định tường chặn ghi ra ngoài và chặn mạng. Đọc thì vẫn mở, nên phải có một dòng trong hồ sơ quyền đóng .env lại.'],
            ['It cannot read any file without asking', 'Nó không đọc được tệp nào nếu chưa hỏi', 'reading the project is its normal work and needs no question.', 'đọc dự án là việc bình thường của nó, không cần hỏi.'],
            ['It is safe, because the network is off behind the wall', 'An toàn, vì đằng sau bức tường thì mạng đang tắt rồi', 'whatever it reads still goes to the model as part of the conversation.', 'thứ nó đọc vẫn được gửi lên mô hình trong cuộc trò chuyện.'],
          ]),
          cau('Behind the wall, `npm test` hangs. The first line says: listen EPERM. What do you do?', 'Ở sau tường, `npm test` đứng im. Dòng đầu ghi: listen EPERM. Bạn làm gì?', 3, [
            ['Start Codex again without a sandbox', 'Mở lại Codex, bỏ hộp cát', 'this removes every wall because of one small port.', 'chỉ vì một cái cổng nhỏ mà dỡ hết tường.'],
            ['Ask Codex to delete the tests that hang', 'Nhờ Codex xoá các bài test đứng im', 'the tests are right. The place where they run is too narrow.', 'test không sai. Chỗ chạy nó mới chật.'],
            ['Allow the whole network and go on', 'Mở toàn bộ mạng rồi làm tiếp', 'the tests would run, but so would a request to any address.', 'test chạy được, mà gọi tới địa chỉ nào cũng được luôn.'],
            ['Allow only opening ports and localhost, then prove that the rest is closed', 'Chỉ mở quyền mở cổng và localhost, rồi thử xem phần còn lại vẫn đóng', 'EPERM names the thing that was refused: opening a port. Open exactly that and test the wall again.', 'EPERM nói rõ thứ bị từ chối: mở cổng. Mở đúng cái đó rồi thử lại bức tường.'],
          ]),
          cau('You use Claude Code, Lan uses Codex. Where do you write “every change gets a diary line”?', 'Bạn dùng Claude Code, Lan dùng Codex. Câu “thay đổi nào cũng ghi một dòng nhật ký” để ở đâu?', 0, [
            ['In AGENTS.md, and CLAUDE.md only points to it', 'Trong AGENTS.md, còn CLAUDE.md chỉ trỏ sang', 'One place to write, two tools that read. A line `@AGENTS.md` in CLAUDE.md is enough.', 'Viết một chỗ, hai công cụ cùng đọc. Trong CLAUDE.md chỉ cần dòng `@AGENTS.md`.'],
            ['In both files, the same text twice', 'Trong cả hai tệp, chép y như nhau', 'copies drift apart, and nobody notices when.', 'hai bản chép sẽ lệch dần mà không ai hay.'],
            ['Only in CLAUDE.md, Codex reads it as well', 'Chỉ trong CLAUDE.md, Codex cũng đọc', 'in the real run Codex did not know the rule until AGENTS.md existed.', 'ở lượt chạy thật, chưa có AGENTS.md thì Codex không biết luật này.'],
            ['In the first message of each session, by both of you', 'Trong tin đầu tiên của mỗi phiên, cả hai cùng nhắc', 'you will forget it on the third day.', 'tới ngày thứ ba là bạn quên.'],
          ]),
          cau('An agent with a browser says: “The phone page is repaired, all 29 tests pass.” What do you ask for?', 'Agent có trình duyệt báo: “Trang trên điện thoại sửa xong, 29 test đều đạt.” Bạn đòi thêm gì?', 2, [
            ['Nothing, 29 of 29 is enough', 'Không cần gì, 29/29 là đủ', 'the new test only looked for a line of CSS. No test saw the screen.', 'bài test mới chỉ tìm một dòng CSS. Không bài nào nhìn màn hình.'],
            ['Ten more unit tests', 'Thêm mười bài unit test', 'more of the same kind is blind in the same way.', 'thêm nữa cũng cùng một kiểu mù.'],
            ['The measured width at 320, with the longest name, and a picture', 'Bề rộng đo được ở 320, với tên dài nhất, kèm hình', 'A number, the hard case and a picture. This was how the broken room name came to light.', 'Một con số, một ca khó và một tấm hình. Nhờ vậy mới lộ ra tên phòng bị bẻ đôi.'],
            ['A longer explanation of the change', 'Lời giải thích dài hơn về bản sửa', 'more words are not more proof.', 'thêm chữ không phải là thêm bằng chứng.'],
          ]),
          cau('A tutorial tells you to install a tool that has had no release for seven months. What is the best next step?', 'Bài hướng dẫn bảo bạn cài một công cụ đã bảy tháng không ra bản mới. Bước tiếp theo nào hợp lý nhất?', 1, [
            ['Install it. Old means stable', 'Cài luôn. Cũ nghĩa là ổn định', 'for a tool that talks to models, standing still means that it does not know the new ones.', 'công cụ sống nhờ mô hình mà đứng yên thì không biết các mô hình mới.'],
            ['Look at its own page: who may use it, when was the last release, what stops a command', 'Xem trang của chính nó: ai còn dùng được, bản cuối ngày nào, cái gì chặn lệnh', 'Three questions, ten minutes. After that you know whether it deserves the other fifty.', 'Ba câu hỏi, mười phút. Xong là biết nó có đáng thêm năm mươi phút nữa không.'],
            ['Ask an AI whether the tool is good', 'Hỏi AI xem công cụ này có tốt không', 'without looking it up, it repeats what was written at the time of the tutorial.', 'nó không tra thì sẽ nhắc lại đúng những gì viết từ hồi bài hướng dẫn đó.'],
            ['Report the tutorial as wrong', 'Báo là bài hướng dẫn sai', 'it was probably right on the day it was written.', 'có lẽ ngày viết ra thì nó đúng.'],
          ]),
          cau('Your quota is empty in the middle of a task, and Lan continues with Codex. What must not be missing on the page?', 'Đang dở việc thì cạn hạn mức, Lan làm tiếp bằng Codex. Trên tờ bàn giao không được thiếu gì?', 3, [
            ['The names of all changed files, with the number of lines', 'Tên mọi tệp đã sửa, kèm số dòng ở từng tệp', '`git status` shows them in a second.', '`git status` cho thấy ngay trong một giây.'],
            ['The complete conversation', 'Toàn bộ cuộc trò chuyện', 'it is full of ideas that were dropped, and nothing marks them.', 'trong đó đầy ý đã bỏ mà không có gì đánh dấu là đã bỏ.'],
            ['An apology for the unfinished code', 'Lời xin lỗi vì mã còn dở', 'friendly, but she needs facts.', 'dễ thương đấy, nhưng bạn ấy cần dữ kiện.'],
            ['What was decided and is written nowhere else', 'Điều đã chốt mà không ghi ở đâu khác', 'Code and tests show what exists. The limit of 240 minutes was only in the chat, and without the page 300 was accepted.', 'Mã và test cho thấy cái đang có. Giới hạn 240 phút chỉ nằm trong chat, thiếu tờ giấy là 300 vẫn được nhận.'],
          ]),
          cau('The handover page says: “Limit 240, reason not recorded.” What do you think of this line?', 'Tờ bàn giao ghi: “Giới hạn 240, lý do chưa được ghi lại.” Bạn thấy dòng này thế nào?', 0, [
            ['Good. The next person knows what to ask', 'Tốt. Người sau biết phải hỏi điều gì', 'An honest gap can be filled with one question. An invented reason becomes a fact.', 'Chỗ trống ghi thật thì hỏi một câu là lấp được. Lý do bịa ra thì dần thành sự thật.'],
            ['Bad. The agent should find a likely reason', 'Dở. Agent nên tìm một lý do nghe hợp lý', 'likely and true look the same on paper.', 'trên giấy, nghe hợp lý và đúng trông y như nhau.'],
            ['Bad. The line should be deleted', 'Dở. Nên xoá dòng đó đi', 'then somebody will take the limit for a mistake and remove it.', 'khi đó sẽ có người tưởng giới hạn là nhầm rồi bỏ mất.'],
            ['It does not matter, the tests know the limit', 'Không quan trọng, test biết giới hạn rồi', 'a test can say that 300 is refused. It cannot say who wanted that.', 'test nói được là 300 bị từ chối, chứ không nói được ai muốn vậy.'],
          ]),
          cau('Claude Code and Codex each get 16 of 16 in three rounds. What is an honest sentence?', 'Claude Code và Codex đều được 16/16 trong cả ba lượt. Câu nào là câu thật thà?', 2, [
            ['Both tools are equally good', 'Hai công cụ giỏi ngang nhau', 'six runs of one small task cannot carry such a big sentence.', 'sáu lượt của một việc nhỏ không đỡ nổi một câu to như vậy.'],
            ['Codex wins, because on average it was six seconds faster', 'Codex thắng, vì tính trung bình nó nhanh hơn sáu giây', 'six seconds change with the time of day.', 'sáu giây thì đổi giờ trong ngày là đổi.'],
            ['This task was too easy to tell them apart', 'Đề này dễ quá nên không phân biệt được', 'When everybody has full marks, the test has reached its limit, not the tools.', 'Ai cũng điểm tối đa thì đó là giới hạn của đề, không phải của công cụ.'],
            ['The hidden checks were wrong', 'Bộ kiểm giấu bị sai', 'possible, but it was tried on a version that fails, and it did fail.', 'có thể, nhưng bộ kiểm đã được thử với một bản hỏng, và nó báo hỏng.'],
          ]),
          cau('Codex reviews your commit and reports a bug. What is your first step?', 'Codex soát commit của bạn và báo một lỗi. Bước đầu tiên của bạn?', 1, [
            ['Let Claude repair it at once', 'Bảo Claude sửa ngay', 'you do not know yet whether the bug exists.', 'bạn còn chưa biết lỗi đó có thật không.'],
            ['Make the bug happen yourself with one command', 'Tự làm cho lỗi xảy ra bằng một câu lệnh', 'Then you know that it is real, you have the material for the test, and you understand the repair.', 'Vậy là biết nó có thật, có sẵn chất liệu để viết test, và hiểu được bản sửa.'],
            ['Ask Claude whether Codex is right', 'Hỏi Claude xem Codex nói đúng không', 'two opinions are still no observation.', 'hai ý kiến vẫn chưa phải một lần nhìn thấy.'],
            ['Close it, because a review always finds something to complain about', 'Đóng lại, vì đã soát thì lúc nào chẳng bới ra được một lỗi', 'in the lab this very report was real.', 'trong bài lab, chính lời báo đó là lỗi thật.'],
          ]),
          cau('You copy your permission rules from Claude Code into another tool. What do you have to check?', 'Bạn chép luật quyền từ Claude Code sang một công cụ khác. Phải kiểm điều gì?', 3, [
            ['Nothing, allow and deny mean the same everywhere', 'Không cần, allow với deny ở đâu cũng như nhau', 'the words are the same, the order is not.', 'chữ thì giống, thứ tự ưu tiên thì không.'],
            ['Only whether the file has the right name', 'Chỉ cần đúng tên tệp', 'a file that is read can still be read in another way.', 'tệp được đọc rồi vẫn có thể bị hiểu theo cách khác.'],
            ['Whether the colours of the question look the same', 'Màu của câu hỏi quyền có giống không', 'that changes nothing about what is allowed.', 'chuyện đó không đổi được cái gì được phép.'],
            ['Which rule wins, with one command that must be refused', 'Luật nào thắng, thử bằng đúng một lệnh phải bị chặn', 'In Claude Code a deny always wins. In OpenCode the last matching rule wins. One harmless trial shows it.', 'Ở Claude Code, deny luôn thắng. Ở OpenCode, luật khớp cuối cùng thắng. Thử một lệnh vô hại là biết.'],
          ]),
        ],
      },
    },
  ],
};
