/** Chương 5: nhiều agent. Số đo: 12 việc dài × 3 vòng × 2 mô hình, một agent và một điều phối với ba cộng sự (runs.jsonl, version "leader and three helpers"), ghi ngày 24/12/2026. */
import { hinh, bai, h, p, ul, ol, bang, bay, kexau, ma, chay, phaiRa, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const GHI = ['world.py', 'recorded.py'];
const DOI = ['world.py', 'tools.py', 'turns.py', 'wire.py', 'claude.py', 'gpt.py', 'model.py', 'claim.py', 'loop.py', 'agent.py', 'team.py'];

const B1 = bai({
  so: '5.1', slug: 'agt-5-1-khi-nao-can-multi', ten: ['When one agent is not enough', 'Khi nào một agent là không đủ'],
  h2: ['Four against one, on the same twelve jobs', 'Bốn đấu một, trên cùng mười hai việc'],
  moTa: 'Cùng 12 việc dài, một bên là một agent có đủ tám tool, một bên là một người điều phối với ba cộng sự chia nhau tám tool đó, 144 lượt thật: không chứng minh được bên nào đúng hơn, mà đội thì tốn chừng gấp đôi số lời gọi và gấp ba lượng chữ đọc; ba lượt lạ kéo trung bình đi đâu; vì sao; bốn lý do tốt để vẫn chia ra; và một lý do dở.',
  lead: ['A researcher, a planner, a critic, a writer: drawn as boxes, a team looks convincing. It resembles a company. But a company divides work because one person has only eight hours and two hands. Which of these does your agent lack? We have let both compete.', 'Một nhà nghiên cứu, một người lập kế hoạch, một người phản biện, một người viết: vẽ thành các ô thì đội hình trông rất thuyết phục. Nó giống một công ty. Nhưng công ty chia việc vì mỗi người chỉ có tám giờ và hai bàn tay. Agent của bạn thiếu cái nào trong hai thứ đó? Chúng tôi đã cho hai bên thi đấu.'],
  khoi: [
    h('1. The match', '1. Trận đấu'),
    p('On one side our agent with all eight tools. On the other side a **leader** without a single tool of the depot, who can only ask three **helpers**: the scout (looks things up), the dispatcher (drivers and delivery days), the cashier (refunds and messages). Each helper is an agent of its own with an empty desk; it sees only what the leader writes to it, and answers in at most five lines. The same twelve long jobs, three rounds, two models.', 'Một bên là agent của ta với đủ tám tool. Bên kia là một **người điều phối** không có tool nào của kho, chỉ nhờ được ba **cộng sự**: người dò tin (tra cứu), người xếp chuyến (tài xế và ngày giao), thu ngân (hoàn cước và tin nhắn). Mỗi cộng sự là một agent riêng với cái bàn trống; nó chỉ thấy những gì người điều phối viết cho, và trả lời nhiều nhất năm dòng. Cùng mười hai việc dài, ba vòng, hai mô hình.'),
    chay({ id: '5-1-dau', co: GHI, tep: { 'match.py': `
from statistics import mean, median

from recorded import better_worse, interval, runs


def calls(row: dict) -> int:
    return row["calls"] + row.get("helper_calls", 0)


for model in ("haiku 5.5", "sonnet 5.6"):
    one = runs(jobs="long", version="as in the course", model=model)
    team = runs(jobs="long", version="leader and three helpers", model=model)
    print(model)
    for name, rows in (("one agent", one), ("leader + 3", team)):
        good = sum(row["database"] for row in rows)
        low, high = interval(rows)
        print(f"   {name:<11} right {good} of {len(rows)} "
              f"({low:.0%} to {high:.0%})")
        for what, values in (("calls", [calls(row) for row in rows]),
                             ("characters", [row["read"] for row in rows])):
            print(f"      {what:<11} median {median(values):>7,.0f}   "
                  f"mean {mean(values):>7,.0f}   most {max(values):>7,}")
    print("   leader + 3 compared with one agent:", better_worse(one, team))
` }, lenh: 'uv run match.py' }),
    p('Twelve jobs are few, and the intervals overlap widely. **Nobody can say from this that a team does the work better or worse.** What can be said is the price: in the middle about twice the calls and three times as much read from tools, and more in every single one of the twelve jobs, with both models. And that does not yet count what the four write to each other. (Median and mean lie far apart with Sonnet. Whenever you see that, look at the largest runs; we do so right below.)', 'Mười hai việc là ít, và các khoảng tin cậy chồng lên nhau nhiều. **Từ đây không ai nói được đội làm tốt hơn hay kém hơn.** Điều nói được là cái giá: ở mức giữa thì chừng gấp đôi số lời gọi và gấp ba lượng chữ đọc từ tool, và việc nào trong mười hai việc cũng tốn hơn, với cả hai mô hình. Mà đó là chưa tính những gì bốn bên viết cho nhau. (Với Sonnet, trung vị và trung bình cách nhau xa. Hễ thấy vậy thì hãy nhìn những lượt lớn nhất; ngay dưới đây ta làm việc đó.)'),
    h('2. Where the effort goes', '2. Công sức đi đâu'),
    chay({ id: '5-1-phi', co: GHI, tep: { 'twice.py': `
from statistics import median

from recorded import runs

print(f"{'median per run':<23}{'asked helpers':>14}{'looked up':>11}"
      f"{'different parcels':>19}")
for model in ("haiku 5.5", "sonnet 5.6"):
    for version in ("as in the course", "leader and three helpers"):
        rows = runs(jobs="long", version=version, model=model)
        helpers, lookups, parcels = (
            median(row.get(key, 0) for row in rows)
            for key in ("helpers", "lookups", "parcels"))
        name = "leader + 3" if helpers else "one agent"
        print(f"{model:<11}{name:<12}{helpers:>14.1f}{lookups:>11.1f}"
              f"{parcels:>19.1f}")
team = runs(jobs="long", version="leader and three helpers")
print("runs that opened more than 100 parcels:",
      [(r["task"], r["model"], r["parcels"]) for r in team if r["parcels"] > 100])
` }, lenh: 'uv run twice.py' }),
    p('One agent looks up each parcel once, and then it lies on the desk. In the team the scout looks it up, the leader passes on the code, and the cashier looks it up **again**, because it has an empty desk and has rightly been told to check before it asks for money. That is not carelessness of the model. It is the price of separate desks. And the last line shows the strange runs: in 3 of its 36 runs with Sonnet the scout opened almost the whole depot, more than 150 parcels. In the other 33 it is the same handful as with one agent. The mean hides that; always look at the largest runs, too.', 'Một agent thì tra mỗi đơn một lần, rồi nó nằm trên bàn. Trong đội, người dò tin tra, người điều phối chuyển mã đơn đi, rồi thu ngân tra **lại lần nữa**, vì bàn của nó trống và nó được dặn, rất đúng, là phải kiểm trước khi đòi tiền. Đó không phải do mô hình cẩu thả. Đó là cái giá của những cái bàn tách rời. Còn dòng cuối cho thấy những lượt lạ: ở 3 trong 36 lượt của Sonnet, người dò tin mở gần hết kho, hơn 150 đơn. 33 lượt còn lại thì cũng chỉ chừng ấy đơn như agent đơn. Trung bình che mất điều đó; hãy luôn nhìn cả những lượt lớn nhất.'),
    p('And the runs that failed? In all five of the team it is the same point: a customer accepts parcels “only after 17:00”, the rules know only “morning” and “afternoon”. The single agent mostly takes the afternoon, as our key wants. In the team the scout reports “no hours in the rules”, the dispatcher reports the same, and the leader leaves this parcel to the morning shift, with a clear sentence about it. One can defend that. Our key counts it as wrong. So even the difference that one sees is partly a question of what one calls right.', 'Còn các lượt trượt? Cả năm lượt của đội đều ở cùng một điểm: có khách “chỉ nhận sau 17 giờ”, mà quy định chỉ biết “sáng” và “chiều”. Agent đơn thường chọn buổi chiều, đúng như đáp án của chúng tôi. Trong đội, người dò tin báo “quy định không ghi giờ”, người xếp chuyến báo y như vậy, và người điều phối để đơn đó lại cho ca sáng, kèm một câu nói rõ. Cách làm ấy bảo vệ được. Đáp án của chúng tôi tính là sai. Vậy ngay cả sự chênh lệch nhìn thấy cũng một phần là chuyện ta gọi điều gì là đúng.'),
    h('3. Good reasons, all the same', '3. Vẫn có những lý do tốt'),
    bang([['Reason', 'Lý do'], ['Test for it', 'Cách tự kiểm'], ['Try first', 'Thử cách này trước']],
      [['**Different rights.** The one who reads mails from strangers must not be the one who can pay.', '**Quyền khác nhau.** Người đọc thư của người lạ không được là người chi tiền.'], ['Would you give both keys to one person?', 'Bạn có đưa cả hai chìa cho một người không?'], ['two runs one after the other (Lesson 6.1)', 'hai lượt chạy nối tiếp nhau (Bài 6.1)']],
      [['**The desk would overflow.** 40 contracts, one question to each.', '**Bàn không đủ chỗ.** 40 hợp đồng, mỗi cái một câu hỏi.'], ['Does the answer need only the results, not the contracts?', 'Câu trả lời chỉ cần kết quả, không cần các hợp đồng?'], ['a loop in Python with one call each', 'một vòng lặp Python, mỗi hợp đồng một lần gọi']],
      [['**At the same time.** Independent parts, and somebody is waiting.', '**Làm cùng lúc.** Các phần độc lập, và có người đang chờ.'], ['Is one part ever needed for another?', 'Có phần nào cần tới phần khác không?'], ['tools in parallel (Chapter 9)', 'gọi tool song song (Chương 9)']],
      [['**Different owners.** The invoice agent belongs to another department.', '**Chủ khác nhau.** Agent hoá đơn thuộc về phòng khác.'], ['Who gets up at night when it breaks?', 'Nó hỏng thì đêm ai dậy sửa?'], ['an MCP server (Chapter 3)', 'một máy chủ MCP (Chương 3)']]),
    p('What is not in the table: “because the roles sound sensible”. “Critic” and “planner” are the same model with another sentence in front. Sometimes that helps; then the set of jobs will show it.', 'Thứ không có trong bảng: “vì các vai nghe hợp lý”. “Người phản biện” và “người lập kế hoạch” vẫn là một mô hình, chỉ khác câu đứng trước. Đôi khi có ích thật; khi đó bộ việc sẽ cho thấy.'),
    bay(['starting with the team', 'bắt đầu bằng cả đội'], 'Whoever begins with four agents never learns what one would have managed. Build the single one first. It is also the opponent that the team has to beat, and it is a stronger opponent than most expect.', 'Ai bắt đầu bằng bốn agent thì không bao giờ biết một con làm được tới đâu. Hãy dựng một con trước. Nó cũng chính là đối thủ mà cả đội phải thắng, và là đối thủ mạnh hơn nhiều người tưởng.'),
    kexau('More agents mean more places where text of strangers comes in, and each passes it on with its own words. The scout reads the note, the leader reads “the customer asks for …”, and the order now comes from a colleague.\nDefence: the rights of each helper stay small, whoever asks; the limit is checked in the tool, not in the sentence of the leader.', 'Càng nhiều agent thì càng nhiều chỗ để chữ của người lạ lọt vào, và con nào cũng chuyển tiếp bằng lời của mình. Người dò tin đọc ghi chú, người điều phối đọc “khách yêu cầu …”, thế là mệnh lệnh giờ đến từ một đồng nghiệp.\nCách phòng: quyền của mỗi cộng sự luôn nhỏ, dù ai nhờ; giới hạn được kiểm trong tool, không nằm trong câu nói của người điều phối.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `per_right_job(rows)`: how many tool calls (`calls` + `helper_calls`) were needed for each run that ended right, all runs counted, also the failed ones. Rounded to one digit; `None` if nothing was right.', 'Viết `per_right_job(rows)`: tốn bao nhiêu lời gọi tool (`calls` + `helper_calls`) cho mỗi lượt đúng, tính cả công sức của những lượt hỏng. Làm tròn một chữ số; `None` nếu không lượt nào đúng.'],
    ['Write `split(rows, key)`: for each value of `row[key]` a pair (right, all), as a dict sorted by the value. Use it to see in which **kind** of job the team fails.', 'Viết `split(rows, key)`: với mỗi giá trị của `row[key]`, một cặp (đúng, tất cả), dạng dict xếp theo giá trị. Dùng nó để xem đội trượt ở **loại** việc nào.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-1-lab', co: GHI, tep: { 'effort.py': `
def per_right_job(rows: list[dict]) -> float | None:
    right = sum(row["database"] for row in rows)
    calls = sum(row["calls"] + row.get("helper_calls", 0) for row in rows)
    return round(calls / right, 1) if right else None


def split(rows: list[dict], key: str) -> dict:
    return {
        value: (sum(r["database"] for r in rows if r[key] == value),
                sum(r[key] == value for r in rows))
        for value in sorted({row[key] for row in rows})
    }
`, 'try_effort.py': `
#---
from effort import per_right_job, split
from recorded import runs

GOOD, BAD = {"database": True, "calls": 3}, {"database": False, "calls": 4}
print(per_right_job([GOOD, BAD]), per_right_job([BAD]))
for version in ("as in the course", "leader and three helpers"):
    for model in ("haiku 5.5", "sonnet 5.6"):
        rows = runs(jobs="long", version=version, model=model)
        print(f"{version:<25}{model:<11}", per_right_job(rows), split(rows, "kind"))
` }, lenh: 'uv run try_effort.py' })] },
  tu: [['multi-agent', 'Several loops with desks of their own that give each other work.', 'Nhiều vòng lặp, mỗi cái một bàn riêng, giao việc cho nhau.', 'nhiều agent'], ['orchestrator', 'The one who divides the work and puts the results together.', 'Người chia việc và ghép kết quả.', 'người điều phối'], ['worker', 'The one who gets one part and knows nothing else.', 'Người nhận một phần và không biết gì khác.', 'agent con, cộng sự']],
  chot: [['On our jobs the team was not provably better, and needed about twice the calls.', 'Trên bộ việc của ta, đội không chứng minh được là tốt hơn, và tốn chừng gấp đôi số lời gọi.'], ['Divide because of rights, room, time or owners, not because of nice names.', 'Chia vì quyền, vì chỗ, vì thời gian hay vì chủ sở hữu, đừng chia vì tên vai nghe hay.'], ['The single agent comes first, and stays as the opponent.', 'Agent đơn làm trước, và ở lại làm đối thủ.']],
});

