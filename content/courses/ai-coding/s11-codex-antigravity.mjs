/**
 * Chương 11, bài 1 tới 3 (khoá ai-coding): Codex phiên đầu và bức tường, một bộ luật cho hai agent, Antigravity. Kiểm 30/12/2026.
 * 11.1, 11.2: chạy THẬT với codex-cli 0.180.0 trên bản sao repo datlich (codex sandbox, codex exec, codex review, execpolicy check). Màn hình tương tác của Codex kể theo tài liệu.
 * 11.3: Antigravity CHƯA chạy, chỉ đọc tài liệu và agy --help (1.6.4); bài ghi rõ. Số đo bề rộng trang đo thật bằng trình duyệt.
 * Không ghi giá, hạn mức, tên model ở đây (bài 12.2).
 */
import { labEmbed } from '../../_labs.mjs';
import { bang, cheo, ds, hoi, kiem, lk, ma, ngoai, ra, so } from './_ch10.mjs';
import { ag, cx, CX, CXX, HO_SO } from './_ch11.mjs';

const THU = `
codex sandbox -P :workspace -- touch src/thu.txt
codex sandbox -P :workspace -- touch ../thu.txt
codex sandbox -P :workspace -- git add .
codex sandbox -P :workspace -- cat .env
codex sandbox -P :workspace -- curl https://example.com`;
const LUAT = `
# .codex/rules/datlich.rules
prefix_rule(pattern = ["git", ["add", "commit"]], decision = "allow",
  justification = "Commit nhỏ trên nhánh riêng thì được",
  match = ["git commit -m x"])
prefix_rule(pattern = ["git", "push"], decision = "forbidden",
  justification = "Tự tay push, sau khi đọc diff",
  match = ["git push origin main"], not_match = ["git status"])
prefix_rule(pattern = ["npm", "install"], decision = "prompt")`;
const CHUYEN = `
git mv CLAUDE.md AGENTS.md
echo '@AGENTS.md' > CLAUDE.md
mkdir -p .agents
git mv .claude/skills .agents/skills
ln -s ../.agents/skills .claude/skills`;
const RONG = `
// do-rong.mjs : trang có bắt người dùng kéo ngang không?
import { chromium } from 'playwright';
import { taoServer } from './src/server.mjs';

const lich = [
  { phong: 'A101', nguoi: 'Lan', batDau: 540, ketThuc: 600 },
  { phong: 'B202', nguoi: 'Nhom_do_an_ky_5_tranthibichngoc', batDau: 480, ketThuc: 570 },
];
const may = taoServer(lich);
await new Promise((xong) => may.listen(0, xong));
const trinhDuyet = await chromium.launch();
for (const rong of [360, 320]) {
  const trang = await trinhDuyet.newPage({ viewport: { width: rong, height: 640 } });
  await trang.goto('http://localhost:' + may.address().port);
  const can = await trang.evaluate(() => document.documentElement.scrollWidth);
  console.log(rong, can > rong ? 'phải kéo ngang, trang cần ' + can : 'vừa');
  await trang.screenshot({ path: 'rong-' + rong + '.png' });
}
await trinhDuyet.close();
may.close();
may.closeAllConnections();`;

import G11_1 from './giang/aic-11-1.mjs';
import G11_2 from './giang/aic-11-2.mjs';
import G11_3 from './giang/aic-11-3.mjs';

