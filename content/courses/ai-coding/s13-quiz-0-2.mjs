/** Quiz chương 0, 1, 2 — tám tình huống mỗi chương, viết 31/12/2026. Mỗi chương một phần để ghép vào đúng khung. */
import { cau, baiQuiz } from './_quiz.mjs';

export const q0 = { lessons: [baiQuiz({
  ch: 0, slug: 'ai-0-4-quiz', en: 'before the first task', vi: 'trước khi giao việc đầu tiên',
  moTa: 'Tám tình huống của chương 0: gói không có thật, lệnh giấu trong README, khoá lỡ commit, chọn công cụ vừa tay, và test xanh nghĩa là gì.',
  danEN: 'Eight small situations. The wrong answers are not silly: they are what people do when they are in a hurry.',
  danVI: 'Tám tình huống nhỏ. Đáp án sai không ngớ ngẩn đâu: đó là việc người ta hay làm khi đang vội.',
  tuEN: ['I can say in one sentence what a model does and what an agent adds.', 'I know what to check before I install a package that an AI named.', 'I know the first step when a key got into git.', 'I can pick the smallest tool for a job.'],
  tuVI: ['Mình nói được trong một câu: mô hình làm gì, agent thêm gì.', 'Mình biết phải xem gì trước khi cài một gói do AI nhắc tới.', 'Mình biết bước đầu tiên khi lỡ đưa khoá vào git.', 'Mình chọn được công cụ nhỏ nhất đủ cho việc.'],
  cau: [
    cau('The AI suggests <code>npm install easy-room-lock</code>. The package exists, is three weeks old and has five downloads a week. What do you do?', 'AI gợi ý <code>npm install easy-room-lock</code>. Gói có thật, ba tuần tuổi, năm lượt tải mỗi tuần. Bạn làm gì?', 1, [
      ['Install it. It exists, so the AI did not invent it', 'Cài luôn. Có thật tức là AI không bịa', 'somebody can register exactly the names that AIs like to invent.', 'có người đăng ký sẵn đúng những cái tên AI hay bịa.'],
      ['Not yet. See who keeps it and who uses it', 'Khoan cài. Xem ai giữ gói, ai đang dùng', 'Young, unknown and suggested by a machine: three reasons to stop for one minute.', 'Mới tinh, không ai biết, lại do máy gợi ý: ba lý do để dừng một phút.'],
      ['Install it, run all tests, and keep it if everything is green', 'Cài vào, chạy hết bộ test, xanh cả thì giữ lại', 'bad code can run at the moment of installing, before any test.', 'mã xấu có thể chạy ngay lúc cài, trước cả bài test.'],
      ['Ask the same AI whether the package is safe', 'Hỏi lại chính AI đó xem gói có an toàn không', 'it did not look anything up the first time. Look at the registry yourself.', 'lần đầu nó đã có tra gì đâu. Tự mở trang của gói mà xem.'],
    ]),
    cau('You ask the same question twice with temperature 0 and get the same wrong answer. What does that show?', 'Bạn hỏi một câu hai lần, temperature để 0, và nhận về cùng một câu sai. Điều đó cho thấy gì?', 3, [
      ['The answer must be right after all, because an invented one would change', 'Vậy chắc là đúng, vì nếu bịa thì hai lần phải ra khác nhau chứ', 'a clock that stands still is stable, too.', 'đồng hồ chết cũng ổn định lắm.'],
      ['The model checked the fact twice', 'Mô hình đã kiểm lại sự thật hai lần', 'it does not check facts at all. It continues a text.', 'nó không kiểm sự thật. Nó viết tiếp một đoạn chữ.'],
      ['The setting is broken', 'Cài đặt bị hỏng', 'it did exactly what it is for: less variety.', 'nó làm đúng việc của nó: bớt ngẫu nhiên.'],
      ['Repeating is not proof. You still need a source or a test', 'Lặp lại không phải bằng chứng. Vẫn cần nguồn hoặc bài test', 'Zero makes the answer repeatable, not more correct.', 'Để 0 thì câu trả lời lặp lại được, chứ không đúng hơn.'],
    ]),
    cau('You committed a real key by accident and pushed. What comes first?', 'Bạn lỡ commit một khoá thật và đã push. Việc đầu tiên là gì?', 0, [
      ['Revoke the key where it was made', 'Thu hồi khoá ở nơi đã cấp nó', 'After that the leaked key opens nothing. Cleaning up can wait ten minutes.', 'Sau đó cái khoá bị lộ không mở được gì nữa. Dọn dẹp để mười phút sau cũng được.'],
      ['Delete the line, commit, and push again quickly', 'Xoá dòng đó, commit, rồi push lại cho nhanh', 'the old commit still holds the key.', 'commit cũ vẫn còn nguyên cái khoá.'],
      ['Rewrite the history', 'Viết lại lịch sử git', 'useful later. Until then the key works for whoever copied it.', 'có ích, nhưng để sau. Trong lúc đó ai đã chép khoá vẫn dùng được.'],
      ['Make the repository private', 'Chuyển repo sang riêng tư', 'copies that are already out there do not become private.', 'những bản đã bị chép ra ngoài đâu có riêng tư theo.'],
    ]),
    cau('One variable has a bad name. It is used in 14 places in one file. Which tool?', 'Một biến đặt tên dở, dùng ở 14 chỗ trong một tệp. Dùng công cụ nào?', 2, [
      ['An agent with full rights', 'Agent, cho đủ mọi quyền', 'a truck for one letter, and you still have to read the diff.', 'dùng xe tải đi gửi một lá thư, mà vẫn phải đọc diff.'],
      ['The chat window: paste the file, copy it back', 'Cửa sổ chat: dán tệp vào, chép về', 'copying by hand is how lines get lost.', 'chép tay là chỗ hay rơi mất dòng.'],
      ['The rename command of the editor', 'Lệnh đổi tên của trình soạn mã', 'It knows what is a variable and what is only the same word. No guessing.', 'Nó biết đâu là biến, đâu chỉ là chữ trùng nhau. Không phải đoán.'],
      ['A script that calls a model for every place', 'Script gọi mô hình cho từng chỗ', 'fourteen guesses for something that has one exact answer.', 'mười bốn lần đoán cho một việc chỉ có một đáp án.'],
    ]),
    cau('You cloned a repository of a stranger and want an agent to explain it. How do you start?', 'Bạn vừa clone repo của người lạ, muốn nhờ agent giải thích. Bắt đầu thế nào?', 3, [
      ['Let it run everything, it is only an explanation', 'Cho nó chạy thoải mái, chỉ là giải thích thôi mà', 'the README can contain orders for the agent, and with full rights it can carry them out.', 'README có thể chứa lệnh nhắm vào agent, mà đủ quyền thì nó làm được thật.'],
      ['Run the install script first so that it works', 'Chạy script cài đặt trước cho nó hoạt động', 'that already runs the code of the stranger.', 'thế là đã chạy mã của người lạ rồi.'],
      ['Ask the agent whether the repository is safe', 'Hỏi agent xem repo có an toàn không', 'to answer, it reads exactly the text that may fool it.', 'để trả lời, nó phải đọc đúng đoạn chữ có thể lừa nó.'],
      ['Read the raw README and the scripts, then open the agent with the lowest rights', 'Đọc README bản gốc và các script, rồi mở agent ở mức quyền thấp nhất', 'You see hidden comments only in the raw text, and a reading agent can break little.', 'Chú thích ẩn chỉ hiện ở bản gốc, và agent chỉ được đọc thì khó làm hỏng gì.'],
    ]),
    cau('For an hour the agent keeps your rule “no new packages”. Then it installs one. What is the lasting repair?', 'Suốt một giờ agent giữ luật “không thêm gói”. Rồi nó cài một gói. Sửa thế nào cho bền?', 1, [
      ['Write the rule in capital letters', 'Viết luật đó bằng chữ IN HOA', 'louder is not longer: it still sits at the start of a long session.', 'to tiếng hơn không có nghĩa là nhớ lâu hơn: nó vẫn nằm ở đầu một phiên dài.'],
      ['Put it into the memory file, and read the diff', 'Đưa luật vào tệp bộ nhớ, và đọc diff', 'The file is read again in every session, and the diff catches the day it is ignored.', 'Tệp được đọc lại mỗi phiên, còn diff thì bắt được hôm nó lờ đi.'],
      ['Use a bigger model', 'Đổi sang mô hình lớn hơn', 'a bigger one also loses a sentence that has dropped out of its view.', 'mô hình lớn cũng quên câu đã rơi khỏi tầm nhìn.'],
      ['Repeat the rule at the end of every single message', 'Nhắc lại luật đó ở cuối mỗi tin nhắn gửi đi', 'it works until the first time you forget.', 'được, cho tới lần đầu tiên bạn quên.'],
    ]),
    cau('All tests of datlich are green. A friend books from 10:00 to 9:00, and it works. Who was wrong?', 'Test của datlich xanh hết. Bạn của bạn đặt từ 10:00 tới 9:00, và đặt được. Ai sai?', 2, [
      ['The tests, green should mean correct', 'Test sai, xanh thì phải là đúng chứ', 'they told the truth about the cases they contain.', 'chúng nói thật về những trường hợp có trong đó.'],
      ['The friend, nobody books like that', 'Người bạn, ai lại đặt kiểu đó', 'forms send strange things every day.', 'form ngoài đời gửi lên đủ thứ lạ mỗi ngày.'],
      ['Nobody, this case was simply never tested', 'Chưa ai nghĩ tới ca này cả', 'Green covers what somebody imagined. The next step is one more test.', 'Xanh chỉ phủ những gì đã có người nghĩ ra. Bước tiếp theo là thêm một bài test.'],
      ['The agent, it should have known', 'Agent, đáng lẽ nó phải biết', 'the rule was never written down for it.', 'luật đó đã ai viết ra cho nó đâu.'],
    ]),
    cau('You are stuck on an exercise. Which way teaches you the most?', 'Bạn kẹt ở một bài tập. Cách nào giúp bạn học được nhiều nhất?', 0, [
      ['Try alone for 20 minutes, then ask for one hint', 'Tự làm 20 phút, rồi xin một gợi ý', 'Now you know where you are stuck, and the hint lands exactly there.', 'Lúc đó bạn biết mình kẹt ở đâu, và gợi ý rơi trúng chỗ đó.'],
      ['Ask for the solution, read it carefully, and take notes', 'Xin lời giải, đọc thật kỹ và ghi chép lại', 'reading feels like understanding, until you have to write it.', 'đọc thì thấy như hiểu rồi, tới lúc tự viết mới biết.'],
      ['Ask at once, trying first is lost time', 'Hỏi ngay, tự thử chỉ tổ mất giờ', 'those minutes are the learning.', 'chính mấy phút đó mới là lúc học.'],
      ['Never use AI while learning', 'Lúc học thì đừng đụng tới AI', 'a good hint or a question back helps a lot. Only the full solution takes the work away.', 'một gợi ý hay một câu hỏi ngược giúp được nhiều. Chỉ có lời giải trọn mới lấy mất phần học.'],
    ]),
  ],
})] };

