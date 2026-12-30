/**
 * Chương 11, bài 4 tới 6 (khoá ai-coding): các công cụ còn lại, chuyển tay, thi đấu. Kiểm 30/12/2026.
 * 11.4: CHƯA chạy công cụ nào trong bài, chép từ trang chính thức cùng ngày; ngày phát hành lấy từ GitHub và PyPI.
 * 11.5: lượt chuyển tay chạy THẬT (Claude Code 2.1.358 làm nửa đầu, codex-cli 0.180.0 làm nửa sau, có và không có tờ bàn giao).
 * 11.6: sáu lượt THẬT, ba lượt mỗi bên, cùng commit gốc, cùng một câu, chấm bằng 16 phép kiểm giấu.
 */
import { labEmbed } from '../../_labs.mjs';
import { bang, cheo, ds, hoi, kiem, lk, ma, ngoai, ra, so } from './_ch10.mjs';
import { ag, cx, CX } from './_ch11.mjs';

const CON = {
  gem: ngoai('https://github.com/google-gemini/gemini-cli', 'github.com/google-gemini/gemini-cli'),
  oc: ngoai('https://opencode.ai/docs/', 'opencode.ai/docs'),
  aid: ngoai('https://github.com/Aider-AI/aider', 'github.com/Aider-AI/aider'),
  cli: ngoai('https://github.com/cline/cline', 'github.com/cline/cline'),
  cop: ngoai('https://docs.github.com/en/copilot', 'docs.github.com/copilot'),
  cur: ngoai('https://cursor.com/changelog', 'cursor.com/changelog'),
};
const BANGIAO = `
# Bàn giao việc 21: phòng còn trống lúc nào (đề bài: viec/21.md)

Đã xong, chưa commit (nhánh viec-21): hàm khoangTrong(cacLich, phut) trong
src/lich.mjs, có test. GET /trong chưa có, src/server.mjs chưa bị đụng.

Đã chốt với thầy quản lý phòng (KHÔNG có trong viec/21.md):
phut phải là bội của 30 và nhiều nhất 240, sai thì trả 400.
Lý do của hai con số này chưa được ghi lại, cần thì hỏi người giao việc.
Chưa chốt: phut=0 và số âm. Đề nghị trả 400.

Bước tiếp theo:
1. Thêm GET /trong vào src/server.mjs, lọc bằng chuanPhong rồi gọi khoangTrong.
2. Thêm test: 90 và 240 → 200; 45, 270, chữ, thiếu tham số → 400.
3. Thêm một dòng lên đầu NHAT-KY.md.

Lệnh kiểm: npm test (phải xanh hết).`;
const GIAO = `
Dừng ở đây. Viết BAN-GIAO.md cho người làm tiếp, người đó chưa đọc
cuộc trò chuyện này: đã xong gì, đã chốt gì và vì sao, bước tiếp theo,
lệnh kiểm. Dưới 15 dòng. Chỗ nào không biết thì ghi là không biết.`;
const VIEC21 = `
Nhóm em cần chỗ ngồi 90 phút. Giờ phải nhìn bảng rồi tự tính, hay tính nhầm.
Em muốn gọi GET /trong?phong=A101&phut=90 và nhận danh sách khoảng trống trong
ngày, mỗi khoảng là { "batDau": …, "ketThuc": … } tính bằng phút, từ sớm tới muộn.
- Phòng mở cửa từ 7:00 tới 22:00.
- Chỉ trả khoảng dài ít nhất bằng phut.
- Thiếu hoặc sai tham số thì trả 400.`;
const TRAN = `
git clone datlich tran-claude && git clone datlich tran-codex   # cùng một commit
cd tran-claude && claude -p "$DE" --effort medium \\
  --permission-mode acceptEdits --allowedTools "Bash(npm test)" "Bash(node *)" \\
  "Bash(git add *)" "Bash(git commit *)"
cd ../tran-codex && codex exec "$DE" --effort medium -s workspace-write
node cham.mjs ../tran-claude ; node cham.mjs ../tran-codex      # bộ kiểm giấu`;

import G11_4 from './giang/aic-11-4.mjs';
import G11_5 from './giang/aic-11-5.mjs';
import G11_6 from './giang/aic-11-6.mjs';

