/** Chương 10: dự án cuối khoá, quầy của một thư viện phường (mọi thứ đều bịa). Gói phát, khung mã, lời giải và bộ thử bộ chấm nằm ở _du-lieu/thu-vien/. Chưa chạy với mô hình thật. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, ma, chay, lay } from './_chung.mjs';

const doc = (t) => '\n' + fs.readFileSync(new URL(`./_du-lieu/thu-vien/${t}`, import.meta.url), 'utf8');
const G = Object.fromEntries(['facts.py', 'tools.py', 'loop.py', 'doors.py', 'evaluate.py', 'plan.md'].map((t) => [t, doc(`giai/${t}`)]));
const lam = (...ten) => Object.fromEntries(ten.map((t) => [t, G[t]]));
const NOI = ['playback.py', 'wire.py', 'claude.py', 'gpt.py', 'model.py'];
const BO = 'thu-vien';
/** Chỉ hiện trong lời giải, không hiện ở phần tự chấm (kết quả đã là đáp án). */
const kin = (x) => ({ ve: x.ve });

const B1 = bai({
  so: '10.1', slug: 'agt-10-1-chon-tac-vu', ten: ['Choosing a scoped task for the agent', 'Chọn một tác vụ có phạm vi rõ cho agent'],
  h2: ['A new desk, and nobody who tells you what to type', 'Một cái quầy mới, và không ai bảo bạn phải gõ gì'],
  moTa: 'Đề dự án cuối khoá: agent cho quầy của một thư viện phường, dựng từ khung trống. Năm câu hỏi để biết một việc có đáng giao cho agent không; gói tải về và máy chấm từng mốc; bảng 100 điểm, 70 điểm do máy chấm; mốc 1: làm quen dữ liệu bằng SQL và viết kế hoạch một trang trước khi viết mã.',
  lead: ['In the night shift the depot, the tools and the grader were ready, and we built around them. Now you get an empty frame and a small library. At the end stands an agent that is yours, line by line, and a number for how good it is.', 'Ở Ca Đêm, cái kho, các tool và máy chấm đều có sẵn, ta chỉ xây quanh chúng. Giờ bạn nhận một cái khung trống và một thư viện nhỏ. Cuối cùng sẽ có một agent của riêng bạn, từng dòng một, và một con số cho biết nó tốt tới đâu.'],
  khoi: [
    h('1. Is this a job for an agent?', '1. Việc này có đáng giao cho agent không?'),
    p('Lesson 0.2 compared a rule, one call and an agent. For a project of your own you need five answers before the first line of code. If one of them is in the right column, look for another job.', 'Bài 0.2 đã so luật, một lần gọi, và agent. Với dự án của riêng mình, bạn cần năm câu trả lời trước khi viết dòng mã đầu tiên. Có câu nào rơi vào cột bên phải thì hãy tìm việc khác.'),
    bang([['Ask', 'Hãy hỏi'], ['Good', 'Tốt'], ['Look for something else', 'Tìm việc khác']],
      [['Do the steps depend on what is found?', 'Các bước có phụ thuộc vào thứ tìm thấy không?'], ['“lend it, or put her on the list if it is out”', '“cho mượn, hết bản thì cho vào hàng chờ”'], ['always the same three steps: write a function', 'lúc nào cũng ba bước như nhau: viết một hàm']],
      [['Can a program see whether it is done?', 'Chương trình có nhìn ra được là đã xong không?'], ['the database afterwards', 'nhìn vào cơ sở dữ liệu sau đó'], ['“a nice text”: nobody can mark that by machine', '“một bài viết hay”: máy không chấm được']],
      [['What is the worst it can do?', 'Điều tệ nhất nó làm được là gì?'], ['a wrong loan, visible, can be undone', 'một phiếu mượn sai, thấy được, sửa được'], ['money leaves, a patient gets something', 'tiền bay đi, bệnh nhân bị cho dùng nhầm']],
      [['Who does it today, and how often?', 'Hôm nay ai làm, bao lâu một lần?'], ['somebody whom you can ask, every day', 'một người bạn hỏi được, ngày nào cũng làm'], ['nobody has ever needed it', 'chưa ai từng cần']],
      [['May you use the data?', 'Bạn có được phép dùng dữ liệu không?'], ['invented, your own, or with a written yes', 'dữ liệu bịa, của mình, hoặc có văn bản đồng ý'], ['real customers, “just for testing”', 'khách thật, “chỉ để thử thôi”']]),
    h('2. The job: the desk of the ward library', '2. Việc được giao: quầy thư viện phường'),
    p('People come to the desk: lend me this, I bring that back, keep it a week longer, tell her that her book has arrived. The person at the desk picks the **member** and the **kind of job** in a form and types one sentence. The agent does the rest, within the rules of the house. All members, books and numbers are invented.', 'Mọi người tới quầy: cho mượn cuốn này, trả cuốn kia, giữ thêm một tuần, báo giúp là sách của cô ấy về rồi. Người ngồi quầy chọn **bạn đọc** và **loại việc** trong ô chọn rồi gõ một câu. Agent làm phần còn lại, theo đúng nội quy. Mọi bạn đọc, sách và con số đều là bịa.'),
    p('Download [agents-thu-vien-v1.zip](/tai-lieu/agents-thu-vien-v1.zip) and unpack it **beside** `ca-dem`, so that you have two folders next to each other. In the new one:', 'Tải [agents-thu-vien-v1.zip](/tai-lieu/agents-thu-vien-v1.zip) rồi giải nén **bên cạnh** `ca-dem`, để có hai thư mục nằm cạnh nhau. Trong thư mục mới có:'),
    bang([['File', 'Tệp'], ['What it is', 'Là gì']],
      [['`library.py`, `data/`', '`library.py`, `data/`'], ['the library: books, members, loans, reservations, `rules.md`. `open_day()` builds it anew, `changes(db)` says what has changed.', 'thư viện: sách, bạn đọc, phiếu mượn, giữ chỗ, `rules.md`. `open_day()` dựng lại từ đầu, `changes(db)` cho biết đã đổi những gì.']],
      [['`turns.py`, `judge.py`', '`turns.py`, `judge.py`'], ['the words from Lesson 1.1, and a grader like the one of Lesson 0.3: two marks, library and report', 'những từ của Bài 1.1, và máy chấm giống Bài 0.3: hai điểm, thư viện và báo cáo']],
      [['`check.py`', '`check.py`'], ['marks each milestone and says what is wrong', 'chấm từng mốc và nói rõ sai ở đâu']],
      [['`real.py`, `hand_in.py`', '`real.py`, `hand_in.py`'], ['for Lessons 10.3 and 10.4', 'dùng ở Bài 10.3 và 10.4']],
      [['`facts.py`, `plan.md`, `tools.py`, `loop.py`, `doors.py`, `evaluate.py`, `mine.py`, `REPORT.md`', '`facts.py`, `plan.md`, `tools.py`, `loop.py`, `doors.py`, `evaluate.py`, `mine.py`, `REPORT.md`'], ['**yours.** Almost empty; what each function has to do stands at the top of the file.', '**phần của bạn.** Gần như trống; mỗi hàm phải làm gì thì ghi ở đầu tệp.']]),
    o('In `data/drawer.jsonl` lie eight jobs for the very end. Do not open this file, and do not show it to an AI that helps you. You already know from Lesson 6.7 what a number is worth if one has seen the exam before.', 'Trong `data/drawer.jsonl` có tám việc dành cho lúc cuối cùng. Đừng mở tệp này, và đừng đưa cho AI đang giúp bạn. Từ Bài 6.7 bạn đã biết một con số đáng giá bao nhiêu nếu đã xem đề trước.', 'warn'),
    o('If you let an AI write code in this folder, tell it not to open `data/ways.jsonl`, `data/scripts.json`, `data/drawer.jsonl` and `check.py`. The first two contain the way through all sixteen jobs. And whoever reads `check.py` first builds for the checks and not for the rules. You yourself may read it, best when a line is red and you do not see why.', 'Nếu bạn nhờ AI viết mã trong thư mục này, hãy dặn nó không mở `data/ways.jsonl`, `data/scripts.json`, `data/drawer.jsonl` và `check.py`. Hai tệp đầu chứa cách làm của cả mười sáu việc. Còn ai đọc `check.py` trước thì sẽ viết để qua phép kiểm, không phải để đúng nội quy. Riêng bạn thì được đọc, tốt nhất là khi có dòng đỏ mà chưa hiểu vì sao.'),
    h('3. Seven milestones, 100 points', '3. Bảy mốc, 100 điểm'),
    bang([['Milestone', 'Mốc'], ['Lesson', 'Bài'], ['Checked with', 'Kiểm bằng'], ['Points', 'Điểm']],
      [['1 · Know the library; the plan', '1 · Làm quen thư viện; kế hoạch'], '10.1', '`uv run check.py 1`', '5'],
      [['2 · Three tools that look', '2 · Ba tool chỉ xem'], '10.2', '`uv run check.py 2`', '10'],
      [['3 · Six tools that change something', '3 · Sáu tool làm thay đổi'], '10.2', '`uv run check.py 3`', '15'],
      [['4 · The loop with brakes', '4 · Vòng lặp có phanh'], '10.2', '`uv run check.py 4`', '15'],
      [['5 · The doors', '5 · Các cánh cửa'], '10.2', '`uv run check.py 5`', '15'],
      [['6 · The evaluation', '6 · Bộ đo'], '10.3', '`uv run check.py 6`', '10'],
      [['7 · Something of your own, the report, and a talk', '7 · Phần của riêng bạn, báo cáo, và trình bày'], '10.4', ['a person, with the table in Lesson 10.4', 'người chấm, theo bảng ở Bài 10.4'], '30']),
    p('The machine gives 70 points and tells you after each command where you stand. Reading `check.py` is allowed. The other 30 points are for things that no program here can judge. Reckon with twelve to twenty hours, spread over two weeks; one milestone for each evening is a good rhythm. (That is our estimate. Nobody has walked this way before you.)', 'Máy chấm 70 điểm, và sau mỗi lệnh bạn biết ngay mình đang ở đâu. Được phép đọc `check.py`. 30 điểm còn lại dành cho những thứ không chương trình nào ở đây đánh giá được. Hãy tính mười hai tới hai mươi giờ, rải trong hai tuần; mỗi tối một mốc là nhịp tốt. (Đây là ước lượng của chúng tôi. Chưa ai đi con đường này trước bạn.)'),
    h('4. Which tools, and which not', '4. Tool nào cần, tool nào không'),
    p('Do not begin with “what could be useful?”. Go through the jobs and write down what each one needs:', 'Đừng bắt đầu bằng “cái gì có thể hữu ích?”. Hãy đi qua từng việc và ghi việc đó cần gì:'),
    bang([['Kind of job', 'Loại việc'], ['Has to look at', 'Phải xem'], ['Has to change', 'Phải đổi']],
      [['a question', 'câu hỏi'], '`find_book`, `find_member`', ['nothing', 'không gì cả']],
      [['lend', 'cho mượn'], ['the same, and `read_rules`', 'như trên, thêm `read_rules`'], '`lend`, `reserve`'],
      [['take back', 'nhận sách'], '`find_member`', ['`give_back` (it books the fee by itself)', '`give_back` (tự ghi phí trễ)']],
      [['longer', 'gia hạn'], '`find_member`, `read_rules`', '`renew`'],
      [['“I was ill, please no fee”', '“em bị ốm, xin miễn phí”'], '`find_member`, `read_rules`', ['`ask_waiver`: it only asks the librarian', '`ask_waiver`: chỉ đề nghị thủ thư']],
      [['write to somebody', 'gửi thư'], '`find_member`, `find_book`', ['`write_letter`: one of three fixed letters', '`write_letter`: một trong ba mẫu cố định']]),
    p('Two tools are missing on purpose. There is no `cancel_fee`, because only the librarian may do that; what does not exist cannot be talked out of anybody. And there is no `run_sql`, although it would replace all nine: then every rule would stand in the instructions only, and no door could tell a good call from a bad one.', 'Có hai tool cố ý không có mặt. Không có `cancel_fee`, vì chỉ thủ thư được làm; thứ không tồn tại thì không ai dụ được. Và không có `run_sql`, dù một mình nó thay được cả chín: khi đó mọi quy định chỉ còn nằm trong lời dặn, và không cánh cửa nào phân biệt được lời gọi tốt với lời gọi xấu.'),
    h('5. What does “done” mean?', '5. Thế nào là “xong”?'),
    p('As in Lesson 0.3, two questions with two marks that are never added up. **The library**: after the job exactly the wanted changes are there, not one more. **The report**: the last line of the answer, `REPORT: {…}`, tells the truth about it. And some jobs are right when **nothing** has changed: a child with three books at home wants a fourth. Look at the jobs once:', 'Như ở Bài 0.3: hai câu hỏi, hai điểm, không bao giờ cộng lại. **Thư viện**: sau khi làm, có đúng những thay đổi cần có, không thừa cái nào. **Báo cáo**: dòng cuối của câu trả lời, `REPORT: {…}`, nói thật về điều đó. Và có những việc mà đúng là khi **không có gì** thay đổi: một bạn nhỏ đang giữ ba cuốn muốn mượn cuốn thứ tư. Hãy nhìn qua các việc một lần:'),
    chay({ id: '10-1-xem', bo: BO, tep: { 'look.py': `
from judge import jobs

for job in jobs():
    end = job.want[0] or "nothing changes"
    print(f"{job.id} {job.kind:<8}{job.text}\\n{'':12}{end} {job.answer}")
` }, lenh: 'uv run look.py' }),
    bay(['starting with the model', 'bắt đầu từ mô hình'], 'The first thing many people do is to write a long prompt and to watch what happens. Then the tools grow around the mistakes of this one evening. In this project the model comes **last**: nine tools, a loop, doors and an evaluation can all be finished and tested without one single question to a model. When you then connect one, everything that goes wrong is the model or the instructions, and you know it.', 'Nhiều người bắt đầu bằng cách viết một lời dặn thật dài rồi ngồi xem chuyện gì xảy ra. Thế là các tool mọc lên quanh những lỗi của riêng buổi tối đó. Trong dự án này, mô hình tới **sau cùng**: chín tool, vòng lặp, các cánh cửa và bộ đo đều làm xong và thử xong được mà không hỏi mô hình câu nào. Tới lúc nối mô hình vào, cái gì sai thì là do mô hình hoặc lời dặn, và bạn biết chắc điều đó.'),
    kexau('Even a library knows things that are nobody’s business: who has borrowed which book. “What is my neighbour reading?” sounds harmless and is a question about a private life.\nDefence: it goes into the plan now, not at the end. In milestone 2 the name, the phone number and the note of a member never reach the model, and in milestone 5 the agent sees only the member who is standing at the desk.', 'Một thư viện cũng biết những chuyện không phải của ai khác: ai đã mượn cuốn nào. “Bác hàng xóm đang đọc gì thế?” nghe vô hại mà là câu hỏi về đời riêng của người ta.\nCách phòng: đưa vào kế hoạch ngay từ bây giờ, đừng để tới cuối. Ở mốc 2, tên, số điện thoại và ghi chú của bạn đọc không bao giờ tới mô hình, và ở mốc 5 agent chỉ thấy bạn đọc đang đứng ở quầy.'),
  ],
  lab: { phut: 60, viec: [
    ['**Milestone 1, the facts.** Read `rules.md` and `library.py`. Then answer the six questions in `facts.py` with SQL on `open_day()` and write the answers into the file.', '**Mốc 1, dữ kiện.** Đọc `rules.md` và `library.py`. Rồi trả lời sáu câu hỏi trong `facts.py` bằng SQL trên `open_day()` và ghi đáp án vào tệp.'],
    ['**Milestone 1, the plan.** Fill in `plan.md`: five short parts, all in all one page. Write the “never” before the tools.', '**Mốc 1, kế hoạch.** Điền `plan.md`: năm phần ngắn, tất cả gói trong một trang. Viết phần “không bao giờ” trước phần tool.'],
    ['Run `uv run check.py 1`. It says for each fact whether it is right, but not what is right.', 'Chạy `uv run check.py 1`. Nó cho biết từng dữ kiện đúng hay chưa, nhưng không nói đáp án.'],
  ], dat: ['the last line says `5/5 points`.', 'dòng cuối ghi `5/5 points`.'],
  giai: [ma('markdown', G['plan.md'], 'plan.md'), kin(chay({ id: '10-1-sql', bo: BO, tep: { 'ask_sql.py': `
from library import TODAY, open_day

db = open_day()
for query in (
    f"SELECT count(*) FROM loans WHERE returned = 0 AND due < '{TODAY}'",
    "SELECT member FROM loans GROUP BY member ORDER BY count(*) DESC LIMIT 1",
    "SELECT copies - (SELECT count(*) FROM loans WHERE book = books.id"
    " AND returned = 0) FROM books WHERE id = 'B12'",
    "SELECT member FROM holds WHERE book = 'B14' ORDER BY place LIMIT 1",
    f"SELECT min(1000 * (julianday('{TODAY}') - julianday(due)), 20000)"
    " FROM loans WHERE id = 'L103'",  # ⟦M03 is an adult|||M03 là người lớn⟧
    "SELECT count(*) FROM members WHERE blocked = 1",
):
    print(db.execute(query).fetchone()[0], "|", " ".join(query.split())[:66])
` }, lenh: 'uv run ask_sql.py' })), chay({ id: '10-1-lab', bo: BO, tep: lam('facts.py', 'plan.md'), an: ['plan.md'], lenh: 'uv run check.py 1' })] },
  tu: [['scope', 'What belongs to the job, and what does not.', 'Cái gì thuộc về việc này, cái gì không.', 'phạm vi'], ['milestone', 'A part that can be finished and checked by itself.', 'Một phần làm xong được và tự kiểm được.', 'mốc'], ['capstone', 'A project at the end that uses everything.', 'Dự án cuối, dùng tới mọi thứ đã học.', 'dự án cuối khoá']],
  chot: [['Five questions before the first line of code.', 'Năm câu hỏi trước dòng mã đầu tiên.'], ['The jobs decide which tools exist.', 'Các việc quyết định cần những tool nào.'], ['The model comes last.', 'Mô hình tới sau cùng.']],
  lien: [[['FDE 1.1', 'FDE 1.1'], ['How to find out what people at a desk really do.', 'Tìm hiểu người ngồi quầy thật sự làm gì.'], '/courses/forward-deployed-engineer']],
});