export const q1 = { lessons: [baiQuiz({
  ch: 1, slug: 'ai-1-5-quiz', en: 'your first weeks with an agent', vi: 'những tuần đầu làm với agent',
  moTa: 'Tám tình huống của chương 1: test đỏ có trước, lời giao kiểm được, tệp bộ nhớ, khoá bí mật, và quay lại bằng git.',
  danEN: 'You have handed over your first tasks. These eight moments decide whether you stay in control.',
  danVI: 'Bạn đã giao vài việc đầu tiên. Tám khoảnh khắc này quyết định bạn có còn cầm lái hay không.',
  tuEN: ['I can write a request with a goal, limits and a command that checks it.', 'I know why the red test is committed first.', 'I know what a memory file can do and what it cannot.', 'I can choose between restore, revert and reset.'],
  tuVI: ['Mình viết được lời giao có mục tiêu, giới hạn và lệnh kiểm.', 'Mình biết vì sao phải commit bài test đỏ trước.', 'Mình biết tệp bộ nhớ làm được gì và không làm được gì.', 'Mình chọn được giữa restore, revert và reset.'],
  cau: [
    cau('Before any work, the agent sums up your repository. One of its sentences is wrong. What now?', 'Trước khi làm, agent tóm tắt repo của bạn. Có một câu sai. Giờ sao?', 2, [
      ['Go on, the code will show it', 'Cứ làm tiếp, tới lúc có mã rồi tính', 'then the mistake is spread over three files and much harder to see.', 'lúc đó cái sai đã rải ra ba tệp, khó thấy hơn nhiều.'],
      ['Start with another tool', 'Đổi sang công cụ khác', 'the next one can misread something as well. One correction is cheaper.', 'cái sau cũng có thể hiểu nhầm. Sửa một câu rẻ hơn.'],
      ['Stop and correct that sentence first', 'Dừng, sửa câu đó đã', 'A wrong picture costs one sentence now, and an evening later.', 'Hiểu sai lúc này chỉ tốn một câu, để sau thì tốn cả buổi tối.'],
      ['Let it write the summary into the memory file', 'Bảo nó ghi tóm tắt vào tệp bộ nhớ', 'then the wrong sentence is read again in every session.', 'thế là câu sai được đọc lại ở mọi phiên.'],
    ]),
    cau('Why do you commit the failing test before the agent starts?', 'Vì sao phải commit bài test đang đỏ trước khi agent bắt đầu?', 0, [
      ['So that every later change to the test shows up in the diff', 'Để sau này ai sửa bài test là diff hiện ra ngay', 'The easiest way to green is to change the test. Now that leaves a trace.', 'Cách dễ nhất để có màu xanh là sửa bài test. Giờ thì việc đó để lại dấu.'],
      ['Because an agent can only read files that are already committed', 'Vì agent chỉ đọc được những tệp đã commit rồi thôi', 'it reads whatever is in the folder.', 'trong thư mục có gì nó đọc nấy.'],
      ['So that the history looks busy', 'Cho lịch sử trông chăm chỉ', 'nobody reviews by counting commits.', 'chẳng ai chấm bằng cách đếm commit.'],
      ['Because a red test cannot be committed later', 'Vì để sau thì không commit test đỏ được', 'it can, but then its first version is already lost.', 'commit được chứ, nhưng bản đầu tiên thì mất rồi.'],
    ]),
    cau('Which request can be checked?', 'Lời giao nào kiểm được?', 3, [
      ['“Make the booking page clean and professional”', '“Làm trang đặt lịch gọn và chuyên nghiệp”', 'nobody can say when this is done.', 'không ai nói được lúc nào thì xong.'],
      ['“Handle errors properly”', '“Xử lý lỗi cho đàng hoàng”', 'properly for whom? Name the code and the answer.', 'đàng hoàng theo ai? Ghi rõ mã lỗi và câu trả lời.'],
      ['“Be careful with the API”', '“Cẩn thận với API nhé”', 'a wish. No command fails when it is ignored.', 'đó là lời chúc. Không lệnh nào đỏ khi nó bị lờ đi.'],
      ['“A second booking for the same hour gets 409, the test in <code>trung.test.mjs</code> turns green”', '“Đặt trùng giờ thì trả 409, test trong <code>trung.test.mjs</code> xanh”', 'One behaviour, one place, one command.', 'Một hành vi, một chỗ, một lệnh.'],
    ]),
    cau('Eleven tests are green, but anybody can send an <code>id</code> of their own choice. How did that slip through?', 'Mười một bài test xanh, mà ai cũng tự gửi <code>id</code> tuỳ ý được. Sao lại lọt?', 1, [
      ['The tests were run in the wrong order', 'Chạy test sai thứ tự', 'the order does not invent a missing case.', 'đổi thứ tự cũng không sinh ra ca còn thiếu.'],
      ['Nobody wrote a test for it, only reading the diff could show it', 'Không ai viết bài test cho nó, chỉ đọc diff mới thấy', 'That is why the diff is read even on a green day.', 'Vì thế hôm nào xanh cũng vẫn đọc diff.'],
      ['Eleven are too few, a project of this size needs at least fifty', 'Mười một bài thì ít quá, dự án cỡ này phải có ít nhất năm mươi bài', 'fifty tests about other things miss it, too.', 'năm mươi bài về chuyện khác thì vẫn lọt.'],
      ['The agent hid it', 'Agent giấu đi', 'it stood in the diff the whole time.', 'nó nằm sờ sờ trong diff từ đầu.'],
    ]),
    cau('Your memory file says “never read <code>.env</code>”. How safe is the file now?', 'Tệp bộ nhớ ghi “không bao giờ đọc <code>.env</code>”. Giờ <code>.env</code> an toàn tới đâu?', 0, [
      ['Not enough. Add a deny rule, and keep only fake values in it', 'Chưa đủ. Thêm luật cấm, và chỉ để giá trị giả trong đó', 'A sentence is a request. The fake value protects you when everything else fails.', 'Câu dặn chỉ là lời nhờ. Giá trị giả mới cứu bạn khi mọi thứ khác hỏng.'],
      ['Completely, because the agent reads this file before it does anything', 'An toàn hẳn, vì agent đọc tệp này trước khi làm bất cứ việc gì', 'reading a wish and being stopped are different things.', 'đọc một lời dặn và bị chặn lại là hai chuyện khác nhau.'],
      ['Safe, because <code>.env</code> is in <code>.gitignore</code>', 'An toàn, vì <code>.env</code> có trong <code>.gitignore</code>', 'that keeps it out of git, not out of the view of an agent.', 'cái đó giữ nó khỏi git, chứ không che mắt agent.'],
      ['Safe as long as you never say its name', 'An toàn, miễn là đừng nhắc tên nó', 'a program that is started can open it without anybody naming it.', 'chương trình được chạy lên sẽ tự mở nó, khỏi cần ai nhắc.'],
    ]),
    cau('A broken commit is already on GitHub, and a teammate has pulled it. What do you use?', 'Một commit hỏng đã lên GitHub, bạn cùng nhóm đã kéo về. Dùng gì?', 2, [
      ['<code>git reset --hard</code> and a forced push', '<code>git reset --hard</code> rồi ép đẩy', 'the copy of your teammate no longer fits yours.', 'bản của bạn cùng nhóm sẽ lệch với bản của bạn.'],
      ['<code>git restore</code>', '<code>git restore</code>', 'that is for changes you have not committed yet.', 'cái đó dành cho thay đổi chưa commit.'],
      ['<code>git revert</code>', '<code>git revert</code>', 'It adds a commit that takes the change back. Everybody can pull it.', 'Nó thêm một commit làm ngược lại. Ai cũng kéo về được bình thường.'],
      ['Delete the branch', 'Xoá nhánh', 'that throws away the good commits as well.', 'thế là vứt luôn cả các commit tốt.'],
    ]),
    cau('Two agents work in the same folder. One of them commits half of the work of the other. Why?', 'Hai agent làm chung một thư mục. Một bên commit luôn nửa phần việc của bên kia. Vì sao?', 1, [
      ['They used the same model', 'Vì dùng cùng một mô hình', 'two different ones would do the same here.', 'hai mô hình khác nhau thì cũng y vậy.'],
      ['One folder has one index, and both put files into it', 'Một thư mục chỉ có một index, mà cả hai cùng bỏ tệp vào', 'With a worktree for each of them, files and index are separate.', 'Mỗi bên một worktree thì tệp và index tách riêng.'],
      ['Git was too old', 'Git bản cũ quá', 'this is how git has always worked.', 'git xưa nay vẫn thế.'],
      ['Their commit messages were too similar, so git mixed them up', 'Lời nhắn commit của hai bên giống nhau quá nên git lẫn lộn', 'a message does not choose files.', 'lời nhắn đâu có chọn tệp.'],
    ]),
    cau('The secret scanner says nothing. Is the commit clean?', 'Máy quét bí mật không báo gì. Commit đã sạch chưa?', 3, [
      ['Yes, that is what the scanner is for', 'Sạch rồi, máy quét sinh ra để làm thế mà', 'it finds what looks like a key. A plain password looks like a word.', 'nó tìm thứ trông giống khoá. Mật khẩu thường thì trông như một chữ bình thường.'],
      ['Yes, if it was run twice', 'Sạch, nếu đã chạy hai lần', 'the same eyes miss the same thing again.', 'vẫn cặp mắt đó thì vẫn sót đúng chỗ đó.'],
      ['No, scanners are useless', 'Chưa, máy quét vô dụng', 'it catches many real keys. It is only not the last layer.', 'nó bắt được nhiều khoá thật. Chỉ là nó không phải lớp cuối.'],
      ['Probably, but read the diff as well', 'Chắc là sạch, nhưng vẫn đọc diff', 'The scanner knows patterns. You know that <code>phongA1</code> is your password.', 'Máy biết khuôn chữ. Còn bạn mới biết <code>phongA1</code> là mật khẩu của mình.'],
    ]),
  ],
})] };

