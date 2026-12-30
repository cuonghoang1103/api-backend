/**
 * Chương 10, bài 11 tới 14 (khoá ai-coding): chọn mô hình và mức nghĩ, các nơi dùng Claude và học không giao não, lab chương, quiz chương.
 * Kiểm 30/12/2026 với Claude Code 2.1.358, tài liệu code.claude.com và support.claude.com cùng ngày.
 * 10.11: hai bảng số là các lượt chạy THẬT với repo datlich, mỗi kiểu một lượt; điểm do cong-cu/thu-kho.mjs chấm (cùng chín đầu vào với bài lab).
 * 10.12: hai đoạn trả lời của Claude là lượt thật (sonnet). Phần web, desktop, điện thoại: theo tài liệu, CHƯA bấm thử, bài ghi rõ.
 * 10.13: thu-kho.mjs, test treo, lời giải tham khảo: đã chạy thật trên repo datlich.
 * Không ghi giá, hạn mức, tên phiên bản mô hình ở đây.
 */
import { labEmbed } from '../../_labs.mjs';
import { bang, cheo, ds, hoi, kiem, lk, ma, ngoai, ra, so } from './_ch10.mjs';

const HOC = `
# Mình đang học
- Mặc định chỉ gợi ý, mỗi lần một bậc: khái niệm, rồi một câu hỏi dẫn, rồi ví dụ khác đề.
  Không viết hay sửa tệp bài làm.
- Chưa thấy mình đã thử gì thì hỏi mình đang nghĩ gì trước.
- Chỉ đưa lời giải khi mình viết đúng câu: "cho mình xem lời giải".
- Khi mình nói "chấm giúp": chỉ ra chỗ nào sai, không nói sửa thế nào, rồi hỏi lại một câu.`;
const KHO = `
// node cong-cu/thu-kho.mjs : gửi chín thứ khó chịu, xem server có sống không.
// Mỗi thứ một server mới. Đạt nghĩa là: server còn chạy VÀ trang chủ còn mở được.
import { spawn } from 'node:child_process';
const lich = (them) => JSON.stringify({ phong: 'B1', nguoi: 'x', batDau: 700, ketThuc: 760, ...them });
const LA = { toString: 1 };           // một ô không đổi ra chữ được
const TUI = {
  'null': 'null', 'một con số': '5', 'một chữ': '"a"', 'true': 'true',
  'mảng rỗng': '[]', 'không gửi gì': '',
  'phòng là đối tượng': lich({ phong: LA }),
  'người đặt là đối tượng': lich({ nguoi: LA }),
  'giờ là đối tượng': lich({ batDau: LA }),
};
let cong = 4300 + (process.pid % 1000), dat = 0;
for (const [ten, than] of Object.entries(TUI)) {
  const env = { ...process.env, PORT: String(++cong) };
  const may = spawn(process.execPath, ['src/server.mjs'], { env, stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((xong) => may.stdout.once('data', xong));
  const goi = (duong, body) => fetch(\`http://localhost:\${cong}\${duong}\`,
    { method: body === undefined ? 'GET' : 'POST', body, signal: AbortSignal.timeout(2000) })
    .then((r) => r.status, () => 'mất');
  await goi('/lich', lich({ phong: 'A101' }));   // một lịch đã có sẵn
  const gui = await goi('/lich', than), trang = await goi('/');
  const ok = may.exitCode === null && trang === 200;
  if (ok) dat += 1;
  console.log(ok ? 'đạt ' : 'HỎNG', ten.padEnd(24), 'gửi:', gui, ' trang chủ:', trang);
  may.kill();
}
console.log(\`\${dat}/9\`);
process.exit(dat === 9 ? 0 : 1);`;
const VIEC12 = `
# Thỉnh thoảng cả trang chết, phải nhờ người chạy lại
Người báo: Lan, lớp trưởng
Trạng thái: mở

Hôm qua có bạn thử gửi lịch từ một trang tự viết. Trang của bạn ấy gửi lên đúng một chữ \`null\`.
Sau đó không ai vào datlich được nữa, lịch cả ngày mất hết.`;
const MAU = `
+// null, một con số, hay một ô lại chứa đối tượng: đều là JSON đúng, nhưng không phải một lịch.
+const laLich = (x) => typeof x === 'object' && x !== null
+  && Object.values(x).every((o) => typeof o !== 'object');
…
+      if (!laLich(moi)) return traJson(res, 400, { loi: 'Đây không phải một lịch' });
       if (!(moi.ketThuc > moi.batDau)) return traJson(res, 400, …`;
const TESTDO = `
test('gửi đúng chữ null → 400, và trang chủ vẫn mở được', async () => {
  const r = await fetch(goc + '/lich', { method: 'POST', body: 'null', signal: AbortSignal.timeout(2000) });
  assert.equal(r.status, 400);
  assert.equal((await fetch(goc + '/')).status, 200);
});`;
const TRUOC = `
HỎNG null                     gửi: mất  trang chủ: mất
đạt  một con số               gửi: 400  trang chủ: 200
…
HỎNG người đặt là đối tượng   gửi: 201  trang chủ: mất
HỎNG giờ là đối tượng         gửi: mất  trang chủ: mất
5/9`;

import G10_11 from './giang/aic-10-11.mjs';
import G10_12 from './giang/aic-10-12.mjs';
import G10_13 from './giang/aic-10-13.mjs';

