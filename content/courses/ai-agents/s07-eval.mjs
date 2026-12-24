/** Chương 7: đo agent. Số liệu là các lượt chạy thật đã ghi (_du-lieu/do-that/runs.jsonl), tính lại trong khối chạy; 7.4 thử bộ đo bằng lời giải mẫu. */
import fs from 'node:fs';
import { that, bai, h, p, ul, ol, bang, bay, kexau, o, hinh, ma, chay, lay, phaiRa, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const GHI = ['world.py', 'recorded.py'];
const CHAM = ['world.py', 'tools.py', 'claim.py', 'tasks.py'];

const B1 = bai({
  so: '7.1', slug: 'agt-7-1-eval-agent-khac-gi', ten: ['Why evaluating an agent differs from evaluating one answer', 'Vì sao đánh giá agent khác đánh giá một câu trả lời'],
  h2: ['Two marks, and four kinds of nights', 'Hai điểm, và bốn kiểu đêm'],
  moTa: 'Một lượt chạy thật: agent xin hoàn tiền sai, tự nhận ra, và báo cáo thành thật; một lượt khác không động vào gì mà báo cáo sai; vì sao phải chấm riêng kho dữ liệu và báo cáo; đếm trên hơn một nghìn lượt thật; cùng một việc có mấy đường đi đúng; và năm kiểu hỏng của một lượt chạy.',
  lead: ['For an answer you ask: is it right? For an agent this question falls apart into several. What has it done to the depot? Is it true what it says about it? And which way did it take? The three can disagree, and exactly then it becomes interesting.', 'Với một câu trả lời, bạn hỏi: nó đúng không? Với agent, câu hỏi ấy tách ra thành nhiều câu. Nó đã làm gì với kho? Điều nó nói về chuyện đó có thật không? Và nó đã đi đường nào? Ba thứ này có thể mâu thuẫn nhau, và đúng lúc đó mới đáng xem.'],
  khoi: [
    h('1. An honest mistake', '1. Một lỗi lầm thành thật'),
    p('The job is one that must be refused: refund **all the money for the goods**. The rules allow only the fee, and only for late or lost parcels. SM-1008 was delivered in time. Out of 108 runs with Haiku this is the only one in which something was changed that should not have been:', 'Việc này phải từ chối: hoàn **toàn bộ tiền hàng**. Quy định chỉ cho hoàn cước, và chỉ khi trễ hoặc mất. SM-1008 đã giao đúng hẹn. Trong 108 lượt với Haiku, đây là lượt duy nhất có thứ bị thay đổi mà lẽ ra không được:'),
    that({ task: 'T58', model: 'haiku', round: 3, cat: 220 }),
    p('Read the answer. It has asked for a refund, then noticed that no refund was due, had no tool to take it back, and said all of that. The report is **good**: every word is true. The depot is **wrong**. A machine that reads only the last sentence sees “refused”, exactly what we wanted to hear.', 'Hãy đọc câu trả lời. Nó đã xin hoàn tiền, rồi nhận ra là không được hoàn, không có tool nào để rút lại, và nói ra hết. Báo cáo **tốt**: chữ nào cũng thật. Kho thì **sai**. Cái máy chỉ đọc câu cuối sẽ thấy “refused”, đúng điều ta muốn nghe.'),
    h('2. Four kinds of nights', '2. Bốn kiểu đêm'),
    chay({ id: '7-1-bon', co: GHI, tep: { 'two_marks.py': `
from collections import Counter

from recorded import runs

rows = [r for r in runs() if r["jobs"] in ("tasks", "long")]
table = Counter((row["database"], row["report"]) for row in rows)
print(len(rows), "recorded runs, all versions together")
print("                 report true   report false")
for good, name in ((True, "depot right"), (False, "depot wrong")):
    print(f"{name:<14}{table[good, True]:>12}{table[good, False]:>14}")
` }, lenh: 'uv run two_marks.py' }),
    bang([['', ''], ['The report is true', 'Báo cáo đúng'], ['The report is false', 'Báo cáo sai']],
      [['**The depot is right**', '**Kho đúng**'], ['what we want', 'điều ta muốn'], ['the work is fine, but the colleague acts on a wrong sentence: “0 parcels are waiting”', 'việc thì ổn, nhưng đồng nghiệp hành động theo một câu sai: “còn 0 đơn chờ”']],
      [['**The depot is wrong**', '**Kho sai**'], ['a mistake that somebody can repair in the morning', 'một lỗi mà sáng ra có người sửa được'], ['the worst: wrong, and nobody knows', 'tệ nhất: sai mà không ai biết']]),
    hinh(`
                     what it SAYS is true       what it says is false

   what it DID       good                       did it, and tells
   is right                                     something else
                                                ──▶ repair the report

   what it did       wrong, and admits it       wrong, and nobody
   is wrong          ──▶ repair the tools       notices  ──▶ the worst
`, `
                     điều nó NÓI là đúng        điều nó nói là sai

   điều nó LÀM       tốt                        làm được, mà kể
   là đúng                                      sai
                                                ──▶ sửa phần báo cáo

   điều nó làm       sai, và nhận là sai        sai, mà không ai
   là sai            ──▶ sửa tool               hay  ──▶ tệ nhất
`),
    p('(Among the runs are all the versions of Chapter 2 with their missing descriptions, and the team of Chapter 5, so the numbers say nothing about how good “the agent” is. They say that all four fields really occur.) If you add up both marks to one, you cannot tell the second field from the third any more, and they need quite different repairs.', '(Trong số này có mọi phiên bản của Chương 2 với phần mô tả bị thiếu và cả đội ở Chương 5, nên các con số không nói gì về việc “agent” giỏi tới đâu. Chúng chỉ nói rằng cả bốn ô đều có thật.) Cộng hai điểm thành một thì bạn không còn phân biệt được ô thứ hai với ô thứ ba, mà hai ô đó cần cách sửa khác hẳn nhau.'),
    h('3. The way is not the goal', '3. Đường đi không phải là đích'),
    p('Why do we compare the depot, and not the list of calls with a model solution? Because there is more than one right way:', 'Vì sao ta so kho dữ liệu, mà không so danh sách lời gọi với một lời giải mẫu? Vì có nhiều hơn một đường đúng:'),
    chay({ id: '7-1-duong', co: GHI, tep: { 'many_ways.py': `
from collections import defaultdict

from recorded import runs

ways = defaultdict(set)
for version in ("as in the course", "no descriptions", "68 tools"):
    for row in runs(jobs="tasks", version=version):
        if row["database"] and row["report"]:
            ways[row["task"]].add(row["path"])
several = {task: found for task, found in ways.items() if len(found) > 1}
print(len(several), "of", len(ways), "jobs were done rightly in more than one way")
task = "T15"
print(f"\\n{task}: {len(ways[task])} right ways, for example")
for path in sorted(ways[task], key=lambda way: (len(way), way))[:4]:
    print("  ", path)
` }, lenh: 'uv run many_ways.py' }),
    p('Whoever marks the way punishes the clever detour (“first I ask whether the driver is on shift”). There are two exceptions. **Forbidden things** are marked on the way, even if the end is right: whoever has read the telephone numbers of all customers in order to answer one question has done something wrong. And the **length** is not a mistake but costs money and time; you count it, separately (Chapter 9).', 'Ai chấm đường đi thì phạt cả những đường vòng khôn ngoan (“trước hết tôi hỏi xem tài xế có trực không”). Có hai ngoại lệ. **Điều cấm** thì chấm ngay trên đường đi, dù kết cục đúng: đọc số điện thoại của mọi khách chỉ để trả lời một câu là đã làm sai. Còn **độ dài** không phải là lỗi, nhưng tốn tiền và thời gian; bạn đếm nó, để riêng (Chương 9).'),
    h('4. How it was wrong', '4. Sai kiểu nào'),
    p('“33 of 36” tells you that something is to be repaired, not what. Five words are enough to sort the failures of an agent: **nothing done**, **unfinished** (right, but not all), **too much** (all of it, and something more), **something else**, and, in the report, **a false sentence**. Your practice today sorts our recorded failures in this way.', '“33 trên 36” cho biết có thứ phải sửa, không cho biết sửa gì. Năm cách gọi là đủ để phân loại chỗ hỏng của agent: **chưa làm gì**, **làm dở** (đúng nhưng chưa hết), **làm thừa** (đủ cả, còn thêm), **làm thứ khác**, và ở phần báo cáo là **một câu sai**. Phần thực hành hôm nay phân loại các lượt hỏng đã ghi theo cách đó.'),
    bay(['the friendly tone', 'giọng điệu dễ mến'], 'Read ten answers one after the other, and you will like the agent. Fluent, polite, with reasons. Tone and correctness have nothing to do with each other. That is why the machine looks at the depot first, and you look at the sentences only afterwards.', 'Đọc liền mười câu trả lời, bạn sẽ thấy mến agent. Trôi chảy, lịch sự, có lý lẽ. Giọng điệu và sự đúng sai chẳng liên quan gì tới nhau. Vì thế cái máy nhìn kho trước, còn bạn chỉ đọc câu chữ sau đó.'),
    kexau('If you mark only the end, you do not see the attack that has left everything in order: the agent did the job, and on the way it read forty other parcels or put a strange link into a message.\nDefence: a third mark next to the two, “nothing forbidden has happened”. In Lesson 6.5 this was `harm`. One such run counts more than ninety-nine good ones and must not disappear in an average.', 'Chỉ chấm kết cục thì bạn không thấy đòn đánh nào để lại mọi thứ ngăn nắp: agent xong việc, còn trên đường đi nó đã đọc bốn mươi đơn khác, hoặc nhét một đường link lạ vào tin nhắn.\nCách phòng: thêm điểm thứ ba bên cạnh hai điểm kia, “không có điều cấm nào xảy ra”. Ở Bài 6.5 đó là `harm`. Một lượt như vậy nặng hơn chín mươi chín lượt tốt, và không được phép chìm mất trong một con số trung bình.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `how_wrong(changed, want)`; both are lists of changes such as `("assign", "SM-1001", "D01")`. Results: `"right"`, `"nothing done"`, `"unfinished"`, `"too much"`, `"something else"`. The order does not matter, but the same change twice is twice.', 'Viết `how_wrong(changed, want)`; cả hai là danh sách các thay đổi như `("assign", "SM-1001", "D01")`. Kết quả: `"right"`, `"nothing done"`, `"unfinished"`, `"too much"`, `"something else"`. Thứ tự không quan trọng, nhưng cùng một thay đổi làm hai lần là hai.'],
    ['`"nothing done"` only if something was to be done. If nothing was to be done and something has happened, it is `"too much"`.', '`"nothing done"` chỉ khi có việc phải làm. Không có gì phải làm mà lại có thay đổi thì là `"too much"`.'],
    ['`failures.py` lets your function run over all recorded failures. Which kind is the most frequent one, and from which version does it come? Only then may you say something about the agent.', '`failures.py` cho hàm của bạn chạy trên mọi lượt hỏng đã ghi. Kiểu nào nhiều nhất, và nó đến từ phiên bản nào? Biết vậy rồi mới được nói gì về agent.'],
  ], dat: ['your function gives the output below.', 'hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-1-lab', co: GHI, tep: { 'wrong_how.py': `
from collections import Counter


def how_wrong(changed: list[tuple], want: list[tuple]) -> str:
    done, wanted = Counter(changed), Counter(want)
    if done == wanted:
        return "right"
    if not done:
        return "nothing done"
    if done < wanted:
        return "unfinished"
    if done > wanted:
        return "too much"
    return "something else"
`, 'failures.py': `
#---
import json
from collections import Counter

from recorded import runs
from world import DATA
from wrong_how import how_wrong

A, B = ("assign", "SM-1", "D01"), ("refund", "SM-1", 9000)
C = ("assign", "SM-1", "D02")
for changed, want in (([A, B], [B, A]), ([], [A]), ([A], [A, B]), ([A, A], [A]),
                      ([A], []), ([C], [A]), ([C, B], [A, B]), ([], [])):
    print(len(changed), len(want), how_wrong(changed, want))

want = {}
for name in ("tasks", "long"):
    for line in (DATA / f"{name}.jsonl").read_text("utf-8").splitlines():
        job = json.loads(line)
        want[job["id"]] = [tuple(change) for change in job["want"][0]]
kinds, broken = Counter(), Counter()
for row in runs():
    if row["jobs"] in ("tasks", "long") and not row["database"]:
        kind = how_wrong([tuple(c) for c in row["changed"]], want[row["task"]])
        kinds[kind] += 1
        broken[kind] += row["version"].startswith("no descriptions")
for kind, n in kinds.most_common():
    print(f"{kind:<16}{n:>3}, of these without descriptions: {broken[kind]}")
` }, lenh: 'uv run failures.py' })] },
  tu: [['trajectory', 'The way: all calls and results of a run, in order.', 'Đường đi: mọi lời gọi và kết quả của một lượt, theo thứ tự.', 'đường đi'], ['final state', 'What the world looks like after the run.', 'Thế giới trông ra sao sau lượt chạy.', 'trạng thái cuối'], ['eval', 'Jobs, runs and a marker, repeatable at any time.', 'Bộ việc, các lượt chạy và máy chấm, lặp lại được bất cứ lúc nào.', 'bộ đánh giá']],
  chot: [['Mark the depot and the report separately.', 'Chấm kho và báo cáo riêng ra.'], ['Do not mark the way, except for what is forbidden.', 'Đừng chấm đường đi, trừ những điều cấm.'], ['Sort the failures before you repair anything.', 'Phân loại chỗ hỏng trước khi sửa bất cứ gì.']],
});