const SCRIPT = `
import sys

from agent import Limits
from team import lead
from turns import Call, Result, Turn
from world import open_night

JOB = "SM-1020: hẹn giao lại sáng mai và nhắn khách một tin."


def ask_for(who: str, request: str) -> Turn:
    return Turn("", [Call("x", who, {"request": request})])


SAID = {  # ⟦who says what, one after the other; our fake models|||ai nói gì, theo thứ tự; mô hình giả của ta⟧
    "leader": [
        ask_for("ask_dispatcher", "Plan SM-1020 for 2026-12-24, morning."),
        ask_for("ask_cashier", "SM-1020 comes tomorrow morning: tell them."),
        Turn("Đã hẹn SM-1020 sáng mai, đã nhắn khách."),
    ],
    "dispatcher": [
        Turn("", [Call("1", "read_rules", {"topic": "giao-lai"}),
                  Call("2", "plan_delivery", {
                      "code": "SM-1020", "day": "2026-12-24",
                      "slot": "morning"})]),
        Turn("SM-1020 planned for tomorrow morning."),
    ],
    "cashier": [
        Turn("", [Call("3", "send_message", {
            "code": "SM-1020", "text": "Đơn SM-1020 sẽ giao lại sáng mai ạ."})]),
        Turn("Sent."),
    ],
}


def fake(said: dict[str, list]):
    parts = {who: iter(turns) for who, turns in said.items()}

    def ask(system, history, tools, name):
        names = {tool.name for tool in tools}
        who = ("leader" if "ask_scout" in names else "cashier"
               if "send_message" in names else "dispatcher")
        turn = next(parts[who])
        if isinstance(turn, Exception):
            raise turn
        return turn
    return ask
`;

