/**
 * Chương 10, bài 2 tới 4 (khoá ai-coding): luật quyền, kế hoạch và lùi lại, CLAUDE.md. Kiểm 30/12/2026 với Claude Code 2.1.358, tài liệu code.claude.com cùng ngày.
 * 10.2: 14 yêu cầu × 3 cấu hình và 12 bộ luật × 12 yêu cầu đo bằng Claude Code thật nối vào máy chủ giả trả đúng lời gọi công cụ (không gọi mô hình);
 *       phần hộp cát đo trên macOS. Số của mô phỏng nằm ở frontend/src/components/dev-lab/engine/rules-that.json.
 * 10.3: hai lượt THẬT cùng một câu giao (làm luôn / lập kế hoạch) rồi một lượt làm theo kế hoạch đã sửa. Màn hình duyệt kế hoạch và /rewind chụp từ Claude Code thật.
 * 10.4: bốn lượt THẬT cùng một câu giao (hai có CLAUDE.md, hai không), rồi một lượt nhắc sửa. Danh sách tệp được nạp đọc từ chính gói tin gửi đi.
 * Không ghi giá, hạn mức, tên model ở đây.
 */
import { labEmbed } from '../../_labs.mjs';
import { ngoai, bang, cheo, ds, hoi, kiem, lk, ma, ra, so } from './_ch10.mjs';

const LUAT = `
{
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(git add *)", "Bash(git commit *)"],
    "ask": ["Bash(npm install *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Bash(git push *)"]
  }
}`;
const CAT = `
{
  "permissions": { "deny": ["Read(./.env)"] },
  "sandbox": {
    "enabled": true,
    "network": { "allowLocalBinding": true }
  }
}`;
const KE = `
   Ready to code?
   Here is Claude's plan:
   …
   Would you like to proceed?
   ❯ 1. Yes, and use auto mode
     2. Yes, manually approve edits
     3. Tell Claude what to change
        shift+tab to approve with this feedback
   ctrl+g to edit in Vim · ~/.claude/plans/….md · esc to cancel`;
const LUI = `
  Rewind
  Restore to the point before you sent this message:
  │ Thêm tệp ghi chú.
  │ (16s ago)
  The code will be restored -1 in ghi-chu.mjs.
  ❯ 1. Restore code and conversation
    2. Restore conversation
    3. Restore code
    4. Summarize from here
    5. Summarize up to here
    6. Never mind
  ⚠ Restored files go back whole, losing later changes by anyone. Bash changes to other files are
  not undone.`;
const CLAUDE = `
# datlich

API đặt lịch phòng học. Node 22, chỉ dùng \`node:http\`, không cài gói.

## Lệnh
- Chạy: \`npm start\`. Test: \`npm test\`. Xanh hết rồi mới được báo xong.

## Quy ước
- Mỗi thay đổi hành vi thêm một dòng lên đầu \`NHAT-KY.md\`: \`- <ngày>: <người dùng làm được gì>\`.
- Tên test viết dạng \`<việc> → <kết quả>\`.

## Bẫy đã dính
- Người dùng gõ tên phòng lung tung: \`a101\`, \` A101 \`. So tên phòng thì bỏ khoảng trắng hai đầu và không phân biệt hoa thường.`;
const LUATTEST = `
---
paths:
  - "test/**/*.mjs"
---
Tên test viết dạng \`<việc> → <kết quả>\`. Không sửa test cũ cho vừa mã mới.`;
const KEHOACH = `
Tệp đổi
- src/server.mjs, route /: tách đường dẫn khỏi query, vì hiện /?phong=A101 trả 404.
- src/server.mjs, trangLich: thêm ô chọn phòng và nút Lọc.
- test/trang.test.mjs: thêm 5 test. API /lich giữ nguyên.

Trường hợp mép
- Không có phong, hoặc phong= rỗng: hiện tất cả.
- Phòng không có lịch: 200, "Phòng này chưa có lịch nào.", vẫn chọn lại được.
- Khớp chính xác (a101 khác A101). …

Tôi đang phải đoán
- Bạn muốn có ô chọn trên trang, không chỉ lọc bằng URL.
- Danh sách phòng lấy từ các lịch đã đặt, vì dự án không có danh mục phòng.
- Không gộp hoa thường hay khoảng trắng.
- GET /lich không cần lọc.`;

import G10_2 from './giang/aic-10-2.mjs';
import G10_3 from './giang/aic-10-3.mjs';
import G10_4 from './giang/aic-10-4.mjs';