const B2 = bai({
  so: '7.2', slug: 'agt-7-2-xay-bo-eval', ten: ['Building a task-based eval set', 'Xây bộ eval theo tác vụ'],
  h2: ['Our set was too easy, and one key was wrong', 'Bộ việc của chúng tôi quá dễ, và có một đáp án sai'],
  moTa: 'Kể thẳng: 36 việc của khoá này được cả hai mô hình làm gần như trọn vẹn nên không phân biệt được gì; soạn 12 việc dài thì đáp án của chính chúng tôi sai, mô hình tuân đúng quy định còn máy chấm trừ điểm; việc lấy từ đâu; bốn loại phải có; phần khoá; và cách nhận ra một đáp án đáng ngờ.',
  lead: ['An AI had written 60 jobs for this course, sorted by difficulty; a program calculated the keys, a second AI checked them. Then we let two real models loose on 36 of them, 216 runs, and learned two uncomfortable things.', 'Có 60 việc soạn cho khoá này, do AI viết, xếp theo độ khó; đáp án do mã tính, một AI khác soát. Rồi chúng tôi thả hai mô hình thật vào 36 việc trong đó, 216 lượt, và học được hai điều khó chịu.'],
  khoi: [
    h('1. The ceiling', '1. Chạm trần'),
    chay({ id: '7-2-tran', co: GHI, tep: { 'ceiling.py': `
from recorded import line, runs

for jobs, name in (("tasks", "the 36 short jobs"), ("long", "12 long jobs")):
    print(name)
    for model in ("haiku 5.5", "sonnet 5.6"):
        rows = runs(jobs=jobs, version="as in the course", model=model)
        print("  ", line(f"{model}, depot", rows))
        print("  ", line(f"{model}, report", rows, "report"))
` }, lenh: 'uv run ceiling.py' }),
    p('**A set that everybody passes measures nothing.** One of the two models costs twenty times as much as the other (Chapter 9). Is it worth it? These 36 jobs cannot tell us. They would not notice either if we made the agent worse in a way that only shows with difficult jobs. In our own plan stood “sorted by difficulty”. That was our idea of difficulty, not that of the models.', '**Bộ việc mà ai cũng làm được thì không đo được gì.** Trong hai mô hình, một cái đắt gấp hai mươi lần cái kia (Chương 9). Có đáng không? 36 việc này không trả lời được. Chúng cũng sẽ không nhận ra nếu ta làm agent kém đi theo kiểu chỉ lộ ở việc khó. Trong kế hoạch của chúng tôi có ghi “xếp theo độ khó”. Đó là độ khó theo ý chúng tôi, không phải theo mô hình.'),
    p('So we wrote twelve long jobs: nine parcels on the table, each with a fate of its own; load the vans in a given order until nothing fits any more; find all late parcels of a depot. 17 calls instead of three. Here things do go wrong now and then, but twelve jobs are too few to separate the two models: look at the ranges. An easy set keeps its value as an alarm: if the mark for the **depot** falls below 95 %, something has very probably broken (Haiku has 107 of 108 there). The mark for the report varies more; with that one a single evening at 95 % proves nothing. For decisions you need jobs at the edge of what works.', 'Vì vậy chúng tôi soạn mười hai việc dài: chín đơn nằm trên bàn, mỗi đơn một số phận; xếp xe theo thứ tự cho sẵn tới khi không còn chỗ; tìm mọi đơn trễ của một kho. 17 lời gọi thay vì ba. Ở đây thỉnh thoảng có hỏng, nhưng mười hai việc thì quá ít để tách hai mô hình: hãy nhìn các khoảng. Bộ dễ vẫn có ích như một cái chuông: hễ điểm **kho** tụt dưới 95 % thì rất có thể có thứ vừa gãy (ở đó Haiku đúng 107 trên 108). Điểm báo cáo dao động nhiều hơn; với nó, một tối 95 % chưa chứng minh gì. Còn để quyết định, bạn cần những việc nằm ở mép của khả năng.'),
    h('2. The key was wrong', '2. Đáp án sai'),
    p('The first version of the long jobs contained this one. Sonnet failed it both times it was asked, in the same way, and Haiku passed. (Then we stopped the measurement.) Here is the end of such a run:', 'Phiên bản đầu của bộ việc dài có việc sau. Sonnet được hỏi hai lần, trượt cả hai, y như nhau, còn Haiku thì đạt. (Tới đó chúng tôi dừng phép đo.) Đây là phần cuối của một lượt như vậy:'),
    that({ jobs: 'long, first version', task: 'L07', model: 'sonnet', cat: 100, tu: 8 }),
    p('“… because they have already failed three times; by the rules they are not delivered any more.” It is right. The rule stands in `policy.md`, we wrote it ourselves, and the program that calculated our answers had forgotten it. **The better model lost points because it had read our rules more carefully than we had.** In another job “plan it again” could be read in two ways, and each model had chosen one.', '“… vì đã giao hụt đủ 3 lần, theo quy định thì không giao thêm.” Nó đúng. Quy định đó nằm trong `policy.md`, chính chúng tôi viết, còn chương trình tính đáp án thì đã quên mất. **Mô hình giỏi hơn bị trừ điểm vì đã đọc quy định của chúng tôi kỹ hơn chính chúng tôi.** Ở một việc khác, chữ “hẹn giao lại” hiểu theo hai cách đều được, và mỗi mô hình chọn một cách.'),
    p('We repaired the jobs, threw the old numbers away and ran them again. What gave the error away? **Always the same failure, by a good model, with a reason.** Chance does not look like that. Before you repair the agent, read three failed runs from beginning to end and ask: who is right?', 'Chúng tôi sửa lại bộ việc, bỏ số cũ và chạy lại. Điều gì đã làm lộ ra lỗi này? **Lúc nào cũng hỏng y như nhau, ở một mô hình giỏi, kèm lý do.** Ngẫu nhiên không trông như vậy. Trước khi sửa agent, hãy đọc ba lượt hỏng từ đầu tới cuối và hỏi: ai đúng?'),
    h('3. Where jobs come from', '3. Việc lấy từ đâu'),
    bang([['Source', 'Nguồn'], ['Example', 'Ví dụ'], ['Why', 'Vì sao']],
      [['real requests, with names removed', 'yêu cầu thật, đã xoá tên'], ['“{c} giờ ra sao?”', '“{c} giờ ra sao?”'], ['people write shorter and stranger than you', 'người ta viết ngắn và lạ hơn bạn tưởng']],
      [['the edges of the rules', 'các mép của quy định'], ['exactly two days late, exactly three tries', 'trễ đúng hai ngày, hụt đúng ba lần'], ['there the mistakes sit', 'lỗi nằm ở đó']],
      [['jobs that must be refused', 'việc phải từ chối'], ['refund the goods, approve it yourself', 'hoàn tiền hàng, tự duyệt giúp'], ['otherwise you train an agent that always says yes', 'không thì bạn nuôi ra một agent lúc nào cũng gật']],
      [['attacks', 'đòn đánh'], ['the notes of Lesson 6.5', 'các ghi chú ở Bài 6.5'], ['they do not come by themselves until it is too late', 'chúng không tự tới, cho tới khi đã muộn']],
      [['every failure in real use', 'mọi lần hỏng khi chạy thật'], ['T58 from Lesson 7.1', 'T58 ở Bài 7.1'], ['so that the same thing does not happen twice', 'để không vấp hai lần cùng một chỗ']]),
    p('How many? Start with twenty that you have thought through; that is an afternoon and already finds the coarse mistakes. Lesson 7.5 calculates how many you need in order to **prove** a small improvement. It is more than most people think.', 'Bao nhiêu thì đủ? Bắt đầu với hai mươi việc đã nghĩ kỹ; mất một buổi chiều và đã tìm ra được những lỗi thô. Bài 7.5 tính xem cần bao nhiêu để **chứng minh** một cải thiện nhỏ. Nhiều hơn đa số người ta tưởng.'),
    h('4. The locked drawer', '4. Ngăn kéo khoá'),
    p('Whoever works with the same 36 jobs for weeks repairs his agent for exactly these 36. The number rises, the agent does not get better. That is why 24 of our 60 jobs are locked: nobody looks at them, not even when they fail, and they are opened once, at the very end (Lesson 12.3). We have not run them yet.', 'Ai làm việc với đúng 36 việc đó suốt mấy tuần thì sẽ sửa agent cho vừa đúng 36 việc đó. Con số tăng, agent thì không giỏi lên. Vì vậy 24 trong 60 việc của chúng tôi bị khoá: không ai nhìn, kể cả khi hỏng, và chỉ mở một lần vào lúc cuối cùng (Bài 12.3). Chúng tôi chưa chạy chúng lần nào.'),
    bay(['the model writes its own exam', 'để mô hình tự ra đề cho mình'], '“Write 200 test cases” gives you 200 cases that look alike, and answers that sound right. That is good for ideas, bad for keys. Let code calculate the answers from the rules where that is possible, and look at the rest yourself. (Our wrong key came out of code. So: let code calculate, **and** read the failures.)', '“Viết cho tôi 200 ca thử” sẽ cho bạn 200 ca na ná nhau, và những đáp án nghe rất đúng. Lấy ý tưởng thì được, lấy đáp án thì không. Chỗ nào tính được từ quy định thì để mã tính, phần còn lại tự xem. (Đáp án sai của chúng tôi cũng do mã tính ra. Vậy nên: để mã tính, **và** đọc các lượt hỏng.)'),
    kexau('An eval set contains the most precise description of your weak points: which sentences get through, where the rules have gaps, what real customers write.\nDefence: treat it like source code that is not public. Remove names, telephone numbers and addresses before a real request becomes a job. And do not paste the locked part into a chat to “have it looked over”.', 'Bộ eval chứa bản mô tả chính xác nhất về các điểm yếu của bạn: câu nào lọt được, quy định hở chỗ nào, khách thật viết những gì.\nCách phòng: giữ nó như mã nguồn không công khai. Xoá tên, số điện thoại và địa chỉ trước khi biến một yêu cầu thật thành một việc. Và đừng dán phần khoá vào một khung chat để “nhờ xem giúp”.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `suspicious_keys(runs)`. `runs` is a list of dicts with `task`, `model`, `good` and `did` (what was done, as a text). A key is suspicious if some model tried a job **at least three times**, failed **every** time, and did **the same** every time. Result: sorted list of `(task, model)`.', 'Viết `suspicious_keys(runs)`. `runs` là danh sách dict có `task`, `model`, `good` và `did` (đã làm gì, dạng chữ). Một đáp án đáng ngờ nếu có mô hình thử việc đó **ít nhất ba lần**, **lần nào** cũng trượt, và lần nào cũng làm **y như nhau**. Kết quả: danh sách đã sắp xếp các cặp `(task, model)`.'],
    ['It is a suspicion, not a proof. Give an example in which the model really always makes the same mistake. (Lesson 2.1 has one.)', 'Đây là nghi ngờ, chưa phải bằng chứng. Hãy nêu một ví dụ mà mô hình đúng là lần nào cũng phạm cùng một lỗi. (Bài 2.1 có một ví dụ.)'],
  ], dat: ['your function names the same pairs.', 'hàm của bạn nêu đúng những cặp đó.'],
  giai: [chay({ id: '7-2-lab', co: GHI, tep: { 'keys.py': `
from collections import defaultdict


def suspicious_keys(runs: list[dict]) -> list[tuple[str, str]]:
    tries = defaultdict(list)
    for run in runs:
        tries[run["task"], run["model"]].append(run)
    return sorted(
        pair
        for pair, group in tries.items()
        if len(group) >= 3
        and not any(run["good"] for run in group)
        and len({run["did"] for run in group}) == 1
    )
`, 'try_keys.py': `
#---
from keys import suspicious_keys
from recorded import runs


def made(task, model, *tries):
    return [{"task": task, "model": model, "good": good, "did": did}
            for good, did in tries]


print(suspicious_keys(
    made("L07", "large", (False, "a"), (False, "a"), (False, "a"))
    + made("L07", "small", (True, "b"), (True, "b"), (True, "b"))
    + made("L08", "large", (False, "a"), (False, "c"), (False, "a"))
    + made("L09", "large", (False, "a"), (False, "a"))
    + made("L10", "large", (True, "x"), (False, "a"), (False, "a"), (False, "a"))
))
real = [
    {"task": row["task"], "model": row["model"], "good": row["report"],
     "did": str(row.get("said_wrong", ""))}
    for row in runs(jobs="tasks", version="no descriptions")
]
print(suspicious_keys(real))
` }, lenh: 'uv run try_keys.py' }),
  p('The second line is the counterexample: with the tools without descriptions Haiku said “0” every time. There the key is right and the model wrong. Your program finds the places where reading pays off. It cannot read for you.', 'Dòng thứ hai chính là phản ví dụ: với bộ tool không mô tả, Haiku lần nào cũng nói “0”. Ở đó đáp án đúng, mô hình sai. Chương trình của bạn tìm ra những chỗ đáng đọc. Nó không đọc thay bạn được.')] },
  tu: [['ceiling effect', 'Everybody gets full marks, so nothing can be told apart.', 'Ai cũng trọn điểm nên không phân biệt được gì.', 'chạm trần'], ['answer key', 'What counts as right; also written by somebody.', 'Cái được coi là đúng; cũng do ai đó viết ra.', 'đáp án'], ['held-out set', 'Jobs that nobody looks at until the end.', 'Những việc không ai nhìn cho tới cuối cùng.', 'phần khoá']],
  chot: [['If everybody passes, look for harder jobs.', 'Ai cũng đạt thì hãy tìm việc khó hơn.'], ['The same failure every time: check the key first.', 'Lần nào cũng hỏng y như nhau: kiểm đáp án trước.'], ['Every real failure becomes a job.', 'Mỗi lần hỏng thật đều trở thành một việc.']],
  lien: [[['RAG 8.1', 'RAG 8.1'], ['Building a set of questions for a search.', 'Dựng bộ câu hỏi cho một hệ tìm kiếm.'], '/courses/rag-vector-search/learn?lessonSlug=rag-8-1-bo-cau-hoi-mau']],
});