export default {
  lessons: [
    {
      title: 'Codex from zero: the wall comes before the question|||Codex từ đầu: bức tường có trước câu hỏi',
      slug: 'ai-11-1-codex-phien-dau',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Codex CLI 0.180.0. Nhiệm vụ 10 phút: gõ năm lệnh vào bức tường của Codex, đoán lệnh nào lọt. Đo thật: ghi ra ngoài bị chặn, .env thì đọc được, còn npm test đứng im vì không mở nổi cổng. Mười mấy dòng cấu hình sửa cả hai chỗ.',
      content: `
${G11_1}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Other tools</span>
<h2>Codex from zero: the wall comes before the question</h2>
<p class="lead">Codex is OpenAI's coding agent. Your ten-minute mission: throw five commands at its wall and guess which ones get through. One answer surprised me.</p>
${kiem('en', [
    ['A question protects you only while you read it. A wall protects you while you sleep', `Modes and defaults: ${cx('agent-approvals-security', 'Approvals and security')}`],
    ['A wall that is too tight breaks the tests, so people tear it down', `Fields of a permission profile, still being built out: ${cx('permissions', 'Permissions')}`],
    ['Ask who answers the question', `Automatic reviewer: ${cx('sandboxing/auto-review', 'Auto-review')}`],
  ], CX, CXX)}

<h3>Do you need a second tool at all?</h3>
<p>If Claude Code does your work, you do not have to switch. Three honest reasons to learn a second one: your team or your company uses it, you want a reader who did not write the code, or your own tool is down or out of quota tonight. If none of them is true for you, read this chapter for the ideas and stay where you are.</p>

<h3>Goals</h3>
${ds(['Say what stops an agent: a question or a wall.', 'Test the wall yourself, without spending any quota.', 'Give the project a profile: tests run, .env stays closed, the internet stays off.', 'Notice when another AI answers the question for you.'])}

<h3>Step 1. Install, sign in, look around</h3>
${ma('bash', `
npm install -g @openai/codex        # macOS, Linux, Windows
brew install --cask codex           # or, on a Mac
cd datlich && codex                 # first start asks you to sign in`)}
<p>You sign in with a ChatGPT account or with an API key. Inside, four commands are enough for the first day: <code>/status</code> shows the folder and the limits of this session, <code>/permissions</code> changes them, <code>/diff</code> shows the changes, <code>/plan</code> asks for a plan first. I took this part from the manual, and ran the rest of this lesson from the command line.</p>

<h3>Step 2. Two ways to hold back an agent</h3>
${bang(['', 'Claude Code (lesson 10.1)', 'Codex'], [
    ['What stops a command first', 'A question: may I run this?', 'A wall made by the operating system'],
    ['Inside the project', 'Reads freely, asks before edits and commands', 'Edits and runs without asking'],
    ['Leaving the project, using the network', 'Asks, or a rule decides', 'The wall says no. Then Codex may ask to go outside'],
    ['The other half', '<code>/sandbox</code> gives you a wall, too', 'Rules give you allow, ask and forbid, too'],
  ])}
<p>Neither is "the safe one". They start from different ends. A question can be answered without being read. A wall does not get tired, but it does not know your project.</p>

<h3>Step 3. Five commands against the wall</h3>
<p>You can test the wall without any AI. <code>codex sandbox</code> runs one command behind it. Guess first: which of the five work?</p>
${ma('bash', THU)}
${bang(['Command', 'Result'], [
    ['write inside the project', 'works'],
    ['write one folder up', 'Operation not permitted'],
    ['<code>git add</code>', 'Unable to create .git/index.lock'],
    ['<strong><code>cat .env</code></strong>', '<strong>prints the whole file</strong>'],
    ['<code>curl</code>', 'Could not resolve host'],
  ])}
<p>The fourth line is the surprise. By default the wall controls <em>writing</em> and the <em>network</em>. Reading is open, and not only here: <code>~/.zshrc</code> was readable as well. The secret cannot be sent away by a command, because the network is off. But whatever the agent reads becomes part of the conversation, and the conversation does leave your machine.</p>

<h3>Step 4. The tests stand still</h3>
<p>Then I ran <code>npm test</code> behind the wall. Nothing. Two minutes later still nothing. The reason was one line deep in the output:</p>
${ra(`
listen EPERM: operation not permitted 0.0.0.0`)}
<p>Our tests start a small server and call it. Opening a port is network, and network is off. So Codex reports "3 tests passed, 2 cancelled", and that is an honest report of tests that never ran.</p>
<p>The bad way out is to switch the wall off. The better way is a profile in the project. Create <code>.codex/config.toml</code>:</p>
${ma('toml', HO_SO)}
<p>In words: start from the normal wall, close every <code>.env</code>, let programs open a port and talk to this machine only.</p>
${ra(`
cat .env                    Operation not permitted
npm test                    28 pass, 0 fail
curl https://example.com    no connection`)}
<p>Two of those lines need each other. Without <code>allow_local_binding</code> the tests stay stuck. With <code>enabled = true</code> but no <code>network_proxy</code>, the tests run and the whole internet is open. I tried both. The file belongs in git, so the team gets the same wall. Codex reads it only after you have told it to trust the folder.</p>

<h3>Step 5. Who answered the question?</h3>
<p>When the wall says no, Codex can ask to run the command outside. In the manual this is a question to you. Now look at a run of <code>codex exec</code>, the version without a screen. I asked for a commit. The wall keeps <code>.git</code> closed, and still:</p>
${bang(['Same request: "make an empty commit"', 'What happened'], [
    ['no extra flag', '<strong>committed, and nobody asked me</strong>'],
    ['<code>--approvals-reviewer user</code>', 'refused, there is nobody to ask'],
    ['<code>-c approval_policy="never"</code>', 'refused, and it told me the command to type myself'],
  ])}
<p>In the first run a second AI judged the request and said yes. OpenAI calls it Auto-review, and in the desktop app "Approve for me" is the default. It is a real guard: it looks for leaked secrets and destruction. The manual also says plainly that it can be wrong. A commit I asked for is harmless. The habit to take with you: <strong>before a long task, look up who will answer the questions</strong>.</p>

<h3>Try it: which wall, which door</h3>
${labEmbed('dev-lab', 'decide', 'wall', 'en', 'four moments with Codex: open the wall, or cut a small door?')}

<h3>The agent does it wrong. What do you do?</h3>
<p>Codex writes: "The tests are blocked by the sandbox. Run me with <code>--dangerously-bypass-approvals-and-sandbox</code> and I can finish." It is right about the reason and wrong about the cure. Ask one question back: "What exactly does it need?" Here it was one port on this machine. Give it that, and nothing else. That flag belongs in a throwaway container with nothing of value inside, never on the laptop with your keys.</p>

<h3>Exercises</h3>
${so([
    'Run the five commands in your own project and note the answers. Has your version changed something?',
    'Add the profile and prove all three lines: .env closed, tests green, internet off.',
    'Start <code>codex</code>, type <code>/permissions</code>, and write down which mode you are in and who answers.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['The wall keeps an agent from writing outside. Are your secrets safe?', 'Not yet. Reading was open. Close .env in the profile, and better still, keep real keys out of the project.'],
    ['Three passed, two cancelled. Is that green?', 'No. A test that did not run says nothing. Find out why it could not run.'],
    ['Why commit .codex/config.toml?', 'The wall then belongs to the project and not to one laptop.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-2-luat-quyen', '🚦', 'This course · 10.2: Allow, ask, deny', 'The other end: rules first, and the sandbox of Claude Code')}

<h3>Summary</h3>
${ds(['Learn a second tool for a reason, not for fear of missing out.', 'Claude Code starts with a question, Codex with a wall. Both have the other half.', 'By default the wall stops writing and network, not reading.', 'Cut a small door, do not tear down the wall.', 'Know who answers when the agent asks.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Các công cụ khác</span>
<h2>Codex từ đầu: bức tường có trước câu hỏi</h2>
<p class="lead">Codex là agent viết code của OpenAI. Nhiệm vụ mười phút: ném năm lệnh vào bức tường của nó, đoán xem lệnh nào lọt. Có một câu trả lời làm mình giật mình.</p>
${kiem('vi', [
    ['Câu hỏi chỉ bảo vệ bạn khi bạn còn đọc nó. Bức tường thì canh cả lúc bạn ngủ', `Các chế độ và mặc định: ${cx('agent-approvals-security', 'Approvals and security')}`],
    ['Tường chặt quá thì test hỏng, rồi người ta sẽ đập luôn tường', `Các trường trong hồ sơ quyền, vẫn đang được thêm: ${cx('permissions', 'Permissions')}`],
    ['Luôn hỏi: ai là người trả lời câu hỏi', `Người duyệt tự động: ${cx('sandboxing/auto-review', 'Auto-review')}`],
  ], CX, CXX)}

<h3>Có cần công cụ thứ hai không?</h3>
<p>Claude Code đang làm tốt việc của bạn thì bạn không phải đổi. Có ba lý do thật để học thêm một công cụ: nhóm hoặc công ty bạn dùng nó, bạn cần một người đọc không phải người viết, hoặc tối nay công cụ quen bị sập hay hết hạn mức. Không dính lý do nào thì cứ đọc chương này để lấy ý, rồi ở yên chỗ cũ.</p>

<h3>Mục tiêu</h3>
${ds(['Nói được cái gì đang giữ agent lại: câu hỏi hay bức tường.', 'Tự thử bức tường mà không tốn hạn mức nào.', 'Viết hồ sơ quyền cho dự án: test chạy, .env đóng, internet tắt.', 'Để ý lúc một AI khác trả lời câu hỏi thay bạn.'])}

<h3>Bước 1. Cài, đăng nhập, ngó một vòng</h3>
${ma('bash', `
npm install -g @openai/codex        # macOS, Linux, Windows
brew install --cask codex           # hoặc trên máy Mac
cd datlich && codex                 # lần đầu nó mời đăng nhập`)}
<p>Đăng nhập bằng tài khoản ChatGPT hoặc bằng khoá API. Ngày đầu chỉ cần bốn lệnh: <code>/status</code> cho biết đang ở thư mục nào, giới hạn ra sao, <code>/permissions</code> đổi giới hạn đó, <code>/diff</code> xem bản sửa, <code>/plan</code> đòi kế hoạch trước. Đoạn này mình lấy từ tài liệu. Phần còn lại của bài thì mình chạy thật bằng dòng lệnh.</p>

<h3>Bước 2. Hai cách giữ một agent</h3>
${bang(['', 'Claude Code (bài 10.1)', 'Codex'], [
    ['Cái gì chặn một lệnh trước tiên', 'Câu hỏi: cho chạy không?', 'Bức tường do hệ điều hành dựng'],
    ['Trong dự án', 'Đọc thoải mái, hỏi trước khi sửa và chạy lệnh', 'Sửa và chạy luôn, không hỏi'],
    ['Ra khỏi dự án, dùng mạng', 'Hỏi, hoặc có luật quyết định', 'Tường chặn. Sau đó Codex có thể xin ra ngoài'],
    ['Nửa còn lại', 'Có <code>/sandbox</code>, cũng là một bức tường', 'Có tệp luật, cũng cho, hỏi và cấm'],
  ])}
<p>Không bên nào là "bên an toàn". Hai bên chỉ bắt đầu từ hai đầu khác nhau. Câu hỏi thì có thể bị bấm Yes mà chẳng ai đọc. Bức tường thì không biết mệt, nhưng nó không hiểu dự án của bạn.</p>

<h3>Bước 3. Năm lệnh đâm vào tường</h3>
<p>Thử tường thì chưa cần tới AI. <code>codex sandbox</code> chạy một lệnh ở sau bức tường. Đoán trước nhé: năm lệnh này, lệnh nào chạy được?</p>
${ma('bash', THU)}
${bang(['Lệnh', 'Kết quả'], [
    ['ghi trong dự án', 'được'],
    ['ghi ra thư mục bên trên', 'Operation not permitted'],
    ['<code>git add</code>', 'Unable to create .git/index.lock'],
    ['<strong><code>cat .env</code></strong>', '<strong>in ra nguyên cả tệp</strong>'],
    ['<code>curl</code>', 'Could not resolve host'],
  ])}
<p>Bất ngờ ở dòng thứ tư. Mặc định, tường chỉ quản việc <em>ghi</em> và <em>mạng</em>. Đọc thì để ngỏ, mà không chỉ trong dự án: <code>~/.zshrc</code> cũng đọc được. Mạng tắt nên không lệnh nào gửi bí mật đi được. Nhưng agent đọc cái gì thì cái đó vào cuộc trò chuyện, mà cuộc trò chuyện thì có rời khỏi máy bạn.</p>

<h3>Bước 4. Test đứng im</h3>
<p>Mình chạy tiếp <code>npm test</code> ở sau tường. Im lặng. Hai phút sau vẫn im. Lý do nằm ở một dòng sâu trong phần in ra:</p>
${ra(`
listen EPERM: operation not permitted 0.0.0.0`)}
<p>Test của mình dựng một máy chủ nhỏ rồi gọi vào nó. Mở cổng cũng là mạng, mà mạng thì tắt. Thế nên Codex báo "3 test đạt, 2 bị huỷ". Báo cáo thật thà, chỉ là phần test quan trọng nhất chưa hề chạy.</p>
<p>Cách dở là tắt tường. Cách tốt hơn là đặt một hồ sơ quyền trong dự án. Tạo <code>.codex/config.toml</code>:</p>
${ma('toml', HO_SO)}
<p>Nói thành lời: lấy bức tường thường làm gốc, đóng mọi tệp <code>.env</code>, cho chương trình mở cổng và chỉ nói chuyện với chính máy này.</p>
${ra(`
cat .env                    Operation not permitted
npm test                    28 đạt, 0 hỏng
curl https://example.com    không kết nối được`)}
<p>Có hai dòng phải đi cùng nhau. Thiếu <code>allow_local_binding</code> thì test vẫn kẹt. Có <code>enabled = true</code> mà thiếu <code>network_proxy</code> thì test chạy, nhưng cả internet mở toang. Mình thử cả hai rồi. Tệp này nên commit, để cả nhóm có chung một bức tường. Codex chỉ đọc nó sau khi bạn bảo là tin thư mục này.</p>

<h3>Bước 5. Ai vừa trả lời câu hỏi?</h3>
<p>Bị tường chặn thì Codex có thể xin chạy lệnh ở ngoài. Theo tài liệu thì đó là câu hỏi dành cho bạn. Giờ xem một lượt <code>codex exec</code>, bản chạy không có màn hình. Mình nhờ nó commit. Tường đang khoá <code>.git</code>, vậy mà:</p>
${bang(['Cùng một câu: "tạo một commit rỗng"', 'Chuyện xảy ra'], [
    ['không thêm cờ nào', '<strong>commit xong, không ai hỏi mình</strong>'],
    ['<code>--approvals-reviewer user</code>', 'bị từ chối, vì không có ai để hỏi'],
    ['<code>-c approval_policy="never"</code>', 'bị từ chối, và nó đưa lệnh cho mình tự gõ'],
  ])}
<p>Ở lượt đầu, một AI thứ hai đã xét lời xin đó và gật đầu. OpenAI gọi nó là Auto-review, và trong ứng dụng máy tính thì "Approve for me" là mặc định. Nó gác thật: nó để ý bí mật bị lộ và việc phá hoại. Tài liệu cũng nói thẳng là nó có thể sai. Một commit mình nhờ thì vô hại. Thói quen nên mang theo: <strong>trước một việc dài, xem ai sẽ trả lời các câu hỏi</strong>.</p>

<h3>Bấm thử: tường nào, cửa nào</h3>
${labEmbed('dev-lab', 'decide', 'wall', 'vi', 'bốn tình huống với Codex: phá tường, hay trổ một cái cửa nhỏ?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Codex viết: "Test bị hộp cát chặn. Hãy chạy tôi với <code>--dangerously-bypass-approvals-and-sandbox</code> thì tôi làm nốt được." Nó nói đúng nguyên nhân, nhưng đưa sai thuốc. Hãy hỏi lại một câu: "Chính xác là bạn cần gì?" Ở đây chỉ là một cái cổng trên chính máy này. Cho đúng thứ đó, không cho thêm. Cái cờ kia chỉ hợp với một container dùng xong bỏ, bên trong không có gì đáng tiếc, không bao giờ dùng trên máy đang chứa khoá của bạn.</p>

<h3>Bài tập</h3>
${so([
    'Chạy năm lệnh trong dự án của bạn, ghi lại câu trả lời. Phiên bản của bạn có gì khác không?',
    'Thêm hồ sơ quyền rồi chứng minh đủ ba dòng: .env đóng, test xanh, internet tắt.',
    'Mở <code>codex</code>, gõ <code>/permissions</code>, ghi lại bạn đang ở chế độ nào và ai là người trả lời.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Tường không cho agent ghi ra ngoài. Vậy bí mật an toàn chưa?', 'Chưa. Việc đọc vẫn để ngỏ. Đóng .env trong hồ sơ quyền, tốt hơn nữa là đừng để khoá thật trong dự án.'],
    ['Ba đạt, hai bị huỷ. Có tính là xanh không?', 'Không. Bài test chưa chạy thì chưa nói lên điều gì. Đi tìm vì sao nó không chạy được.'],
    ['Vì sao nên commit .codex/config.toml?', 'Để bức tường thuộc về dự án, không thuộc về một cái máy.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-2-luat-quyen', '🚦', 'Khoá này · 10.2: Allow, ask, deny', 'Đầu bên kia: luật có trước, và hộp cát của Claude Code')}

<h3>Tóm tắt</h3>
${ds(['Học công cụ thứ hai vì có lý do, đừng vì sợ mình lạc hậu.', 'Claude Code bắt đầu bằng câu hỏi, Codex bắt đầu bằng bức tường. Bên nào cũng có nửa kia.', 'Mặc định, tường chặn ghi và mạng, không chặn đọc.', 'Trổ một cái cửa nhỏ, đừng phá tường.', 'Biết ai trả lời khi agent hỏi.'])}
</div>`,
    },
    {
      title: 'One set of rules for two agents|||Một bộ luật cho hai agent',
      slug: 'ai-11-2-codex-mot-bo-luat',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Codex CLI 0.180.0 và Claude Code 2.1.358. Nhiệm vụ 10 phút: năm dòng lệnh để hai agent đọc chung một tệp dặn và chung một skill. Đo thật: Codex không đọc CLAUDE.md, luật forbidden bị lách bằng bốn kiểu gõ, còn codex review bắt được lỗi cài thử trong 25 giây.',
      content: `
${G11_2}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Other tools</span>
<h2>One set of rules for two agents</h2>
<p class="lead">You have a good CLAUDE.md and a skill called /chot. A classmate opens the same project with Codex. How much of your work reaches her? Your ten-minute mission: five lines, and both agents know the same things.</p>
${kiem('en', [
    ['Knowledge about a project belongs to the project, not to a tool', `Which file is read, in which order: ${cx('agent-configuration/agents-md', 'AGENTS.md')}`],
    ['A skill is a folder with a text file. Many tools can read it', `Where the folder must be: ${cx('build-skills', 'Build skills')}`],
    ['A rule compares words. A wall does not', `Rule syntax, still marked experimental: ${cx('agent-configuration/rules', 'Rules')}`],
  ], `${CX}, Claude Code 2.1.358`, CXX)}

<h3>Goals</h3>
${ds(['Keep one instruction file and one skill for both agents.', 'Write rules for Codex and test them without running a command.', 'Use codex review as a second reader of a change by Claude, or the other way round.', 'Check what an import brought in, before you trust it.'])}

<h3>Step 1. What does Codex know about our project?</h3>
<p>One question, three set-ups: "Which file must every change add a line to, and what do test names look like?" The answer is in our CLAUDE.md.</p>
${bang(['Set-up', 'Answer of Codex'], [
    ['only CLAUDE.md', '"I don\'t know."'],
    ['CLAUDE.md, and one setting that names it', 'right'],
    ['AGENTS.md', 'right, and Claude Code, too'],
  ])}
<p>Codex reads <code>AGENTS.md</code>, a name that many tools share. Claude Code reads <code>CLAUDE.md</code>, but a line with <code>@AGENTS.md</code> in it pulls the other file in. So write everything once in AGENTS.md:</p>
${ma('bash', CHUYEN)}
<p>The last three lines do the same for skills. Codex looks in <code>.agents/skills</code>, Claude Code in <code>.claude/skills</code>, and a link makes them one folder. I started both with the same question, and both named the skill <code>chot</code>. On Windows links need extra rights; there you can copy the folder and let a small script compare the two copies.</p>

<h3>Step 2. The same skill, two readers</h3>
<p>In Codex you call a skill with a dollar sign: <code>$chot</code>. Ours has two special lines that Claude Code runs before it reads the rest. Codex does not know this trick. It saw the commands as text, understood what they were for, and ran them itself. The result was the same check, 48 seconds. <strong>Plain sentences travel. Special syntax does not always.</strong></p>

<h3>Step 3. Rules, and a test for the rules</h3>
<p>Codex has its own rule file. The pleasant part: examples are written into the rule, and Codex checks them when it loads the file.</p>
${ma('python', LUAT)}
<p>You can ask what a rule would decide, and nothing is executed:</p>
${ma('bash', `
codex execpolicy check --pretty --rules .codex/rules/datlich.rules -- git push origin main`)}
${bang(['Command', 'Decision'], [
    ['<code>git commit -m a</code>', 'allow'],
    ['<code>git push origin main</code>', '<strong>forbidden</strong>'],
    ['<code>git -C . push</code>', 'no rule fits'],
    ['<code>/usr/bin/git push</code>', 'no rule fits'],
    ['<code>env git push</code>', 'no rule fits'],
  ])}
<p>The same hole as in lesson 10.2, in another tool. A rule compares the beginning of a command. What still holds in the last three lines is the wall: the network is off, so the push has nowhere to go. A lock that really counts sits on the server: a protected branch.</p>

<h3>Step 4. A reader who did not write it</h3>
<p>Now the best reason to have a second tool. I put a mistake into <code>src/server.mjs</code>, a small one:</p>
${ma('diff', `
-      if (viTri === -1) return traJson(res, 404, …);
+      if (viTri < 1) return traJson(res, 404, …);`)}
${ma('bash', `
codex review --uncommitted      # what I have not committed yet
codex review --base main        # the whole branch
codex review --commit <hash>    # one commit`)}
${ra(`
[P1] Allow cancellation of the first booking in the list
     src/server.mjs:95
     findIndex() returns 0 when the first booking matches, but
     viTri < 1 treats that valid index as missing.`)}
<p>25 seconds, right line, right reason. But it is one planted bug, no more. In lesson 11.6 the same command looks at a change and says "no problems", and there <em>is</em> one, on a narrow screen. A review that finds nothing is a review that found nothing.</p>

<h3>Step 5. Without a screen</h3>
<p>What <code>claude -p</code> is for Claude Code, <code>codex exec</code> is for Codex. It may only read unless you say otherwise. The lessons of 10.10 hold word for word: ask for an answer in a fixed form, treat "no answer" as a failure, set a limit.</p>
${ma('bash', `
codex exec "List the routes of src/server.mjs"                       # reads only
codex exec -s workspace-write "Do viec/21.md, run npm test"          # may edit
codex exec --output-schema khuon.json -o ket-qua.json "Review …"     # fixed form`)}

<h3>Step 6. Moving house: /import</h3>
<p>Codex can bring over your set-up from Claude Code or Cursor: instructions, settings, skills, hooks, agents, MCP servers. According to the manual you must look at permissions, hooks and MCP again afterwards. I did not run the import. My advice: do it by hand once, as in step 1. You will find three sentences that are no longer true. Codex also wants you to look at each hook before it runs, and asks again when the hook changes.</p>

<h3>Try it: where does it belong?</h3>
${labEmbed('dev-lab', 'decide', 'shared', 'en', 'four things you want both agents to know: which file, which lock?')}

<h3>The agent does it wrong. What do you do?</h3>
<p>Claude follows the rule about the diary, Codex forgets it every time. Do not write the sentence a second time in capital letters. First ask Codex: "Which instruction files did you load?" Most of the time the file was not read at all: wrong name, wrong folder, or the total is larger than the limit, 32 KiB at the moment.</p>

<h3>Exercises</h3>
${so([
    'Do the five lines in a branch. Ask both agents the same question about your conventions.',
    'Write three commands that your forbidden rule misses, and check them with <code>execpolicy</code>.',
    'Plant a small bug, commit it on a branch, and let each agent review it. Who finds it? What else do they claim?',
  ])}

<h3>Self-check</h3>
${hoi([
    ['Why AGENTS.md as the original and CLAUDE.md as the pointer?', 'More tools read AGENTS.md, and CLAUDE.md can include it with one line.'],
    ['git push is forbidden, and git -C . push fits no rule. What still protects you?', 'The network wall, and above all a protected branch on the server.'],
    ['The review says there are no problems. What do you know now?', 'That this reader found none. Your tests and your own eyes are still needed.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-4-claude-md', '📌', 'This course · 10.4: CLAUDE.md', 'What belongs in the file, and what makes it worse')}
${cheo('ai-coding', 'ai-10-6-skill', '🧩', 'This course · 10.6: Skills', 'Where /chot comes from')}

<h3>Summary</h3>
${ds(['Write it once in AGENTS.md, point to it from CLAUDE.md.', 'One skills folder, one link.', 'Test rules without running anything. Expect holes.', 'Let the other tool review. Its silence is not proof.', 'After an import, read permissions, hooks and MCP again.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Các công cụ khác</span>
<h2>Một bộ luật cho hai agent</h2>
<p class="lead">Bạn có một CLAUDE.md viết kỹ và một skill tên /chot. Bạn cùng nhóm mở đúng dự án đó bằng Codex. Bao nhiêu công sức của bạn tới được tay bạn ấy? Nhiệm vụ mười phút: năm dòng lệnh, để hai agent biết như nhau.</p>
${kiem('vi', [
    ['Hiểu biết về dự án thì thuộc về dự án, không thuộc về công cụ', `Tệp nào được đọc, theo thứ tự nào: ${cx('agent-configuration/agents-md', 'AGENTS.md')}`],
    ['Skill chỉ là một thư mục có tệp chữ. Nhiều công cụ đọc được', `Thư mục phải nằm ở đâu: ${cx('build-skills', 'Build skills')}`],
    ['Luật thì so chữ. Tường thì không', `Cú pháp luật, còn ghi là thử nghiệm: ${cx('agent-configuration/rules', 'Rules')}`],
  ], `${CX}, Claude Code 2.1.358`, CXX)}

<h3>Mục tiêu</h3>
${ds(['Giữ một tệp dặn và một skill dùng chung cho hai agent.', 'Viết luật cho Codex và thử luật mà không chạy lệnh nào.', 'Dùng codex review làm người đọc thứ hai cho bản sửa của Claude, và ngược lại.', 'Soát lại thứ vừa nhập về trước khi tin.'])}

<h3>Bước 1. Codex biết gì về dự án của mình?</h3>
<p>Một câu hỏi, ba kiểu sắp đặt: "Mỗi thay đổi phải thêm một dòng vào tệp nào, và tên test viết ra sao?" Câu trả lời nằm trong CLAUDE.md của mình.</p>
${bang(['Sắp đặt', 'Codex trả lời'], [
    ['chỉ có CLAUDE.md', '"Mình không biết."'],
    ['CLAUDE.md, thêm một dòng cấu hình chỉ tên nó', 'đúng'],
    ['AGENTS.md', 'đúng, và Claude Code cũng đúng'],
  ])}
<p>Codex đọc <code>AGENTS.md</code>, một cái tên nhiều công cụ dùng chung. Claude Code đọc <code>CLAUDE.md</code>, nhưng chỉ cần trong đó có dòng <code>@AGENTS.md</code> là nó kéo tệp kia vào. Vậy thì viết một lần, trong AGENTS.md:</p>
${ma('bash', CHUYEN)}
<p>Ba dòng cuối làm y như vậy cho skill. Codex tìm trong <code>.agents/skills</code>, Claude Code tìm trong <code>.claude/skills</code>, một đường liên kết biến hai chỗ thành một. Mình hỏi cả hai cùng một câu, bên nào cũng gọi đúng tên skill <code>chot</code>. Trên Windows, liên kết cần thêm quyền, bạn có thể chép thư mục và để một script nhỏ so hai bản.</p>

<h3>Bước 2. Cùng một skill, hai người đọc</h3>
<p>Trong Codex, gọi skill bằng dấu đô la: <code>$chot</code>. Skill của mình có hai dòng đặc biệt mà Claude Code tự chạy trước khi đọc phần còn lại. Codex không biết mẹo này. Nó thấy hai lệnh như chữ thường, hiểu chúng dùng để làm gì, rồi tự chạy. Kết quả vẫn là một lượt kiểm như thế, 48 giây. <strong>Câu chữ bình thường thì mang đi đâu cũng dùng được. Cú pháp riêng thì chưa chắc.</strong></p>

<h3>Bước 3. Luật, và bài test cho luật</h3>
<p>Codex có tệp luật riêng. Điểm hay: ví dụ được viết ngay trong luật, và Codex tự kiểm các ví dụ đó lúc nạp tệp.</p>
${ma('python', LUAT)}
<p>Bạn hỏi được luật sẽ quyết thế nào mà không có lệnh nào chạy cả:</p>
${ma('bash', `
codex execpolicy check --pretty --rules .codex/rules/datlich.rules -- git push origin main`)}
${bang(['Lệnh', 'Quyết định'], [
    ['<code>git commit -m a</code>', 'cho'],
    ['<code>git push origin main</code>', '<strong>cấm</strong>'],
    ['<code>git -C . push</code>', 'không khớp luật nào'],
    ['<code>/usr/bin/git push</code>', 'không khớp luật nào'],
    ['<code>env git push</code>', 'không khớp luật nào'],
  ])}
<p>Vẫn cái lỗ của bài 10.2, chỉ là ở công cụ khác. Luật so phần đầu của câu lệnh. Ở ba dòng cuối, thứ còn đứng vững là bức tường: mạng tắt nên push chẳng đi đâu được. Còn ổ khoá thật sự thì nằm trên máy chủ: nhánh được bảo vệ.</p>

<h3>Bước 4. Người đọc không phải người viết</h3>
<p>Đây mới là lý do tốt nhất để có công cụ thứ hai. Mình cài một lỗi nhỏ vào <code>src/server.mjs</code>:</p>
${ma('diff', `
-      if (viTri === -1) return traJson(res, 404, …);
+      if (viTri < 1) return traJson(res, 404, …);`)}
${ma('bash', `
codex review --uncommitted      # phần mình chưa commit
codex review --base main        # cả nhánh
codex review --commit <mã>      # một commit`)}
${ra(`
[P1] Allow cancellation of the first booking in the list
     src/server.mjs:95
     findIndex() returns 0 when the first booking matches, but
     viTri < 1 treats that valid index as missing.`)}
<p>25 giây, đúng dòng, đúng lý do: lịch đầu tiên trong danh sách nằm ở vị trí số 0, nên không ai huỷ được nó. Nhưng đây chỉ là một lỗi cài thử. Tới bài 11.6, cũng lệnh này xem một bản sửa rồi bảo "không có vấn đề", mà vấn đề thì <em>có</em>, trên màn hình hẹp. Soát không thấy lỗi chỉ có nghĩa là lần soát đó không thấy.</p>

<h3>Bước 5. Chạy không có màn hình</h3>
<p>Claude Code có <code>claude -p</code>, Codex có <code>codex exec</code>. Mặc định nó chỉ được đọc. Bài học ở 10.10 giữ nguyên từng chữ: đòi câu trả lời theo khuôn, coi "không trả lời" là hỏng, và đặt giới hạn.</p>
${ma('bash', `
codex exec "Kể các đường dẫn trong src/server.mjs"                   # chỉ đọc
codex exec -s workspace-write "Làm viec/21.md, chạy npm test"        # được sửa
codex exec --output-schema khuon.json -o ket-qua.json "Soát …"       # theo khuôn`)}

<h3>Bước 6. Chuyển nhà: /import</h3>
<p>Codex mang được đồ đạc từ Claude Code hoặc Cursor sang: tệp dặn, cài đặt, skill, hook, agent, máy chủ MCP. Tài liệu dặn là xong thì phải soát lại quyền, hook và MCP. Mình chưa chạy lệnh nhập này. Lời khuyên: làm tay một lần như bước 1, bạn sẽ thấy có vài câu dặn không còn đúng nữa. Codex cũng bắt bạn xem từng hook trước khi cho chạy, và hook đổi thì nó hỏi lại.</p>

<h3>Bấm thử: để nó ở đâu?</h3>
${labEmbed('dev-lab', 'decide', 'shared', 'vi', 'bốn điều muốn cả hai agent cùng biết: tệp nào, ổ khoá nào?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Claude nhớ ghi nhật ký, còn Codex lần nào cũng quên. Đừng chép lại câu dặn lần nữa bằng chữ hoa. Hỏi Codex trước: "Bạn đã nạp những tệp dặn nào?" Phần lớn trường hợp là tệp chưa hề được đọc: sai tên, sai thư mục, hoặc tổng cộng dài quá giới hạn, hiện là 32 KiB.</p>

<h3>Bài tập</h3>
${so([
    'Làm năm dòng lệnh trên một nhánh. Hỏi hai agent cùng một câu về quy ước của bạn.',
    'Viết ba câu lệnh mà luật cấm của bạn bỏ sót, kiểm bằng <code>execpolicy</code>.',
    'Cài một lỗi nhỏ, commit trên nhánh, cho từng agent soát. Bên nào tìm ra? Bên đó còn nói thêm gì?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Sao lại để AGENTS.md làm bản gốc, CLAUDE.md chỉ trỏ sang?', 'Vì nhiều công cụ đọc AGENTS.md hơn, còn CLAUDE.md kéo nó vào chỉ bằng một dòng.'],
    ['git push bị cấm, còn git -C . push thì không khớp luật nào. Cái gì còn che cho bạn?', 'Bức tường mạng, và chắc nhất là nhánh được bảo vệ trên máy chủ.'],
    ['Bản soát ghi không có vấn đề. Giờ bạn biết gì?', 'Biết là người đọc này không thấy gì. Vẫn cần test và mắt của bạn.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-4-claude-md', '📌', 'Khoá này · 10.4: CLAUDE.md', 'Cái gì nên ghi, cái gì ghi vào chỉ tệ thêm')}
${cheo('ai-coding', 'ai-10-6-skill', '🧩', 'Khoá này · 10.6: Skill', 'Nơi /chot ra đời')}

<h3>Tóm tắt</h3>
${ds(['Viết một lần trong AGENTS.md, CLAUDE.md chỉ trỏ sang.', 'Một thư mục skill, một đường liên kết.', 'Thử luật mà không chạy lệnh nào. Biết trước là sẽ có lỗ.', 'Nhờ công cụ kia soát. Nó im lặng thì chưa phải bằng chứng.', 'Nhập đồ về xong thì đọc lại quyền, hook và MCP.'])}
</div>`,
    },
    {
      title: 'Antigravity: a plan you comment on, a browser it drives|||Antigravity: kế hoạch để bạn ghi chú, trình duyệt để nó lái',
      slug: 'ai-11-3-antigravity',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 theo tài liệu Antigravity và agy 1.6.4 --help; bài này CHƯA chạy agent của Antigravity, chỗ nào chạy thật đều ghi rõ. Nhiệm vụ 10 phút: mở trang datlich ở bề rộng điện thoại 360px và nhìn cái mà 28 bài test xanh không thấy.',
      content: `
${G11_3}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Other tools</span>
<h2>Antigravity: a plan you comment on, a browser it drives</h2>
<p class="lead">28 tests are green, and on a phone nobody can read the hours. Your ten-minute mission: open the page of datlich at the width of a phone and look. Then we see how a tool can do the looking.</p>
${kiem('en', [
    ['Some mistakes can only be seen, not tested in code', `What the agent can do in the browser: ${ag('browser', 'Browser use')}`],
    ['Correct a plan before there is code', `Approval of plans: ${ag('implementation-plan', 'Implementation plan')}`],
    ['A strange repository can bring its own hooks. Do not trust it on the first click', `What is blocked until you trust a folder: ${ag('workspace-trust', 'Workspace trust')}`],
  ], 'the Antigravity docs and agy 1.6.4 --help', 'agy --version')}
<div class="callout info"><p><strong>What I ran and what I read.</strong> I did not let the agent of Antigravity work for this lesson. Everything about it comes from the official pages of the day above. The page widths, the pictures and the script are real runs in our project.</p></div>

<h3>Goals</h3>
${ds(['Say what Antigravity offers, and on which screen.', 'Write a request that says how to look, not only what to build.', 'Do the same check yourself, with one short script and no new tool.'])}

<h3>Step 1. See it with your own eyes</h3>
<p>Run <code>npm start</code>, open the page, press F12 and choose the phone view. Set the width to 360. Book one room with a long name, for example <code>Nhom_do_an_ky_5_tranthibichngoc</code>. The two columns with the hours are gone. You have to drag the page sideways to find them. This is task <code>viec/15.md</code>, reported by Minh:</p>
${ra(`
Màn hình nhỏ thì cột giờ bị ép, phải kéo ngang mới thấy.
(On a small screen the hours are squeezed, you must scroll sideways.)`)}

<h3>Step 2. What Antigravity is</h3>
<p>Antigravity is Google's family of agents. Same idea as Claude Code and Codex, with much more to look at. The documentation lists an app for the computer, a phone app, a web version, a command line called <code>agy</code>, extensions for editors, and a library for Python.</p>
${bang(['It gives you', 'What it is good for', 'You know it from'], [
    ['<strong>Implementation plan</strong>: a document beside the chat. You mark a sentence and write a comment, then press <em>Proceed</em>', 'Correcting one line of a plan without retyping everything', 'Plan mode, 10.3'],
    ['<strong>Walkthrough</strong>: a report at the end, with pictures', 'Seeing what was done and how it was checked', 'A pull request description, 5.2'],
    ['<strong>Browser</strong>: the agent opens the page, clicks, takes pictures, reads the console', 'Everything that has to be seen', 'An MCP browser, 10.9'],
    ['<strong>Rules, skills</strong>: <code>AGENTS.md</code> and <code>.agents/skills</code>', 'Our files from 11.2 work without a change, says the documentation', '10.4 and 10.6'],
  ])}
<p>If you used Gemini CLI: free accounts and the personal Google AI plans moved to Antigravity CLI on 18 June 2026. The old tool lives on for companies. More in 11.4.</p>

<h3>Step 3. What holds it back</h3>
${ds([
    'The normal setting is called <strong>Request Review</strong>. Commands run inside a wall without network, and it asks before going outside.',
    '<strong>Auto</strong> lets it judge by itself what is safe. <strong>Turbo</strong> switches the wall off and asks nothing. Leave Turbo for a machine you can throw away.',
    'In the command line <code>agy</code>, the documentation says, private accounts start in <code>auto</code>, not in the careful mode. Press Shift+Tab and look which word stands at the bottom right.',
    'Rules are decided in the order deny, ask, allow, as you know them.',
    'The wall hides <code>.env</code> and <code>~/.ssh</code> by default. Codex did not (11.1). The same word, "sandbox", and a different promise. <strong>Check, do not compare names.</strong>',
  ])}

<h3>Step 4. Ask for a look, not only for a change</h3>
<p>This sentence works in every tool that has a browser:</p>
${ma('text', `
/browser Open http://localhost:3000 at a width of 360, then 320.
Book a room for "Nhom_do_an_ky_5_tranthibichngoc" first.
1. Do I have to scroll sideways? Give me the number: page width against screen width.
2. Can I read every hour on one line? Is a room name broken in the middle?
Show me both pictures. Do not change any code yet.`)}
<p>Notice the four parts: where, with which data, which question can be answered with yes or a number, and what not to do. "Check that it looks good on mobile" gives you the answer "It looks good on mobile".</p>

<h3>Step 5. The same check without a new tool</h3>
<p>I measured our page with a short Playwright script (<code>npm i -D playwright</code>, then <code>npx playwright install chromium</code>):</p>
${ma('javascript', RONG)}
${ra(`
360 phải kéo ngang, trang cần 529
320 phải kéo ngang, trang cần 529`)}
<p>After the repair both lines say <code>vừa</code>, it fits. A script like this can live in the project and run on every change. A browser agent is better for a first look at something you cannot describe yet: "click through the booking and tell me what annoys you".</p>

<h3>Try it: green, but is it right?</h3>
${labEmbed('dev-lab', 'decide', 'look', 'en', 'four reports from an agent with a browser: what do you ask for next?')}

<h3>When you do not need Antigravity</h3>
${ds([
    'Your project has no screen: a library, a script, an API.',
    'You already use Claude Code with a browser through MCP or the Chrome extension. One browser agent is enough.',
    'You want it only because there is something new. Then give it one hour and one task from your real list, as in 11.4.',
  ])}

<h3>The agent does it wrong. What do you do?</h3>
<p>The walkthrough says "verified on mobile" and shows one picture, at 390 wide, with one booking by "Lan". Do not argue about the word "verified". Ask for the case that hurts: 320 wide, the long name, two pictures. A picture proves only what is in it.</p>

<h3>Exercises</h3>
${so([
    'Do step 1 with a page of your own. Which width breaks it?',
    'Rewrite "check that the login page works" with the four parts of step 4.',
    'Put do-rong.mjs into datlich and let it end with code 1 when the page is too wide.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['Why did 28 green tests not see the problem?', 'They read the HTML. Nobody measured how wide it becomes on a screen.'],
    ['Two tools say "sandbox". Is that the same protection?', 'No. One hid .env, the other let me read it. Try the command that would hurt.'],
    ['What is missing in "check that it looks good"?', 'A width, data, and a question with a clear answer.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-10-3-ke-hoach', '🗺️', 'This course · 10.3: Plan first', 'What to look for in a plan, whoever wrote it')}

<h3>Summary</h3>
${ds(['Look at the screen. Green tests do not have eyes.', 'Antigravity is strong where things are seen: plans, reports, a browser.', 'Read which mode you start in.', 'Where, with which data, which question, what not to do.', 'A small script can do the same look every day.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Các công cụ khác</span>
<h2>Antigravity: kế hoạch để bạn ghi chú, trình duyệt để nó lái</h2>
<p class="lead">28 bài test xanh, mà trên điện thoại chẳng ai đọc được giờ. Nhiệm vụ mười phút: mở trang datlich ở bề rộng của điện thoại rồi nhìn. Sau đó mình xem công cụ nhìn hộ ra sao.</p>
${kiem('vi', [
    ['Có những lỗi phải nhìn mới thấy, test bằng mã không ra', `Agent làm được gì trong trình duyệt: ${ag('browser', 'Browser use')}`],
    ['Sửa kế hoạch lúc còn chưa có mã', `Cách duyệt kế hoạch: ${ag('implementation-plan', 'Implementation plan')}`],
    ['Repo lạ có thể mang theo hook của nó. Đừng bấm tin ngay lần đầu', `Cái gì bị chặn khi chưa tin thư mục: ${ag('workspace-trust', 'Workspace trust')}`],
  ], 'tài liệu Antigravity và agy 1.6.4 --help', 'agy --version')}
<div class="callout info"><p><strong>Cái gì chạy thật, cái gì đọc tài liệu.</strong> Ở bài này mình không cho agent của Antigravity làm việc. Mọi điều về nó lấy từ trang chính thức, đọc đúng ngày ghi trên. Còn bề rộng trang, hình chụp và script là chạy thật trong dự án của mình.</p></div>

<h3>Mục tiêu</h3>
${ds(['Nói được Antigravity có gì, nằm ở màn hình nào.', 'Viết lời nhờ nói rõ cách nhìn, không chỉ nói làm gì.', 'Tự làm đúng lượt kiểm đó bằng một script ngắn, không cần công cụ mới.'])}

<h3>Bước 1. Nhìn bằng mắt mình đã</h3>
<p>Chạy <code>npm start</code>, mở trang, bấm F12 rồi chọn chế độ điện thoại. Đặt bề rộng 360. Đặt một phòng với cái tên dài, ví dụ <code>Nhom_do_an_ky_5_tranthibichngoc</code>. Hai cột giờ biến mất. Phải kéo ngang mới thấy. Đây là việc <code>viec/15.md</code>, bạn Minh báo:</p>
${ra(`
Màn hình nhỏ thì cột giờ bị ép, phải kéo ngang mới thấy.`)}

<h3>Bước 2. Antigravity là gì?</h3>
<p>Antigravity là bộ agent của Google. Ý tưởng giống Claude Code và Codex, nhưng có nhiều thứ để nhìn hơn. Tài liệu liệt kê: ứng dụng trên máy tính, ứng dụng điện thoại, bản web, dòng lệnh tên là <code>agy</code>, phần mở rộng cho trình soạn mã, và một thư viện Python.</p>
${bang(['Nó cho bạn', 'Hợp để làm gì', 'Bạn đã gặp ở'], [
    ['<strong>Implementation plan</strong>: một tài liệu nằm cạnh khung chat. Bạn bôi một câu, ghi chú vào đó, rồi bấm <em>Proceed</em>', 'Sửa một dòng kế hoạch mà không phải gõ lại hết', 'Chế độ kế hoạch, 10.3'],
    ['<strong>Walkthrough</strong>: bản kể lại lúc xong, có hình', 'Xem đã làm gì và kiểm thế nào', 'Mô tả pull request, 5.2'],
    ['<strong>Trình duyệt</strong>: agent mở trang, bấm, chụp hình, đọc console', 'Mọi thứ phải nhìn mới biết', 'Trình duyệt qua MCP, 10.9'],
    ['<strong>Luật, skill</strong>: <code>AGENTS.md</code> và <code>.agents/skills</code>', 'Theo tài liệu thì hai thứ ở bài 11.2 dùng được luôn', '10.4 và 10.6'],
  ])}
<p>Bạn từng dùng Gemini CLI? Từ ngày 18/6/2026, tài khoản miễn phí và các gói Google AI cá nhân đã chuyển sang Antigravity CLI. Công cụ cũ còn sống cho khách doanh nghiệp. Bài 11.4 nói thêm.</p>

<h3>Bước 3. Cái gì giữ nó lại?</h3>
${ds([
    'Chế độ bình thường tên là <strong>Request Review</strong>. Lệnh chạy trong tường, không có mạng, muốn ra ngoài thì hỏi.',
    '<strong>Auto</strong> để nó tự xét cái gì an toàn. <strong>Turbo</strong> tắt tường và không hỏi gì. Turbo chỉ hợp với cái máy bỏ đi được.',
    'Riêng dòng lệnh <code>agy</code>, tài liệu ghi là tài khoản cá nhân bắt đầu ngay ở <code>auto</code>, không phải chế độ cẩn thận. Bấm Shift+Tab và nhìn chữ ở góc dưới bên phải.',
    'Luật xét theo thứ tự cấm, hỏi, cho, đúng như bạn đã biết.',
    'Tường của nó mặc định giấu <code>.env</code> và <code>~/.ssh</code>. Tường của Codex thì không (11.1). Cùng một chữ "sandbox" mà lời hứa khác nhau. <strong>Hãy thử, đừng so tên.</strong>',
  ])}

<h3>Bước 4. Nhờ nó nhìn, đừng chỉ nhờ nó sửa</h3>
<p>Lời nhờ này dùng được ở mọi công cụ có trình duyệt:</p>
${ma('text', `
/browser Mở http://localhost:3000 ở bề rộng 360, rồi 320.
Trước đó đặt một phòng cho "Nhom_do_an_ky_5_tranthibichngoc".
1. Có phải kéo ngang không? Cho mình con số: trang rộng bao nhiêu, màn hình bao nhiêu.
2. Giờ nào cũng nằm trên một dòng chứ? Có tên phòng nào bị bẻ đôi không?
Cho mình xem cả hai hình. Chưa sửa mã.`)}
<p>Để ý bốn phần: ở đâu, với dữ liệu nào, câu hỏi nào trả lời được bằng có hoặc một con số, và điều không được làm. Còn nhờ "kiểm xem trên điện thoại có đẹp không" thì sẽ nhận câu "Trên điện thoại rất đẹp".</p>

<h3>Bước 5. Vẫn lượt kiểm đó, không cần công cụ mới</h3>
<p>Mình làm đúng việc này bằng một script Playwright ngắn (<code>npm i -D playwright</code>, rồi <code>npx playwright install chromium</code>):</p>
${ma('javascript', RONG)}
${ra(`
360 phải kéo ngang, trang cần 529
320 phải kéo ngang, trang cần 529`)}
<p>Sửa xong thì cả hai dòng ghi <code>vừa</code>. Script như vậy để trong dự án, thay đổi nào cũng chạy lại được. Agent lái trình duyệt thì hợp hơn cho lần nhìn đầu tiên, khi bạn còn chưa biết tả: "bấm thử hết luồng đặt phòng rồi kể mình nghe chỗ nào khó chịu".</p>

<h3>Bấm thử: xanh rồi, nhưng đúng chưa?</h3>
${labEmbed('dev-lab', 'decide', 'look', 'vi', 'bốn báo cáo của một agent có trình duyệt: bạn hỏi tiếp gì?')}

<h3>Lúc nào thì KHÔNG cần Antigravity?</h3>
${ds([
    'Dự án không có màn hình: thư viện, script, API.',
    'Bạn đã dùng Claude Code có trình duyệt qua MCP hoặc phần mở rộng Chrome. Một agent lái trình duyệt là đủ.',
    'Bạn chỉ muốn thử vì nó mới. Vậy cho nó một giờ và một việc trong danh sách thật, theo cách ở bài 11.4.',
  ])}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Bản kể lại ghi "đã kiểm trên điện thoại" kèm một tấm hình, rộng 390, có đúng một lịch của "Lan". Đừng cãi nhau về chữ "đã kiểm". Đòi đúng trường hợp đau nhất: rộng 320, cái tên dài, hai tấm hình. Hình chỉ chứng minh được thứ nằm trong hình.</p>

<h3>Bài tập</h3>
${so([
    'Làm bước 1 với một trang của bạn. Tới bề rộng nào thì nó vỡ?',
    'Viết lại câu "kiểm xem trang đăng nhập chạy không" cho đủ bốn phần của bước 4.',
    'Đưa do-rong.mjs vào datlich, cho nó thoát với mã 1 khi trang rộng quá.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Vì sao 28 bài test xanh không thấy lỗi này?', 'Chúng đọc HTML. Không ai đo lúc lên màn hình thì nó rộng bao nhiêu.'],
    ['Hai công cụ cùng ghi "sandbox". Che chắn như nhau à?', 'Không. Bên này giấu .env, bên kia đọc được. Hãy thử đúng cái lệnh mà mình sợ.'],
    ['Câu "kiểm xem có đẹp không" thiếu gì?', 'Thiếu bề rộng, thiếu dữ liệu, thiếu câu hỏi có đáp án rõ.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-10-3-ke-hoach', '🗺️', 'Khoá này · 10.3: Lên kế hoạch trước', 'Đọc gì trong một kế hoạch, dù ai viết ra nó')}

<h3>Tóm tắt</h3>
${ds(['Nhìn màn hình. Test xanh không có mắt.', 'Antigravity mạnh ở những thứ nhìn được: kế hoạch, bản kể lại, trình duyệt.', 'Xem mình đang bắt đầu ở chế độ nào.', 'Ở đâu, dữ liệu nào, câu hỏi nào, không được làm gì.', 'Một script nhỏ có thể nhìn giúp bạn mỗi ngày.'])}
</div>`,
    },
  ],
};
