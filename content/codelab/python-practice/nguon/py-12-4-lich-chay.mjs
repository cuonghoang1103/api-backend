/** 12.4 — chạy bao nhiêu lần cũng được, chỉ gửi thứ mới. */
import { ham, modun } from './_py.mjs';

const G = `def morning(days, report, sent, send):
    went, failed = [], []
    for day in sorted(days):
        try:
            text = report(day)
            if sent.get(day) == text:
                continue
            send(day, text)
        except OSError as e:
            failed.append((day, str(e)))
        else:
            sent[day] = text
            went.append(day)
    return went, failed
`;
const GIA = `class World:
    """Reports and a mail server that sometimes fail."""

    def __init__(self, **reports):
        self.reports, self.mails, self.broken = reports, [], set()

    def report(self, day):
        text = self.reports[day]
        if isinstance(text, Exception):
            raise text
        return text

    def send(self, day, text):
        if day in self.broken:
            raise OSError("no mail server")
        self.mails.append((day, text))
`;
const V = 'from world import World\n';
const D1 = ham({
  ten: ['Run it as often as you like', 'Chạy bao nhiêu lần cũng được'], kho: 'MEDIUM', phut: 25,
  mo: ['The program starts three times each morning and calculates the last days again. Each report shall go out once, a changed one again, and a mail that failed must come next time.', 'Chương trình chạy ba lần mỗi sáng và tính lại vài ngày gần nhất. Mỗi báo cáo gửi một lần, báo cáo đã đổi thì gửi lại, và thư gửi hỏng thì lần sau phải gửi.'],
  yeu: [['`morning(days, report, sent, send)` goes through the days in ascending order. `report(day)` gives the text, `send(day, text)` sends it; both may raise an `OSError`.', '`morning(days, report, sent, send)` đi qua các ngày từ nhỏ tới lớn. `report(day)` cho nội dung, `send(day, text)` gửi đi; cả hai có thể ném `OSError`.'], ['`sent` is a dict that survives between the runs. You decide what stands in it; at the beginning it is empty.', '`sent` là dict còn lại giữa các lượt chạy. Bạn tự quyết trong đó ghi gì; lúc đầu nó rỗng.'], ['A report is sent if it differs from the **last** one that was sent for this day. When the numbers go 100, 60, 100, that makes three mails: whoever reads the last one must read the right number.', 'Báo cáo được gửi khi khác báo cáo **gần nhất** đã gửi cho ngày đó. Số đi 100, 60, rồi 100 thì có ba thư: ai đọc lá thư cuối cũng phải đọc được con số đúng.'], ['An `OSError` on one day does not stop the others. Any other error is a mistake of the program and goes on to the caller.', '`OSError` ở một ngày không làm dừng các ngày khác. Lỗi loại khác là lỗi của chương trình và đi tiếp lên nơi gọi.'], ['Result: `(sent days, [(day, reason), …])`, both in the order of the days.', 'Kết quả: `(các ngày đã gửi, [(ngày, lý do), …])`, cả hai theo thứ tự ngày.']],
  dau: `def morning(days, report, sent, send):
    went = []
    for day in days:
        sent[day] = True
        send(day, report(day))
        went.append(day)
    return went, []
`,
  giai: G, tepDe: { 'world.py': GIA },
  ca: [
    ['(morning(["d2", "d1"], w.report, s, w.send), morning(["d1", "d2"], w.report, s, w.send), w.mails)', ['two runs, one mail each', 'hai lượt, mỗi ngày một thư'], { truoc: V + 'w, s = World(d1="a", d2="b"), {}', mong: "((['d1', 'd2'], []), ([], []), [('d1', 'a'), ('d2', 'b')])" }],
    ['(morning(["d1"], w.report, s, w.send), w.mails)', ['the numbers have changed', 'số liệu đã đổi'], { truoc: V + 'w, s = World(d1="a"), {}\nmorning(["d1"], w.report, s, w.send)\nw.reports["d1"] = "b"', mong: "((['d1'], []), [('d1', 'a'), ('d1', 'b')])" }],
    ['(first, morning(["d1", "d2"], w.report, s, w.send), w.mails)', ['the mail server fails for one day', 'máy chủ thư hỏng ở một ngày'], { truoc: V + 'w, s = World(d1="a", d2="b"), {}\nw.broken = {"d1"}\nfirst = morning(["d1", "d2"], w.report, s, w.send)\nw.broken = set()', mong: "((['d2'], [('d1', 'no mail server')]), (['d1'], []), [('d2', 'b'), ('d1', 'a')])" }],
    ['morning(["d1", "d2"], w.report, {}, w.send)', ['no bank for one day', 'không có ngân hàng cho một ngày'], { truoc: V + 'w = World(d1=OSError("no bank"), d2="b")', mong: "(['d2'], [('d1', 'no bank')])" }],
    ['morning(["d1"], w.report, {}, w.send)', ['a mistake of the program', 'lỗi của chương trình'], { truoc: V + 'w = World(d1=ZeroDivisionError("sum"))', nem: 'ZeroDivisionError' }],
    ['(morning(["d1"], w.report, s, w.send), len(w.mails))', ['back to the old numbers', 'quay lại số cũ'], { truoc: V + 'w, s = World(d1="a"), {}\nfor text in ("a", "b"):\n    w.reports["d1"] = text\n    morning(["d1"], w.report, s, w.send)\nw.reports["d1"] = "a"', mong: "((['d1'], []), 3)" }],
    ['(morning(["d1", "d2"], w.report, {}, w.send)[0])', ['two days with the same text', 'hai ngày cùng nội dung'], { truoc: V + 'w = World(d1="all paid", d2="all paid")', mong: "['d1', 'd2']" }],
  ],
  an: 4,
  goiY: [['Remember per day what the last mail **said**, not “has run”.', 'Hãy nhớ theo từng ngày lá thư cuối **nói gì**, không nhớ “đã chạy”.'], ['First send, then remember.', 'Gửi trước, ghi nhớ sau.'], ['`try … except OSError … else`: the `else` runs only when everything went well.', '`try … except OSError … else`: phần `else` chỉ chạy khi mọi thứ suôn sẻ.']],
  loi: [['Comparing with everything that was ever sent: after 100, 60, 100 the reader keeps the wrong 60.', 'So với mọi thứ từng gửi: sau 100, 60, 100 thì người đọc giữ con số 60 sai.'], ['Remember before sending: when the mail server fails, the report is lost for ever.', 'Ghi nhớ trước khi gửi: máy chủ thư hỏng là báo cáo mất luôn.'], ['`except Exception`: a wrong sum becomes “no mail today”, and nobody looks for the mistake.', '`except Exception`: tính sai mà thành “hôm nay không có thư”, và chẳng ai đi tìm lỗi.']],
  gt: ['The gap between sending and remembering stays: a power cut exactly there gives two mails. For a report this is the better mistake. For money you need the outbox pattern from the course Background Jobs.', 'Khe giữa gửi và ghi nhớ vẫn còn: mất điện đúng lúc đó thì có hai thư. Với báo cáo, sai như vậy vẫn tốt hơn. Với tiền thì bạn cần mẫu outbox của khoá Background Jobs.'],
  kn: ['idempotent', 'try else', 'at least once'],
  sai: [['nhớ trước khi gửi', G.replace('            send(day, text)\n', '            sent[day] = text\n            send(day, text)\n')], ['nhớ mọi bản', G.replace('sent.get(day) == text', 'text in sent.get(day, ())').replace('sent[day] = text', 'sent.setdefault(day, []).append(text)')], ['chỉ nhớ ngày', G.replace('sent.get(day) == text', 'day in sent')], ['không theo ngày', G.replace('sent.get(day) == text', 'text in sent.values()')], ['nuốt mọi lỗi', G.replace('except OSError', 'except Exception')], ['dừng ở lỗi đầu', G.replace('            failed.append((day, str(e)))\n', '            failed.append((day, str(e)))\n            break\n')], ['không sắp', G.replace('sorted(days)', 'days')], ['quên nhớ', G.replace('            sent[day] = text\n', '')], ['chỉ bọc send', G.replace('        try:\n            text = report(day)\n', '        text = report(day)\n        try:\n')]],
  dung: [['cặp lần cuối', `def morning(days, report, sent, send):\n    result = {}\n    for day in sorted(set(days)):\n        try:\n            text = report(day)\n            if sent.setdefault("last", {}).get(day, None) != (text,):\n                send(day, text)\n                sent["last"][day] = (text,)\n                result[day] = None\n        except OSError as problem:\n            result[day] = problem.args[-1]\n    return [d for d, r in result.items() if r is None], [(d, r) for d, r in result.items() if r is not None]\n`]],
});
export default modun('py-12-4-lich-chay', '12.4 Send each report once', [D1]);