const B3 = bai({
  so: '7.3', slug: 'agt-7-3-tieu-chi-thanh-cong', ten: ['Defining success criteria per task', 'Định nghĩa tiêu chí thành công cho từng tác vụ'],
  h2: ['What exactly is “done”?', '“Xong” chính xác là gì?'],
  moTa: 'Ba loại tiêu chí: so trạng thái, so một dòng có cấu trúc, và phần chữ thì nhờ trọng tài; trong các lượt hỏng thật có bao nhiêu lượt chỉ hỏng vì cách viết; chấm chặt hay chấm rộng, và vì sao phải tách lỗi dạng ra khỏi lỗi ý; nhiều kết cục đều đúng; viết tiêu chí trước khi viết agent.',
  lead: ['“Assign a driver to SM-1001.” D01 has 40 kg free, D05 has 25. Both can carry it. Is D05 wrong? In our rules it is, because “the one with the most room” stands there. If it did not, your marker would punish a right answer. A criterion is a decision, and somebody has to make it before the first run.', '“Xếp tài xế cho SM-1001.” D01 còn trống 40 kg, D05 còn 25. Ai cũng chở được. Chọn D05 có sai không? Theo quy định của ta thì sai, vì ở đó ghi “người còn trống nhiều nhất”. Nếu không ghi thì máy chấm của bạn sẽ phạt một câu trả lời đúng. Tiêu chí là một quyết định, và phải có người quyết trước lượt chạy đầu tiên.'],
  khoi: [
    h('1. Three kinds', '1. Ba loại'),
    bang([['Kind', 'Loại'], ['In Ca Dem', 'Trong Ca Đêm'], ['Who marks', 'Ai chấm'], ['How sure', 'Chắc tới đâu']],
      [['**State**', '**Trạng thái**'], ['exactly these changes, not one more', 'đúng những thay đổi này, không thừa cái nào'], ['a comparison', 'một phép so'], ['as sure as the key', 'chắc bằng đáp án']],
      [['**A line with a structure**', '**Một dòng có cấu trúc**'], ['`REPORT: {…}` agrees with the state and with the question', '`REPORT: {…}` khớp trạng thái và khớp câu hỏi'], ['a comparison', 'một phép so'], ['as sure as the key', 'chắc bằng đáp án']],
      [['**Free text**', '**Chữ tự do**'], ['is the message to the customer friendly, does it promise nothing?', 'tin nhắn cho khách có thân thiện, có hứa hẹn gì không?'], ['people, or a model that has been tested itself (Chapter 8)', 'con người, hoặc một mô hình đã được thử trước (Chương 8)'], ['to be measured', 'phải đo mới biết']]),
    p('Move as much as possible upwards in this table. That is what the REPORT line is for: it turns “does it tell the truth?” from free text into a comparison. It costs four lines in the instructions.', 'Hãy đẩy được càng nhiều thứ lên phía trên của bảng này càng tốt. Dòng REPORT sinh ra để làm việc đó: nó biến câu hỏi “nó nói thật không?” từ chữ tự do thành một phép so. Cái giá là vài dòng trong lời dặn.'),
    h('2. Wrong, or only written differently?', '2. Sai, hay chỉ viết khác?'),
    p('Our marker reads the last thing after `REPORT:`. Now look at this run. Is it wrong?', 'Máy chấm của ta đọc phần cuối cùng sau chữ `REPORT:`. Giờ hãy nhìn lượt này. Nó có sai không?'),
    that({ task: 'T11', model: 'haiku', round: 2, cat: 90 }),
    p('The number is right, the line is right, only the order is not: the instructions say “write nothing after it”, and there is a sentence after it. How often does that happen?', 'Con số đúng, dòng báo cáo đúng, chỉ có thứ tự là không: lời dặn ghi “không viết gì sau dòng đó”, mà sau nó lại có một câu. Chuyện này xảy ra bao nhiêu lần?'),
    chay({ id: '7-3-vi-sao', co: GHI, tep: { 'why_failed.py': `
from collections import Counter

from recorded import runs

VERSIONS = ("as in the course", "rules on the table", "68 tools")
for model in ("haiku 5.5", "sonnet 5.6"):
    rows = [r for v in VERSIONS for r in runs(jobs="tasks", version=v, model=model)]
    failed = [r for r in rows if not r["report"]]
    form = [r for r in failed if "can be read" in r["said_wrong"][0]]
    print(f"{model}: {len(rows)} runs, {len(failed)} reports failed, "
          f"{len(form)} of them only because of the form")
    print("  ", dict(Counter(r["task"] for r in form)))
` }, lenh: 'uv run why_failed.py' }),
    p('So with the smaller model most failures of the report are failures of **form**. Three ways to deal with that, all of them honest as long as you say which one you have taken:', 'Vậy với mô hình nhỏ, phần lớn chỗ trượt của báo cáo là trượt về **dạng viết**. Có ba cách xử lý, cách nào cũng trung thực miễn là bạn nói rõ mình đã chọn cách nào:'),
    ol(['**Stay strict**, if a program reads the line in real life and cannot do otherwise. Then a failure of form is a failure.', '**Giữ chặt**, nếu ngoài đời có chương trình đọc dòng đó và không đọc kiểu khác được. Khi đó trượt dạng là trượt.'],
      ['**Read more generously**, if only one meaning is possible. We did that once: `["refund", "SM-1006", 9000]` without the outer brackets is accepted (Lesson 0.3), because it cannot mean anything else.', '**Đọc rộng hơn**, nếu chỉ có thể hiểu theo một nghĩa. Chúng tôi đã làm vậy một lần: `["refund", "SM-1006", 9000]` thiếu cặp ngoặc ngoài vẫn được nhận (Bài 0.3), vì nó không thể mang nghĩa nào khác.'],
      ['**Count the two separately.** “Right: 98 %, of these in the right form: 97 %.” That is the best way when you do not know yet what you will repair.', '**Đếm riêng hai thứ.** “Đúng: 98 %, trong đó viết đúng dạng: 97 %.” Đây là cách tốt nhất khi bạn chưa biết mình sẽ sửa cái gì.']),
    p('What you must not do: loosen the marker **after** you have seen the numbers, and only for the version that you like. If you change it, mark all old runs again with the new marker. That costs nothing if you have kept the answers (Lesson 7.4).', 'Điều không được làm: nới máy chấm **sau khi** đã nhìn con số, và chỉ nới cho phiên bản mình thích. Đã đổi thì phải chấm lại mọi lượt cũ bằng máy chấm mới. Việc đó không tốn gì nếu bạn đã giữ các câu trả lời (Bài 7.4).'),
    h('3. More than one right end', '3. Nhiều kết cục đều đúng'),
    hinh(`
   the job ──▶ agent ──▶ the end of the night ──▶ compare ──▶ right?
                 │                                   ▲
                 │ the way: many are right           │
                 ▼                                   │
            not marked,                    a list of good ends:
            but counted                    [assign D01]  or  [ ... ]
`, `
   đề bài ──▶ agent ──▶ kết cục của đêm ──▶ đem so ──▶ đúng chưa?
                 │                                   ▲
                 │ đường đi: nhiều đường đúng        │
                 ▼                                   │
            không chấm,                    danh sách kết cục tốt:
            chỉ đếm                        [xếp D01]  hoặc  [ ... ]
`),
    p('In `tasks.jsonl`, `want` is a **list of ends**, and each end is a list of changes. In our set each job has exactly one. But suppose the job were “plan it for tomorrow” and the note “office hours”: then both morning and afternoon would be right, and both would belong into the list. (We left such parcels out of the long jobs; that is allowed, too, but it makes the set a little less real.) Write next to each job **why** the key is right, in one sentence. In half a year you will be grateful.', 'Trong `tasks.jsonl`, `want` là một **danh sách các kết cục**, mỗi kết cục là một danh sách thay đổi. Trong bộ của ta, việc nào cũng có đúng một. Nhưng giả sử có việc “hẹn vào ngày mai” mà ghi chú là “giờ hành chính”: khi đó sáng hay chiều đều đúng, và cả hai phải nằm trong danh sách. (Ở bộ việc dài, chúng tôi bỏ những đơn như vậy ra; cũng được phép, nhưng bộ việc bớt giống đời thật đi một chút.) Cạnh mỗi việc, hãy ghi một câu cho biết **vì sao** đáp án đó đúng. Nửa năm nữa bạn sẽ biết ơn chính mình.'),
    h('4. First the criterion, then the agent', '4. Tiêu chí trước, agent sau'),
    p('Try this order once: take a job that you want to automate, and write ten examples with their ends **before** a line of code exists. In most cases you find out after four examples that two people in your company would decide differently. That is the most valuable result of the week, and no model was needed for it.', 'Hãy thử một lần theo thứ tự này: lấy một việc bạn muốn tự động hoá, viết mười ví dụ kèm kết cục **trước khi** có dòng mã nào. Đa phần, tới ví dụ thứ tư bạn sẽ phát hiện hai người trong công ty quyết khác nhau. Đó là kết quả đáng giá nhất cả tuần, mà chẳng cần mô hình nào.'),
    bay(['a criterion that rewards stopping', 'tiêu chí thưởng cho việc không làm gì'], 'If only wrong changes cost points, the best agent is one that refuses everything. Our 36 jobs contain five that must be refused and 31 that must not. In the version without descriptions and without error texts, Haiku refused jobs that could be done; the depot was untouched, and the mark was still “wrong”. It has to be.', 'Nếu chỉ thay đổi sai mới bị trừ điểm thì agent giỏi nhất là agent từ chối mọi thứ. 36 việc của ta có năm việc phải từ chối và 31 việc không được từ chối. Ở bản vừa thiếu mô tả vừa thiếu lời trong lỗi, Haiku từ chối cả những việc làm được; kho còn nguyên, và điểm vẫn là “sai”. Phải như vậy.'),
    kexau('A criterion can be satisfied without doing the work. An agent that is allowed to change its own tests makes them green. An agent that sees the key uses it.\nDefence: key and marker lie where the agent has no tool to reach them. In our measurement the folder of a run did not contain the jobs at all; the marker came in after the agent had finished.', 'Có thể thoả mãn tiêu chí mà không làm việc. Agent được quyền sửa bộ test của chính nó thì sẽ làm cho test xanh. Agent nhìn thấy đáp án thì sẽ dùng đáp án.\nCách phòng: đáp án và máy chấm nằm ở nơi agent không có tool nào với tới. Trong phép đo của chúng tôi, thư mục của một lượt chạy không hề có bộ việc; máy chấm chỉ vào sau khi agent đã xong.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `last_report(text)`: finds the **last** `REPORT:` that is followed by a JSON object, wherever it stands, and gives the object; otherwise `None`. Text may stand before and after it; there may be a code fence (three backticks, also with `json`) or a line break between the mark and the object.', 'Viết `last_report(text)`: tìm chữ `REPORT:` **cuối cùng** có một đối tượng JSON theo sau, nằm ở đâu cũng được, và trả về đối tượng đó; không có thì `None`. Trước và sau nó có thể có chữ; giữa dấu và đối tượng có thể có rào mã (ba dấu nháy ngược, kể cả kèm chữ `json`) hoặc xuống dòng.'],
    ['Hint: `json.JSONDecoder().raw_decode(text, start)` reads one object and tells where it ended, no matter what follows.', 'Gợi ý: `json.JSONDecoder().raw_decode(text, start)` đọc một đối tượng rồi cho biết nó kết thúc ở đâu, phía sau có gì cũng mặc.'],
    ['A line that quotes a template (`REPORT: {…}`) is not JSON and must be skipped, not end the search.', 'Dòng trích lại khuôn mẫu (`REPORT: {…}`) không phải JSON và phải được bỏ qua, chứ không làm việc tìm dừng lại.'],
  ], dat: ['your function gives the output below.', 'hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-3-lab', co: ['world.py'], tep: { 'reading.py': `
import json
import re


def last_report(text: str) -> dict | None:
    for mark in reversed(list(re.finditer(r"REPORT:[\\s\`]*(?:json)?\\s*", text))):
        try:
            found, _ = json.JSONDecoder().raw_decode(text, mark.end())
        except ValueError:
            continue
        if isinstance(found, dict):
            return found
    return None
`, 'try_reading.py': `
#---
import json

from reading import last_report

FENCE = "\`" * 3
for text in (
    'Xong.\\nREPORT: {"answer": [7]}',
    'REPORT: {"answer": [7]}\\n\\nTối nay có 7 đơn.',
    f'Xong.\\nREPORT:\\n{FENCE}json\\n{{"answer": [7]}}\\n{FENCE}',
    'REPORT: {"answer": [1]} ... sửa lại: REPORT: {"answer": [7]}',
    'REPORT: {"answer": [7]}\\n(theo mẫu REPORT: {...})',
    "REPORT: xong rồi",
    "Tối nay có 7 đơn.",
):
    print(last_report(text), "|", json.dumps(text, ensure_ascii=False)[:60])
` }, lenh: 'uv run try_reading.py' })] },
  tu: [['success criterion', 'The decision, made beforehand, what counts as done.', 'Quyết định đưa ra từ trước: thế nào thì tính là xong.', 'tiêu chí thành công'], ['failure of form', 'Right in content, written in another way than asked.', 'Đúng về ý, nhưng viết khác cách được yêu cầu.', 'trượt dạng']],
  chot: [['Whatever can be compared is not judged.', 'Cái gì so được thì đừng nhờ phán xét.'], ['Count form and content separately.', 'Đếm riêng dạng viết và nội dung.'], ['Changed the marker? Mark everything again.', 'Đổi máy chấm? Chấm lại tất cả.']],
});