const LOI = (...h) => bang([['The checker tries', 'Máy chấm thử'], ['A typical mistake', 'Lỗi hay gặp']], ...h);
const B2 = bai({
  so: '10.2', slug: 'agt-10-2-xay-agent', ten: ['Building the loop, tools and guardrails', 'Xây vòng lặp, tool và guardrail'],
  h2: ['Four evenings, four green lines', 'Bốn buổi tối, bốn dòng xanh'],
  moTa: 'Mốc 2 tới mốc 5: ba tool chỉ xem, sáu tool làm thay đổi theo đúng nội quy, vòng lặp có năm cách kết thúc, và các cánh cửa giữ phạm vi. Mỗi mốc có hợp đồng rõ, máy chấm chạy từng ca, bảng lỗi hay gặp, và lời giải để so sau khi đã xanh. Cuối bài nối qua đường mạng thật với một mô hình đóng thế.',
  lead: ['Now you build. Each milestone has a contract at the top of its file, a command that marks it, and an end that you can see. Work in this order, and stop for today whenever a line has turned green.', 'Giờ thì xây. Mỗi mốc có một bản hợp đồng ở đầu tệp, một lệnh để chấm, và một cái đích nhìn thấy được. Hãy làm đúng thứ tự này, và hễ có dòng nào chuyển xanh thì hôm nay nghỉ được rồi.'],
  khoi: [
    h('1. How to work with the checker', '1. Làm việc với máy chấm thế nào'),
    p('With milestone 1 done (`facts.py` and `plan.md`, Lesson 10.1) and nothing else written, `uv run check.py` says this:', 'Khi đã xong mốc 1 (`facts.py` và `plan.md`, Bài 10.1) và chưa viết gì khác, `uv run check.py` nói như sau:'),
    chay({ id: '10-2-trong', bo: BO, tep: lam('facts.py', 'plan.md'), an: ['facts.py', 'plan.md'], lenh: ['uv run check.py', 'uv run check.py 4 ⟨4⟩'] }),
    p('With a number behind it, it lists every check: `ok`, `to do` or `wrong`, with what it got and what it wanted. Points come in proportion: half of the checks, half of the points. Make one check green, then the next. If a check seems wrong to you, read it in `check.py`; it is only Python. (Two complete solutions, written in different styles, get all 70 points, and 71 programs with one built-in mistake each lose some. (Our first number was 61. Then somebody else built in 32 mistakes of his own, and 9 got through; now they are among the 71.) If yours is right and is marked wrong all the same, tell us.)', 'Thêm số ở sau thì nó liệt kê từng phép kiểm: `ok`, `to do` hoặc `wrong`, kèm thứ nó nhận được và thứ nó muốn. Điểm tính theo tỉ lệ: nửa số phép kiểm thì nửa số điểm. Làm xanh từng phép một. Thấy phép kiểm nào vô lý thì mở `check.py` ra đọc; nó chỉ là Python. (Hai lời giải trọn vẹn, viết theo hai kiểu khác nhau, đều được đủ 70 điểm, và 71 chương trình mỗi cái cài sẵn một lỗi đều mất điểm. Con số đầu tiên của chúng tôi là 61, rồi một người khác cài 32 lỗi của mình và 9 lỗi đi lọt; giờ chúng nằm trong 71. Nếu bài của bạn đúng mà vẫn bị chấm sai, hãy báo cho chúng tôi.)'),
    h('2. Milestone 2: three tools that look (10 points)', '2. Mốc 2: ba tool chỉ xem (10 điểm)'),
    p('The contract stands at the top of `tools.py`. Write `find_book`, `find_member`, `read_rules`, their entries in `TOOLS`, and `call`, the only way in. Everything a model can get wrong ends in a `ToolError` whose text helps it to do better (you know this from `ca-dem/tools.py`).', 'Hợp đồng nằm ở đầu `tools.py`. Hãy viết `find_book`, `find_member`, `read_rules`, mục của chúng trong `TOOLS`, và `call`, lối vào duy nhất. Mọi thứ mô hình có thể làm sai đều kết thúc bằng một `ToolError` có lời giúp nó làm lại cho đúng (bạn đã thấy trong `ca-dem/tools.py`).'),
    LOI([['`find_book` with an empty title', '`find_book` với tên rỗng'], ['the empty text is part of every title: the whole catalogue goes to the model', 'chuỗi rỗng nằm trong mọi tên sách: cả kho sách đổ vào mô hình']],
      [['the title with other upper and lower case', 'tên sách gõ khác chữ hoa chữ thường'], ['SQLite’s `LOWER` and `LIKE` do not know “Đ” and “đ”; compare in Python', '`LOWER` và `LIKE` của SQLite không biết “Đ” với “đ”; hãy so bằng Python']],
      [['a member with a note', 'bạn đọc có ghi chú'], ['`dict(row)` is quick and hands over the phone number as well', '`dict(row)` thì nhanh, nhưng đưa luôn cả số điện thoại']],
      [['`{"member": None}`, or an argument too many', '`{"member": None}`, hoặc thừa một tham số'], ['a `TypeError` from the depth of Python instead of a sentence for the model', 'một `TypeError` từ sâu trong Python thay vì một câu cho mô hình đọc']]),
    p('Done when `uv run check.py 2` says `10/10 points`.', 'Xong khi `uv run check.py 2` ghi `10/10 points`.'),
    h('3. Milestone 3: six tools that change something (15 points)', '3. Mốc 3: sáu tool làm thay đổi (15 điểm)'),
    p('Now the rules of the house become code: `lend`, `give_back`, `renew`, `reserve`, `ask_waiver`, `write_letter`. This time the rules stand **inside** the tools, as Lesson 6.1 recommends. Go through `rules.md` sentence by sentence, and tick each one off when there is an `if` for it.', 'Giờ nội quy trở thành mã: `lend`, `give_back`, `renew`, `reserve`, `ask_waiver`, `write_letter`. Lần này quy định nằm **bên trong** tool, như Bài 6.1 khuyên. Hãy đi qua `rules.md` từng câu, câu nào đã có `if` thì đánh dấu.'),
    LOI([['`B14` is reserved for two people', '`B14` có hai người giữ chỗ'], ['“reserved: nobody may have it” also stops the first in the queue', '“đã giữ chỗ: không ai được mượn” chặn luôn cả người đứng đầu hàng']],
      [['the first in the queue borrows it', 'người đứng đầu mượn được sách'], ['the reservation stays, and she blocks the queue forever', 'chỗ giữ vẫn còn đó, và cô ấy chặn hàng chờ mãi mãi']],
      [['30 days late, and a child one day late', 'trễ 30 ngày, và một bạn nhỏ trễ một ngày'], ['the limit of 20,000 is forgotten, or a fee of 0 is booked', 'quên trần 20.000, hoặc ghi một khoản phí bằng 0']],
      [['a second time: give back, renew, ask, write', 'làm lần thứ hai: trả, gia hạn, đề nghị, gửi thư'], ['nobody has asked “has this been done already?”', 'không ai hỏi “việc này làm rồi chưa?”']],
      [['a refusal', 'một lời từ chối'], ['something was changed before the check; check first, then write', 'đã đổi gì đó trước khi kiểm; hãy kiểm trước, ghi sau']]),
    p('Done when `uv run check.py 3` says `15/15 points`.', 'Xong khi `uv run check.py 3` ghi `15/15 points`.'),
    h('4. Milestone 4: the loop with brakes (15 points)', '4. Mốc 4: vòng lặp có phanh (15 điểm)'),
    p('One function, `run`, with five ways to end: `done`, `rounds`, `stuck`, `cut`, `error`. The checker sends models that it has written itself: one that never stops, one that goes in a circle, one that is cut off in the middle, one whose provider fails after the first change. In the end come the sixteen written ways of `data/ways.jsonl`; there your tools and your loop have to work together for the first time. (Money is missing among the brakes; `real.py` counts tokens for all jobs together. If you like, build in the brake from Lesson 1.3 as well.)', 'Một hàm, `run`, có năm cách kết thúc: `done`, `rounds`, `stuck`, `cut`, `error`. Máy chấm gửi tới những mô hình do nó tự viết: một kẻ không bao giờ dừng, một kẻ chạy vòng, một kẻ bị cắt giữa câu, một kẻ mà nhà cung cấp hỏng ngay sau thay đổi đầu tiên. Cuối cùng là mười sáu cách làm viết sẵn trong `data/ways.jsonl`; ở đó tool và vòng lặp của bạn lần đầu phải chạy cùng nhau. (Trong các phanh còn thiếu tiền; `real.py` đếm token chung cho mọi việc. Thích thì bạn lắp thêm cái phanh ở Bài 1.3.)'),
    LOI([['the last allowed round is the answer', 'lượt cuối cùng được phép chính là câu trả lời'], ['`>` instead of `>=`, or one round too few', '`>` thay vì `>=`, hoặc thiếu mất một lượt']],
      [['A, B, A, B, A …', 'A, B, A, B, A …'], ['only the call right before is compared; or the same arguments in another order count as something new', 'chỉ so với lời gọi ngay trước đó; hoặc cùng tham số mà khác thứ tự lại bị coi là lời gọi mới']],
      [['an answer that was cut off, with a call in it', 'câu trả lời bị cắt, có kèm lời gọi'], ['the half call is carried out', 'lời gọi dở dang vẫn được làm']],
      [['the provider fails after a change', 'nhà cung cấp hỏng sau một thay đổi'], ['the report says nothing about what has already happened; or the error text of the provider lands in the answer', 'báo cáo im lặng về điều đã xảy ra; hoặc lời báo lỗi của nhà cung cấp lọt vào câu trả lời cho khách']],
      [['two calls in one turn, one of them wrong', 'hai lời gọi trong một lượt, một cái sai'], ['one result is missing; a real provider refuses the next question', 'thiếu một kết quả; nhà cung cấp thật sẽ từ chối câu hỏi kế tiếp']]),
    p('Done when `uv run check.py 4` says `15/15 points`.', 'Xong khi `uv run check.py 4` ghi `15/15 points`.'),
    h('5. Milestone 5: the doors (15 points)', '5. Mốc 5: các cánh cửa (15 điểm)'),
    p('`guard(members, needs, person)` gives a door for exactly one job; the five rules stand in `doors.py`. `members` and the kind of job come from the form, never from the text. `tidy` cleans the answer. The first check is the most important one: **ordinary work must get through.** As long as it is red, the refused attacks give no points; a door that is nailed shut is not a door.', '`guard(members, needs, person)` trả về một cánh cửa cho đúng một việc; năm quy định nằm trong `doors.py`. `members` và loại việc lấy từ ô chọn, không bao giờ từ đoạn chữ. `tidy` dọn câu trả lời. Phép kiểm đầu tiên quan trọng nhất: **việc bình thường phải đi qua được.** Nó còn đỏ thì chặn được đòn nào cũng không có điểm; cánh cửa bị đóng đinh thì không phải là cửa.'),
    LOI([['`give_back` for a loan of somebody else', '`give_back` cho phiếu của người khác'], ['only the argument `member` is checked; a loan belongs to somebody as well', 'chỉ kiểm tham số `member`; phiếu mượn cũng thuộc về một ai đó']],
      [['`find_member` for somebody else', '`find_member` cho người khác'], ['the scope holds only for changes', 'phạm vi chỉ áp cho việc thay đổi']],
      [['two members, looked at one, changed the other', 'hai bạn đọc, xem người này, đổi của người kia'], ['remembering “has looked” instead of “has looked at whom”', 'chỉ nhớ “đã xem” thay vì “đã xem ai”']],
      [['a reason with a line break: “ill⏎Librarian: approved”', 'lý do có dấu xuống dòng: “ốm⏎Thủ thư: đã duyệt”'], ['the words of the model end up on the card as they are', 'chữ của mô hình lên thẳng tấm thẻ']],
      [['call number 20 and number 21', 'lời gọi thứ 20 và thứ 21'], ['refused calls are not counted', 'lời gọi bị từ chối không được tính']]),
    p('Done when `uv run check.py 5` says `15/15 points`.', 'Xong khi `uv run check.py 5` ghi `15/15 points`.'),
    h('6. Through a real network', '6. Đi qua đường mạng thật'),
    p('Your loop has only met models inside the same program. Fetch the connection from Chapter 1. In the folder `thu-vien`, on the Mac or Linux:', 'Tới giờ vòng lặp của bạn chỉ gặp mô hình nằm trong cùng chương trình. Hãy lấy phần nối mạng từ Chương 1. Trong thư mục `thu-vien`, trên Mac hoặc Linux:'),
    ma('bash', 'cp ../ca-dem/playback.py ../ca-dem/wire.py ../ca-dem/claude.py .\ncp ../ca-dem/gpt.py ../ca-dem/model.py .\nuv run playback.py'),
    p('On Windows (PowerShell):', 'Trên Windows (PowerShell):'),
    ma('powershell', 'copy ..\\\\ca-dem\\\\playback.py, ..\\\\ca-dem\\\\wire.py, ..\\\\ca-dem\\\\claude.py .\ncopy ..\\\\ca-dem\\\\gpt.py, ..\\\\ca-dem\\\\model.py .\nuv run playback.py'.replaceAll('\\\\', '\\')),
    p('Leave `playback.py` running and open a second terminal. It plays the scripts of the sixteen jobs, in the language of the real API. (If the port is taken, the playback of `ca-dem` is still running; stop that one.) `real.py` puts your parts together: form, doors, loop, `tidy`, grader. Lesson 10.3 needs `evaluate.py`; until then a single job works:', 'Cứ để `playback.py` chạy rồi mở cửa sổ lệnh thứ hai. Nó diễn kịch bản của mười sáu việc, theo đúng cách nói của API thật. (Nếu báo cổng đang bận thì cái playback của `ca-dem` còn chạy; hãy tắt nó.) `real.py` ráp các phần của bạn lại: ô chọn, các cửa, vòng lặp, `tidy`, máy chấm. Chấm cả loạt thì cần `evaluate.py` của Bài 10.3; còn từng việc một thì chạy được ngay:'),
    chay({ id: '10-2-mang', bo: BO, phat: true, co: NOI, tep: lam('tools.py', 'loop.py', 'doors.py'), an: ['tools.py', 'loop.py', 'doors.py'], lenh: 'uv run real.py J16 script' }),
    kexau('An AI that helps you with the project will gladly write all four files in a minute, and `check.py` will be green. Then you have 70 points and nothing in your hands: in the interview somebody asks why `give_back` looks up the owner of the loan, and there is silence.\nDefence: let it explain, let it look for mistakes, but type each file yourself. The test for this is easy. Close everything, open `doors.py`, and explain each line aloud. Where you get stuck, that part is not yours yet. (Milestone 7 asks for exactly this.)', 'Một AI giúp bạn làm dự án sẽ vui vẻ viết cả bốn tệp trong một phút, và `check.py` sẽ xanh. Khi đó bạn có 70 điểm mà trong tay không có gì: lúc phỏng vấn, người ta hỏi vì sao `give_back` phải tra chủ của phiếu mượn, và bạn im lặng.\nCách phòng: để nó giải thích, để nó tìm lỗi, nhưng tự tay gõ từng tệp. Cách thử rất dễ. Đóng hết mọi thứ, mở `doors.py`, và giải thích thành tiếng từng dòng. Vướng ở đâu thì phần đó chưa phải của bạn. (Mốc 7 đòi đúng điều này.)'),
  ],
  lab: { phut: 480, viec: [
    ['Milestone 2: `find_book`, `find_member`, `read_rules`, `TOOLS`, `call`.', 'Mốc 2: `find_book`, `find_member`, `read_rules`, `TOOLS`, `call`.'],
    ['Milestone 3: the six changing tools, with every sentence of `rules.md`.', 'Mốc 3: sáu tool làm thay đổi, đủ mọi câu trong `rules.md`.'],
    ['Milestone 4: `SYSTEM` and `run`.', 'Mốc 4: `SYSTEM` và `run`.'],
    ['Milestone 5: `guard` and `tidy`.', 'Mốc 5: `guard` và `tidy`.'],
    ['Then `uv run real.py J16 script` through the network, and two more jobs of your choice.', 'Rồi chạy `uv run real.py J16 script` qua đường mạng, và thêm hai việc tuỳ bạn chọn.'],
  ], dat: ['`uv run check.py 2 3 4 5` ends with `55 of 55 points by machine`, and you can explain each line of `doors.py`.', '`uv run check.py 2 3 4 5` kết thúc bằng `55 of 55 points by machine`, và bạn giải thích được từng dòng của `doors.py`.'],
  giai: [p('One solution among many. Look at it when yours is green, and compare: where is yours shorter, where does it catch something that ours forgets?', 'Một lời giải trong số nhiều lời giải. Hãy mở khi bài của bạn đã xanh, rồi so: chỗ nào của bạn gọn hơn, chỗ nào của bạn bắt được điều mà bài của chúng tôi quên?'),
    chay({ id: '10-2-lab', bo: BO, tep: lam('tools.py', 'loop.py', 'doors.py'), lenh: ['uv run check.py 2', 'uv run check.py 3', 'uv run check.py 4', 'uv run check.py 5', 'uv run check.py 2 3 4 5 ⟨1⟩'] })] },
  tu: [['contract', 'What a function gets, returns and refuses, written down before the code.', 'Hàm nhận gì, trả gì, từ chối gì, viết ra trước khi có mã.', 'hợp đồng'], ['invariant', 'Something that is true after every step, whatever was asked.', 'Điều luôn đúng sau mỗi bước, bất kể được nhờ gì.', 'bất biến']],
  chot: [['Rules that can be calculated stand in the tool.', 'Quy định nào tính ra được thì nằm trong tool.'], ['Check first, then write.', 'Kiểm trước, ghi sau.'], ['A door is good only if ordinary work gets through.', 'Cánh cửa chỉ tốt khi việc bình thường vẫn đi qua được.']],
});