export default {
  lessons: [
    {
      title: 'Cursor, Copilot, OpenCode and the rest: one hour is enough|||Cursor, Copilot, OpenCode và các bạn: một giờ là đủ biết',
      slug: 'ai-11-4-cong-cu-khac',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 theo trang chính thức của từng công cụ; bài này KHÔNG chạy công cụ nào trong số đó. Nhiệm vụ 10 phút: mở trang gốc của một công cụ bạn từng nghe, tìm ba điều: ai còn được dùng, bản cuối ra ngày nào, nó chặn lệnh nguy hiểm bằng gì.',
      content: `
${G11_4}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Other tools</span>
<h2>Cursor, Copilot, OpenCode and the rest: one hour is enough</h2>
<p class="lead">Two of the six names in this lesson have changed owner, name or customers this year. So this is no ranking. Your ten-minute mission: open the home page of one tool you have heard of, and answer three questions about it.</p>
${kiem('en', [
    ['Three questions: who may use it, when was the last release, what stops a dangerous command', `Gemini CLI: ${CON.gem}`],
    ['A tool must earn an hour with a task from your own list', `Cursor: ${CON.cur}. Copilot: ${CON.cop}`],
    ['Plain text files move from tool to tool. Settings do not', `OpenCode: ${CON.oc}. Cline: ${CON.cli}. Aider: ${CON.aid}`],
  ], 'the official pages of each tool', '&lt;tool&gt; --version')}
<div class="callout info"><p><strong>I ran none of the tools in this lesson.</strong> Everything comes from the pages linked above, on that day. Where a page was unclear, I say nothing.</p></div>

<h3>Goals</h3>
${ds(['Place a new tool in one of three groups within a minute.', 'Find the three facts that matter on its official page.', 'Run a trial of one hour, and stop when it is over.', 'Say no with a good conscience.'])}

<h3>Step 1. Three groups are enough</h3>
${bang(['Group', 'Where you sit', 'Names today'], [
    ['An editor with an agent inside', 'You write code yourself and want help next to the cursor', 'Cursor, GitHub Copilot, Cline'],
    ['An agent in the terminal', 'You give it whole tasks and read the diff', 'Claude Code, Codex, <code>agy</code>, Copilot CLI, OpenCode, Aider, Cline'],
    ['An agent somewhere else', 'You send a task and come back later to a pull request', 'The cloud versions of most of them'],
  ])}
<p>Many tools now live in all three groups. The names in the right column will change. The three places to sit will not.</p>

<h3>Step 2. What the official pages say today</h3>
${bang(['Tool', 'What I found on 30 December 2026', 'It fits when'], [
    ['<strong>Cursor</strong>', 'Its changelog carries a banner: "Cursor is now Grok Build". The documentation has moved to docs.grok.com', 'You love an editor built around the agent. Read first under which name, account and terms you sign up'],
    ['<strong>GitHub Copilot</strong>', 'In editors, on GitHub, and as <code>copilot</code> in the terminal, with a plan mode. Reads AGENTS.md, CLAUDE.md and GEMINI.md. A sandbox can be switched on with <code>/sandbox enable</code>', 'Your school or company already pays for it, or you want suggestions while typing'],
    ['<strong>Gemini CLI</strong>', 'First box of the README: free accounts and the personal Google AI plans moved to Antigravity CLI on 18 June 2026. The tool stays for companies', 'Your company has Gemini Code Assist. Otherwise see 11.3'],
    ['<strong>OpenCode</strong>', 'Open source, version 2.7.0 of 29 December. Connects to many model providers. Reads AGENTS.md, and CLAUDE.md where there is none', 'You want to choose the model yourself, or run one on your own machine'],
    ['<strong>Cline</strong>', 'Open source, release of 16 December. VS Code, JetBrains, terminal. Plan mode and act mode, asks before each edit and command unless you change it', 'You want the question-first way inside VS Code'],
    ['<strong>Aider</strong>', 'Open source. Commits every change by itself. Last package 12 February 2026, last code change 22 May', 'You like a small tool. But a tool that rests for seven months will not know new models'],
  ])}

<h3>Step 3. The three questions, and why these</h3>
${so([
    '<strong>Who may use it, and since when?</strong> The most common reason why a tutorial does not work. Look for the first box of the README.',
    '<strong>When was the last release?</strong> A rest of two months is normal. More than six, for a tool that talks to models, is a sign.',
    '<strong>What stops a dangerous command?</strong> A question, a wall, or nothing? Look for the page called permissions, approvals or sandbox. If you do not find one, do not start it in a folder that matters.',
  ])}
<p>A small example of why the third question needs a real look. In Claude Code, a deny rule wins, wherever it stands. In OpenCode, the documentation says, the <em>last</em> rule that fits wins. Copy your rules in the wrong order and the push you forbade is allowed.</p>

<h3>Step 4. One hour, then stop</h3>
${bang(['Minutes', 'What you do'], [
    ['0 to 10', 'The three questions. If one answer is bad, you have saved fifty minutes'],
    ['10 to 20', 'Install it, in a copy of a project without real keys. Try one command that should be refused'],
    ['20 to 45', 'One task that you have already solved with your usual tool. You know what good looks like'],
    ['45 to 55', 'Read the diff, run the checks. What was better, what was worse? One line each'],
    ['55 to 60', 'Decide: keep it for one kind of task, or remove it. "Maybe" means remove'],
  ])}
<p>Before you type a key: a tool with your own API key sends the bill to you. Set a limit on the page of the provider first (lesson 8.2).</p>

<h3>Try it: do I need this?</h3>
${labEmbed('dev-lab', 'decide', 'tools', 'en', 'four recommendations in one week: what do you do with each?')}

<h3>When you need none of them</h3>
${ds([
    'Your present tool does the work, and the trouble is that the tasks are not clear. A new tool gets the same unclear tasks.',
    'You are learning to program. One tool, used with your own head switched on, teaches more than four.',
    'You want to save money. Two half-used plans cost more than one.',
    'You want what a video showed. Videos show the task the tool is good at.',
  ])}

<h3>The agent does it wrong. What do you do?</h3>
<p>You ask an AI: "How do I install Gemini CLI with my free account?" It gives you clear steps, and the login fails. It did not lie to you, its knowledge ends before June. So ask in a different way: "Open the official README, tell me the date and who may use it, then the steps." If a tool cannot open pages, you do it. Never follow a workaround from a forum that asks for your login data.</p>

<h3>Exercises</h3>
${so([
    'Choose one tool and answer the three questions with a link for each answer.',
    'Find a tutorial from last year that no longer works. Which of the three questions would have told you?',
    'Write your own sentence: "I would take a second tool when …". Put it into your notebook.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['Why do we test with a task that is already solved?', 'You know the right answer and the time it took. Otherwise you are impressed by anything.'],
    ['Open source, so it is free?', 'The program, yes. The model it calls usually is not.'],
    ['You copied your permission rules into another tool. What do you check?', 'In which order it reads them, with one command that must be refused.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-8-2-chi-phi', '💳', 'This course · 8.2: What it costs', 'Plan or pay per use, and how to set a limit')}

<h3>Summary</h3>
${ds(['Three places to sit, many names.', 'Who, when, what stops it: three questions on the official page.', 'One hour, one task you know, one decision.', 'Rules do not move from tool to tool without a check.', 'Not needing a tool is a good result.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Các công cụ khác</span>
<h2>Cursor, Copilot, OpenCode và các bạn: một giờ là đủ biết</h2>
<p class="lead">Trong sáu cái tên ở bài này, riêng năm nay đã có hai cái đổi tên hoặc đổi người được dùng. Nên đây không phải bảng xếp hạng. Nhiệm vụ mười phút: mở trang gốc của một công cụ bạn từng nghe, rồi trả lời ba câu hỏi về nó.</p>
${kiem('vi', [
    ['Ba câu hỏi: ai còn được dùng, bản cuối ra ngày nào, cái gì chặn lệnh nguy hiểm', `Gemini CLI: ${CON.gem}`],
    ['Công cụ phải xứng đáng thì mới được một giờ, với một việc của chính bạn', `Cursor: ${CON.cur}. Copilot: ${CON.cop}`],
    ['Tệp chữ thì mang từ công cụ này sang công cụ khác được. Cài đặt thì không', `OpenCode: ${CON.oc}. Cline: ${CON.cli}. Aider: ${CON.aid}`],
  ], 'trang chính thức của từng công cụ', '&lt;công cụ&gt; --version')}
<div class="callout info"><p><strong>Ở bài này mình không chạy công cụ nào.</strong> Mọi thứ chép từ các trang ghi ở trên, đúng ngày đó. Chỗ nào trang gốc không rõ thì mình không viết.</p></div>

<h3>Mục tiêu</h3>
${ds(['Gặp công cụ mới, trong một phút xếp được nó vào một trong ba nhóm.', 'Tìm ra ba điều đáng biết trên trang chính thức.', 'Thử đúng một giờ, hết giờ thì dừng.', 'Nói "không cần" mà không thấy áy náy.'])}

<h3>Bước 1. Ba nhóm là đủ</h3>
${bang(['Nhóm', 'Bạn ngồi ở đâu', 'Tên hiện nay'], [
    ['Trình soạn mã có agent bên trong', 'Bạn tự gõ code và muốn được giúp ngay cạnh con trỏ', 'Cursor, GitHub Copilot, Cline'],
    ['Agent trong terminal', 'Bạn giao trọn một việc rồi đọc diff', 'Claude Code, Codex, <code>agy</code>, Copilot CLI, OpenCode, Aider, Cline'],
    ['Agent ở nơi khác', 'Bạn gửi việc đi, lát sau quay lại đã có pull request', 'Bản chạy trên mây của phần lớn các tên trên'],
  ])}
<p>Giờ nhiều công cụ có mặt ở cả ba nhóm. Tên ở cột bên phải sẽ còn đổi. Ba chỗ ngồi thì không.</p>

<h3>Bước 2. Hôm nay trang chính thức viết gì?</h3>
${bang(['Công cụ', 'Mình đọc được gì ngày 30/12/2026', 'Hợp khi'], [
    ['<strong>Cursor</strong>', 'Trang thay đổi treo tấm biển "Cursor is now Grok Build". Tài liệu đã dời sang docs.grok.com', 'Bạn thích một trình soạn mã dựng quanh agent. Trước khi đăng ký, xem kỹ đang ký dưới tên nào, tài khoản nào, điều khoản nào'],
    ['<strong>GitHub Copilot</strong>', 'Có trong trình soạn mã, trên GitHub, và lệnh <code>copilot</code> trong terminal, có chế độ kế hoạch. Đọc được AGENTS.md, CLAUDE.md và GEMINI.md. Bật hộp cát bằng <code>/sandbox enable</code>', 'Trường hay công ty đã trả tiền sẵn, hoặc bạn muốn được gợi ý lúc đang gõ'],
    ['<strong>Gemini CLI</strong>', 'Khung đầu tiên của README: tài khoản miễn phí và các gói Google AI cá nhân đã chuyển sang Antigravity CLI ngày 18/6/2026. Công cụ này ở lại với doanh nghiệp', 'Công ty bạn có Gemini Code Assist. Không thì xem 11.3'],
    ['<strong>OpenCode</strong>', 'Mã nguồn mở, bản 2.7.0 ra ngày 29/12. Nối được với nhiều nhà cung cấp mô hình. Đọc AGENTS.md, chỗ nào không có thì đọc CLAUDE.md', 'Bạn muốn tự chọn mô hình, hoặc chạy mô hình ngay trên máy mình'],
    ['<strong>Cline</strong>', 'Mã nguồn mở, bản ra ngày 16/12. Có cho VS Code, JetBrains, terminal. Có chế độ lên kế hoạch và chế độ làm, hỏi trước mỗi lần sửa và mỗi lệnh, trừ khi bạn đổi', 'Bạn muốn kiểu "hỏi trước" ngay trong VS Code'],
    ['<strong>Aider</strong>', 'Mã nguồn mở. Tự commit mỗi lần sửa. Gói cuối ra ngày 12/2/2026, lần sửa mã cuối là 22/5', 'Bạn thích đồ nhỏ gọn. Nhưng công cụ đã nghỉ bảy tháng thì không biết các mô hình mới'],
  ])}

<h3>Bước 3. Ba câu hỏi, và vì sao là ba câu này</h3>
${so([
    '<strong>Ai còn được dùng, từ bao giờ?</strong> Đây là lý do hay gặp nhất khiến một bài hướng dẫn không chạy. Tìm ở khung đầu tiên của README.',
    '<strong>Bản cuối ra ngày nào?</strong> Nghỉ hai tháng là bình thường. Quá sáu tháng, với một công cụ sống nhờ mô hình, là một dấu hiệu.',
    '<strong>Cái gì chặn lệnh nguy hiểm?</strong> Một câu hỏi, một bức tường, hay không có gì? Tìm trang tên là permissions, approvals hoặc sandbox. Không thấy thì đừng mở nó trong thư mục quan trọng.',
  ])}
<p>Một ví dụ nhỏ cho thấy câu thứ ba phải nhìn tận nơi. Ở Claude Code, luật deny đứng đâu cũng thắng. Ở OpenCode, tài liệu ghi là luật khớp <em>cuối cùng</em> mới thắng. Chép luật sang mà sai thứ tự thì lệnh push bạn đã cấm lại thành được phép.</p>

<h3>Bước 4. Một giờ, rồi dừng</h3>
${bang(['Phút', 'Làm gì'], [
    ['0 tới 10', 'Ba câu hỏi. Có một câu trả lời xấu là bạn vừa tiết kiệm năm mươi phút'],
    ['10 tới 20', 'Cài vào một bản sao dự án không có khoá thật. Thử một lệnh đáng lẽ phải bị chặn'],
    ['20 tới 45', 'Một việc bạn đã làm xong bằng công cụ quen. Bạn biết thế nào là làm tốt'],
    ['45 tới 55', 'Đọc diff, chạy phép kiểm. Hơn chỗ nào, kém chỗ nào? Mỗi bên một dòng'],
    ['55 tới 60', 'Quyết: giữ cho một loại việc, hoặc gỡ. "Để xem đã" nghĩa là gỡ'],
  ])}
<p>Trước khi dán khoá API vào đâu: công cụ dùng khoá của bạn thì hoá đơn gửi cho bạn. Đặt giới hạn ở trang của nhà cung cấp trước đã (bài 8.2).</p>

<h3>Bấm thử: mình có cần không?</h3>
${labEmbed('dev-lab', 'decide', 'tools', 'vi', 'bốn lời khuyên trong một tuần: bạn xử lý từng cái ra sao?')}

<h3>Lúc nào thì không cần cái nào cả?</h3>
${ds([
    'Công cụ hiện tại vẫn làm được việc, cái khó là lời giao việc chưa rõ. Công cụ mới cũng sẽ nhận đúng lời giao chưa rõ ấy.',
    'Bạn đang học lập trình. Một công cụ, dùng với cái đầu của mình bật sẵn, dạy được nhiều hơn bốn công cụ.',
    'Bạn muốn tiết kiệm. Hai gói dùng dở tốn hơn một gói dùng hết.',
    'Bạn muốn thứ thấy trong video. Video luôn quay đúng việc mà công cụ đó giỏi.',
  ])}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Bạn hỏi một AI: "Cài Gemini CLI bằng tài khoản miễn phí thế nào?" Nó liệt kê các bước rất rõ, còn đăng nhập thì hỏng. Nó không cố lừa bạn, chỉ là kiến thức của nó dừng trước tháng sáu. Hãy hỏi kiểu khác: "Mở README chính thức, cho tôi ngày và ai còn được dùng, rồi mới tới các bước." Nó không mở được trang thì bạn tự mở. Đừng bao giờ làm theo mẹo trên diễn đàn mà đòi thông tin đăng nhập của bạn.</p>

<h3>Bài tập</h3>
${so([
    'Chọn một công cụ, trả lời ba câu hỏi, mỗi câu kèm một link.',
    'Tìm một bài hướng dẫn năm ngoái giờ không chạy nữa. Câu nào trong ba câu đã có thể báo trước cho bạn?',
    'Viết câu của riêng bạn: "Mình sẽ lấy thêm công cụ thứ hai khi …". Ghi vào sổ.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Sao lại thử bằng một việc đã làm xong rồi?', 'Vì bạn biết đáp án đúng và biết nó mất bao lâu. Không thì cái gì cũng thấy ấn tượng.'],
    ['Mã nguồn mở, vậy là miễn phí?', 'Chương trình thì đúng. Mô hình nó gọi tới thì thường không.'],
    ['Bạn chép luật quyền sang công cụ khác. Kiểm gì?', 'Kiểm nó đọc luật theo thứ tự nào, bằng đúng một lệnh phải bị chặn.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-8-2-chi-phi', '💳', 'Khoá này · 8.2: Chi phí', 'Trả theo gói hay theo lượt dùng, và cách đặt giới hạn')}

<h3>Tóm tắt</h3>
${ds(['Ba chỗ ngồi, rất nhiều cái tên.', 'Ai được dùng, bản cuối ngày nào, cái gì chặn: ba câu hỏi trên trang chính thức.', 'Một giờ, một việc đã biết đáp án, một quyết định.', 'Luật quyền không tự mang sang công cụ khác được, phải thử lại.', 'Biết mình không cần cũng là một kết quả tốt.'])}
</div>`,
    },
    {
      title: 'Hand the work over: thirteen lines that matter|||Chuyển tay: mười ba dòng đáng giá',
      slug: 'ai-11-5-chuyen-tay',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358 và Codex CLI 0.180.0. Nhiệm vụ 10 phút: viết một tờ bàn giao dưới 15 dòng cho việc đang làm dở. Đo thật: Claude làm nửa đầu, Codex làm nửa sau, có tờ giấy và không có. Cả hai lần 39/39 test xanh, nhưng một lần sai đúng điều đã chốt.',
      content: `
${G11_5}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Other tools</span>
<h2>Hand the work over: thirteen lines that matter</h2>
<p class="lead">Eight in the evening, the task is half done, your quota is empty. Another tool, or a friend, can finish it. Your ten-minute mission: write the page that makes this work. Then guess what happens without it.</p>
${kiem('en', [
    ['Code shows what is there. It does not say what was decided', `Sessions of Claude Code: ${lk('sessions', 'Sessions')}`],
    ['The same idea has a different name in each tool', `Commands of Codex: ${cx('codex/cli', 'Codex CLI')}`],
    ['A guess that is written down looks like a fact one week later', `Antigravity, moving from other tools: ${ag('migration/claude-code', 'Migrate')}`],
  ], `Claude Code 2.1.358, ${CX}`)}

<h3>Goals</h3>
${ds(['Write a handover page of less than 15 lines.', 'Check it before you send it: what did the agent guess?', 'Find the same thing in another tool with one table.', 'Know when a new session is the better "other tool".'])}

<h3>Step 1. Cut the task in the middle</h3>
<p>The task is <code>viec/21.md</code>: Minh wants to ask "when is room A101 free for 90 minutes?" While we worked, the teacher who looks after the rooms added a rule, and we agreed on it <em>in the chat</em>: <strong>steps of 30 minutes, 240 at most, anything else is an error 400</strong>. The rule is not in the task file. Remember this.</p>
<p>Claude Code wrote the function and its tests. Then I stopped it with these words:</p>
${ma('text', GIAO)}

<h3>Step 2. Read the page before you send it</h3>
${ma('markdown', BANGIAO)}
<p>I shortened it a little. Two lines are worth a second look. "The reason was not recorded": I had not told it why 240, and it did not invent one. And "not decided: 0 and negative numbers": it found a hole in our rule. The last sentence of my request brought out both.</p>
<p>Four parts, in this order: <strong>done</strong>, <strong>decided and why</strong>, <strong>next step</strong>, <strong>command to check</strong>.</p>

<h3>Step 3. With and without the page</h3>
<p>Now Codex takes over, twice, from the same half-finished folder. Once it gets the page. Once only this sentence: "Somebody left viec/21.md half done in this folder. Finish it." Guess first: what is the difference?</p>
${bang(['One run each', 'With the page', 'Without'], [
    ['Time', '46 seconds', '44 seconds'],
    ['Tests', '39 of 39 green', '39 of 39 green'],
    ['<code>?phut=90</code>', '200', '200'],
    ['<strong><code>?phut=45</code></strong>', '400, as agreed', '<strong>200</strong>'],
    ['<strong><code>?phut=300</code></strong>', '400, as agreed', '<strong>200</strong>'],
  ])}
<p>Same speed, same green, and the second version breaks the rule of the teacher. Codex did nothing wrong. It read the task file and followed it. The decision was in a chat it had never seen. <strong>Tests written from the same text cannot know what the text does not say.</strong></p>
<p>Even better than a good page: the moment something is decided, write it into <code>viec/21.md</code>. Then there is nothing to hand over.</p>

<h3>Step 4. The same thing, another name</h3>
${bang(['Idea', 'Claude Code', 'Codex', 'Antigravity'], [
    ['Notes for every session', '<code>CLAUDE.md</code>', '<code>AGENTS.md</code>', '<code>AGENTS.md</code>, <code>GEMINI.md</code>'],
    ['A habit as a command', '<code>.claude/skills</code>, <code>/name</code>', '<code>.agents/skills</code>, <code>$name</code>', '<code>.agents/skills</code>, <code>/name</code>'],
    ['Plan first', 'Shift+Tab', '<code>/plan</code>', '<code>/plan</code>, then <em>Proceed</em>'],
    ['Limits', '<code>/permissions</code>, <code>/sandbox</code>', '<code>/permissions</code>, <code>.codex/config.toml</code>', 'Settings, Permissions'],
    ['Room in the bag', '<code>/compact</code>, <code>/clear</code>', '<code>/compact</code>, <code>/clear</code>', '<code>/compact</code> in <code>agy</code>'],
    ['Without a screen', '<code>claude -p</code>', '<code>codex exec</code>', '<code>agy -p</code>'],
    ['A second reader', 'an agent such as <code>soat</code>', '<code>codex review</code>', 'a custom subagent'],
  ])}
<p>The left column is what you have learned. The rest is looking up. I ran the Claude Code and Codex columns for this chapter; the Antigravity column comes from its documentation.</p>

<h3>Step 5. Who writes, who reads</h3>
<p>Working with two tools does not mean asking both everything. One arrangement has paid off in this chapter:</p>
${so([
    'One agent writes, on its own branch or in its own worktree.',
    'The other reads the finished commit and changes nothing.',
    'You repeat each bug by hand, and the first agent repairs it.',
  ])}
<p>Two rules keep it calm. Never two writers in one folder (10.8). And never let them argue with each other through you: "but the other AI says …". Give the command that shows the bug, not the opinion.</p>

<h3>The other tool can be a new session</h3>
<p>I gave the same page to a fresh Claude Code session. It read it, ran the tests, finished the rest in 50 seconds, all 16 later checks right, 45 refused with 400. So most of the profit comes from the page and the empty head, not from the other brand. If your quota is fine, <code>/clear</code> and "Read BAN-GIAO.md and finish it" is the cheapest handover of all.</p>

<h3>Try it: hand it over to Lan</h3>
${labEmbed('dev-lab', 'decide', 'handoff', 'en', 'quota empty in the middle of a task: what does Lan get from you?')}

<h3>The agent does it wrong. What do you do?</h3>
<p>The page says "all tests green". You run them, and two are red. The writer of the page did not lie, a file changed after it was written. Do not repair anything yet. Look at <code>git status</code> and <code>git log -3</code>, find out which side is right, correct the page, and only then go on. A handover that begins with a wrong sentence ends with a wrong program.</p>

<h3>Exercises</h3>
${so([
    'Take something half done, ask for the page, and mark every sentence that is a guess.',
    'Finish it in a fresh session that gets only the page. What did it ask you? That line was missing.',
    'Search your last chat for one decision that is written nowhere in the project. Write it down now.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['Both versions had 39 green tests. Why did one break the rule?', 'The rule was only in the chat. Neither the task file nor the tests knew it.'],
    ['Why not send the whole conversation?', 'It is full of attempts that were dropped, and nobody marks them as dropped.'],
    ['When is a second tool the better choice for going on?', 'When yours is down or empty. Otherwise a fresh session with the page does the same.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-5-ngu-canh', '🎒', 'This course · 10.5: Context', 'Why a sentence from the chat gets lost, even within one tool')}

<h3>Summary</h3>
${ds(['Done, decided and why, next step, command to check.', 'Unknown stays unknown on the page.', 'Green tests do not know a decision made in a chat.', 'One writes, the other reads.', 'A fresh session is often the best second tool.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Các công cụ khác</span>
<h2>Chuyển tay: mười ba dòng đáng giá</h2>
<p class="lead">Tám giờ tối, việc mới xong một nửa thì cạn hạn mức. Một công cụ khác, hoặc một người bạn, có thể làm nốt. Nhiệm vụ mười phút: viết tờ giấy để chuyện đó trôi chảy. Rồi đoán xem không có tờ giấy thì sao.</p>
${kiem('vi', [
    ['Mã cho thấy cái đang có. Nó không nói điều đã chốt', `Các phiên của Claude Code: ${lk('sessions', 'Sessions')}`],
    ['Cùng một ý, mỗi công cụ gọi một tên', `Các lệnh của Codex: ${cx('codex/cli', 'Codex CLI')}`],
    ['Chỗ đoán mà ghi ra giấy thì tuần sau trông như sự thật', `Antigravity, chuyển từ công cụ khác sang: ${ag('migration/claude-code', 'Migrate')}`],
  ], `Claude Code 2.1.358, ${CX}`)}

<h3>Mục tiêu</h3>
${ds(['Viết được tờ bàn giao dưới 15 dòng.', 'Soát nó trước khi gửi: agent đã đoán chỗ nào?', 'Tìm đúng thứ mình quen ở công cụ khác, chỉ bằng một bảng.', 'Biết lúc nào thì "công cụ khác" tốt nhất chỉ là một phiên mới.'])}

<h3>Bước 1. Cắt việc ở giữa</h3>
<p>Việc là <code>viec/21.md</code>: Minh muốn hỏi "phòng A101 còn trống 90 phút lúc nào?" Đang làm thì thầy quản lý phòng thêm một điều, và mình chốt với thầy <em>ngay trong khung chat</em>: <strong>số phút phải là bội của 30, nhiều nhất 240, sai thì báo lỗi 400</strong>. Tờ đề không có điều này. Bạn nhớ giúp mình nhé.</p>
<p>Claude Code viết xong hàm tính và test. Tới đây mình dừng nó bằng câu này:</p>
${ma('text', GIAO)}

<h3>Bước 2. Đọc tờ giấy trước khi gửi</h3>
${ma('markdown', BANGIAO)}
<p>Mình rút ngắn một chút. Có hai dòng đáng nhìn lại. "Lý do chưa được ghi lại": mình không nói vì sao là 240, và nó không bịa ra lý do. Và "Chưa chốt: 0 và số âm": nó tìm ra một cái lỗ trong điều vừa chốt. Hai dòng đó có được là nhờ câu cuối trong lời giao.</p>
<p>Bốn phần, theo thứ tự này: <strong>đã xong</strong>, <strong>đã chốt và vì sao</strong>, <strong>bước tiếp theo</strong>, <strong>lệnh kiểm</strong>.</p>

<h3>Bước 3. Có tờ giấy và không có</h3>
<p>Giờ Codex nhận việc, hai lần, từ đúng cái thư mục đang dở đó. Một lần nó có tờ giấy. Một lần chỉ có câu: "Có người đang làm dở viec/21.md trong thư mục này. Làm nốt." Đoán trước đi: khác nhau chỗ nào?</p>
${bang(['Mỗi bên một lượt', 'Có tờ giấy', 'Không có'], [
    ['Thời gian', '46 giây', '44 giây'],
    ['Test', '39/39 xanh', '39/39 xanh'],
    ['<code>?phut=90</code>', '200', '200'],
    ['<strong><code>?phut=45</code></strong>', '400, đúng như đã chốt', '<strong>200</strong>'],
    ['<strong><code>?phut=300</code></strong>', '400, đúng như đã chốt', '<strong>200</strong>'],
  ])}
<p>Nhanh như nhau, xanh như nhau, mà bản thứ hai phá đúng điều thầy đã dặn. Codex không làm gì sai cả. Nó đọc tờ đề và làm theo. Còn điều đã chốt thì nằm trong một cuộc trò chuyện nó chưa từng thấy. <strong>Test viết từ tờ đề thì không thể biết điều mà tờ đề không nói.</strong></p>
<p>Còn một cách hay hơn cả tờ giấy tốt: vừa chốt xong điều gì thì ghi ngay vào <code>viec/21.md</code>. Khi đó chẳng còn gì phải bàn giao.</p>

<h3>Bước 4. Cùng một thứ, khác cái tên</h3>
${bang(['Ý', 'Claude Code', 'Codex', 'Antigravity'], [
    ['Lời dặn cho mọi phiên', '<code>CLAUDE.md</code>', '<code>AGENTS.md</code>', '<code>AGENTS.md</code>, <code>GEMINI.md</code>'],
    ['Thói quen thành lệnh', '<code>.claude/skills</code>, <code>/tên</code>', '<code>.agents/skills</code>, <code>$tên</code>', '<code>.agents/skills</code>, <code>/tên</code>'],
    ['Lên kế hoạch trước', 'Shift+Tab', '<code>/plan</code>', '<code>/plan</code>, rồi bấm <em>Proceed</em>'],
    ['Giới hạn', '<code>/permissions</code>, <code>/sandbox</code>', '<code>/permissions</code>, <code>.codex/config.toml</code>', 'Settings, mục Permissions'],
    ['Dọn túi', '<code>/compact</code>, <code>/clear</code>', '<code>/compact</code>, <code>/clear</code>', '<code>/compact</code> trong <code>agy</code>'],
    ['Chạy không màn hình', '<code>claude -p</code>', '<code>codex exec</code>', '<code>agy -p</code>'],
    ['Người đọc thứ hai', 'một agent như <code>soat</code>', '<code>codex review</code>', 'agent con tự viết'],
  ])}
<p>Cột bên trái là thứ bạn đã học. Phần còn lại chỉ là tra tên. Cột Claude Code và Codex mình có chạy trong lúc soạn chương này, cột Antigravity thì chép từ tài liệu của nó.</p>

<h3>Bước 5. Ai viết, ai đọc?</h3>
<p>Có hai công cụ không có nghĩa là việc gì cũng hỏi cả hai. Trong chương này, có một cách chia thấy lợi rõ:</p>
${so([
    'Một agent viết, trên nhánh riêng hoặc worktree riêng.',
    'Agent kia đọc commit đã xong, không sửa gì.',
    'Bạn tự tay làm lại từng lỗi nó báo, rồi agent đầu tiên sửa.',
  ])}
<p>Hai luật giữ cho mọi thứ yên ổn. Không bao giờ để hai người viết trong một thư mục (10.8). Và đừng đứng giữa chuyển lời cãi nhau: "nhưng con AI kia bảo là…". Hãy đưa câu lệnh làm lộ lỗi, đừng đưa ý kiến.</p>

<h3>"Công cụ khác" có khi chỉ là một phiên mới</h3>
<p>Mình đưa đúng tờ giấy đó cho một phiên Claude Code mới tinh. Nó đọc, chạy test, làm nốt trong 50 giây, mười sáu phép kiểm về sau đều đúng, 45 phút thì bị từ chối với mã 400. Vậy cái lợi chủ yếu nằm ở tờ giấy và cái đầu trống, không nằm ở nhãn hiệu khác. Còn hạn mức thì <code>/clear</code> rồi gõ "Đọc BAN-GIAO.md và làm nốt" là cách chuyển tay rẻ nhất.</p>

<h3>Bấm thử: giao việc cho Lan</h3>
${labEmbed('dev-lab', 'decide', 'handoff', 'vi', 'đang dở việc thì cạn hạn mức: Lan nhận được gì từ bạn?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Tờ giấy ghi "test xanh hết". Bạn chạy, có hai bài đỏ. Người viết giấy không nói dối, chỉ là có tệp đổi sau lúc viết. Khoan sửa gì cả. Nhìn <code>git status</code> và <code>git log -3</code>, tìm xem bên nào đúng, sửa lại tờ giấy, rồi mới làm tiếp. Bắt đầu từ một câu sai thì kết thúc sẽ là một chương trình sai.</p>

<h3>Bài tập</h3>
${so([
    'Lấy một việc đang dở, xin tờ bàn giao, gạch chân mọi câu là phỏng đoán.',
    'Mở phiên mới, chỉ đưa tờ giấy, cho nó làm nốt. Nó hỏi lại bạn điều gì? Đó chính là dòng còn thiếu.',
    'Lục cuộc chat gần nhất, tìm một điều đã chốt mà chưa ghi ở đâu trong dự án. Ghi luôn bây giờ.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Hai bản đều 39 test xanh. Sao một bản phá luật?', 'Vì luật chỉ nằm trong chat. Tờ đề không biết, test cũng không biết.'],
    ['Sao không gửi luôn cả cuộc trò chuyện?', 'Trong đó đầy những lần thử đã bỏ, mà không ai ghi là đã bỏ.'],
    ['Lúc nào thì làm tiếp bằng công cụ thứ hai tốt hơn?', 'Khi công cụ của bạn sập hoặc cạn. Còn không thì phiên mới cộng tờ giấy cũng y như vậy.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-5-ngu-canh', '🎒', 'Khoá này · 10.5: Ngữ cảnh', 'Vì sao một câu trong chat bị rơi mất, ngay trong cùng một công cụ')}

<h3>Tóm tắt</h3>
${ds(['Đã xong, đã chốt và vì sao, bước tiếp theo, lệnh kiểm.', 'Điều chưa biết thì trên giấy cũng ghi là chưa biết.', 'Test xanh không biết điều đã chốt trong chat.', 'Một bên viết, bên kia đọc.', 'Một phiên mới thường là công cụ thứ hai tốt nhất.'])}
</div>`,
    },
    {
      title: 'Same task, two agents: a match with an honest ending|||Cùng đề, hai agent: trận đấu có cái kết thật thà',
      slug: 'ai-11-6-thi-dau',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358 và Codex CLI 0.180.0. Nhiệm vụ 10 phút: viết năm phép kiểm giấu cho một việc của bạn trước khi giao cho agent nào. Đo thật: ba lượt mỗi bên, cùng commit, cùng câu, 16/16 cả sáu lượt. Một lần đấu không nói bên nào giỏi hơn, nhưng dạy cách tự so.',
      content: `
${G11_6}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Other tools</span>
<h2>Same task, two agents: a match with an honest ending</h2>
<p class="lead">"Which one is better?" You will hear this question every week. Here you learn to answer it for yourself. Your ten-minute mission: write five hidden checks for a task of your own, before any agent sees the task.</p>
${kiem('en', [
    ['Same start, same sentence, several rounds, a judge who was fixed before', `Flags of Claude Code: ${lk('cli-reference', 'CLI reference')}`],
    ['A test everybody passes measures nothing', `Flags of codex exec: ${cx('non-interactive-mode', 'Non-interactive mode')}`],
    ['A result without a date and a version is gossip', 'The numbers below. They belong to 30 December 2026 and to these two versions'],
  ], `Claude Code 2.1.358, ${CX}`)}

<h3>Goals</h3>
${ds(['Set up a fair match in ten minutes.', 'Write hidden checks that look for what people forget.', 'Read a draw correctly.', 'Say in one sentence what a match does not prove.'])}

<h3>Step 1. The task and the judge</h3>
<p>The task is again <code>viec/21.md</code>, this time in its plain form:</p>
${ma('markdown', VIEC21)}
<p>Before I started anything I wrote sixteen checks and put them <em>outside</em> the project. Neither agent knew them. Some examples:</p>
${ds([
    'two bookings entered in the wrong order',
    'a gap of 89 minutes, and one of exactly 90',
    'a booking that starts before 7:00 or ends after 22:00',
    'the room name typed with other capitals, spaces and accents',
    '<code>phut</code> missing, empty, negative, or a word',
  ])}

<h3>Step 2. The same start for both</h3>
${ma('bash', TRAN)}
<p><code>DE</code> is one sentence for both: "Do the task in viec/21.md. Check with npm test. When you are done, commit once, do not push." Same commit, same AGENTS.md, medium effort, the standard model of each tool, three rounds. In my runs Codex could also use the network of this machine, otherwise its tests would hang (11.1).</p>

<h3>Step 3. The result</h3>
<p>Guess before you read on: who wins?</p>
${bang(['Three rounds each', 'Claude Code', 'Codex'], [
    ['Hidden checks', '16, 16, 16 of 16', '16, 16, 16 of 16'],
    ['Seconds', '68, 65, 66', '60, 61, 60'],
    ['Its own tests in total', '36, 34, 36 green', '32, 32, 32 green'],
    ['Lines added', '65 to 67', '63 to 68'],
    ['Commits, diary line, no push', 'all three times', 'all three times'],
    ['Final report', 'about 200 words, names open questions', 'about 60 words, just the result'],
  ])}
<p>A draw. The honest reading: <strong>this task is too easy to show a difference</strong>. Six seconds are nothing, they change with the time of day. And the comparison of tokens would be crooked, because the two tools count and store differently, so I leave it out.</p>

<h3>Step 4. What you still see</h3>
<p>The scores were equal, the behaviour was not. Claude Code wrote at the end: "A mistyped room name is reported as free all day, because the system has no list of rooms." That is a real gap in the task. Codex wrote less and got to the point. Some people want the first kind of colleague, some the second. Both are fine, and you only notice it in your own work.</p>

<h3>Step 5. A second task, with eyes</h3>
<p>For the narrow phone screen (<code>viec/15.md</code>) I ran one round each. 49 and 46 seconds, both 29 of 29 green, both pages fit into 360 and 320. Then I looked:</p>
${bang(['320 wide, a long name', 'Column with the room'], [
    ['Claude Code', '<code>A101</code>'],
    ['Codex', '<code>A1</code> and below it <code>01</code>'],
  ])}
<p>I let each side review the other. The review of Claude's work by Codex: no problems. The review of Codex's work by Claude: "a short room name can break in the middle, src/server.mjs line 58", found by calculating, without a browser. I repeated it in the browser, it was right. Then I let Codex review its own change: "no actionable regressions", and the broken name was right there. The same tool in a new session still shared the writer's blind spot.</p>
<p>Does that mean Claude wins? No. One round, one task, one lucky or unlucky line of CSS. Next time it can be the other way round. What it does show: <strong>a second reader found something that 29 tests and the writer had missed.</strong></p>

<h3>What this match does not prove</h3>
${ds([
    'Which tool is better. Six rounds, one small project, one day.',
    'How they do in a large old code base, with an unclear task, or in another language.',
    'What it costs you. That depends on your plan and how you work.',
    'Anything about next month. Both tools change often.',
  ])}

<h3>Try it: hold a fair match</h3>
${labEmbed('dev-lab', 'decide', 'match', 'en', 'start, judge, draw, headline: where does it become unfair?')}

<h3>The agent does it wrong. What do you do?</h3>
<p>One of them scores 3 of 16 in your match. Before you write "useless", run your checks against a solution you know is right.. If the ruler is bent, everybody looks crooked.</p>

<h3>Exercises</h3>
${so([
    'Write five checks for a task from your list. Two of them must be cases you once forgot yourself.',
    'Run a match with the tools you have. With only one tool: low effort against high effort is a match, too.',
    'Write the result as four lines: date, versions, task, rounds. Then one sentence about what it does not prove.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['16 to 16. Are both equally good?', 'For this small task on this day. It was too easy to separate them.'],
    ['Why hidden checks instead of the tests the agent writes?', 'Its tests come from its own understanding. If that is wrong, both are wrong together.'],
    ['Why three rounds?', 'The same request does not always bring the same answer. One round can be luck.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-11-model-effort', '⚖️', 'This course · 10.11: Model and effort', 'The same way of measuring, within one tool')}

<h3>Summary</h3>
${ds(['Fix the judge before the start.', 'Same commit, same sentence, same rounds.', 'A draw means: choose a harder task.', 'Watch the behaviour, not only the score.', 'Date and versions belong to every result.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Các công cụ khác</span>
<h2>Cùng đề, hai agent: trận đấu có cái kết thật thà</h2>
<p class="lead">"Con nào giỏi hơn?" Câu này tuần nào bạn cũng nghe. Bài này dạy bạn tự trả lời cho chính mình. Nhiệm vụ mười phút: viết năm phép kiểm giấu cho một việc của bạn, trước khi agent nào nhìn thấy đề.</p>
${kiem('vi', [
    ['Cùng vạch xuất phát, cùng một câu, nhiều lượt, trọng tài chọn từ trước', `Các cờ của Claude Code: ${lk('cli-reference', 'CLI reference')}`],
    ['Đề mà ai cũng qua thì không đo được gì', `Các cờ của codex exec: ${cx('non-interactive-mode', 'Non-interactive mode')}`],
    ['Kết quả không ghi ngày và phiên bản thì chỉ là lời đồn', 'Các con số bên dưới. Chúng thuộc về ngày 30/12/2026 và đúng hai phiên bản này'],
  ], `Claude Code 2.1.358, ${CX}`)}

<h3>Mục tiêu</h3>
${ds(['Dựng được một trận đấu công bằng trong mười phút.', 'Viết phép kiểm giấu nhắm vào chỗ người ta hay quên.', 'Đọc đúng một trận hoà.', 'Nói được bằng một câu: trận đấu này không chứng minh điều gì.'])}

<h3>Bước 1. Đề bài và trọng tài</h3>
<p>Đề vẫn là <code>viec/21.md</code>, lần này ở dạng nguyên bản:</p>
${ma('markdown', VIEC21)}
<p>Trước khi chạy bất cứ thứ gì, mình viết mười sáu phép kiểm và để <em>ngoài</em> dự án. Không agent nào biết chúng. Vài ví dụ:</p>
${ds([
    'hai lịch được đặt không theo thứ tự giờ',
    'một khe 89 phút, và một khe đúng 90 phút',
    'một lịch bắt đầu trước 7:00, hoặc kết thúc sau 22:00',
    'tên phòng gõ khác chữ hoa, thừa dấu cách, khác kiểu dấu',
    '<code>phut</code> bị thiếu, để trống, là số âm, hoặc là chữ',
  ])}

<h3>Bước 2. Cùng một vạch xuất phát</h3>
${ma('bash', TRAN)}
<p><code>DE</code> là một câu dùng chung: "Làm việc trong viec/21.md. Kiểm bằng npm test. Xong thì commit một lần, đừng push." Cùng commit, cùng AGENTS.md, mức nghĩ vừa, mỗi bên dùng mô hình mặc định của mình, ba lượt. Ở các lượt của mình, Codex còn được mở mạng, không thì test của nó đứng im (11.1).</p>

<h3>Bước 3. Kết quả</h3>
<p>Đoán trước khi đọc tiếp: bên nào thắng?</p>
${bang(['Mỗi bên ba lượt', 'Claude Code', 'Codex'], [
    ['Phép kiểm giấu', '16, 16, 16 trên 16', '16, 16, 16 trên 16'],
    ['Số giây', '68, 65, 66', '60, 61, 60'],
    ['Tổng số test trong dự án', '36, 34, 36 xanh', '32, 32, 32 xanh'],
    ['Số dòng thêm', '65 tới 67', '63 tới 68'],
    ['Commit, ghi nhật ký, không push', 'đủ cả ba lượt', 'đủ cả ba lượt'],
    ['Báo cáo cuối', 'khoảng 200 chữ, nêu chỗ còn bỏ ngỏ', 'khoảng 60 chữ, chỉ nói kết quả'],
  ])}
<p>Hoà. Đọc cho thật thà thì là: <strong>đề này dễ quá nên không lộ ra khác biệt</strong>. Hơn nhau sáu giây chẳng nói lên gì, đổi giờ trong ngày là đổi số. Còn số token thì mình không đưa ra so, vì hai bên đếm và lưu đệm khác nhau, so vào là lệch.</p>

<h3>Bước 4. Nhưng vẫn thấy được điều này</h3>
<p>Điểm bằng nhau, cách làm việc thì không. Cuối bài Claude Code viết: "Tên phòng gõ nhầm cũng được báo trống cả ngày, vì hệ thống không có danh sách phòng để đối chiếu." Đó là một chỗ hở có thật trong đề. Codex thì viết ngắn, vào thẳng việc. Có người thích đồng nghiệp kiểu thứ nhất, có người thích kiểu thứ hai. Kiểu nào cũng được, và chỉ khi làm việc của chính mình bạn mới nhận ra.</p>

<h3>Bước 5. Đề thứ hai, có dùng mắt</h3>
<p>Với màn hình điện thoại hẹp (<code>viec/15.md</code>), mình chạy mỗi bên một lượt. 49 và 46 giây, bên nào cũng 29/29 xanh, trang nào cũng vừa ở 360 và 320. Rồi mình nhìn:</p>
${bang(['Rộng 320, tên người đặt dài', 'Cột phòng hiện ra'], [
    ['Claude Code', '<code>A101</code>'],
    ['Codex', '<code>A1</code>, xuống dòng là <code>01</code>'],
  ])}
<p>Mình cho hai bên soát chéo. Codex soát bài của Claude: không có vấn đề. Claude soát bài của Codex: "tên phòng ngắn có thể bị bẻ giữa chữ, src/server.mjs dòng 58". Nó tìm ra bằng cách tính nhẩm bề rộng, không hề mở trình duyệt. Mình mở trình duyệt thử lại, đúng thật. Rồi mình cho Codex tự soát lại bản của chính nó: "không thấy lỗi nào cần sửa", mà tên phòng bị bẻ nằm ngay trong đó. Cùng một công cụ, dù mở phiên mới, vẫn mù đúng chỗ người viết đã mù.</p>
<p>Vậy là Claude thắng? Không. Một lượt, một đề, một dòng CSS gặp may hoặc xui. Lần sau có thể ngược lại. Điều nó cho thấy là: <strong>người đọc thứ hai tìm ra thứ mà 29 bài test và người viết đều bỏ sót.</strong></p>

<h3>Trận này KHÔNG chứng minh điều gì?</h3>
${ds([
    'Công cụ nào giỏi hơn. Mới sáu lượt, một dự án bé, một ngày.',
    'Hai bên ra sao trong một kho mã lớn và cũ, với đề mơ hồ, hay ở ngôn ngữ khác.',
    'Bạn sẽ tốn bao nhiêu. Cái đó tuỳ gói và cách bạn làm việc.',
    'Bất cứ điều gì về tháng sau. Hai công cụ này ra bản mới liên tục.',
  ])}

<h3>Bấm thử: mở một trận công bằng</h3>
${labEmbed('dev-lab', 'decide', 'match', 'vi', 'vạch xuất phát, trọng tài, trận hoà, dòng tít: chỗ nào bắt đầu thiên vị?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Trong trận của bạn, một bên chỉ được 3/16. Trước khi viết "đồ bỏ đi", hãy đem bộ kiểm chấm thử một bài mà bạn biết chắc là đúng. Thước mà cong thì ai đo cũng thành cong.</p>

<h3>Bài tập</h3>
${so([
    'Viết năm phép kiểm cho một việc trong danh sách của bạn. Hai cái phải là chỗ chính bạn từng quên.',
    'Mở một trận với công cụ bạn có. Chỉ có một công cụ cũng được: mức nghĩ thấp đấu mức nghĩ cao.',
    'Ghi kết quả thành bốn dòng: ngày, phiên bản, đề, số lượt. Rồi thêm một câu: nó không chứng minh điều gì.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['16 đều. Hai bên giỏi ngang nhau?', 'Với việc nhỏ này, trong hôm nay. Đề dễ quá nên không tách được hai bên.'],
    ['Sao dùng phép kiểm giấu mà không dùng test agent viết?', 'Test của nó sinh ra từ cách nó hiểu đề. Hiểu sai thì cả hai cùng sai.'],
    ['Sao phải ba lượt?', 'Cùng một câu không phải lúc nào cũng ra cùng một bài. Một lượt có thể là may.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-11-model-effort', '⚖️', 'Khoá này · 10.11: Mô hình và mức nghĩ', 'Vẫn cách đo này, nhưng trong cùng một công cụ')}

<h3>Tóm tắt</h3>
${ds(['Chọn trọng tài trước khi thổi còi.', 'Cùng commit, cùng câu, cùng số lượt.', 'Hoà nghĩa là: chọn đề khó hơn.', 'Nhìn cách nó làm việc, đừng chỉ nhìn điểm.', 'Kết quả nào cũng phải có ngày và phiên bản.'])}
</div>`,
    },
  ],
};