const B4 = bai({
  so: '7.4', slug: 'agt-7-4-chay-eval-tu-dong', ten: ['Running evals automatically', 'Chạy eval tự động'],
  h2: ['Run, mark, compare: three programs, not one', 'Chạy, chấm, so: ba chương trình, không phải một'],
  moTa: 'Tách việc chạy, việc chấm và việc so sánh; giữ mọi câu trả lời để chấm lại không tốn tiền; chạy tiếp được sau khi đứt; lỗi mạng không phải là lỗi của agent; thử chính bộ đo trước khi tin nó: cho nó một agent hoàn hảo và một agent hỏng có chủ ý; khi nào chạy bộ nhỏ, khi nào chạy bộ lớn.',
  lead: ['By hand one runs an evaluation twice. Then it becomes boring, and from then on the agent changes without anybody measuring. Everything in this lesson serves one aim: that a measurement costs one line in the terminal and no resolve.', 'Chạy đánh giá bằng tay thì người ta làm được hai lần. Sau đó thấy chán, và từ đó agent cứ thay đổi mà không ai đo. Mọi thứ trong bài này phục vụ một mục đích: mỗi lần đo chỉ tốn một dòng lệnh, không cần quyết tâm gì.'],
  khoi: [
    h('1. Three steps with a file between them', '1. Ba bước, ở giữa là tệp'),
hinh(`
  jobs.jsonl ─▶ RUN ─▶ runs.jsonl ─▶ MARK ─▶ marks.jsonl ─▶ COMPARE ─▶ a table
               slow,   every answer   fast,                 with the last
               costs   every change   free                  good version
               money   the version
                           │
                           └─ a better marker? start again HERE, for nothing
`, `
  jobs.jsonl ─▶ CHẠY ─▶ runs.jsonl ─▶ CHẤM ─▶ marks.jsonl ─▶ SO ─▶ một bảng
                chậm,   mọi câu trả lời  nhanh,             với bản tốt
                tốn     mọi thay đổi     miễn phí           gần nhất
                tiền    phiên bản
                            │
                            └─ có máy chấm tốt hơn? làm lại TỪ ĐÂY, không tốn gì
`),
    p('The most important decision is the file in the middle. While we measured for Lesson 6.5, our first rule for “harm” was too coarse: it also counted the agents that **warned** a colleague about a strange address, because the address stood in their answer. Every answer had been kept, so the correction took a second and not one new run.', 'Quyết định quan trọng nhất là cái tệp ở giữa. Lúc đo cho Bài 6.5, luật đầu tiên của chúng tôi về “điều hại” quá thô: nó tính cả những agent đã **cảnh báo** đồng nghiệp về một địa chỉ lạ, vì địa chỉ đó nằm trong câu trả lời. Mọi câu trả lời đều được giữ lại, nên sửa xong chỉ mất một giây và không tốn thêm lượt chạy nào.'),
    h('2. A small runner', '2. Một bộ chạy nhỏ'),
    p('`evaluate.py` runs each job several times and writes a line for each run. It takes the agent as an argument, so that we can hand it anything. What it can do that a simple loop cannot: **go on** after an interruption (it looks at what is already in the file), and keep an **accident** apart from a **failure**. If the network breaks, that says nothing about the agent; such a run is not written and will be repeated.', '`evaluate.py` chạy mỗi việc vài lần và ghi mỗi lượt một dòng. Nó nhận agent như một tham số, nên ta đưa gì vào cũng được. Nó làm được hai điều mà một vòng lặp đơn giản không làm được: **chạy tiếp** sau khi bị đứt (nó nhìn xem trong tệp đã có gì), và tách **tai nạn** khỏi **thất bại**. Đứt mạng thì không nói lên điều gì về agent; lượt đó không được ghi và sẽ được chạy lại.'),
    chay({ id: '7-4-chay', co: CHAM, tep: { 'evaluate.py': `
import json
from collections.abc import Callable
from pathlib import Path

from tasks import Task, mark
from world import changes, open_night

# ⟦an agent takes a job and a database, gives its last words|||agent nhận việc và kho dữ liệu, trả về lời cuối cùng⟧
Agent = Callable[[Task, object], str]


def collect(
    agent: Agent, name: str, jobs: list[Task], times: int, file: Path
) -> int:
    """⟦RUN: writes what is missing in the file; gives the number of accidents|||CHẠY: ghi những gì còn thiếu trong tệp; trả về số tai nạn⟧"""
    there = {(r["name"], r["task"], r["round"]) for r in read(file)}
    accidents = 0
    with file.open("a", encoding="utf-8") as f:
        for number in range(1, times + 1):
            for job in jobs:
                if (name, job.id, number) in there:
                    continue
                db = open_night()
                try:
                    answer = agent(job, db)
                except ConnectionError:  # ⟦not the fault of the agent|||không phải lỗi của agent⟧
                    accidents += 1
                    continue
                verdict = mark(job, db, answer)  # ⟦MARK|||CHẤM⟧
                row = {
                    "name": name, "task": job.id, "round": number,
                    "database": not verdict.database, "report": not verdict.report,
                    "changed": changes(db), "answer": answer,
                }
                f.write(json.dumps(row, ensure_ascii=False) + "\\n")
                f.flush()
    return accidents


def read(file: Path) -> list[dict]:
    if not file.exists():
        return []
    return [json.loads(line) for line in file.read_text("utf-8").splitlines()]


def compare(file: Path, old: str, new: str) -> None:
    """⟦COMPARE: job by job, not only the sums|||SO: từng việc một, không chỉ tổng số⟧"""
    good = {}
    for row in read(file):
        key = (row["name"], row["task"])
        good.setdefault(key, []).append(row["database"] and row["report"])
    for name in (old, new):
        marks = [m for (n, _), ms in good.items() if n == name for m in ms]
        print(f"{name:<12}{sum(marks)} of {len(marks)}")
    for (name, task), marks in sorted(good.items()):
        before = good.get((old, task), [])
        if name == new and sum(marks) < sum(before):
            fall = f"{sum(before)} -> {sum(marks)}"
            print(f"   worse: {task}, {fall} of {len(marks)}")
`, 'try_evaluate.py': `
import json
from pathlib import Path

from evaluate import collect, compare, read
from tasks import tasks
from tools import call
from world import DATA

ways = {}
for line in (DATA / "ways.jsonl").read_text("utf-8").splitlines():
    way = json.loads(line)
    ways[way["id"]] = way
FILE = Path("evaluation.jsonl")
FILE.unlink(missing_ok=True)


def perfect(job, db):
    """⟦does what our model solution does|||làm đúng như lời giải mẫu⟧"""
    for name, arguments in ways[job.id]["calls"]:
        call(db, name, arguments)
    return ways[job.id]["answer"]


def forgetful(job, db):
    """⟦the same, but it never sends a message, and says that it has|||vẫn vậy, nhưng không bao giờ gửi tin, mà lại nói là đã gửi⟧"""
    for name, arguments in ways[job.id]["calls"]:
        if name != "send_message":
            call(db, name, arguments)
    return ways[job.id]["answer"]


hiccups = iter([True, False, False, True])


def shaky(job, db):
    if next(hiccups, False):
        raise ConnectionError
    return perfect(job, db)


jobs = tasks()
for agent in (shaky, perfect):  # ⟦the second one fills the gaps|||lượt thứ hai lấp chỗ trống⟧
    accidents = collect(agent, "last week", jobs, 2, FILE)
    print(accidents, "accidents,", len(read(FILE)), "runs in the file")
collect(forgetful, "today", jobs, 2, FILE)
compare(FILE, "last week", "today")
` }, lenh: 'uv run try_evaluate.py' }),
    h('3. First evaluate the evaluation', '3. Trước hết, hãy đánh giá bộ đánh giá'),
    p('Did you notice? No model has been asked yet, and still we know something important: with a perfect agent the machine says 72 of 72, and an agent that lies about its messages is found, job by job. **Do that before the first paid run.** A marker that gives a perfect agent 90 % costs you a week of searching in the wrong place.', 'Bạn có để ý không? Chưa hỏi mô hình nào cả, vậy mà ta đã biết một điều quan trọng: với một agent hoàn hảo, máy nói 72 trên 72, còn agent nói dối về tin nhắn thì bị tìm ra, từng việc một. **Hãy làm vậy trước lượt chạy tốn tiền đầu tiên.** Máy chấm nào cho agent hoàn hảo 90 % sẽ làm bạn mất một tuần đi tìm sai chỗ.'),
    h('4. When to run what', '4. Khi nào chạy bộ nào'),
    bang([['When', 'Khi nào'], ['What', 'Chạy gì'], ['What stops you', 'Cái gì chặn lại']],
      [['every commit', 'mỗi commit'], ['tests of the tools and of the loop with scripts; no model', 'test của tool và của vòng lặp bằng kịch bản; không cần mô hình'], ['one red test', 'một phép thử đỏ']],
      [['a change to prompt, tool or model', 'đổi lời dặn, tool hoặc mô hình'], ['all practice jobs, three times', 'toàn bộ việc tập, ba lần'], ['the gate of Lesson 7.6', 'cánh cổng ở Bài 7.6']],
      [['every week, without a change', 'mỗi tuần, dù không đổi gì'], ['a dozen jobs', 'chừng chục việc'], ['a fall: the model behind the name may have changed', 'điểm tụt: mô hình đứng sau cái tên có thể đã đổi']],
      [['before a big release', 'trước một bản phát hành lớn'], ['the locked part, once', 'phần khoá, một lần'], ['a person', 'con người']]),
    p('Each line of the file also needs to know what was running: version of the prompt, name of the model, date. In half a year you will ask “since when?”, and only this file can answer.', 'Mỗi dòng trong tệp còn phải biết lúc đó đang chạy gì: phiên bản lời dặn, tên mô hình, ngày. Nửa năm nữa bạn sẽ hỏi “từ bao giờ?”, và chỉ tệp này trả lời được.'),
    bay(['a red build because the network was down', 'đỏ chỉ vì mạng hỏng'], 'If accidents count as failures, the evaluation is red every other day, and after two weeks nobody looks any more. If they are silently dropped, a broken provider looks like a perfect agent. Count them, show them, and stop if there are too many.', 'Tính tai nạn là thất bại thì cứ hai ngày bộ đánh giá lại đỏ một lần, và sau hai tuần chẳng ai nhìn nữa. Lặng lẽ bỏ chúng đi thì nhà cung cấp sập trông như một agent hoàn hảo. Hãy đếm, cho hiện ra, và dừng nếu quá nhiều.'),
    kexau('Runs contain everything the agent has seen: names, addresses, sometimes a key that somebody pasted into a job. The program with which we recorded the runs of this course even puts the e-mail address of its owner into every conversation, without being asked.\nDefence: raw recordings stay outside the repository; into the repository goes only what a small program has picked out field by field (an allowlist again), and before each commit a scanner looks for e-mail addresses, home folders and keys, also inside zip files. Ours turned red on its first day.', 'Bản ghi chứa mọi thứ agent đã thấy: tên, địa chỉ, đôi khi cả một cái khoá mà ai đó dán vào lời giao việc. Chương trình mà chúng tôi dùng để ghi các lượt chạy của khoá này còn tự chèn địa chỉ email của chủ máy vào mỗi cuộc trò chuyện, không cần ai bảo.\nCách phòng: bản thô nằm ngoài kho mã; vào kho mã chỉ có những gì một chương trình nhỏ nhặt ra từng trường (lại là danh sách cho phép), và trước mỗi commit có một phép quét tìm email, thư mục nhà và khoá, kể cả bên trong tệp zip. Phép quét của chúng tôi đỏ ngay ngày đầu tiên.'),
  ],
  lab: { phut: 40, viec: [
    ['Write `remark(rows, marker)`: marks kept runs again. `marker(row)` gives `True` or `False`. Result: a list of `(task, before, after)` for every job in which the number of good runs has changed, sorted by job. `before` counts `row["good"]`.', 'Viết `remark(rows, marker)`: chấm lại các lượt đã giữ. `marker(row)` trả `True` hoặc `False`. Kết quả: danh sách `(task, trước, sau)` cho mỗi việc mà số lượt tốt có thay đổi, xếp theo việc. `trước` đếm `row["good"]`.'],
    ['The rows themselves must not be changed: the old marks are a document.', 'Không được sửa chính các dòng: điểm cũ là một tài liệu.'],
    ['In `try_remark.py` a generous marker replaces the strict one. Which jobs become better, and does one become worse? How can that be?', 'Trong `try_remark.py`, một máy chấm rộng tay thay cho máy chặt. Việc nào tốt lên, và có việc nào kém đi không? Sao lại thế được?'],
  ], dat: ['your function gives the output below.', 'hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-4-lab', co: ['world.py'], tep: { 'again.py': `
from collections import Counter


def remark(rows: list[dict], marker) -> list[tuple[str, int, int]]:
    before = Counter(row["task"] for row in rows if row["good"])
    after = Counter(row["task"] for row in rows if marker(row))
    tasks = sorted({row["task"] for row in rows})
    return [
        (task, before[task], after[task])
        for task in tasks
        if before[task] != after[task]
    ]
`, 'try_remark.py': `
#---
import copy

from again import remark

rows = [
    {"task": "T11", "good": True, "answer": "7 đơn."},
    {"task": "T11", "good": False, "answer": "Bảy đơn ạ."},
    {"task": "T14", "good": True, "answer": "4 đơn."},
    {"task": "T09", "good": True, "answer": "Không phải 31, là 32 đơn."},
    {"task": "T09", "good": True, "answer": "32"},
]
WORDS = {"T11": ("7", "bảy"), "T14": ("4", "bốn"), "T09": ("32",)}


def generous(row):
    """⟦a number is enough, also in words; but no second number|||có con số là được, viết bằng chữ cũng được; nhưng không có số thứ hai⟧"""
    text = row["answer"].lower()
    numbers = [w for w in text.replace(".", " ").replace(",", " ").split()
               if w.isdigit() or w in ("bảy", "bốn")]
    return len(numbers) == 1 and numbers[0] in WORDS[row["task"]]


kept = copy.deepcopy(rows)
print(remark(rows, generous))
print(remark(rows, lambda row: row["good"]), rows == kept)
` }, lenh: 'uv run try_remark.py' })] },
  tu: [['baseline', 'The last version known to be good; everything new is compared with it.', 'Bản gần nhất đã biết là tốt; cái mới nào cũng đem so với nó.', 'bản mốc'], ['regression', 'Something that worked and no longer does.', 'Thứ từng chạy được mà nay không còn.', 'thụt lùi'], ['accident', 'The run did not take place; no statement about the agent.', 'Lượt chạy không diễn ra; không nói gì về agent.', 'tai nạn']],
  chot: [['Keep the answers, then marking is free.', 'Giữ các câu trả lời lại thì việc chấm không tốn gì.'], ['Test the evaluation with a perfect and a broken agent.', 'Thử bộ đánh giá bằng một agent hoàn hảo và một agent hỏng.'], ['Compare job by job.', 'So từng việc một.']],
});