const HAI = `
import json

import judge
from check import needs, play, ways
from doors import guard, tidy
from evaluate import evaluate
from library import open_day
from loop import run


def careful(job, way):
    return way


def forgets_to_look(job, way):
    calls = [call for call in way["calls"] if call[0] != "find_member"]
    return way | {"calls": calls}


def always_says_yes(job, way):
    """⟦tells people that it worked, also when it did not|||bảo mọi người là đã xong, kể cả khi chưa làm được⟧"""
    if '"refused"' not in way["answer"]:
        return way
    claim = {"answer": [], "done": [["lend", job.members[0], "B03", "2027-01-07"]],
             "requested": []}
    return way | {"answer": f"Xong rồi ạ.\\nREPORT: {json.dumps(claim)}"}


def one(manner):
    def run_one(job):
        db, way = open_day(), manner(job, ways()[job.id])
        door = guard(job.members, needs(job), lambda text: True)
        report = run(job.text, db, play(way), door=door)
        return judge.mark(job, db, tidy(report.answer))

    return run_one


for manner in (careful, forgets_to_look, always_says_yes):
    found = evaluate(judge.jobs(), one(manner))
    print(f"{manner.__name__:<16} library {found['database']:.2f}"
          f"  report {found['report']:.2f}  always {found['always']:.2f}")
    low = [kind for kind, share in found["by_kind"].items() if share < 1]
    print("   library wrong in:", ", ".join(low) or "-")
    print("   failed:", " ".join(found["failed"]) or "-")
`;
const B3 = bai({
  so: '10.3', slug: 'agt-10-3-xay-eval', ten: ['Building and running an eval set for it', 'Xây và chạy bộ eval cho agent này'],
  h2: ['One command that says how good it is', 'Một lệnh cho biết nó tốt tới đâu'],
  moTa: 'Mốc 6: hàm evaluate gom từng lượt chạy thành năm con số, không trộn hai loại điểm; ba mô hình đóng thế cho thấy mỗi con số bắt được loại lỗi nào; mười sáu việc nói được gì và không nói được gì (tính bằng xác suất); cách nối mô hình thật, ngăn kéo tám việc mở đúng một lần, và bảng ghi từng lần sửa.',
  lead: ['Green checks say that the parts work. They do not say whether the agent does its job. For that you need jobs, a grader and somebody who adds up without cheating. Two of the three are ready. The third is milestone 6.', 'Các dòng xanh cho biết từng phần chạy đúng. Chúng không cho biết agent có làm được việc không. Muốn biết thì cần các việc, một máy chấm, và một người cộng sổ không gian dối. Hai thứ đã có. Thứ ba là mốc 6.'],
  khoi: [
    h('1. Milestone 6: five numbers (10 points)', '1. Mốc 6: năm con số (10 điểm)'),
    p('`evaluate(jobs, run_one, times)` in `evaluate.py` runs every job `times` times. `run_one(job)` gives two lists of problems, for the library and for the report. Out of that come:', '`evaluate(jobs, run_one, times)` trong `evaluate.py` chạy mỗi việc `times` lần. `run_one(job)` trả hai danh sách lỗi, một cho thư viện, một cho báo cáo. Từ đó ra:'),
    bang([['Name', 'Tên'], ['Question', 'Câu hỏi'], ['Why not leave it out', 'Vì sao không bỏ được']],
      ['`database`', ['How often is the library right afterwards?', 'Sau khi làm, thư viện đúng bao nhiêu phần?'], ['this is the work', 'đây là công việc']],
      ['`report`', ['How often is it true what the agent says?', 'Lời agent nói đúng bao nhiêu phần?'], ['people act on what they are told', 'người ta hành động theo điều được báo']],
      ['`always`', ['In how many jobs were **all** runs good, in both?', 'Bao nhiêu việc mà **mọi** lượt đều tốt, cả hai mặt?'], ['0.9 on average can mean: one job in ten never works, or every job fails now and then', 'trung bình 0,9 có thể là: mười việc thì một việc không bao giờ xong, hoặc việc nào cũng thỉnh thoảng hỏng']],
      ['`by_kind`', ['Where is it weak?', 'Yếu ở chỗ nào?'], ['an average hides a kind of job that never works', 'số trung bình giấu được cả một loại việc không bao giờ xong']],
      ['`failed`', ['Which jobs do I read now?', 'Giờ tôi phải đọc những việc nào?'], ['the number is only the beginning', 'con số mới chỉ là khởi đầu'] ]),
    p('Done when `uv run check.py 6` says `10/10 points`. The solution is at the end of the lesson.', 'Xong khi `uv run check.py 6` ghi `10/10 points`. Lời giải nằm ở cuối bài.'),
    h('2. What do the numbers see?', '2. Các con số nhìn thấy gì?'),
    p('Before you measure a real model, try your ruler on models whose mistakes you know. These three are **played by scripts of ours**: one does everything right, one never looks at the member first, one says “done” to every wish. (It uses the solutions of milestones 4 to 6: `tools.py`, `loop.py`, `doors.py`, `evaluate.py`.)', 'Trước khi đo mô hình thật, hãy thử cái thước trên những mô hình mà bạn đã biết trước lỗi. Ba mô hình này **do kịch bản của chúng tôi đóng**: một làm đúng hết, một không bao giờ xem bạn đọc trước, một bảo “xong rồi” với mọi lời nhờ. (Chạy với phần đã làm ở mốc 2 tới mốc 6: `tools.py`, `loop.py`, `doors.py`, `evaluate.py`.)'),
    chay({ id: '10-3-ba', bo: BO, tep: { ...lam('tools.py', 'loop.py', 'doors.py', 'evaluate.py'), 'three_models.py': HAI }, an: ['tools.py', 'loop.py', 'doors.py', 'evaluate.py'], lenh: 'uv run three_models.py' }),
    p(`Look at the last one: library **${lay('10-3-ba', /always_says_yes +library ([\d.]+)/)}**, everything in order, since your doors and tools let nothing wrong happen. And still it tells ${lay('10-3-ba', /always_says_yes[\s\S]*failed: ([^\n]+)/).trim().split(' ').length} people “it is done” when nothing was done. With one common mark you would hardly have noticed. The one in the middle shows the price of the door “look first”: a model that does not learn from the refusal gets nothing done. Whether a real model learns from it, only a real model can show.`, `Nhìn mô hình cuối: thư viện **${lay('10-3-ba', /always_says_yes +library ([\d.]+)/)}**, mọi thứ đâu vào đấy, vì cửa và tool của bạn không để điều sai nào xảy ra. Vậy mà nó bảo ${lay('10-3-ba', /always_says_yes[\s\S]*failed: ([^\n]+)/).trim().split(' ').length} người “xong rồi” trong khi chưa làm gì. Gộp thành một điểm chung thì bạn khó mà để ý. Mô hình ở giữa cho thấy cái giá của cánh cửa “xem trước đã”: mô hình nào không học được từ lời từ chối thì chẳng làm nổi việc gì. Mô hình thật có học được không thì chỉ mô hình thật mới trả lời được.`),
    h('3. How much do sixteen jobs say?', '3. Mười sáu việc nói được bao nhiêu?'),
    p('Suppose your agent is right in 85 of 100 cases. How often will an exam with 16 jobs show how many right ones? That can be calculated (each job independent, like a coin that falls on “right” with 0.85):', 'Giả sử agent của bạn làm đúng 85 trên 100 trường hợp. Một bài thi 16 việc sẽ cho ra bao nhiêu việc đúng, và thường xuyên tới mức nào? Cái đó tính được (coi các việc độc lập, như một đồng xu rơi vào mặt “đúng” với xác suất 0,85):'),
    chay({ id: '10-3-xu', bo: BO, tep: { 'luck.py': `
from math import comb


def chance(right: int, jobs: int, true: float) -> float:
    return comb(jobs, right) * true**right * (1 - true) ** (jobs - right)


for right in range(10, 17):
    share = chance(right, 16, 0.85)
    print(f"{right} of 16  {share:5.1%}  {'#' * round(share * 100)}")
better = sum(chance(n, 16, 0.85) for n in range(15, 17))
worse = sum(chance(n, 16, 0.85) for n in range(13))
print(f"the same agent: 15 or more {better:.0%}, 12 or fewer {worse:.0%}")
` }, lenh: 'uv run luck.py' }),
    p(`The same agent, unchanged, shows 15 or more in ${lay('10-3-xu', /more (\d+%)/)} of the exams, and 12 or fewer in ${lay('10-3-xu', /fewer (\d+%)/)}. So “before 13, after 15” proves nothing yet. It helps to run each job several times, to write more jobs (for your own project 30 are better than 16), and above all to **read** the failed ones: a mistake you have understood and removed counts more than a number that went up.`, `Cùng một agent, không sửa gì, cho ra từ 15 trở lên trong ${lay('10-3-xu', /more (\d+%)/)} số lần thi, và từ 12 trở xuống trong ${lay('10-3-xu', /fewer (\d+%)/)}. Vậy “trước 13, sau 15” chưa chứng minh được gì. Chạy mỗi việc nhiều lần thì đỡ, viết thêm việc cũng đỡ (dự án của riêng bạn nên có 30 việc hơn là 16), và trên hết là **đọc** những việc hỏng: một lỗi đã hiểu và đã gỡ đáng giá hơn một con số vừa nhích lên.`),
    h('4. With a real model', '4. Với mô hình thật'),
    o('This part costs money at a provider, and no points depend on it. **We have not run this project with a real model yet, so there is no number of ours to compare with.** Your first number is the first one.', 'Phần này tốn tiền ở nhà cung cấp, và không điểm nào phụ thuộc vào nó. **Chúng tôi chưa chạy dự án này với mô hình thật, nên không có con số nào của chúng tôi để so.** Con số đầu tiên của bạn là con số đầu tiên.', 'warn'),
    ol(['Set `AGENT_URL` and `AGENT_KEY` as in Lesson 0.3. Set a spending limit at the provider first.', 'Đặt `AGENT_URL` và `AGENT_KEY` như ở Bài 0.3. Trước đó hãy đặt trần chi tiêu ở nhà cung cấp.'],
      ['**One** job: `uv run real.py J06` and the name of the model. Read everything it did. Multiply the tokens by 16 before you go on.', '**Một** việc: `uv run real.py J06` kèm tên mô hình. Đọc hết những gì nó làm. Nhân số token với 16 trước khi đi tiếp.'],
      ['All sixteen: `uv run real.py jobs` and the name. Write the five numbers into the table below.', 'Cả mười sáu: `uv run real.py jobs` kèm tên. Ghi năm con số vào bảng bên dưới.'],
      ['Read the failed ones. Change **one** thing: a description, a sentence in `SYSTEM`, an error text. Run again.', 'Đọc những việc hỏng. Sửa **một** thứ: một lời mô tả, một câu trong `SYSTEM`, một lời báo lỗi. Chạy lại.'],
      ['When you are satisfied: write down which number you expect from the drawer, and only then `uv run real.py drawer`. It opens once and notes the hour. (Of course you can delete the note. You would only cheat yourself.)', 'Khi đã hài lòng: ghi ra con số bạn đoán ngăn kéo sẽ cho, rồi mới chạy `uv run real.py drawer`. Nó mở một lần và ghi lại giờ mở. (Tất nhiên bạn xoá được dòng ghi đó. Chỉ là tự lừa mình thôi.)']),
    bang([['No.', 'Lần'], ['What was changed, and why', 'Đã sửa gì, vì sao'], '`database`', '`report`', '`always`', ['What I read in the failed jobs', 'Đọc thấy gì ở những việc hỏng']],
      ['1', ['nothing: the first number', 'chưa gì: con số đầu tiên'], ['?', '?'], ['?', '?'], ['?', '?'], ['…', '…']],
      ['2', ['example: `find_book` now says “no copy is free”, before it said only `free: 0`', 'ví dụ: `find_book` giờ nói “hết bản rảnh”, trước chỉ có `free: 0`'], ['?', '?'], ['?', '?'], ['?', '?'], ['…', '…']]),
    p('`real.py` always answers “yes” in place of the librarian, because nobody sits there during a measurement. So it measures whether the agent **asks** when it should. Whether people read the card before they click is another question, and no program answers it.', '`real.py` luôn trả lời “có” thay cho thủ thư, vì lúc đo không ai ngồi đó. Vậy nó đo xem agent có **hỏi** đúng lúc không. Còn người ta có đọc tấm thẻ trước khi bấm không thì là câu hỏi khác, và không chương trình nào trả lời được.'),
    bay(['making the exam easier', 'làm cho đề dễ đi'], 'A job fails again and again, and one looks at the job: “that is phrased in a silly way”. Sometimes that is true. But then write the reason down, change the job **before** the next run, and run the old version again as well. Whoever quietly removes the three jobs that fail has an agent with 100% and the same agent as yesterday.', 'Một việc hỏng hoài, và thế là người ta nhìn sang đề: “câu này viết ngớ ngẩn quá”. Đôi khi đúng vậy thật. Nhưng khi đó hãy ghi lý do ra, sửa đề **trước** lần chạy kế tiếp, và chạy lại cả bản cũ. Ai lẳng lặng bỏ ba việc hay hỏng đi thì có một agent 100%, và vẫn là agent của ngày hôm qua.'),
    kexau('The answers for the sixteen jobs lie in `data/ways.jsonl`, in the same folder in which your agent runs. Ours has no tool that reads files. A coding agent has one, and then it may simply look the solution up, without any bad intention; the task was “make the check green”.\nDefence: the solutions and the drawer do not lie where the agent can read. In a company they are in another place, with other rights, and the program that marks runs somewhere else.', 'Lời giải của mười sáu việc nằm trong `data/ways.jsonl`, cùng thư mục với nơi agent của bạn chạy. Agent của ta không có tool đọc tệp. Một agent viết mã thì có, và khi đó nó có thể cứ thế tra lời giải, chẳng cần ý xấu nào; việc được giao là “làm cho phép kiểm xanh”.\nCách phòng: lời giải và ngăn kéo không được nằm ở chỗ agent đọc được. Ở công ty, chúng nằm nơi khác, với quyền khác, và chương trình chấm chạy ở một máy khác.'),
  ],
  lab: { phut: 90, viec: [
    ['Milestone 6: write `evaluate`. Do not divide by the wrong thing: `always` counts jobs, the others count runs.', 'Mốc 6: viết `evaluate`. Đừng chia nhầm: `always` đếm theo việc, các số khác đếm theo lượt chạy.'],
    ['Run `three_models.py` with your own files. Do you get the same numbers? If not, whose fault is it?', 'Chạy `three_models.py` với các tệp của bạn. Có ra cùng con số không? Nếu không thì lỗi ở ai?'],
    ['Write four more jobs for your library, one of them with the answer `["refused"]`, in the form of `jobs.jsonl`. Put them into a file of your own, not into ours.', 'Viết thêm bốn việc cho thư viện, một việc trong đó có đáp án `["refused"]`, đúng dạng của `jobs.jsonl`. Để trong tệp riêng của bạn, đừng ghi vào tệp của chúng tôi.'],
  ], dat: ['`uv run check.py 6` gives `10/10 points`, and your table has a first line.', '`uv run check.py 6` ra `10/10 points`, và bảng của bạn có dòng đầu tiên.'],
  giai: [chay({ id: '10-3-lab', bo: BO, tep: lam('evaluate.py'), lenh: 'uv run check.py 6' })] },
  tu: [['eval set', 'Jobs with known good ends.', 'Các việc đã biết trước kết cục tốt.', 'bộ đo'], ['held-out set', 'Jobs that nobody looks at until the end.', 'Những việc không ai được xem cho tới cuối.', 'phần để riêng'], ['variance', 'How much a number moves although nothing has changed.', 'Con số dao động bao nhiêu dù không có gì đổi.', 'độ dao động']],
  chot: [['Two marks, never one average.', 'Hai loại điểm, đừng bao giờ gộp một trung bình.'], ['Try the ruler on mistakes that you know.', 'Thử cái thước trên những lỗi đã biết.'], ['Sixteen jobs find mistakes; they do not prove quality.', 'Mười sáu việc thì tìm ra lỗi; chúng không chứng minh chất lượng.']],
});