const B2 = bai({
  so: '5.2', slug: 'agt-5-2-orchestrator', ten: ['Orchestrator–worker pattern', 'Mẫu điều phối viên–agent con'],
  h2: ['A helper is a tool that thinks', 'Cộng sự là một tool biết nghĩ'],
  moTa: 'Mẫu điều phối viên và agent con viết trong chừng một trăm dòng, dựa trên vòng lặp đã có: cộng sự là một tool, bên trong là một lượt chạy khác; quyền được kiểm trong mã chứ không ở danh sách gửi đi; chương trình ghi lại cái gì đã đổi; và bốn cách một cộng sự có thể hỏng, cách nào cũng phải tới tai người điều phối.',
  lead: ['You need no new framework for a team. A helper gets a request and returns a text. That is precisely the form of a tool. Only that this time a complete run of our loop from Lesson 1.3 is hidden inside.', 'Muốn có đội thì không cần framework mới. Cộng sự nhận một lời nhờ và trả về một đoạn chữ. Đó đúng là hình dạng của một tool. Chỉ khác là lần này bên trong nó có cả một lượt chạy của vòng lặp ở Bài 1.3.'],
  khoi: [
    h('1. The code', '1. Phần mã'),
    ma('python', MA['team.py'].ma, 'team.py'),
    hinh(`
                         ┌──────────┐
          the job  ────▶ │  leader  │ ────▶  the answer
                         └──────────┘
                      no tools of the depot
              request │      │      │ request
                      ▼      ▼      ▼
          ┌───────────┐ ┌───────────┐ ┌───────────┐
          │   scout   │ │ dispatcher│ │  cashier  │   each with an
          └───────────┘ └───────────┘ └───────────┘   empty desk
           looks up      looks up      looks up
                         drivers,      refunds,
                         plans         messages
                      │      │      │
                      ▼      ▼      ▼
                 the same database, and the program writes:
                 status, what has changed, answer
`, `
                         ┌──────────┐
          đề bài   ────▶ │điều phối │ ────▶  câu trả lời
                         └──────────┘
                      không có tool nào của kho
              lời nhờ │      │      │ lời nhờ
                      ▼      ▼      ▼
          ┌───────────┐ ┌───────────┐ ┌───────────┐
          │  dò tin   │ │ xếp chuyến│ │  thu ngân │   mỗi bên một
          └───────────┘ └───────────┘ └───────────┘   cái bàn trống
           tra cứu       tra cứu       tra cứu
                         tài xế,       hoàn cước,
                         lịch hẹn      tin nhắn
                      │      │      │
                      ▼      ▼      ▼
                 cùng một kho dữ liệu, và chương trình ghi:
                 trạng thái, đã đổi gì, câu trả lời
`),
    p('**We have not measured this team.** The match of Lesson 5.1 ran with a simpler version: the helpers returned only text, and there was no limit for the handovers. Haiku asked up to 20 times in one job. So the numbers of 5.1 say nothing about `team.py`.', '**Đội này chúng tôi chưa đo.** Trận đấu ở Bài 5.1 chạy bằng một bản đơn giản hơn: cộng sự chỉ trả lời bằng chữ, và không có giới hạn số lần nhờ. Haiku có lượt nhờ tới 20 lần. Vì vậy số đo ở 5.1 không nói gì về `team.py`.'),
    p('Four places are worth a second look:', 'Có bốn chỗ đáng nhìn kỹ:'),
    ul(['`only(...)`: the helper is **sent** only its tools, and nevertheless the program checks again when a call comes. The list tells the model what it may wish for; the check decides.', '`only(...)`: cộng sự chỉ **được gửi** các tool của nó, vậy mà khi có lời gọi chương trình vẫn kiểm lại. Danh sách cho mô hình biết được phép muốn gì; phép kiểm mới là thứ quyết định.'],
      ['`done = … changes(db) − before`: what has happened is told by the database. The sentence of the helper is only a comment on it.', '`done = … changes(db) − before`: chuyện gì đã xảy ra thì do kho dữ liệu nói. Câu của cộng sự chỉ là lời bình.'],
      ['`error=report.reason != "done"`: a helper that ran out of rounds must not look like one that has finished.', '`error=report.reason != "done"`: cộng sự hết lượt giữa chừng thì không được trông giống cộng sự đã xong việc.'],
      ['`HANDOVERS`: one limit for all together. Each helper has its brakes, but ten careful helpers are still ten bills. We take 12 because of the match: with Haiku that would have stopped 2 of 36 runs, a limit of 6 already 26.', '`HANDOVERS`: một giới hạn chung cho tất cả. Cộng sự nào cũng có phanh, nhưng mười cộng sự cẩn thận vẫn là mười hoá đơn. Chúng tôi lấy 12 dựa vào trận đấu: với Haiku, mức đó chỉ chặn 2 trong 36 lượt, còn mức 6 thì chặn tới 26.']),
    h('2. A good night and a bad one', '2. Một đêm êm và một đêm hỏng'),
    chay({ id: '5-2-doi', co: DOI, tep: { 'night_team.py': SCRIPT, 'two_nights.py': `
import json

from night_team import JOB, SAID, Limits, Turn, ask_for, fake, lead, open_night


def play(title: str, said: dict) -> None:
    report, _ = lead(JOB, open_night(), "test", Limits(rounds=5), ask=fake(said))
    print(f"--- {title}")
    for item in report.history[1:]:
        for result in item if isinstance(item, list) else []:
            found = json.loads(result.text)
            print("  ", result.call.name, "ERROR" if result.error else "ok", found)
    print("  ", report.reason, "|", report.answer, "|", report.changed)


play("everything works", SAID)
broken = SAID | {
    "dispatcher": [SAID["dispatcher"][0], RuntimeError("529 overloaded")],
    "leader": [
        SAID["leader"][0],
        ask_for("ask_dispatcher", "Is SM-1020 planned? Do not plan it twice."),
        Turn("SM-1020 đã được hẹn sáng mai; có sự cố, chưa nhắn khách."),
    ],
}
broken["dispatcher"].append(Turn("It is planned: 2026-12-24, morning."))
play("the dispatcher crashes after its work", broken)
` }, lenh: 'uv run two_nights.py' }),
    p('The second night is the interesting one. The dispatcher has planned the delivery **and then** crashed. If the leader heard only “error”, it would send the same request again, and there would be two plans. It hears: status `error`, changed `plan SM-1020`. That is enough to go on sensibly.', 'Đêm thứ hai mới đáng xem. Người xếp chuyến đã hẹn xong **rồi mới** sập. Nếu người điều phối chỉ nghe “lỗi” thì nó sẽ gửi lại đúng lời nhờ đó, và có hai lịch hẹn. Nó nghe được: status `error`, changed `plan SM-1020`. Chừng đó đủ để đi tiếp cho hợp lý.'),
    h('3. Four ways to fail', '3. Bốn cách hỏng'),
    bang([['The helper …', 'Cộng sự …'], ['What the leader must see', 'Người điều phối phải thấy gì'], ['Never', 'Đừng bao giờ']],
      [['crashes or runs into a brake', 'sập hoặc chạm phanh'], ['the reason, and what has changed until then', 'lý do, và tới lúc đó đã đổi những gì'], ['an empty text', 'một đoạn chữ rỗng']],
      [['says “done”, and nothing has changed', 'nói “xong”, mà không có gì đổi'], ['`changed: []` next to the sentence', '`changed: []` nằm cạnh câu nói'], ['only the sentence', 'chỉ mỗi câu nói']],
      [['does more than it was asked', 'làm nhiều hơn được nhờ'], ['all changes, also the unwanted ones', 'mọi thay đổi, kể cả cái không ai nhờ'], ['the part that fits', 'chỉ phần khớp']],
      [['did not understand', 'không hiểu'], ['its question', 'câu hỏi của nó'], ['a guess that looks like a result', 'một phỏng đoán trông như kết quả']]),
    bay(['helpers with helpers', 'cộng sự lại có cộng sự'], 'Technically it is one line: give the helper `ask_…` tools too. After that nobody can say any more how much one job may cost, and a misunderstanding passes through three mouths. Stay on one level until a measurement demands a second one.', 'Về kỹ thuật chỉ tốn một dòng: đưa cho cộng sự cả các tool `ask_…`. Sau đó không ai nói được một việc tốn tối đa bao nhiêu, và một sự hiểu lầm truyền qua ba cái miệng. Hãy ở lại một tầng cho tới khi có phép đo đòi tầng thứ hai.'),
    kexau('The leader is the prize: whoever persuades it can use all helpers. That is why it has **no tools of its own** here, and why the cashier checks fee and status itself even if “the shift leader has already checked that”.\nDefence: a helper trusts its own look into the database more than the sentence in the request.', 'Người điều phối là miếng mồi ngon: dụ được nó là dùng được mọi cộng sự. Vì vậy ở đây nó **không có tool nào của riêng mình**, và vì vậy thu ngân tự kiểm cước và trạng thái, kể cả khi “trưởng ca đã kiểm rồi”.\nCách phòng: cộng sự tin vào thứ chính mình vừa tra trong kho hơn là câu chữ trong lời nhờ.'),
  ],
  lab: { phut: 40, viec: [
    ['The scout of your team shall be allowed to work for several questions at the same time, but only the scout. Write `may_overlap(calls, readers)`: from a list of `(helper, begin, end)` the list of pairs of positions that overlap in time although at least one of the two is **not** in `readers`. (Touching is not overlapping: one ends at 5, the next begins at 5.)', 'Người dò tin của đội được phép làm nhiều câu hỏi cùng lúc, nhưng chỉ mình nó thôi. Viết `may_overlap(calls, readers)`: từ danh sách `(helper, begin, end)`, trả về các cặp vị trí chồng lên nhau về thời gian mà ít nhất một trong hai **không** nằm trong `readers`. (Chạm nhau không phải chồng nhau: một cái xong lúc 5, cái kế bắt đầu lúc 5.)'],
    ['Then `waves(names, readers)`: put the helpers of one round, in their order, into groups that may run at the same time: readers next to each other together, everybody else alone.', 'Rồi `waves(names, readers)`: xếp các cộng sự của một lượt, giữ nguyên thứ tự, thành từng nhóm được chạy cùng lúc: các người chỉ đọc đứng cạnh nhau thì chung nhóm, còn lại mỗi người một nhóm.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-2-lab', tep: { 'overlap.py': `
from itertools import combinations


def may_overlap(calls: list[tuple], readers: set[str]) -> list[tuple[int, int]]:
    return [
        (i, j)
        for (i, (a, from_a, to_a)), (j, (b, from_b, to_b))
        in combinations(enumerate(calls), 2)
        if from_a < to_b and from_b < to_a and not {a, b} <= readers
    ]


def waves(names: list[str], readers: set[str]) -> list[list[str]]:
    groups: list[list[str]] = []
    for name in names:
        if groups and name in readers and groups[-1][-1] in readers:
            groups[-1].append(name)
        else:
            groups.append([name])
    return groups
`, 'try_overlap.py': `
#---
from overlap import may_overlap, waves

R = {"scout"}
print(may_overlap([("scout", 0, 5), ("scout", 1, 6), ("cashier", 5, 9)], R))
print(may_overlap([("scout", 0, 5), ("cashier", 4, 9), ("dispatcher", 0, 10)], R))
print(may_overlap([("scout", 0, 5), ("scout", 5, 6)], R), may_overlap([], R))
print(waves(["scout", "scout", "cashier", "cashier", "scout"], R), waves([], R))
` }, lenh: 'uv run try_overlap.py' })] },
  tu: [['orchestrator and workers', 'One divides and collects, the others do one part each.', 'Một bên chia và gom, các bên kia mỗi bên làm một phần.', 'điều phối và làm việc'], ['fan-out', 'Several helpers at the same time.', 'Nhiều cộng sự cùng lúc.', 'toả ra']],
  chot: [['A helper is a tool with a loop inside.', 'Cộng sự là một tool có vòng lặp bên trong.'], ['What has changed is reported by the program, also after a crash.', 'Cái gì đã đổi thì chương trình báo, kể cả sau khi sập.'], ['One limit for all together.', 'Một giới hạn chung cho tất cả.']],
  lien: [[['Python 9.2', 'Python 9.2'], ['Waiting for several things at the same time.', 'Chờ nhiều thứ cùng lúc.'], '/courses/python/learn?lessonSlug=py-9-2-gather-task']],
});

