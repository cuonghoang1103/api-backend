/** Chương 11: agent chạy nhiều giờ. Rút điện thật (tiến trình bị tắt) và rút điện ở từng dòng mã. Mô hình trong bài là mô hình giả. Xem _KE-HOACH.md. */
import { bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, lay, quiz, thieu } from './_chung.mjs';
import MA from './_ma.mjs';

const NEN = ['world.py', 'tools.py', 'turns.py', 'wire.py', 'claude.py', 'gpt.py', 'model.py', 'claim.py', 'loop.py', 'agent.py', 'doors.py', 'mcp_night.py'];
const BEN = [...NEN, 'journal.py', 'durable.py'];
const TAT = [...BEN, 'plug.py'];

const VIEC = `
from durable import go_on
from turns import Call, Turn

STEPS = [
    ("find_parcel", {"code": "SM-1006"}),
    ("read_rules", {"topic": "hoan-tien"}),
    ("request_refund", {"code": "SM-1006", "amount": 9000, "reason": "Trễ."}),
]
asked = 0


def model(system, history, tools, name):
    """⟦a fake model for SM-1006; it counts how often it is asked|||mô hình giả cho SM-1006; nó đếm số lần được hỏi⟧"""
    global asked
    asked += 1
    n = sum(isinstance(item, Turn) for item in history)
    if n == len(STEPS):
        return Turn("Đã đề nghị hoàn 9.000 đồng.")
    return Turn("", [Call(f"c{n}", *STEPS[n])])


def work(db, **more):
    return go_on(db, "refund-1006", "Hoàn cước SM-1006.", "test", ask=model, **more)
`;