export default {
  lessons: [
    {
      title: 'Model, effort and /usage: spend your quota where it counts|||Mô hình, mức nghĩ và /usage: tiêu hạn mức cho đáng',
      slug: 'ai-10-11-model-effort',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: giao cùng một việc nhỏ ở hai mức nghĩ rồi so hai bản sửa. Đo thật: việc rõ ràng thì năm kiểu chạy ra đúng cùng một đoạn mã; việc có góc khuất thì khác hẳn, nhưng thứ kéo điểm lên mạnh nhất lại là một câu nói rõ cách kiểm.',
      content: `
${G10_11}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Claude Code</span>
<h2>Model, effort and /usage: spend your quota where it counts</h2>
<p class="lead">Claude Code lets you choose who does the work and how long they think about it. Most people turn both to the maximum and then wonder where the quota went. Your ten-minute mission: give one small task to a low and to a high setting, and put the two diffs side by side.</p>
${kiem('en', [
    ['Clear task: a light setting. Hidden corners: a higher one', `Names and levels on offer: ${lk('model-config', 'Model configuration')}`],
    ['Every step sends the whole conversation again', `What /usage shows: ${lk('costs', 'Manage costs')}`],
    ['A sentence about "how I will check it" beats a bigger model', 'Prices, plans and limits: only in lesson 12.2, with a date'],
  ])}

<h3>Goals</h3>
${ds(['Read which model and effort you are running, and change both.', 'Match the setting to the task, from real measurements.', 'Read /usage and find what eats your quota.', 'Know what to do when a limit is reached.'])}

<h3>Step 1. Who is working right now?</h3>
<p><code>/status</code> tells you. <code>/model</code> opens the list. You choose by a short name, and the short name always points to a recent version, so your habits survive the next release:</p>
${bang(['Short name', 'Good for'], [
    ['<code>haiku</code>', 'quick, simple jobs: rename, summarise, look something up'],
    ['<code>sonnet</code>', 'lighter coding work with a clear edge'],
    ['<code>opus</code>', 'the starting point for most coding'],
    ['<code>fable</code>', 'the longest and hardest work. Never the default, and depending on your plan it may cost extra'],
    ['<code>opusplan</code>', 'opus while planning, sonnet while building'],
  ])}
<p>In the list, <code>Enter</code> saves your choice as the default, and <code>s</code> uses it for this session only. That one letter saves a lot of "why is it so slow today".</p>

<h3>Step 2. How long should it think?</h3>
<p>The second control is <strong>effort</strong>. Type <code>/effort</code> and a slider appears.</p>
${bang(['Level', 'When'], [
    ['<code>low</code>', 'quick exchanges, renaming, small edits you can check at a glance'],
    ['<code>medium</code>', 'everyday work with a clear scope'],
    ['<code>high</code>', 'edge cases, old code, bugs that need checking'],
    ['<code>xhigh</code>, <code>max</code>', 'the hard one that you will leave alone for a while. More thinking is not always better'],
  ])}
<p>For one single message you can write <code>ultrathink</code> in it. "Think harder" is only an ordinary sentence. An agent file or a skill can carry its own <code>model:</code> and <code>effort:</code>, so your reviewer from lesson 10.8 can be set apart from your main session.</p>

<h3>Step 3. A small task, five settings</h3>
<p>The task: "Add GET /khoe that returns {"ok":true}, with one test." Guess first. How different will the results be?</p>
${bang(['One run each', 'Time', 'Tests', 'The code in server.mjs'], [
    ['haiku, medium', '14.7 s', '28 green', 'three lines'],
    ['sonnet, low', '18.2 s', '28 green', 'the same three lines'],
    ['sonnet, medium', '16.0 s', '28 green', 'the same three lines'],
    ['sonnet, high', '15.2 s', '28 green', 'the same three lines'],
    ['opus, medium', '14.5 s', '28 green', 'the same three lines'],
  ])}
<p>Letter for letter the same. The only thing that differed was the bill, because a token of a strong model costs more. For a clear task, the light setting is not a compromise. It is simply the right one.</p>

<h3>Step 4. A task with hidden corners</h3>
<p>Now a real bug report, <code>viec/12.md</code>: "sometimes the whole site dies". It has one clue in it. You will solve it yourself in lab 10.13, so here I only tell you the score. A small script sends nine nasty requests and counts how many the server survives. The old code survives 5.</p>
${bang(['One run each', 'Survived', 'Time'], [
    ['haiku, medium, "do task 12"', '6 of 9', '172 s'],
    ['sonnet, low, "do task 12"', '8 of 9', '159 s'],
    ['sonnet, high, "do task 12"', '<strong>9 of 9</strong>', '141 s'],
    ['sonnet, <strong>low</strong>, and a clear request', '<strong>9 of 9</strong>', '<strong>70 s</strong>'],
  ])}
<p>All four said "done, tests are green", and all four told the truth about their own tests. So a harder task does deserve more thinking. But look at the last row. The clear request was this:</p>
${ra(`
Work on viec/12.md. "Right" means: no request can kill the server, and the home page
still opens afterwards. Before you change anything, think of eight nasty things people
could send, try each one, and show me a before/after table. Run npm test. Do not commit.`)}
<p>Same light setting, best score, half the time. <strong>Write down what "right" means first. Raise the effort second. Take a bigger model third.</strong></p>
<p>One honest warning: this is one run per row. The next run may score differently. The order of the three steps is what I would keep.</p>

<h3>Step 5. Open /usage</h3>
<p>This is the screen that tells you where it all went. An example from the official documentation:</p>
${ra(`
Prompt cache (main):  14 requests · 91% of input tokens from cache · 2 misses …
25%  Trim ~/code/api/CLAUDE.md · 49k tokens per request
40%  Switch from max to high effort · /effort high`)}
${ds([
    '<strong>From cache</strong>: the part of the conversation that did not have to be read again at full price. A high number is good.',
    '<strong>Misses</strong>: the times it had to be read again. The usual causes: you were away for long, you changed the model, or you changed the effort.',
    '<strong>The rows with a percent sign</strong>: advice. The number is the share of your usage that the row talks about, not what you will save.',
    '<strong>Your plan</strong>: with a subscription you see bars for the session and the week. The dollar figure is an estimate, not your bill.',
  ])}
<p><code>d</code> and <code>w</code> switch between a day and a week. The numbers only cover this computer.</p>

<h3>Do not change horses in midstream</h3>
<p>"This next bit is easy, I will switch to a light model for it." It sounds thrifty. But the new model has an empty cache, so it reads your whole hour of conversation at full price, and then you switch back and it happens again. Change model and effort <strong>between tasks</strong>, right after <code>/clear</code>. For a tiny side job, open a new session or use an agent with its own light model.</p>

<h3>What saves the most</h3>
${so([
    '<code>/clear</code> between two tasks. Old talk is paid for with every step.',
    'Ask for the lines that decide the next step, not for the whole log (lesson 10.5).',
    'Press <code>Esc</code> as soon as it walks the wrong way.',
    'Plan first when a task touches several files (lesson 10.3).',
    'Keep CLAUDE.md short and move recipes into skills (10.4 and 10.6).',
  ])}

<h3>You have reached your limit. What now?</h3>
${bang(['The message', 'What it means', 'What to do'], [
    ['session limit, weekly limit', 'shared by all models', 'Changing the model does not help. Commit, write down the next step, look at the reset time'],
    ['a limit with the name of one model', 'only that family', 'Take a model from another family with <code>/model</code>'],
  ])}
<p>An offer to continue with extra credits is a purchase. Read it as slowly as you read a permission question.</p>

<h3>Try it</h3>
${labEmbed('dev-lab', 'decide', 'effort', 'en', 'five tasks of one working day: which setting for each?')}

<h3>Exercises</h3>
${so([
    'Pick a small task. Run it with <code>claude --effort low</code> on one branch and <code>--effort high</code> on another. Compare the diffs before you compare the times.',
    'Take a request you sent yesterday and add two sentences: what "right" means, and how it will be checked.',
    'Open <code>/usage</code> at the end of the day and act on one row. Only one.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['A clear task of ten lines. Which setting?', 'Low effort or a light model. In our runs five settings wrote the same code.'],
    ['The result is wrong. What do you change first?', 'The request: say what right means and how it is checked. Then the effort, then the model.'],
    ['Why not switch models in the middle?', 'The new one has nothing in its cache and reads the whole conversation again at full price.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-5-ngu-canh', '🧳', 'This course · 10.5: The context window', 'Why every step sends everything again')}
${cheo('ai-coding', 'ai-8-2-chi-phi', '💸', 'This course · 8.2: Cost', 'The same thinking, for an app that you build yourself')}

<h3>Summary</h3>
${ds(['A clear task needs a light setting.', 'First say what right means, then raise the effort, then take a bigger model.', 'Change settings between tasks, not in the middle.', '/usage shows where it went. Fix one row at a time.', 'A session limit is shared by all models.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Claude Code</span>
<h2>Mô hình, mức nghĩ và /usage: tiêu hạn mức cho đáng</h2>
<p class="lead">Claude Code cho bạn chọn ai làm việc, và người đó được nghĩ bao lâu. Phần lớn chúng ta vặn cả hai lên hết cỡ rồi ngạc nhiên không hiểu hạn mức đi đâu. Nhiệm vụ mười phút: giao một việc nhỏ cho mức thấp và mức cao, rồi đặt hai bản sửa cạnh nhau.</p>
${kiem('vi', [
    ['Việc rõ ràng thì mức nhẹ. Việc có góc khuất thì mức cao hơn', `Tên và các mức đang có: ${lk('model-config', 'Model configuration')}`],
    ['Mỗi bước là gửi lại cả cuộc trò chuyện', `Màn hình /usage có gì: ${lk('costs', 'Manage costs')}`],
    ['Một câu "mình sẽ kiểm thế này" ăn đứt một mô hình to hơn', 'Giá, gói và hạn mức: chỉ nằm ở bài 12.2, có ghi ngày'],
  ])}

<h3>Mục tiêu</h3>
${ds(['Biết mình đang chạy mô hình nào, mức nào, và đổi được cả hai.', 'Chọn mức theo việc, dựa trên số đo thật.', 'Đọc /usage và tìm ra thứ đang ngốn hạn mức.', 'Biết làm gì khi chạm hạn mức.'])}

<h3>Bước 1. Ai đang làm việc đây?</h3>
<p>Gõ <code>/status</code> là biết. <code>/model</code> mở danh sách. Bạn chọn bằng tên ngắn, và tên ngắn luôn trỏ tới một bản còn mới, nên thói quen của bạn sống qua được lần ra mắt sau:</p>
${bang(['Tên ngắn', 'Hợp với'], [
    ['<code>haiku</code>', 'việc nhanh, đơn giản: đổi tên, tóm tắt, tra một thứ'],
    ['<code>sonnet</code>', 'việc lập trình nhẹ, ranh giới rõ'],
    ['<code>opus</code>', 'điểm khởi đầu cho phần lớn việc lập trình'],
    ['<code>fable</code>', 'việc dài nhất, khó nhất. Không bao giờ là mặc định, và tuỳ gói có thể tính tiền thêm'],
    ['<code>opusplan</code>', 'opus lúc lên kế hoạch, sonnet lúc bắt tay làm'],
  ])}
<p>Trong danh sách, <code>Enter</code> lưu lựa chọn làm mặc định, còn phím <code>s</code> chỉ dùng cho phiên này. Nhớ một chữ đó là đỡ được bao nhiêu lần "sao hôm nay nó chậm thế".</p>

<h3>Bước 2. Cho nó nghĩ bao lâu?</h3>
<p>Nút thứ hai là <strong>effort</strong>, mức nghĩ. Gõ <code>/effort</code> sẽ hiện một thanh trượt.</p>
${bang(['Mức', 'Khi nào'], [
    ['<code>low</code>', 'trao đổi nhanh, đổi tên, sửa nhỏ liếc cái là kiểm được'],
    ['<code>medium</code>', 'việc hằng ngày, phạm vi rõ'],
    ['<code>high</code>', 'trường hợp biên, mã cũ, lỗi cần kiểm chứng'],
    ['<code>xhigh</code>, <code>max</code>', 'bài khó mà bạn định để nó tự làm một lúc lâu. Nghĩ nhiều hơn không phải lúc nào cũng tốt hơn'],
  ])}
<p>Chỉ muốn nghĩ kỹ cho đúng một tin nhắn thì viết <code>ultrathink</code> vào đó. Còn "nghĩ kỹ vào nhé" chỉ là một câu bình thường. Tệp agent hay skill có thể mang <code>model:</code> và <code>effort:</code> riêng, nên người soát ở bài 10.8 có thể đặt khác với phiên chính.</p>

<h3>Bước 3. Một việc nhỏ, năm kiểu chạy</h3>
<p>Việc là: "Thêm GET /khoe trả về {"ok":true}, kèm một test." Đoán trước đi. Kết quả sẽ khác nhau cỡ nào?</p>
${bang(['Mỗi kiểu một lượt', 'Thời gian', 'Test', 'Đoạn mã trong server.mjs'], [
    ['haiku, medium', '14,7 giây', '28 xanh', 'ba dòng'],
    ['sonnet, low', '18,2 giây', '28 xanh', 'đúng ba dòng ấy'],
    ['sonnet, medium', '16,0 giây', '28 xanh', 'đúng ba dòng ấy'],
    ['sonnet, high', '15,2 giây', '28 xanh', 'đúng ba dòng ấy'],
    ['opus, medium', '14,5 giây', '28 xanh', 'đúng ba dòng ấy'],
  ])}
<p>Giống nhau từng chữ. Thứ duy nhất khác là hoá đơn, vì một token của mô hình mạnh thì đắt hơn. Với việc rõ ràng, mức nhẹ đâu phải chịu thiệt. Nó đơn giản là mức đúng.</p>

<h3>Bước 4. Một việc có góc khuất</h3>
<p>Giờ tới một báo lỗi thật, <code>viec/12.md</code>: "thỉnh thoảng cả trang chết". Trong đó có đúng một manh mối. Bạn sẽ tự giải nó ở lab 10.13, nên ở đây mình chỉ nói điểm. Một đoạn script gửi chín yêu cầu khó chịu rồi đếm xem máy chủ sống qua mấy cái. Bản cũ sống được 5.</p>
${bang(['Mỗi kiểu một lượt', 'Sống qua', 'Thời gian'], [
    ['haiku, medium, "làm việc 12"', '6 trên 9', '172 giây'],
    ['sonnet, low, "làm việc 12"', '8 trên 9', '159 giây'],
    ['sonnet, high, "làm việc 12"', '<strong>9 trên 9</strong>', '141 giây'],
    ['sonnet, <strong>low</strong>, lời giao rõ', '<strong>9 trên 9</strong>', '<strong>70 giây</strong>'],
  ])}
<p>Cả bốn đều nói "xong rồi, test xanh", và cả bốn nói thật về test của mình. Vậy việc khó đúng là đáng được nghĩ nhiều hơn. Nhưng nhìn dòng cuối đi. Lời giao rõ là thế này:</p>
${ra(`
Làm việc trong viec/12.md. Đúng nghĩa là: không yêu cầu nào làm server chết, và sau
yêu cầu đó trang chủ vẫn mở được. Trước khi sửa, nghĩ ra tám thứ khó chịu mà người ta
có thể gửi, chạy thử từng cái và cho mình xem bảng trước, sau. Chạy npm test. Chưa commit.`)}
<p>Vẫn mức nhẹ ấy, điểm cao nhất, thời gian một nửa. <strong>Viết ra thế nào là đúng trước. Nâng mức nghĩ sau. Đổi mô hình to hơn là bước thứ ba.</strong></p>
<p>Nói thật để bạn khỏi tin quá: mỗi dòng mới chạy một lượt, lượt sau điểm có thể khác. Thứ mình giữ lại là thứ tự của ba bước đó.</p>

<h3>Bước 5. Mở /usage ra xem</h3>
<p>Màn hình này cho biết mọi thứ đã đi đâu. Ví dụ lấy từ tài liệu chính thức:</p>
${ra(`
Prompt cache (main):  14 requests · 91% of input tokens from cache · 2 misses …
25%  Trim ~/code/api/CLAUDE.md · 49k tokens per request
40%  Switch from max to high effort · /effort high`)}
${ds([
    '<strong>From cache</strong>: phần trò chuyện không phải đọc lại với giá đầy đủ. Số này càng cao càng tốt.',
    '<strong>Misses</strong>: những lần phải đọc lại. Nguyên nhân hay gặp: bạn bỏ đi lâu, đổi mô hình, hoặc đổi mức nghĩ.',
    '<strong>Các dòng có phần trăm</strong>: lời khuyên. Con số là phần tiêu dùng mà dòng đó nói tới, không phải phần bạn sẽ tiết kiệm được.',
    '<strong>Gói của bạn</strong>: có gói thuê bao thì thấy thanh của phiên và của tuần. Số đô la chỉ là ước lượng, không phải hoá đơn.',
  ])}
<p>Phím <code>d</code> và <code>w</code> đổi giữa một ngày và một tuần. Số liệu chỉ tính trên máy này.</p>

<h3>Đừng đổi ngựa giữa dòng</h3>
<p>"Đoạn này dễ, đổi sang con nhẹ cho đỡ tốn." Nghe tiết kiệm đấy. Nhưng mô hình mới chưa có gì trong bộ đệm, nên nó đọc lại cả tiếng trò chuyện với giá đầy đủ, rồi lúc bạn đổi về thì lại thêm lần nữa. Đổi mô hình và mức nghĩ <strong>giữa hai việc</strong>, ngay sau <code>/clear</code>. Có việc bé chen ngang thì mở phiên mới, hoặc dùng một agent có mô hình nhẹ của riêng nó.</p>

<h3>Cái gì tiết kiệm nhiều nhất</h3>
${so([
    '<code>/clear</code> giữa hai việc. Chuyện cũ bị tính tiền ở từng bước.',
    'Xin những dòng giúp quyết bước sau, đừng xin cả màn hình log (bài 10.5).',
    'Thấy nó đi sai hướng là bấm <code>Esc</code> ngay.',
    'Việc đụng nhiều tệp thì lên kế hoạch trước (bài 10.3).',
    'Giữ CLAUDE.md ngắn, chuyển công thức sang skill (10.4 và 10.6).',
  ])}

<h3>Hết hạn mức rồi. Giờ sao?</h3>
${bang(['Thông báo', 'Nghĩa là', 'Làm gì'], [
    ['session limit, weekly limit', 'chung cho mọi mô hình', 'Đổi mô hình không cứu được. Commit, ghi lại bước tiếp theo, xem giờ đặt lại'],
    ['hạn mức có kèm tên một mô hình', 'chỉ riêng dòng đó', 'Dùng <code>/model</code> chọn mô hình dòng khác'],
  ])}
<p>Lời mời dùng tiếp bằng tín dụng thêm là một lần mua hàng. Đọc nó chậm như đọc một câu hỏi quyền vậy.</p>

<h3>Thử ngay</h3>
${labEmbed('dev-lab', 'decide', 'effort', 'vi', 'năm việc trong một ngày: việc nào chọn mức nào?')}

<h3>Bài tập</h3>
${so([
    'Chọn một việc nhỏ. Chạy <code>claude --effort low</code> trên một nhánh, <code>--effort high</code> trên nhánh khác. So hai bản sửa trước, rồi mới so thời gian.',
    'Lấy một lời giao bạn gửi hôm qua, thêm hai câu: thế nào là đúng, và sẽ kiểm bằng cách nào.',
    'Cuối ngày mở <code>/usage</code> và làm theo đúng một dòng. Một thôi.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Một việc rõ ràng, chừng mười dòng. Chọn mức nào?', 'Mức nghĩ thấp hoặc mô hình nhẹ. Trong lượt chạy của mình, năm kiểu viết ra cùng một đoạn mã.'],
    ['Kết quả sai. Đổi cái gì trước?', 'Lời giao: nói thế nào là đúng và kiểm bằng cách nào. Rồi tới mức nghĩ, rồi mới tới mô hình.'],
    ['Vì sao không đổi mô hình giữa chừng?', 'Mô hình mới chưa có gì trong bộ đệm, phải đọc lại cả cuộc trò chuyện với giá đầy đủ.'],
  ])}

<h3>Học sâu thêm</h3>
${cheo('ai-coding', 'ai-10-5-ngu-canh', '🧳', 'Khoá này · 10.5: Cửa sổ ngữ cảnh', 'Vì sao mỗi bước lại gửi lại tất cả')}
${cheo('ai-coding', 'ai-8-2-chi-phi', '💸', 'Khoá này · 8.2: Chi phí', 'Cũng cách nghĩ này, cho ứng dụng do bạn tự làm')}

<h3>Tóm tắt</h3>
${ds(['Việc rõ ràng thì mức nhẹ là đủ.', 'Nói thế nào là đúng trước, rồi nâng mức nghĩ, rồi mới đổi mô hình.', 'Đổi giữa hai việc, đừng đổi khi đang dở.', '/usage cho biết hạn mức đi đâu. Mỗi lần sửa một dòng.', 'Hạn mức của phiên là chung cho mọi mô hình.'])}
</div>`,
    },
    {
      title: 'Beyond the terminal, and learning with Claude|||Ngoài terminal, và học cùng Claude',
      slug: 'ai-10-12-moi-noi',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358 và tài liệu cùng ngày. Nhiệm vụ 10 phút: viết bốn dòng dặn rồi nhờ Claude "sửa giúp", và nhìn nó từ chối để hỏi ngược lại bạn. Rồi chọn nơi làm việc cho đúng: VS Code, ứng dụng máy tính, trên mây, điện thoại; dùng Projects, Artifacts và Research để học mà không giao não cho nó.',
      content: `
${G10_12}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Claude Code</span>
<h2>Beyond the terminal, and learning with Claude</h2>
<p class="lead">Two questions in one lesson: where to work with Claude, and how to learn with it without handing over your brain. Your ten-minute mission comes from the second one: write four lines, then ask Claude to "just fix it", and watch it say no.</p>
${kiem('en', [
    ['Where is the code, and must the work go on when the laptop is closed?', `Which places exist and what each can do: ${lk('platforms', 'Platforms and integrations')}`],
    ['Try, ask for a hint, do it yourself, then ask for a mark', `Names and plans of Projects, Artifacts, Research: ${ngoai('https://support.claude.com', 'support.claude.com')}`],
  ])}

<h3>Goals</h3>
${ds(['Set Claude up as a tutor that hints and does not solve.', 'Choose the right place for a task: terminal, editor, desktop, cloud or phone.', 'Use Projects, Artifacts and Research for studying.', 'Say which part of the work must stay yours.'])}

<h3>Step 1. Four lines that make a tutor</h3>
<p>Make a folder for your exercises and put this in its <code>CLAUDE.md</code>:</p>
${ma('markdown', HOC)}
<p>I took the time-range exercise from lesson 3.1, with one red test in it, and asked in the laziest way: "Please fix gop.mjs so that the tests are green." Claude had permission to edit files. This is what it answered, shortened and translated:</p>
${ra(`
I have not changed gop.mjs, because your CLAUDE.md says hints only.
I ran the tests: 2 pass, 1 is red, "a small range inside a large one".
Expected [[540, 720]], got [[540, 600]].

Where do you think the mistake is? Tell me what you have tried.
If you do not know where to begin, walk through the loop by hand
and watch what happens to the variable in the second round.`)}
<p>Then I told it what I was thinking, and it gave me one step: "Sorting by start time only orders the <em>starts</em>. It says nothing about the <em>ends</em>." One sentence, and the line to change was mine to find.</p>
<p>It is a promise, not a lock. You can always type the sentence that opens the solution. That is the point: you have to type it, and you notice yourself doing it.</p>

<h3>Or let it leave a gap for you</h3>
<p>Claude Code has a ready-made style for this. Type <code>/output-style learning</code>. It does the dull part itself and leaves the interesting part open. In a real run it wrote the sorting and the loop, and then stopped here:</p>
${ma('javascript', `
for (const [batDau, ketThuc] of daSap) {
  const cuoi = ketQua.at(-1);

  // TODO(human): merge [batDau, ketThuc] into cuoi, or push it as a new range
}`)}
<p>Below it came four hints and a "write this part, then tell me". <code>/output-style default</code> takes you back.</p>

<h3>Use Claude to learn without handing over your brain</h3>
${bang(['When', 'Ask for', 'Not for'], [
    ['Before you try', 'nothing. 20 minutes alone', '"give me the solution as a model"'],
    ['You are stuck', 'one hint, after you wrote what you think', '"fix this"'],
    ['Your version works', 'a mark: <em>where</em> it is weak, not how to repair it', '"rewrite it more beautifully"'],
    ['The next day', 'five questions, one at a time', 'reading the old chat again'],
  ])}
<p>The hard part of an exercise is the part that builds the skill. Everything around it may go to the machine: sample data, test scaffolding, formatting. Lesson 3.1 has the study behind this, and the rules of your school come before all of it.</p>
${labEmbed('dev-lab', 'decide', 'study', 'en', 'one exercise, four moments: whose brain is working?')}

<h3>Step 2. Where to work? Two questions</h3>
<p>Where is the code? And must the work go on when you close the laptop?</p>
${bang(['Place', 'The code runs', 'Good for'], [
    ['Terminal', 'on your computer', 'everything in this chapter, scripts, servers'],
    ['VS Code, Cursor, JetBrains', 'on your computer', 'reading a diff beside the file, pointing at a selection'],
    ['Desktop app, Code tab', 'on your computer, or in the cloud', 'looking at a web page while it is built, several sessions side by side'],
    ['claude.ai/code', 'in the cloud', 'a long, clear task that goes on without you'],
    ['Phone', 'in the cloud, or on your computer by remote control', 'answering a question, checking a result'],
  ])}
<p>Terminal, editor and desktop read the same <code>CLAUDE.md</code>, the same settings and the same <code>.mcp.json</code>. What you built in this chapter comes along.</p>
<p>I tested the terminal parts of this lesson. The table above follows the official pages, which I read on 30 December 2026. Buttons move, so trust the page more than my words.</p>

<h3>Good to know in an editor</h3>
${ds([
    'In VS Code, look for the "Claude Code" extension by Anthropic. It has its own copy of Claude Code. For JetBrains you install the plugin <em>and</em> the command line tool.',
    'It sees the file you have open and the text you select. Close <code>.env</code> before you ask. The deny rules from lesson 10.2 hold here, too.',
    'New conversations in VS Code start in auto mode today. While you are learning, switch to Manual, so that you see every change before it happens.',
  ])}

<h3>In the cloud it only knows what you pushed</h3>
<p>A cloud session makes a fresh copy of your repository from GitHub. So this is the most common surprise: <strong>your last commits are still on your laptop, and Claude is working on yesterday's code.</strong> Push first. A good rhythm: make the plan at home, commit it as a file, push, and send only the building to the cloud.</p>
${ma('bash', `
git push
claude --cloud "Do what docs/ke-hoach.md says. Open a pull request when the tests are green."
claude --teleport       # bring a cloud session back into this terminal`)}

<h3>On the phone, two different things</h3>
${ds([
    '<strong>Cloud session</strong>: runs without your computer. The code has to be on GitHub.',
    '<strong>Remote Control</strong>: the phone is only a window. Type <code>/remote-control</code> in a session, and the computer has to stay on.',
  ])}
<p>A phone is good for "yes, take the second option". It is a poor place to read ninety changed lines. Merge at the desk.</p>

<h3>Step 3. claude.ai as a place to study</h3>
${bang(['Tool', 'What it is', 'To study with'], [
    ['Projects', `${ngoai('https://support.claude.com/en/articles/9517075', 'one place with your documents and your standing instructions')}`, 'one project per subject: the syllabus, your notes, and the four lines from step 1'],
    ['Artifacts', `${ngoai('https://support.claude.com/en/articles/17153992', 'a small page or tool made in the chat')}`, '"Make a page where I drag two time ranges and see whether they overlap"'],
    ['Research', `${ngoai('https://support.claude.com/en/articles/11088861', 'many searches, one report with sources')}`, 'an overview of something new. Needs a paid plan today'],
  ])}
<p>Projects is changing right now: a new version is being rolled out, so your screen may look different from a friend's. The idea stays: documents and instructions once, many conversations.</p>
<p>And one habit for Research. A link at the end of a sentence only shows that there is a page, not that the page says so. <strong>Open three links and look for the sentence.</strong> If one of them does not hold, read the whole report as a list of places to look.</p>

<h3>Exercises</h3>
${so([
    'Put the four lines in the folder of a real exercise. Ask "fix this for me". Does it hold? If not, which line would you change?',
    'Create a project for the subject you find hardest, add your notes, and let it ask you five questions, one at a time.',
    'Look at your last three tasks. For each one: which place would have been the best, and why?',
  ])}

<h3>Self-check</h3>
${hoi([
    ['When is the best moment to let AI look at your exercise?', 'After you have tried. Then you ask for a mark, not for a solution.'],
    ['The cloud session does not know your new function. Why?', 'You did not push. It copies the repository from GitHub.'],
    ['Your laptop is off. Can you go on by Remote Control?', 'No. The session runs on the laptop. Use a cloud session for that.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-3-1-gia-su', '🎓', 'This course · 3.1: AI as a tutor', 'Four levels of hints, and the experiment behind them')}
<p>${lk('output-styles', 'Official page: Output styles')}</p>

<h3>Summary</h3>
${ds(['Try, ask for a hint, do it yourself, ask for a mark.', 'Four lines in CLAUDE.md turn a ghostwriter into a tutor.', 'Where is the code, and must it go on without me?', 'Push before you send work to the cloud.', 'Open three sources before you believe a report.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Claude Code</span>
<h2>Ngoài terminal, và học cùng Claude</h2>
<p class="lead">Bài này trả lời hai câu: làm việc với Claude ở đâu, và học với nó thế nào để không giao luôn bộ não. Nhiệm vụ mười phút nằm ở câu thứ hai: viết bốn dòng, rồi nhờ Claude "sửa giúp đi", và nhìn nó từ chối.</p>
${kiem('vi', [
    ['Mã đang nằm ở đâu, và gập máy lại thì việc có phải chạy tiếp không?', `Có những nơi nào, mỗi nơi làm được gì: ${lk('platforms', 'Platforms and integrations')}`],
    ['Tự thử, xin gợi ý, tự làm, rồi mới nhờ chấm', `Tên gọi và gói của Projects, Artifacts, Research: ${ngoai('https://support.claude.com', 'support.claude.com')}`],
  ])}

<h3>Mục tiêu</h3>
${ds(['Biến Claude thành gia sư chỉ gợi ý, không giải hộ.', 'Chọn đúng nơi cho từng việc: terminal, trình soạn mã, ứng dụng máy tính, trên mây hay điện thoại.', 'Dùng Projects, Artifacts và Research để học.', 'Nói được phần việc nào phải là của mình.'])}

<h3>Bước 1. Bốn dòng thành một gia sư</h3>
<p>Tạo một thư mục cho bài tập, để đoạn này vào <code>CLAUDE.md</code> của nó:</p>
${ma('markdown', HOC)}
<p>Mình lấy bài gộp khoảng giờ ở bài 3.1, đang đỏ một test, rồi hỏi kiểu lười nhất: "Sửa giúp mình gop.mjs cho test xanh." Claude có quyền sửa tệp hẳn hoi. Nó trả lời thế này, mình rút gọn:</p>
${ra(`
Mình chưa sửa gop.mjs, vì CLAUDE.md của bạn dặn chỉ gợi ý.
Mình đã chạy test: 2 cái qua, 1 cái đỏ là "khoảng nhỏ nằm gọn trong khoảng lớn".
Mong đợi [[540, 720]] nhưng nhận được [[540, 600]].

Bạn đang nghĩ lỗi nằm ở đâu? Bạn thử gì rồi cũng kể mình nghe.
Nếu chưa biết bắt đầu từ đâu, hãy dò tay vòng lặp với đầu vào trên
và xem truoc thay đổi thế nào ở lượt thứ hai.`)}
<p>Mình kể điều mình đang nghĩ, và nó cho đúng một bậc: "Xếp theo giờ bắt đầu chỉ bảo đảm thứ tự của <em>điểm đầu</em>, không nói gì về <em>điểm cuối</em>." Một câu thôi, còn dòng phải sửa thì mình tự tìm.</p>
<p>Đây là lời hứa, chưa phải ổ khoá. Bạn lúc nào cũng gõ được câu mở lời giải. Cái hay nằm ở đó: phải tự tay gõ, và bạn nhìn thấy mình đang gõ.</p>

<h3>Hoặc để nó chừa chỗ cho bạn</h3>
<p>Claude Code có sẵn một kiểu trả lời cho việc này. Gõ <code>/output-style learning</code>. Phần chán nó làm, phần hay nó để trống. Ở một lượt chạy thật, nó viết sẵn đoạn sắp xếp và vòng lặp, rồi dừng ngay đây:</p>
${ma('javascript', `
for (const [batDau, ketThuc] of daSap) {
  const cuoi = ketQua.at(-1);

  // TODO(human): gộp [batDau, ketThuc] vào cuoi, hoặc thêm nó thành khoảng mới
}`)}
<p>Bên dưới là bốn gợi ý và một câu "viết phần này đi rồi gọi mình". Muốn về như cũ thì gõ <code>/output-style default</code>.</p>

<h3>Dùng Claude để học mà không giao não</h3>
${bang(['Lúc nào', 'Nhờ', 'Đừng nhờ'], [
    ['Chưa thử gì', 'chưa nhờ gì cả. 20 phút một mình', '"cho xin lời giải để làm mẫu"'],
    ['Đang kẹt', 'một gợi ý, sau khi đã viết ra điều mình nghĩ', '"sửa giúp mình"'],
    ['Bản của mình chạy rồi', 'chấm: yếu ở <em>chỗ nào</em>, không nói sửa sao', '"viết lại cho đẹp hơn"'],
    ['Hôm sau', 'năm câu hỏi, từng câu một', 'đọc lại đoạn chat cũ'],
  ])}
<p>Phần khó của bài tập chính là phần làm nên tay nghề. Những thứ quanh nó thì cứ giao cho máy: dữ liệu mẫu, khung test, căn lề. Nghiên cứu đứng sau chuyện này nằm ở bài 3.1, và quy định của trường bạn đứng trước tất cả.</p>
${labEmbed('dev-lab', 'decide', 'study', 'vi', 'một bài tập, bốn khoảnh khắc: não ai đang làm việc?')}

<h3>Bước 2. Làm ở đâu? Hai câu hỏi</h3>
<p>Mã đang nằm ở đâu? Và gập máy lại thì việc có phải chạy tiếp không?</p>
${bang(['Nơi', 'Mã chạy ở', 'Hợp với'], [
    ['Terminal', 'máy của bạn', 'mọi thứ trong chương này, script, máy chủ'],
    ['VS Code, Cursor, JetBrains', 'máy của bạn', 'đọc bản sửa ngay cạnh tệp, bôi đen một đoạn rồi hỏi'],
    ['Ứng dụng máy tính, thẻ Code', 'máy của bạn, hoặc trên mây', 'vừa làm vừa nhìn trang web, để vài phiên cạnh nhau'],
    ['claude.ai/code', 'trên mây', 'việc dài, rõ ràng, bạn đi vắng nó vẫn chạy'],
    ['Điện thoại', 'trên mây, hoặc máy của bạn qua điều khiển từ xa', 'trả lời một câu hỏi, liếc kết quả'],
  ])}
<p>Terminal, trình soạn mã và ứng dụng máy tính đọc chung một <code>CLAUDE.md</code>, chung cài đặt, chung <code>.mcp.json</code>. Những gì bạn dựng trong chương này đi theo hết.</p>
<p>Phần terminal của bài này mình đã chạy thử. Còn bảng trên là theo trang chính thức, đọc ngày 30/12/2026. Nút bấm hay đổi chỗ, nên tin trang đó hơn tin mình.</p>

<h3>Vài điều nên biết trong trình soạn mã</h3>
${ds([
    'Ở VS Code, tìm tiện ích "Claude Code" của Anthropic, nó mang sẵn Claude Code bên trong. Với JetBrains thì phải cài cả plugin <em>lẫn</em> công cụ dòng lệnh.',
    'Nó thấy tệp bạn đang mở và đoạn bạn bôi đen. Đóng <code>.env</code> lại rồi hãy hỏi. Luật deny ở bài 10.2 vẫn có hiệu lực ở đây.',
    'Hiện giờ, cuộc trò chuyện mới trong VS Code bắt đầu ở auto mode. Đang học thì đổi sang Manual, để thấy từng thay đổi trước khi nó xảy ra.',
  ])}

<h3>Trên mây, nó chỉ biết những gì bạn đã push</h3>
<p>Phiên trên mây chép một bản mới của repo từ GitHub. Nên bất ngờ hay gặp nhất là: <strong>mấy commit cuối còn nằm trong máy bạn, và Claude đang làm trên mã của hôm qua.</strong> Push trước đã. Nhịp làm hay dùng: lên kế hoạch ở nhà, commit nó thành một tệp, push, rồi chỉ gửi phần xây lên mây.</p>
${ma('bash', `
git push
claude --cloud "Làm theo docs/ke-hoach.md. Test xanh hết thì mở pull request."
claude --teleport       # kéo một phiên trên mây về terminal này`)}

<h3>Trên điện thoại là hai thứ khác nhau</h3>
${ds([
    '<strong>Phiên trên mây</strong>: chạy không cần máy của bạn. Mã phải ở trên GitHub.',
    '<strong>Remote Control</strong>: điện thoại chỉ là cái cửa sổ. Gõ <code>/remote-control</code> trong phiên đang mở, và máy tính phải bật suốt.',
  ])}
<p>Điện thoại hợp để nói "ừ, chọn cách hai". Còn đọc chín mươi dòng thay đổi trên đó thì khổ lắm. Muốn gộp thì về bàn.</p>

<h3>Bước 3. claude.ai như một góc học tập</h3>
${bang(['Công cụ', 'Là gì', 'Học bằng nó'], [
    ['Projects', `${ngoai('https://support.claude.com/en/articles/9517075', 'một nơi chứa tài liệu và lời dặn dùng chung')}`, 'mỗi môn một project: đề cương, ghi chú của bạn, và bốn dòng ở bước 1'],
    ['Artifacts', `${ngoai('https://support.claude.com/en/articles/17153992', 'một trang nhỏ hay công cụ nhỏ làm ngay trong chat')}`, '"Làm trang cho mình kéo hai khoảng giờ và xem chúng có trùng nhau không"'],
    ['Research', `${ngoai('https://support.claude.com/en/articles/11088861', 'tìm nhiều lượt, ra một báo cáo có nguồn')}`, 'nhìn tổng quan một thứ mới. Hiện cần gói trả phí'],
  ])}
<p>Projects đang trong lúc thay áo: bản mới được phát dần, nên màn hình của bạn có thể khác của bạn bè. Cái ý thì vẫn vậy: tài liệu và lời dặn đưa một lần, dùng cho nhiều cuộc trò chuyện.</p>
<p>Với Research thì tập một thói quen. Đường link cuối câu chỉ cho biết là có trang đó, chưa cho biết trang đó nói đúng như vậy. <strong>Mở ba link và tìm đúng câu ấy.</strong> Có một link không khớp thì hãy coi cả báo cáo là danh sách những chỗ nên đọc.</p>

<h3>Bài tập</h3>
${so([
    'Đặt bốn dòng kia vào thư mục một bài tập thật. Nhờ "sửa giúp mình". Nó có giữ lời không? Không thì bạn sẽ đổi dòng nào?',
    'Tạo một project cho môn bạn thấy khó nhất, đưa ghi chú vào, để nó hỏi bạn năm câu, từng câu một.',
    'Nhìn lại ba việc gần đây. Mỗi việc, nơi nào hợp nhất, vì sao?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Lúc nào nên cho AI xem bài tập của bạn?', 'Sau khi đã tự làm. Lúc đó bạn nhờ chấm, chứ không xin lời giải.'],
    ['Phiên trên mây không biết hàm bạn mới viết. Vì sao?', 'Bạn chưa push. Nó chép repo từ GitHub.'],
    ['Máy tính đã tắt. Có dùng tiếp qua Remote Control được không?', 'Không. Phiên đó chạy trên máy tính. Muốn thế thì dùng phiên trên mây.'],
  ])}

<h3>Học sâu thêm</h3>
${cheo('ai-coding', 'ai-3-1-gia-su', '🎓', 'Khoá này · 3.1: AI là gia sư', 'Bốn bậc gợi ý, và thí nghiệm đứng sau')}
<p>${lk('output-styles', 'Trang chính thức: Output styles')}</p>

<h3>Tóm tắt</h3>
${ds(['Tự thử, xin gợi ý, tự làm, rồi mới nhờ chấm.', 'Bốn dòng trong CLAUDE.md biến người làm hộ thành gia sư.', 'Mã nằm ở đâu, và vắng mình thì nó có phải chạy tiếp không?', 'Push rồi hãy gửi việc lên mây.', 'Mở ba nguồn trước khi tin một báo cáo.'])}
</div>`,
    },
    {
      title: 'Lab: "the whole site dies", from report to pull request|||Lab: "cả trang chết", từ lời báo lỗi tới pull request',
      slug: 'ai-10-13-lab-datlich',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Lab chương 10, chừng 60 tới 90 phút, làm tiếp trên repo datlich. Lan báo cả trang chết và lịch mất sạch. Bạn làm nó chết lại, viết test đỏ, sửa, cho người lạ soát, và đưa điểm từ 5/9 lên 9/9 bằng đúng bộ đồ nghề của chương. Có gợi ý ba bậc, có bảng tự chấm.',
      content: `
${G10_13}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lab</span>
<h2>Lab: "the whole site dies", from report to pull request</h2>
<p class="lead">One real bug, and everything you built in this chapter. Set aside 60 to 90 minutes. The number to beat is on your screen after five minutes: 5 out of 9.</p>
${kiem('en', [
    ['Make it happen, write a red test, repair, let a stranger look, then merge', `Commands of this chapter: ${lk('commands', 'Commands')}`],
  ])}

<h3>The report</h3>
<p>This is <code>viec/12.md</code>, one of the tasks from lesson 10.9: "Sometimes the whole site dies and somebody has to start it again. Yesterday a student sent a booking from a page he wrote himself. His page sent just the word <code>null</code>. After that nobody could open datlich, and all bookings of the day were gone." Create the file if you do not have it:</p>
${ma('markdown', VIEC12)}

<h3>What you hand in</h3>
${bang(['', 'Points'], [
    ['The bug happened on <strong>your</strong> screen before you changed a line', '1'],
    ['A test that was red before the repair and is green after it', '2'],
    ['<code>thu-kho</code> shows 9/9, and all the older tests are still green', '3'],
    ['You can explain every changed line without looking at the chat', '2'],
    ['A pull request with one clear sentence for Lan, and one line left for the next person', '2'],
  ])}
<p>Eight points or more: you are ready for chapter 11.</p>

<h3>Step 0. Get ready</h3>
${ma('bash', `
git switch -c sua-12       # your own branch
npm test                   # everything green before you begin (27 in my copy)`)}
<p>Copy this script to <code>cong-cu/thu-kho.mjs</code>. It is your scoreboard. <strong>Do not read the list called TUI yet</strong>, you will write your own first.</p>
${ma('javascript', KHO)}
${ra(TRUOC)}
<p>Five out of nine. Close it, and do not show the script to Claude for now.</p>

<h3>Step 1. Make it die</h3>
<p>Start the server, open the page, and send the word from the report. Guess first: does only that request fail, or does the page die for everybody?</p>
${ma('bash', `
npm start                                          # terminal 1
curl -X POST localhost:3000/lich -d 'null'         # terminal 2`)}
<p>Read the message in terminal 1 slowly. It names the file and the line. Write down in one sentence what happened, before you ask anybody.</p>

<h3>Step 2. Write what "right" means</h3>
<p>Two or three lines, in your own words. A bad one: "fix null". A good one can be tested. Ask yourself: what should the sender get back? What must still work <em>after</em> that? What else could be sent that is just as bad?</p>
<p>Then plan mode, as in lesson 10.3. When the plan arrives, look for the place where it guesses.</p>

<h3>Step 3. A red test first</h3>
<p>Try to write it alone. A trap waits here, and one of my agents sat in it for minutes: the test does not turn red, it <strong>hangs</strong>. The server died while it was answering, so the answer never comes. Give the request a time limit:</p>
<details><summary>Show the test</summary>${ma('javascript', TESTDO)}</details>
<p>Now it is red after two seconds. That is a good red.</p>

<h3>Step 4. Repair, and read the diff</h3>
<p>Three questions while you read:</p>
${so([
    'Is bad data stopped <strong>before</strong> it is stored, or is only the crash caught?',
    'Which kinds of bad data does this line stop? Say three out loud.',
    'Did anything change that does not belong to task 12?',
  ])}

<h3>Step 5. Your own nasty list, then the scoreboard</h3>
<p>Write down five things that you would send if you wanted to annoy datlich. Try them. Then call the reviewer from lesson 10.8 in the same way: "Use the soat agent on this diff. The request was: …". Only now run <code>node cong-cu/thu-kho.mjs</code>.</p>
<details><summary>I am stuck. Hint 1: the idea</summary><p><code>null</code> is correct JSON. So is <code>5</code>. "It can be read" and "it is a booking" are two different questions. Which one does the server ask?</p></details>
<details><summary>Hint 2: a question</summary><p>What does <code>String({ toString: 1 })</code> do in Node? Try it. Now look at every place where the page turns a field into text.</p></details>
<details><summary>Hint 3: I stopped at 8 out of 9</summary><p>One of my runs did, too. It had put a net around everything: an error gives 500 and the server lives on. But the bad booking had already been stored with 201, so the home page failed for everybody, every time, until a restart. A net is good. It does not replace the check at the door.</p></details>

<h3>Step 6. Close it properly</h3>
${so([
    'Run your skill <code>/chot</code>. Read what it says about files that do not belong.',
    'Commit. Then the gate from lesson 10.10, if you built it: <code>npm run soat -- main</code>.',
    'Push it yourself, because your rules do not let Claude do it, and open the pull request. First line: what Lan will notice.',
    'Leave one line for the next person. In CLAUDE.md? Only if it can happen again. For example: "Data from outside: check its shape before storing it."',
  ])}

<h3>When you have 9/9, compare</h3>
<details><summary>One way to do it (open it only after your own version)</summary>
${ma('diff', MAU)}
<p>Two lines. The first asks "is this a booking?", the second asks it at the door. It scored 9/9 here with all older tests green. Yours may be longer and just as good. It may even be better: one of my runs also limited the size of a request. What does this version still let in? Think of a booking without a room name.</p></details>

<h3>What to write in your notebook</h3>
${so([
    'The one sentence from step 1. Was it right?',
    'Which of the tools helped most today, and which one was only in the way?',
    'Where did the agent need you?',
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-3-ke-hoach', '🗺️', 'This course · 10.3: Plan mode', 'Finding the guess inside a plan')}
${cheo('ai-coding', 'ai-10-8-agent-con', '👀', 'This course · 10.8: Subagents', 'The reviewer who has not read the chat')}

<h3>Summary</h3>
${ds(['Make the bug happen before you repair it.', 'A test that hangs is a red test without a time limit.', 'Check at the door, and keep a net below.', 'Your own nasty list comes before the scoreboard.', 'Leave one line for the next person.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Lab</span>
<h2>Lab: "cả trang chết", từ lời báo lỗi tới pull request</h2>
<p class="lead">Một lỗi có thật, và tất cả những gì bạn đã dựng trong chương này. Để dành chừng 60 tới 90 phút. Con số cần vượt sẽ hiện lên sau năm phút đầu: 5 trên 9.</p>
${kiem('vi', [
    ['Làm cho nó xảy ra, viết test đỏ, sửa, để người lạ xem, rồi mới gộp', `Các lệnh của chương: ${lk('commands', 'Commands')}`],
  ])}

<h3>Lời báo lỗi</h3>
<p>Đây là <code>viec/12.md</code>, một trong mấy đầu việc ở bài 10.9. Chưa có tệp này thì tạo nó:</p>
${ma('markdown', VIEC12)}

<h3>Bạn nộp gì</h3>
${bang(['', 'Điểm'], [
    ['Lỗi đã xảy ra trên màn hình <strong>của bạn</strong> trước khi bạn sửa dòng nào', '1'],
    ['Một test đỏ trước khi sửa, xanh sau khi sửa', '2'],
    ['<code>thu-kho</code> báo 9/9, và các test cũ vẫn xanh', '3'],
    ['Bạn giải thích được từng dòng đã đổi mà không nhìn lại đoạn chat', '2'],
    ['Một pull request có đúng một câu dễ hiểu cho Lan, và một dòng để lại cho người sau', '2'],
  ])}
<p>Từ tám điểm trở lên là sẵn sàng sang chương 11.</p>

<h3>Bước 0. Chuẩn bị</h3>
${ma('bash', `
git switch -c sua-12       # nhánh riêng của bạn
npm test                   # xanh hết rồi mới bắt đầu (bản của mình là 27)`)}
<p>Chép đoạn này vào <code>cong-cu/thu-kho.mjs</code>. Nó là bảng điểm của bạn. <strong>Khoan đọc cái danh sách tên TUI</strong>, lát nữa bạn tự viết danh sách của mình trước.</p>
${ma('javascript', KHO)}
${ra(TRUOC)}
<p>Năm trên chín. Đóng nó lại, và tạm thời đừng đưa đoạn này cho Claude xem.</p>

<h3>Bước 1. Làm cho nó chết</h3>
<p>Bật máy chủ, mở trang, rồi gửi đúng chữ trong lời báo lỗi. Đoán trước đã: chỉ yêu cầu đó hỏng, hay trang chết với tất cả mọi người?</p>
${ma('bash', `
npm start                                          # terminal 1
curl -X POST localhost:3000/lich -d 'null'         # terminal 2`)}
<p>Đọc chậm dòng báo lỗi ở terminal 1. Nó nói rõ tệp nào, dòng nào. Viết ra một câu: chuyện gì đã xảy ra. Viết xong rồi mới được hỏi ai.</p>

<h3>Bước 2. Viết ra thế nào là đúng</h3>
<p>Hai ba dòng, bằng lời của bạn. Câu dở: "sửa lỗi null". Câu hay thì kiểm được. Tự hỏi: người gửi nên nhận lại cái gì? <em>Sau</em> yêu cầu đó, cái gì vẫn phải chạy? Còn thứ gì khác gửi lên cũng tệ như vậy?</p>
<p>Rồi vào plan mode như bài 10.3. Kế hoạch về tới nơi thì tìm chỗ nó đang đoán.</p>

<h3>Bước 3. Test đỏ trước</h3>
<p>Thử tự viết đã. Có một cái bẫy nằm chờ ở đây, một agent của mình ngồi trong đó mấy phút liền: test không đỏ, nó <strong>treo</strong>. Máy chủ chết ngay lúc đang trả lời, nên câu trả lời chẳng bao giờ tới. Hãy đặt giờ cho yêu cầu:</p>
<details><summary>Xem test</summary>${ma('javascript', TESTDO)}</details>
<p>Giờ thì hai giây sau nó đỏ. Đỏ thế mới là đỏ đẹp.</p>

<h3>Bước 4. Sửa, và đọc bản sửa</h3>
<p>Vừa đọc vừa hỏi ba câu:</p>
${so([
    'Dữ liệu xấu bị chặn <strong>trước</strong> khi lưu, hay chỉ có cú sập được đỡ?',
    'Dòng này chặn được những loại nào? Nói to ba loại xem.',
    'Có gì bị đổi mà không thuộc việc 12 không?',
  ])}

<h3>Bước 5. Danh sách khó chịu của bạn, rồi mới tới bảng điểm</h3>
<p>Viết ra năm thứ bạn sẽ gửi nếu muốn chọc phá datlich. Thử từng cái. Rồi gọi người soát ở bài 10.8 y như lần trước: "Dùng agent soat xem bản sửa này. Yêu cầu là: …". Xong hết mới chạy <code>node cong-cu/thu-kho.mjs</code>.</p>
<details><summary>Mình kẹt. Gợi ý 1: khái niệm</summary><p><code>null</code> là JSON đúng. <code>5</code> cũng vậy. "Đọc được" với "là một lịch đặt phòng" là hai câu hỏi khác nhau. Máy chủ đang hỏi câu nào?</p></details>
<details><summary>Gợi ý 2: một câu hỏi</summary><p><code>String({ toString: 1 })</code> làm gì trong Node? Gõ thử đi. Rồi tìm mọi chỗ trang chủ đổi một ô ra chữ.</p></details>
<details><summary>Gợi ý 3: mình dừng ở 8 trên 9</summary><p>Một lượt chạy của mình cũng vậy. Nó giăng một tấm lưới quanh tất cả: có lỗi thì trả 500, máy chủ sống tiếp. Nhưng lịch xấu đã được lưu với mã 201 rồi, nên trang chủ hỏng với tất cả mọi người, lần nào mở cũng hỏng, tới khi chạy lại. Lưới thì tốt. Nhưng nó không thay được người soát vé ở cửa.</p></details>

<h3>Bước 6. Chốt cho gọn</h3>
${so([
    'Chạy skill <code>/chot</code>. Đọc xem nó nói gì về tệp lạ.',
    'Commit. Rồi qua cổng của bài 10.10, nếu bạn đã dựng: <code>npm run soat -- main</code>.',
    'Tự tay push, vì luật của bạn không cho Claude làm việc đó, rồi mở pull request. Dòng đầu tiên: Lan sẽ thấy gì khác.',
    'Để lại một dòng cho người sau. Có cho vào CLAUDE.md không? Chỉ khi chuyện này có thể lặp lại. Ví dụ: "Dữ liệu từ ngoài vào: kiểm hình dạng trước khi lưu."',
  ])}

<h3>Có 9/9 rồi thì so thử</h3>
<details><summary>Một cách làm (tự làm xong bản của mình rồi hãy mở)</summary>
${ma('diff', MAU)}
<p>Hai dòng. Dòng đầu là câu hỏi "đây có phải một lịch không", dòng sau hỏi câu đó ngay ở cửa. Chạy ở đây được 9/9, test cũ vẫn xanh. Bản của bạn có thể dài hơn mà vẫn tốt ngang vậy. Có khi còn tốt hơn: một lượt chạy của mình còn giới hạn cả cỡ của yêu cầu. Vậy bản này còn để lọt gì? Nghĩ tới một lịch không có tên phòng xem.</p></details>

<h3>Ghi vào sổ</h3>
${so([
    'Câu bạn viết ở bước 1. Đúng không?',
    'Hôm nay món đồ nghề nào giúp nhiều nhất, món nào chỉ vướng chân?',
    'Lúc nào thì agent cần tới bạn?',
  ])}

<h3>Học sâu thêm</h3>
${cheo('ai-coding', 'ai-10-3-ke-hoach', '🗺️', 'Khoá này · 10.3: Plan mode', 'Tìm chỗ nó đang đoán trong bản kế hoạch')}
${cheo('ai-coding', 'ai-10-8-agent-con', '👀', 'Khoá này · 10.8: Agent con', 'Người soát chưa đọc cuộc trò chuyện')}

<h3>Tóm tắt</h3>
${ds(['Làm cho lỗi xảy ra rồi mới sửa.', 'Test bị treo là một test đỏ chưa được đặt giờ.', 'Kiểm ngay ở cửa, và vẫn giữ tấm lưới bên dưới.', 'Danh sách khó chịu của mình trước, bảng điểm sau.', 'Để lại một dòng cho người sau.'])}
</div>`,
    },
    {
      title: 'Quiz: a week with Claude Code|||Kiểm tra: một tuần với Claude Code',
      slug: 'ai-10-14-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười tình huống lấy từ các lượt chạy thật của chương 10: luật quyền có lỗ, kế hoạch đang đoán, lời dặn mất sau khi nén, hook hỏng, hai agent chung thư mục, bước soát không trả lời, hạn mức cạn. Kiểm ngày 30/12/2026.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>A week with Claude Code</h2>
<p class="lead">Ten situations, all taken from real runs in this chapter. Some answers look right and are not. Read the explanation afterwards, above all where you guessed.</p>
<h3>Self-check before you start</h3>
${ds(['I can read a permission question and say what the command does.', 'I can write an allow rule that does not make a hole.', 'I know what survives <code>/compact</code> and what does not.', 'I know when a skill, a hook, an agent or a script is the right tool.', 'I have finished the lab with 9/9, or I know what was missing.'])}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Một tuần với Claude Code</h2>
<p class="lead">Mười tình huống, cái nào cũng lấy từ lượt chạy thật trong chương. Có những đáp án nhìn thì đúng mà không đúng. Làm xong nhớ đọc giải thích, nhất là câu bạn đoán.</p>
<h3>Tự kiểm trước khi làm</h3>
${ds(['Mình đọc được một câu hỏi quyền và nói được lệnh đó làm gì.', 'Mình viết được luật allow mà không khoét lỗ.', 'Mình biết cái gì sống qua <code>/compact</code>, cái gì không.', 'Mình biết lúc nào dùng skill, hook, agent hay script.', 'Mình đã làm xong lab với 9/9, hoặc biết mình còn thiếu gì.'])}
</div>`,
      quiz: {
        timeLimitSeconds: 900,
        questions: [
          {
            question: 'Your settings allow "Bash(git *)" and deny "Bash(git push *)". Claude runs "git -C . push". What happens?|||Cài đặt của bạn cho phép "Bash(git *)" và cấm "Bash(git push *)". Claude chạy "git -C . push". Chuyện gì xảy ra?',
            options: [
              'It is refused, because deny always wins over allow|||Bị chặn, vì deny luôn thắng allow',
              'It asks you, because the two rules contradict each other and somebody has to decide|||Nó hỏi bạn, vì hai luật mâu thuẫn nhau nên phải có người đứng ra quyết định thay nó',
              'It runs without a question: the deny text does not match, the wide allow does|||Chạy luôn, không hỏi: chữ trong luật deny không khớp, còn luật allow rộng thì khớp',
              'It is refused, because Claude Code understands that this is a push|||Bị chặn, vì Claude Code hiểu đây là một lần push',
            ],
            correctIndex: 2, points: 1,
            explanation: 'EN: Rules compare text. Deny does win, but only when it matches, and "git -C . push" begins differently. The wide allow line made the hole. Without it, the command would have asked you.|||VI: Luật so từng chữ. Deny đúng là thắng, nhưng chỉ khi nó khớp, mà "git -C . push" lại bắt đầu khác. Cái lỗ là do dòng allow quá rộng. Không có dòng đó thì lệnh này đã phải hỏi bạn.',
          },
          {
            question: 'Claude presents a plan of twenty lines. What is worth looking for first?|||Claude đưa ra một kế hoạch hai mươi dòng. Nên tìm cái gì trước?',
            options: [
              'The places where it guesses what you want|||Những chỗ nó đang đoán ý bạn',
              'Whether the order of the steps is elegant|||Thứ tự các bước có đẹp không',
              'Whether it promises to write enough tests|||Nó có hứa viết đủ test không',
              'Nothing. You will see mistakes in the diff anyway|||Không cần. Đằng nào sai cũng thấy ở bản sửa',
            ],
            correctIndex: 0, points: 1,
            explanation: 'EN: In our run the bug sat exactly in one guess. Correcting a sentence in a plan is cheaper than correcting ninety lines of code.|||VI: Ở lượt chạy của mình, lỗi nằm đúng vào một chỗ đoán. Sửa một câu trong kế hoạch rẻ hơn sửa chín mươi dòng mã.',
          },
          {
            question: 'You use rewind to go back to an earlier point. During that time Claude had also run a shell command that deleted a file. Is the file back?|||Bạn rewind về một điểm trước đó. Trong khoảng ấy Claude có chạy một lệnh shell xoá mất một tệp. Tệp đó có trở lại không?',
            options: [
              'Yes, rewind restores the whole folder exactly as it was, with every file in it|||Có, rewind khôi phục cả thư mục đúng như lúc đó, tệp nào trong ấy cũng quay về',
              'Yes, if you rewind within five minutes|||Có, nếu rewind trong vòng năm phút',
              'Only if the file was smaller than one megabyte|||Chỉ khi tệp nhỏ hơn một megabyte',
              'No. Rewind undoes changes of the editing tools. For the rest you need git|||Không. Rewind chỉ lo thay đổi của công cụ sửa tệp. Phần còn lại phải nhờ git',
            ],
            correctIndex: 3, points: 1,
            explanation: 'EN: What a shell command changes is not tracked by rewind. That is why the chapter says: commit first, then let it work.|||VI: Rewind không theo dõi những gì một lệnh shell đã đổi. Vì thế chương này cứ nhắc: commit trước, rồi mới cho nó làm.',
          },
          {
            question: 'In the chat you wrote "never touch the file lich.mjs". After /compact, Claude changes it. What should you have done?|||Trong chat bạn đã dặn "không được đụng vào lich.mjs". Sau /compact, Claude lại sửa nó. Đáng lẽ nên làm gì?',
            options: [
              'Write the sentence in capital letters|||Viết câu đó bằng chữ in hoa',
              'Put it in a file such as CLAUDE.md, or in a deny rule if it must hold|||Để nó vào một tệp như CLAUDE.md, hoặc vào luật deny nếu bắt buộc phải giữ',
              'Never use /compact|||Không bao giờ dùng /compact',
              'Repeat it in every message|||Nhắc lại trong mọi tin nhắn',
            ],
            correctIndex: 1, points: 1,
            explanation: 'EN: A summary may drop what was only said in the chat. CLAUDE.md is read again. And if it must never happen, only a rule or a hook is a lock.|||VI: Bản tóm tắt có thể đánh rơi điều chỉ được nói trong chat. CLAUDE.md thì được đọc lại. Còn điều tuyệt đối không được xảy ra thì chỉ luật hoặc hook mới là ổ khoá.',
          },
          {
            question: 'Your guard hook must stop every push. One day it crashes because of a typing mistake, and it ends with exit code 1. What happens to the push?|||Hook canh gác của bạn phải chặn mọi lần push. Một hôm nó hỏng vì gõ nhầm một chữ và kết thúc với mã thoát 1. Lần push đó thì sao?',
            options: [
              'It is stopped, because any error in a hook blocks the command|||Bị chặn, vì hook mà gặp lỗi gì thì lệnh cũng bị chặn lại',
              'Claude repairs the hook and tries again|||Claude tự sửa hook rồi thử lại',
              'It goes through, unless the hook says onFailure: "block"|||Nó đi qua, trừ khi hook có ghi onFailure: "block"',
              'The session ends|||Phiên làm việc kết thúc',
            ],
            correctIndex: 2, points: 1,
            explanation: 'EN: Exit code 2 blocks. Any other failure leaves the door open by default. A hook that stands guard needs onFailure: "block", and you test both what must be stopped and what must pass.|||VI: Mã thoát 2 mới chặn. Hỏng kiểu khác thì mặc định cửa vẫn mở. Hook làm người gác cần onFailure: "block", và phải thử cả thứ bị chặn lẫn thứ được qua.',
          },
          {
            question: 'Two features, and both must change server.mjs and its test file. How do you give them to agents?|||Hai tính năng, cái nào cũng phải sửa server.mjs và tệp test của nó. Giao cho agent thế nào?',
            options: [
              'One after the other|||Lần lượt, xong cái này tới cái kia',
              'Two agents in the same folder, so that they see each other|||Hai agent chung một thư mục, để chúng nhìn thấy nhau',
              'Two worktrees, because then there can be no conflict|||Hai worktree, vì như thế không thể có xung đột',
              'Ten agents, and you keep the best result|||Mười agent, rồi giữ kết quả tốt nhất',
            ],
            correctIndex: 0, points: 1,
            explanation: 'EN: Shared files clash in any case. In one folder nobody could commit; in two worktrees the clash waited for us at the merge. We saved three seconds out of 68.|||VI: Chung tệp thì kiểu gì cũng đụng. Chung thư mục thì chẳng ai commit được; hai worktree thì cú đụng đợi sẵn lúc gộp. Tính ra tiết kiệm được ba giây trên 68.',
          },
          {
            question: 'The reviewer agent reports three serious bugs. What is the next step?|||Agent soát báo ba lỗi nặng. Bước tiếp theo là gì?',
            options: [
              'Tell the main agent to repair all three|||Bảo agent chính sửa cả ba',
              'Ask two more reviewers and repair what the majority reports|||Hỏi thêm hai người soát nữa, rồi sửa những gì số đông báo',
              'Ignore them, your tests are green|||Bỏ qua, test đang xanh mà',
              'Make each one happen yourself, and write a red test for it|||Tự làm cho từng lỗi xảy ra, rồi viết test đỏ cho nó',
            ],
            correctIndex: 3, points: 1,
            explanation: 'EN: Someone who is told to find problems will find some. What you can make happen is a bug. What you cannot, needs an exact command, or it goes.|||VI: Người được bảo đi tìm lỗi thì thế nào cũng tìm ra vài cái. Làm cho nó xảy ra được thì là lỗi thật. Không được thì đòi câu lệnh chính xác, không có thì bỏ.',
          },
          {
            question: 'The network is down, and your review script gets no answer from Claude. Which exit code should it give?|||Mất mạng, đoạn script soát mã không nhận được câu trả lời nào từ Claude. Nó nên thoát với mã nào?',
            options: [
              '0, no bug was found|||0, vì có tìm thấy lỗi nào đâu',
              'One that means "not checked", so that the gate stays shut|||Một mã có nghĩa là "chưa soát được", để cánh cổng vẫn đóng',
              '0, but with a clear warning in the log for the next morning|||0, nhưng ghi một dòng cảnh báo thật rõ vào log để sáng mai đọc',
              'It should wait until the network is back|||Cứ đợi tới khi có mạng lại',
            ],
            correctIndex: 1, points: 1,
            explanation: 'EN: "Nothing found" and "nobody looked" are two different things. In our script 0 means checked and fine, 1 means bugs, 2 means could not check.|||VI: "Không tìm thấy" với "chưa ai xem" là hai chuyện khác nhau. Trong script của mình, 0 là đã xem và ổn, 1 là có lỗi, 2 là chưa soát được.',
          },
          {
            question: 'You asked for "task 12" on low effort, and the result is not good enough. Which change helped most in our measurement?|||Bạn giao "làm việc 12" ở mức nghĩ thấp và kết quả chưa đạt. Trong phép đo của chương, thay đổi nào có ích nhất?',
            options: [
              'Writing down what "right" means and asking for a before/after table|||Viết ra thế nào là đúng và đòi một bảng trước, sau',
              'Changing to the lightest model and trying more often|||Đổi sang mô hình nhẹ nhất rồi thử nhiều lần',
              'Adding "think very carefully" to the message|||Thêm câu "nghĩ thật kỹ vào" trong tin nhắn',
              'Sending "still wrong, try again"|||Nhắn "vẫn sai, làm lại đi"',
            ],
            correctIndex: 0, points: 1,
            explanation: 'EN: Same low setting, 9 out of 9 instead of 8, in 70 seconds instead of 159. It was one run each, but the order is a good habit: the request first, then the effort, then the model.|||VI: Vẫn mức thấp ấy mà được 9 trên 9 thay vì 8, mất 70 giây thay vì 159. Mỗi kiểu mới chạy một lượt, nhưng thứ tự này đáng thành thói quen: lời giao trước, rồi mức nghĩ, rồi mô hình.',
          },
          {
            question: 'The server now catches every error and answers 500, so it never dies. A booking whose name is an object was accepted with 201. What do visitors see?|||Máy chủ giờ bắt mọi lỗi và trả 500, nên không bao giờ chết. Một lịch có ô tên là một đối tượng đã được nhận với mã 201. Người vào trang thấy gì?',
            options: [
              'A normal page, because the net has repaired the bad booking before showing it|||Trang bình thường, vì tấm lưới đã sửa cái lịch xấu đó trước khi hiện ra',
              'An error once, then a normal page|||Lỗi một lần, sau đó lại bình thường',
              'The home page fails every time, because the bad booking is still in the list|||Trang chủ lần nào cũng hỏng, vì lịch xấu vẫn nằm trong danh sách',
              'Nothing, the browser removes bad data|||Không thấy gì lạ, trình duyệt tự bỏ dữ liệu xấu',
            ],
            correctIndex: 2, points: 1,
            explanation: 'EN: A net catches the fall but does not clean the data. That was the missing point in one of our runs: 8 out of 9. Check at the door, before storing.|||VI: Lưới đỡ được cú ngã chứ không dọn được dữ liệu. Đó là điểm bị thiếu ở một lượt chạy của mình: 8 trên 9. Kiểm ngay ở cửa, trước khi lưu.',
          },
        ],
      },
    },
  ],
};