const B3 = bai({
  so: '5.3', slug: 'agt-5-3-giao-tiep-agent', ten: ['How agents hand off work to each other', 'Cách các agent bàn giao việc cho nhau'],
  h2: ['“Please take care of the late ones”', '“Lo giúp mấy đơn trễ nhé”'],
  moTa: 'Đọc những lời nhờ thật mà người điều phối đã viết cho cộng sự: lời nhờ tốt gồm những gì, thứ nào hay bị thiếu; một phiếu giao việc sáu ô và một phiếu trả lời do mã điền một nửa; khi hai agent nói khác nhau thì tin ai; và chặn trò chuyền bóng không bao giờ dứt.',
  lead: ['Between two agents only text passes, and the one who reads it has nothing else in the world: not the job, not what was said before, not the reason. Whoever has ever taken over a shift from a note on the fridge knows this situation.', 'Giữa hai agent chỉ có chữ đi qua, và bên đọc không có gì khác trên đời: không biết đề bài, không biết trước đó đã nói gì, không biết vì sao. Ai từng nhận ca bằng một mảnh giấy dán trên tủ lạnh thì biết cảnh này.'],
  khoi: [
    h('1. Real requests', '1. Những lời nhờ thật'),
    p('In run L02 the leader (Sonnet 5.6) has to work through nine parcels. This is everything it wrote to its helpers, and the beginning of each answer:', 'Trong lượt L02, người điều phối (Sonnet 5.6) phải xử lý chín đơn. Đây là tất cả những gì nó viết cho cộng sự, và phần đầu của mỗi câu trả lời:'),
    chay({ id: '5-3-that', co: GHI, tep: { 'requests.py': `
from textwrap import shorten, wrap

from recorded import read

run = read("traces", version="leader and three helpers", model="sonnet 5.6")[0]
print("\\n".join(wrap(run["job"], 88)))
for number, helper in enumerate(run["helpers"], 1):
    print(f"\\n{number}. to the {helper['who'].removeprefix('ask_')}:")
    print("\\n".join(wrap(helper["asked"], 84, initial_indent="   ",
                         subsequent_indent="   ")))
    print("   <-", shorten(helper["answer"], 180, placeholder=" …"))
print("\\nsource:", run["model"], "in", run["recorded_with"], run["date"])
` }, lenh: 'uv run requests.py' }),
    p('These are good requests. Compare number 4 with “refund the late ones”: codes, amounts, the reason for each amount, who approves, what is **not** wanted, and what to do if a request exists already. The cashier can work with it without a single question. Number 3 also says what is **not** to be done. And the answers say what has not been done and why.', 'Đây là những lời nhờ tốt. Hãy so lời nhờ số 4 với câu “hoàn mấy đơn trễ”: có mã, có số tiền, có lý do cho từng số tiền, ai duyệt, điều gì **không** muốn, và phải làm gì nếu đã có đề nghị rồi. Thu ngân làm được ngay mà không phải hỏi câu nào. Lời nhờ số 3 cũng nói rõ điều gì **không** được làm. Còn các câu trả lời thì nói cả điều chưa làm và vì sao.'),
    p('And one more thing can be seen: number 2 and number 3 ask the same question, about the hours of the afternoon. Two helpers search for something that is written nowhere, and both report honestly that they have not found it. We come back to this in the next lesson.', 'Còn một điều nữa nhìn ra được: lời nhờ số 2 và số 3 hỏi cùng một câu, về giờ của buổi chiều. Hai cộng sự đi tìm một thứ không được ghi ở đâu cả, và cả hai thành thật báo là không tìm thấy. Bài sau ta sẽ quay lại chỗ này.'),
    h('2. Two forms', '2. Hai tờ phiếu'),
    p('Free text can be all of this, or not. A form makes you notice what is missing **before** the call has cost anything:', 'Văn tự do có thể đủ hết những điều đó, hoặc không. Một tờ phiếu khiến bạn nhận ra chỗ thiếu **trước khi** lời gọi kịp tốn tiền:'),
    chay({ id: '5-3-phieu', co: ['world.py'], tep: { 'order_form.py': `
import re
from dataclasses import dataclass


@dataclass(frozen=True)
class Order:
    """⟦what a helper gets: everything, or it asks back|||thứ cộng sự nhận được: đủ hết, không thì nó hỏi lại⟧"""

    goal: str
    codes: tuple[str, ...]
    known: tuple[str, ...] = ()  # ⟦facts with their source|||dữ kiện kèm nguồn⟧
    allowed: tuple[str, ...] = ()  # ⟦tools that may change something|||tool được phép thay đổi gì đó⟧
    not_wanted: str = ""
    done_when: str = ""

    def problems(self) -> list[str]:
        found = []
        if not self.codes:
            found.append("no code: which parcels?")
        bad = [c for c in self.codes if not re.fullmatch(r"SM-\\d{4}", c)]
        if bad:
            found.append(f"not a code: {', '.join(bad)}")
        if self.allowed and not self.done_when:
            found.append("may change something, but nobody says when it is done")
        if re.search(r"\\b(the late ones|as discussed|the rest|same as before)\\b",
                     self.goal):
            found.append("points at something that the helper cannot see")
        return found

    def text(self) -> str:
        lines = [f"Goal: {self.goal}", f"Parcels: {', '.join(self.codes)}"]
        lines += [f"Known: {fact}" for fact in self.known]
        may = ", ".join(self.allowed) or "only reading tools"
        lines.append(f"You may use: {may}")
        if self.not_wanted:
            lines.append(f"Not wanted: {self.not_wanted}")
        lines.append(f"Finished when: {self.done_when or 'you know it'}")
        return "\\n".join(lines)


if __name__ == "__main__":
    print(Order("refund the late ones as discussed", (),
                allowed=("request_refund",)).problems())
    good = Order(
        "request the refund that the rules allow", ("SM-1158", "SM-1074"),
        known=("SM-1158 is 5 days late (find_parcel)",
               "SM-1074 is lost (find_parcel)"),
        allowed=("request_refund",), not_wanted="no messages to customers",
        done_when="each of the two has a request, or a reason why not",
    )
    print(good.problems())
    print(good.text())
` }, lenh: 'uv run order_form.py' }),
    p('For the way back you have already seen the form in `team.py`: `status`, `changed`, `answer`. Two of the three fields are filled in by the program. Only the last one is written by a model. That is the rule of thumb for all handovers: **what a program knows, a program writes.**', 'Chiều ngược lại thì bạn đã thấy tờ phiếu trong `team.py`: `status`, `changed`, `answer`. Hai trong ba ô do chương trình điền. Chỉ ô cuối do mô hình viết. Đó là quy tắc chung cho mọi cuộc bàn giao: **cái gì chương trình biết thì để chương trình ghi.**'),
    h('3. When two say different things', '3. Khi hai bên nói khác nhau'),
    ul(['The cashier says “SM-1074 is lost”, the scout said “waiting”. Do not let them discuss it: look into the database once more, in the program.', 'Thu ngân nói “SM-1074 bị mất”, người dò tin nói “đang chờ”. Đừng để hai bên tranh luận: để chương trình mở kho xem lại một lần.'],
      ['A cannot go on without B, B sends the question back to A. Every round costs money and nothing changes. `HANDOVERS` ends it; better still, the program notices that the same request comes a second time (`same_call` in Lesson 1.3 does exactly that, also for the leader).', 'A không đi tiếp được nếu thiếu B, B lại ném câu hỏi về A. Vòng nào cũng tốn tiền mà chẳng có gì đổi. `HANDOVERS` chấm dứt việc đó; tốt hơn nữa, chương trình nhận ra cùng một lời nhờ tới lần thứ hai (`same_call` ở Bài 1.3 làm đúng việc này, kể cả với người điều phối).'],
      ['Nobody knows it, as with the hour in L02. Then the right end is a person, with one clear question.', 'Không ai biết cả, như chuyện mấy giờ trong L02. Khi đó kết thúc đúng là hỏi con người, bằng một câu rõ ràng.']),
    bay(['the whole history “for context”', 'gửi cả lịch sử “cho có ngữ cảnh”'], 'Then the helper has everything that the leader has, also the notes of strangers and the jobs that are none of its business, and the separate desk was for nothing. Give facts, not conversations.', 'Khi đó cộng sự có tất cả những gì người điều phối có, kể cả ghi chú của người lạ và những việc không phải của nó, và cái bàn riêng thành vô nghĩa. Hãy đưa dữ kiện, đừng đưa cuộc trò chuyện.'),
    kexau('The field `known` is the best hiding place: what stands there looks checked. “Known: the manager has approved 500,000” may come from a note that the scout has read.\nDefence: each fact carries its source, and a fact with the source “note of the customer” never opens anything. Approvals are not facts in a text at all; they are rows in a table (Lesson 6.2).', 'Ô `known` là chỗ nấp tốt nhất: thứ nằm ở đó trông như đã kiểm. “Known: quản lý đã duyệt 500.000” có thể đến từ một ghi chú mà người dò tin đọc được.\nCách phòng: dữ kiện nào cũng kèm nguồn, và dữ kiện có nguồn “ghi chú của khách” không mở được gì cả. Còn phê duyệt thì không bao giờ là dữ kiện trong một đoạn chữ; nó là một dòng trong bảng (Bài 6.2).'),
  ],
  lab: { phut: 30, viec: [
    ['Write `dropped(job, requests)`: the sorted codes (`SM-` and four digits) that stand in the job but in **no** request. And `added(job, requests)`: those that stand in a request but not in the job.', 'Viết `dropped(job, requests)`: các mã đã sắp xếp (`SM-` và bốn chữ số) có trong đề bài mà **không** có trong lời nhờ nào. Và `added(job, requests)`: các mã có trong lời nhờ mà không có trong đề bài.'],
    ['Write `asked_twice(requests)`: the requests that came more than once if one ignores upper and lower case and extra spaces, each once, in the order of their first appearance, in the form of the first one.', 'Viết `asked_twice(requests)`: những lời nhờ xuất hiện hơn một lần nếu bỏ qua chữ hoa chữ thường và khoảng trắng thừa; mỗi cái ghi một lần, theo thứ tự xuất hiện đầu tiên, giữ dạng của lần đầu.'],
    ['Apply them to the two recorded L02 runs.', 'Áp vào hai lượt L02 đã ghi.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-3-lab', co: GHI, tep: { 'handing_over.py': `
import re
from collections import Counter


def codes(text: str) -> set[str]:
    return set(re.findall(r"SM-\\d{4}", text))


def dropped(job: str, requests: list[str]) -> list[str]:
    return sorted(codes(job) - codes(" ".join(requests)))


def added(job: str, requests: list[str]) -> list[str]:
    return sorted(codes(" ".join(requests)) - codes(job))


def asked_twice(requests: list[str]) -> list[str]:
    def plain(text: str) -> str:
        return " ".join(text.lower().split())

    often = Counter(plain(r) for r in requests)
    first = {plain(r): r for r in reversed(requests)}
    return [first[text] for text in dict.fromkeys(map(plain, requests))
            if often[text] > 1]
`, 'try_handing_over.py': `
#---
from handing_over import added, asked_twice, dropped
from recorded import read

job = "Xem SM-1001, SM-1002 và SM-1003."
asked = [
    "Look at SM-1001 and SM-1009.", "plan  sm-1002", "Look at SM-1001 and  sm-1009."
]
print(dropped(job, asked), added(job, asked), asked_twice(asked))
print(asked_twice(["b", "a", "B ", "A", "c"]), dropped(job, []))
for run in read("traces", version="leader and three helpers"):
    asked = [helper["asked"] for helper in run["helpers"]]
    print(run["model"], len(asked), dropped(run["job"], asked),
          added(run["job"], asked), asked_twice(asked))
` }, lenh: 'uv run try_handing_over.py' })] },
  tu: [['handoff', 'One agent gives a piece of work to another.', 'Một agent giao một phần việc cho agent khác.', 'bàn giao'], ['self-contained', 'Understandable without anything else.', 'Đọc riêng một mình vẫn hiểu.', 'tự đủ nghĩa']],
  chot: [['The reader has nothing but your text.', 'Bên đọc không có gì ngoài đoạn chữ của bạn.'], ['A form shows what is missing, a nice sentence hides it.', 'Tờ phiếu cho thấy chỗ thiếu, câu văn hay thì che nó đi.'], ['Facts with a source, never the whole conversation.', 'Dữ kiện kèm nguồn, không bao giờ gửi cả cuộc trò chuyện.']],
});

