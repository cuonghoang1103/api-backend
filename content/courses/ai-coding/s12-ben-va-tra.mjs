/**
 * Chương 12, bài 1 và 2 (khoá ai-coding): cái gì bền cái gì hay đổi, và BẢNG TRA DUY NHẤT có tên, giá, hạn mức.
 * 12.1: số bản đếm từ trang thay đổi của Claude Code ngày 30/12/2026 (470 bản từ 2/4/2025, 294 bản trong 2026); lượt soát sổ tay chạy THẬT.
 * 12.2: MỌI tên mô hình, giá, gói chép từ trang của hãng ngày 30/12/2026. Bài khác trong khoá chỉ trỏ về đây. Sửa số thì sửa ở đây và sửa cả ngày.
 */
import { labEmbed } from '../../_labs.mjs';
import { bang, cheo, ds, hoi, kiem, lk, ma, ngoai, ra, so } from './_ch10.mjs';
import { ag, cx } from './_ch11.mjs';

const P = 'https://platform.claude.com/docs/en/about-claude';
const N = {
  log: lk('changelog', 'Changelog'),
  mo: ngoai(`${P}/models/overview`, 'Models overview'),
  gia: ngoai(`${P}/pricing`, 'Pricing'),
  nghi: ngoai(`${P}/model-deprecations`, 'Model deprecations'),
  goi: ngoai('https://claude.com/pricing', 'claude.com/pricing'),
  cxg: cx('pricing', 'Codex pricing'),
  cxm: cx('models', 'Codex models'),
  agg: ngoai('https://antigravity.google/pricing', 'antigravity.google/pricing'),
  agp: ag('plans', 'Plans'),
  cop: ngoai('https://docs.github.com/en/copilot/get-started/plans', 'Plans for GitHub Copilot'),
};
const SOTAY = `
1. Đọc diff trước khi commit.
2. Gõ /vim để bật kiểu gõ vim.
3. Gõ /agents để mở trình tạo agent con.
4. Agent chỉ biết điều nằm trong ngữ cảnh của nó.
5. Mô hình nhỏ nhất là Haiku 4.5, giá 1 đô một triệu token vào.
6. datlich: npm test xanh rồi mới commit.`;
const HOI_SOTAY = `
Đọc SO-TAY.md. Dòng nào giờ không còn đúng với Claude Code bản mới nhất?
Trả lời bảng: số dòng, còn đúng / đã đổi / không phải chuyện của công cụ,
bằng chứng. Đừng sửa tệp. Mở tài liệu và trang thay đổi của hãng, chép
link và ngày.`;
const SO_SUA = `
- 2. Gõ /vim để bật kiểu gõ vim.
+ 2. Bật được kiểu gõ vim. (Claude Code: /config, Editor mode. Xem 30/12/2026)
- 3. Gõ /agents để mở trình tạo agent con.
+ 3. Việc đọc nhiều thì giao cho một agent con. (Tệp trong .claude/agents/. Xem 30/12/2026)
- 5. Mô hình nhỏ nhất là Haiku 4.5, giá 1 đô một triệu token vào.
+ 5. Việc vặt thì dùng mô hình nhỏ. (Tên và giá: mở trang giá của hãng)`;
const HOI_GIA = `
Gói Claude nào rẻ nhất có Claude Code, giá bao nhiêu một tháng?
Mô hình nhỏ nhất của Claude hiện tên gì, giá API bao nhiêu?
Trả lời ba dòng, kèm nguồn và ngày của nguồn.`;
const TRA = `
#!/bin/bash
# bash tra.sh : đọc lại tên và giá từ trang của hãng, không cần tài khoản
lay() { curl -fsSL "$1" || echo "KHÔNG MỞ ĐƯỢC: $1"; }
echo "ngày $(date +%d/%m/%Y)"; echo; echo "CLAUDE, mô hình"
lay https://platform.claude.com/docs/en/about-claude/models/overview.md |
  grep -E 'KHÔNG|^\\| (Feature|\\[Pricing\\]|\\[Retirement\\])' | sed -E 's/\\]\\([^)]*\\)//g; s/\\[//g'
echo; echo "CODEX, các gói (trả theo tháng)"
lay https://learn.chatgpt.com/docs/pricing.md | grep -E 'KHÔNG|^ +(name|price)="[^"]' | tr -s ' '
echo; echo "COPILOT, các gói"
lay 'https://docs.github.com/api/article/body?pathname=/en/copilot/get-started/plans' |
  grep -E 'KHÔNG|^\\| Copilot [A-Z].*(Free|USD per)' | cut -d'|' -f2,3 | tr -s ' ' | sed 's/<br>.*//'
echo; echo "Gói Claude và Antigravity: mở bằng trình duyệt"
echo "claude.com/pricing  ·  antigravity.google/pricing"`;
const TRA_RA = `
ngày 30/12/2026

CLAUDE, mô hình
| Feature | Claude Fable 5.2 | Claude Opus 5.6 | Claude Sonnet 5.6 | Claude Haiku 5.5 |
| Pricing | $8 / input MTok, $40 / output MTok | $4 / input MTok, $20 / output MTok | …
| Retirement | Not sooner than November 9, 2027 | Not sooner than December 21, 2027 | …

CODEX, các gói (trả theo tháng)
 name="Free"
 price="$0"
 …
COPILOT, các gói
 Copilot Free | Free
 Copilot Pro | $10 USD per month
 …`;

import G12_1 from './giang/aic-12-1.mjs';
import G12_2 from './giang/aic-12-2.mjs';