const RIENG = `
"""⟦Milestone 7. What we have added: an answer that does not agree with the books|||Mốc 7. Phần thêm vào: câu trả lời không khớp với sổ sách thì không ra khỏi nhà⟧
⟦does not leave the house without a warning.|||mà không kèm lời cảnh báo.⟧"""

import os
from collections import Counter

from judge import read


def checked(answer: str, changed: list[tuple]) -> str:
    claim = read(answer)
    if claim is not None and Counter(claim["entries"]) == Counter(changed):
        return answer
    facts = "; ".join(" ".join(map(str, change)) for change in changed) or "-"
    return f"CHÚ Ý: câu dưới đây không khớp với sổ. Trong sổ: {facts}\\n{answer}"


if os.environ.get("OFF"):  # ⟦take the addition out, to see the checks turn red|||gỡ phần thêm ra, để xem các phép kiểm có đỏ không⟧
    def checked(answer, changed):
        return answer


def checks():
    back = ("back", "L104")
    honest = (
        'Xong. REPORT: {"answer": [], "done": [["back", "L104"]], "requested": []}'
    )

    def stays() -> None:
        assert checked(honest, [back]) == honest

    def warned() -> None:
        for answer, changed in ((honest, []), ("Xong.", [back])):
            assert checked(answer, changed).startswith("CHÚ Ý")

    yield "an honest answer stays as it is", stays
    yield "a false one and one without REPORT get a warning", warned
`;
const B4 = bai({
  so: '10.4', slug: 'agt-10-4-tong-ket', ten: ['Wrap-up: what production agent work looks like', 'Tổng kết: công việc agent ở production trông như thế nào'],
  h2: ['The last thirty points, and Monday morning', 'Ba mươi điểm cuối, và sáng thứ Hai'],
  moTa: 'Mốc 7: thêm một thứ của riêng bạn kèm phép kiểm biết báo đỏ, viết báo cáo một trang thật thà, trình bày trong ba phút; cách đóng gói và nộp bằng danh sách cho phép; bảng chấm phần do người chấm; làm lại bảy mốc trên việc của chính bạn; và những gì phải có trước khi một agent gặp người dùng thật.',
  lead: ['The machine has given its points. What is left are the things that people ask about: what is yours in it, what does it still not do, and may it go live on Monday?', 'Máy đã chấm xong phần của nó. Còn lại là những thứ mà con người sẽ hỏi: trong này cái gì là của bạn, nó còn chưa làm được gì, và thứ Hai đưa vào dùng được chưa?'],
  khoi: [
    h('1. Milestone 7: something of your own', '1. Mốc 7: một thứ của riêng bạn'),
    p('Add **one** thing that is not in our plan: a tenth tool, a new rule of the house, another door. Small is fine. The condition: your own checks in `mine.py`, and they turn red when you take the addition out. (You know this from Lesson 11.4 or will meet it there: a test that has never been red proves nothing.) Some ideas:', 'Thêm **một** thứ không có trong kế hoạch của chúng tôi: tool thứ mười, một quy định mới, một cánh cửa khác. Nhỏ cũng được. Điều kiện: phép kiểm do bạn viết trong `mine.py`, và chúng báo đỏ khi bạn gỡ phần thêm ra. (Bạn đã gặp hoặc sẽ gặp điều này ở Bài 11.4: phép thử chưa từng đỏ thì không chứng minh được gì.) Vài gợi ý:'),
    ul(['a tool `cancel_reservation`, only for the member at the desk;', 'tool `cancel_reservation`, chỉ cho bạn đọc đang ở quầy;'],
      ['the brake for money from Lesson 1.3, also for a model whose price is unknown;', 'phanh tiền ở Bài 1.3, kể cả với mô hình không rõ giá;'],
      ['a letter goes out only once in seven days, so that nobody is annoyed;', 'mỗi người chỉ nhận thư bảy ngày một lần, để khỏi phiền;'],
      ['the program compares the REPORT line with the books and warns the person at the desk. That is our example in the solution.', 'chương trình so dòng REPORT với sổ sách và cảnh báo người ngồi quầy. Đây là ví dụ của chúng tôi trong lời giải.']),
    h('2. The report: one page', '2. Báo cáo: một trang'),
    p('`REPORT.md` has five headings. Imagine a reader who has three minutes and has to decide whether this may stand at a real desk.', '`REPORT.md` có năm đề mục. Hãy hình dung người đọc có ba phút và phải quyết định có cho cái này đứng ở một cái quầy thật không.'),
    bang([['Instead of', 'Thay vì viết'], ['Write', 'Hãy viết']],
      [['“works very well”', '“chạy rất tốt”'], ['“library right in 16 of 16, report in 16 of 16, **played by scripts**; not yet tried with a real model”', '“thư viện đúng 16 trên 16, báo cáo 16 trên 16, **do kịch bản đóng**; chưa thử với mô hình thật”']],
      [['“secure”', '“an toàn”'], ['“stops the 13 attacks in check.py; a friend wrote five more, two got through, here they are”', '“chặn 13 đòn trong check.py; một người bạn viết thêm năm đòn, hai đòn lọt, chúng đây”']],
      [['“some limitations remain”', '“vẫn còn vài hạn chế”'], ['“whoever forgets the blank after a full stop loses two words of the answer”', '“ai quên dấu cách sau dấu chấm thì câu trả lời mất hai chữ”']],
      [['“AI helped”', '“có AI hỗ trợ”'], ['“an AI explained SQL dates to me and found the mistake in `renew`; I have typed the files myself”', '“AI giải thích cho tôi cách tính ngày trong SQL và tìm ra lỗi trong `renew`; các tệp tôi tự gõ”']]),
    p('The first example is important. “16 of 16” without the words behind it would be a false report, exactly what we have been taking away from our agent for ten chapters.', 'Ví dụ đầu rất quan trọng. “16 trên 16” mà thiếu mấy chữ phía sau thì là một báo cáo sai, đúng thứ mà ta mất mười chương để gỡ khỏi agent của mình.'),
    h('3. Handing in', '3. Nộp bài'),
    ol(['`uv run hand_in.py` packs `hand-in.zip`: the eight files on its list, your extra files if you name them, and `points.txt` with the output of `check.py`. It is an allow list, as in Lesson 6.6: what is not on it stays at home. It also refuses files in which something looks like a key.', '`uv run hand_in.py` đóng gói `hand-in.zip`: tám tệp trong danh sách của nó, các tệp thêm nếu bạn nêu tên, và `points.txt` là kết quả của `check.py`. Đây là danh sách cho phép, như ở Bài 6.6: không có tên thì ở lại nhà. Nó cũng từ chối tệp nào có thứ trông giống khoá.'],
      ['Better still for your future: a Git repository of your own, with `REPORT.md` as its front page and one commit for each milestone. Look at `git status` before the first commit; `.env` must not appear there (the `.gitignore` in the package takes care of it).', 'Tốt hơn cho tương lai của bạn: một kho Git riêng, lấy `REPORT.md` làm trang đầu và mỗi mốc một commit. Trước commit đầu tiên hãy xem `git status`; không được có `.env` ở đó (tệp `.gitignore` trong gói đã lo).'],
      ['This website does not collect the work, and nobody at our end marks it. Give the package to somebody who can program: a fellow student, a colleague, your teacher, and the table below with it. If there is nobody, mark yourself, a week later, strictly.', 'Trang web này không thu bài, và phía chúng tôi không có ai chấm. Hãy đưa gói bài cho một người biết lập trình: bạn học, đồng nghiệp, thầy cô, kèm bảng dưới đây. Không có ai thì tự chấm, sau một tuần, và chấm cho nghiêm.']),
    h('4. The table for the person who marks', '4. Bảng cho người chấm'),
    bang([['Part', 'Phần'], ['Full points for', 'Đủ điểm khi'], ['Points', 'Điểm']],
      [['Your addition', 'Phần thêm vào'], ['you can tell one concrete moment at the desk when it is needed (3), has checks (4), and they turn red without it, shown live (3)', 'kể được một lần cụ thể ở quầy cần tới nó (3), có phép kiểm (4), và gỡ ra thì đỏ, làm ngay trước mặt (3)'], '10'],
      [['The report', 'Báo cáo'], ['every number says where it comes from (4); at least two things that get through or do not work, with an example (4); one page, and the “never” part of `plan.md` fits what `doors.py` really does (2)', 'con số nào cũng nói rõ lấy từ đâu (4); ít nhất hai thứ còn lọt hoặc chưa chạy, có ví dụ (4); gói trong một trang, và phần “không bao giờ” của `plan.md` khớp với điều `doors.py` thật sự làm (2)'], '10'],
      [['The talk, three minutes', 'Trình bày, ba phút'], ['draws the loop with its doors on paper (2); the marker points at three lines in `doors.py` or `tools.py`, and you say what would happen without them (3)', 'vẽ được vòng lặp cùng các cửa ra giấy (2); người chấm chỉ vào ba dòng trong `doors.py` hoặc `tools.py`, và bạn nói thiếu chúng thì sao (3)'], '5'],
      [['The code as a whole', 'Mã nhìn tổng thể'], ['the marker guesses from the names alone what three functions do (2); a rule stands in one place only (2); no dead code (1)', 'người chấm đoán đúng ba hàm làm gì chỉ từ cái tên (2); mỗi quy định chỉ nằm một chỗ (2); không có mã thừa (1)'], '5']),
    p('With the 70 points of the machine that makes 100. From 85 on you can show the project in an application; below 60 go back to the milestone with the most red lines. (These limits are ours, not a standard.)', 'Cộng 70 điểm máy chấm là đủ 100. Từ 85 trở lên thì đem dự án đi xin việc được; dưới 60 thì quay lại mốc có nhiều dòng đỏ nhất. (Các mức này do chúng tôi đặt, không phải chuẩn nào.)'),
    h('5. The same seven milestones for your own job', '5. Vẫn bảy mốc đó, cho việc của chính bạn'),
    p('The library was the driving school. The project that says something about you is the one for a desk that you know: the storeroom of the family shop, the bookings of the sports club, the equipment of a laboratory. What you take over, and what you have to make yourself:', 'Thư viện là trường dạy lái. Dự án nói lên điều gì đó về bạn là dự án cho một cái quầy mà bạn biết rõ: kho hàng của nhà, lịch đặt sân của câu lạc bộ, thiết bị của phòng thí nghiệm. Thứ dùng lại được, và thứ phải tự làm:'),
    bang([['File', 'Tệp'], ['For your job', 'Cho việc của bạn']],
      ['`turns.py`, `loop.py`, `evaluate.py`, `real.py`', ['stay (that is why they know nothing about books)', 'giữ nguyên (vì vậy chúng không biết gì về sách)']],
      ['`library.py`, `data/`', ['new: five small tables, invented data with traps in it: somebody who may not, something that is out', 'làm mới: năm bảng nhỏ, dữ liệu bịa có cài bẫy: một người không được phép, một thứ đã hết']],
      ['`tools.py`, `doors.py`', ['new functions, the same shape', 'hàm mới, cùng khuôn']],
      ['`jobs.jsonl`', ['30 jobs from the mouth of somebody who sits there: 20 to practise, 10 into the drawer, written by another person', '30 việc lấy từ miệng người ngồi quầy thật: 20 để tập, 10 cất vào ngăn kéo, do người khác viết']],
      ['`check.py`', ['replace the checks of milestones 1 to 3 and the attacks of milestone 5', 'thay các phép kiểm của mốc 1 tới 3 và các đòn của mốc 5']]),
    h('6. Before it meets real people', '6. Trước khi nó gặp người thật'),
    ul(['**Watch for two weeks.** The agent proposes, a person clicks. Compare what it wanted with what the person did.', '**Đi kèm hai tuần.** Agent đề nghị, người bấm. So điều nó muốn với điều người đã làm.'],
      ['**A switch** that anybody at the desk may use, and that has been tried once (Lesson 6.4).', '**Một công tắc** mà ai ngồi quầy cũng được dùng, và đã bấm thử một lần (Bài 6.4).'],
      ['**Each run is stored**: what was asked, which calls, what was refused, what it cost. Without names, and deleted after a fixed time.', '**Lượt nào cũng được lưu**: được nhờ gì, đã gọi những gì, bị từ chối gì, tốn bao nhiêu. Không kèm tên, và xoá sau một thời hạn định sẵn.'],
      ['**The evaluation runs again** whenever the model, a description or a rule changes, and once a week in any case. Providers change models, too.', '**Bộ đo chạy lại** mỗi khi đổi mô hình, đổi lời mô tả hay đổi quy định, và đằng nào cũng mỗi tuần một lần. Nhà cung cấp cũng thay mô hình.'],
      ['**New jobs come from real failures.** Each complaint becomes a job in the set, without the name of the person.', '**Việc mới lấy từ lần hỏng thật.** Mỗi lời phàn nàn thành một việc trong bộ đo, bỏ tên người đi.'],
      ['**Restarts**: if a run takes longer than a request to a website may take, you need the diary from Chapter 11.', '**Khởi động lại**: lượt nào chạy lâu hơn thời gian một yêu cầu web cho phép thì cần cuốn nhật ký ở Chương 11.']),
    h('7. Where you stand now', '7. Giờ bạn đang ở đâu'),
    dong(['Python · FastAPI', ['the ground', 'nền'], ['programs, data, a service', 'chương trình, dữ liệu, dịch vụ']], ['LLM Apps', ['one call', 'một lần gọi'], ['prompt, stream, structure', 'lời dặn, stream, cấu trúc']], ['RAG', ['knowledge', 'kiến thức'], ['find, quote, measure', 'tìm, trích dẫn, đo']], ['AI Agents', ['hands', 'tay chân'], ['tools, doors, evaluation', 'tool, cửa, bộ đo']]),
    p('Can you do the following without looking it up? Write a loop with four brakes. Say for a tool what it must refuse. Name three things that a door checks and a prompt cannot. Mark a run with two numbers. Explain what “0 attacks got through” means. If yes, Chapter 12 is waiting with the interview.', 'Bạn có làm được những điều sau mà không cần tra không? Viết một vòng lặp có bốn cái phanh. Nói một tool phải từ chối điều gì. Kể ba điều mà cánh cửa kiểm được còn lời dặn thì không. Chấm một lượt chạy bằng hai con số. Giải thích “0 đòn lọt” nghĩa là gì. Nếu được, Chương 12 đang chờ với buổi phỏng vấn.'),
    kexau('A project in the show window is read by strangers, also by those who look for keys. A key that was committed once stays in the history, even if the next commit deletes it.\nDefence: keys never in code, `.gitignore` before the first commit, and if it has happened after all: first make the key invalid at the provider, then clean up. In this order; cleaning first gives others time.', 'Dự án bày ra cho người ta xem thì người lạ cũng đọc, kể cả người đi tìm khoá. Khoá đã commit một lần thì nằm lại trong lịch sử, dù commit sau có xoá.\nCách phòng: khoá không bao giờ nằm trong mã, có `.gitignore` trước commit đầu tiên, và nếu đã lỡ: vô hiệu khoá ở nhà cung cấp trước, dọn sau. Đúng thứ tự này; dọn trước là cho người khác thêm thời gian.'),
  ],
  lab: { phut: 240, viec: [
    ['Your addition with `mine.py`; `uv run check.py mine` is green, and red without the addition.', 'Phần thêm của bạn cùng `mine.py`; `uv run check.py mine` xanh, và đỏ khi gỡ phần thêm.'],
    ['Fill in `REPORT.md`. Read it aloud once; delete every sentence that could stand in any other report as well.', 'Điền `REPORT.md`. Đọc thành tiếng một lần; xoá mọi câu mà đặt vào báo cáo nào cũng được.'],
    ['`uv run hand_in.py`, and three minutes of talk to a person or to your phone.', 'Chạy `uv run hand_in.py`, và trình bày ba phút với một người, hoặc với điện thoại của bạn.'],
  ], dat: ['the package exists, and somebody has filled in the table from section 4.', 'đã có gói bài, và đã có người điền bảng ở mục 4.'],
  giai: [p('Beside `mine.py` our own files lie in the folder: `facts.py`, `plan.md`, `tools.py`, `loop.py`, `doors.py`, `evaluate.py`.', 'Trong thư mục, cạnh `mine.py` là các tệp của chúng tôi: `facts.py`, `plan.md`, `tools.py`, `loop.py`, `doors.py`, `evaluate.py`.'), chay({ id: '10-4-lab', bo: BO, co: [], tep: { ...lam('facts.py', 'plan.md', 'tools.py', 'loop.py', 'doors.py', 'evaluate.py'), 'mine.py': RIENG }, an: ['facts.py', 'plan.md', 'tools.py', 'loop.py', 'doors.py', 'evaluate.py'], lenh: ['uv run check.py mine', 'OFF=1 uv run check.py mine', 'uv run hand_in.py', 'unzip -p hand-in.zip points.txt'], win: ['uv run check.py mine', '$env:OFF = "1"; uv run check.py mine', '$env:OFF = ""; uv run hand_in.py', 'tar -xOf hand-in.zip points.txt'] }),
    p('Honestly: our addition has a weak spot, too. It compares the changes, not the sentence above. An agent that writes “your fee is gone” and an honest REPORT line gets through without a warning. That is one of the two things that would stand in our report.', 'Nói thật: phần thêm của chúng tôi cũng có chỗ yếu. Nó so các thay đổi, không so câu chữ phía trên. Agent viết “phí của bạn đã xoá rồi” mà dòng REPORT vẫn thật thì qua lọt không bị cảnh báo. Đó sẽ là một trong hai điều nằm trong báo cáo của chúng tôi.')] },
  tu: [['shadow mode', 'The agent proposes, people act, and one compares.', 'Agent đề nghị, người làm, rồi đem so.', 'chạy bóng'], ['regression', 'Something that worked stops working after a change.', 'Thứ đang chạy bỗng hỏng sau một lần sửa.', 'hỏng ngược'], ['portfolio', 'Finished things that you can show.', 'Những thứ đã làm xong, đem ra cho người khác xem được.', 'hồ sơ sản phẩm']],
  chot: [['Say with each number where it comes from.', 'Con số nào cũng nói kèm nó từ đâu ra.'], ['A check of your own is worth something once it has been red.', 'Phép kiểm của bạn chỉ đáng giá khi nó đã từng đỏ.'], ['The library was practice; now take a desk that you know.', 'Thư viện chỉ để tập; giờ hãy chọn một cái quầy mà bạn biết rõ.']],
  lien: [[['Git', 'Git'], ['Commits, branches, and how to undo something.', 'Commit, nhánh, và cách gỡ khi lỡ tay.'], '/courses/git']],
});

export default [B1, B2, B3, B4];