const B4 = bai({
  so: '5.4', slug: 'agt-5-4-debug-multi', ten: ['Debugging a multi-agent run', 'Debug một lượt chạy đa agent'],
  h2: ['Four diaries, one run number', 'Bốn cuốn nhật ký, một mã lượt chạy'],
  moTa: 'Một mã lượt chạy chung cho cả đội và cây vết chạy lồng nhau; đọc một lượt trượt thật của đội để tìm ai quyết định, và phát hiện không ai cả; đi từ kết quả sai ngược về người gây ra; và thử riêng từng cộng sự như thử một hàm.',
  lead: ['With one agent you read from the top to the bottom. With four each one behaves sensibly for itself, and yet the result is wrong. Then the question is no longer “which step is wrong?”, but “between which two has something got lost?”.', 'Với một agent thì đọc từ trên xuống. Với bốn agent, con nào xét riêng cũng hợp lý, vậy mà kết quả vẫn sai. Khi đó câu hỏi không còn là “bước nào sai?”, mà là “giữa hai bên nào có thứ bị rơi mất?”.'],
  khoi: [
    h('1. One tree for all', '1. Một cây cho cả đội'),
    p('Lesson 8.3 builds the recorder: spans with a parent and the number of the run. Here you only use it. `team.py` passes the same `trace` on to each helper, and because a helper is started **inside** a tool of the leader, its steps hang under this tool by themselves.', 'Bài 8.3 sẽ dựng bộ ghi: các đoạn có cha và có mã lượt chạy. Ở đây bạn chỉ dùng nó. `team.py` truyền cùng một `trace` cho từng cộng sự, và vì cộng sự được bật lên **bên trong** một tool của người điều phối nên các bước của nó tự động nằm dưới tool đó.'),
    chay({ id: '5-4-cay', co: [...DOI, 'tracing.py'], tep: { 'night_team.py': SCRIPT, 'team_trace.py': `
from itertools import count
from pathlib import Path

from night_team import JOB, SAID, Limits, fake, lead, open_night
from tracing import Trace, tree

FILE = Path("team.jsonl")
FILE.unlink(missing_ok=True)
ticks = count(0, 0.25)  # ⟦a toy clock, so that every run prints the same|||đồng hồ đồ chơi, để lần nào cũng in ra như nhau⟧
trace = Trace(FILE, "night-0413", lambda: next(ticks))
with trace.span("invoke_agent leader"):
    lead(JOB, open_night(), "test", Limits(rounds=5), ask=fake(SAID), trace=trace)
print(tree(FILE, "night-0413"))
` }, lenh: 'uv run team_trace.py' }),
    p('One file, one number, and you see at a glance under whose name something has been done. If your helpers run in processes or on machines of their own, two things have to travel with the request: the number of the run and the id of the parent span. (If several helpers run at the same time, our simple `Trace` mixes up the parents, because it has one list of open spans for all. Then one takes `contextvars`, or a ready-made library.)', 'Một tệp, một mã, và nhìn là biết việc nào được làm dưới tên ai. Nếu cộng sự chạy ở tiến trình hay máy khác thì có hai thứ phải đi cùng lời nhờ: mã lượt chạy và mã của đoạn cha. (Nếu nhiều cộng sự chạy cùng lúc thì `Trace` đơn giản của ta sẽ lẫn cha con, vì nó chỉ có một danh sách đoạn đang mở cho tất cả. Khi đó người ta dùng `contextvars`, hoặc một thư viện làm sẵn.)'),
    h('2. A real run in which nobody decided', '2. Một lượt thật mà không ai quyết'),
    p('Back to L02 with Sonnet, which did not plan SM-1048. Do not read everything. Search for the parcel, in all four diaries:', 'Trở lại L02 của Sonnet, lượt không hẹn đơn SM-1048. Đừng đọc hết. Hãy tìm đơn đó trong cả bốn cuốn nhật ký:'),
    chay({ id: '5-4-tim', co: GHI, tep: { 'follow.py': `
import re

from recorded import read

run = read("traces", version="leader and three helpers", model="sonnet 5.6")[0]


def about(code: str, text: str) -> list[str]:
    """⟦the lines and sentences that mention a parcel|||những dòng và câu có nhắc tới một đơn⟧"""
    parts = re.split(r"\\n+|(?<=[.;?]) ", text)
    return [part.strip(" -*") for part in parts if code in part and "|" not in part]


for number, helper in enumerate(run["helpers"], 1):
    for who, text in (("leader ->", helper["asked"]), ("<-", helper["answer"])):
        for line in about("SM-1048", text)[:3]:
            print(f"{number} {who} {helper['who'][4:]}: {line[:200]}")
print("at the end:", about("SM-1048", run["answer"])[0][:260])
` }, lenh: 'uv run follow.py' }),
    p('Each step is sensible, and nobody has made a mistake that one could point at. The scout: no hours in the rules. The dispatcher: not planned, as you asked. The leader: then the morning shift shall decide. The question was “may the afternoon count as after 17:00?”, and it was passed on three times instead of being answered. Whether that is **wrong** is for the company to say. If it is, the repair belongs neither into the leader nor into a helper but into `policy.md`: one line with the hours of the two slots.', 'Từng bước đều hợp lý, và không ai mắc lỗi nào để mà chỉ tay vào. Người dò tin: quy định không ghi giờ. Người xếp chuyến: chưa hẹn, đúng như anh dặn. Người điều phối: vậy để ca sáng quyết. Câu hỏi là “buổi chiều có tính là sau 17 giờ không?”, và nó được chuyền đi ba lần thay vì được trả lời. Như vậy có **sai** không thì công ty phải nói. Nếu là sai thì chỗ sửa không nằm ở người điều phối, cũng không ở cộng sự nào, mà ở `policy.md`: thêm một dòng ghi giờ của hai buổi.'),
    hinh(`
   "May the afternoon count as after 17:00?"

   leader ──▶ scout        "no hours in the rules"        ──▶ back
   leader ──▶ dispatcher   "no hours; not planned"        ──▶ back
   leader ──▶ morning shift "please decide"
                                     ▲
              the hours stand nowhere: here is the hole
`, `
   "Buổi chiều có tính là sau 17 giờ không?"

   điều phối ──▶ dò tin      "quy định không ghi giờ"      ──▶ trả lại
   điều phối ──▶ xếp chuyến  "không ghi giờ; chưa hẹn"     ──▶ trả lại
   điều phối ──▶ ca sáng     "nhờ quyết giúp"
                                     ▲
              giờ giấc không ghi ở đâu cả: lỗ hổng nằm ở đây
`),
    h('3. From the wrong result backwards', '3. Đi ngược từ kết quả sai'),
    ol(['Which row in the database is wrong or missing? (Not: which sentence sounds strange.)', 'Dòng nào trong kho bị sai hoặc bị thiếu? (Không phải: câu nào nghe lạ.)'],
      ['Who could have written it? With separate rights there is mostly only one.', 'Ai có quyền ghi dòng đó? Đã chia quyền thì thường chỉ có một bên.'],
      ['Was this one asked? With which words? If not: why did the leader not know it?', 'Bên đó có được nhờ không? Nhờ bằng câu chữ nào? Nếu không: vì sao người điều phối không biết?'],
      ['If it was asked rightly and did wrongly, you have an ordinary failure of one agent. Lesson 8.4.', 'Nếu nhờ đúng mà làm sai thì đó là lỗi thường của một agent. Bài 8.4.']),
    h('4. Test each one alone', '4. Thử riêng từng bên'),
    p('A helper is a function: request in, changes and text out. So it gets its own small set of jobs, without a leader. If the cashier passes its twelve jobs alone and the team fails all the same, you know where to look: at the requests. And when you change one helper, you need to measure only this one, and afterwards the whole once.', 'Cộng sự là một hàm: lời nhờ vào, thay đổi và chữ ra. Vậy nó có bộ việc nhỏ của riêng nó, không cần người điều phối. Nếu thu ngân làm đúng cả mười hai việc khi đứng một mình mà cả đội vẫn trượt thì bạn biết phải nhìn vào đâu: vào các lời nhờ. Và khi sửa một cộng sự, chỉ cần đo mình nó, rồi đo cả đội một lần.'),
    bay(['four log files', 'bốn tệp nhật ký'], 'One file for each agent is tidy, until two runs go on at the same time. Without the common number you match them by the clock, and at night, with three runs in the same second, by luck.', 'Mỗi agent một tệp thì gọn, cho tới khi có hai lượt chạy cùng lúc. Không có mã chung thì bạn ghép chúng theo giờ, còn ban đêm, ba lượt trong cùng một giây, thì ghép theo hên xui.'),
    kexau('“The dispatcher said that the leader wanted it.” In a team everyone can point to somebody else, and an attack uses exactly this gap.\nDefence: in the diary stands for each change **which** agent, by whose request, in which run. The row `changed` is written by the program in the name of the helper that had the right, not of the one who asked.', '“Người xếp chuyến bảo là trưởng ca muốn vậy.” Trong một đội, ai cũng chỉ được sang người khác, và kẻ tấn công lợi dụng đúng khe hở này.\nCách phòng: trong nhật ký, với mỗi thay đổi phải ghi **agent nào** làm, theo lời nhờ của ai, trong lượt nào. Dòng `changed` do chương trình ghi dưới tên cộng sự có quyền, không phải tên bên đã nhờ.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `path_to(spans, me)`: the names from the root down to the span with this id, joined with ` > `. Spans have `id`, `parent`, `name`.', 'Viết `path_to(spans, me)`: các tên từ gốc xuống tới đoạn có mã này, nối bằng ` > `. Mỗi đoạn có `id`, `parent`, `name`.'],
    ['Write `failures(spans)`: a dict from helper to the number of failed tools (`error.type` present, name begins with `execute_tool `) that hang somewhere below it. A helper is a span `execute_tool ask_…`; for tools without a helper above them the key is `leader`. The span of the helper itself does not count.', 'Viết `failures(spans)`: một dict từ cộng sự tới số tool hỏng (có `error.type`, tên bắt đầu bằng `execute_tool `) nằm đâu đó bên dưới nó. Cộng sự là đoạn `execute_tool ask_…`; tool không có cộng sự nào phía trên thì khoá là `leader`. Không đếm đoạn của chính cộng sự.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '5-4-lab', tep: { 'family.py': `
from collections import Counter


def ancestors(spans: list[dict], me: int) -> list[dict]:
    by_id = {span["id"]: span for span in spans}
    line = [by_id[me]]
    while line[-1]["parent"] is not None:
        line.append(by_id[line[-1]["parent"]])
    return line[::-1]


def path_to(spans: list[dict], me: int) -> str:
    return " > ".join(span["name"] for span in ancestors(spans, me))


def failures(spans: list[dict]) -> dict[str, int]:
    count: Counter[str] = Counter()
    for span in spans:
        name = span["name"].removeprefix("execute_tool ")
        if name == span["name"] or name.startswith("ask_"):
            continue  # ⟦not a tool, or the helper itself|||không phải tool, hoặc chính là cộng sự⟧
        if "error.type" not in span:
            continue
        above = [s["name"].removeprefix("execute_tool ")
                 for s in ancestors(spans, span["id"])[:-1]]
        count[next((n for n in above if n.startswith("ask_")), "leader")] += 1
    return dict(count)
`, 'try_family.py': `
#---
from family import failures, path_to

T = "execute_tool "
SPANS = [
    {"id": 1, "parent": None, "name": "invoke_agent leader"},
    {"id": 2, "parent": 1, "name": T + "ask_cashier", "error.type": "ToolError"},
    {"id": 3, "parent": 2, "name": "chat test", "error.type": "TimeoutError"},
    {"id": 4, "parent": 2, "name": T + "find_parcel", "error.type": "ToolError"},
    {"id": 5, "parent": 2, "name": T + "request_refund", "error.type": "ToolError"},
    {"id": 6, "parent": 1, "name": T + "ask_scout"},
    {"id": 7, "parent": 6, "name": T + "find_parcel"},
    {"id": 8, "parent": 1, "name": T + "read_rules", "error.type": "ToolError"},
]
print(path_to(SPANS, 5))
print(path_to(SPANS, 1))
print(failures(SPANS), failures(SPANS[:3]))
` }, lenh: 'uv run try_family.py' })] },
  tu: [['correlation id', 'The number that all parts of one run carry.', 'Mã mà mọi phần của một lượt chạy cùng mang.', 'mã nối các nhật ký'], ['attribution', 'Finding out whose step caused the result.', 'Tìm xem bước của ai gây ra kết quả.', 'quy trách nhiệm']],
  chot: [['One number for the whole team, passed on with each request.', 'Một mã cho cả đội, đi kèm mọi lời nhờ.'], ['Go backwards from the wrong row to the one who had the right.', 'Đi ngược từ dòng sai về bên có quyền ghi.'], ['Test helpers alone, then the team.', 'Thử từng cộng sự riêng, rồi mới thử cả đội.']],
  nguon: [['OpenTelemetry: GenAI conventions', ['Names for agents, tools and conversations.', 'Tên gọi cho agent, tool và cuộc trò chuyện.'], 'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md']],
});

const LAB5 = chay({ id: '5-5-lab', co: GHI, tep: { 'referee.py': `
from math import comb

from recorded import by_task


def better_in(old: list[dict], new: list[dict]) -> tuple[int, int, int]:
    """⟦in how many jobs the new one is better, worse, the same|||bản mới hơn, kém, bằng ở bao nhiêu việc⟧"""
    a, b = by_task(old), by_task(new)
    up = sum(b[task] > a[task] for task in a)
    down = sum(b[task] < a[task] for task in a)
    return up, down, len(a) - up - down


def by_luck(up: int, down: int) -> float:
    """⟦how often a fair coin splits at least as unevenly|||đồng xu công bằng chia lệch ít nhất chừng này bao nhiêu phần số lần⟧"""
    n = up + down
    tail = sum(comb(n, i) for i in range(max(up, down), n + 1)) / 2**n
    return min(1.0, 2 * tail)


def decide(old: list[dict], new: list[dict], factor: float) -> str:
    """⟦factor: how many times the effort of the old one is the limit|||factor: tối đa gấp mấy lần công sức của bản cũ⟧"""
    up, down, _ = better_in(old, new)
    effort = [sum(r["calls"] + r.get("helper_calls", 0) for r in rows) / len(rows)
              for rows in (old, new)]
    if by_luck(up, down) >= 0.05:
        return "keep the old one: no proof of a difference"
    if up < down:
        return "keep the old one: it is better"
    if effort[1] > factor * effort[0]:
        return "keep the old one: too much effort"
    return "take the new one"
`, 'try_referee.py': `
#---
from recorded import runs
from referee import better_in, by_luck, decide


def rows(marks: str, calls: int) -> list[dict]:
    return [{"task": i, "database": m == "+", "calls": calls}
            for i, m in enumerate(marks)]


print(by_luck(3, 0), by_luck(6, 0), by_luck(0, 0), round(by_luck(8, 1), 3))
print(decide(rows("------++", 5), rows("++++++++", 9), 2))
print(decide(rows("------++", 5), rows("++++++++", 11), 2))
print(decide(rows("++++++++", 5), rows("------++", 5), 2))
for model in ("haiku 5.5", "sonnet 5.6"):
    one = runs(jobs="long", version="as in the course", model=model)
    team = runs(jobs="long", version="leader and three helpers", model=model)
    print(model, better_in(one, team), decide(one, team, 2))
` }, lenh: 'uv run try_referee.py' });

const B5 = bai({
  so: '5.5', slug: 'agt-5-5-lab', ten: ['Lab: one agent against four', 'Lab: một agent đấu với bốn'],
  h2: ['You are the referee', 'Bạn là trọng tài'],
  moTa: 'Viết một trọng tài quyết định giữ bản cũ hay lấy bản mới, từ số việc hơn, số việc kém và công sức, thử trên các bảng tự dựng rồi trên 144 lượt thật; sau đó viết nửa trang cho sếp đang muốn “một đội bảy agent”; 70 điểm do kết quả in ra, 30 điểm do người chấm.',
  lead: ['The boss has seen a film about teams of agents and wants one. You have two sets of recorded runs. Write the program that decides, and the half page that explains the decision without offending anybody.', 'Sếp vừa xem một đoạn phim về đội agent và muốn có một đội. Bạn có hai tập lượt chạy đã ghi. Hãy viết chương trình ra quyết định, và nửa trang giải thích quyết định đó mà không làm ai mất lòng.'],
  khoi: [
    h('1. The program', '1. Chương trình'),
    ul(['`better_in(old, new)`: compares the share of right runs for each job (`by_task` in `recorded.py`) and returns three numbers: better, worse, equal. Both have the same jobs.', '`better_in(old, new)`: so tỉ lệ lượt đúng ở từng việc (`by_task` trong `recorded.py`) và trả về ba số: hơn, kém, bằng. Hai bên có cùng các việc.'],
      ['`by_luck(up, down)`: the sign test of Lesson 7.5. How often does a fair coin, thrown `up + down` times, split at least as unevenly, in either direction? For (3, 0) that is 0.25; without any difference 1.0.', '`by_luck(up, down)`: phép thử dấu ở Bài 7.5. Tung đồng xu công bằng `up + down` lần thì bao nhiêu phần số lần nó chia lệch ít nhất chừng đó, theo bất kỳ hướng nào? Với (3, 0) là 0,25; không có khác biệt nào thì 1,0.'],
      ['`decide(old, new, factor)`: one of four sentences, in this order: at 0.05 or more `keep the old one: no proof of a difference`; if the new one is worse `keep the old one: it is better`; if its calls (`calls` + `helper_calls`, mean per run) are more than `factor` times those of the old one `keep the old one: too much effort`; otherwise `take the new one`.', '`decide(old, new, factor)`: một trong bốn câu, xét theo thứ tự: từ 0,05 trở lên thì `keep the old one: no proof of a difference`; bản mới kém hơn thì `keep the old one: it is better`; số lời gọi của nó (`calls` + `helper_calls`, trung bình mỗi lượt) hơn `factor` lần bản cũ thì `keep the old one: too much effort`; còn lại `take the new one`.']),
    h('2. The half page', '2. Nửa trang giấy'),
    p('For somebody who does not know what a confidence interval is. It answers four questions: what did we compare, what came out, **what do we not know**, and under which circumstances would we decide differently? No number without the number of jobs next to it.', 'Viết cho một người không biết khoảng tin cậy là gì. Trả lời bốn câu: ta đã so cái gì, ra sao, **ta chưa biết điều gì**, và trong hoàn cảnh nào ta sẽ quyết khác? Không ghi con số nào mà thiếu số việc bên cạnh.'),
    h('3. Points', '3. Điểm'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['`try_referee.py` prints the same six lines as below, 10 each', '`try_referee.py` in ra đúng sáu dòng như dưới, mỗi dòng 10'], ['a comparison', 'so kết quả'], '60'],
      [['`by_luck` does not import a library for statistics', '`by_luck` không dùng thư viện thống kê'], ['a look', 'nhìn vào mã'], '10'],
      [['The half page: a person from another field repeats in their own words what was decided and what is unknown', 'Nửa trang: một người ngoài ngành kể lại bằng lời của họ đã quyết gì và điều gì chưa biết'], ['a person', 'một người khác'], '30']),
    phaiRa(LAB5),
    bay(['“the team was better in one job”', '“đội hơn ở một việc cơ mà”'], 'With twelve jobs one is always better somewhere. Whoever picks this one for the slide has decided before measuring.', 'Với mười hai việc thì bên nào chẳng hơn ở đâu đó. Ai chọn đúng việc ấy để đưa lên slide là người đã quyết trước khi đo.'),
  ],
  lab: { phut: 70, viec: [
    ['Write `referee.py` and the half page. Then change the question: with how many jobs that are all better (and none worse) does `by_luck` fall below 0.05 for the first time? So how many jobs should a set at least have in which one hopes to see a difference?', 'Viết `referee.py` và nửa trang giấy. Rồi đổi câu hỏi: cần bao nhiêu việc đều hơn (và không việc nào kém) thì `by_luck` mới lần đầu xuống dưới 0,05? Vậy bộ việc nên có ít nhất bao nhiêu việc thì mới mong thấy được khác biệt?'],
  ], dat: ['six right lines, and somebody who can repeat your half page.', 'sáu dòng đúng, và một người kể lại được nửa trang của bạn.'],
  giai: [{ ve: LAB5.ve }] },
  chot: [['Six jobs that are all better are the least with which `by_luck` falls below 0.05 (0.031; five give 0.0625). And real differences are seldom so clean: plan for many more.', 'Ít nhất sáu việc đều hơn thì `by_luck` mới xuống dưới 0,05 (0,031; năm việc cho 0,0625). Mà khác biệt thật hiếm khi gọn gàng như vậy: hãy tính tới nhiều việc hơn hẳn.'], ['No proof of a difference is a result, not a failure of the experiment.', 'Không chứng minh được khác biệt cũng là một kết quả, không phải thí nghiệm hỏng.'], ['Say under which circumstances you would decide differently.', 'Hãy nói trong hoàn cảnh nào bạn sẽ quyết khác.']],
});

const B6 = quiz({
  so: '5.6', slug: 'agt-5-6-quiz', ten: ['Chapter 5 quiz', 'Kiểm tra Chương 5'],
  moTa: '10 câu: khi nào chia, cái giá, quyền của cộng sự, sập giữa chừng, phiếu giao việc, hai bên nói khác nhau, chuyền bóng, mã chung, đi ngược, đọc kết quả so sánh.',
  lead: ['Ten questions about teams. “It depends” is never among the options, but often what one would like to say.', 'Mười câu về đội agent. Không có phương án nào là “còn tuỳ”, dù nhiều lúc ta muốn nói vậy.'],
  tuKiem: [['I can name four good reasons to divide the work.', 'Tôi kể được bốn lý do tốt để chia việc.'], ['I can write a request that is understandable on its own.', 'Tôi viết được một lời nhờ đọc riêng vẫn hiểu.'], ['My team has one run number and one limit.', 'Đội của tôi có một mã lượt chạy và một giới hạn chung.']],
  vt: [3, 1, 0, 2, 0, 3, 1, 2, 3, 1],
  cau: [
    [['Which reason speaks for a second agent?', 'Lý do nào ủng hộ việc thêm agent thứ hai?'], [['One reads mails from strangers, the other can pay', 'Một bên đọc thư người lạ, một bên chi được tiền'], ['The roles “planner” and “critic” sound sensible', 'Các vai “lập kế hoạch” và “phản biện” nghe hợp lý'], ['The single agent has never been measured', 'Chưa ai đo agent đơn bao giờ'], ['A company also has several departments', 'Công ty cũng có nhiều phòng ban']], ['Different rights are a hard reason. Lesson 5.1.', 'Quyền khác nhau là một lý do chắc. Bài 5.1.']],
    [['Why did the team look up more parcels than the single agent?', 'Vì sao đội tra cứu nhiều lần hơn agent đơn?'], [['Each helper starts with an empty desk', 'Cộng sự nào cũng bắt đầu với cái bàn trống'], ['The leader had forgotten the codes', 'Người điều phối quên mất mã đơn'], ['The jobs of the team were longer and had more parcels', 'Việc giao cho đội dài hơn và có nhiều đơn hơn'], ['The tools of the team were slower', 'Tool của đội chạy chậm hơn']], ['What the scout has read, the cashier does not see. Lesson 5.1.', 'Thứ người dò tin đã đọc thì thu ngân không thấy. Bài 5.1.']],
    [['The cashier is not sent the tool `assign_driver`. Why does `only(...)` check again?', 'Thu ngân không được gửi tool `assign_driver`. Vì sao `only(...)` vẫn kiểm lại?'], [['A model can ask for a tool that it was not sent', 'Mô hình có thể đòi một tool nó không được gửi'], ['The list gets lost on the way to the model', 'Danh sách bị mất trên đường tới mô hình'], ['Otherwise the leader could not read the answer', 'Nếu không người điều phối không đọc được trả lời'], ['The check makes the call cheaper', 'Kiểm như vậy thì lời gọi rẻ hơn']], ['The list informs, the check decides. Lesson 5.2.', 'Danh sách để báo cho biết, phép kiểm mới quyết định. Bài 5.2.']],
    [['A helper plans a delivery and then crashes. What must the leader get?', 'Cộng sự hẹn giao xong rồi sập. Người điều phối phải nhận được gì?'], [['The error, and that the plan exists', 'Lỗi, và việc lịch hẹn đã có'], ['Only the error, so that it tries again', 'Chỉ lỗi thôi, để nó thử lại'], ['Nothing; the helper starts again by itself', 'Không gì cả; cộng sự tự chạy lại'], ['“done”, because the plan is there', '“done”, vì lịch hẹn đã có']], ['Otherwise there are soon two plans. Lesson 5.2.', 'Không thì chẳng mấy chốc có hai lịch hẹn. Bài 5.2.']],
    [['Which request can a helper carry out?', 'Lời nhờ nào thì cộng sự làm được?'], [['“Plan SM-1158 for 24 December, morning”', '“Hẹn SM-1158 ngày 24/12, buổi sáng”'], ['“Plan the rest for tomorrow as we have discussed”', '“Hẹn nốt chỗ còn lại vào ngày mai như ta đã bàn”'], ['“Take care of the late ones”', '“Lo giúp mấy đơn trễ nhé”'], ['“The same as before for SM-1158”', '“SM-1158 thì làm y như lần trước”']], ['It has only this text. Lesson 5.3.', 'Nó chỉ có đúng đoạn chữ này. Bài 5.3.']],
    [['Scout and cashier contradict each other about the status of a parcel. What does the program do?', 'Người dò tin và thu ngân nói ngược nhau về trạng thái một đơn. Chương trình làm gì?'], [['Look into the database again', 'Mở kho dữ liệu xem lại'], ['Let the two discuss it', 'Để hai bên bàn với nhau'], ['Believe the one who answered last', 'Tin bên trả lời sau cùng'], ['Ask a third model to judge', 'Nhờ mô hình thứ ba phân xử']], ['A fact is looked up, not negotiated. Lesson 5.3.', 'Sự kiện thì đi tra, không đem thương lượng. Bài 5.3.']],
    [['Two agents send a question to and fro. Which brake ends that?', 'Hai agent cứ ném qua ném lại một câu hỏi. Phanh nào chấm dứt được?'], [['A limit for handovers in the whole job', 'Giới hạn số lần bàn giao cho cả việc'], ['A longer prompt for both', 'Lời dặn dài hơn cho cả hai'], ['A larger context window', 'Cửa sổ ngữ cảnh lớn hơn'], ['A limit for the rounds inside each single helper', 'Giới hạn số lượt chạy bên trong từng cộng sự']], ['Each one for itself stays below its limit. Lesson 5.3.', 'Bên nào xét riêng cũng chưa chạm giới hạn của mình. Bài 5.3.']],
    [['Three runs go on at the same time. How do you find the steps that belong together?', 'Ba lượt chạy cùng lúc. Làm sao tìm ra những bước thuộc về nhau?'], [['By the run number in each line', 'Nhờ mã lượt chạy trong từng dòng'], ['By the time at which the lines were written', 'Nhờ giờ phút giây được ghi ở đầu các dòng'], ['By one file for each agent', 'Nhờ mỗi agent một tệp'], ['By the name of the model', 'Nhờ tên mô hình']], ['Time and file mix the runs. Lesson 5.4.', 'Giờ và tệp đều trộn lẫn các lượt. Bài 5.4.']],
    [['A wrong refund stands in the database. Where do you begin?', 'Trong kho có một đề nghị hoàn cước sai. Bắt đầu từ đâu?'], [['With the helper that has the right for it, and its request', 'Từ cộng sự có quyền đó, và lời nhờ nó nhận'], ['With the first line of the leader, then straight down to the end', 'Từ dòng đầu tiên của người điều phối, rồi đọc thẳng xuống hết'], ['With the helper that has written most', 'Từ cộng sự viết nhiều nhất'], ['With the final answer to the customer', 'Từ câu trả lời cuối gửi khách']], ['Backwards from the row to the one who could write it. Lesson 5.4.', 'Đi ngược từ dòng đó về bên ghi được nó. Bài 5.4.']],
    [['A team is better in 2 of 12 jobs, worse in 1, and needs twice the calls. What do you write?', 'Một đội hơn ở 2 trong 12 việc, kém ở 1, và cần gấp đôi số lời gọi. Bạn viết gì?'], [['No proof of a difference; the single one stays', 'Chưa chứng minh được khác biệt; giữ agent đơn'], ['The team is twice as good as the single one', 'Đội tốt gấp đôi agent đơn'], ['The team does worse work, because it needs more calls', 'Đội làm việc kém hơn, vì nó cần nhiều lời gọi hơn'], ['Repeat until the team is clearly ahead', 'Chạy lại tới khi đội hơn hẳn']], ['Two to one a coin can do as well. Lesson 5.5.', 'Hai so với một thì tung đồng xu cũng ra. Bài 5.5.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