export const q2 = { lessons: [baiQuiz({
  ch: 2, slug: 'ai-2-6-quiz', en: 'would you accept this code?', vi: 'bạn có nhận đoạn mã này không?',
  moTa: 'Tám tình huống của chương 2: đọc diff theo thứ tự, test bị sửa cho xanh, tham số bịa, lỗ hổng quyền, và bài kiểm cuối là tự giải thích.',
  danEN: 'You are the reviewer now. Every piece here looks tidy and runs. Decide.',
  danVI: 'Giờ bạn là người duyệt. Đoạn nào ở đây cũng gọn gàng và chạy được. Bạn quyết đi.',
  tuEN: ['I look at the list of files before I read a line.', 'I read the diff of the tests first.', 'I ask “whose record is this?” at every new address.', 'I can explain a function without looking at it.'],
  tuVI: ['Mình xem danh sách tệp trước khi đọc dòng nào.', 'Mình đọc diff của test trước.', 'Gặp đường dẫn mới, mình hỏi “bản ghi này của ai?”.', 'Mình giải thích được một hàm mà không nhìn vào nó.'],
  cau: [
    cau('You asked for one new address. The diff also touches <code>lich.mjs</code>, three lines. What is the first thing you do?', 'Bạn chỉ xin một đường dẫn mới. Diff đụng thêm <code>lich.mjs</code>, ba dòng. Việc đầu tiên là gì?', 3, [
      ['Read those three lines very carefully and look for mistakes in them', 'Đọc thật kỹ ba dòng đó, xem trong đấy có lỗi nào không, rồi quyết', 'first decide whether they should be here at all.', 'trước hết phải quyết xem chúng có nên ở đây không.'],
      ['Accept it, three lines are few', 'Nhận luôn, có ba dòng thôi mà', 'the rule for overlapping bookings is one line long.', 'cái luật trùng giờ cũng chỉ dài một dòng.'],
      ['Run the tests and decide by the colour', 'Chạy test, xem màu rồi quyết', 'green does not say that a change was wanted.', 'xanh không nói rằng thay đổi đó có ai xin.'],
      ['Ask whether the task needs this file. If not, put it back', 'Hỏi: việc này có cần tệp đó không? Không thì trả về như cũ', 'If the change is good, it deserves its own commit with its own reason.', 'Nếu thay đổi có ích thì nó đáng một commit riêng, có lý do riêng.'],
    ]),
    cau('The agent reports: “All green. I adjusted one test to the new behaviour.” You open…', 'Agent báo: “Xanh hết. Mình chỉnh một bài test cho khớp hành vi mới.” Bạn mở…', 1, [
      ['the new code, that is what matters', 'mã mới, đó mới là chính', 'if the ruler was bent, the code is not worth reading yet.', 'thước mà bị bẻ cong thì đọc mã lúc này chưa để làm gì.'],
      ['the diff of the test folder', 'diff của thư mục test', 'One question per line: did the request change, or did the code miss it?', 'Mỗi dòng một câu hỏi: yêu cầu đổi, hay mã không đạt?'],
      ['nothing, tests may change', 'không mở gì, test đổi là chuyện thường', 'they may. But then in a commit of their own, with a reason.', 'đổi được. Nhưng phải là commit riêng, có lý do.'],
      ['a new session, this one cheated', 'một phiên mới, phiên này gian lận', 'maybe the test really was wrong. Look first.', 'biết đâu bài test sai thật. Xem đã.'],
    ]),
    cau('The AI wrote <code>fetch(url, { timeout: 100 })</code>. It runs without any error. What is the problem?', 'AI viết <code>fetch(url, { timeout: 100 })</code>. Chạy không báo lỗi gì. Vậy vấn đề ở đâu?', 2, [
      ['100 is too short', '100 thì ngắn quá', 'the number does not matter when nobody reads it.', 'số nào cũng vậy thôi khi không ai đọc nó.'],
      ['There is none. If the option were wrong, there would be an error', 'Không có gì. Tuỳ chọn mà sai thì đã phải báo lỗi ngay rồi', 'unknown options are silently ignored.', 'tuỳ chọn lạ bị lờ đi trong im lặng.'],
      ['The option does not exist. Only a slow server shows it', 'Tuỳ chọn đó không có thật. Phải gặp máy chủ chậm mới lộ', 'Try it against a server that waits one second: it waits the whole second.', 'Thử với một máy chủ cố ý chậm một giây: nó chờ đủ cả giây.'],
      ['<code>fetch</code> is outdated', '<code>fetch</code> lỗi thời rồi', 'it is fine. It just stops a request in another way.', 'nó vẫn tốt. Chỉ là cách ngắt yêu cầu khác thôi.'],
    ]),
    cau('Binh is signed in and cancels booking 1. It belongs to An. The server answers 200. What is missing?', 'Bình đã đăng nhập và huỷ lịch số 1. Lịch đó của An. Máy chủ trả 200. Thiếu gì?', 0, [
      ['The question whether this booking is his', 'Câu hỏi: lịch này có phải của Bình không', 'Signing in says who he is. It does not say what he may touch.', 'Đăng nhập chỉ nói anh ấy là ai. Chưa nói anh ấy được đụng vào gì.'],
      ['A stronger password for An', 'Mật khẩu mạnh hơn cho An', 'nobody needed the password of An.', 'có ai cần tới mật khẩu của An đâu.'],
      ['Ids that are hard to guess', 'Id khó đoán', 'it slows down trying, but whoever has the link still gets in.', 'nó làm chậm việc dò, nhưng ai có link thì vẫn vào được.'],
      ['Hiding the cancel button on his page', 'Ẩn nút huỷ trên trang của Bình', 'the address can be called without any button.', 'gọi thẳng đường dẫn thì cần gì nút.'],
    ]),
    cau('After your repair the server answers 403 to Binh. When is the test complete?', 'Sửa xong, máy chủ trả 403 cho Bình. Bài test thế nào mới đủ?', 1, [
      ['When it checks the number 403', 'Khi nó kiểm con số 403', 'the server can say no and delete anyway.', 'máy chủ có thể nói không, mà vẫn xoá mất rồi.'],
      ['When it also checks that the booking of An is still there', 'Khi nó kiểm cả chuyện lịch của An vẫn còn', 'What was answered and what was done are two things.', 'Điều nó trả lời và điều nó đã làm là hai chuyện khác nhau.'],
      ['When it runs in under a second', 'Khi nó chạy dưới một giây', 'nice, but it proves nothing about rights.', 'hay đấy, mà chẳng chứng minh gì về quyền.'],
      ['When it also compares the error text word for word with the page', 'Khi nó so cả câu báo lỗi, đúng từng chữ một', 'then every better wording turns it red.', 'thế thì viết câu báo hay hơn là nó đỏ.'],
    ]),
    cau('Limit: at most two bookings a day. Which test is worth the most?', 'Luật: mỗi ngày tối đa hai lịch. Bài test nào đáng giá nhất?', 3, [
      ['One booking works', 'Một lịch thì được', 'that was already true without the rule.', 'chưa có luật thì cũng đã được rồi.'],
      ['Ten bookings on the same day are refused with an error', 'Gửi mười lịch trong cùng một ngày thì bị chặn lại', 'a limit of five would pass as well.', 'giới hạn năm lịch cũng qua được bài này.'],
      ['The function exists', 'Hàm đó có tồn tại', 'its existence is not its behaviour.', 'có mặt chưa phải là làm đúng.'],
      ['The second works, the third gets the right error', 'Lịch thứ hai được, thứ ba bị chặn đúng mã lỗi', 'The mistake usually sits right at the line, between <code>&gt;</code> and <code>&gt;=</code>.', 'Lỗi hay nằm ngay trên vạch, giữa <code>&gt;</code> và <code>&gt;=</code>.'],
    ]),
    cau('The AI gives you a source for your report: a title, authors and a link. When may it go in?', 'AI đưa nguồn cho báo cáo: tên bài, tác giả, đường link. Khi nào được cho vào?', 0, [
      ['After you opened it and found the sentence', 'Khi bạn đã mở ra và tìm thấy đúng câu đó', 'A source supports a sentence. If the sentence is not there, it is only a link.', 'Nguồn là để đỡ cho một câu. Không có câu đó thì chỉ là một cái link.'],
      ['When the link opens', 'Khi link mở được', 'a real page can talk about something else.', 'trang có thật vẫn có thể nói chuyện khác.'],
      ['When a second, independent AI says that it is right', 'Khi hỏi thêm một AI của hãng khác, nó cũng bảo đúng', 'two memories are not a page.', 'hai trí nhớ cộng lại vẫn không thành một trang tài liệu.'],
      ['At once, nobody checks sources', 'Cho vào luôn, ai mà đi kiểm nguồn', 'one invented source is enough to make the whole report doubtful.', 'một nguồn bịa là đủ để cả bản báo cáo bị ngờ.'],
    ]),
    cau('Which sentence shows that you have only got used to the code, not understood it?', 'Câu nào cho thấy bạn mới chỉ thấy quen mắt, chứ chưa hiểu mã?', 2, [
      ['“Without this line, two bookings next to each other would clash”', '“Bỏ dòng này thì hai lịch sát nhau sẽ bị coi là trùng”', 'this names a consequence, that is understanding.', 'nói ra được hậu quả thì là hiểu rồi.'],
      ['“I am not sure about line 12, I will try it”', '“Dòng 12 mình chưa chắc, để mình thử”', 'whoever knows the gap can close it.', 'biết mình hổng ở đâu thì vá được.'],
      ['“This part processes the data”', '“Phần này xử lý dữ liệu”', 'It fits every function in the world. Say what goes in, what comes out, and what breaks without it.', 'Câu này đúng với mọi hàm trên đời. Hãy nói: nhận gì, trả gì, bỏ đi thì hỏng gì.'],
      ['“With 900 and 1020 it returns false, because they are strings”', '“Với 900 và 1020 nó trả false, vì đó là chuỗi”', 'real values, traced step by step: very good.', 'lần theo giá trị thật từng bước: quá tốt.'],
    ]),
  ],
})] };