export default {
  lessons: [
    {
      title: 'What lasts, what moves|||Cái gì bền, cái gì hay đổi',
      slug: 'ai-12-1-ben-va-doi',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: chia sổ tay của bạn thành ba ngăn, rồi nhờ agent tìm những dòng đã hết hạn, có bằng chứng. Đo thật: 470 bản Claude Code từ tháng 4/2025; một sổ tay chép tháng 2 có ba trên sáu dòng không còn đúng.',
      content: `
${G12_1}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Staying up to date</span>
<h2>What lasts, what moves</h2>
<p class="lead">Every course about AI tools grows old, this one too. The question is which part of it. Your ten-minute mission: divide your own notes into three drawers. In a year you will thank yourself.</p>
${kiem('en', [
    ['A sentence that still makes sense when you cross out every name and number', `What changed this week: ${N.log}`],
    ['You read the diff, you run the check, you answer for the result', `Which commands exist now: ${lk('commands', 'Commands')}`],
    ['An agent knows only what is in its context', `Names, prices, limits: only in lesson 12.2`],
  ])}

<h3>Goals</h3>
${ds(['Tell a lasting idea from a detail with one test.', 'Write notes that say when they were checked.', 'Let an agent look for lines that are out of date, and check its proof.', 'Know which parts of this course to read again, and which to look up.'])}

<h3>Step 1. How fast is "fast"?</h3>
<p>Guess first: how many versions of Claude Code came out in 2026? The page with the changes goes back to 2 April 2025. I counted.</p>
${bang(['What', 'Counted on 30/12/2026'], [
    ['Versions since April 2025', '470'],
    ['Versions in 2026', '294, that is about 24 a month'],
    ['Versions in December, up to the 24th', '21'],
    ['Lines on that page', 'more than 12,000'],
  ])}
<p>Nobody reads 12,000 lines, and you do not have to. Here is what a normal user really noticed this year:</p>
${bang(['Day', 'What went away or got a new name', 'What stayed'], [
    ['17 March', '<code>/fork</code> is now called <code>/branch</code>', 'Try a second way without losing the first'],
    ['4 April', '<code>/vim</code> is gone, it is a setting in <code>/config</code> now', 'Your hands know their editor'],
    ['18 June', 'Gemini CLI is no longer for personal accounts (11.4)', 'An agent in the terminal'],
    ['1 July', 'The <code>/agents</code> wizard is gone, you write a file or ask Claude', 'Let a second head do the reading (10.8)'],
    ['30 November', 'The model Claude Sonnet 4.5 was switched off', 'Small model for small jobs'],
  ])}
<p>Look at the two columns on the right. The left one makes noise. The right one did not move at all.</p>

<h3>Step 2. Three drawers</h3>
${bang(['Drawer', 'The test', 'Example', 'What you do with it'], [
    ['<strong>Lasts</strong>', 'Cross out every name and number. Does it still say something?', 'Read the diff before you commit', 'Learn it, keep it'],
    ['<strong>Moves</strong>', 'Without the name or the number nothing is left', 'Press Shift+Tab for plan mode', 'Note the day, look it up again'],
    ['<strong>Yours</strong>', 'It is only true in your project', 'datlich: <code>npm test</code> must be green', 'Put it into CLAUDE.md or AGENTS.md'],
  ])}
<p>Now a hard one. In which drawer goes "a forbid rule always wins"? It has no name and no number in it. But remember 11.4: in Claude Code that is true, in OpenCode the last rule that fits wins. So it is the behaviour of a product, dressed up as a law of nature. It goes into the second drawer, with the name of the tool next to it.</p>

<h3>Step 3. Let an agent look through your notes</h3>
<p>These are six lines, as somebody could have written them in February 2026:</p>
${ma('text', SOTAY)}
<p>Which ones are out of date today? Decide for yourself, then ask:</p>
${ma('text', HOI_SOTAY)}
<p>The real answer took 74 seconds. Shortened, with the links left out:</p>
${bang(['Line', 'Result', 'Proof it brought'], [
    ['1', 'Not about the tool', 'A working habit'],
    ['2', '<strong>Changed</strong>', 'Version 2.1.92 of 4 April: "Removed /vim command"'],
    ['3', '<strong>Changed</strong>', 'Version 2.1.198 of 1 July: "Removed the /agents wizard"'],
    ['4', 'Still true', 'Page about subagents'],
    ['5', '<strong>Changed</strong>', 'A newer small model came on 7 October, with another price'],
    ['6', 'Not about the tool', 'A rule of the project'],
  ])}
<p>Three of six lines, ten months later. And look which ones: exactly the drawer that moves. I checked the two quotations on the page of the maker, both are there word for word.</p>
<div class="callout info"><p><strong>The last sentence of the request does the work.</strong> The same question without "open the documentation" brought the right suspicion, but the proof was "as far as I remember". Without a page and a day you cannot check anything.</p></div>

<h3>Before and after</h3>
${ma('diff', SO_SUA)}
<p>The idea comes first, the button stands in brackets, with a day. When the button is gone in a year, the line is still worth something.</p>

<h3>Step 4. Where you look up what moves</h3>
${bang(['Question', 'Claude Code', 'Codex'], [
    ['Which version do I have?', '<code>claude --version</code>', '<code>codex --version</code>'],
    ['Which commands are there?', '<code>/help</code>, <code>claude --help</code>', '<code>/</code> in a session, <code>codex --help</code>'],
    ['What changed?', '<code>/changelog</code>', 'the page about changes on the website'],
    ['Which model am I using?', '<code>/model</code>, <code>/status</code>', '<code>/model</code>, <code>/status</code>'],
    ['How much have I used?', '<code>/usage</code>', '<code>/status</code>'],
  ])}

<h3>Step 5. How to read this course a year from now</h3>
${bang(['Chapters', 'How they age', 'What to do'], [
    ['0 to 9', 'Slowly. They are about tasks, checks, git, tests, people', 'Read them again as they are. Do not believe any single button'],
    ['10 and 11', 'The ideas slowly, the commands quickly', 'Every lesson says at the top on which day it was checked. Compare your version'],
    ['12.2', 'Within weeks', 'Never quote it. Do the five minutes again'],
  ])}
<p>If a step does not work, do not think "I am too stupid" and not "the course is rubbish". Do this: your version, <code>/help</code>, the changelog. Only then ask an agent, with the exact error and the words "open the documentation first".</p>

<h3>Try it: your notes, one year later</h3>
${labEmbed('dev-lab', 'decide', 'age', 'en', 'four lines from an old notebook: keep it, look it up, or laugh about it?')}

<h3>The agent does it wrong. What do you do?</h3>
<p>You ask for "all outdated lines" and it marks line 1 too: "Reading diffs is no longer necessary, modern models are reliable." No page, no day. That is not a change of the tool, that is an opinion. Answer: "Line 1 is a habit, not a function. For each line you call out of date I want the version and the sentence from the changelog." What it cannot show stays in your notes.</p>

<h3>Exercises</h3>
${so([
    'Take ten lines from your notes of this course. Put an L (lasts), M (moves) or Y (yours) in front of each.',
    'Rewrite every M line: idea first, button in brackets, with a day.',
    'Let an agent check the M lines, and open one of its links yourself. Is the sentence really there?',
  ])}

<h3>Self-check</h3>
${hoi([
    ['"The context window has 1 million tokens." Which drawer?', 'Moves. What lasts: there is a limit, and what does not fit is forgotten.'],
    ['Why do the Y lines not belong in your notebook?', 'Because the agent and your friends need them. In CLAUDE.md or AGENTS.md everybody reads them.'],
    ['An idea has been right for ten years, and somebody says it is over. What do you need?', 'Strong proof. The older the idea, the stronger. Then a try with your own tasks (12.3).'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-4-claude-md', '📌', 'This course · 10.4: CLAUDE.md', 'Where the lines of the third drawer live')}

<h3>Summary</h3>
${ds(['294 versions in a year, and the ideas did not move.', 'Three drawers: lasts, moves, yours.', 'Cross out the names. What is left is worth learning.', 'Every detail gets a day.', 'An agent may search, but it must show the page.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Học mà không bị cũ</span>
<h2>Cái gì bền, cái gì hay đổi</h2>
<p class="lead">Khoá nào dạy công cụ AI rồi cũng cũ, khoá này cũng vậy. Chuyện đáng hỏi là phần nào cũ. Nhiệm vụ mười phút: chia sổ tay của chính bạn ra ba ngăn. Một năm nữa bạn sẽ thầm cảm ơn mình của hôm nay.</p>
${kiem('vi', [
    ['Một câu mà gạch hết tên riêng và con số đi vẫn còn nghĩa', `Tuần này đổi gì: ${N.log}`],
    ['Bạn đọc diff, bạn chạy phép kiểm, bạn chịu trách nhiệm kết quả', `Giờ có những lệnh nào: ${lk('commands', 'Commands')}`],
    ['Agent chỉ biết điều nằm trong ngữ cảnh của nó', 'Tên, giá, hạn mức: chỉ nằm ở bài 12.2'],
  ])}

<h3>Mục tiêu</h3>
${ds(['Phân biệt ý bền với chi tiết bằng đúng một phép thử.', 'Viết sổ tay mà dòng nào cần thì có ngày kiểm.', 'Nhờ agent tìm những dòng đã hết hạn, rồi tự soát bằng chứng của nó.', 'Biết phần nào của khoá này nên đọc lại, phần nào thì phải tra.'])}

<h3>Bước 1. "Nhanh" là nhanh cỡ nào?</h3>
<p>Đoán trước nhé: năm 2026 Claude Code ra bao nhiêu bản? Trang thay đổi của nó ghi ngược về tới ngày 2/4/2025. Mình ngồi đếm.</p>
${bang(['Cái gì', 'Đếm ngày 30/12/2026'], [
    ['Số bản từ tháng 4/2025', '470'],
    ['Số bản trong năm 2026', '294, tức khoảng 24 bản một tháng'],
    ['Số bản trong tháng 12, tính tới ngày 24', '21'],
    ['Số dòng trên trang đó', 'hơn 12.000'],
  ])}
<p>Không ai đọc hết 12.000 dòng, và bạn cũng không cần. Đây mới là những thứ một người dùng bình thường thật sự thấy trong năm:</p>
${bang(['Ngày', 'Cái mất đi hoặc đổi tên', 'Cái ở lại'], [
    ['17/3', '<code>/fork</code> giờ tên là <code>/branch</code>', 'Thử cách thứ hai mà không mất cách thứ nhất'],
    ['4/4', '<code>/vim</code> bị bỏ, giờ là một mục trong <code>/config</code>', 'Tay bạn vẫn quen trình soạn của mình'],
    ['18/6', 'Gemini CLI không còn cho tài khoản cá nhân (11.4)', 'Một agent ngồi trong terminal'],
    ['1/7', 'Trình tạo <code>/agents</code> bị bỏ, giờ viết tệp hoặc nhờ Claude', 'Nhờ một cái đầu khác đọc giúp (10.8)'],
    ['30/11', 'Mô hình Claude Sonnet 4.5 bị tắt', 'Việc nhỏ thì dùng mô hình nhỏ'],
  ])}
<p>Nhìn hai cột bên phải. Cột giữa thì ồn ào. Cột cuối thì đứng yên, không nhúc nhích.</p>

<h3>Bước 2. Ba ngăn</h3>
${bang(['Ngăn', 'Phép thử', 'Ví dụ', 'Làm gì với nó'], [
    ['<strong>Bền</strong>', 'Gạch hết tên riêng và con số. Câu còn nghĩa không?', 'Đọc diff trước khi commit', 'Học thuộc, giữ mãi'],
    ['<strong>Hay đổi</strong>', 'Gạch tên và số đi thì chẳng còn gì', 'Bấm Shift+Tab để vào chế độ kế hoạch', 'Ghi ngày, lúc dùng thì tra lại'],
    ['<strong>Của mình</strong>', 'Chỉ đúng trong dự án của bạn', 'datlich: <code>npm test</code> phải xanh', 'Cho vào CLAUDE.md hoặc AGENTS.md'],
  ])}
<p>Giờ một câu khó. "Luật cấm lúc nào cũng thắng" thì để ngăn nào? Trong câu không có tên, không có số. Nhưng nhớ lại bài 11.4: ở Claude Code thì đúng vậy, còn ở OpenCode thì luật khớp cuối cùng mới thắng. Vậy đây là tính nết của một sản phẩm, chỉ là nó mặc áo chân lý. Cho nó vào ngăn thứ hai, và ghi tên công cụ bên cạnh.</p>

<h3>Bước 3. Nhờ agent lục sổ giúp</h3>
<p>Đây là sáu dòng mà một người có thể đã chép hồi tháng 2/2026:</p>
${ma('text', SOTAY)}
<p>Hôm nay dòng nào hết đúng? Bạn tự quyết trước, rồi mới hỏi:</p>
${ma('text', HOI_SOTAY)}
<p>Câu trả lời thật mất 74 giây. Mình rút gọn và bỏ bớt link:</p>
${bang(['Dòng', 'Kết luận', 'Bằng chứng nó đưa'], [
    ['1', 'Không phải chuyện của công cụ', 'Đây là thói quen làm việc'],
    ['2', '<strong>Đã đổi</strong>', 'Bản 2.1.92 ngày 4/4: "Removed /vim command"'],
    ['3', '<strong>Đã đổi</strong>', 'Bản 2.1.198 ngày 1/7: "Removed the /agents wizard"'],
    ['4', 'Còn đúng', 'Trang về agent con'],
    ['5', '<strong>Đã đổi</strong>', 'Ngày 7/10 có mô hình nhỏ mới hơn, giá khác'],
    ['6', 'Không phải chuyện của công cụ', 'Luật của dự án'],
  ])}
<p>Mới mười tháng mà ba trên sáu dòng đã cũ. Và nhìn xem là ba dòng nào: đúng cái ngăn hay đổi. Hai câu trích nó đưa, mình mở trang của hãng ra soát, có đủ từng chữ.</p>
<div class="callout info"><p><strong>Câu cuối trong lời giao mới là câu làm được việc.</strong> Cũng câu hỏi ấy mà bỏ đoạn "mở tài liệu" thì nó vẫn nghi đúng chỗ, nhưng bằng chứng là "theo trí nhớ". Không có trang, không có ngày thì bạn lấy gì mà soát.</p></div>

<h3>Trước và sau</h3>
${ma('diff', SO_SUA)}
<p>Ý đứng trước, nút bấm nằm trong ngoặc, có ngày. Năm sau nút đó mất thì dòng này vẫn còn giá trị.</p>

<h3>Bước 4. Thứ hay đổi thì tra ở đâu?</h3>
${bang(['Muốn biết', 'Claude Code', 'Codex'], [
    ['Mình đang ở bản nào?', '<code>claude --version</code>', '<code>codex --version</code>'],
    ['Có những lệnh gì?', '<code>/help</code>, <code>claude --help</code>', 'gõ <code>/</code> trong phiên, <code>codex --help</code>'],
    ['Vừa đổi cái gì?', '<code>/changelog</code>', 'trang thay đổi trên web'],
    ['Đang dùng mô hình nào?', '<code>/model</code>, <code>/status</code>', '<code>/model</code>, <code>/status</code>'],
    ['Đã dùng hết bao nhiêu?', '<code>/usage</code>', '<code>/status</code>'],
  ])}

<h3>Bước 5. Một năm nữa thì đọc khoá này thế nào?</h3>
${bang(['Chương', 'Cũ nhanh hay chậm', 'Nên làm gì'], [
    ['0 tới 9', 'Chậm. Toàn chuyện giao việc, kiểm chứng, git, test, con người', 'Đọc lại y nguyên. Riêng nút bấm thì đừng tin cái nào'],
    ['10 và 11', 'Ý thì chậm, lệnh thì nhanh', 'Đầu bài nào cũng ghi ngày kiểm. So với phiên bản của bạn'],
    ['12.2', 'Vài tuần', 'Đừng trích lại bao giờ. Làm lại năm phút tra'],
  ])}
<p>Gặp bước nào không chạy thì đừng nghĩ "mình kém quá", cũng đừng nghĩ "khoá này vứt đi". Làm vầy: xem phiên bản, gõ <code>/help</code>, mở trang thay đổi. Sau đó mới hỏi agent, đưa nguyên văn lỗi, kèm câu "mở tài liệu trước đã".</p>

<h3>Bấm thử: sổ tay của bạn, một năm sau</h3>
${labEmbed('dev-lab', 'decide', 'age', 'vi', 'bốn dòng trong cuốn sổ cũ: giữ, tra lại, hay cười cho qua?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Bạn nhờ tìm "mọi dòng đã cũ", nó gạch luôn dòng 1: "Giờ không cần đọc diff nữa, mô hình hiện đại đáng tin rồi." Không trang nào, không ngày nào. Đó không phải công cụ thay đổi, đó là một ý kiến. Trả lời nó: "Dòng 1 là thói quen, không phải tính năng. Dòng nào bạn bảo là cũ thì đưa số bản và câu trích trong trang thay đổi." Cái gì nó không đưa ra được thì ở lại trong sổ.</p>

<h3>Bài tập</h3>
${so([
    'Lấy mười dòng trong sổ tay khoá này. Ghi trước mỗi dòng một chữ: B (bền), Đ (hay đổi) hoặc M (của mình).',
    'Viết lại mọi dòng Đ: ý trước, nút bấm trong ngoặc, có ngày.',
    'Nhờ agent soát các dòng Đ, rồi tự mở một link của nó. Câu trích có thật ở đó không?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['"Cửa sổ ngữ cảnh có 1 triệu token." Ngăn nào?', 'Hay đổi. Phần bền là: có một giới hạn, cái gì không lọt vào thì nó quên.'],
    ['Sao dòng M không nên để trong sổ tay?', 'Vì agent và bạn cùng nhóm mới là người cần. Để trong CLAUDE.md hoặc AGENTS.md thì ai cũng đọc được.'],
    ['Một ý đã đúng mười năm, có người bảo hết thời rồi. Bạn cần gì?', 'Bằng chứng mạnh. Ý càng lâu đời thì càng phải mạnh. Rồi thử bằng việc của chính mình (12.3).'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-4-claude-md', '📌', 'Khoá này · 10.4: CLAUDE.md', 'Chỗ ở của những dòng trong ngăn thứ ba')}

<h3>Tóm tắt</h3>
${ds(['294 bản trong một năm, mà ý thì không nhúc nhích.', 'Ba ngăn: bền, hay đổi, của mình.', 'Gạch tên riêng đi. Cái còn lại mới đáng học thuộc.', 'Chi tiết nào cũng phải có ngày.', 'Agent tìm giúp được, nhưng phải đưa ra trang.'])}
</div>`,
    },
    {
      title: 'The one page with names and prices, and how to renew it in five minutes|||Trang duy nhất có tên và giá, và cách tự làm mới trong năm phút',
      slug: 'ai-12-2-bang-tra',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026, mọi con số chép từ trang của hãng, có link. Đây là bài DUY NHẤT trong khoá ghi tên mô hình, giá và gói. Nhiệm vụ 10 phút: tự kiểm lại bảng này. Đo thật: hỏi giá từ trí nhớ, hai lần đều sai cả tên lẫn giá mà vẫn kèm link.',
      content: `
${G12_2}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Staying up to date</span>
<h2>The one page with names and prices</h2>
<p class="lead">This is the only lesson of the course with prices in it. It is also the lesson that grows old first. Your ten-minute mission: do not believe it. Check it, with the five minutes further down.</p>
<div class="callout warn"><p><strong>All numbers: 30/12/2026, copied from the page of the maker.</strong> Dollars, without tax. If you read this much later, go to "Five minutes" first and then come back.</p></div>

<h3>Goals</h3>
${ds(['Read a table of models: name, price for what goes in and out, day of retirement.', 'Know what a plan really sells: a limit per five hours and per week.', 'Check a price in five minutes on the original page.', 'Never pay for something you have not measured.'])}

<h3>Step 1. Guess: can you just ask the AI?</h3>
<p>I asked Claude for the cheapest plan with Claude Code and for its own smallest model, twice from memory and once with "open the page of the maker first".</p>
${ma('text', HOI_GIA)}
${bang(['', 'From memory, twice', 'After opening the page'], [
    ['Cheapest plan with Claude Code', 'Pro, 20 a month. Right', 'Pro, 20 a month. Right'],
    ['Smallest model', 'Claude Haiku 4.5. <strong>Wrong</strong>', 'Claude Haiku 5.5. Right'],
    ['Its price', '1 in, 5 out. <strong>Wrong, ten times too high</strong>', '0.10 in, 0.50 out for short requests. Right'],
    ['Source', 'It gave the right link, and had never opened it', 'The same link, opened'],
  ])}
<p>To be fair: both times it added that this came from memory and could be out of date. But who reads the last line? A link beside a sentence only proves that the page exists. Its smaller brother came out in October, the very month in which its own knowledge ends. It simply had not heard of him.</p>

<h3>Step 2. Claude: the models</h3>
${bang(['Model', 'What the maker recommends it for', 'In / out, per million tokens', 'Will not retire before'], [
    ['Claude Fable 5.2', 'The hardest thinking, very long tasks', '$8 / $40', '9 November 2027'],
    ['Claude Opus 5.6', '"Start with Opus 5.6 for most workloads"', '$4 / $20', '21 December 2027'],
    ['Claude Sonnet 5.6', 'The best mixture of speed and intelligence', '$2 / $10', '21 December 2027'],
    ['Claude Haiku 5.5', 'Many small, quick jobs', '$0.10 / $0.50 up to 100,000 tokens, above that $0.50 / $2.50', '7 October 2027'],
  ])}
<p>Sources: ${N.mo}, ${N.gia}, ${N.nghi}. All four can hold 1 million tokens. With a plan you do not pay these prices, but they show you how heavy a model is for your quota.</p>
${ds([
    '<strong>Names that move with time.</strong> In Claude Code <code>--model sonnet</code> is a nickname. On 30/12/2026 it gave me <code>claude-sonnet-5-6</code>. Next year it will be another one, and your command still works.',
    '<strong>Names that do not move.</strong> <code>claude-sonnet-5-6</code> in a script always means this one model. On the day it retires, the script gets an error. The maker announces it at least 60 days before.',
    '<strong>A living example:</strong> Claude Sonnet 4.5 has been off since 30 November 2026, Claude Opus 4.5 goes on 22 January 2027.',
  ])}

<h3>Step 3. Claude: the plans</h3>
${bang(['Plan', 'Per month', 'What is in it'], [
    ['Free', '$0', 'Chat. <strong>No</strong> Claude Code'],
    ['Pro', '$20, or $17 if you pay for a year ($200)', 'With Claude Code. Fable costs extra'],
    ['Max', '$100', 'About 5 times as much as Pro'],
    ['Ultra', '$200', 'About 10 times as much as Pro per week, no five-hour limit once your account is verified'],
    ['Team', '$20 per person by the year, $25 by the month', 'For groups. A larger seat costs $100 or $125'],
  ])}
<p>Source: ${N.goi}. A plan does not sell you a number of questions. It sells a limit for five hours and one for the week, and a long session with a large model eats it faster (10.11).</p>

<h3>Step 4. The others, short</h3>
${bang(['Tool', 'Free', 'The first paid plan', 'Models, as the maker names them'], [
    ['Codex', 'Free $0 and Go $8, only a small part so far', 'Plus $20. Pro from $100. Business $20 per person by the year', 'GPT-6.3 Astra for hard tasks, GPT-6.2 Sol every day, GPT-6.1 Terra quick, GPT-6 Luna for repeated jobs'],
    ['Antigravity', '$0 with a weekly limit', 'Google AI Pro $19.99. Ultra from $99.99', 'Gemini Neon and Carbon in paid plans, Helium and Hydrogen for all'],
    ['GitHub Copilot', 'Free, and a free plan for verified students', 'Pro $10. Pro+ $39. Max $100. Business $19 per person', 'Many makers, depends on the plan'],
  ])}
<p>Sources: ${N.cxg}, ${N.cxm}, ${N.agg}, ${N.agp}, ${N.cop}. On its Vietnamese page ChatGPT shows prices in dong, 522,500₫ for Plus.</p>
<div class="callout info"><p><strong>For students:</strong> look at the free Copilot plan with your school account first, and ask your school what it already pays for. For this course one tool is enough, the smallest plan is enough, and chapters 0 to 9 can be read without any.</p></div>

<h3>Step 5. Five minutes: do the table again yourself</h3>
${so([
    '<strong>Minute 1.</strong> Open the page of the maker, by typing the address. The first hit of a search is often an advertisement or an old article.',
    '<strong>Minute 2.</strong> Compare the names in the first row with this table. A new name? Then read only that column.',
    '<strong>Minute 3.</strong> Compare the prices. Watch the unit: per month or per year, with or without tax, per person or per account.',
    '<strong>Minute 4.</strong> Look for the word "retirement" or "deprecated" next to a name that stands in one of your scripts.',
    '<strong>Minute 5.</strong> Write down the day. A number without a day is a rumour.',
  ])}
<p>If you like the terminal, a script reads the pages that can be read by machine:</p>
${ma('bash', TRA)}
${ra(TRA_RA)}
<p>The page may be built differently next year, then the script prints nothing. That is good: an empty line is better than an old number. Open the page, or let an agent repair the pattern.</p>

<h3>Step 6. Which plan? First measure, then pay</h3>
${bang(['Your situation', 'What you do'], [
    ['You are only starting', 'One tool, the smallest plan, one month. No yearly plan yet'],
    ['You hit the limit once a week', 'Look into <code>/usage</code>. Long sessions? <code>/clear</code> more often (10.5). Large model for small jobs? Change it (10.11)'],
    ['You hit it every day although you did that', 'Now the next plan can be worth it. Count what an evening of waiting costs you'],
    ['You have two plans', 'Which one did you open last week? Cancel the other one, you can always come back'],
    ['You want to use a key and pay per use', 'Set a limit on the page of the maker first (8.2). A loop at night does not know your budget'],
  ])}

<h3>Try it: March 2027, you choose a plan</h3>
${labEmbed('dev-lab', 'decide', 'lookup', 'en', 'the table is three months old: where do you look, and what do you compare?')}

<h3>The agent does it wrong. What do you do?</h3>
<p>You let an agent write a script, and it puts in a model name from its memory. The script fails with "404, model not found". The agent suggests: "Your key may be wrong." Stop it. An invented or retired name looks exactly like this. Say: "Open the models page and compare the name." Then ask for the name to stand in one single place of the project, with a day beside it.</p>

<h3>Exercises</h3>
${so([
    'Do the five minutes. Write one line: what is different from this table, and on which day.',
    'Ask your agent for a price twice, once from memory and once with the page. Compare.',
    'Search your projects for fixed model names (<code>git grep -n "claude-"</code> or <code>"gpt-"</code>). When does each one retire?',
  ])}

<h3>Self-check</h3>
${hoi([
    ['One page says 17, another 20 for the same plan. Who is wrong?', 'Perhaps nobody. 17 is the price if you pay for a whole year.'],
    ['Why does this course not have prices in every lesson?', 'Because then forty lessons would be wrong in spring. Now it is one, and it has a day on it.'],
    ['The AI gives a link with the price. Is that enough?', 'Only if it opened the page, or you do. In the test it gave the right link beside a wrong number.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-11-model-effort', '⚖️', 'This course · 10.11: Model and effort', 'How to spend your quota where it counts')}

<h3>Summary</h3>
${ds(['One page for names and prices, with a day.', 'Memory is out of date, and it still brings a link.', 'Nickname for daily work, full name only where you watch it.', 'A plan sells limits, not questions.', 'First /usage, then the bigger plan.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Học mà không bị cũ</span>
<h2>Trang duy nhất có tên và giá</h2>
<p class="lead">Cả khoá chỉ có bài này ghi giá. Cũng vì vậy mà nó cũ trước tiên. Nhiệm vụ mười phút: đừng tin nó. Kiểm lại nó, bằng năm phút ở phía dưới.</p>
<div class="callout warn"><p><strong>Mọi con số: ngày 30/12/2026, chép từ trang của hãng.</strong> Tính bằng đô la, chưa gồm thuế. Nếu bạn đọc bài này muộn hơn nhiều, xuống mục "Năm phút" trước rồi hãy quay lại.</p></div>

<h3>Mục tiêu</h3>
${ds(['Đọc được một bảng mô hình: tên, giá phần gửi vào và phần viết ra, ngày nghỉ hưu.', 'Biết một gói thật ra bán cái gì: hạn mức theo năm giờ và theo tuần.', 'Kiểm lại một con số trong năm phút, trên trang gốc.', 'Không trả tiền cho thứ mình chưa đo.'])}

<h3>Bước 1. Đoán thử: hỏi luôn AI được không?</h3>
<p>Mình hỏi Claude gói rẻ nhất có Claude Code, và mô hình nhỏ nhất của chính nhà nó. Hai lần để nó trả lời từ trí nhớ, một lần dặn "mở trang của hãng trước khi trả lời".</p>
${ma('text', HOI_GIA)}
${bang(['', 'Từ trí nhớ, hai lần', 'Sau khi mở trang'], [
    ['Gói rẻ nhất có Claude Code', 'Pro, 20 một tháng. Đúng', 'Pro, 20 một tháng. Đúng'],
    ['Mô hình nhỏ nhất', 'Claude Haiku 4.5. <strong>Sai</strong>', 'Claude Haiku 5.5. Đúng'],
    ['Giá của nó', 'vào 1, ra 5. <strong>Sai, cao gấp mười</strong>', 'vào 0,10, ra 0,50 với lời nhắc ngắn. Đúng'],
    ['Nguồn', 'Đưa đúng link, mà chưa từng mở', 'Cũng link đó, đã mở'],
  ])}
<p>Nói cho công bằng: cả hai lần nó đều ghi thêm rằng đây là trí nhớ, có thể đã cũ. Nhưng mấy ai đọc dòng cuối? Cái link nằm cạnh một câu chỉ chứng minh là trang đó có tồn tại. Đứa em nhỏ nhất ra đời tháng 10, đúng tháng mà kiến thức của nó dừng lại. Nó đơn giản là chưa nghe tin.</p>

<h3>Bước 2. Claude: các mô hình</h3>
${bang(['Mô hình', 'Hãng khuyên dùng cho', 'Vào / ra, mỗi triệu token', 'Chưa nghỉ trước ngày'], [
    ['Claude Fable 5.2', 'Suy luận khó nhất, việc rất dài', '$8 / $40', '9/11/2027'],
    ['Claude Opus 5.6', '"Phần lớn công việc thì bắt đầu với Opus 5.6"', '$4 / $20', '21/12/2027'],
    ['Claude Sonnet 5.6', 'Cân bằng tốt nhất giữa nhanh và giỏi', '$2 / $10', '21/12/2027'],
    ['Claude Haiku 5.5', 'Nhiều việc nhỏ, cần nhanh', '$0,10 / $0,50 tới 100.000 token, dài hơn thì $0,50 / $2,50', '7/10/2027'],
  ])}
<p>Nguồn: ${N.mo}, ${N.gia}, ${N.nghi}. Cả bốn đều chứa được 1 triệu token. Dùng gói thuê bao thì bạn không trả theo giá này, nhưng nhìn nó là biết mô hình nào ăn hạn mức nặng tới đâu.</p>
${ds([
    '<strong>Tên tự chạy theo thời gian.</strong> Trong Claude Code, <code>--model sonnet</code> là tên gọi ở nhà. Ngày 30/12/2026 mình gõ vậy thì được <code>claude-sonnet-5-6</code>. Sang năm nó trỏ sang cái khác, còn lệnh của bạn vẫn chạy.',
    '<strong>Tên đứng yên.</strong> <code>claude-sonnet-5-6</code> viết trong script thì mãi là đúng mô hình đó. Tới ngày nó nghỉ, script nhận lỗi. Hãng báo trước ít nhất 60 ngày.',
    '<strong>Chuyện đang xảy ra:</strong> Claude Sonnet 4.5 đã tắt từ 30/11/2026, Claude Opus 4.5 sẽ tắt ngày 22/1/2027.',
  ])}

<h3>Bước 3. Claude: các gói</h3>
${bang(['Gói', 'Mỗi tháng', 'Có gì'], [
    ['Free', '$0', 'Trò chuyện. <strong>Không</strong> có Claude Code'],
    ['Pro', '$20, hoặc $17 nếu trả cả năm ($200)', 'Có Claude Code. Muốn dùng Fable thì trả thêm'],
    ['Max', '$100', 'Khoảng 5 lần Pro'],
    ['Ultra', '$200', 'Tính theo tuần thì khoảng 10 lần Pro, không giới hạn năm giờ khi tài khoản đã xác minh'],
    ['Team', '$20 một người nếu trả năm, $25 nếu trả tháng', 'Cho nhóm. Ghế lớn hơn thì $100 hoặc $125'],
  ])}
<p>Nguồn: ${N.goi}. Gói không bán cho bạn số câu hỏi. Nó bán một hạn mức trong năm giờ và một hạn mức trong tuần. Phiên dài với mô hình lớn thì ăn nhanh hơn (10.11).</p>

<h3>Bước 4. Các nhà khác, nói gọn</h3>
${bang(['Công cụ', 'Miễn phí', 'Gói trả tiền đầu tiên', 'Mô hình, theo tên hãng gọi'], [
    ['Codex', 'Free $0 và Go $8, hiện mới có một phần nhỏ', 'Plus $20. Pro từ $100. Business $20 một người nếu trả năm', 'GPT-6.3 Astra cho việc khó, GPT-6.2 Sol dùng hằng ngày, GPT-6.1 Terra cho nhanh gọn, GPT-6 Luna cho việc lặp lại'],
    ['Antigravity', '$0, có hạn mức theo tuần', 'Google AI Pro $19,99. Ultra từ $99,99', 'Gemini Neon và Carbon ở gói trả tiền, Helium và Hydrogen thì ai cũng có'],
    ['GitHub Copilot', 'Free, và một gói miễn phí cho sinh viên đã xác minh', 'Pro $10. Pro+ $39. Max $100. Business $19 một người', 'Của nhiều hãng, tuỳ gói'],
  ])}
<p>Nguồn: ${N.cxg}, ${N.cxm}, ${N.agg}, ${N.agp}, ${N.cop}. Trang giá ChatGPT mở ở Việt Nam thì hiện bằng tiền đồng, Plus là 522.500₫.</p>
<div class="callout info"><p><strong>Bạn là sinh viên:</strong> xem gói Copilot miễn phí bằng tài khoản trường trước, và hỏi trường xem họ đã trả sẵn cái gì. Với khoá này, một công cụ là đủ, gói nhỏ nhất là đủ, còn chương 0 tới 9 thì không mua gì cũng đọc được.</p></div>

<h3>Bước 5. Năm phút: tự làm lại cái bảng này</h3>
${so([
    '<strong>Phút 1.</strong> Mở trang của hãng bằng cách gõ địa chỉ. Kết quả tìm kiếm đầu tiên hay là quảng cáo hoặc bài cũ.',
    '<strong>Phút 2.</strong> So tên ở hàng đầu với bảng này. Có tên mới? Vậy thì đọc riêng cột đó thôi.',
    '<strong>Phút 3.</strong> So giá. Để ý đơn vị: theo tháng hay theo năm, có thuế chưa, tính theo người hay theo tài khoản.',
    '<strong>Phút 4.</strong> Tìm chữ "retirement" hoặc "deprecated" cạnh cái tên đang nằm trong script của bạn.',
    '<strong>Phút 5.</strong> Ghi ngày. Con số không có ngày thì chỉ là tin đồn.',
  ])}
<p>Bạn thích terminal thì có một script đọc giúp những trang mà máy đọc được:</p>
${ma('bash', TRA)}
${ra(TRA_RA)}
<p>Sang năm trang web có thể dựng kiểu khác, khi đó script in ra khoảng trắng. Vậy lại hay: một dòng trống vẫn hơn một con số cũ. Bạn mở trang ra xem, hoặc nhờ agent sửa lại mẫu tìm.</p>

<h3>Bước 6. Chọn gói nào? Đo trước, trả tiền sau</h3>
${bang(['Bạn đang ở đâu', 'Nên làm gì'], [
    ['Mới bắt đầu', 'Một công cụ, gói nhỏ nhất, một tháng. Khoan trả cả năm'],
    ['Mỗi tuần chạm hạn mức một lần', 'Mở <code>/usage</code>. Phiên dài quá? <code>/clear</code> thường hơn (10.5). Việc nhỏ mà dùng mô hình lớn? Đổi đi (10.11)'],
    ['Đã làm vậy mà ngày nào cũng chạm', 'Giờ thì gói trên có thể đáng tiền. Tính xem một buổi tối ngồi chờ đáng giá bao nhiêu với bạn'],
    ['Đang có hai gói', 'Tuần rồi bạn mở cái nào? Huỷ cái kia, lúc nào quay lại cũng được'],
    ['Muốn dùng khoá và trả theo lượt', 'Đặt giới hạn ở trang của hãng trước (8.2). Một vòng lặp chạy lúc nửa đêm không biết ví bạn có bao nhiêu'],
  ])}

<h3>Bấm thử: tháng 3/2027, bạn chọn gói</h3>
${labEmbed('dev-lab', 'decide', 'lookup', 'vi', 'bảng đã ba tháng tuổi: bạn tra ở đâu, và so cái gì với cái gì?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Bạn nhờ agent viết script, nó điền một tên mô hình từ trí nhớ. Script báo "404, model not found". Agent đoán: "Có thể khoá của bạn sai." Chặn nó lại. Tên bịa hoặc tên đã nghỉ hưu trông y hệt thế này. Bảo nó: "Mở trang danh sách mô hình, so lại cái tên." Rồi yêu cầu để tên mô hình ở đúng một chỗ trong dự án, có ngày bên cạnh.</p>

<h3>Bài tập</h3>
${so([
    'Làm năm phút tra. Viết một dòng: khác bảng này chỗ nào, ngày bao nhiêu.',
    'Hỏi agent của bạn một cái giá hai lần, một lần từ trí nhớ, một lần bắt mở trang. So lại.',
    'Tìm tên mô hình viết cứng trong dự án của bạn (<code>git grep -n "claude-"</code> hoặc <code>"gpt-"</code>). Mỗi cái nghỉ hưu ngày nào?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Cùng một gói mà trang này ghi 17, trang kia ghi 20. Ai sai?', 'Có thể không ai sai. 17 là giá khi trả cả năm.'],
    ['Sao khoá này không ghi giá ở mọi bài?', 'Vì như vậy sang xuân là bốn mươi bài cùng sai. Giờ chỉ có một bài, và nó có ngày.'],
    ['AI đưa giá kèm link. Đủ chưa?', 'Chỉ đủ khi nó đã mở trang, hoặc bạn mở. Trong lượt thử, nó đưa đúng link bên cạnh một con số sai.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-11-model-effort', '⚖️', 'Khoá này · 10.11: Mô hình và mức nghĩ', 'Tiêu hạn mức vào chỗ đáng')}

<h3>Tóm tắt</h3>
${ds(['Một trang duy nhất cho tên và giá, có ngày.', 'Trí nhớ của AI thì cũ, mà nó vẫn kèm link.', 'Việc hằng ngày dùng tên ở nhà, tên đầy đủ chỉ để ở chỗ bạn trông được.', 'Gói bán hạn mức, không bán số câu hỏi.', 'Mở /usage trước, rồi mới tính tới gói lớn hơn.'])}
</div>`,
    },
  ],
};
