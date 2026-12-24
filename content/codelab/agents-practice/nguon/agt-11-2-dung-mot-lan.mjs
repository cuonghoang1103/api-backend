import { ham, modun } from './_agents.mjs';

const NHA = `class Busy(Exception):
    """the provider has not taken the message; try again later"""


class Provider:
    """answers.pop(0) decides about each attempt: "ok", "busy" or "lost" (taken, but
    the answer never arrives). It remembers keys."""

    def __init__(self, *answers):
        self.answers, self.phones, self.attempts = list(answers), {}, []

    def send(self, key, text):
        self.attempts.append(key)
        answer = self.answers.pop(0) if self.answers else "ok"
        if answer == "busy":
            raise Busy("too many requests")
        self.phones.setdefault(key, text)
        if answer == "lost":
            raise TimeoutError("no answer")
`;
export default modun('agt-11-2-dung-mot-lan', '11.2 Once, even if it runs twice', [
  ham({
    ten: ['Find the dangerous moment', 'Tìm thời điểm nguy hiểm'], kho: 'HARD', phut: 25, kn: ['simulation', 'transaction'],
    mo: ['A program does its steps one after the other: `"pay"` (changes something), `"note"` (writes into the diary that it is paid), `"commit"` (makes everything since the last commit final). After a crash everything that is not final is gone, and the program starts again: if the diary says “paid”, it stops at once. Write `twice(steps)`.', 'Một chương trình làm lần lượt các bước: `"pay"` (thay đổi gì đó), `"note"` (ghi vào nhật ký là đã trả), `"commit"` (chốt mọi thứ kể từ lần chốt trước). Sập là mất hết những gì chưa chốt, rồi chương trình chạy lại từ đầu: nhật ký ghi “đã trả” thì nó dừng ngay. Viết `twice(steps)`.'],
    yeu: [['Try a crash after 0, 1, 2, … steps (also after the last one), each time followed by one complete second run.', 'Thử cho sập sau 0, 1, 2, … bước (cả sau bước cuối), mỗi lần đều chạy lại trọn vẹn một lần nữa.'], ['Return two lists `(double, never)`: after how many steps the crash leads to more than one final payment, and after how many to none.', 'Trả hai danh sách `(double, never)`: sập sau bao nhiêu bước thì có hơn một lần trả được chốt, và sau bao nhiêu bước thì không có lần nào.'], ['The second run ends without a crash. What is not committed at its end is lost as well.', 'Lần chạy thứ hai không sập. Thứ gì tới cuối vẫn chưa chốt thì cũng mất.']],
    dau: `def twice(steps):
    pass
`,
    giai: `def run(steps, paid, noted):
    """returns what is final after these steps"""
    if noted:
        return paid, noted
    now_paid, now_noted = paid, noted
    for step in steps:
        if step == "pay":
            now_paid += 1
        elif step == "note":
            now_noted = True
        else:  # commit: from here on nothing can take it back
            paid, noted = now_paid, now_noted
    return paid, noted


def twice(steps):
    ends = [run(steps, *run(steps[:cut], 0, False))[0] for cut in range(len(steps) + 1)]
    double = [cut for cut, paid in enumerate(ends) if paid > 1]
    return double, [cut for cut, paid in enumerate(ends) if paid == 0]
`,
    ca: [
      ['twice(["pay", "note", "commit"])', ['one commit for both', 'một lần chốt cho cả hai'], { mong: '([], [])' }],
      ['twice(["pay", "commit", "note", "commit"])', ['“to be on the safe side” a commit in between', '“cho chắc ăn”, chốt thêm một lần ở giữa'], { mong: '([2, 3], [])' }],
      ['twice(["note", "commit", "pay", "commit"])', ['note first, pay afterwards', 'ghi trước, trả sau'], { mong: '([], [2, 3])' }],
      ['twice(["pay", "commit"])', ['no diary at all', 'không có nhật ký'], { mong: '([2], [])' }],
      ['twice(["pay", "note"])', ['the commit was forgotten', 'quên chốt'], { mong: '([], [0, 1, 2])' }],
      ['twice([])', ['nothing to do', 'không có gì để làm'], { mong: '([], [0])' }],
    ], an: 2,
    goiY: [['You need two versions of the world: the final one, and the one the program sees at the moment.', 'Bạn cần hai phiên bản của thế giới: bản đã chốt, và bản chương trình đang thấy lúc này.'], ['One function `run` is enough for both runs: the first gets `steps[:cut]`, the second all steps and the final state of the first.', 'Một hàm `run` là đủ cho cả hai lần chạy: lần đầu nhận `steps[:cut]`, lần sau nhận đủ các bước cùng trạng thái đã chốt của lần đầu.']],
    loi: [['Counting a payment as soon as it is made, not when it is final: then even the good program looks as if it pays twice.', 'Tính là đã trả ngay khi làm, không đợi chốt: khi đó chương trình tốt cũng trông như trả hai lần.'], ['Forgetting that the second run reads the diary first.', 'Quên rằng lần chạy thứ hai đọc nhật ký trước.']],
    gt: ['Look at the second and third line of the examples: “pay first” risks paying twice, “note first” risks never paying. Only the single commit has no dangerous moment. Outside your own database there is no such commit; there you need a key.', 'Nhìn dòng thứ hai và thứ ba của các ví dụ: “trả trước” có nguy cơ trả hai lần, “ghi trước” có nguy cơ không bao giờ trả. Chỉ cách chốt một lần là không có lúc nào nguy hiểm. Ra ngoài cơ sở dữ liệu của mình thì không có kiểu chốt đó; ở đó cần một cái khoá.'],
    sai: [['tính khi chưa chốt', `def twice(steps):
    double, never = [], []
    for cut in range(len(steps) + 1):
        first = steps[:cut]
        paid = first.count("pay")
        noted = "note" in first and "commit" in first[first.index("note"):]
        if not noted:
            paid += steps.count("pay")
        if paid > 1:
            double.append(cut)
        if paid == 0:
            never.append(cut)
    return double, never
`], ['quên đọc nhật ký', `def run(steps, paid):
    now = paid
    for s in steps:
        if s == "pay":
            now += 1
        elif s == "commit":
            paid = now
    return paid


def twice(steps):
    ends = [run(steps, run(steps[:c], 0)) for c in range(len(steps) + 1)]
    return [c for c, p in enumerate(ends) if p > 1], [c for c, p in enumerate(ends) if p == 0]
`], ['không thử sau bước cuối', `def run(steps, paid, noted):
    if noted:
        return paid, noted
    a, b = paid, noted
    for s in steps:
        if s == "pay":
            a += 1
        elif s == "note":
            b = True
        else:
            paid, noted = a, b
    return paid, noted


def twice(steps):
    ends = [run(steps, *run(steps[:c], 0, False))[0] for c in range(len(steps))]
    return [c for c, p in enumerate(ends) if p > 1], [c for c, p in enumerate(ends) if p == 0]
`]],
    dung: [['lớp', `class World:
    def __init__(self):
        self.final = {"paid": 0, "noted": False}

    def start(self, steps):
        if self.final["noted"]:
            return
        seen = dict(self.final)
        for step in steps:
            match step:
                case "pay":
                    seen["paid"] += 1
                case "note":
                    seen["noted"] = True
                case "commit":
                    self.final = dict(seen)


def twice(steps):
    double, never = [], []
    for cut in range(len(steps) + 1):
        world = World()
        world.start(steps[:cut])
        world.start(steps)
        if world.final["paid"] >= 2:
            double += [cut]
        if not world.final["paid"]:
            never += [cut]
    return double, never
`]],
  }),
  ham({
    ten: ['The postman', 'Người đưa thư'], kho: 'MEDIUM', phut: 22, kn: ['outbox', 'idempotency key'],
    mo: ['Messages wait in an outbox. Write `deliver(outbox, provider, most=3)`, one walk of the postman. (`provider.py` is given; `provider.send(key, text)` may raise.)', 'Các tin nhắn đợi trong hộp thư đi. Viết `deliver(outbox, provider, most=3)`, tức một chuyến đi của người đưa thư. (`provider.py` có sẵn; `provider.send(key, text)` có thể ném lỗi.)'],
    yeu: [['`outbox` is a list of dicts with `key`, `text`, `state` (`"waiting"`, `"sent"`, `"person"`) and `tries`. Change them in place; return how many were sent on this walk.', '`outbox` là danh sách dict có `key`, `text`, `state` (`"waiting"`, `"sent"`, `"person"`) và `tries`. Sửa ngay trên đó; trả số tin gửi được trong chuyến này.'], ['Every waiting message gets **one** attempt, with its own key, always the same one. Without an error: `"sent"`.', 'Tin nào đang đợi thì được thử **một** lần, bằng khoá của chính nó, lần nào cũng khoá đó. Không lỗi thì thành `"sent"`.'], ['Any exception: `tries` grows by 1, and with `most` tries the state becomes `"person"`. The others are still delivered.', 'Có lỗi bất kỳ: `tries` tăng 1, và đủ `most` lần thì trạng thái thành `"person"`. Các tin khác vẫn được gửi.']],
    dau: `def deliver(outbox, provider, most=3):
    pass
`,
    giai: `def deliver(outbox, provider, most=3):
    sent = 0
    for message in outbox:
        if message["state"] != "waiting":
            continue
        try:
            provider.send(message["key"], message["text"])
        except Exception:
            # perhaps it has arrived all the same: that is why the key stays
            message["tries"] += 1
            if message["tries"] >= most:
                message["state"] = "person"
        else:
            message["state"] = "sent"
            sent += 1
    return sent
`,
    ca: [
      ['deliver(box, p), p.phones, [m["state"] for m in box]', ['two messages, one already sent', 'hai tin, một tin đã gửi rồi'], { truoc: 'from provider import Provider\n\np = Provider()\nbox = [{"key": "k1", "text": "A", "state": "sent", "tries": 0}, {"key": "k2", "text": "B", "state": "waiting", "tries": 0}]', mong: "(1, {'k2': 'B'}, ['sent', 'sent'])" }],
      ['deliver(box, p), deliver(box, p), p.phones, p.attempts', ['the answer gets lost: the second walk uses the same key', 'câu trả lời bị lạc: chuyến sau dùng lại đúng khoá đó'], { truoc: 'from provider import Provider\n\np = Provider("lost")\nbox = [{"key": "k1", "text": "A", "state": "waiting", "tries": 0}]', mong: "(0, 1, {'k1': 'A'}, ['k1', 'k1'])" }],
      ['deliver(box, p), [m["state"] for m in box], [m["tries"] for m in box]', ['the first one fails, the others go on', 'tin đầu hỏng, các tin sau vẫn đi'], { truoc: 'from provider import Provider\n\np = Provider("busy", "ok")\nbox = [{"key": k, "text": k, "state": "waiting", "tries": 0} for k in ("a", "b")]', mong: "(1, ['waiting', 'sent'], [1, 0])" }],
      ['[deliver(box, p) for _ in range(5)], box[0]["state"], box[0]["tries"], len(p.attempts)', ['always busy: after three walks a person', 'lúc nào cũng bận: sau ba chuyến thì giao cho người'], { truoc: 'from provider import Provider\n\np = Provider(*["busy"] * 9)\nbox = [{"key": "k", "text": "A", "state": "waiting", "tries": 0}]', mong: "([0, 0, 0, 0, 0], 'person', 3, 3)" }],
      ['deliver([], Provider())', ['an empty outbox', 'hộp thư trống'], { truoc: 'from provider import Provider', mong: '0' }],
    ], an: 2, tepDe: { 'provider.py': NHA },
    goiY: [['`try … except … else`: the `else` part runs only if nothing was raised.', '`try … except … else`: phần `else` chỉ chạy khi không có lỗi.'], ['The key is in the message already. You never have to make one.', 'Khoá đã nằm sẵn trong tin. Bạn không bao giờ phải tạo khoá.']],
    loi: [['A new key for each attempt, for example `key + "-2"`: after the lost answer the customer gets the message twice.', 'Mỗi lần thử một khoá mới, ví dụ `key + "-2"`: sau lần lạc câu trả lời, khách nhận tin hai lần.'], ['One `try` around the whole loop: a single bad message holds up all those behind it, every night.', 'Một `try` bọc cả vòng lặp: chỉ một tin hỏng là mọi tin phía sau bị kẹt, đêm nào cũng vậy.']],
    gt: ['“Lost” is the nasty case: the message has arrived, and you cannot know it. The key makes the repetition harmless, but only because the **other side** remembers it.', '“Lost” là trường hợp khó chịu nhất: tin đã tới mà bạn không thể biết. Cái khoá làm lần gửi lại thành vô hại, nhưng chỉ vì **bên kia** có nhớ nó.'],
    sai: [['khoá mới mỗi lần', `def deliver(outbox, provider, most=3):
    sent = 0
    for m in outbox:
        if m["state"] == "waiting":
            try:
                provider.send(f"{m['key']}-{m['tries']}" if m["tries"] else m["key"], m["text"])
                m["state"] = "sent"
                sent += 1
            except Exception:
                m["tries"] += 1
                if m["tries"] >= most:
                    m["state"] = "person"
    return sent
`], ['một try cho tất cả', `def deliver(outbox, provider, most=3):
    sent = 0
    try:
        for m in outbox:
            if m["state"] == "waiting":
                provider.send(m["key"], m["text"])
                m["state"] = "sent"
                sent += 1
    except Exception:
        m["tries"] += 1
        if m["tries"] >= most:
            m["state"] = "person"
    return sent
`], ['thử ngay ba lần', `def deliver(outbox, provider, most=3):
    sent = 0
    for m in outbox:
        while m["state"] == "waiting":
            try:
                provider.send(m["key"], m["text"])
                m["state"] = "sent"
                sent += 1
            except Exception:
                m["tries"] += 1
                if m["tries"] >= most:
                    m["state"] = "person"
    return sent
`]],
    dung: [['hàm con', `def attempt(message, provider):
    try:
        provider.send(message["key"], message["text"])
        return True
    except Exception:
        return False


def deliver(outbox, provider, most=3):
    done = 0
    for message in [m for m in outbox if m["state"] == "waiting"]:
        if attempt(message, provider):
            message.update(state="sent")
            done += 1
        else:
            tries = message["tries"] + 1
            message.update(tries=tries, state="waiting" if tries < most else "person")
    return done
`]],
  }),
]);