const B1 = bai({
  so: '11.1', slug: 'agt-11-1-luu-va-chay-tiep', ten: ['Save, die, go on', 'Lưu lại, chết, rồi chạy tiếp'],
  h2: ['A program that expects to die', 'Một chương trình biết trước mình sẽ chết'],
  moTa: 'Việc dài thì thế nào cũng gặp khởi động lại, triển khai bản mới, mất điện; ghi nhật ký từng bước trong cùng cơ sở dữ liệu; vòng lặp không giữ gì trong bộ nhớ mà lần nào cũng dựng lại lịch sử từ nhật ký; tắt ngang tiến trình thật nhiều lần và xem nó đi tiếp; phanh cũng phải sống qua cái chết; và khi nào thì chưa cần tới tất cả những thứ này.',
  lead: ['So far a job took a few seconds. Now think of one that goes through three hundred late parcels, or that waits until the manager has had breakfast. During that time a new version is installed, a computer restarts, a cable is pulled. That is not an accident any more, it is a normal Tuesday. So we stop asking “what if it dies?” and build a loop for which dying is part of the job.', 'Tới giờ mỗi việc chỉ mất vài giây. Hãy nghĩ tới một việc phải đi qua ba trăm đơn trễ, hoặc phải đợi quản lý ăn sáng xong. Trong lúc đó người ta cài bản mới, máy khởi động lại, ai đó vấp dây điện. Đó không còn là tai nạn, đó là một ngày thứ Ba bình thường. Vậy ta thôi hỏi “lỡ nó chết thì sao?” và dựng một vòng lặp coi chuyện chết là một phần công việc.'],
  khoi: [
    h('1. A diary instead of a memory', '1. Nhật ký thay cho trí nhớ'),
    p('In Lesson 1.2 we saved the whole history into one file after each round. Now we write a **diary**: one line for each step, only ever added. And it lies in the same database as the parcels. Why that matters so much, the next lesson shows.', 'Ở Bài 1.2, sau mỗi lượt ta lưu cả lịch sử vào một tệp. Giờ ta ghi **nhật ký**: mỗi bước một dòng, chỉ thêm chứ không sửa. Và nó nằm trong cùng cơ sở dữ liệu với các đơn hàng. Vì sao điều đó quan trọng tới vậy thì bài sau sẽ cho thấy.'),
    ma('python', MA['journal.py'].ma, 'journal.py'),
    h('2. A loop without anything in its head', '2. Vòng lặp không giữ gì trong đầu'),
    ma('python', MA['durable.py'].ma, 'durable.py'),
    p('The most important line is `history, open_calls = journal.history()`, at the top of **every** round. The loop does not remember what it was doing. It reads the diary and asks: what is the next thing that is still missing? A result, then fetch it. A turn of the model, then ask. Nothing, then we are finished. So “start” and “go on” are the same function, and there is no special code for the case of a crash, which nobody would ever test.', 'Dòng quan trọng nhất là `history, open_calls = journal.history()`, nằm ở đầu **mỗi** vòng. Vòng lặp không nhớ mình đang làm gì. Nó đọc nhật ký rồi hỏi: thứ kế tiếp còn thiếu là gì? Thiếu một kết quả thì đi lấy. Thiếu một lượt của mô hình thì hỏi. Không thiếu gì thì xong. Vì vậy “bắt đầu” và “chạy tiếp” là cùng một hàm, và không có đoạn mã riêng cho lúc sập, loại mã mà chẳng ai từng chạy thử.'),
    h('3. Pull the plug', '3. Rút điện'),
    p('`plug.py` ends the program at the n-th line that our files execute, without any goodbye (`os._exit`). It is a tool for tests; it touches only the process in which it runs. You only have to use this file, you do not have to understand it. And be exact about what it does: here we kill the **process**, not the power of the machine. With a real power cut we rely on the promise of SQLite and of the disk that what is committed is on the disk; this test does not check that.', '`plug.py` tắt chương trình ở đúng dòng thứ n mà các tệp của ta chạy tới, không kịp chào (`os._exit`). Nó là đồ nghề để thử; chỉ đụng tới chính tiến trình đang chạy nó. Bạn chỉ cần dùng tệp này, không cần hiểu nó. Và nói cho chính xác nó làm gì: ở đây ta giết **tiến trình**, không rút dây điện của máy. Mất điện thật thì dựa vào lời hứa của SQLite và của ổ đĩa rằng thứ đã commit là đã nằm trên đĩa; phép thử này không kiểm điều đó.'),
    ma('python', MA['plug.py'].ma, 'plug.py'),
    chay({ id: '11-1-rut', co: TAT, tep: { 'job.py': VIEC, 'worker.py': `
import sys

import job
from mcp_night import shared_night
from plug import arm, disarm

arm(int(sys.argv[1]), real=True)
outcome = job.work(shared_night())
disarm()
print(outcome.state, "|", outcome.answer)
`, 'pull_the_plug.py': `
import random
import subprocess
import sys

from journal import Journal
from mcp_night import shared_night
from world import changes

dice = random.Random(7)
shared_night(new=True).close()
for start in range(1, 30):
    line = dice.randint(40, 260)
    done = subprocess.run([sys.executable, "worker.py", str(line)],
                          capture_output=True, text=True, encoding="utf-8")
    db = shared_night()
    steps = len(Journal(db, "refund-1006").rows())
    if done.returncode == 0:
        print(f"start {start}: finished, {steps} steps in the diary")
        print("  ", done.stdout.strip())
        print("  ", changes(db))
        break
    print(f"start {start}: power cut at line {line}, {steps} steps in the diary")
    db.close()
` }, lenh: 'uv run pull_the_plug.py' }),
    p('Every start gets a little further. Sometimes a start brings nothing new: it died before its first commit. That costs time, and nothing else.', 'Lần bật nào cũng đi thêm được một đoạn. Thỉnh thoảng có lần không thêm được gì: nó chết trước lần commit đầu tiên. Vậy chỉ tốn thời gian, không tốn gì khác.'),
    h('4. What it costs', '4. Cái giá của nó'),
    p('There is one thing that no diary can save: a question that was sent to the model and whose answer had not been written down when the light went out. It is asked again, and paid for again. Here we cut the power once at **each** line of the run, one after the other, and count.', 'Có một thứ không nhật ký nào cứu được: câu hỏi đã gửi cho mô hình mà câu trả lời chưa kịp ghi thì đèn tắt. Phải hỏi lại, và trả tiền lại. Ở đây ta rút điện một lần ở **từng** dòng của lượt chạy, hết dòng này tới dòng khác, rồi đếm.'),
    chay({ id: '11-1-gia', co: TAT, tep: { 'job.py': VIEC, 'every_line.py': `
from collections import Counter

import job
from mcp_night import shared_night
from plug import PowerCut, arm, disarm
from world import changes

RIGHT = [("refund", "SM-1006", 9000)]
questions, right, line = Counter(), 0, 0
while True:
    line += 1
    shared_night(new=True).close()
    job.asked, cut = 0, False
    db = shared_night()
    arm(line)
    try:
        job.work(db)
    except PowerCut:
        cut = True
    finally:
        disarm()
        db.close()  # ⟦what was not committed is gone|||thứ chưa commit thì mất⟧
    if not cut:
        break
    db = shared_night()
    job.work(db)
    questions[job.asked] += 1
    right += changes(db) == RIGHT
    db.close()
print(line - 1, "lines, a power cut at each of them,", right, "nights end right")
print("questions to the model:", dict(sorted(questions.items())))
` }, an: ['job.py'], lenh: 'uv run every_line.py' }),
    p('Without a cut the job needs four questions. With one, sometimes five; never more. Compare this with the simple loop of Chapter 1, which after a cut begins again from the start, with all its questions, and does not know that the refund already exists.', 'Không mất điện thì việc này cần bốn câu hỏi. Mất điện một lần thì đôi khi năm; không bao giờ hơn. So với vòng lặp đơn giản ở Chương 1: mất điện là làm lại từ đầu, hỏi lại từ đầu, và không hề biết đề nghị hoàn tiền đã có rồi.'),
    h('5. Do you need this?', '5. Bạn có cần tới nó không?'),
    ul(['The job takes ten seconds and only reads: no. Start again.', 'Việc mất mười giây và chỉ đọc: không. Làm lại từ đầu là xong.'],
      ['It changes something, but once, at the end: the trick of the next lesson is enough.', 'Nó có thay đổi, nhưng chỉ một lần ở cuối: mẹo ở bài sau là đủ.'],
      ['It runs for minutes, changes things on the way, or waits for people: yes. There are finished systems for this, for example LangGraph with a checkpointer, Temporal or DBOS. They remember the steps for many machines at once. But a step may be run again, so your tools still have to be **idempotent** (doing it twice is the same as doing it once): you need the next lesson all the same. LangGraph, for example, runs a node again from its beginning after a pause ([interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)). After this chapter you can read their documentation and know which questions to ask.', 'Nó chạy nhiều phút, thay đổi dọc đường, hoặc phải đợi người: có. Có những hệ thống làm sẵn, ví dụ LangGraph kèm checkpointer, Temporal hay DBOS. Chúng nhớ các bước cho nhiều máy cùng lúc. Nhưng một bước có thể được chạy lại, nên tool của bạn vẫn phải **lặp lại vô hại** (làm hai lần cũng như một lần): bài sau vẫn cần. Ví dụ LangGraph chạy lại cả nút từ đầu sau một lần tạm dừng ([interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)). Học xong chương này, bạn đọc được tài liệu của chúng và biết phải hỏi gì.']),
    bay(['the brakes start again at zero', 'phanh lại đếm từ số không'], 'If the program counts its rounds in a variable, a run that crashes every ten rounds has no limit at all: it is started again, and again, and pays each time. `durable.py` counts the turns **in the diary**. The same must hold for money and for the time since the beginning. And for our own doors: `Careful` (20 calls) and `in_order` from Chapter 6 remember in memory. After a restart they have forgotten that nineteen calls are used up and that the customer has been told. In a long job such doors have to read the diary, too.', 'Nếu chương trình đếm lượt bằng một biến thì lượt chạy cứ mười lượt lại sập một lần sẽ chẳng có trần nào: nó được bật lại, rồi bật lại, lần nào cũng trả tiền. `durable.py` đếm số lượt **trong nhật ký**. Tiền và thời gian kể từ lúc bắt đầu cũng phải như vậy. Cả những cánh cửa của ta nữa: `Careful` (20 lời gọi) và `in_order` ở Chương 6 nhớ trong bộ nhớ. Bật lại là chúng quên mất đã dùng mười chín lời gọi, quên mất đã báo khách. Trong việc dài, những cánh cửa đó cũng phải đọc nhật ký.'),
    kexau('The diary is now the memory of the agent, and it lies around for days. Whoever can write a row into it can invent a result (“the manager has approved”), and the next start believes it (compare Lesson 1.2).\nDefence: the diary belongs into the database with its own rights, not into a file next to the upload folder. Only the program of the loop may add rows, nobody may change any, and it is deleted when the law or your promise to the customer says so: names and notes stand in it.', 'Nhật ký giờ là trí nhớ của agent, và nó nằm đó nhiều ngày. Ai ghi được một dòng vào đó thì bịa ra được một kết quả (“quản lý đã duyệt”), và lần bật sau sẽ tin (so với Bài 1.2).\nCách phòng: nhật ký nằm trong cơ sở dữ liệu với quyền riêng, không nằm trong một tệp cạnh thư mục tải lên. Chỉ chương trình của vòng lặp được thêm dòng, không ai được sửa dòng nào, và nó bị xoá khi luật hoặc lời hứa với khách yêu cầu: trong đó có tên và ghi chú.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `rebuild(rows)`. `rows` is a list like `[("job", "…"), ("turn", ["a", "b"]), ("result", "a", "text"), …]`: a turn names the calls it wants. Return `(rounds, missing, finished)`: the number of turns; the calls of the last turn that have no result yet, in order; `True` if the last turn wanted nothing.', 'Viết `rebuild(rows)`. `rows` là danh sách như `[("job", "…"), ("turn", ["a", "b"]), ("result", "a", "text"), …]`: mỗi turn nêu các lời gọi nó muốn. Trả `(rounds, missing, finished)`: số lượt; các lời gọi của lượt cuối chưa có kết quả, đúng thứ tự; `True` nếu lượt cuối không muốn gì.'],
    ['Write `next_step(rows, most)`: `"start"` for an empty diary, `"finished"`, `"do a"` (the first missing call), `"stop"` if `most` turns are reached and nothing is missing, otherwise `"ask"`.', 'Viết `next_step(rows, most)`: `"start"` khi nhật ký trống, `"finished"`, `"do a"` (lời gọi đầu tiên còn thiếu), `"stop"` nếu đã đủ `most` lượt và không thiếu gì, còn lại là `"ask"`.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '11-1-lab', tep: { 'my_diary.py': `
def rebuild(rows: list[tuple]) -> tuple[int, list[str], bool]:
    rounds, missing, finished = 0, [], False
    for kind, *data in rows:
        if kind == "turn":
            rounds += 1
            missing = list(data[0])
            finished = not missing
        elif kind == "result" and data[0] in missing:
            missing.remove(data[0])
    return rounds, missing, finished


def next_step(rows: list[tuple], most: int) -> str:
    if not rows:
        return "start"
    rounds, missing, finished = rebuild(rows)
    if finished:
        return "finished"
    if missing:
        return f"do {missing[0]}"
    return "stop" if rounds >= most else "ask"


#---
diary = [("job", "Hoàn cước SM-1006."), ("turn", ["a", "b"]),
         ("result", "a", "late"), ("result", "b", "half"),
         ("turn", ["c"]), ("result", "c", "ok"), ("turn", [])]
for n in range(len(diary) + 1):
    print(f"{n} rows: {next_step(diary[:n], 5)}")
print(rebuild(diary[:3]), rebuild(diary))
print(next_step(diary[:6], 2), "|", next_step(diary[:5], 2))
` }, lenh: 'uv run my_diary.py' })] },
  tu: [['journal', 'A list of steps to which one only adds.', 'Danh sách các bước, chỉ thêm chứ không sửa.', 'nhật ký'], ['durable', 'Survives the end of its process.', 'Sống qua được cái chết của tiến trình.', 'bền'], ['checkpoint', 'A state from which one can go on.', 'Một trạng thái mà từ đó chạy tiếp được.', 'điểm lưu']],
  chot: [['Write each step down before you take the next one.', 'Ghi lại từng bước trước khi làm bước sau.'], ['Starting and going on are the same function.', 'Bắt đầu và chạy tiếp là cùng một hàm.'], ['Brakes count in the diary, not in memory.', 'Phanh đếm trong nhật ký, không đếm trong bộ nhớ.']],
  lien: [[['Python 9.4', 'Python 9.4'], ['What happens to running tasks when a program is stopped politely.', 'Các việc đang chạy ra sao khi chương trình bị dừng một cách lịch sự.'], '/courses/python/learn?lessonSlug=py-9-4-loi-async']],
});

const OLD_POST = `
import sqlite3
import time


class Provider:
    def __init__(self, path):
        self.db = sqlite3.connect(path)
        self.db.execute("CREATE TABLE IF NOT EXISTS phones (key TEXT, code TEXT)")

    def send(self, key, code, text):
        known = "SELECT 1 FROM phones WHERE key = ?"
        if self.db.execute(known, [key]).fetchone():
            return "already sent"
        time.sleep(0.01)  # ⟦a network takes its time|||mạng nào cũng mất chút thời gian⟧
        self.db.execute("INSERT INTO phones VALUES (?, ?)", [key, code])
        self.db.commit()
        return "sent"


def deliver(db, provider):
    db.execute("CREATE TABLE IF NOT EXISTS done (message INTEGER PRIMARY KEY)")
    waiting = db.execute("SELECT rowid, code, text FROM messages WHERE rowid"
                         " NOT IN (SELECT message FROM done)").fetchall()
    for number, code, text in waiting:
        provider.send(f"night-23-12-message-{number}", code, text)
        db.execute("INSERT INTO done VALUES (?)", [number])
        db.commit()
`;

const B2 = bai({
  so: '11.2', slug: 'agt-11-2-dung-mot-lan', ten: ['Once, even if it runs twice', 'Chạy hai lần mà chỉ làm một lần'],
  h2: ['Did I already do that?', 'Việc này mình làm rồi hay chưa?'],
  moTa: 'Khe hở giữa “đã làm” và “đã ghi là đã làm”: rút điện ở từng dòng để tìm ra nó; vá bằng một lần commit duy nhất cho cả thay đổi lẫn nhật ký; hai tiến trình cùng chạy một việc; còn thế giới bên ngoài thì không có commit chung: hộp thư đi, khoá chống trùng, và lựa chọn thật thà khi nhà cung cấp không hỗ trợ khoá.',
  lead: ['You have pressed “pay”, the page freezes. Did it work? If you press again you may pay twice; if you do not, perhaps not at all. After each crash our agent stands in front of exactly this button. Today it learns to press it again without fear.', 'Bạn vừa bấm “thanh toán” thì trang đứng im. Được chưa? Bấm lại thì có khi trả hai lần; không bấm thì có khi chưa trả. Sau mỗi lần sập, agent của ta đứng trước đúng cái nút đó. Hôm nay nó học cách bấm lại mà không sợ.'],
  khoi: [
    h('1. The gap', '1. Khe hở'),
    p('In `durable.py` the change and its line in the diary go into the database with **one** `commit`. Is that just a matter of taste? We build the careless version: a door that commits the change at once. Then we cut the power at every line of both versions. (`job.py` is the one of Lesson 11.1.)', 'Trong `durable.py`, thay đổi và dòng nhật ký của nó vào cơ sở dữ liệu bằng **một** lần `commit`. Có phải chỉ là sở thích? Ta dựng bản cẩu thả: một cánh cửa commit thay đổi ngay lập tức. Rồi rút điện ở từng dòng của cả hai bản. (`job.py` là tệp của Bài 11.1.)'),
    chay({ id: '11-2-khe', co: TAT, tep: { 'job.py': VIEC, 'the_gap.py': `
import job
from loop import use
from mcp_night import shared_night
from plug import PowerCut, arm, disarm


def commits_early(db, call):
    result = use(db, call)
    db.commit()  # ⟦"to be on the safe side"|||"cho chắc ăn"⟧
    return result


def cut_at(line: int, door) -> bool:
    """⟦one night with a power cut at this line, then a second start|||một đêm mất điện ở dòng này, rồi bật lại lần hai⟧"""
    db = shared_night(new=True)
    arm(line)
    try:
        job.work(db, use=door)
        return False
    except PowerCut:
        return True
    finally:
        disarm()
        db.close()


for name, door in (("two commits", commits_early), ("one commit", use)):
    line, twice, never = 1, [], 0
    while cut_at(line, door):
        db = shared_night()
        job.work(db, use=door)
        n = db.execute("SELECT count(*) FROM refunds").fetchone()[0]
        db.close()
        if n > 1:
            twice.append(line)
        never += n == 0
        line += 1
    print(f"{name}: {line - 1} lines; refund twice: {len(twice)}, never: {never}")
` }, an: ['job.py'], lenh: 'uv run the_gap.py' }),
    p(`**${lay('11-2-khe', /two commits: .*twice: (\d+)/)} lines out of ${lay('11-2-khe', /two commits: (\d+) lines/)}.** That is the whole gap: from “the refund is saved” to “the diary knows it”. In a test you will hardly ever hit it. With a thousand runs a day and one restart in between, you will, and the customer finds it before you do. With one commit there is no such line, because there is no moment at which only one of the two is true.`, `**${lay('11-2-khe', /two commits: .*twice: (\d+)/)} dòng trong ${lay('11-2-khe', /two commits: (\d+) lines/)}.** Cả khe hở chỉ có vậy: từ lúc “đề nghị đã lưu” tới lúc “nhật ký biết điều đó”. Chạy thử thì hầu như không bao giờ trúng. Với một nghìn lượt mỗi ngày và một lần khởi động lại ở giữa, bạn sẽ trúng, và khách phát hiện trước bạn. Dùng một commit thì không có dòng nào như vậy, vì không có lúc nào mà chỉ một trong hai điều là thật.`),
    hinh(`
   two commits      refund ──commit── ✗ power fails ──✗ diary
                    after the restart: the diary knows nothing
                    ──▶ refund again: twice

   one commit       refund ─┐
                    diary  ─┴─commit   ✗ before: neither is there
                                       ✗ after:  both are there
`, `
   hai commit       hoàn cước ──commit── ✗ mất điện ──✗ nhật ký
                    bật lại: nhật ký không hay biết gì
                    ──▶ hoàn lần nữa: hai lần

   một commit       hoàn cước ─┐
                    nhật ký   ─┴─commit   ✗ trước đó: chưa có gì cả
                                          ✗ sau đó:   có đủ cả hai
`),
    h('2. Two starts at the same time', '2. Hai lần bật cùng lúc'),
    p('A supervisor thinks that the program is dead and starts a second one. But the first was only slow. Now two loops work on the same run (again with `job.py`).', 'Chương trình canh gác tưởng tiến trình đã chết nên bật cái thứ hai. Nhưng cái thứ nhất chỉ chậm thôi. Giờ có hai vòng lặp cùng làm một việc (vẫn dùng `job.py`).'),
    chay({ id: '11-2-hai', co: BEN, tep: { 'job.py': VIEC, 'two_at_once.py': `
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import job
from mcp_night import shared_night


def start(gate: Barrier) -> str:
    db = shared_night()
    gate.wait()
    try:
        return job.work(db).state
    finally:
        db.close()


ends, refunds = Counter(), Counter()
for _ in range(100):
    shared_night(new=True).close()
    gate = Barrier(2)
    with ThreadPoolExecutor(2) as pool:
        pair = sorted(pool.map(start, [gate, gate]))
    if "done" not in pair:  # ⟦both gave way: the supervisor starts it once more|||cả hai cùng nhường: phải bật lại lần nữa⟧
        job.work(shared_night())
    ends[tuple(pair)] += 1
    db = shared_night()
    refunds[db.execute("SELECT count(*) FROM refunds").fetchone()[0]] += 1
    db.close()
print("refunds in each of 100 nights:", dict(refunds))
print("one of them gave way:", any("elsewhere" in pair for pair in ends))
` }, an: ['job.py'], lenh: 'uv run two_at_once.py' }),
    p('The key `PRIMARY KEY (run, n)` does the work: step 5 of this run can exist only once. Whoever comes second gets an error, and since the change hangs on the same commit, his refund disappears with it (`rollback`). He ends with `elsewhere`; the other one is doing the job anyway. Watch the detail in `add`: the number is the one after the last step **we have read**. Our first version asked the table for the next free number right before writing. Then nobody ever collided, both wrote their steps one behind the other, and the key protected nothing. Only this test showed it. (One price remains: both have asked the model, so this round is paid for twice. The depot is right, the bill is a little higher.)', 'Khoá `PRIMARY KEY (run, n)` làm việc này: bước 5 của lượt chạy chỉ tồn tại được một lần. Ai tới sau thì gặp lỗi, và vì thay đổi nằm trong cùng lần commit, đề nghị hoàn của nó cũng biến mất theo (`rollback`). Nó kết thúc với `elsewhere`; đằng nào cái kia cũng đang làm việc đó. Để ý chi tiết trong `add`: con số là số ngay sau bước cuối mà **ta đã đọc**. Bản đầu của chúng tôi hỏi bảng xem số trống kế tiếp là bao nhiêu ngay trước khi ghi. Khi đó chẳng ai va vào ai, hai bên cứ ghi bước của mình nối đuôi nhau, và cái khoá không bảo vệ được gì. Chỉ phép thử này mới làm lộ ra. (Vẫn còn một cái giá: cả hai đều đã hỏi mô hình, nên lượt đó trả tiền hai lần. Kho thì đúng, hoá đơn cao hơn một chút.)'),
    h('3. The world outside has no commit', '3. Thế giới bên ngoài không có commit'),
    p('A text message goes to another company. There is no `commit` for “sent **and** noted”. Two simple ideas together solve it. First: the agent does not send, it only puts the message into an **outbox**, a table in our database (for us that is `messages`, and it has been so all along). Second: a separate program carries the messages out, and shows with each one a **key** that stays the same however often it is tried. Where does the key come from? From the table itself: in `world.py` the column `key` of `messages` fills itself with 32 random characters whenever a row is written. So it is born in the same commit as the wish.', 'Tin nhắn thì đi sang công ty khác. Không có `commit` nào cho “đã gửi **và** đã ghi”. Hai ý đơn giản ghép lại là giải được. Một: agent không gửi, nó chỉ bỏ tin vào **hộp thư đi**, một bảng trong cơ sở dữ liệu của ta (ở đây là `messages`, và từ đầu tới giờ vẫn vậy). Hai: một chương trình riêng mang tin đi, và đưa kèm mỗi tin một cái **khoá** giữ nguyên dù thử bao nhiêu lần. Khoá lấy ở đâu ra? Từ chính cái bảng: trong `world.py`, cột `key` của `messages` tự điền 32 ký tự ngẫu nhiên mỗi khi có dòng mới. Vậy nó sinh ra trong cùng lần commit với ý muốn.'),
    ma('python', MA['postman.py'].ma, 'postman.py'),
    chay({ id: '11-2-tin', co: [...TAT, 'postman.py'], tep: { 'phones.py': `
from pathlib import Path

from mcp_night import shared_night
from plug import PowerCut, arm, disarm
from postman import Provider, deliver

for knows_keys in (False, True):
    line, twice, cut = 0, 0, True
    while cut:
        line, cut = line + 1, False
        Path("phones.db").unlink(missing_ok=True)
        db = shared_night(new=True)
        db.execute("INSERT INTO messages (code, text) VALUES ('SM-1041', 'Mai.')")
        db.commit()
        phones = Provider("phones.db", knows_keys)
        arm(line)
        try:
            deliver(db, phones)
        except PowerCut:
            cut = True
        finally:
            disarm()
            db.close()
            phones.db.close()
        db, phones = shared_night(), Provider("phones.db", knows_keys)
        deliver(db, phones)  # ⟦the second start|||lần bật thứ hai⟧
        n = phones.db.execute("SELECT count(*) FROM phones").fetchone()[0]
        twice += n > 1
        assert n >= 1
        db.close()
        phones.db.close()
    kind = "knows keys" if knows_keys else "no keys"
    print(f"provider {kind:<11} {line - 1} lines, message arrives twice: {twice}")
` }, lenh: 'uv run phones.py' }),
    p('Without keys a gap remains, however carefully you program: between “the provider has it” and “we have noted it”. With keys the second attempt is harmless, because the **other side** recognizes it. Look for this word in the documentation of each service that moves money or sends something: “idempotency key”. If there is none, you have to choose, and it is honest to say so: note first and send afterwards (sometimes never), or send first and note afterwards (sometimes twice). A reminder may come twice. A payment may not; then a person looks at every unclear case.', 'Không có khoá thì vẫn còn khe hở, lập trình cẩn thận tới đâu cũng vậy: nằm giữa “bên kia đã nhận” và “ta đã ghi”. Có khoá thì lần thử thứ hai vô hại, vì **bên kia** nhận ra nó. Hãy tìm cụm từ này trong tài liệu của mọi dịch vụ chuyển tiền hay gửi đi thứ gì: “idempotency key”. Nếu không có thì bạn phải chọn, và nên nói thẳng ra: ghi trước gửi sau (đôi khi không bao giờ gửi), hoặc gửi trước ghi sau (đôi khi gửi hai lần). Tin nhắc hẹn thì tới hai lần cũng được. Tiền thì không; khi đó phải có người xem từng trường hợp chưa rõ.'),
    h('4. Our first postman said the right thing and did the wrong one', '4. Người đưa thư đầu tiên của chúng tôi: nói đúng, làm sai'),
    p('Everything you have just read stood in our first version of this lesson as well. The code beside it did something else, twice, and a reviewer found it, not we. Here is the old postman:', 'Mọi điều bạn vừa đọc cũng đã có trong bản đầu của bài này. Đoạn mã nằm cạnh thì làm khác, hai chỗ, và người tìm ra là người soát, không phải chúng tôi. Đây là người đưa thư cũ:'),
    ma('python', OLD_POST, 'old_postman.py'),
    chay({ id: '11-2-cu', co: [...BEN, 'postman.py'], an: ['old_postman.py'], tep: { 'old_postman.py': OLD_POST, 'two_postmen.py': `
import sqlite3
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier

import old_postman
import postman
from mcp_night import shared_night


def write(code):
    db = shared_night(new=True)
    db.execute("INSERT INTO messages (code, text) VALUES (?, 'Mai.')", [code])
    db.commit()
    db.close()


def carry(which, gate=None):
    db, phones = shared_night(), which.Provider("phones.db")
    if gate:
        gate.wait()
    try:
        which.deliver(db, phones)
        return "fine"
    except sqlite3.IntegrityError:
        return "crashed"
    finally:
        db.close()
        phones.db.close()


def arrived():
    phones = sqlite3.connect("phones.db")
    codes = [row[0] for row in phones.execute("SELECT code FROM phones")]
    phones.close()
    return codes


for which in (old_postman, postman):
    twice, ends = 0, Counter()
    for _ in range(50):
        Path("phones.db").unlink(missing_ok=True)
        write("SM-1041")
        gate = Barrier(2)
        with ThreadPoolExecutor(2) as pool:
            ends.update(pool.map(carry, [which, which], [gate, gate]))
        twice += len(arrived()) > 1
    print(f"{which.__name__}: two postmen at once, message arrives twice:",
          "most nights" if twice > 25 else twice, "| crashed:", ends["crashed"] > 0)
    Path("phones.db").unlink(missing_ok=True)
    for code in ("SM-1041", "SM-1042"):  # ⟦two nights, one provider|||hai đêm, cùng một nhà cung cấp⟧
        write(code)
        carry(which)
    print("   two nights, two messages; arrived:", arrived())
` }, lenh: 'uv run two_postmen.py' }),
    ul(['**Look, then write.** The old provider asks “do I know this key?” and writes afterwards. Two postmen ask at the same time, both hear “no”. That is the same gap as in section 1, this time between two programs. The new one does it in a single step: the column is `UNIQUE`, and `INSERT OR IGNORE` says by itself whether it was the first.', '**Xem rồi mới ghi.** Nhà cung cấp cũ hỏi “khoá này mình có chưa?” rồi mới ghi. Hai người đưa thư hỏi cùng lúc thì cả hai đều nghe “chưa”. Vẫn là khe hở ở mục 1, lần này nằm giữa hai chương trình. Bản mới làm trong một bước: cột là `UNIQUE`, và `INSERT OR IGNORE` tự cho biết mình có phải người đầu tiên không.'],
      ['**A key that comes back.** `night-23-12-message-1` was typed in by hand, and the next night counts from 1 again. The provider says “already sent”, we note “delivered”, and SM-1042 never gets its message. Nobody sees an error. A lost message is worse than a doubled one, because nobody complains about it.', '**Khoá quay lại lần nữa.** `night-23-12-message-1` do tay người gõ vào, và đêm sau lại đếm từ 1. Nhà cung cấp nói “gửi rồi”, ta ghi “đã giao”, còn SM-1042 không bao giờ nhận được tin. Không ai thấy lỗi nào. Tin mất tệ hơn tin trùng, vì chẳng ai kêu.'],
      ['**Why did our test stay green?** It deleted `phones.db` before each night and never let two postmen out. It tested what we had thought of. Read your own warning again (“the key is made when the wish is written”) and ask of each line of code: does it do that?', '**Vì sao phép thử của chúng tôi vẫn xanh?** Nó xoá `phones.db` trước mỗi đêm và không bao giờ thả hai người đưa thư ra cùng lúc. Nó thử những gì chúng tôi đã nghĩ tới. Hãy đọc lại chính lời dặn của mình (“khoá được tạo khi ý muốn được ghi xuống”) rồi hỏi từng dòng mã: dòng này có làm vậy không?']),
    p('Two more repairs in the new version: a message that the provider refuses does not hold up those behind it, and after five attempts it is left for a person (table `trouble`).', 'Bản mới còn sửa thêm hai chỗ: tin nào bị nhà cung cấp từ chối thì không cản các tin phía sau, và sau năm lần thử thì để lại cho người xem (bảng `trouble`).'),
    bay(['a new key for each attempt', 'mỗi lần thử một khoá mới'], '`key = uuid4()` right before sending looks professional and protects against nothing: after the crash there is a new key, and for the provider it is a new message. The key is made when the **wish** is written down, and is stored with it.', '`key = uuid4()` ngay trước lúc gửi trông rất chuyên nghiệp mà không bảo vệ được gì: sập xong lại có khoá mới, và với nhà cung cấp thì đó là tin mới. Khoá phải được tạo khi **ý muốn** được ghi xuống, và lưu cùng với nó.'),
    kexau('Keys are remembered by the other side, sometimes only for 24 hours, and usually together with the first answer. An attacker who can guess the key `message-17` may use it up beforehand, and your message is “already sent”.\nDefence: put something secret or random into the key when the wish is written (and store it), and find out how long the provider remembers it. If your retry comes after the weekend, a memory of 24 hours is none.', 'Bên kia có nhớ khoá, nhưng đôi khi chỉ 24 giờ, và thường nhớ kèm câu trả lời đầu tiên. Kẻ xấu đoán được khoá `message-17` thì dùng trước nó đi, và tin của bạn thành “đã gửi rồi”.\nCách phòng: đưa một phần bí mật hoặc ngẫu nhiên vào khoá lúc ghi ý muốn (và lưu lại), và tra xem nhà cung cấp nhớ khoá bao lâu. Nếu lần thử lại rơi vào sau cuối tuần thì trí nhớ 24 giờ coi như không có.'),
  ],
  lab: { phut: 35, viec: [
    ['Write a class `Once(db)` with a method `do(key, action)`. `action()` changes something in the same database and returns a text. The first call with a key carries it out and stores the text in a table `once`; each further one returns the stored text without doing anything. Change and text go in with one `commit`; if `action` raises, nothing remains (`rollback`), and the error is passed on.', 'Viết lớp `Once(db)` có phương thức `do(key, action)`. `action()` thay đổi gì đó trong cùng cơ sở dữ liệu và trả một chuỗi. Lần gọi đầu với một khoá thì làm thật và lưu chuỗi đó vào bảng `once`; các lần sau trả chuỗi đã lưu mà không làm gì. Thay đổi và chuỗi vào cùng một lần `commit`; nếu `action` ném lỗi thì không để lại gì (`rollback`), và lỗi được chuyển ra ngoài.'],
    ['Write `key_for(run, call)`: a text from the name of the run and the id of the call. Then answer in one sentence: why not from the arguments? (Two equal wishes in one night can both be meant: two parcels to the same address.)', 'Viết `key_for(run, call)`: một chuỗi từ tên lượt chạy và id của lời gọi. Rồi trả lời trong một câu: vì sao không lấy từ tham số? (Trong một đêm, hai ý muốn giống hệt nhau có thể đều là thật: hai kiện gửi tới cùng địa chỉ.)'],
  ], dat: ['your class gives the output below.', 'lớp của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '11-2-lab', tep: { 'my_once.py': `
import sqlite3


def key_for(run: str, call: str) -> str:
    return f"{run}/{call}"


class Once:
    def __init__(self, db: sqlite3.Connection) -> None:
        self.db = db
        db.execute("CREATE TABLE IF NOT EXISTS once"
                   " (key TEXT PRIMARY KEY, said TEXT)")

    def do(self, key: str, action) -> str:
        query = "SELECT said FROM once WHERE key = ?"
        if row := self.db.execute(query, [key]).fetchone():
            return row[0]
        try:
            said = action()
            self.db.execute("INSERT INTO once VALUES (?, ?)", [key, said])
            self.db.commit()
        except BaseException:
            self.db.rollback()
            raise
        return said


#---
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE paid (code TEXT, amount INT)")
once = Once(db)


def pay(code, amount, fails=False):
    db.execute("INSERT INTO paid VALUES (?, ?)", [code, amount])
    if fails:
        raise ConnectionError("the light went out")
    return f"{code}: {amount}"


def rows():
    return db.execute("SELECT count(*) FROM paid").fetchone()[0]


first = key_for("night-23", "c2")
try:
    once.do(first, lambda: pay("SM-1006", 9000, fails=True))
except ConnectionError as e:
    print("error:", e, "| rows:", rows())
print(once.do(first, lambda: pay("SM-1006", 9000)), "| rows:", rows())
print(once.do(first, lambda: pay("SM-1006", 9000)), "| rows:", rows())
other = key_for("night-23", "c3")
print(once.do(other, lambda: pay("SM-1006", 9000)), "| rows:", rows())
` }, lenh: 'uv run my_once.py' })] },
  tu: [['idempotent', 'Doing it twice has the same effect as doing it once.', 'Làm hai lần cũng như làm một lần.', 'lặp lại vô hại'], ['outbox', 'A table of things that still have to leave the house.', 'Bảng những thứ còn phải gửi ra ngoài.', 'hộp thư đi'], ['at least once', 'Never lost, sometimes doubled.', 'Không bao giờ mất, đôi khi bị đôi.', 'ít nhất một lần']],
  chot: [['The change and the note about it: one commit.', 'Thay đổi và dòng ghi về nó: một lần commit.'], ['Outside your database you need a key that the other side knows.', 'Ra ngoài cơ sở dữ liệu của mình thì cần một khoá mà bên kia nhận ra.'], ['Without a key, choose openly: sometimes twice, or sometimes never.', 'Không có khoá thì chọn công khai: đôi khi hai lần, hoặc đôi khi không lần nào.']],
});

const B3 = bai({
  so: '11.3', slug: 'agt-11-3-cho-duyet-qua-dem', ten: ['Waiting for a person overnight', 'Chờ người duyệt qua đêm'],
  h2: ['The program sleeps, the question stays', 'Chương trình đi ngủ, câu hỏi thì ở lại'],
  moTa: 'Quản lý sáu giờ sáng mới tới: lượt chạy dừng ở giữa, ghi câu hỏi vào cơ sở dữ liệu rồi tắt hẳn, không tốn gì; sáng ra duyệt trên đúng tấm thẻ có dữ kiện; chạy tiếp từ đúng lời gọi đang chờ; và câu trả lời “có” đã cũ: trong đêm đơn đã giao xong thì phải hỏi lại chứ không được làm theo.',
  lead: ['The gate of Lesson 6.2 waits for `input()`. At ten in the evening nobody is there. If the program waits, it waits for eight hours, and one restart later the question is forgotten. With the diary we can do something better: write the question down and **stop**.', 'Cánh cổng ở Bài 6.2 đợi ở `input()`. Mười giờ tối thì chẳng có ai. Chương trình mà đợi thì phải đợi tám tiếng, và chỉ một lần khởi động lại là quên mất câu hỏi. Có nhật ký rồi, ta làm được tốt hơn: ghi câu hỏi xuống rồi **dừng hẳn**.'],
  khoi: [
    h('1. Three programs, one table', '1. Ba chương trình, một cái bảng'),
    hinh(`
   22:00  the loop      call needs a person ─▶ question in the table ─▶ END
                                                       │
   06:10  the manager                      reads the card, says yes or no
                                                       │
   06:11  the loop      same function, same run ─▶ goes on at this very call
`, `
   22:00  vòng lặp      lời gọi cần người ─▶ câu hỏi vào bảng ─▶ KẾT THÚC
                                                       │
   06:10  quản lý                          đọc tấm thẻ, nói có hoặc không
                                                       │
   06:11  vòng lặp      cùng hàm, cùng lượt ─▶ đi tiếp đúng ở lời gọi này
`),
    ma('python', MA['overnight.py'].ma, 'overnight.py'),
    p('The door raises `NotYet`, and `go_on` from Lesson 11.1 returns `waiting`. No thread, no open connection, no process. The call without a result stands in the diary, and exactly there the next start continues. The model notices nothing: for it one tool simply took eight hours.', 'Cánh cửa ném `NotYet`, và `go_on` ở Bài 11.1 trả về `waiting`. Không luồng nào, không kết nối nào, không tiến trình nào. Lời gọi chưa có kết quả nằm trong nhật ký, và lần bật sau đi tiếp đúng ở đó. Mô hình chẳng hề hay biết: với nó thì chỉ là có một tool mất tám tiếng.'),
    h('2. A night and a morning', '2. Một đêm và một buổi sáng'),
    p('(With `job.py` from Lesson 11.1; the clock is ours, 30.0 means six in the morning.)', '(Dùng `job.py` của Bài 11.1; đồng hồ do ta đặt, 30.0 nghĩa là sáu giờ sáng.)'),
    chay({ id: '11-3-dem', co: [...BEN, 'gate.py', 'overnight.py'], tep: { 'job.py': VIEC, 'night_and_morning.py': `
import job
from doors import lawful
from loop import use
from mcp_night import shared_night
from overnight import decide, open_questions, overnight
from world import changes

clock = 22.0


def money(db, call):
    return call.name == "request_refund"


def start(db):
    door = overnight("refund-1006", money, lambda: clock, lawful(use),
                     job="Hoàn cước SM-1006.")
    before = job.asked
    outcome = job.work(db, use=door)
    print(f"  {clock:>4}h {outcome.state}, asked the model "
          f"{job.asked - before} times, changed {changes(db)}")


def morning(db, yes: bool):
    for question in open_questions(db):
        print("       card:", question["card"]["wants"])
        print("            ", question["card"]["facts"], "|",
              question["card"]["by_the_rules"])
        print("       noted:", decide(db, question, yes),
              "| a second click:", decide(db, question, yes))


print("the manager says yes")
db = shared_night(new=True)
start(db)
clock = 30.0
start(db)  # ⟦a restart in between changes nothing|||khởi động lại ở giữa cũng không đổi gì⟧
morning(db, yes=True)
start(db)

print("yes, but the parcel arrived during the night")
clock, db = 22.0, shared_night(new=True)
start(db)
clock = 30.0
morning(db, yes=True)
db.execute("UPDATE parcels SET status = 'delivered' WHERE code = 'SM-1006'")
db.commit()
start(db)
morning(db, yes=False)
start(db)
` }, an: ['job.py'], lenh: 'uv run night_and_morning.py' }),
    h('3. A yes gets old', '3. Tiếng “có” cũng cũ đi'),
    p('Look at the second half. The manager said yes to “waiting, promised for 21 December”. When the loop wants to act, the card would read differently. So this yes is worth nothing, and the question comes back with the new facts. The same happens after twelve hours, even if nothing has changed. OWASP calls the mistake behind it “time of check to time of use”: it was allowed when we looked, and no longer when we acted ([ASI03](https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/)).', 'Nhìn nửa sau. Quản lý nói có với “đang chờ, hẹn ngày 21/12”. Tới lúc vòng lặp muốn làm thì tấm thẻ đã phải ghi khác. Vì vậy tiếng “có” này vô giá trị, và câu hỏi quay lại với dữ kiện mới. Sau mười hai giờ cũng vậy, kể cả khi không có gì đổi. OWASP gọi lỗi đằng sau chuyện này là “time of check to time of use”: lúc nhìn thì được phép, lúc làm thì không còn nữa ([ASI03](https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/)).'),
    p('And look at the line “a second click: False”. `decide` changes only a question that is still open, and only for the card that was on the screen: its hour **and** its whole text. Two managers, two browser tabs, an impatient finger: the first one counts.', 'Và nhìn dòng “a second click: False”. `decide` chỉ đổi câu hỏi còn đang mở, và chỉ cho đúng tấm thẻ đang hiện trên màn hình: đúng giờ hỏi **và** đúng cả nội dung. Hai quản lý, hai thẻ trình duyệt, một ngón tay sốt ruột: lần đầu tiên mới tính.'),
    p('Four gaps around such a check. Each of them was in our first version:', 'Có bốn chỗ hở quanh phép kiểm này. Chỗ nào cũng từng có trong bản đầu của chúng tôi:'),
    chay({ id: '11-3-khe', co: [...BEN, 'gate.py', 'overnight.py'], tep: { 'job.py': VIEC, 'four_gaps.py': `
import sqlite3

import job
import tools
from doors import lawful
from loop import use
from mcp_night import WORLD, shared_night
from overnight import decide, open_questions, overnight

clock = 22.0


def money(db, call):
    return call.name == "request_refund"


def start(db, inner=use):
    door = overnight("refund-1006", money, lambda: clock, lawful(inner))
    return job.work(db, use=door).state


def evening():
    """⟦the question is asked at 22:00; returns the depot and the card|||câu hỏi được đặt ra lúc 22:00; trả về kho và tấm thẻ⟧"""
    global clock
    clock, db = 22.0, shared_night(new=True)
    start(db)
    return db, open_questions(db)[0]


db, seen = evening()
db.execute("UPDATE parcels SET status = 'on_truck' WHERE code = 'SM-1006'")
db.execute("UPDATE questions SET answer = 'yes'")
db.commit()
start(db)  # ⟦the facts are new, so a new question, in the same hour|||dữ kiện mới nên có câu hỏi mới, trong cùng giờ đó⟧
print("1 a click on the old card counts:", decide(db, seen, yes=True))

db, seen = evening()
decide(db, seen, yes=True)
clock = 5.0
print("2 the clock was set back to 5:", start(db))


def somebody_else(db, call):
    """⟦another program, exactly between the look and the act|||một chương trình khác, đúng giữa lúc xem và lúc làm⟧"""
    if call.name == "request_refund":
        other = sqlite3.connect(WORLD, timeout=0.1)
        try:
            other.execute("UPDATE parcels SET status = 'delivered'")
            other.commit()
            print("3 the parcel changed in between")
        except sqlite3.OperationalError as e:
            print("3 the other program has to wait:", e)
        other.close()
    return use(db, call)


db, seen = evening()
decide(db, seen, yes=True)
start(db, somebody_else)

db, seen = evening()
decide(db, seen, yes=True)
clock, tools.TODAY = 30.0, "2026-12-24"  # ⟦midnight has passed|||đã qua nửa đêm⟧
print("4 the next morning, nothing changed:", start(db))
` }, an: ['job.py'], lenh: 'uv run four_gaps.py' }),
    ol(['**The old card.** Two questions in the same hour had the same `asked`. Now the text of the card is compared as well.', '**Tấm thẻ cũ.** Hai câu hỏi trong cùng một giờ có cùng `asked`. Giờ nội dung thẻ cũng được so.'],
      ['**The clock goes back** (a computer corrects its time, somebody changes it): the yes was suddenly minus 17 hours old, and minus 17 is less than twelve. Now an age below zero is not fresh either.', '**Đồng hồ chạy lùi** (máy tự chỉnh giờ, hoặc có người vặn): tiếng “có” bỗng có tuổi âm 17 giờ, mà âm 17 thì nhỏ hơn mười hai. Giờ tuổi âm cũng không được coi là còn mới.'],
      ['**Between the look and the act** another program could still change the parcel. The line `BEGIN IMMEDIATE` in `durable.py` closes this gap: whoever wants to write has to wait until our commit. That is why a slow tool (a call to another company) must not be used there; it would hold up the whole depot. It goes into the outbox.', '**Giữa lúc xem và lúc làm**, chương trình khác vẫn đổi được đơn hàng. Dòng `BEGIN IMMEDIATE` trong `durable.py` bịt khe này: ai muốn ghi phải đợi tới khi ta commit. Vì vậy ở chỗ đó không được dùng tool chậm (gọi sang công ty khác); nó sẽ bắt cả kho đứng chờ. Thứ đó phải vào hộp thư đi.'],
      ['**The other way round: asked for nothing.** Our card said “2 days late”. At midnight that became 3, by itself, and every yes was worthless the next morning. A manager who is asked the same question twice each day soon says yes without reading. So the card now names the promised **day**. If the rule gives another amount in the morning, the line of the rules changes, and then it is right to ask again.', '**Ngược lại: hỏi lại vô cớ.** Thẻ của ta từng ghi “trễ 2 ngày”. Tới nửa đêm nó tự thành 3, và sáng ra tiếng “có” nào cũng vô giá trị. Quản lý ngày nào cũng bị hỏi hai lần một câu thì chẳng mấy chốc bấm “có” mà không đọc. Vậy giờ thẻ ghi **ngày** đã hẹn. Nếu sáng ra quy định cho số tiền khác thì dòng quy định đổi, và khi đó hỏi lại là đúng.']),
    h('4. What the others do in the meantime', '4. Trong lúc đó người khác làm gì'),
    ul(['**The customer** gets an honest answer at 22:00: “We have requested it; the decision comes tomorrow morning.” Not silence.', '**Khách** nhận một câu trả lời thật thà lúc 22:00: “Bên mình đã đề nghị; sáng mai có quyết định.” Không phải im lặng.'],
      ['**The other jobs** go on. One waiting run blocks nobody, because it does not run.', '**Các việc khác** vẫn chạy. Một lượt đang đợi không cản ai, vì nó có chạy đâu.'],
      ['**Somebody looks at old questions.** A list “open for more than a day” belongs on the wall. Otherwise the table becomes a grave.', '**Có người ngó tới câu hỏi cũ.** Danh sách “mở quá một ngày” phải treo lên tường. Không thì cái bảng thành nghĩa địa.']),
    bay(['the model waits, too', 'mô hình cũng ngồi đợi'], '“Ask every ten minutes whether the manager has answered” is a tool call every ten minutes, with the whole history each time. A model must never wait. The program waits, and best of all nobody does: the click of the manager starts `go_on`.', '“Cứ mười phút hỏi xem quản lý trả lời chưa” là cứ mười phút một lời gọi tool, lần nào cũng gửi cả lịch sử. Mô hình không bao giờ được ngồi đợi. Để chương trình đợi, và tốt nhất là không ai đợi cả: cú bấm của quản lý bật `go_on`.'),
    kexau('Between the evening and the morning somebody has eight hours to change what the manager will see. If the card is put together in the morning from the note of the customer, the attacker writes the card.\nDefence: facts come from our own tables (Lesson 6.2), the words of the model stand in quotation marks, and the yes is bound to a fingerprint of all of it. If one letter changes, the question is asked again.', 'Từ tối tới sáng, ai đó có tám tiếng để thay đổi thứ mà quản lý sẽ thấy. Nếu buổi sáng tấm thẻ được ghép từ ghi chú của khách thì kẻ xấu là người viết thẻ.\nCách phòng: dữ kiện lấy từ bảng của chính ta (Bài 6.2), chữ của mô hình nằm trong ngoặc kép, và tiếng “có” gắn với toàn bộ nội dung đó. Đổi một chữ là hỏi lại.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `still_good(question, facts, now)`. `question` is a dict with `answer` (`"yes"`, `"no"` or `None`), `facts`, `asked` (hours) and `limit` (hours). Results: `"wait"`, `"refused"`, `"go"`, or `"ask again: facts"` / `"ask again: too old"`. A no stays a no, however old it is. If both reasons apply, name the facts.', 'Viết `still_good(question, facts, now)`. `question` là dict có `answer` (`"yes"`, `"no"` hoặc `None`), `facts`, `asked` (giờ) và `limit` (số giờ). Kết quả: `"wait"`, `"refused"`, `"go"`, hoặc `"ask again: facts"` / `"ask again: too old"`. Tiếng “không” thì vẫn là không, cũ mấy cũng vậy. Có cả hai lý do thì nêu dữ kiện.'],
    ['Write `overdue(questions, now, hours)`: the ids of all open questions that have been waiting for longer than `hours`, the oldest first.', 'Viết `overdue(questions, now, hours)`: id của mọi câu hỏi còn mở đã đợi lâu hơn `hours`, cũ nhất đứng đầu.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '11-3-lab', tep: { 'my_questions.py': `
def still_good(question: dict, facts: dict, now: float) -> str:
    if question["answer"] is None:
        return "wait"
    if question["answer"] == "no":
        return "refused"
    if question["facts"] != facts:
        return "ask again: facts"
    if now - question["asked"] > question["limit"]:
        return "ask again: too old"
    return "go"


def overdue(questions: list[dict], now: float, hours: float) -> list[str]:
    late = [q for q in questions
            if q["answer"] is None and now - q["asked"] > hours]
    return [q["id"] for q in sorted(late, key=lambda q: q["asked"])]


#---
seen = {"status": "waiting", "days_late": 2}
arrived = {"status": "delivered", "days_late": 0}


def q(answer, id="q", asked=22):
    return {"id": id, "answer": answer, "facts": seen, "asked": asked, "limit": 12}


print(still_good(q(None), seen, 30), "|", still_good(q("yes"), seen, 34))
print(still_good(q("yes"), seen, 34.5), "|", still_good(q("yes"), arrived, 40))
print(still_good(q("no"), arrived, 99))
table = [q(None, "a", 20), q(None, "b", 2), q("yes", "c", 1), q(None, "d", 10)]
print(overdue(table, 34, 24), overdue(table, 34, 14))
` }, lenh: 'uv run my_questions.py' })] },
  tu: [['suspend and resume', 'To stop completely and to go on later at the same place.', 'Dừng hẳn, rồi sau đó đi tiếp đúng chỗ cũ.', 'treo và chạy tiếp'], ['stale', 'True when it was read, not true any more.', 'Đúng lúc đọc, giờ không còn đúng.', 'đã cũ']],
  chot: [['Write the question down and end the program.', 'Ghi câu hỏi xuống rồi tắt chương trình.'], ['A yes counts for these facts and for a limited time.', 'Tiếng “có” chỉ có giá trị cho dữ kiện đó, trong thời gian có hạn.'], ['Nobody waits: the click starts the run again.', 'Không ai phải đợi: cú bấm bật lượt chạy lên lại.']],
  lien: [[['FDE 6.3', 'FDE 6.3'], ['Building the page on which the manager decides.', 'Dựng trang để quản lý bấm quyết định.'], '/courses/forward-deployed-engineer/learn?lessonSlug=fde-6-3-dung-trang-duyet']],
});

const CA = `
from turns import Call, Turn

A, B, C = "SM-1060", "SM-1087", "SM-1046"
LATE, LOST = "Đơn đang trên xe, xin lỗi vì trễ.", "Rất tiếc, đơn đang được tìm lại."
MORNING = {"code": A, "day": "2026-12-24", "slot": "morning"}
JOBS = {
    "job-1": [
        ("find_parcel", {"code": A}),
        ("plan_delivery", MORNING),
        ("request_refund", {"code": A, "amount": 12000, "reason": "Trễ."})],
    "job-2": [
        ("find_parcel", {"code": B}),
        ("send_message", {"code": B, "text": LATE})],
    "job-3": [
        ("find_parcel", {"code": C}),
        ("request_refund", {"code": C, "amount": 46000, "reason": "Mất."}),
        ("send_message", {"code": C, "text": LOST})],
}
RIGHT = [("message", B), ("message", C), ("plan", A, "2026-12-24", "morning"),
         ("refund", C, 46000), ("refund", A, 12000)]


def model_for(steps):
    """⟦a fake model that takes these steps, one in each round|||mô hình giả làm lần lượt các bước này, mỗi lượt một bước⟧"""
    def model(system, history, tools, name):
        n = sum(isinstance(item, Turn) for item in history)
        if n == len(steps):
            return Turn("Xong.")
        return Turn("", [Call(f"c{n}", *steps[n])])

    return model
`;
const DEM2 = `
import os
import random
import sys
from collections import Counter
from pathlib import Path

from jobs import RIGHT
from mcp_night import shared_night
from night import manager, work
from plug import OURS, PowerCut, arm, disarm
from world import changes

CUTS = 200
# ⟦ONLY=postman.py: cut only there, where the lines are few|||ONLY=postman.py: chỉ cắt ở đó, chỗ chỉ có vài dòng⟧
ONLY = os.environ.get("ONLY", "")
FILES, LAST = ((ONLY,), 40) if ONLY else (OURS, 1500)
dice, cuts, nights = random.Random(11), 0, Counter()
while cuts < CUTS:
    shared_night(new=True).close()
    Path("phones.db").unlink(missing_ok=True)
    finished = False
    while not finished:
        db = shared_night()
        arm(dice.randint(1, LAST), files=FILES)
        try:
            finished = work(db)
        except PowerCut:
            cuts += 1
        finally:
            disarm()
        manager(db)  # ⟦signs whatever is open; has power of his own|||ký mọi thứ đang mở; người này có điện riêng⟧
        db.close()
    import sqlite3

    db = shared_night()
    phones = sqlite3.connect("phones.db")
    arrived = sorted(row[0] for row in phones.execute("SELECT code FROM phones"))
    phones.close()
    good = changes(db) == sorted(RIGHT) and arrived == ["SM-1046", "SM-1087"]
    nights["right" if good else "WRONG"] += 1
    if not good:
        print("wrong night:", changes(db), arrived, file=sys.stderr)
    db.close()
print(f"{cuts} power cuts in {sum(nights.values())} nights: {dict(nights)}")
`.replace("import sys\nfrom collections", "import sqlite3\nimport sys\nfrom collections").replace("    import sqlite3\n\n", '');
const B4 = bai({
  so: '11.4', slug: 'agt-11-4-lab', ten: ['Lab: pull the plug two hundred times', 'Lab: rút điện hai trăm lần'],
  h2: ['Three jobs, two hundred power cuts, no mistake', 'Ba việc, hai trăm lần mất điện, không một lỗi'],
  moTa: 'Ghép nhật ký, hộp thư đi và chờ duyệt qua đêm thành một ca trực: ba việc, hai khoản hoàn cần quản lý ký, hai tin nhắn đi ra ngoài; một chương trình cho sẵn rút điện hai trăm lần ở dòng ngẫu nhiên; đạt khi không việc nào mất, không việc nào làm hai lần; và cố tình phá để chắc rằng phép thử biết báo đỏ.',
  lead: ['Everything from this chapter in one night: jobs that change things, a manager who signs later, messages that leave the house. And somebody who keeps tripping over the cable.', 'Mọi thứ của chương này trong một đêm: những việc làm thay đổi dữ liệu, một quản lý ký sau, những tin nhắn đi ra khỏi nhà. Và một người cứ vấp dây điện mãi.'],
  khoi: [
    h('1. What you get', '1. Bạn được cho sẵn'),
    p('`jobs.py`: three jobs, the fake models that do them, and what the depot must look like at the end.', '`jobs.py`: ba việc, các mô hình giả làm chúng, và cái kho phải ra sao khi xong.'),
    ma('python', CA, 'jobs.py'),
    p('`two_hundred.py`: cuts the power at random lines until 200 cuts are reached. After each cut the program is started again; a manager signs everything that is open. (As in Lesson 11.1: the process dies, not the machine. Here it even dies only by an exception, so that two hundred cuts take a minute and not an hour.)', '`two_hundred.py`: rút điện ở những dòng ngẫu nhiên cho tới khi đủ 200 lần. Sau mỗi lần, chương trình được bật lại; một quản lý ký mọi thứ đang mở. (Như ở Bài 11.1: chết là tiến trình, không phải cái máy. Ở đây thậm chí chỉ chết bằng một ngoại lệ, để hai trăm lần cắt mất một phút chứ không phải một giờ.)'),
    ma('python', DEM2, 'two_hundred.py'),
    h('2. How to mark yourself', '2. Tự chấm điểm'),
    bang([['Part', 'Phần'], ['Points', 'Điểm']],
      [['`work` does all three jobs, and a waiting one does not hold up the others', '`work` làm cả ba việc, và việc đang đợi không cản những việc khác'], '25'],
      [['Both refunds wait for the manager', 'Cả hai khoản hoàn đều đợi quản lý'], '15'],
      [['200 power cuts, every night right', '200 lần mất điện, đêm nào cũng đúng'], '30'],
      [['Your sabotage is found: the test turns red', 'Đòn phá của bạn bị phát hiện: phép thử báo đỏ'], '20'],
      [['One sentence on what this test does not show', 'Một câu nói phép thử này không cho thấy điều gì'], '10']),
    kexau('A program that restarts by itself is a gift for somebody who can make it crash: each start asks the model again. Twenty crashes in an hour are twenty questions paid for nothing, or a thousand if nobody looks.\nDefence: count the **starts** of a run in the diary as well, wait longer after each one, and after the fifth it goes to a person (you know the fuse from Lesson 6.4). A poisoned job must not take the whole night down with it.', 'Chương trình tự bật lại là món quà cho ai làm nó sập được: mỗi lần bật là một lần hỏi lại mô hình. Hai mươi lần sập một giờ là hai mươi câu hỏi trả tiền vô ích, hoặc một nghìn nếu không ai ngó tới.\nCách phòng: đếm cả số lần **bật** của một lượt chạy trong nhật ký, mỗi lần đợi lâu hơn, và sau lần thứ năm thì chuyển cho người (bạn đã biết cái cầu chì ở Bài 6.4). Một việc bị cài độc không được kéo sập cả đêm.'),
  ],
  lab: { phut: 75, viec: [
    ['Write `night.py` with `work(db)`: for each job in `JOBS` call `go_on` (the name of the job is the name of the run) with a door from `overnight` that sends refunds to a person and lets `lawful(use)` do the rest; then deliver the messages with `Provider("phones.db")`. It returns `True` when all three jobs are `done`.', 'Viết `night.py` có `work(db)`: với mỗi việc trong `JOBS`, gọi `go_on` (tên việc là tên lượt chạy) với cánh cửa từ `overnight` để khoản hoàn phải qua người, phần còn lại giao cho `lawful(use)`; rồi gửi các tin nhắn bằng `Provider("phones.db")`. Trả về `True` khi cả ba việc đều `done`.'],
    ['Write `manager(db)`: says yes to every open question.', 'Viết `manager(db)`: đồng ý với mọi câu hỏi đang mở.'],
    ['Run `two_hundred.py`. Then sabotage your own program in two ways, one after the other: a door that commits early (Lesson 11.2), and a provider without keys. Does the test notice both? If not, find out why, and make it notice.', 'Chạy `two_hundred.py`. Rồi tự phá chương trình của mình theo hai cách, lần lượt: một cánh cửa commit sớm (Bài 11.2), và một nhà cung cấp không nhận khoá. Phép thử có nhận ra cả hai không? Nếu không, hãy tìm hiểu vì sao, rồi làm cho nó nhận ra.'],
    ['Finish the sentence: “This test does not show …” (For example: what happens if the database itself is damaged, if two computers have different clocks, if the power of the whole machine fails and not only one process, if the cut falls inside SQLite and not in our files, or if a real model decides differently at the second start.)', 'Viết tiếp câu: “Phép thử này không cho thấy …” (Ví dụ: chuyện gì xảy ra nếu chính cơ sở dữ liệu hỏng, nếu hai máy lệch giờ, nếu cả máy mất điện chứ không chỉ một tiến trình chết, nếu nó bị cắt bên trong SQLite chứ không phải trong các tệp của ta, hoặc nếu mô hình thật quyết định khác đi ở lần bật thứ hai.)'],
  ], dat: ['the output below. It takes about a minute.', 'kết quả như bên dưới. Chạy mất chừng một phút.'],
  giai: [chay({ id: '11-4-lab', co: [...TAT, 'gate.py', 'overnight.py', 'postman.py'], an: ['jobs.py', 'two_hundred.py'], tep: { 'jobs.py': CA, 'two_hundred.py': DEM2, 'night.py': `
import os

from doors import lawful
from durable import go_on
from jobs import JOBS, model_for
from loop import use
from overnight import decide, open_questions, overnight
from postman import Provider, deliver

SABOTAGE = os.environ.get("SABOTAGE", "")


def money(db, call):
    return call.name == "request_refund"


def last_door(db, call):
    result = use(db, call)
    if SABOTAGE == "early":
        db.commit()
    return result


def work(db) -> bool:
    states = []
    for run, steps in JOBS.items():
        door = overnight(run, money, lambda: 22.0, lawful(last_door))
        outcome = go_on(db, run, run, "test", ask=model_for(steps), use=door)
        states.append(outcome.state)
    phones = Provider("phones.db", knows_keys=SABOTAGE != "no keys")
    try:
        deliver(db, phones)
    finally:
        phones.db.close()
    return states == ["done"] * len(JOBS)


def manager(db) -> None:
    for question in open_questions(db):
        decide(db, question, yes=True)
` }, lenh: ['uv run two_hundred.py', 'SABOTAGE=early uv run two_hundred.py 2>&1 | tail -1', 'SABOTAGE="no keys" uv run two_hundred.py 2>&1 | tail -1', 'ONLY=postman.py SABOTAGE="no keys" uv run two_hundred.py 2>&1 | tail -1', 'ONLY=postman.py uv run two_hundred.py'], win: ['uv run two_hundred.py', '$env:SABOTAGE = "early"; uv run two_hundred.py', '$env:SABOTAGE = "no keys"; uv run two_hundred.py', '$env:ONLY = "postman.py"; uv run two_hundred.py', '$env:SABOTAGE = ""; uv run two_hundred.py'] }),
    p(`Look at the third run: a provider without keys, two hundred cuts, and the test finds **${lay('11-4-lab', /WRONG': (\d+)\}\n\$ ONLY=postman\.py SAB/)}** wrong night. That was luck. When we wrote this lesson, a slightly different throw of the dice found **none**, and the sabotaged program looked perfect. The gap is three lines wide, in a program that runs through well over a thousand. When all cuts fall into \`postman.py\`, it is ${lay('11-4-lab', /SAB[^\n]*\n[^\n]*WRONG': (\d+)\}\n\$ ONLY=postman\.py uv/)} nights. So do not ask “how many random cuts?” but “has every line where something leaves the house been hit once?”, as in Lesson 11.2.`, `Nhìn lần chạy thứ ba: nhà cung cấp không nhận khoá, hai trăm lần cắt, và phép thử tìm ra **${lay('11-4-lab', /WRONG': (\d+)\}\n\$ ONLY=postman\.py SAB/)}** đêm sai. Đó là may. Lúc soạn bài này, xúc xắc rơi khác đi một chút thì phép thử **không** tìm ra đêm nào, và chương trình bị phá trông hoàn hảo. Khe hở rộng ba dòng, trong một chương trình chạy qua hơn một nghìn dòng. Khi mọi lần cắt đều rơi vào \`postman.py\` thì là ${lay('11-4-lab', /SAB[^\n]*\n[^\n]*WRONG': (\d+)\}\n\$ ONLY=postman\.py uv/)} đêm. Vậy đừng hỏi “cắt ngẫu nhiên bao nhiêu lần?” mà hãy hỏi “mỗi dòng có thứ rời khỏi nhà đã bị cắt trúng một lần chưa?”, như ở Bài 11.2.`),
  ] },
  tu: [['fault injection', 'Causing faults on purpose, in order to see what happens.', 'Cố ý gây lỗi để xem chuyện gì xảy ra.', 'tiêm lỗi'], ['back-off', 'Waiting longer after each failed attempt.', 'Đợi lâu hơn sau mỗi lần thử hỏng.', 'giãn dần']],
  chot: [['Test with real cuts, at many places, not with good intentions.', 'Thử bằng những lần cắt thật, ở nhiều chỗ, đừng thử bằng ý tốt.'], ['A test that has never been red proves nothing.', 'Phép thử chưa từng báo đỏ thì chẳng chứng minh được gì.'], ['Count the starts as well.', 'Đếm cả số lần bật lại.']],
});

const B5 = quiz({
  so: '11.5', slug: 'agt-11-5-quiz', ten: ['Chapter 11 quiz', 'Kiểm tra Chương 11'],
  moTa: '10 câu: nhật ký, chạy tiếp, phanh qua các lần bật, một commit, hai tiến trình, hộp thư đi, khoá chống trùng, chờ duyệt, tiếng có đã cũ, thử bằng cách phá.',
  lead: ['Ten questions, and at each of them the power may fail.', 'Mười câu, và ở câu nào điện cũng có thể tắt.'],
  tuKiem: [['I can say what is asked again after a crash, and what is not.', 'Tôi nói được sau khi sập thì cái gì phải hỏi lại, cái gì không.'], ['I know where the gap is between two commits.', 'Tôi biết khe hở giữa hai lần commit nằm ở đâu.'], ['My night survives two hundred cuts.', 'Đêm của tôi sống qua hai trăm lần mất điện.']],
  vt: [1, 3, 0, 2, 2, 0, 1, 3, 1, 0],
  cau: [
    [['After a crash our loop is started again. How does it know where it was?', 'Sau khi sập, vòng lặp được bật lại. Nó biết mình đang ở đâu nhờ gì?'], [['It reads the diary from the beginning', 'Nó đọc lại nhật ký từ đầu'], ['The model still remembers the conversation', 'Mô hình vẫn nhớ cuộc trò chuyện'], ['The operating system restores its memory', 'Hệ điều hành khôi phục bộ nhớ cho nó'], ['It asks the user what was done last', 'Nó hỏi người dùng việc cuối cùng đã làm là gì']], ['Nothing is in its head, everything is in the table. Lesson 11.1.', 'Trong đầu nó không có gì, mọi thứ nằm trong bảng. Bài 11.1.']],
    [['The light goes out while the model is answering. What is lost?', 'Đèn tắt đúng lúc mô hình đang trả lời. Mất gì?'], [['The money for this one question', 'Tiền của đúng câu hỏi đó'], ['The refund that was requested before', 'Đề nghị hoàn tiền đã gửi trước đó'], ['All the turns since the beginning', 'Mọi lượt kể từ đầu'], ['Nothing at all, the answer comes later', 'Không mất gì, câu trả lời sẽ tới sau']], ['It is asked again. Everything that was committed before is safe. Lesson 11.1.', 'Phải hỏi lại. Mọi thứ đã commit trước đó thì an toàn. Bài 11.1.']],
    [['A run crashes in every tenth round and is started again automatically. Why did our limit of 12 rounds hold all the same?', 'Một lượt chạy cứ tới lượt thứ mười là sập rồi tự bật lại. Vì sao trần 12 lượt của ta vẫn giữ được?'], [['It counts the turns in the diary', 'Nó đếm số lượt trong nhật ký'], ['The provider counts for us', 'Nhà cung cấp đếm giúp ta'], ['Each start gets only one round', 'Mỗi lần bật chỉ được một lượt'], ['The clock of the computer stops it', 'Đồng hồ của máy tính dừng nó lại']], ['A counter in memory would begin at zero each time. Lesson 11.1.', 'Bộ đếm trong bộ nhớ thì lần nào cũng bắt đầu từ số không. Bài 11.1.']],
    [['“To be on the safe side” somebody commits the refund at once and writes the diary afterwards. What can happen?', '“Cho chắc ăn”, có người commit khoản hoàn ngay rồi mới ghi nhật ký. Chuyện gì có thể xảy ra?'], [['After a crash in between, it is requested twice', 'Sập đúng ở giữa thì nó bị đề nghị hai lần'], ['The refund disappears after a crash', 'Khoản hoàn biến mất sau khi sập'], ['The diary becomes twice as long', 'Nhật ký dài gấp đôi'], ['The database refuses the second commit', 'Cơ sở dữ liệu từ chối lần commit thứ hai']], ['The world knows it, the diary does not. One commit closes the gap. Lesson 11.2.', 'Thế giới biết mà nhật ký thì không. Một commit là bịt được khe. Bài 11.2.']],
    [['Two processes work on the same run. What keeps the refund single?', 'Hai tiến trình cùng làm một lượt chạy. Điều gì giữ cho khoản hoàn chỉ có một?'], [['Step n of a run can exist only once in the table', 'Bước n của lượt chạy chỉ tồn tại được một lần trong bảng'], ['The faster process deletes the slower one', 'Tiến trình nhanh xoá tiến trình chậm'], ['The model gives both the same answer', 'Mô hình trả lời hai bên như nhau'], ['SQLite allows only one program at a time', 'SQLite chỉ cho một chương trình chạy mỗi lúc']], ['The second one gets an error, and its change goes with it. Lesson 11.2.', 'Kẻ tới sau gặp lỗi, và thay đổi của nó mất theo. Bài 11.2.']],
    [['Why does the agent put a message into a table instead of sending it?', 'Vì sao agent bỏ tin nhắn vào bảng thay vì gửi luôn?'], [['The wish can then share a commit with the diary', 'Khi đó ý muốn được commit chung với nhật ký'], ['Tables are cheaper than text messages', 'Bảng rẻ hơn tin nhắn'], ['The customer can read the table himself', 'Khách tự đọc được cái bảng đó'], ['A model is not allowed to use a network', 'Mô hình không được phép dùng mạng']], ['Sending is a second step, by a program that may try again. Lesson 11.2.', 'Gửi là bước thứ hai, do một chương trình được phép thử lại. Bài 11.2.']],
    [['When is the key against doubles made?', 'Khoá chống trùng được tạo lúc nào?'], [['When the wish is written down, once', 'Khi ý muốn được ghi xuống, một lần'], ['Right before each attempt, always new', 'Ngay trước mỗi lần thử, lần nào cũng mới'], ['By the provider, after the message arrived', 'Do nhà cung cấp tạo, sau khi tin tới nơi'], ['Every morning, for the whole day', 'Mỗi sáng một lần, dùng cho cả ngày']], ['A new key means a new message for the other side. Lesson 11.2.', 'Với bên kia, khoá mới là tin mới. Bài 11.2.']],
    [['The manager comes at six. What does the run do until then?', 'Sáu giờ quản lý mới tới. Từ giờ tới đó lượt chạy làm gì?'], [['Nothing; it has ended and stands in the tables', 'Không gì cả; nó đã kết thúc và nằm trong bảng'], ['It asks the model every ten minutes', 'Cứ mười phút nó lại hỏi mô hình'], ['It keeps a connection open to the manager', 'Nó giữ một kết nối mở tới quản lý'], ['It approves by itself after midnight', 'Sau nửa đêm nó tự duyệt']], ['Waiting costs nothing if nobody is waiting. Lesson 11.3.', 'Không ai ngồi đợi thì việc đợi không tốn gì. Bài 11.3.']],
    [['The manager said yes at 6:10. At 6:05 the parcel had been delivered. What does the loop do?', '6:10 quản lý nói có. Nhưng 6:05 đơn đã giao xong. Vòng lặp làm gì?'], [['It asks again, with the new facts', 'Hỏi lại, với dữ kiện mới'], ['It pays, because the manager decides', 'Vẫn làm, vì quản lý là người quyết'], ['It refuses and deletes the question', 'Từ chối rồi xoá câu hỏi'], ['It lets the model decide what is right', 'Để mô hình quyết định thế nào là đúng']], ['The yes was for a card that is not true any more. Lesson 11.3.', 'Tiếng “có” dành cho một tấm thẻ không còn đúng. Bài 11.3.']],
    [['Your test with 200 power cuts is green. What do you do before you trust it?', 'Phép thử 200 lần mất điện của bạn báo xanh. Bạn làm gì trước khi tin nó?'], [['Break the program on purpose and see whether it turns red', 'Cố ý phá chương trình xem nó có báo đỏ không'], ['Raise the number of cuts to 2,000', 'Tăng số lần mất điện lên 2.000'], ['Run it once more in the morning', 'Sáng mai chạy lại thêm lần nữa'], ['Ask a colleague to read the output', 'Nhờ một đồng nghiệp đọc kết quả']], ['A test that cannot find a planted mistake finds no real one either. Lesson 11.4.', 'Phép thử không tìm ra lỗi cài sẵn thì cũng chẳng tìm ra lỗi thật. Bài 11.4.']],
  ],
});

export default [B1, B2, B3, B4, B5];