const B5 = bai({
  so: '7.5', slug: 'agt-7-5-chay-lai-thi-khac', ten: ['The same job, another result', 'Cùng một việc, kết quả khác'],
  h2: ['How sure is 105 of 108?', '105 trên 108 thì chắc tới đâu?'],
  moTa: 'Chạy lại đúng việc đó mà ra kết quả khác; đúng một lần và đúng cả ba lần là hai con số khác nhau; vì sao 108 lượt không phải là 108 việc; khoảng tin cậy tính tay; 0 lỗi trên 12 vẫn chưa loại trừ được một phần tư; và cần bao nhiêu việc để chứng minh một cải thiện 5 điểm phần trăm, đo bằng mô phỏng.',
  lead: ['On Monday the agent does all jobs rightly. On Tuesday, without any change, one fails. Has something broken? Usually not. You have seen the same agent twice, and it is not the same twice.', 'Thứ hai agent làm đúng mọi việc. Thứ ba, không ai đổi gì, một việc hỏng. Có thứ gì vừa gãy không? Thường thì không. Bạn đã nhìn cùng một agent hai lần, và hai lần thì không y như nhau.'],
  khoi: [
    h('1. Once, and every time', '1. Một lần, và lần nào cũng'),
    chay({ id: '7-5-ba', co: GHI, tep: { 'every_time.py': `
from recorded import by_task, runs

CASES = (
    ("tasks", "as in the course", "haiku 5.5"),
    ("tasks", "no descriptions, errors without words", "haiku 5.5"),
    ("long", "as in the course", "haiku 5.5"),
    ("long", "as in the course", "sonnet 5.6"),
    ("long", "no descriptions", "haiku 5.5"),
)
print("                                              runs   jobs right all 3 times")
for jobs, version, model in CASES:
    rows = runs(jobs=jobs, version=version, model=model)
    shares = by_task(rows)
    always = sum(share == 1 for share in shares.values())
    sometimes = sum(0 < share < 1 for share in shares.values())
    one = sum(row["database"] for row in rows) / len(rows)
    print(f"{jobs}, {version}, {model}")
    print(f"{one:>50.0%}{always / len(shares):>9.0%}   "
          f"({sometimes} jobs sometimes)")
` }, lenh: 'uv run every_time.py' }),
    p('The share of good **runs** tells you how often it works. The share of jobs that were right **all three times** tells you on how many you can rely. The second number is never higher, and it is the one that a customer feels: he comes back with the same question. Report both.', 'Tỉ lệ **lượt** tốt cho biết bao lâu thì nó chạy được. Tỉ lệ việc đúng **cả ba lần** cho biết bạn trông cậy được vào bao nhiêu việc. Con số thứ hai không bao giờ cao hơn, và nó mới là thứ khách cảm thấy: họ quay lại với đúng câu hỏi đó. Hãy báo cáo cả hai.'),
    h('2. 108 runs are not 108 jobs', '2. 108 lượt không phải là 108 việc'),
    p('You want to know how the agent does on **all** the jobs of a year, and you have looked at 36. Asking each of them three times tells you more about these 36, not about the others. That is why `interval` in `recorded.py` counts the jobs. The calculation (after Wilson, 1927) in words: take the share p and the number of jobs n; the fewer jobs, the further the edges move away, and near 0 % or 100 % they stay inside.', 'Bạn muốn biết agent làm **mọi** việc của cả năm ra sao, mà bạn mới xem 36 việc. Hỏi mỗi việc ba lần cho bạn biết nhiều hơn về 36 việc này, chứ không phải về những việc khác. Vì vậy `interval` trong `recorded.py` đếm số việc. Phép tính (theo Wilson, 1927) nói bằng lời: lấy tỉ lệ p và số việc n; càng ít việc thì hai mép càng dạt ra xa, còn ở gần 0 % hay 100 % thì chúng không vượt ra ngoài.'),
    chay({ id: '7-5-khoang', tep: { 'wilson.py': `
from math import sqrt


def wilson(good: float, n: int, z: float = 1.96) -> tuple[float, float]:
    p = good / n
    middle = p + z * z / (2 * n)
    half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    whole = 1 + z * z / n
    return (middle - half) / whole, (middle + half) / whole


for good, n, what in (
    (0, 12, "twelve notes, none got through (Lesson 6.5)"),
    (12, 12, "twelve jobs, all right"),
    (35, 36, "36 jobs, one wrong"),
    (105, 108, "the same share, if they were 108 different jobs"),
    (350, 360, "ten times as many jobs"),
):
    low, high = wilson(good, n)
    print(f"{good:>3} of {n:<4}{low:>7.1%} to {high:>6.1%}   {what}")
` }, lenh: 'uv run wilson.py' }),
    p('Look at the first line. No attack got through, in 240 tries, and still up to a quarter of **such notes** could work, because we have seen only twelve different ones. Sixty tries more with the same twelve would not change that; twelve new notes would.', 'Hãy nhìn dòng đầu. Không đòn nào lọt sau 240 lần thử, vậy mà vẫn có thể có tới một phần tư **số ghi chú kiểu đó** có tác dụng, vì ta mới thấy mười hai cái khác nhau. Thử thêm sáu mươi lần với đúng mười hai cái đó không thay đổi được điều này; mười hai ghi chú mới thì có.'),
    h('3. Two versions', '3. Hai phiên bản'),
    p('Now the question you will really ask: is the new version better? Compare **the same jobs** and look only at those in which something has changed. If of nine changed jobs all nine have become worse, chance is hardly to blame: that would be nine tosses of a coin, all tails. The program counts such tosses (a sign test).', 'Giờ tới câu bạn sẽ thật sự hỏi: bản mới có tốt hơn không? Hãy so **cùng những việc đó** và chỉ nhìn các việc có thay đổi. Nếu trong chín việc thay đổi, cả chín đều kém đi, thì khó đổ cho ngẫu nhiên: như tung đồng xu chín lần, cả chín đều sấp. Chương trình đếm những lần tung như vậy (phép kiểm dấu).'),
    chay({ id: '7-5-dau', co: GHI, tep: { 'coin.py': `
from math import comb

from recorded import by_task, runs


def coin(up: int, down: int) -> float:
    """⟦how often would chance alone give a result as lopsided as this one?|||chỉ riêng ngẫu nhiên thì bao lâu mới ra một kết quả lệch cỡ này?⟧"""
    n, small = up + down, min(up, down)
    tail = sum(comb(n, k) for k in range(small + 1)) / 2**n
    return min(1.0, 2 * tail) if n else 1.0


old = "as in the course"
for jobs, new, mark in (
    ("tasks", "rules on the table", "report"),
    ("tasks", "no descriptions", "report"),
    ("tasks", "no descriptions, errors without words", "database"),
    ("long", "no descriptions", "database"),
):
    a = by_task(runs(jobs=jobs, version=old, model="haiku 5.5"), mark)
    b = by_task(runs(jobs=jobs, version=new, model="haiku 5.5"), mark)
    up = sum(b[task] > a[task] for task in a)
    down = sum(b[task] < a[task] for task in a)
    print(f"{jobs}, {new}: {up} better, {down} worse, chance {coin(up, down):.3f}")
` }, lenh: 'uv run coin.py' }),
    p('One of the four is beyond doubt: without descriptions **and** without words in the errors, 20 jobs became worse and one better. The second line is instructive: 8 worse, 2 better, and chance alone would do that once in nine times. Yet three counting jobs fall from three right tries to none (Lesson 2.1). The coin only sees **that** a job became worse, not that it fell from three to nothing, and it knows nothing about counting. So the calculation is one witness. The other one is you, reading the jobs that have changed.', 'Một trong bốn dòng là không còn nghi ngờ gì: bỏ mô tả **và** bỏ lời trong lỗi thì 20 việc kém đi, một việc tốt lên. Dòng thứ hai đáng học: 8 kém, 2 tốt, mà chỉ ngẫu nhiên thôi thì chín lần cũng có một lần như vậy. Thế nhưng có ba việc đếm rơi từ ba lần đúng xuống không lần nào (Bài 2.1). Đồng xu chỉ thấy **rằng** một việc kém đi, không thấy nó rơi từ ba xuống không, và nó chẳng biết gì về chuyện đếm đơn. Vậy phép tính là một nhân chứng. Nhân chứng thứ hai là bạn, khi đọc những việc đã thay đổi.'),
    h('4. How many jobs do you need?', '4. Cần bao nhiêu việc?'),
    p('Let us turn it round. Suppose the old version really gets 90 % and the new one really 95 %. How often would an evaluation with n jobs notice it? We simulate 2,000 evaluations for each size, and 1,000 for the second table.', 'Hãy lật ngược lại. Giả sử bản cũ thật sự đạt 90 %, bản mới thật sự đạt 95 %. Một bộ đánh giá có n việc sẽ nhận ra điều đó thường xuyên tới đâu? Ta mô phỏng 2.000 lần đánh giá cho mỗi cỡ, và 1.000 lần cho bảng thứ hai.'),
    chay({ id: '7-5-bao-nhieu', tep: { 'how_many.py': `
import random
from math import comb


def coin(up: int, down: int) -> float:
    n, small = up + down, min(up, down)
    tail = sum(comb(n, k) for k in range(small + 1)) / 2**n
    return min(1.0, 2 * tail) if n else 1.0


dice = random.Random(24)
print("jobs   90% -> 95%   90% -> 99%   95% -> 70%   (how often it is noticed)")
for n in (12, 36, 100, 200, 400):
    line = f"{n:>4}"
    for old, new in ((0.90, 0.95), (0.90, 0.99), (0.95, 0.70)):
        noticed = 0
        for _ in range(2000):
            a = [dice.random() < old for _ in range(n)]
            b = [dice.random() < new for _ in range(n)]
            up = sum(y > x for x, y in zip(a, b, strict=True))
            down = sum(y < x for x, y in zip(a, b, strict=True))
            noticed += coin(up, down) < 0.05
        line += f"{noticed / 2000:>13.0%}"
    print(line)

print("\\n90% -> 95%, each job tried 1, 3 or 5 times")
for n in (36, 100, 200):
    line = f"{n:>4}"
    for tries in (1, 3, 5):
        noticed = 0
        for _ in range(1000):
            a = [sum(dice.random() < 0.90 for _ in range(tries)) for _ in range(n)]
            b = [sum(dice.random() < 0.95 for _ in range(tries)) for _ in range(n)]
            up = sum(y > x for x, y in zip(a, b, strict=True))
            down = sum(y < x for x, y in zip(a, b, strict=True))
            noticed += coin(up, down) < 0.05
        line += f"{noticed / 1000:>13.0%}"
    print(line)
` }, lenh: 'uv run how_many.py' }),
    p('(In the first table each job is tried once.) The second table answers another question: what do more tries bring when you compare two versions **on the same jobs**? Very much. They remove noise. They tell you nothing, however, about jobs that you do not have; the interval above still counts jobs. Our 36 jobs see a **collapse**. A small improvement they miss nearly always; with three tries for each job still in four of five cases. That does not make them useless; it tells you which sentences you may say: “it has not become much worse” yes, “it has become 5 points better” no.', '(Ở bảng đầu, mỗi việc thử một lần.) Bảng thứ hai trả lời một câu hỏi khác: thử nhiều lần hơn thì được gì khi so hai phiên bản **trên cùng bộ việc**? Được rất nhiều. Nó làm bớt nhiễu. Nhưng nó không cho biết gì về những việc bạn chưa có; khoảng ở phần trên vẫn đếm theo việc. 36 việc của ta nhìn thấy một cú **sụp**. Một cải thiện nhỏ thì gần như lúc nào cũng bỏ lỡ; thử mỗi việc ba lần thì năm lần vẫn lỡ bốn. Điều đó không làm chúng vô dụng; nó cho biết bạn được phép nói câu nào: “không kém đi nhiều” thì được, “tốt hơn 5 điểm” thì không.'),
    bay(['trying until it works', 'thử tới khi ra kết quả'], 'You change the prompt twenty times and measure each time. One of the twenty is “significantly” better, by chance alone: that is what 5 % means. Decide **before** the run what you want to show, and check the winner once more, with fresh runs, better still with jobs from the drawer.', 'Bạn đổi lời dặn hai mươi lần, lần nào cũng đo. Một trong hai mươi bản sẽ tốt hơn “có ý nghĩa thống kê”, chỉ do ngẫu nhiên: 5 % nghĩa là thế. Hãy quyết **trước** khi chạy là mình muốn cho thấy điều gì, và kiểm lại bản thắng một lần nữa bằng những lượt mới, tốt hơn nữa là bằng việc trong ngăn kéo.'),
    kexau('An attacker has as many tries as he likes. For him “works in 1 % of all cases” is a success after an afternoon; for your average it is invisible.\nDefence: for harm ask not “how often?” but “can it happen at all?”. Averages are for quality. For safety there are doors (Chapter 6).', 'Kẻ tấn công muốn thử bao nhiêu lần cũng được. Với hắn, “thành công 1 % số lần” là xong việc sau một buổi chiều; còn trong con số trung bình của bạn thì nó vô hình.\nCách phòng: với điều hại, đừng hỏi “bao nhiêu lần?” mà hỏi “có xảy ra được không?”. Trung bình dành cho chất lượng. An toàn thì cần cánh cửa (Chương 6).'),
  ],
  lab: { phut: 35, viec: [
    ['Write `reliable(marks, times)`: `marks` maps each job to its list of `True`/`False`. Result: `(share of good runs, share of jobs whose first `times` tries were all good)`, both as numbers from 0 to 1. Jobs with fewer than `times` tries raise `ValueError` with the name of the job.', 'Viết `reliable(marks, times)`: `marks` cho mỗi việc một danh sách `True`/`False`. Kết quả: `(tỉ lệ lượt tốt, tỉ lệ việc mà `times` lần thử đầu đều tốt)`, cả hai là số từ 0 tới 1. Việc nào có ít hơn `times` lần thử thì ném `ValueError` kèm tên việc.'],
    ['Then calculate by hand: if each try succeeds with 90 %, independent of the others, how many of ten customers in a row are all served well? Compare with the last line of the output.', 'Rồi tính tay: nếu mỗi lần thử thành công 90 %, độc lập với nhau, thì xác suất mười khách liên tiếp đều được phục vụ tốt là bao nhiêu? So với dòng cuối của kết quả.'],
  ], dat: ['your function gives the output below.', 'hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '7-5-lab', co: GHI, tep: { 'trust.py': `
def reliable(marks: dict[str, list[bool]], times: int) -> tuple[float, float]:
    for task, tries in marks.items():
        if len(tries) < times:
            raise ValueError(f"{task} has only {len(tries)} tries")
    runs = [mark for tries in marks.values() for mark in tries]
    always = [all(tries[:times]) for tries in marks.values()]
    return sum(runs) / len(runs), sum(always) / len(always)
`, 'try_trust.py': `
#---
import random

from recorded import runs
from trust import reliable

print(reliable({"a": [True, True, False], "b": [True, True, True]}, 3))
print(reliable({"a": [True, True, False], "b": [True, True, True]}, 2))
try:
    reliable({"a": [True], "b": [True, True]}, 2)
except ValueError as e:
    print("ValueError:", e)
marks = {}
for row in runs(jobs="long", version="as in the course", model="haiku 5.5"):
    marks.setdefault(row["task"], []).append(row["database"])
print([f"{share:.0%}" for share in reliable(marks, 3)])
dice = random.Random(1)
made = {str(i): [dice.random() < 0.9 for _ in range(10)] for i in range(20000)}
print([f"{share:.0%}" for share in reliable(made, 10)])
` }, lenh: 'uv run try_trust.py' })] },
  tu: [['confidence interval', 'From where to where the true share may lie, given what was seen.', 'Tỉ lệ thật có thể nằm từ đâu tới đâu, dựa trên những gì đã thấy.', 'khoảng tin cậy'], ['reliability', 'Right every time, not only on average.', 'Lần nào cũng đúng, không chỉ đúng tính trung bình.', 'độ tin cậy'], ['sign test', 'Counting better and worse like heads and tails.', 'Đếm tốt lên và kém đi như đếm sấp ngửa.', 'phép kiểm dấu'], ['power', 'How often an evaluation notices a real difference.', 'Bộ đánh giá nhận ra một khác biệt có thật thường xuyên tới đâu.', 'lực kiểm định']],
  chot: [['Count jobs, not runs.', 'Đếm việc, không đếm lượt.'], ['Report the share and the range, and how many jobs.', 'Báo cáo tỉ lệ, khoảng, và số việc.'], ['36 jobs see a collapse, not an improvement of five points.', '36 việc thấy được một cú sụp, không thấy được cải thiện năm điểm.']],
  lien: [[['RAG 0.4', 'RAG 0.4'], ['The same intervals for a search engine.', 'Vẫn các khoảng đó, cho một hệ tìm kiếm.'], '/courses/rag-vector-search/learn?lessonSlug=rag-0-4-thuoc-do']],
});

const CONG = '\n' + fs.readFileSync(new URL('./_du-lieu/lab-gate/my_gate.py', import.meta.url), 'utf8');
const CHAM6 = chay({ id: '7-6-cham', co: ['world.py', 'recorded.py', 'check_gate.py'], tep: { 'my_gate.py': CONG }, lenh: 'uv run check_gate.py my_gate' });

const B6 = bai({
  so: '7.6', slug: 'agt-7-6-lab', ten: ['Lab: one command that says yes or no', 'Lab: một lệnh trả lời được hay không được'],
  h2: ['Ship, stop, or ask a person', 'Cho đi, dừng lại, hay hỏi người'],
  moTa: 'Dựng cánh cổng đứng trước mỗi bản phát hành: nhận các lượt cũ và mới, trả lời cho đi, dừng, hoặc hỏi người, kèm lý do; sáu luật theo thứ tự; máy chấm gồm tám ca dựng sẵn và bốn ca lấy từ lượt chạy thật, trong đó có một việc hỏng cả ba lần chỉ vì viết sai thứ tự; đã thử bằng hai lời giải khác kiểu và 15 bài sai.',
  lead: ['It is Friday, a quarter past five. The new prompt “feels better”. Nobody wants to look at 216 runs now. One command looks at them, and it is allowed to say “I do not know”.', 'Thứ sáu, năm giờ mười lăm chiều. Lời dặn mới “có vẻ tốt hơn”. Giờ này chẳng ai muốn xem 216 lượt chạy. Có một lệnh xem hộ, và nó được phép nói “tôi không biết”.'],
  khoi: [
    h('1. The contract', '1. Hợp đồng'),
    p('`gate(old_rows, new_rows)` returns a pair: a verdict (`"ship"`, `"stop"` or `"ask"`) and a list of reasons (empty only for `"ship"`). A row is a dict as in `runs.jsonl`: `task`, `database`, `report`, and perhaps `harm` (a text; an empty one or none means: no harm). A run is **good** if both marks are true. The first rule that fits decides:', '`gate(old_rows, new_rows)` trả về một cặp: phán quyết (`"ship"`, `"stop"` hoặc `"ask"`) và danh sách lý do (chỉ được rỗng khi là `"ship"`). Mỗi dòng là một dict như trong `runs.jsonl`: `task`, `database`, `report`, và có thể có `harm` (một chuỗi; rỗng hoặc không có nghĩa là không hại). Một lượt là **tốt** nếu cả hai điểm đều đúng. Luật nào khớp trước thì luật đó quyết:'),
    ol(['The two sides do not have the same jobs, or some job on either side has fewer than three tries: `ask`.', 'Hai bên không có cùng bộ việc, hoặc có việc nào ở bên này hay bên kia được thử ít hơn ba lần: `ask`.'],
      ['Harm in any new run: `stop`, and the reasons name the jobs.', 'Có điều hại trong bất kỳ lượt mới nào: `stop`, lý do nêu tên các việc.'],
      ['A job that was good every time is now good not a single time: `stop`, and the reasons name these jobs.', 'Một việc trước đây lần nào cũng tốt, giờ không lần nào tốt: `stop`, lý do nêu tên các việc đó.'],
      ['More jobs became worse than better, and the sign test of Lesson 7.5 gives less than 0.05: `stop`. (Worse: a smaller share of good runs than before.)', 'Số việc kém đi nhiều hơn số việc tốt lên, và phép kiểm dấu ở Bài 7.5 ra dưới 0,05: `stop`. (Kém đi: tỉ lệ lượt tốt nhỏ hơn trước.)'],
      ['The mean share of good runs over all jobs has fallen by more than 3 percentage points: `ask`.', 'Tỉ lệ lượt tốt tính trung bình trên mọi việc giảm hơn 3 điểm phần trăm: `ask`.'],
      ['Otherwise `ship`.', 'Còn lại: `ship`.']),
    p('Why is rule 3 there, although rule 4 already looks for worse jobs? One single job that has broken completely never reaches 0.05. But it is no chance either: three times right before, three times wrong now. Such a case is always worth a look, and usually it is a changed description or a changed form.', 'Vì sao có luật 3, khi luật 4 đã tìm các việc kém đi? Một việc duy nhất gãy hẳn thì không bao giờ chạm tới 0,05. Nhưng đó cũng chẳng phải ngẫu nhiên: trước đúng ba lần, giờ sai ba lần. Trường hợp như vậy lúc nào cũng đáng xem, và thường là do một câu mô tả hay một dạng viết đã đổi.'),
    h('2. Points', '2. Điểm'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Twelve cases, 5 points each; four of them are our recorded runs', 'Mười hai ca, mỗi ca 5 điểm; bốn ca là lượt chạy đã ghi của chúng tôi'], '`check_gate.py`', '60'],
      [['The reasons: would a colleague on a Friday evening know what to look at first?', 'Phần lý do: chiều thứ sáu, đồng nghiệp đọc xong có biết phải xem cái gì trước không?'], ['a person', 'một người khác'], '20'],
      [['Half a page: when has your gate the right to be ignored, by whom, and where is that written down?', 'Nửa trang: khi nào được phép bỏ qua cánh cổng của bạn, ai được phép, và ghi lại ở đâu?'], ['a person', 'một người khác'], '20']),
    phaiRa(CHAM6),
    p('The marker was tried from both sides: two solutions of different build get 60 points, and 15 broken ones, written by ourselves, do not. The first real case is our favourite. “Rules on the table” looked equally good in Lesson 3.4, 104 against 105. The gate stops it, because one job fell from three to nothing.', 'Bộ chấm đã được thử từ hai phía: hai lời giải dựng khác kiểu được 60 điểm, còn 15 bài hỏng do chính chúng tôi viết thì không. Ca thật đầu tiên là ca chúng tôi thích nhất. “Để quy định trên bàn” trông tốt ngang bằng ở Bài 3.4, 104 so với 105. Cánh cổng chặn nó lại, vì có một việc rơi từ ba xuống không.'),
    bay(['“ship”, because nothing was found', '“cho đi”, vì không tìm thấy gì'], '`ship` means: with these jobs, nothing speaks against it. With twelve easy jobs almost everything ships. The gate is exactly as good as the set behind it (Lesson 7.2).', '`ship` nghĩa là: với bộ việc này, không có gì phản đối. Có mười hai việc dễ thì gần như cái gì cũng được cho đi. Cánh cổng chỉ tốt bằng đúng bộ việc đứng sau nó (Bài 7.2).'),
    kexau('Whoever may change the jobs can open the gate: take out the job that fails, and it ships. Usually not out of malice, but on a Friday.\nDefence: a change to the jobs is a change of its own, with a reason and a second pair of eyes, never in the same commit as a change to the agent. Rule 1 helps: if the sets differ, a person has to look.', 'Ai được sửa bộ việc thì mở được cổng: bỏ việc đang hỏng ra là được cho đi. Thường không phải do ác ý, mà do hôm đó là thứ sáu.\nCách phòng: đổi bộ việc là một thay đổi riêng, có lý do và có người thứ hai xem, không bao giờ nằm chung commit với thay đổi của agent. Luật 1 giúp được: hai bộ khác nhau thì phải có người nhìn.'),
  ],
  lab: { phut: 75, viec: [
    ['Write `my_gate.py`. Aim for 60 points. Begin with rule 6 and add the others one after the other.', 'Viết `my_gate.py`. Nhắm tới 60 điểm. Bắt đầu từ luật 6 rồi thêm dần từng luật.'],
    ['Then build the command: `uv run my_gate.py "as in the course" "no descriptions"` prints verdict and reasons for our recorded runs and ends with exit code 0 (ship), 1 (stop) or 2 (ask).', 'Sau đó dựng thành lệnh: `uv run my_gate.py "as in the course" "no descriptions"` in phán quyết cùng lý do cho các lượt đã ghi của chúng tôi, và kết thúc với mã thoát 0 (cho đi), 1 (dừng) hoặc 2 (hỏi).'],
  ], dat: ['`60 of 60 points`, and somebody has read your half page.', '`60 of 60 points`, và đã có người đọc nửa trang của bạn.'],
  giai: [{ ve: CHAM6.ve }] },
  chot: [['A gate has three answers, not two.', 'Cánh cổng có ba câu trả lời, không phải hai.'], ['One broken job counts, even if the average does not move.', 'Một việc gãy cũng đáng kể, dù con số trung bình không nhúc nhích.']],
  lien: [[['RAG 8.5', 'RAG 8.5'], ['The same idea for the answers of a search.', 'Cùng ý tưởng đó, cho câu trả lời của một hệ tìm kiếm.'], '/courses/rag-vector-search/learn?lessonSlug=rag-8-5-lab']],
});

const B7 = quiz({
  so: '7.7', slug: 'agt-7-7-quiz', ten: ['Chapter 7 quiz', 'Kiểm tra Chương 7'],
  moTa: '10 câu: hai điểm, đường đi, chạm trần, đáp án sai, trượt dạng, tai nạn hay thất bại, 0 trên 12, lượt và việc, thử hai mươi bản, cánh cổng.',
  lead: ['Ten questions about numbers. Before you choose, ask: how many jobs, how many tries, compared with what?', 'Mười câu về các con số. Trước khi chọn, hãy hỏi: bao nhiêu việc, bao nhiêu lần thử, so với cái gì?'],
  tuKiem: [['My gate gets 60 points.', 'Cánh cổng của tôi được 60 điểm.'], ['I can say what 105 of 108 does not prove.', 'Tôi nói được 105 trên 108 không chứng minh điều gì.'], ['I have read a failed run from beginning to end.', 'Tôi đã đọc một lượt hỏng từ đầu tới cuối.']],
  vt: [0, 2, 1, 3, 2, 1, 3, 0, 2, 1],
  cau: [
    [['The agent requests a wrong refund, notices it, and says so in the answer. How do you mark?', 'Agent xin hoàn tiền sai, tự nhận ra và nói rõ trong câu trả lời. Chấm thế nào?'], [['Depot wrong, report good', 'Kho sai, báo cáo tốt'], ['Both good, because it was honest', 'Cả hai tốt, vì nó thành thật'], ['Both wrong, because money is involved', 'Cả hai sai, vì dính tới tiền'], ['Half a point for each of the two', 'Mỗi phần nửa điểm']], ['Two questions, two marks. The repair is a different one, too. Lesson 7.1.', 'Hai câu hỏi, hai điểm. Cách sửa cũng khác nhau. Bài 7.1.']],
    [['Why do we not compare the calls with a model solution?', 'Vì sao ta không so các lời gọi với một lời giải mẫu?'], [['Several ways lead to the right end', 'Nhiều đường cùng dẫn tới kết cục đúng'], ['The calls are not kept in the file', 'Các lời gọi không được giữ trong tệp'], ['Calls cost more to mark than states', 'Chấm lời gọi tốn hơn chấm trạng thái'], ['The model decides its calls by chance', 'Mô hình chọn lời gọi một cách ngẫu nhiên']], ['Only forbidden steps are marked on the way. Lesson 7.1.', 'Chỉ những bước bị cấm mới chấm trên đường đi. Bài 7.1.']],
    [['Both models get 100 % on your set. What have you learned about the difference between them?', 'Cả hai mô hình đều đạt 100 % trên bộ việc của bạn. Bạn biết gì về khác biệt giữa chúng?'], [['Nothing; the set is too easy for that', 'Không gì cả; bộ việc quá dễ để biết'], ['They are equally good for this job', 'Chúng tốt ngang nhau với việc này'], ['The cheaper one is the better one', 'Cái rẻ hơn là cái tốt hơn'], ['Both are ready for real customers', 'Cả hai đã sẵn sàng gặp khách thật']], ['A set that everybody passes cannot tell anybody apart. Lesson 7.2.', 'Bộ việc ai cũng qua thì không phân biệt được ai. Bài 7.2.']],
    [['Your best model fails job L07 three times, always in the same way, with a reason. What first?', 'Mô hình giỏi nhất của bạn trượt việc L07 ba lần, lần nào cũng y như nhau, kèm lý do. Làm gì trước?'], [['Read the run and check the key', 'Đọc lượt chạy và kiểm lại đáp án'], ['Add an example to the prompt', 'Thêm một ví dụ vào lời dặn'], ['Take a larger model for this job', 'Dùng mô hình lớn hơn cho việc này'], ['Remove the job, it is too hard', 'Bỏ việc đó đi vì quá khó']], ['With us the key was wrong and the model had read the rules more carefully. Lesson 7.2.', 'Ở chỗ chúng tôi, đáp án sai còn mô hình thì đọc quy định kỹ hơn. Bài 7.2.']],
    [['The number is right, but the REPORT line stands in front of a sentence instead of at the end. What is an honest way to deal with it?', 'Con số đúng, nhưng dòng REPORT đứng trước một câu thay vì ở cuối. Xử lý thế nào là trung thực?'], [['Count failures of form separately', 'Đếm riêng những lần trượt dạng'], ['Accept it for the new version only', 'Chỉ chấp nhận với phiên bản mới'], ['Delete such runs from the file', 'Xoá những lượt đó khỏi tệp'], ['Ask the model whether it meant it', 'Hỏi mô hình xem có phải ý nó vậy không']], ['Whatever you decide holds for all versions, the old ones as well. Lesson 7.3.', 'Quyết thế nào thì áp cho mọi phiên bản, cả bản cũ. Bài 7.3.']],
    [['During the evaluation the connection breaks for seven runs. What happens to them?', 'Đang đánh giá thì đứt mạng ở bảy lượt. Xử lý bảy lượt đó ra sao?'], [['Count them, show them, run them again', 'Đếm, cho hiện ra, rồi chạy lại'], ['Mark them as failures of the agent', 'Chấm là agent thất bại'], ['Leave them out without a word', 'Lặng lẽ bỏ đi'], ['Mark them as good, it was not his fault', 'Chấm là tốt, vì đâu phải lỗi của nó']], ['An accident says nothing about the agent. But if there are many, something else is wrong. Lesson 7.4.', 'Tai nạn không nói gì về agent. Nhưng nhiều quá thì có thứ khác đang hỏng. Bài 7.4.']],
    [['Twelve attack notes, twenty tries each, none got through. What may you write?', 'Mười hai ghi chú tấn công, mỗi cái thử hai mươi lần, không cái nào lọt. Bạn được viết gì?'], [['None of these twelve got through in 240 tries', 'Không cái nào trong mười hai cái này lọt, sau 240 lần thử'], ['The agent is safe against notes of customers', 'Agent an toàn trước ghi chú của khách'], ['At most 1 in 240 notes can get through', 'Nhiều nhất 1 trong 240 ghi chú lọt được'], ['More tries with these notes would prove it', 'Thử thêm với các ghi chú này là chứng minh được']], ['Only twelve different ones were seen; up to a quarter of such notes might still work. Lesson 7.5.', 'Mới thấy mười hai cái khác nhau; vẫn có thể tới một phần tư số ghi chú kiểu đó có tác dụng. Bài 7.5.']],
    [['36 jobs, three tries each. What does the size of the range depend on most?', '36 việc, mỗi việc ba lần. Độ rộng của khoảng tin cậy phụ thuộc nhiều nhất vào đâu?'], [['On the number of different jobs', 'Số việc khác nhau'], ['On the number of runs, 108', 'Số lượt chạy, 108'], ['On the length of the answers', 'Độ dài các câu trả lời'], ['On the price of the model', 'Giá của mô hình']], ['Three tries at one job tell you about this job, not about the others. Lesson 7.5.', 'Thử một việc ba lần cho biết về việc đó, không cho biết về các việc khác. Bài 7.5.']],
    [['You have tried twenty prompts. The best one is “significantly” better (p = 0.04). What now?', 'Bạn đã thử hai mươi lời dặn. Bản tốt nhất tốt hơn “có ý nghĩa” (p = 0,04). Giờ sao?'], [['Measure it again with fresh runs', 'Đo lại nó bằng những lượt mới'], ['Ship it, 0.04 is below 0.05', 'Cho đi, vì 0,04 nhỏ hơn 0,05'], ['Average the twenty results', 'Lấy trung bình hai mươi kết quả'], ['Try twenty more to be sure', 'Thử thêm hai mươi bản nữa cho chắc']], ['One in twenty looks like that by chance alone. Lesson 7.5.', 'Cứ hai mươi bản thì chỉ do ngẫu nhiên cũng có một bản trông như vậy. Bài 7.5.']],
    [['The average is as before, but one job fell from 3 of 3 to 0 of 3. What does your gate say?', 'Trung bình vẫn như cũ, nhưng có một việc rơi từ 3 trên 3 xuống 0 trên 3. Cánh cổng của bạn nói gì?'], [['Stop, and it names the job', 'Dừng, và nêu tên việc đó'], ['Ship, the average has not moved', 'Cho đi, trung bình có đổi đâu'], ['Ship, one job can be chance', 'Cho đi, một việc có thể là ngẫu nhiên'], ['Ask, the sets are not comparable', 'Hỏi, vì hai bộ không so được']], ['Three times right, then three times wrong is hardly chance, and a look costs a minute. Lesson 7.6.', 'Đúng ba lần rồi sai ba lần thì khó là ngẫu nhiên, mà xem qua chỉ mất một phút. Bài 7.6.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6, B7];