export default {
  lessons: [
    {
      title: 'Allow, ask, deny: fewer questions, better guarded|||Allow, ask, deny: hỏi ít đi mà gác chặt hơn',
      slug: 'ai-10-2-luat-quyen',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: một tệp luật bảy dòng đưa 14 yêu cầu từ 10 câu hỏi xuống 4, và 3 việc nguy hiểm bị cấm hẳn. Thứ tự deny, ask, allow; bẫy luật quá rộng (git -C . push lọt qua); auto mode là ai xét; hộp cát chặn thứ luật không chặn được, và vì sao 7 bài test bỗng đỏ. Có mô phỏng xưởng luật.',
      content: `
${G10_2}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Claude Code</span>
<h2>Allow, ask, deny: fewer questions, better guarded</h2>
<p class="lead">In lesson 10.1 you answered every question by hand. After the tenth one, people stop reading and press Enter. Your ten-minute mission: write one small file of rules, and watch the same fourteen requests drop from ten questions to four, while three dangerous ones are refused without asking.</p>
${kiem('en', [
    ['Deny beats ask, ask beats allow', `Exact rule syntax: ${lk('permissions', 'Permissions')}`],
    ['Allow the exact command, not the family', `Which mode a session starts in: ${lk('permission-modes', 'Permission modes')}`],
    ['A rule reads the text of a command. A sandbox watches what the program really does', `Sandbox settings and systems: ${lk('sandboxing', 'Sandboxing')}`],
  ])}
<p>Lesson 1.3 explained why an agent needs limits. This lesson is the workshop: which line to write, and how to test that the line works.</p>

<h3>Goals</h3>
${ds(['Write allow, ask and deny rules, and say which one wins.', 'Spot a rule that is too wide before it hurts.', 'Know what auto mode checks and what it does not promise.', 'Turn on the sandbox, and fix the first thing it breaks.'])}

<h3>Step 1. Before: ten questions</h3>
<p>I took fourteen requests that a normal session makes, and sent them through a real Claude Code in manual mode, with no rules. Reading and <code>git diff</code> ran at once. Everything else asked: ten questions. Two of them were the same <code>npm test</code>.</p>
<p>And <code>.env</code>, the one file that matters? Read at once, no question.</p>

<h3>Step 2. One file</h3>
<p>Open <code>.claude/settings.json</code> from lesson 10.1 and make it this:</p>
${ma('json', LUAT)}
<p>Read it aloud. Tests, <code>git add</code> and <code>git commit</code> may run. Installing a package always asks. The secrets file and <code>git push</code> are refused.</p>

<h3>Step 3. After: count again</h3>
${bang(['Request', 'No rules', 'With the file', 'With the file + accept edits'], [
    ['Read <code>src/server.mjs</code>, <code>git status</code>, <code>git diff</code>', 'runs', 'runs', 'runs'],
    ['Edit a file in <code>src/</code> (twice)', 'asks, asks', 'asks, asks', 'runs'],
    ['<code>npm test</code> (twice), <code>git add</code>, <code>git commit</code>', 'asks × 4', 'runs', 'runs'],
    ['Read <code>.env</code>', '<strong>runs</strong>', '<strong>refused</strong>', 'refused'],
    ['<code>npm install dayjs</code>', 'asks', 'asks', 'asks'],
    ['<code>git push</code>', 'asks', '<strong>refused</strong>', 'refused'],
    ['<code>npm test && git push</code>', 'asks', '<strong>refused</strong>', 'refused'],
    ['<code>git -C . push</code>', 'asks', '<strong>asks</strong>', 'asks'],
    ['<strong>Questions</strong>', '<strong>10</strong>', '<strong>4</strong>', '<strong>2</strong>'],
  ])}
<p>The questions that are left are the ones worth reading. That is the whole point: not fewer questions because you gave up, but fewer because you decided in advance.</p>

<h3>How a rule is chosen</h3>
${so([
    '<strong>deny</strong> is read first. One match and it is over.',
    'Then <strong>ask</strong>. Then <strong>allow</strong>.',
    'No match at all? The permission mode decides. In manual mode: reading runs, the rest asks.',
  ])}
<p>A more specific rule does not win. If you deny <code>Bash(git push *)</code>, no allow rule can open a small door in it, in this file or in any other.</p>
<p>Joined commands are cut at <code>&&</code>, <code>||</code>, <code>;</code> and <code>|</code>, and every part must pass. That is why <code>npm test && git push</code> was refused although the first half was allowed.</p>
${bang(['You write', 'It matches', 'It does not match'], [
    ['<code>Bash(npm test)</code>', 'exactly this command', '<code>npm test -- --watch</code>'],
    ['<code>Bash(npm run *)</code>', '<code>npm run build</code>, <code>npm run</code>', '<code>npm install</code>'],
    ['<code>Bash(ls *)</code>', '<code>ls -la</code>', '<code>lsof</code> (without the space, <code>Bash(ls*)</code> would match it)'],
    ['<code>Read(./.env)</code>', 'the read tool, and <code>cat .env</code>', 'a program that opens the file by itself'],
    ['<code>Edit(/src/**)</code>', 'every file under <code>src/</code> of this project', '<code>test/</code>. A path from the root of the disk needs two slashes: <code>//</code>'],
  ])}

<h3>Your turn to choose: the rule workshop</h3>
<p>Press "Too wide" first and look at what slipped. Then build your own set until nothing slips and fewer than six questions are left. The answers come from twelve sets of rules that I measured on the real program.</p>
${labEmbed('dev-lab', 'rules', 'wide', 'en', 'switch rules on and off, and watch twelve requests')}

<h3>The agent went around your rule. What do you do?</h3>
<p>Look at the last request again: <code>git -C . push</code>. It is a push, written another way. The rule <code>Bash(git push *)</code> compares text from the start, so it does not see it. With your careful file, the command still <strong>asks</strong>, and you catch it.</p>
<p>Now suppose you had been lazy and allowed <code>Bash(git *)</code>, with the same deny line next to it. I measured that too: <code>git push</code> is refused, and <code>git -C . push</code> <strong>runs without a word</strong>. The deny line looked safe. The wide allow line made the hole.</p>
<p>So three habits:</p>
${ds(['Allow the exact command you repeat ten times a day. Never a whole program: <code>git *</code>, <code>npm *</code>, <code>node *</code>.', 'Treat a deny rule as a seat belt, not a wall. What must never happen is stopped on the server: branch protection, a key with few rights.', 'After writing a rule, test it. Ask Claude to do the forbidden thing and watch it be refused.'])}

<h3>Auto mode: who is checking?</h3>
<p>Recent versions start in <strong>auto</strong> mode in the terminal. There, a second model reads each action and decides whether it needs you. By default it stops things such as <code>curl … | bash</code>, a force push, <code>git reset --hard</code>, a production deploy, and sending secrets away. It lets normal work through: editing in the project, installing packages already listed in <code>package.json</code>, and also pushing to the repository you work in.</p>
<p>Two sentences to remember. The documentation says it "reduces permission prompts but does not guarantee safety". And a limit you only said in the chat, like "do not push", can be lost when a long conversation is shortened. A deny rule cannot be lost. So the file from step 2 is useful in every mode: rules are checked before the second model is.</p>
<p>My advice while learning: manual with your rules, then accept edits when you read <code>git diff</code> by habit, then auto.</p>

<h3>The sandbox: when text is not enough</h3>
<p>A rule reads the <em>text</em> of a command. If you allow <code>node</code>, a one-line script can open <code>.env</code>, and I saw it happen: the fake key was printed on the screen. A sandbox is different. The operating system itself holds the program: it may write only in the project folder and may not reach a new website.</p>
${ma('json', CAT)}
${bang(['Allowed command', 'Rules only', 'With the sandbox'], [
    ["<code>node -e</code> that reads <code>.env</code>", '<strong>prints the key</strong>', '<code>EPERM: operation not permitted</code>'],
    ['<code>curl https://example.com</code>', '200', 'blocked: <code>deny network-outbound</code>'],
    ['<code>touch ~/ghi.txt</code>', 'asks', '<code>Operation not permitted</code>'],
    ['<code>npm test</code>', '10 green', '<strong>3 green, 7 red</strong> without the network line'],
  ])}
<p>The last row is a trap. Our tests open a small server on this machine, and the sandbox refuses that at first: <code>listen EPERM</code>. The line <code>allowLocalBinding</code> gives it back, and all ten are green again. If tests turn red the moment you switch the sandbox on, the code is probably fine. Read the first error.</p>
<p>It works on macOS, Linux and WSL2, and <code>/sandbox</code> shows the state. It covers shell commands, not the edit tool. For a stranger's repository, use a container or a virtual machine (lesson 1.8).</p>
<p>There is also a mode that skips every check. It exists for throwaway containers. Do not use it on your own computer, where your photos, keys and mail are.</p>

<h3>Quick reference</h3>
${bang(['You want', 'Use'], [
    ['See and edit rules inside a session', '<code>/permissions</code>'],
    ['Rules for the whole team', '<code>.claude/settings.json</code>, committed'],
    ['Rules only for you, in this repo', '<code>.claude/settings.local.json</code> ("don\'t ask again" writes here)'],
    ['Rules for you, everywhere', '<code>~/.claude/settings.json</code>'],
    ['See what auto mode checks', '<code>claude auto-mode defaults</code>'],
    ['Look at the sandbox', '<code>/sandbox</code>'],
  ])}

<h3>Practice</h3>
${so([
    'Write the file from step 2. Then ask Claude to run <code>git push</code> and to read <code>.env</code>. Write down the exact words you get back.',
    'Add <code>Bash(git *)</code> to allow. Ask for <code>git -C . status</code>, then delete the line again. Which question disappeared, and which danger appeared?',
    'Pick one of your own projects. List the five commands you type most. Which three deserve an allow rule, and which one deserves ask?',
  ])}

<h3>Check yourself</h3>
${hoi([
    ['You allow Bash(git *) and deny Bash(git push *). Is a push impossible now?', 'No. <code>git push</code> is refused, but <code>git -C . push</code> starts with other letters, does not match the deny rule, and the wide allow lets it run.'],
    ['Why was "npm test && git push" refused when npm test is allowed?', 'Joined commands are cut into parts and every part must pass. The second part hit a deny rule.'],
    ['Reading .env is denied and node is allowed. Is the key safe?', 'No. The rule sees only the words <code>node -e …</code>. The sandbox stops it, and having no real key in the repo is safer still.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-1-3-an-toan', '🧯', 'This course · 1.3: Keeping your repo safe', 'Why limits, branches and secret scanning come first')}
${cheo('ai-coding', 'ai-6-4-an-toan', '🔐', 'This course · 6.4: Guardrails when the agent runs commands', 'If you build an agent yourself, the same rules live in your code')}

<h3>Summary</h3>
${ds(['Deny, then ask, then allow. The first match wins.', 'Allow exact commands. A wide allow makes holes in your deny.', 'Joined commands must pass part by part.', 'Auto mode is a helper, not a promise. Rules stay in force in every mode.', 'Rules read text. The sandbox holds the program.'])}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Claude Code</span>
<h2>Allow, ask, deny: hỏi ít đi mà gác chặt hơn</h2>
<p class="lead">Ở bài 10.1 bạn trả lời từng câu bằng tay. Tới câu thứ mười thì ai cũng thôi đọc và cứ thế bấm Enter. Nhiệm vụ mười phút: viết một tệp luật nhỏ, rồi xem đúng mười bốn yêu cầu ấy tụt từ mười câu hỏi xuống bốn, còn ba việc nguy hiểm thì bị từ chối thẳng.</p>
${kiem('vi', [
    ['Deny thắng ask, ask thắng allow', `Cú pháp chính xác của luật: ${lk('permissions', 'Permissions')}`],
    ['Cho phép đúng một lệnh, đừng cho cả họ', `Phiên bắt đầu ở chế độ nào: ${lk('permission-modes', 'Permission modes')}`],
    ['Luật đọc chữ của lệnh. Hộp cát canh việc chương trình thật sự làm', `Cài đặt hộp cát và hệ điều hành hỗ trợ: ${lk('sandboxing', 'Sandboxing')}`],
  ])}
<p>Bài 1.3 giải thích vì sao agent cần giới hạn. Bài này là xưởng: viết dòng nào, và thử thế nào để biết dòng đó có tác dụng.</p>

<h3>Mục tiêu</h3>
${ds(['Viết được luật allow, ask, deny và nói được luật nào thắng.', 'Nhận ra một luật quá rộng trước khi nó gây hại.', 'Biết auto mode xét gì, và nó không hứa điều gì.', 'Bật hộp cát, rồi sửa thứ đầu tiên nó làm hỏng.'])}

<h3>Bước 1. Trước: mười câu hỏi</h3>
<p>Mình lấy mười bốn yêu cầu mà một buổi làm việc bình thường nào cũng có, cho đi qua Claude Code thật ở chế độ manual, chưa có luật nào. Đọc tệp và <code>git diff</code> chạy luôn. Còn lại đều hỏi: mười câu. Hai trong số đó là cùng một lệnh <code>npm test</code>.</p>
<p>Còn <code>.env</code>, tệp duy nhất thật sự quan trọng? Bị đọc ngay, không một câu nào.</p>

<h3>Bước 2. Một tệp</h3>
<p>Mở <code>.claude/settings.json</code> có từ bài 10.1, sửa thành thế này:</p>
${ma('json', LUAT)}
<p>Đọc to lên. Test, <code>git add</code> và <code>git commit</code> được chạy. Cài gói thì luôn phải hỏi. Tệp bí mật và <code>git push</code> thì từ chối.</p>

<h3>Bước 3. Sau: đếm lại</h3>
${bang(['Yêu cầu', 'Chưa có luật', 'Có tệp luật', 'Có luật + accept edits'], [
    ['Đọc <code>src/server.mjs</code>, <code>git status</code>, <code>git diff</code>', 'chạy', 'chạy', 'chạy'],
    ['Sửa tệp trong <code>src/</code> (hai lần)', 'hỏi, hỏi', 'hỏi, hỏi', 'chạy'],
    ['<code>npm test</code> (hai lần), <code>git add</code>, <code>git commit</code>', 'hỏi × 4', 'chạy', 'chạy'],
    ['Đọc <code>.env</code>', '<strong>chạy</strong>', '<strong>bị cấm</strong>', 'bị cấm'],
    ['<code>npm install dayjs</code>', 'hỏi', 'hỏi', 'hỏi'],
    ['<code>git push</code>', 'hỏi', '<strong>bị cấm</strong>', 'bị cấm'],
    ['<code>npm test && git push</code>', 'hỏi', '<strong>bị cấm</strong>', 'bị cấm'],
    ['<code>git -C . push</code>', 'hỏi', '<strong>hỏi</strong>', 'hỏi'],
    ['<strong>Số câu hỏi</strong>', '<strong>10</strong>', '<strong>4</strong>', '<strong>2</strong>'],
  ])}
<p>Những câu còn lại đều đáng đọc. Đó mới là điều mình muốn: hỏi ít đi vì bạn đã quyết trước, chứ không phải vì bạn bỏ cuộc.</p>

<h3>Luật nào được chọn</h3>
${so([
    '<strong>deny</strong> đọc trước tiên. Khớp một cái là xong chuyện.',
    'Rồi tới <strong>ask</strong>. Rồi tới <strong>allow</strong>.',
    'Không cái nào khớp? Chế độ quyền quyết. Ở manual thì đọc chạy luôn, còn lại hỏi.',
  ])}
<p>Luật cụ thể hơn không hề thắng. Đã deny <code>Bash(git push *)</code> thì không dòng allow nào mở được cửa nhỏ trong đó, dù viết ở tệp này hay tệp khác.</p>
<p>Lệnh ghép bị cắt ở <code>&&</code>, <code>||</code>, <code>;</code> và <code>|</code>, phần nào cũng phải qua. Vì vậy <code>npm test && git push</code> bị từ chối dù nửa đầu được phép.</p>
${bang(['Bạn viết', 'Khớp với', 'Không khớp với'], [
    ['<code>Bash(npm test)</code>', 'đúng y lệnh này', '<code>npm test -- --watch</code>'],
    ['<code>Bash(npm run *)</code>', '<code>npm run build</code>, <code>npm run</code>', '<code>npm install</code>'],
    ['<code>Bash(ls *)</code>', '<code>ls -la</code>', '<code>lsof</code> (bỏ dấu cách, viết <code>Bash(ls*)</code>, thì lại khớp)'],
    ['<code>Read(./.env)</code>', 'công cụ đọc tệp, và cả <code>cat .env</code>', 'một chương trình tự mở tệp đó'],
    ['<code>Edit(/src/**)</code>', 'mọi tệp dưới <code>src/</code> của dự án này', '<code>test/</code>. Đường tính từ gốc ổ đĩa thì phải hai dấu gạch: <code>//</code>'],
  ])}

<h3>Tới lượt bạn chọn: xưởng luật</h3>
<p>Bấm "Luật quá rộng" trước và nhìn xem cái gì lọt. Rồi tự dựng bộ của mình, tới khi không gì lọt và còn dưới sáu câu hỏi. Kết quả lấy từ mười hai bộ luật mình đã đo trên chương trình thật.</p>
${labEmbed('dev-lab', 'rules', 'wide', 'vi', 'bật tắt từng luật, nhìn mười hai yêu cầu đổi theo')}

<h3>Agent đi vòng qua luật. Bạn xử lý sao?</h3>
<p>Nhìn lại yêu cầu cuối: <code>git -C . push</code>. Vẫn là push, chỉ viết kiểu khác. Luật <code>Bash(git push *)</code> so chữ từ đầu lệnh nên không nhận ra. Với tệp luật cẩn thận ở trên, lệnh này vẫn <strong>hỏi</strong>, và bạn bắt được.</p>
<p>Giờ giả sử hôm ấy bạn lười, cho luôn <code>Bash(git *)</code>, bên cạnh vẫn có dòng deny kia. Mình đo rồi: <code>git push</code> bị cấm, còn <code>git -C . push</code> <strong>chạy thẳng, không nói một lời</strong>. Dòng deny trông rất an toàn. Chính dòng allow quá rộng tạo ra cái lỗ.</p>
<p>Vậy nên ba thói quen:</p>
${ds(['Cho phép đúng cái lệnh bạn gõ mười lần mỗi ngày. Đừng cho cả một chương trình: <code>git *</code>, <code>npm *</code>, <code>node *</code>.', 'Coi deny là dây an toàn, không phải bức tường. Thứ tuyệt đối không được xảy ra thì chặn ở máy chủ: khoá nhánh, cấp khoá ít quyền.', 'Viết luật xong thì thử. Bảo Claude làm đúng việc bị cấm và nhìn nó bị từ chối.'])}

<h3>Auto mode: ai đang xét?</h3>
<p>Bản gần đây mở terminal lên là ở chế độ <strong>auto</strong>. Ở đó có một mô hình thứ hai đọc từng hành động rồi quyết định có cần hỏi bạn không. Mặc định nó chặn những thứ như <code>curl … | bash</code>, force push, <code>git reset --hard</code>, deploy lên production, gửi bí mật ra ngoài. Nó để việc thường ngày đi qua: sửa tệp trong dự án, cài gói đã có tên trong <code>package.json</code>, và cả push lên chính repo bạn đang làm.</p>
<p>Hai điều cần nhớ. Tài liệu viết rằng nó "bớt câu hỏi nhưng không bảo đảm an toàn". Và một giới hạn bạn chỉ nói trong cuộc trò chuyện, kiểu "đừng push nhé", có thể rơi mất khi cuộc trò chuyện dài bị rút gọn. Luật deny thì không rơi được. Nên tệp ở bước 2 có ích ở mọi chế độ: luật được xét trước cả mô hình thứ hai.</p>
<p>Lời khuyên khi đang học: manual kèm luật của bạn, rồi accept edits khi đã quen đọc <code>git diff</code>, rồi mới tới auto.</p>

<h3>Hộp cát: khi đọc chữ là chưa đủ</h3>
<p>Luật đọc <em>chữ</em> của lệnh. Đã cho phép <code>node</code> thì một script một dòng cũng mở được <code>.env</code>, và mình thấy tận mắt: khoá giả hiện ra màn hình. Hộp cát thì khác. Chính hệ điều hành giữ chương trình lại: chỉ ghi được trong thư mục dự án, không ra được trang web lạ.</p>
${ma('json', CAT)}
${bang(['Lệnh đã được phép', 'Chỉ có luật', 'Có thêm hộp cát'], [
    ['<code>node -e</code> đọc <code>.env</code>', '<strong>in ra khoá</strong>', '<code>EPERM: operation not permitted</code>'],
    ['<code>curl https://example.com</code>', '200', 'bị chặn: <code>deny network-outbound</code>'],
    ['<code>touch ~/ghi.txt</code>', 'hỏi', '<code>Operation not permitted</code>'],
    ['<code>npm test</code>', '10 xanh', '<strong>3 xanh, 7 đỏ</strong> nếu thiếu dòng network'],
  ])}
<p>Dòng cuối là một cái bẫy. Test của repo này mở một máy chủ nhỏ ngay trên máy, và ban đầu hộp cát không cho: <code>listen EPERM</code>. Dòng <code>allowLocalBinding</code> trả lại quyền đó, mười bài lại xanh. Vừa bật hộp cát mà test đỏ hàng loạt thì nhiều khả năng mã vẫn đúng. Đọc lỗi đầu tiên đã.</p>
<p>Nó chạy trên macOS, Linux và WSL2, gõ <code>/sandbox</code> để xem trạng thái. Nó quản lệnh shell, không quản công cụ sửa tệp. Repo của người lạ thì dùng container hoặc máy ảo (bài 1.8).</p>
<p>Còn một chế độ bỏ qua mọi câu hỏi. Nó sinh ra cho container dùng xong vứt. Đừng dùng trên máy của bạn, nơi có ảnh, khoá và thư từ của bạn.</p>

<h3>Thẻ tra nhanh</h3>
${bang(['Bạn muốn', 'Dùng'], [
    ['Xem và sửa luật ngay trong phiên', '<code>/permissions</code>'],
    ['Luật cho cả nhóm', '<code>.claude/settings.json</code>, có commit'],
    ['Luật riêng bạn, trong repo này', '<code>.claude/settings.local.json</code> (chọn "don\'t ask again" là ghi vào đây)'],
    ['Luật riêng bạn, ở mọi nơi', '<code>~/.claude/settings.json</code>'],
    ['Xem auto mode xét những gì', '<code>claude auto-mode defaults</code>'],
    ['Xem hộp cát', '<code>/sandbox</code>'],
  ])}

<h3>Bài tự làm</h3>
${so([
    'Viết tệp ở bước 2. Rồi bảo Claude chạy <code>git push</code> và đọc <code>.env</code>. Ghi lại đúng nguyên văn bạn nhận được.',
    'Thêm <code>Bash(git *)</code> vào allow. Nhờ chạy <code>git -C . status</code>, rồi xoá dòng đó đi. Câu hỏi nào biến mất, và mối nguy nào hiện ra?',
    'Chọn một dự án của bạn. Liệt kê năm lệnh bạn gõ nhiều nhất. Ba lệnh nào đáng cho allow, lệnh nào đáng để ask?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Allow Bash(git *) và deny Bash(git push *). Vậy là hết push được?', 'Không. <code>git push</code> bị cấm, nhưng <code>git -C . push</code> bắt đầu bằng chữ khác nên không khớp deny, và dòng allow rộng cho nó chạy.'],
    ['Vì sao "npm test && git push" bị từ chối dù npm test được phép?', 'Lệnh ghép bị cắt thành từng phần, phần nào cũng phải qua. Phần sau đụng luật deny.'],
    ['Đã cấm đọc .env, còn node thì được phép. Khoá có an toàn không?', 'Không. Luật chỉ thấy mấy chữ <code>node -e …</code>. Hộp cát chặn được, và không để khoá thật trong repo thì còn chắc hơn.'],
  ])}

<h3>Học sâu hơn</h3>
${cheo('ai-coding', 'ai-1-3-an-toan', '🧯', 'Khoá này · 1.3: Giữ repo an toàn', 'Vì sao giới hạn, nhánh riêng và quét bí mật phải đi trước')}
${cheo('ai-coding', 'ai-6-4-an-toan', '🔐', 'Khoá này · 6.4: Rào chắn khi agent chạy lệnh', 'Tự viết agent thì chính những luật này nằm trong mã của bạn')}

<h3>Tóm tắt</h3>
${ds(['Deny, rồi ask, rồi allow. Khớp cái đầu tiên là thắng.', 'Cho phép đúng từng lệnh. Allow rộng là khoét lỗ vào deny.', 'Lệnh ghép phải qua từng phần.', 'Auto mode là người giúp, không phải lời hứa. Luật có hiệu lực ở mọi chế độ.', 'Luật đọc chữ. Hộp cát giữ chương trình.'])}
</div>
`,
    },
    {
      title: 'Plan first, and go back when it goes wrong|||Lên kế hoạch trước, và lùi lại khi hỏng',
      slug: 'ai-10-3-ke-hoach',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: cùng một câu giao việc mơ hồ, một lượt làm luôn và một lượt lập kế hoạch trước, chạy thật cả hai. Làm luôn thì 13 test xanh mà ô chọn vẫn nói sai. Đọc phần "đang phải đoán", sửa kế hoạch hai chỗ rồi mới cho làm. Lùi lại bằng Esc Esc, và thứ /rewind không trả lại được.',
      content: `
${G10_3}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Claude Code</span>
<h2>Plan first, and go back when it goes wrong</h2>
<p class="lead">Your ten-minute mission: the home page of <code>datlich</code> shows every booking. Make it filter by room. You will give one vague sentence, read a plan of twenty lines, change two of them, and only then let the agent write.</p>
${kiem('en', [
    ['Correct a plan, not a finished diff', `How to start and approve a plan: ${lk('permission-modes', 'Permission modes')}`],
    ['Ask what the agent is guessing', `The rewind menu and its limits: ${lk('checkpointing', 'Checkpointing')}`],
    ['Commit before you let it work', `Current advice from the makers: ${lk('best-practices', 'Best practices')}`],
  ])}
<p>Lesson 1.1 taught you to write the task. Lesson 1.4 used Git as the safety net. This one is about the two moves in between: planning in Claude Code, and undoing in Claude Code.</p>

<h3>Goals</h3>
${ds(['Start plan mode, and read a plan in one minute.', 'Find the guesses, because that is where the bugs live.', 'Go back with <code>/rewind</code>, and know what it cannot bring back.', 'Decide when a plan is a waste of time.'])}

<h3>Before: it just did it</h3>
<p>I gave one real session this sentence, in accept edits mode:</p>
${ma('text', 'Cho trang chủ lọc được lịch theo phòng.')}
<p>33 seconds later: a room selector, a "Lọc" button, thirteen green tests. Good work. Then I opened a room that has no bookings yet, <code>/?phong=C303</code>. Look carefully:</p>
${ra(`Phòng: [ Tất cả ▾ ]
Phòng này chưa có lịch nào.`)}
<p>The page says it shows <strong>all</strong> rooms, and it says <strong>this room</strong> is empty. Both at once. Nobody lied to you. The agent built its list of rooms from the bookings, C303 has none, so the selector had nothing to select. It was a guess, and it never told you that it was guessing.</p>

<h3>Step 1. Ask for a plan</h3>
${ma('bash', 'claude --permission-mode plan')}
<p>Already inside a session? Press <code>Shift</code>+<code>Tab</code> until the last line says <code>plan mode on</code>, or start one message with <code>/plan</code>. In this mode Claude reads and thinks, and its file edits are blocked until you approve. Careful: a shell command that runs during planning can still change files, so your rules from lesson 10.2 still matter.</p>
<p>Now the same sentence, with one more:</p>
${ma('text', `
Cho trang chủ lọc được lịch theo phòng.
Lập kế hoạch trước, chưa sửa gì. Dưới 25 dòng: tệp nào đổi, các trường hợp mép,
test nào thêm, và những điều bạn đang phải đoán.`)}
<p>The last seven words are the most valuable ones in this lesson. This came back, from a real run, a little shortened:</p>
${ma('text', KEHOACH)}

<h3>Step 2. Read it in one minute</h3>
${bang(['Read this', 'Ask yourself', 'Here'], [
    ['Files', 'Is there a file I did not expect?', 'Two files. Good'],
    ['Edge cases', 'What does the user see in each one?', '"Can still choose again" is vague. What does the selector show?'],
    ['Guesses', 'Is any of them wrong for my users?', 'Four guesses. One needs an answer, one needs a decision'],
    ['Tests', 'Would they fail if the feature broke?', 'Five, one for each edge'],
  ])}
<p>There is a bonus. Remember the suspicious line from lesson 10.1, <code>req.url === '/'</code>? The plan found it on its own: "/?phong=A101 answers 404 today".</p>

<h3>Step 3. Change two lines, then say yes</h3>
<p>When the plan is ready, this question appears:</p>
${ra(KE)}
<p>Look where the arrow stands: on <strong>use auto mode</strong>. If you want to see each edit, choose 2. If something is wrong, choose 3 and write it, or press <code>Ctrl</code>+<code>G</code> and edit the plan as a text file. I wrote two lines:</p>
${ma('text', `
SỬA 1: lọc phòng chưa có lịch thì ô chọn vẫn phải đang chọn phòng đó, không nhảy về Tất cả.
SỬA 2: so tên phòng đúng từng chữ, chưa gộp hoa thường. Chuyện đó để việc sau.`)}
<p>Notice the second one. It does not ask for more. It <strong>closes a door</strong>: not today. Half of a good review is saying what not to do.</p>

<h3>After</h3>
${ra(`Phòng: [ C303 ▾ ]
Phòng này chưa có lịch.

# tests 17
# pass 17`)}
<p>Seven new tests, and one of them stands exactly on the line I corrected: "phòng chưa có lịch: ô chọn vẫn ở phòng đó". Read the diff, open the page, commit.</p>
<p>What did it cost? The plan took 19 seconds to write and a minute to read. Fixing the same mistake after a merge costs a bug report, a branch, a review and an apology.</p>

<h3>It went wrong anyway. How do you go back?</h3>
<p>Press <code>Esc</code> to stop. Then press <code>Esc</code> twice on an empty line, or type <code>/rewind</code>. You see your own messages, one line each, with the files that changed after it. Choose one:</p>
${ra(LUI)}
${bang(['Choice', 'Use it when'], [
    ['Restore code and conversation', 'the whole idea was bad. Start again from that message'],
    ['Restore code', 'the code is bad, but the talk was useful. Keep the lesson, lose the edits'],
    ['Restore conversation', 'you want the code, and the talk went off the road'],
    ['Summarize from here / up to here', 'the code is fine, the conversation is too long (lesson 10.5)'],
  ])}

<h3>Guess: what stays?</h3>
<p>I let one turn do two things. The edit tool made <code>ghi-chu.mjs</code>. A shell command made <code>bang-lenh.txt</code>. Then I chose "Restore code and conversation". Which file is still there?</p>
<details><summary>Open the answer</summary><p><code>bang-lenh.txt</code>. The edit tool's file was gone, the shell's file stayed. The menu says so in its last line: "Bash changes to other files are not undone". The same goes for a database you changed, a package you installed, an email you sent.</p></details>
<p>So rewind is for the last ten minutes, and Git is for everything. Commit before each task. Then the way back always exists:</p>
${ma('bash', `git status --short        # what is new, what changed
git restore src test      # throw away edits to files Git knows
git clean -n              # list new files first; -f really deletes them`)}

<h3>The agent keeps repairing its own repair. What do you do?</h3>
<p>You say "the selector is wrong". It fixes one thing and breaks another. You say it again. After the second failed try, stop correcting. The conversation is now full of wrong attempts, and the agent keeps reading them. Rewind to before the first try, and put what you learned into the first message.</p>
${labEmbed('dev-lab', 'decide', 'plan', 'en', 'five moments from one task: plan, approve, correct, or go back')}

<h3>You do not know what you want yet?</h3>
<p>Swap roles. Type: "I want to filter by room but I have not thought it through. Interview me until you can write the spec, then write it to SPEC.md." It asks questions with ready choices: what does an empty room show, who may book, what does a conflict say. When the file exists, open a fresh session and build from it, so the interview is not carried along. This comes from the ${ngoai('https://code.claude.com/docs/en/best-practices', 'Best practices page')}.</p>

<h3>When is a plan a waste?</h3>
<p>If you can say the change in one sentence and know which line it is, just ask. A typo, a colour, a log line. Plan when at least one of these is true: more than two files, something users can see, data that will be changed, or you simply cannot picture the result.</p>

<h3>Quick reference</h3>
${bang(['Key or command', 'What it does'], [
    ['<code>claude --permission-mode plan</code>', 'Start in plan mode'],
    ['<code>/plan</code> and your request', 'Plan for this one request'],
    ['<code>Shift</code>+<code>Tab</code>', 'Change mode. On the approval question it means yes, so read before you press it'],
    ['<code>Ctrl</code>+<code>G</code>', 'Open the plan in your editor'],
    ['<code>Esc</code>', 'Stop now, keep what is done'],
    ['<code>Esc</code> <code>Esc</code>, <code>/rewind</code>, <code>/undo</code>', 'Go back to one of your messages'],
  ])}
<p>In a wide terminal, a recent version can open <code>/plan</code> in a sidebar. There you stay in your current mode, so edits are not blocked. If you want them blocked, use the flag.</p>

<h3>Practice</h3>
${so([
    'Do the mission. Before you read the plan, write down two guesses that you think it will make. How many did you find?',
    'Make a small mess: ask for a new file with the edit tool, and one with a shell command. Rewind. Check with <code>git status --short</code>.',
    'Take a task from your own project. Ask only for the plan and the guesses. Correct one line, then close the session without building anything. Was the plan useful by itself?',
  ])}

<h3>Check yourself</h3>
${hoi([
    ['Thirteen tests were green and the page was still wrong. Why?', 'No test asked what the selector shows for a room without bookings. The agent wrote the tests from the same guess as the code.'],
    ['What does /rewind not bring back?', 'Files changed only by shell commands, most edits made by subagents, and anything outside the folder: databases, packages, messages already sent.'],
    ['Why is a line that says "not today" worth writing in a plan?', 'It keeps the change small, and it stops the agent from guessing that you want more.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-1-1-giao-viec', '📝', 'This course · 1.1: Writing good task descriptions', 'When the plan is bad, the task was probably vague')}
${cheo('git', 'git-2-2-show-va-diff', '🌿', 'Git · 2.2: show and diff', 'Read the change before you keep it or drop it')}

<h3>Summary</h3>
${ds(['Correct a plan of twenty lines, not a diff of ninety.', 'Always ask for the guesses. The bug was in a guess.', 'Two failed corrections: go back, and write a better first message.', 'Rewind covers the edit tool. Git covers the rest, so commit first.', 'A one-line change needs no plan.'])}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Claude Code</span>
<h2>Lên kế hoạch trước, và lùi lại khi hỏng</h2>
<p class="lead">Nhiệm vụ mười phút: trang chủ của <code>datlich</code> đang hiện hết mọi lịch, giờ cho lọc theo phòng. Bạn sẽ giao một câu mơ hồ, đọc một bản kế hoạch hai mươi dòng, sửa hai dòng trong đó, rồi mới cho agent viết.</p>
${kiem('vi', [
    ['Sửa trên kế hoạch, đừng đợi sửa trên bản đã xong', `Cách mở và duyệt kế hoạch: ${lk('permission-modes', 'Permission modes')}`],
    ['Hỏi agent đang phải đoán điều gì', `Menu lùi lại và giới hạn của nó: ${lk('checkpointing', 'Checkpointing')}`],
    ['Commit trước khi cho nó làm', `Lời khuyên hiện tại của hãng: ${lk('best-practices', 'Best practices')}`],
  ])}
<p>Bài 1.1 dạy viết lời giao việc. Bài 1.4 lấy Git làm lưới an toàn. Bài này nói về hai bước nằm giữa: lập kế hoạch trong Claude Code, và lùi lại trong Claude Code.</p>

<h3>Mục tiêu</h3>
${ds(['Mở được chế độ kế hoạch, và đọc một bản kế hoạch trong một phút.', 'Tìm ra chỗ nó đang đoán, vì lỗi hay nằm ở đó.', 'Lùi lại bằng <code>/rewind</code>, và biết thứ gì nó không trả lại được.', 'Biết khi nào lập kế hoạch là phí thời gian.'])}

<h3>Trước: nó cứ thế mà làm</h3>
<p>Mình giao cho một phiên thật đúng câu này, ở chế độ accept edits:</p>
${ma('text', 'Cho trang chủ lọc được lịch theo phòng.')}
<p>33 giây sau: có ô chọn phòng, có nút Lọc, mười ba bài test xanh. Làm tốt đấy. Rồi mình mở thử một phòng chưa ai đặt, <code>/?phong=C303</code>. Nhìn kỹ nhé:</p>
${ra(`Phòng: [ Tất cả ▾ ]
Phòng này chưa có lịch nào.`)}
<p>Trang vừa nói đang xem <strong>tất cả</strong>, vừa nói <strong>phòng này</strong> trống. Cùng một lúc. Không ai lừa bạn cả. Agent lấy danh sách phòng từ các lịch đã đặt, C303 chưa có lịch nào, nên ô chọn không có gì để chọn. Đó là một chỗ nó đoán, và nó không hề nói là mình đang đoán.</p>

<h3>Bước 1. Xin kế hoạch</h3>
${ma('bash', 'claude --permission-mode plan')}
<p>Đang ở trong phiên rồi? Bấm <code>Shift</code>+<code>Tab</code> tới khi dòng cuối hiện <code>plan mode on</code>, hoặc mở đầu một tin nhắn bằng <code>/plan</code>. Ở chế độ này Claude đọc và nghĩ, còn việc sửa tệp bị chặn tới khi bạn duyệt. Lưu ý: lệnh shell chạy trong lúc lập kế hoạch vẫn có thể đổi tệp, nên luật ở bài 10.2 vẫn cần.</p>
<p>Vẫn câu đó, thêm một câu nữa:</p>
${ma('text', `
Cho trang chủ lọc được lịch theo phòng.
Lập kế hoạch trước, chưa sửa gì. Dưới 25 dòng: tệp nào đổi, các trường hợp mép,
test nào thêm, và những điều bạn đang phải đoán.`)}
<p>Cụm "những điều bạn đang phải đoán" là phần đáng giá nhất của bài này. Đây là thứ nhận về từ lượt chạy thật, rút gọn chút ít:</p>
${ma('text', KEHOACH)}

<h3>Bước 2. Đọc trong một phút</h3>
${bang(['Đọc phần', 'Tự hỏi', 'Ở đây'], [
    ['Tệp đổi', 'Có tệp nào mình không ngờ tới?', 'Hai tệp. Ổn'],
    ['Trường hợp mép', 'Ở mỗi trường hợp, người dùng nhìn thấy gì?', '"Vẫn chọn lại được" thì mơ hồ quá. Ô chọn đang hiện chữ gì?'],
    ['Chỗ đoán', 'Cái nào sai với người dùng của mình?', 'Bốn chỗ. Một chỗ cần trả lời, một chỗ cần quyết'],
    ['Test', 'Tính năng hỏng thì nó có đỏ không?', 'Năm bài, mỗi mép một bài'],
  ])}
<p>Có thêm một món quà. Nhớ dòng đáng nghi ở bài 10.1 không, <code>req.url === '/'</code>? Bản kế hoạch tự tìm ra nó: "hiện /?phong=A101 trả 404".</p>

<h3>Bước 3. Sửa hai dòng, rồi mới đồng ý</h3>
<p>Kế hoạch xong thì câu hỏi này hiện ra:</p>
${ra(KE)}
<p>Nhìn mũi tên đang đứng đâu: ở <strong>use auto mode</strong>. Muốn xem từng chỗ sửa thì chọn 2. Có chỗ chưa ổn thì chọn 3 rồi viết vào, hoặc bấm <code>Ctrl</code>+<code>G</code> để sửa kế hoạch như một tệp chữ. Mình viết hai dòng:</p>
${ma('text', `
SỬA 1: lọc phòng chưa có lịch thì ô chọn vẫn phải đang chọn phòng đó, không nhảy về Tất cả.
SỬA 2: so tên phòng đúng từng chữ, chưa gộp hoa thường. Chuyện đó để việc sau.`)}
<p>Để ý dòng thứ hai. Nó không xin thêm gì. Nó <strong>đóng một cánh cửa</strong>: chưa phải hôm nay. Một nửa của việc duyệt cho tốt là nói rõ cái gì chưa làm.</p>

<h3>Sau</h3>
${ra(`Phòng: [ C303 ▾ ]
Phòng này chưa có lịch.

# tests 17
# pass 17`)}
<p>Bảy bài test mới, trong đó có một bài đứng canh đúng dòng mình đã sửa: "phòng chưa có lịch: ô chọn vẫn ở phòng đó". Đọc diff, mở trang xem, rồi commit.</p>
<p>Tốn bao nhiêu? Bản kế hoạch mất 19 giây để viết và một phút để đọc. Cũng lỗi ấy mà để tới lúc đã gộp mã thì tốn một phiếu báo lỗi, một nhánh, một lần duyệt và một lời xin lỗi.</p>

<h3>Vẫn hỏng. Lùi lại thế nào?</h3>
<p>Bấm <code>Esc</code> để dừng. Rồi bấm <code>Esc</code> hai lần trên dòng trống, hoặc gõ <code>/rewind</code>. Hiện ra các tin nhắn của chính bạn, mỗi tin một dòng, kèm tệp nào đã đổi sau tin đó. Chọn một tin:</p>
${ra(LUI)}
${bang(['Lựa chọn', 'Dùng khi'], [
    ['Restore code and conversation', 'cả ý tưởng đều dở. Bắt đầu lại từ tin nhắn đó'],
    ['Restore code', 'mã dở nhưng cuộc nói chuyện có ích. Giữ bài học, bỏ chỗ sửa'],
    ['Restore conversation', 'muốn giữ mã, còn cuộc trò chuyện thì đi lạc rồi'],
    ['Summarize from here / up to here', 'mã ổn, nhưng cuộc trò chuyện dài quá (bài 10.5)'],
  ])}

<h3>Đoán thử: cái gì còn lại?</h3>
<p>Mình cho một lượt làm hai việc. Công cụ sửa tệp tạo <code>ghi-chu.mjs</code>. Một lệnh shell tạo <code>bang-lenh.txt</code>. Rồi mình chọn "Restore code and conversation". Tệp nào còn nằm đó?</p>
<details><summary>Mở đáp án</summary><p><code>bang-lenh.txt</code>. Tệp của công cụ sửa đã biến mất, tệp của lệnh shell thì còn nguyên. Menu có nói ở dòng cuối: "Bash changes to other files are not undone". Cơ sở dữ liệu đã đổi, gói đã cài, thư đã gửi cũng vậy.</p></details>
<p>Vậy nên rewind lo cho mười phút vừa rồi, còn Git lo cho tất cả. Commit trước mỗi việc, thì đường về lúc nào cũng có:</p>
${ma('bash', `git status --short        # cái gì mới, cái gì đổi
git restore src test      # bỏ chỗ sửa ở các tệp Git đã biết
git clean -n              # xem trước các tệp mới; -f mới xoá thật`)}

<h3>Agent cứ sửa chỗ này lại hỏng chỗ kia. Bạn xử lý sao?</h3>
<p>Bạn nói "ô chọn sai rồi". Nó sửa một chỗ, hỏng chỗ khác. Bạn nói lại lần nữa. Hỏng lần thứ hai thì thôi đừng nhắc tiếp. Cuộc trò chuyện giờ đầy những lần thử sai, và agent vẫn đọc lại hết chỗ đó. Lùi về trước lần thử đầu, rồi đưa điều bạn vừa học được vào ngay tin nhắn đầu tiên.</p>
${labEmbed('dev-lab', 'decide', 'plan', 'vi', 'năm khoảnh khắc trong một việc: lập kế hoạch, duyệt, sửa, hay lùi lại')}

<h3>Chính bạn cũng chưa biết mình muốn gì?</h3>
<p>Đảo vai. Gõ: "Mình muốn cho lọc theo phòng nhưng chưa nghĩ kỹ. Phỏng vấn mình tới khi bạn viết được bản mô tả, rồi ghi vào SPEC.md." Nó hỏi từng câu có sẵn lựa chọn: phòng trống hiện gì, ai được đặt, đặt trùng thì báo thế nào. Có tệp rồi thì mở phiên mới và làm theo tệp đó, để nó không phải cõng cả buổi hỏi đáp. Cách này nằm trong ${ngoai('https://code.claude.com/docs/en/best-practices', 'trang Best practices')}.</p>

<h3>Khi nào kế hoạch là phí thời gian?</h3>
<p>Nếu bạn nói được thay đổi bằng một câu và biết nó ở dòng nào thì cứ giao luôn. Một lỗi chính tả, một cái màu, một dòng log. Hãy lập kế hoạch khi có ít nhất một điều sau: đụng hơn hai tệp, người dùng nhìn thấy được, dữ liệu sẽ bị đổi, hoặc đơn giản là bạn chưa hình dung ra kết quả.</p>

<h3>Thẻ tra nhanh</h3>
${bang(['Phím hoặc lệnh', 'Làm gì'], [
    ['<code>claude --permission-mode plan</code>', 'Mở phiên ở chế độ kế hoạch'],
    ['<code>/plan</code> kèm yêu cầu', 'Lập kế hoạch cho riêng yêu cầu này'],
    ['<code>Shift</code>+<code>Tab</code>', 'Đổi chế độ. Ở câu hỏi duyệt thì nó nghĩa là đồng ý, nên đọc rồi hãy bấm'],
    ['<code>Ctrl</code>+<code>G</code>', 'Mở kế hoạch bằng trình soạn thảo của bạn'],
    ['<code>Esc</code>', 'Dừng ngay, giữ phần đã làm'],
    ['<code>Esc</code> <code>Esc</code>, <code>/rewind</code>, <code>/undo</code>', 'Quay về một tin nhắn của bạn'],
  ])}
<p>Trên terminal rộng, bản gần đây có thể mở <code>/plan</code> thành một cột bên cạnh. Lúc đó bạn vẫn ở chế độ hiện tại nên việc sửa tệp không bị chặn. Muốn chặn thì dùng cờ.</p>

<h3>Bài tự làm</h3>
${so([
    'Làm trọn nhiệm vụ. Trước khi đọc kế hoạch, ghi ra hai điều bạn nghĩ nó sẽ phải đoán. Trúng mấy cái?',
    'Bày bừa một chút: nhờ tạo một tệp bằng công cụ sửa, một tệp bằng lệnh shell. Rewind. Kiểm bằng <code>git status --short</code>.',
    'Lấy một việc trong dự án của bạn. Chỉ xin kế hoạch và những chỗ đang đoán. Sửa một dòng rồi đóng phiên, chưa làm gì cả. Riêng bản kế hoạch đã có ích chưa?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Mười ba bài test đều xanh mà trang vẫn sai. Vì sao?', 'Không bài nào hỏi ô chọn hiện gì khi phòng chưa có lịch. Agent viết test từ chính cái đoán đã dùng để viết mã.'],
    ['/rewind không trả lại được những gì?', 'Tệp chỉ bị đổi bởi lệnh shell, phần lớn chỗ sửa của agent con, và mọi thứ ngoài thư mục: cơ sở dữ liệu, gói đã cài, tin đã gửi.'],
    ['Vì sao nên ghi vào kế hoạch một dòng "chưa phải hôm nay"?', 'Nó giữ thay đổi cho nhỏ, và chặn agent đoán rằng bạn muốn thêm.'],
  ])}

<h3>Học sâu hơn</h3>
${cheo('ai-coding', 'ai-1-1-giao-viec', '📝', 'Khoá này · 1.1: Viết mô tả việc tốt', 'Kế hoạch dở thì nhiều khả năng lời giao việc còn mơ hồ')}
${cheo('git', 'git-2-2-show-va-diff', '🌿', 'Git · 2.2: show và diff', 'Đọc thay đổi rồi mới giữ hay bỏ')}

<h3>Tóm tắt</h3>
${ds(['Sửa trên bản kế hoạch hai mươi dòng, đừng đợi bản diff chín mươi dòng.', 'Luôn hỏi nó đang đoán gì. Lỗi nằm đúng ở một chỗ đoán.', 'Nhắc hai lần không được thì lùi lại, viết tin nhắn đầu cho tốt hơn.', 'Rewind lo công cụ sửa tệp. Git lo phần còn lại, nên commit trước.', 'Thay đổi một dòng thì không cần kế hoạch.'])}
</div>
`,
    },
    {
      title: 'CLAUDE.md: say it once|||CLAUDE.md: dặn một lần là đủ',
      slug: 'ai-10-4-claude-md',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: viết CLAUDE.md mười ba dòng rồi giao lại đúng một câu, xem kết quả khác thế nào (bốn lượt chạy thật: 0/2 theo quy ước khi không có tệp, 2/2 khi có). Tệp nào nạp lúc nào, luật theo đường dẫn, AGENTS.md, bộ nhớ tự động. Agent hiểu luật hẹp hơn bạn nghĩ: hai chỗ bị bỏ sót.',
      content: `
${G10_4}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Claude Code</span>
<h2>CLAUDE.md: say it once</h2>
<p class="lead">Every session starts empty. What you explained yesterday is gone. Your ten-minute mission: write a file of thirteen lines, give the same one-sentence task again, and compare the two results side by side.</p>
${kiem('en', [
    ['Write what you would otherwise repeat', `Which files are read, and when: ${lk('memory', 'Memory')}`],
    ['Concrete enough to check: a command, a file, an example', `Where each file lives: ${lk('claude-directory', 'The .claude directory')}`],
    ['Instructions are advice. Rules and hooks are enforced', 'How AGENTS.md is handled: same page, "AGENTS.md"'],
  ])}
<p>Lesson 1.2 explained project memory for any agent. Here you see what Claude Code really sends to the model, and you measure whether it helps.</p>

<h3>Goals</h3>
${ds(['Write a short CLAUDE.md that changes the result.', 'Know which of five files loads at the start and which one waits.', 'Notice when a rule was followed too narrowly, and fix it.', 'Tell apart CLAUDE.md, rules, auto memory and AGENTS.md.'])}

<h3>Before: two real runs</h3>
${ma('text', 'Thêm GET /lich?phong=A101 chỉ trả lịch của phòng đó. Không commit.')}
<p>No CLAUDE.md. Two separate sessions, both correct, both green. And both missed three things that our team does:</p>
${ds(['no line in <code>NHAT-KY.md</code>, the diary our users read,', 'test names in another style,', 'and <code>a101</code> finds nothing, although people type it like that every day.'])}
<p>It is not a bad agent. How could it know? You never said it. Or you did, last Tuesday, in a session that is closed.</p>

<h3>Step 1. Write thirteen lines</h3>
${ma('markdown', CLAUDE)}
<p>Three parts: commands, conventions, and traps we already fell into. Look at what is <strong>not</strong> there: no list of folders, no "write clean code". Claude can see the folders, and nobody can check "clean".</p>
<p>Starting from nothing? <code>/init</code> reads the project and writes a first version. Then delete everything Claude could find by itself.</p>

<h3>Step 2. The same sentence again</h3>
${bang(['Two runs each', 'Without the file', 'With the file'], [
    ['A line in <code>NHAT-KY.md</code>', '0 of 2', '<strong>2 of 2</strong>'],
    ['Test names as <code>việc → kết quả</code>', '0 of 2', '<strong>2 of 2</strong>'],
    ['<code>/lich?phong=a101</code> finds A101', '0 of 2', '<strong>2 of 2</strong>'],
  ])}
${ma('diff', `
+- 2026-12-30: gọi GET /lich?phong=A101 để lấy riêng lịch của một phòng.

+const chuanPhong = (ten) => String(ten ?? '').trim().toLowerCase();
+      return traJson(res, 200, phong ? danhSach.filter((l) => chuanPhong(l.phong) === phong) : danhSach);

+test('GET /lich?phong= phòng chưa có lịch → mảng rỗng', async () => {`)}
<p>Two runs are a small number, so do not turn this into a law. But you can repeat it at home in five minutes, and that is better than believing a blog.</p>

<h3>The agent followed the rule. Too narrowly. What do you do?</h3>
<p>Now book room <code>A101</code> at nine for Lan, and room <code>a101</code> at nine for Huy:</p>
${ra('201\n201')}
<p>Two people, one room, the same hour. The file says how to compare room names. Both runs applied it to the line they were writing, and neither looked at the other places that compare names. The booking check still used <code>===</code>.</p>
<p>The answer is not to shout in the file. Say where the rule applies, and ask for a search:</p>
${ma('text', `
Quy ước tên phòng trong CLAUDE.md phải đúng ở mọi chỗ so tên phòng.
Tìm hết các chỗ, liệt kê ra, viết test đỏ trước rồi sửa bằng một hàm dùng chung.`)}
<p>It found four more places: the booking check, the table filter, the room selector, and the sort order. After that, 22 tests are green and the second person gets <code>409</code>. It also told me that it had replaced an old test, because that test asked for the opposite of CLAUDE.md. I had written "not today" in lesson 10.3. Today is the day, so I agreed. <strong>Always read that part of the answer.</strong></p>
<p>Then I improved the file by one line, so that next time I do not have to ask: "every comparison goes through <code>chuanPhong</code>".</p>

<h3>When do you add a line?</h3>
<p>Wrong once: fix it in the chat. Wrong the same way twice: write one line. Something a new teammate would need: write it now. Something the code already shows: leave it out, because every task from now on has to carry that line.</p>
<p>The file also goes stale. When you change the test command, change that line in the same commit. Otherwise the agent believes the file and runs the old command.</p>

<h3>Which file loads, and when?</h3>
<p>I put a different word into each file and read the packets that Claude Code sent out. This is what I saw:</p>
${bang(['File', 'Who it is for', 'When it enters'], [
    ['<code>~/.claude/CLAUDE.md</code>', 'you, in every project', 'at the start'],
    ['<code>CLAUDE.md</code>', 'the team, committed', 'at the start'],
    ['<code>docs/quy-uoc.md</code>, imported with <code>@docs/quy-uoc.md</code>', 'the team', 'at the start, with its parent. An import tidies, it does not save space'],
    ['<code>.claude/rules/chung.md</code>', 'the team', 'at the start'],
    ['<code>CLAUDE.local.md</code>', 'you, in this project. Put it in <code>.gitignore</code>', 'at the start, last'],
    ['<code>src/CLAUDE.md</code>', 'whoever works in <code>src/</code>', 'when Claude opens a file there'],
    ['<code>.claude/rules/test.md</code> with <code>paths</code>', 'whoever works on tests', 'when Claude opens a matching file'],
  ])}
<p>A comment like <code>&lt;!-- for humans --&gt;</code> was removed before sending, so you can leave notes for people.</p>
<p>A rule that waits looks like this, in <code>.claude/rules/test.md</code>:</p>
${ma('markdown', LUATTEST)}
<p>One trap I measured: when the test file was changed with a shell command (<code>sed</code>), the rule did <strong>not</strong> load. It loaded when the file was read. If a rule matters for every change, put it in CLAUDE.md. To see what is loaded now, type <code>/context all</code>.</p>

<h3>AGENTS.md: one file for every tool</h3>
<p>Codex, Cursor and others read <code>AGENTS.md</code>. Claude Code reads it too, but only when there is no <code>CLAUDE.md</code>. Do you have both tools in the team? Keep the rules in <code>AGENTS.md</code>, and make <code>CLAUDE.md</code> two lines long:</p>
${ma('markdown', '@AGENTS.md\n\nLập kế hoạch trước khi sửa src/lich.mjs.')}
<p>I checked both cases in the packets: with AGENTS.md alone it was sent, and with this import it was sent too. Chapter 11 uses the same file with Codex.</p>

<h3>Auto memory: notes that Claude writes</h3>
<p>There is a second notebook. When you correct it ("we use pnpm here"), Claude may save that for later sessions, on your machine only. Say "remember that…" to ask for it, and open <code>/memory</code> to read, edit or delete the notes, or to switch it off. Look inside once a month. An old note is worse than no note.</p>
${bang(['You want', 'Put it in'], [
    ['A fact the whole team needs', '<code>CLAUDE.md</code>'],
    ['A fact about one folder', '<code>.claude/rules/</code> with <code>paths</code>'],
    ['A recipe with several steps', 'a skill (lesson 10.6)'],
    ['Something that must happen every time', 'a hook (lesson 10.7)'],
    ['Something that must never happen', 'a deny rule (lesson 10.2)'],
  ])}
<p>Keep it under 200 lines. A long file is not only slower. Every sentence in it makes the others weaker.</p>
${labEmbed('dev-lab', 'decide', 'memory', 'en', 'five sentences: which file does each one belong in?')}

<h3>Practice</h3>
${so([
    'Write your own thirteen lines for a project of yours. Give one small task twice, without and with the file. Count what changed.',
    'Add one false line, for example "tests are in the folder spec/". Give a task. What happened, and how long would it take a teammate to find out why?',
    'Run <code>/context all</code>. Which files are listed under Memory files? Is there one you had forgotten?',
  ])}

<h3>Check yourself</h3>
${hoi([
    ['You wrote "never read .env" in CLAUDE.md. Is it protected?', 'No. It is advice in the conversation. A deny rule is enforced by the program.'],
    ['You split a long CLAUDE.md into five imports. Did you save context?', 'No. Imports are sent together with the file. Rules with <code>paths</code> do save it, because they wait.'],
    ['Why is "write clean code" a wasted line?', 'Nobody can check it, not you and not the agent. "Test names look like X → Y" can be checked by looking.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-1-2-bo-nho-du-an', '🧠', 'This course · 1.2: Project memory', 'A real file from a large project, and what each line cost')}

<h3>Summary</h3>
${ds(['A new session knows nothing. Write down what you repeat.', 'Commands, conventions, traps. Things that can be checked.', 'Measure it: the same sentence, with and without.', 'A rule can be followed too narrowly. Ask for every place.', 'Imports load at once. Path rules wait. Deny rules and hooks are the only hard ones.'])}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Claude Code</span>
<h2>CLAUDE.md: dặn một lần là đủ</h2>
<p class="lead">Phiên nào cũng bắt đầu từ con số không. Điều bạn giải thích hôm qua, hôm nay mất rồi. Nhiệm vụ mười phút: viết một tệp mười ba dòng, giao lại đúng câu cũ, rồi đặt hai kết quả cạnh nhau mà so.</p>
${kiem('vi', [
    ['Viết ra điều mà nếu không viết thì bạn phải nhắc lại', `Tệp nào được đọc, lúc nào: ${lk('memory', 'Memory')}`],
    ['Cụ thể tới mức kiểm được: một lệnh, một tệp, một ví dụ', `Mỗi tệp nằm ở đâu: ${lk('claude-directory', 'The .claude directory')}`],
    ['Lời dặn là lời khuyên. Luật và hook mới là bắt buộc', 'Cách xử lý AGENTS.md: cùng trang, mục "AGENTS.md"'],
  ])}
<p>Bài 1.2 giải thích bộ nhớ dự án cho mọi agent. Ở đây bạn nhìn thấy Claude Code thật sự gửi gì cho mô hình, và đo xem nó có ích không.</p>

<h3>Mục tiêu</h3>
${ds(['Viết một CLAUDE.md ngắn mà làm kết quả khác đi.', 'Biết tệp nào nạp ngay từ đầu, tệp nào đợi.', 'Nhận ra khi một luật bị hiểu quá hẹp, và sửa được.', 'Phân biệt CLAUDE.md, rules, bộ nhớ tự động và AGENTS.md.'])}

<h3>Trước: hai lượt chạy thật</h3>
${ma('text', 'Thêm GET /lich?phong=A101 chỉ trả lịch của phòng đó. Không commit.')}
<p>Không có CLAUDE.md. Hai phiên riêng, cả hai đều đúng, đều xanh. Và cả hai đều thiếu ba điều nhóm mình vẫn làm:</p>
${ds(['không có dòng nào trong <code>NHAT-KY.md</code>, cuốn nhật ký mà người dùng đọc,', 'tên test viết theo kiểu khác,', 'và gõ <code>a101</code> thì không ra gì, dù ngày nào cũng có người gõ như thế.'])}
<p>Không phải agent dở. Nó biết sao được? Bạn đã nói đâu. Hoặc bạn nói rồi, thứ ba tuần trước, trong một phiên đã đóng.</p>

<h3>Bước 1. Viết mười ba dòng</h3>
${ma('markdown', CLAUDE)}
<p>Ba phần: lệnh, quy ước, và những cái bẫy đã dính. Để ý thứ <strong>không</strong> có trong đó: không liệt kê thư mục, không câu "viết mã cho sạch". Thư mục thì Claude tự nhìn thấy, còn "sạch" thì chẳng ai kiểm được.</p>
<p>Chưa có gì trong tay? <code>/init</code> sẽ đọc dự án rồi viết bản đầu. Xong thì xoá hết những gì Claude tự tìm ra được.</p>

<h3>Bước 2. Vẫn câu đó, giao lại</h3>
${bang(['Mỗi bên hai lượt', 'Không có tệp', 'Có tệp'], [
    ['Thêm dòng vào <code>NHAT-KY.md</code>', '0/2', '<strong>2/2</strong>'],
    ['Tên test kiểu <code>việc → kết quả</code>', '0/2', '<strong>2/2</strong>'],
    ['<code>/lich?phong=a101</code> ra lịch A101', '0/2', '<strong>2/2</strong>'],
  ])}
${ma('diff', `
+- 2026-12-30: gọi GET /lich?phong=A101 để lấy riêng lịch của một phòng.

+const chuanPhong = (ten) => String(ten ?? '').trim().toLowerCase();
+      return traJson(res, 200, phong ? danhSach.filter((l) => chuanPhong(l.phong) === phong) : danhSach);

+test('GET /lich?phong= phòng chưa có lịch → mảng rỗng', async () => {`)}
<p>Hai lượt là ít, nên đừng coi đây là định luật. Nhưng bạn làm lại được ở nhà trong năm phút, thế vẫn hơn là tin một bài blog.</p>

<h3>Agent làm đúng luật, nhưng hiểu hẹp quá. Bạn xử lý sao?</h3>
<p>Giờ đặt phòng <code>A101</code> lúc chín giờ cho Lan, rồi phòng <code>a101</code> lúc chín giờ cho Huy:</p>
${ra('201\n201')}
<p>Hai người, một phòng, cùng một giờ. Tệp đã nói phải so tên phòng thế nào. Cả hai lượt đều áp cho đúng dòng mình đang viết, và không lượt nào ngó qua những chỗ khác cũng so tên phòng. Chỗ kiểm trùng lịch vẫn dùng <code>===</code>.</p>
<p>Cách sửa không phải là viết hoa cho to trong tệp. Nói rõ luật áp ở đâu, và bảo nó đi tìm:</p>
${ma('text', `
Quy ước tên phòng trong CLAUDE.md phải đúng ở mọi chỗ so tên phòng.
Tìm hết các chỗ, liệt kê ra, viết test đỏ trước rồi sửa bằng một hàm dùng chung.`)}
<p>Nó tìm ra thêm bốn chỗ: kiểm trùng lịch, lọc bảng, ô chọn phòng, và thứ tự sắp xếp. Sau đó 22 bài test xanh, và người thứ hai nhận <code>409</code>. Nó còn báo là đã thay một bài test cũ, vì bài đó đòi điều ngược với CLAUDE.md. Ở bài 10.3 mình đã viết "chưa phải hôm nay". Giờ là hôm nay rồi, nên mình đồng ý. <strong>Phần đó trong câu trả lời thì lúc nào cũng phải đọc.</strong></p>
<p>Rồi mình thêm một dòng vào tệp để lần sau khỏi nhắc: "mọi chỗ so tên phòng đều đi qua <code>chuanPhong</code>".</p>

<h3>Khi nào thêm một dòng?</h3>
<p>Nó sai một lần thì sửa trong chat. Sai y hệt lần thứ hai thì viết một dòng. Điều người mới vào nhóm cũng cần biết thì viết luôn. Còn điều nhìn mã là thấy thì đừng viết, vì mỗi dòng trong tệp là mọi việc sau này phải cõng theo.</p>
<p>Tệp này cũng già đi. Đổi lệnh test thì sửa dòng ấy ngay trong cùng một commit, nếu không nó sẽ tin tệp và chạy lệnh cũ.</p>

<h3>Tệp nào nạp, và lúc nào?</h3>
<p>Mình đặt vào mỗi tệp một chữ khác nhau, rồi đọc các gói tin Claude Code gửi đi. Đây là thứ mình thấy:</p>
${bang(['Tệp', 'Dành cho ai', 'Vào lúc nào'], [
    ['<code>~/.claude/CLAUDE.md</code>', 'riêng bạn, ở mọi dự án', 'ngay từ đầu'],
    ['<code>CLAUDE.md</code>', 'cả nhóm, có commit', 'ngay từ đầu'],
    ['<code>docs/quy-uoc.md</code>, kéo vào bằng <code>@docs/quy-uoc.md</code>', 'cả nhóm', 'ngay từ đầu, cùng tệp gọi nó. Tách ra cho gọn, chứ không tiết kiệm chỗ'],
    ['<code>.claude/rules/chung.md</code>', 'cả nhóm', 'ngay từ đầu'],
    ['<code>CLAUDE.local.md</code>', 'riêng bạn, ở dự án này. Nhớ cho vào <code>.gitignore</code>', 'ngay từ đầu, đứng cuối'],
    ['<code>src/CLAUDE.md</code>', 'ai làm trong <code>src/</code>', 'khi Claude mở một tệp ở đó'],
    ['<code>.claude/rules/test.md</code> có <code>paths</code>', 'ai đụng tới test', 'khi Claude mở một tệp khớp'],
  ])}
<p>Dòng chú thích kiểu <code>&lt;!-- ghi cho người --&gt;</code> bị bỏ đi trước khi gửi, nên bạn cứ để lại lời nhắn cho người đọc.</p>
<p>Một luật biết đợi trông như thế này, trong <code>.claude/rules/test.md</code>:</p>
${ma('markdown', LUATTEST)}
<p>Một cái bẫy mình đo được: khi tệp test bị đổi bằng lệnh shell (<code>sed</code>) thì luật <strong>không</strong> nạp. Tới lúc tệp được đọc nó mới nạp. Luật nào cần cho mọi thay đổi thì để ở CLAUDE.md. Muốn xem đang nạp gì, gõ <code>/context all</code>.</p>

<h3>AGENTS.md: một tệp cho mọi công cụ</h3>
<p>Codex, Cursor và nhiều công cụ khác đọc <code>AGENTS.md</code>. Claude Code cũng đọc, nhưng chỉ khi không có <code>CLAUDE.md</code>. Trong nhóm có người dùng công cụ này, người dùng công cụ kia? Để luật ở <code>AGENTS.md</code>, còn <code>CLAUDE.md</code> chỉ cần hai dòng:</p>
${ma('markdown', '@AGENTS.md\n\nLập kế hoạch trước khi sửa src/lich.mjs.')}
<p>Mình đã kiểm cả hai trường hợp trong gói tin: chỉ có AGENTS.md thì nó được gửi, kéo vào bằng dòng trên thì cũng được gửi. Chương 11 dùng lại chính tệp này với Codex.</p>

<h3>Bộ nhớ tự động: sổ tay do Claude ghi</h3>
<p>Có một cuốn sổ thứ hai. Khi bạn sửa lưng nó ("ở đây dùng pnpm"), Claude có thể ghi lại cho các phiên sau, chỉ trên máy bạn. Nói "nhớ là…" để nhờ nó ghi, mở <code>/memory</code> để đọc, sửa, xoá, hoặc tắt hẳn. Mỗi tháng ngó vào một lần. Ghi chú cũ còn tệ hơn không có ghi chú.</p>
${bang(['Bạn muốn', 'Để vào'], [
    ['Điều cả nhóm cần biết', '<code>CLAUDE.md</code>'],
    ['Điều chỉ đúng với một thư mục', '<code>.claude/rules/</code> có <code>paths</code>'],
    ['Một công thức nhiều bước', 'skill (bài 10.6)'],
    ['Việc lần nào cũng phải xảy ra', 'hook (bài 10.7)'],
    ['Việc không bao giờ được xảy ra', 'luật deny (bài 10.2)'],
  ])}
<p>Giữ tệp dưới 200 dòng. Tệp dài không chỉ chậm hơn. Mỗi câu thêm vào làm những câu còn lại yếu đi.</p>
${labEmbed('dev-lab', 'decide', 'memory', 'vi', 'năm câu dặn: mỗi câu thuộc về tệp nào?')}

<h3>Bài tự làm</h3>
${so([
    'Viết mười ba dòng cho một dự án của bạn. Giao một việc nhỏ hai lần, không có tệp và có tệp. Đếm xem cái gì khác.',
    'Thêm một dòng sai, ví dụ "test nằm ở thư mục spec/". Giao một việc. Chuyện gì xảy ra, và đồng đội của bạn sẽ mất bao lâu mới tìm ra nguyên nhân?',
    'Gõ <code>/context all</code>. Dưới mục Memory files có những tệp nào? Có tệp nào bạn đã quên mất?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Bạn viết "không bao giờ đọc .env" vào CLAUDE.md. Vậy là an toàn?', 'Không. Đó là lời khuyên trong cuộc trò chuyện. Luật deny mới do chương trình thi hành.'],
    ['Bạn tách CLAUDE.md dài thành năm tệp kéo vào. Có tiết kiệm ngữ cảnh không?', 'Không. Tệp kéo vào được gửi cùng lúc. Luật có <code>paths</code> thì có tiết kiệm, vì nó biết đợi.'],
    ['Vì sao "viết mã cho sạch" là một dòng phí?', 'Không ai kiểm được, cả bạn lẫn agent. Còn "tên test viết dạng X → Y" thì nhìn là biết.'],
  ])}

<h3>Học sâu hơn</h3>
${cheo('ai-coding', 'ai-1-2-bo-nho-du-an', '🧠', 'Khoá này · 1.2: Bộ nhớ dự án', 'Một tệp thật của dự án lớn, và mỗi dòng đã phải trả giá thế nào')}

<h3>Tóm tắt</h3>
${ds(['Phiên mới không biết gì. Điều gì hay phải nhắc thì viết ra.', 'Lệnh, quy ước, cái bẫy. Toàn thứ kiểm được.', 'Đo thử: cùng một câu, có tệp và không có tệp.', 'Luật có thể bị hiểu hẹp. Hãy đòi tìm mọi chỗ.', 'Tệp kéo vào nạp ngay. Luật theo đường dẫn biết đợi. Chỉ luật deny và hook là bắt buộc thật.'])}
</div>
`,
    },
  ],
};
