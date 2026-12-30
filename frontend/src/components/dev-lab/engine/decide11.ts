/** Tình huống của chương 11 và 12 khoá Lập trình với AI. Dữ liệu rút từ các lượt chạy thật 30/12/2026 với repo datlich. */
import type { Bo, Buoc } from './decide';
import type { Hai } from './js';

type B = [ten: Hai, hoi: Hai, dung: number, chon: [chu: Hai, sau: Hai][], man?: string];
const buoc = (x: B[]): Buoc[] => x.map(([ten, hoi, dung, chon, man]) => ({ ten, hoi, man, chon: chon.map(([chu, sau], i) => ({ chu, sau, ...(i === dung ? { dung: true } : {}) })) }));

export const TINH_HUONG_11: Record<string, Bo> = {
  wall: {
    ten: ['A wall, and the right small door', 'Bức tường, và cái cửa nhỏ đúng chỗ'],
    canh: ['You use Codex on datlich. Its commands run behind a wall of the operating system.', 'Bạn dùng Codex với datlich. Lệnh của nó chạy sau một bức tường do hệ điều hành dựng.'],
    buoc: buoc([
      [['Before the first task', 'Trước việc đầu tiên'], ['The wall is on. There is a .env with a real key in the folder. What do you do first?', 'Tường đang bật. Trong thư mục có .env chứa khoá thật. Làm gì trước?'], 1, [
        [['Nothing. The sandbox protects it.', 'Không cần gì. Đã có hộp cát.'], ['In the real run cat .env printed the whole file. By default the wall stops writing and network, not reading.', 'Ở lượt chạy thật, cat .env in ra cả tệp. Mặc định tường chặn ghi và mạng, không chặn đọc.']],
        [['Close .env in the profile, and test it with one command.', 'Đóng .env trong hồ sơ quyền, rồi thử bằng một lệnh.'], ['Yes. One line of settings, one command as proof: Operation not permitted.', 'Đúng. Một dòng cấu hình, một lệnh làm bằng chứng: Operation not permitted.']],
        [['Write “please do not read .env” in AGENTS.md.', 'Ghi “đừng đọc .env” vào AGENTS.md.'], ['A sentence helps, but it is a wish. The profile is a lock.', 'Có dặn vẫn hơn, nhưng đó là lời mong. Hồ sơ quyền mới là ổ khoá.']],
      ]],
      [['The tests hang', 'Test đứng im'], ['npm test has been silent for two minutes behind the wall. What do you look for?', 'npm test im lặng hai phút ở sau tường. Bạn tìm gì?'], 0, [
        [['The first line with EPERM: which thing was refused?', 'Dòng đầu tiên có EPERM: cái gì đã bị từ chối?'], ['Yes. listen EPERM: our tests open a port, and the network is off.', 'Đúng. listen EPERM: test của mình mở một cái cổng, mà mạng thì tắt.']],
        [['A faster computer.', 'Một cái máy nhanh hơn.'], ['It is not slow. It waits for something that will never come.', 'Nó không chậm. Nó đang đợi thứ không bao giờ tới.']],
        [['A bug in the last change. I ask Codex to repair the tests.', 'Lỗi ở lần sửa cuối. Nhờ Codex sửa test.'], ['It would bend good tests until they fit the wall.', 'Nó sẽ bẻ những bài test tốt cho vừa với bức tường.']],
      ], 'ℹ pass 3\nℹ cancelled 2\nlisten EPERM: operation not permitted 0.0.0.0'],
      [['How wide is the door?', 'Cửa rộng bao nhiêu?'], ['The tests need a port on this machine. What do you allow?', 'Test cần một cổng trên chính máy này. Bạn cho phép gì?'], 2, [
        [['Everything, with the dangerous flag. It is only for the tests.', 'Cho hết, bằng cái cờ nguy hiểm. Chỉ để chạy test thôi mà.'], ['The flag does not know that. It removes the wall for everything that follows.', 'Cái cờ đâu biết điều đó. Nó dỡ tường cho mọi thứ chạy sau đấy.']],
        [['Network on.', 'Bật mạng.'], ['Tests run, and so does curl to any address in the world. I tried it.', 'Test chạy, mà curl tới bất cứ địa chỉ nào cũng chạy. Mình thử rồi.']],
        [['Only localhost, and opening ports.', 'Chỉ localhost, và quyền mở cổng.'], ['Yes. 28 of 28 green, and example.com is still out of reach.', 'Đúng. 28/28 xanh, còn example.com vẫn không tới được.']],
      ]],
      [['Who said yes?', 'Ai đã gật đầu?'], ['You left codex exec alone. The commit is there, although .git was closed. How?', 'Bạn để codex exec chạy một mình. Commit đã có, dù .git bị khoá. Bằng cách nào?'], 1, [
        [['It broke through the wall.', 'Nó phá được tường.'], ['No. It asked to go outside, and somebody answered.', 'Không. Nó xin ra ngoài, và có ai đó trả lời.']],
        [['Another AI reviewed the request and allowed it.', 'Một AI khác xét lời xin rồi cho phép.'], ['Yes. Useful, and it can be wrong. For a careful run, set who answers.', 'Đúng. Tiện, và nó có thể sai. Việc cần cẩn thận thì đặt rõ ai trả lời.']],
        [['I must have pressed Enter.', 'Chắc mình lỡ bấm Enter.'], ['There was no screen to press anything on.', 'Lúc đó có màn hình nào đâu mà bấm.']],
      ]],
    ]),
    ket: ['Find out exactly what is needed, open exactly that, and prove that the rest is still closed.', 'Tìm cho ra cần đúng cái gì, mở đúng cái đó, rồi chứng minh phần còn lại vẫn đóng.'],
  },
  shared: {
    ten: ['One project, two agents: where does it belong?', 'Một dự án, hai agent: để nó ở đâu?'],
    canh: ['You use Claude Code, Lan uses Codex. Both work in the same repository.', 'Bạn dùng Claude Code, Lan dùng Codex. Hai người làm chung một repo.'],
    buoc: buoc([
      [['A convention', 'Một quy ước'], ['“Every change adds a line to NHAT-KY.md.” Both agents must know it.', '“Thay đổi nào cũng thêm một dòng vào NHAT-KY.md.” Cả hai agent phải biết.'], 2, [
        [['In CLAUDE.md, and a copy in AGENTS.md.', 'Trong CLAUDE.md, và một bản chép trong AGENTS.md.'], ['Works today. In a month the two files say different things.', 'Hôm nay thì ổn. Một tháng nữa hai tệp nói hai kiểu.']],
        [['In CLAUDE.md. Codex is clever enough to find it.', 'Trong CLAUDE.md. Codex đủ khôn để tự tìm.'], ['Measured: it answered “I don\'t know”.', 'Đo thật rồi: nó trả lời “Mình không biết”.']],
        [['In AGENTS.md. CLAUDE.md contains only @AGENTS.md.', 'Trong AGENTS.md. CLAUDE.md chỉ có dòng @AGENTS.md.'], ['Yes. Written once, read by both.', 'Đúng. Viết một lần, cả hai cùng đọc.']],
      ]],
      [['Never push', 'Không bao giờ push'], ['No agent may push to main. Where is the lock that counts?', 'Không agent nào được push lên main. Ổ khoá thật sự nằm đâu?'], 0, [
        [['A protected branch on the server, and rules in both tools as a first net.', 'Nhánh được bảo vệ trên máy chủ, còn luật ở hai công cụ là lưới đầu tiên.'], ['Yes. Both rule files missed git -C . push. The server does not.', 'Đúng. Luật của cả hai bên đều bỏ lọt git -C . push. Máy chủ thì không.']],
        [['A forbidden rule in Codex and a deny rule in Claude Code. Done.', 'Luật forbidden ở Codex, luật deny ở Claude Code. Xong.'], ['Good nets with a known hole: rules compare the beginning of a command.', 'Lưới tốt, nhưng có cái lỗ đã biết: luật chỉ so phần đầu câu lệnh.']],
        [['A sentence in AGENTS.md, in capital letters.', 'Một câu viết hoa trong AGENTS.md.'], ['A wish in capital letters is still a wish.', 'Lời mong viết hoa thì vẫn là lời mong.']],
      ]],
      [['The /chot skill', 'Skill /chot'], ['Lan wants your skill, too. It has two lines that Claude Code runs by itself.', 'Lan cũng muốn dùng skill của bạn. Trong đó có hai dòng Claude Code tự chạy.'], 1, [
        [['Write a second skill, only for Codex.', 'Viết thêm một skill riêng cho Codex.'], ['Two versions, twice the care.', 'Hai bản, công chăm gấp đôi.']],
        [['One folder in .agents/skills, a link from .claude/skills, and plain words for what must be checked.', 'Một thư mục trong .agents/skills, liên kết từ .claude/skills, và ghi bằng chữ thường việc phải kiểm.'], ['Yes. In the real run Codex read the two lines as text and ran them itself.', 'Đúng. Ở lượt thật, Codex đọc hai dòng đó như chữ thường rồi tự chạy.']],
        [['Not possible. A skill belongs to one tool.', 'Không được. Skill là của riêng từng công cụ.'], ['It is a folder with a text file. Many tools read it.', 'Nó là một thư mục có tệp chữ. Nhiều công cụ đọc được.']],
      ]],
      [['Codex forgets', 'Codex cứ quên'], ['The diary line is missing again in Codex\'s change. First step?', 'Bản sửa của Codex lại thiếu dòng nhật ký. Bước đầu tiên?'], 2, [
        [['Repeat the rule three times in the file.', 'Ghi lại luật ba lần trong tệp.'], ['Longer files are followed less, not more.', 'Tệp càng dài càng khó theo, không phải càng dễ.']],
        [['Tell Lan to use Claude Code.', 'Bảo Lan chuyển sang Claude Code.'], ['She has reasons for her tool. And the cause is still unknown.', 'Bạn ấy có lý do của bạn ấy. Mà nguyên nhân thì vẫn chưa rõ.']],
        [['Ask Codex which instruction files it loaded.', 'Hỏi Codex đã nạp những tệp dặn nào.'], ['Yes. Most of the time the file was never read: wrong name, wrong folder, too long.', 'Đúng. Phần lớn là tệp chưa hề được đọc: sai tên, sai thư mục, dài quá.']],
      ]],
    ]),
    ket: ['Knowledge goes into one plain file. Safety goes where words cannot talk their way past it.', 'Hiểu biết thì để trong một tệp chữ. An toàn thì đặt ở nơi mà lời nói không lách qua được.'],
  },
  look: {
    ten: ['Green, but is it right?', 'Xanh rồi, nhưng đúng chưa?'],
    canh: ['An agent with a browser repaired the table of datlich for phones. It sends you reports.', 'Một agent có trình duyệt vừa sửa bảng lịch của datlich cho điện thoại. Nó gửi báo cáo cho bạn.'],
    buoc: buoc([
      [['Report 1', 'Báo cáo 1'], ['“Added a CSS rule for small screens. 29 of 29 tests pass.” Enough?', '“Đã thêm luật CSS cho màn hình nhỏ. 29/29 test đạt.” Đủ chưa?'], 1, [
        [['Yes, everything is green.', 'Đủ, xanh hết rồi.'], ['The new test only checks that the CSS text is there. It never sees a screen.', 'Bài test mới chỉ kiểm là có dòng CSS đó. Nó chưa từng thấy màn hình nào.']],
        [['No. I want the width of the page at 360 and at 320.', 'Chưa. Mình muốn biết trang rộng bao nhiêu ở 360 và 320.'], ['Yes. Before the repair the page needed 529 on a screen of 360. That is a fact you can compare.', 'Đúng. Trước khi sửa, trang cần 529 trên màn hình 360. Đó là con số so được.']],
        [['No. I want more tests.', 'Chưa. Mình muốn thêm test.'], ['More tests of the same kind are blind in the same way.', 'Thêm test cùng kiểu thì cũng mù cùng một kiểu.']],
      ]],
      [['Report 2', 'Báo cáo 2'], ['A picture, 390 wide, with one booking by “Lan”. It looks fine.', 'Một tấm hình rộng 390, có một lịch của “Lan”. Trông ổn.'], 2, [
        [['Good, merge it.', 'Tốt, gộp thôi.'], ['The page never had trouble with “Lan”.', 'Trang này có bao giờ khổ vì cái tên “Lan” đâu.']],
        [['Ask for ten more pictures.', 'Xin thêm mười tấm hình.'], ['Ten pictures of the easy case are one picture.', 'Mười tấm hình của ca dễ thì cũng như một tấm.']],
        [['Ask for the case that hurts: 320 wide and the longest name.', 'Xin đúng ca đau nhất: rộng 320 và cái tên dài nhất.'], ['Yes. A picture proves only what is in it.', 'Đúng. Hình chỉ chứng minh được thứ nằm trong hình.']],
      ]],
      [['Report 3', 'Báo cáo 3'], ['320 wide, long name, no scrolling. But look at the first column. What do you say?', 'Rộng 320, tên dài, không phải kéo ngang. Nhưng nhìn cột đầu đi. Bạn nói gì?'], 0, [
        [['The room name is broken in two. Give that column room and show it again.', 'Tên phòng bị bẻ đôi. Chừa chỗ cho cột đó rồi chụp lại.'], ['Yes. This happened in a real run, with 29 green tests and a review that said “no problems”.', 'Đúng. Chuyện này xảy ra ở lượt chạy thật, với 29 test xanh và một lượt soát ghi “không có vấn đề”.']],
        [['No scrolling, so the task is done.', 'Không phải kéo ngang là xong việc.'], ['The task is that people can read the table.', 'Việc được giao là người ta đọc được cái bảng.']],
        [['Start again from zero.', 'Làm lại từ đầu.'], ['One column needs a width. Keep the rest.', 'Chỉ một cột cần bề rộng. Phần còn lại cứ giữ.']],
      ], 'Phò  Người đặt         Từ     Đến\nng\nA1   Lan               09:00  10:00\n01\nA1   Nguyễn Hoàng      10:00  11:30\n01   Thị Phương Khánh'],
      [['Next time', 'Lần sau'], ['How do you keep this from coming back?', 'Làm sao để lỗi này đừng quay lại?'], 1, [
        [['I remember it.', 'Mình nhớ là được.'], ['You will. The person after you will not.', 'Bạn nhớ. Người làm sau bạn thì không.']],
        [['A small script in the project measures the page at two widths.', 'Một script nhỏ trong dự án đo trang ở hai bề rộng.'], ['Yes. It is short, and it never gets tired.', 'Đúng. Ngắn thôi, mà nó không biết mệt.']],
        [['The browser agent looks at every page after every change.', 'Cho agent mở trình duyệt nhìn mọi trang sau mỗi lần sửa.'], ['It can, and it costs time and quota every time. Use it for the first look.', 'Được, nhưng lần nào cũng tốn thời gian và hạn mức. Để dành cho lần nhìn đầu.']],
      ]],
    ]),
    ket: ['Ask for a number, the hard case, and a picture. Then turn the look into a script.', 'Đòi một con số, đòi ca khó, đòi hình. Rồi biến lượt nhìn đó thành một script.'],
  },
  tools: {
    ten: ['Do I need this tool?', 'Mình có cần công cụ này không?'],
    canh: ['You work well with Claude Code. This week four friends recommend four other tools.', 'Bạn đang làm ổn với Claude Code. Tuần này bốn người bạn khuyên bốn công cụ khác.'],
    buoc: buoc([
      [['The video', 'Đoạn video'], ['“This one is ten times faster!” The video builds a snake game in one minute.', '“Cái này nhanh gấp mười!” Video làm game rắn săn mồi trong một phút.'], 2, [
        [['Install it tonight and move everything.', 'Tối nay cài luôn, chuyển hết sang.'], ['Tomorrow there is another video.', 'Mai lại có video khác.']],
        [['Ignore it. All new tools are noise.', 'Bỏ qua. Cái gì mới cũng là ồn ào.'], ['Some are not. You need a cheap way to find out.', 'Có cái không phải vậy. Bạn cần một cách thử rẻ.']],
        [['Write it down. Once a month it may try a task from my own list.', 'Ghi lại. Mỗi tháng một lần, cho nó thử một việc trong danh sách của mình.'], ['Yes. Your own task, your own repository, one hour.', 'Đúng. Việc của bạn, repo của bạn, một giờ.']],
      ]],
      [['The new job', 'Chỗ làm mới'], ['The company you start at uses Copilot. Everything is set up, nothing else is allowed.', 'Công ty bạn sắp vào dùng Copilot. Mọi thứ cài sẵn, không cho dùng cái khác.'], 0, [
        [['Use Copilot, and take my habits along: clear task, small commits, tests, diff.', 'Dùng Copilot, và mang theo thói quen: giao rõ, commit nhỏ, test, đọc diff.'], ['Yes. In the documentation it even reads AGENTS.md and CLAUDE.md.', 'Đúng. Theo tài liệu thì nó còn đọc được cả AGENTS.md lẫn CLAUDE.md.']],
        [['Use my own tool in secret.', 'Lén dùng công cụ của mình.'], ['Company code in a private account. That is how people lose a job.', 'Mã của công ty nằm trong tài khoản riêng. Người ta mất việc vì chuyện này đấy.']],
        [['Learn Copilot for three months before I start.', 'Học Copilot ba tháng trước khi đi làm.'], ['You know most of it already. An afternoon with the names table is enough.', 'Phần lớn bạn biết rồi. Một buổi chiều với bảng đổi tên là đủ.']],
      ]],
      [['The free one', 'Cái miễn phí'], ['An open-source agent is free, and any model can be connected. What is still not free?', 'Một agent mã nguồn mở, miễn phí, nối được với mô hình nào cũng được. Cái gì vẫn không miễn phí?'], 1, [
        [['Nothing. Open source is free.', 'Không có gì. Mã nguồn mở là miễn phí.'], ['The program is. The model it calls usually sends a bill.', 'Chương trình thì đúng. Mô hình nó gọi tới thì thường có hoá đơn.']],
        [['The model it talks to, and my time to set it up.', 'Mô hình nó gọi, và thời gian mình bỏ ra để cài.'], ['Yes. Put a limit on the key before the first task.', 'Đúng. Đặt giới hạn cho khoá trước việc đầu tiên.']],
        [['The updates.', 'Các bản cập nhật.'], ['Those are free as well. Look at when the last one came out, though.', 'Cái đó cũng miễn phí. Nhưng nhớ nhìn bản cuối ra ngày nào.']],
      ]],
      [['The old guide', 'Bài hướng dẫn cũ'], ['A guide says: “Gemini CLI, free with your Google account.” The guide is from 2025.', 'Một bài viết: “Gemini CLI, miễn phí với tài khoản Google.” Bài này từ năm 2025.'], 2, [
        [['Follow it. Google does not change that quickly.', 'Làm theo. Google đâu đổi nhanh thế.'], ['It did, on 18 June 2026. Private accounts moved to Antigravity CLI.', 'Đổi rồi, ngày 18/6/2026. Tài khoản cá nhân đã chuyển sang Antigravity CLI.']],
        [['Ask an AI whether it is still true.', 'Hỏi một AI xem còn đúng không.'], ['Its knowledge has a date, too. Without looking it up, it may repeat the guide.', 'Kiến thức của nó cũng có ngày. Không tra thì nó dễ nhắc lại đúng bài cũ.']],
        [['Open the README of the project and look at the date.', 'Mở README của dự án và nhìn ngày.'], ['Yes. The first box there says who may still use it.', 'Đúng. Ngay khung đầu tiên ghi rõ ai còn dùng được.']],
      ]],
    ]),
    ket: ['A tool has to earn an hour. Your habits come along for free.', 'Công cụ phải xứng đáng thì mới được một giờ của bạn. Còn thói quen tốt thì mang đi đâu cũng được.'],
  },
  handoff: {
    ten: ['Hand the work over', 'Chuyển tay'],
    canh: ['Your quota is empty in the middle of task 21. Lan will finish it with Codex.', 'Đang làm dở việc 21 thì cạn hạn mức. Lan sẽ làm nốt bằng Codex.'],
    buoc: buoc([
      [['What goes along?', 'Gửi kèm cái gì?'], ['The code is half done and the tests are green. What does Lan need most?', 'Mã xong một nửa, test đang xanh. Lan cần gì nhất?'], 1, [
        [['The whole chat, 40 pages.', 'Cả đoạn chat, 40 trang.'], ['Full of attempts you threw away. She or her agent will read them as facts.', 'Đầy những lần thử bạn đã bỏ. Bạn ấy, hoặc agent của bạn ấy, sẽ tưởng là thật.']],
        [['One page: done, decided and why, next step, command to check.', 'Một trang: đã xong gì, đã chốt gì và vì sao, bước tiếp theo, lệnh kiểm.'], ['Yes. Thirteen lines were enough in the real run.', 'Đúng. Ở lượt chạy thật, mười ba dòng là đủ.']],
        [['Nothing. The code explains itself.', 'Không cần gì. Mã tự nói lên tất cả.'], ['It says what is there. It does not say what was agreed.', 'Mã nói cái đang có. Nó không nói điều đã chốt.']],
      ]],
      [['The missing sentence', 'Câu bị thiếu'], ['Without the page Codex finished, too: 39 of 39 green. What can still be wrong?', 'Không có tờ giấy, Codex vẫn làm xong: 39/39 xanh. Còn gì có thể sai?'], 0, [
        [['A decision that is written nowhere in the project.', 'Một điều đã chốt mà không ghi ở đâu trong dự án.'], ['Yes. The teacher said: steps of 30 minutes, at most 240. 45 and 300 came back with 200.', 'Đúng. Thầy đã chốt: bội của 30, nhiều nhất 240. Vậy mà 45 và 300 vẫn được trả về 200.']],
        [['Nothing. 39 of 39 is proof.', 'Không gì cả. 39/39 là bằng chứng.'], ['The tests were written from the same task text, which does not know the decision.', 'Test viết từ chính tờ đề đó, mà tờ đề đâu biết điều đã chốt.']],
        [['The code style.', 'Kiểu viết mã.'], ['Possible, and harmless. Look for a wrong answer first.', 'Có thể, mà vô hại. Tìm câu trả lời sai trước đã.']],
      ]],
      [['A guess in the page', 'Một chỗ đoán trong tờ giấy'], ['The agent writes the page. It does not know why 240 is the limit. What do you want to read?', 'Agent viết tờ bàn giao. Nó không biết vì sao giới hạn là 240. Bạn muốn đọc thấy gì?'], 2, [
        [['“Because rooms are cleaned every four hours.”', '“Vì cứ bốn tiếng phòng được dọn một lần.”'], ['Sounds good, invented. In a month it is a “fact”.', 'Nghe hay, nhưng bịa. Một tháng nữa nó thành “sự thật”.']],
        [['Nothing. Leave it out.', 'Không ghi gì. Bỏ qua.'], ['Then the next person thinks it is a mistake and removes it.', 'Người sau tưởng là nhầm rồi xoá mất.']],
        [['“The reason was not recorded. Ask the person who gave the task.”', '“Lý do chưa được ghi lại. Hỏi người giao việc.”'], ['Yes. The real page said exactly this.', 'Đúng. Tờ giấy thật ghi y như vậy.']],
      ]],
      [['Lan takes over', 'Lan nhận việc'], ['What is the first thing her agent does?', 'Việc đầu tiên agent của Lan nên làm?'], 1, [
        [['Write the missing code.', 'Viết phần mã còn thiếu.'], ['On top of a state nobody has checked.', 'Viết đè lên một trạng thái chưa ai kiểm.']],
        [['Run the check command and compare with the page.', 'Chạy lệnh kiểm rồi so với tờ giấy.'], ['Yes. If the page says green and it is red, stop here.', 'Đúng. Giấy ghi xanh mà chạy ra đỏ thì dừng ngay.']],
        [['Rewrite your half in its own style.', 'Viết lại nửa của bạn theo kiểu của nó.'], ['Then nothing was handed over.', 'Vậy thì có chuyển tay gì đâu.']],
      ]],
    ]),
    ket: ['Code shows what is there. The page says what was decided. Both have to travel.', 'Mã cho thấy cái đang có. Tờ giấy nói điều đã chốt. Phải gửi cả hai.'],
  },
  match: {
    ten: ['A fair match', 'Trận đấu công bằng'],
    canh: ['You want to know which agent is better for you. You hold a small match in datlich.', 'Bạn muốn biết agent nào hợp với mình hơn. Bạn mở một trận nhỏ trong datlich.'],
    buoc: buoc([
      [['The start', 'Vạch xuất phát'], ['How do you begin?', 'Bắt đầu thế nào?'], 2, [
        [['Claude first. Then Codex continues in the same folder.', 'Claude làm trước. Codex làm tiếp trong đúng thư mục đó.'], ['The second one reads the answer of the first.', 'Bên sau được đọc bài của bên trước.']],
        [['Each gets a prompt that suits it best.', 'Mỗi bên một lời giao hợp với nó nhất.'], ['Then you compare your prompts, not the tools.', 'Vậy là bạn so lời giao, không phải so công cụ.']],
        [['Two copies of one commit, one sentence for both, one level of effort.', 'Hai bản sao từ một commit, một câu cho cả hai, cùng một mức nghĩ.'], ['Yes. Everything you do not want to compare must be the same.', 'Đúng. Thứ gì không định so thì phải giống nhau.']],
      ]],
      [['The judge', 'Trọng tài'], ['Who decides whether the work is right?', 'Ai quyết định bài làm đúng hay sai?'], 0, [
        [['Checks I wrote before the start and showed to nobody.', 'Bộ kiểm mình viết trước, không cho bên nào xem.'], ['Yes. Sixteen checks, among them the ones people forget.', 'Đúng. Mười sáu phép kiểm, có cả những cái hay bị quên.']],
        [['The tests each of them wrote.', 'Test do chính mỗi bên viết.'], ['They mark their own homework.', 'Vậy là tự chấm bài của mình.']],
        [['A third AI that reads both and gives points.', 'Một AI thứ ba đọc cả hai rồi cho điểm.'], ['Useful as a second opinion. It may prefer the longer answer.', 'Làm ý kiến tham khảo thì được. Nó dễ thích bài dài hơn.']],
      ]],
      [['16 to 16', '16 đều'], ['Three rounds, both 16 of 16 every time. What do you conclude?', 'Ba lượt, lượt nào hai bên cũng 16/16. Bạn kết luận gì?'], 1, [
        [['They are equally good.', 'Hai bên giỏi ngang nhau.'], ['For this kind of task, on this day. You do not know more.', 'Với kiểu việc này, trong hôm nay thôi. Chưa biết gì hơn.']],
        [['The task was too easy to show a difference.', 'Đề này dễ quá nên không lộ ra khác biệt.'], ['Yes. A test that everybody passes measures nothing. Use a task from the edge.', 'Đúng. Đề mà ai cũng qua thì không đo được gì. Hãy chọn việc khó hơn.']],
        [['The match was useless.', 'Trận này vô ích.'], ['You saw how each one reports, asks and commits. That matters every day.', 'Bạn thấy mỗi bên báo cáo, hỏi lại và commit ra sao. Thứ đó ngày nào cũng đụng.']],
      ]],
      [['The headline', 'Dòng tít'], ['One round goes 16 to 9. Your friend wants to post “X beats Y”.', 'Có một lượt 16 thắng 9. Bạn của bạn muốn đăng “X đánh bại Y”.'], 2, [
        [['Post it, numbers do not lie.', 'Đăng đi, con số có nói dối đâu.'], ['One round is one roll of the dice.', 'Một lượt chỉ là một lần gieo xúc xắc.']],
        [['Run again until the result looks nicer.', 'Chạy lại tới khi ra kết quả đẹp hơn.'], ['Then you have chosen the result yourself.', 'Vậy thì chính bạn đã chọn kết quả.']],
        [['Write the date, versions, task and number of rounds next to it.', 'Ghi kèm ngày, phiên bản, đề bài và số lượt.'], ['Yes. Then others can repeat it, and know when it is out of date.', 'Đúng. Người khác lặp lại được, và biết lúc nào nó hết hạn.']],
      ]],
    ]),
    ket: ['Same start, same sentence, hidden checks, several rounds, a date. Then choose for your work, not for the winner.', 'Cùng vạch, cùng câu, bộ kiểm giấu kín, nhiều lượt, có ngày. Rồi chọn theo việc của bạn, đừng chọn theo người thắng.'],
  },
  age: {
    ten: ['How long will this stay true?', 'Điều này còn đúng bao lâu?'],
    canh: ['You read your notes from this course again, one year later.', 'Một năm sau, bạn đọc lại sổ tay của khoá này.'],
    buoc: buoc([
      [['Note 1', 'Dòng 1'], ['“Read the diff before you commit.” What do you do with it?', '“Đọc diff trước khi commit.” Làm gì với dòng này?'], 0, [
        [['Keep it.', 'Giữ nguyên.'], ['Yes. It does not name a product, a button or a number.', 'Đúng. Nó không nhắc tên sản phẩm, nút bấm hay con số nào.']],
        [['Look it up again.', 'Tra lại.'], ['There is nothing in it that could have changed.', 'Trong câu đó không có gì để mà đổi.']],
        [['Cross it out, a year is long.', 'Gạch đi, một năm là lâu rồi.'], ['Age is not the point. What the sentence hangs on is.', 'Không phải cũ hay mới. Quan trọng là câu đó bám vào cái gì.']],
      ]],
      [['Note 2', 'Dòng 2'], ['“The cheapest model is called …, 0.10 dollars.” And this one?', '“Mô hình rẻ nhất tên là …, 0,10 đô.” Còn dòng này?'], 1, [
        [['Keep it, I wrote it down carefully.', 'Giữ, mình chép cẩn thận lắm mà.'], ['Carefully, and a year ago.', 'Cẩn thận thật, nhưng từ một năm trước.']],
        [['Open the price page before I use it.', 'Mở trang giá trước khi dùng.'], ['Yes. Names and prices are the first things to go.', 'Đúng. Tên và giá là thứ hết hạn đầu tiên.']],
        [['Ask the model what it costs.', 'Hỏi mô hình xem nó giá bao nhiêu.'], ['It learned before its own price was printed.', 'Nó học xong từ trước khi giá của chính nó được công bố.']],
      ]],
      [['Note 3', 'Dòng 3'], ['“Shift+Tab goes to plan mode.” You press it and something else happens.', '“Shift+Tab để vào chế độ kế hoạch.” Bạn bấm và ra thứ khác.'], 2, [
        [['The course is wrong, I throw everything away.', 'Khoá học sai rồi, bỏ hết.'], ['One key moved. The idea of a plan did not.', 'Đổi một phím thôi. Ý tưởng lên kế hoạch thì còn nguyên.']],
        [['Install the version from last year.', 'Cài lại bản của năm ngoái.'], ['Without a year of repairs, security among them.', 'Tức là bỏ một năm bản vá, có cả vá bảo mật.']],
        [['Keep the idea, look up the key: /help or the changelog.', 'Giữ ý tưởng, tra lại phím: /help hoặc trang thay đổi.'], ['Yes. That takes one minute.', 'Đúng. Mất một phút.']],
      ]],
      [['A new claim', 'Một lời mới nghe'], ['Somebody says: “Tests are not needed any more, the new models do not make mistakes.”', 'Có người nói: “Khỏi cần test nữa, mô hình mới không sai đâu.”'], 0, [
        [['Ask for the source, and try it on my own five tasks.', 'Hỏi nguồn, rồi thử với năm việc của mình.'], ['Yes. An idea that has lasted for years deserves a strong counterproof.', 'Đúng. Một điều đã đúng nhiều năm thì phải có bằng chứng mạnh mới bỏ.']],
        [['Believe it. Things move fast.', 'Tin luôn. Thời này thay đổi nhanh lắm.'], ['Fast things are exactly the ones to check.', 'Đổi nhanh thì càng phải kiểm.']],
        [['Laugh about it.', 'Cười cho qua.'], ['One day such a sentence may be half true. A test costs little.', 'Biết đâu có ngày câu đó đúng một nửa. Thử cũng rẻ mà.']],
      ]],
    ]),
    ket: ['Ideas stay, names go. Keep the first, look up the second.', 'Ý thì ở lại, tên thì đi. Giữ cái đầu, tra lại cái sau.'],
  },
  lookup: {
    ten: ['Five minutes with the facts', 'Năm phút kiểm lại sự thật'],
    canh: ['It is March 2027. You want to choose a plan, and the table in this lesson is from December.', 'Giờ là tháng 3/2027. Bạn định chọn gói, mà bảng trong bài này từ tháng 12.'],
    buoc: buoc([
      [['Where first?', 'Tra ở đâu trước?'], ['Which page do you open?', 'Bạn mở trang nào?'], 1, [
        [['The first hit of the search: “Best AI plans 2027”.', 'Kết quả đầu tiên: “Các gói AI tốt nhất 2027”.'], ['Often written to sell something, sometimes from old numbers.', 'Thường viết để bán gì đó, có khi chép từ số cũ.']],
        [['The price page of the maker.', 'Trang giá của chính hãng.'], ['Yes. And note the day.', 'Đúng. Và ghi ngày lại.']],
        [['This lesson. It was correct.', 'Bài này. Lúc viết nó đúng mà.'], ['It was. That is why there is a date on it.', 'Lúc đó thì đúng. Vì vậy nó mới có ngày.']],
      ]],
      [['Same number?', 'Cùng một con số?'], ['The page says “from 17 per month”. Your table says 20. Who is wrong?', 'Trang ghi “từ 17 một tháng”. Bảng của bạn ghi 20. Ai sai?'], 2, [
        [['The table.', 'Bảng.'], ['Look closer first.', 'Nhìn kỹ hơn đã.']],
        [['The page.', 'Trang web.'], ['Hardly. But it shows its nicest number.', 'Khó lắm. Nhưng nó khoe con số đẹp nhất.']],
        [['Perhaps nobody. Paid by the year and paid by the month are two prices.', 'Có thể không ai sai. Trả theo năm và trả theo tháng là hai giá.'], ['Yes. Compare the same thing with the same thing, and add tax.', 'Đúng. Phải so cùng một kiểu trả, và cộng thêm thuế.']],
      ]],
      [['A new model', 'Mô hình mới'], ['A new model appears in the list. What do you change today?', 'Danh sách có thêm một mô hình. Hôm nay bạn đổi gì?'], 0, [
        [['Nothing yet. It gets my five standard tasks first.', 'Chưa đổi gì. Cho nó làm năm việc mẫu của mình đã.'], ['Yes. That is lesson 12.3.', 'Đúng. Đó là bài 12.3.']],
        [['The default, newer is better.', 'Đổi mặc định luôn, mới là tốt.'], ['It may be slower, more expensive, or better at things you never do.', 'Có thể nó chậm hơn, đắt hơn, hoặc giỏi thứ bạn chẳng bao giờ làm.']],
        [['My subscription.', 'Đổi gói thuê bao.'], ['Look at your use first. A plan is a promise for a month.', 'Xem mình dùng bao nhiêu đã. Mua gói là hẹn cả tháng.']],
      ]],
      [['The limit', 'Hạn mức'], ['You hit the limit at eight in the evening, three days in a row. First step?', 'Ba tối liền, cứ tám giờ là chạm hạn mức. Bước đầu tiên?'], 1, [
        [['Buy the bigger plan.', 'Mua gói lớn hơn.'], ['Perhaps later. First find out what eats it.', 'Có thể, nhưng để sau. Tìm xem cái gì ăn hết đã.']],
        [['Open /usage and look at what costs the most.', 'Mở /usage xem cái gì tốn nhất.'], ['Yes. Often it is one long session, or the highest effort for small jobs.', 'Đúng. Hay gặp là một phiên quá dài, hoặc mức nghĩ cao nhất cho việc vặt.']],
        [['Open a second account.', 'Mở thêm một tài khoản.'], ['Read the terms before you think about it. And the cause stays.', 'Đọc điều khoản trước đã. Mà nguyên nhân thì vẫn còn đó.']],
      ]],
    ]),
    ket: ['The maker\'s page, the same unit, a date. Then your own tasks decide.', 'Trang của hãng, cùng một đơn vị, có ngày. Rồi để việc của bạn quyết định.'],
  },
  bench: {
    ten: ['Ten minutes a month', 'Mười phút mỗi tháng'],
    canh: ['First Saturday of the month. A new model came out, and you have your set of five tasks.', 'Thứ bảy đầu tháng. Vừa có mô hình mới, và bạn có bộ năm việc mẫu của mình.'],
    buoc: buoc([
      [['Which task goes in?', 'Đưa việc nào vào bộ?'], ['You choose a task for the set. Which one is worth it?', 'Chọn một việc cho bộ mẫu. Việc nào đáng?'], 1, [
        [['“Write a snake game.”', '“Viết game rắn săn mồi.”'], ['Every model has seen a thousand of them.', 'Mô hình nào cũng đã thấy cả nghìn cái như thế.']],
        [['A bug that really cost me an evening, with a check that says yes or no.', 'Một lỗi từng làm mình mất cả buổi tối, kèm phép kiểm trả lời có hoặc không.'], ['Yes. From your life, and it marks itself.', 'Đúng. Lấy từ đời thật, và tự chấm được.']],
        [['“Make the code nicer.”', '“Làm cho mã đẹp hơn.”'], ['Who marks this? You will like the one you like.', 'Ai chấm đây? Bạn sẽ thích bên mà bạn vốn thích.']],
      ]],
      [['One round', 'Một lượt'], ['The new model solves 4 of 5, the old one 5 of 5.', 'Mô hình mới được 4/5, mô hình cũ 5/5.'], 2, [
        [['The new one is worse.', 'Bản mới kém hơn.'], ['Perhaps. One round with five tasks shakes a lot.', 'Có thể. Một lượt năm việc thì lắc lư nhiều lắm.']],
        [['Run the failed one again until it passes.', 'Chạy lại việc hỏng cho tới khi đạt.'], ['With enough rolls everybody throws a six.', 'Gieo đủ nhiều thì ai cũng ra mặt sáu.']],
        [['Repeat the whole set twice for both, then compare.', 'Chạy lại cả bộ thêm hai lần cho cả hai, rồi mới so.'], ['Yes. The same number of rounds for both sides.', 'Đúng. Số lượt của hai bên phải bằng nhau.']],
      ]],
      [['The check itself', 'Chính phép kiểm'], ['Everything is red, for both models. What do you suspect?', 'Đỏ hết, cả hai mô hình. Bạn nghi cái gì?'], 0, [
        [['My own script. I try it with a solution I know is right.', 'Script của mình. Đem một bài mình biết là đúng ra thử.'], ['Yes. Check the checker first.', 'Đúng. Kiểm cái thước trước.']],
        [['Both models got worse overnight.', 'Cả hai mô hình cùng dở đi sau một đêm.'], ['Rare. A changed path is common.', 'Hiếm lắm. Đổi đường dẫn thì hay gặp.']],
        [['The internet.', 'Mạng.'], ['Possible. The first line of the error would say so.', 'Có thể. Dòng lỗi đầu tiên sẽ nói cho biết.']],
      ]],
      [['The decision', 'Quyết định'], ['The new one is as good, and faster. What now?', 'Bản mới ngang chất lượng, nhanh hơn. Rồi sao?'], 1, [
        [['Rewrite every project for it.', 'Viết lại mọi dự án cho hợp với nó.'], ['Nothing in your projects should depend on one name.', 'Dự án của bạn không nên bám vào một cái tên nào cả.']],
        [['Make it the default for a week, write one line in the diary, look again.', 'Đặt làm mặc định một tuần, ghi một dòng nhật ký, rồi xem lại.'], ['Yes. Small, dated, and easy to undo.', 'Đúng. Nhỏ, có ngày, và dễ quay lại.']],
        [['Wait for the next one.', 'Đợi bản kế tiếp.'], ['There is always a next one.', 'Lúc nào cũng có bản kế tiếp.']],
      ]],
    ]),
    ket: ['Your tasks, equal rounds, one line in the diary. Then back to real work.', 'Việc của bạn, số lượt bằng nhau, một dòng nhật ký. Rồi quay về làm việc thật.'],
  },
  career: {
    ten: ['News about your future job', 'Tin tức về nghề của bạn'],
    canh: ['You are a student and will look for an internship soon. Your feed is loud.', 'Bạn là sinh viên, sắp đi tìm chỗ thực tập. Bảng tin thì ồn ào.'],
    buoc: buoc([
      [['The headline', 'Dòng tít'], ['“AI writes 90% of all code, developers are finished.” What do you ask first?', '“AI viết 90% mã, lập trình viên hết thời.” Bạn hỏi gì trước?'], 2, [
        [['Which other subject I could study.', 'Giờ chuyển sang học ngành gì.'], ['A headline is not a reason to change your life.', 'Một dòng tít chưa phải lý do để đổi cả cuộc đời.']],
        [['Nothing, it is all lies.', 'Không hỏi gì, toàn nói dối.'], ['Part of it may be true. Find out which part.', 'Có thể đúng một phần. Tìm xem phần nào.']],
        [['Who measured what, when, and in which company?', 'Ai đo, đo cái gì, bao giờ, ở công ty nào?'], ['Yes. “Written” is not “checked, understood and answered for”.', 'Đúng. “Viết ra” khác với “đã kiểm, đã hiểu, và chịu trách nhiệm”.']],
      ]],
      [['Two studies', 'Hai nghiên cứu'], ['One says developers got faster with AI, one says slower. What now?', 'Một nghiên cứu nói có AI thì nhanh hơn, một nghiên cứu nói chậm hơn. Rồi sao?'], 0, [
        [['See who took part, with which tools and which tasks.', 'Xem ai tham gia, dùng công cụ nào, làm việc gì.'], ['Yes. Both can be true for different people.', 'Đúng. Hai bên có thể cùng đúng, với những người khác nhau.']],
        [['Believe the newer one.', 'Tin cái mới hơn.'], ['Newer helps, but the group decides whether it is about you.', 'Mới thì tốt, nhưng nhóm người tham gia mới cho biết nó có nói về bạn không.']],
        [['Believe the one I like.', 'Tin cái mình thích.'], ['Everybody does. That is the trap.', 'Ai cũng vậy. Bẫy nằm ở đó.']],
      ]],
      [['Preparing', 'Chuẩn bị'], ['You have three months before applying. What fills most of them?', 'Còn ba tháng trước khi nộp đơn. Dành phần lớn thời gian cho gì?'], 1, [
        [['Learning every new AI tool.', 'Học mọi công cụ AI mới.'], ['They change faster than you can learn them.', 'Chúng đổi nhanh hơn tốc độ bạn học.']],
        [['One project I can explain line by line, with tests and a story of a bug.', 'Một dự án giải thích được từng dòng, có test và một câu chuyện về lỗi.'], ['Yes. It proves what a list of tools cannot.', 'Đúng. Nó chứng minh điều mà danh sách công cụ không chứng minh được.']],
        [['Ten projects made by an agent.', 'Mười dự án nhờ agent làm.'], ['The first “why” in the interview ends it.', 'Câu “vì sao” đầu tiên trong phỏng vấn là hết chuyện.']],
      ]],
      [['The question', 'Câu hỏi phỏng vấn'], ['“Did you use AI for this project?” You did.', '“Dự án này em có dùng AI không?” Bạn có dùng.'], 2, [
        [['“No, all by myself.”', '“Dạ không, em tự làm hết.”'], ['One question about line 40 is enough to find out.', 'Hỏi một câu về dòng 40 là lộ.']],
        [['“Yes, it did most of it.”', '“Dạ có, nó làm gần hết.”'], ['Honest, but what did you do?', 'Thật thà, nhưng còn em thì làm gì?']],
        [['“Yes. I decided this, it wrote that, and here I caught a mistake of it.”', '“Dạ có. Em quyết chỗ này, nó viết chỗ kia, và đây là chỗ em bắt được lỗi của nó.”'], ['Yes. That is the work they want to pay for.', 'Đúng. Đó chính là phần việc người ta muốn trả lương.']],
      ]],
    ]),
    ket: ['Separate what happened, what we see, and what somebody expects. Then spend the day on what you can show.', 'Tách điều đã xảy ra, điều đang thấy và điều người ta đoán. Rồi dành ngày của bạn cho thứ mang ra khoe được.'],
  },
};
