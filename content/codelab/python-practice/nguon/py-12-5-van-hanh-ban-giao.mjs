/** 12.5 — chương trình có khoẻ không? */
import { ham, modun } from './_py.mjs';

const G = `from datetime import datetime, timedelta


def health(runs, now, patience=26):
    now = datetime.fromisoformat(now)
    done = [(datetime.fromisoformat(at), code) for at, code in runs]
    done = sorted(run for run in done if run[0] <= now)
    good = [at for at, code in done if code == 0]
    if not good:
        return "never", len(done)
    since = sum(at > good[-1] for at, _ in done)
    if now - good[-1] <= timedelta(hours=patience):
        return "ok", since
    return ("failing" if since else "silent"), since
`;
const D1 = ham({
  ten: ['Is the night job alive?', 'Việc chạy đêm còn sống không?'], kho: 'MEDIUM', phut: 20,
  mo: ['A second program looks at the list of runs of the first one. The most important answer is the one nobody thinks of: it does not run at all any more.', 'Chương trình thứ hai nhìn danh sách các lượt chạy của chương trình thứ nhất. Câu trả lời quan trọng nhất là câu chẳng ai nghĩ tới: nó không còn chạy nữa.'],
  yeu: [['`runs` is a list of `(time, exit code)` in any order, times as ISO text **with** a zone, perhaps with different zones. `now` is such a text, too. Runs later than `now` (a wrong clock) are ignored.', '`runs` là danh sách `(giờ, mã thoát)` theo thứ tự bất kỳ, giờ là chuỗi ISO **có** múi giờ, có thể khác múi giờ nhau. `now` cũng là chuỗi như vậy. Lượt chạy muộn hơn `now` (đồng hồ sai) thì bỏ qua.'], ['`health(runs, now, patience=26)` returns `(answer, number of runs after the last good one)`. Good means exit code 0.', '`health(runs, now, patience=26)` trả về `(câu trả lời, số lượt chạy sau lượt tốt gần nhất)`. Tốt nghĩa là mã thoát 0.'], ['`"ok"`: the last good run is at most `patience` hours old. Otherwise `"failing"` if there were runs after it, and `"silent"` if there were none.', '`"ok"`: lượt tốt gần nhất cách đây nhiều nhất `patience` giờ. Không thì `"failing"` nếu sau đó còn có lượt chạy, và `"silent"` nếu không có lượt nào.'], ['`"never"`: there was no good run at all; the number then counts all runs.', '`"never"`: chưa từng có lượt tốt; khi đó con số đếm mọi lượt.']],
  dau: `def health(runs, now, patience=26):
    if runs[-1][1] == 0:
        return "ok", 0
    return "failing", len(runs)
`,
  giai: G,
  ca: [
    ['health([("2026-12-22T06:30:00+07:00", 0), ("2026-12-23T06:30:00+07:00", 0)], "2026-12-23T09:00:00+07:00")', null, { mong: "('ok', 0)" }],
    ['health([("2026-12-20T06:30:00+07:00", 0)], "2026-12-23T09:00:00+07:00")', ['it stopped running', 'nó thôi không chạy nữa'], { mong: "('silent', 0)" }],
    ['health([("2026-12-21T06:30:00+07:00", 0), ("2026-12-22T06:30:00+07:00", 1), ("2026-12-23T06:30:00+07:00", 2)], "2026-12-23T09:00:00+07:00")', ['it runs, but not well', 'có chạy, nhưng không ổn'], { mong: "('failing', 2)" }],
    ['health([("2026-12-23T06:30:00+07:00", 0), ("2026-12-23T08:00:00+07:00", 1)], "2026-12-23T09:00:00+07:00")', ['one failure after a good run', 'một lượt hỏng sau lượt tốt'], { mong: "('ok', 1)" }],
    ['[health(r, "2026-12-23T09:00:00+07:00") for r in ([], [("2026-12-23T06:30:00+07:00", 3)])]', ['never a good run', 'chưa từng có lượt tốt'], { mong: "[('never', 0), ('never', 1)]" }],
    ['[health([("2026-12-22T07:00:00+07:00", 0)], n) for n in ("2026-12-23T02:00:00+00:00", "2026-12-23T02:00:01+00:00")]', ['exactly 26 hours, another zone', 'đúng 26 giờ, khác múi giờ'], { mong: "[('ok', 0), ('silent', 0)]" }],
    ['health([("2026-12-23T01:00:00+00:00", 1), ("2026-12-23T06:30:00+07:00", 0), ("2027-01-01T06:30:00+07:00", 0)], "2026-12-23T09:00:00+07:00")', ['another zone, a wrong clock', 'khác múi giờ, có đồng hồ sai'], { mong: "('ok', 1)" }],
    ['health([("2026-12-23T06:30:00+07:00", 0), ("2026-12-23T01:00:00+00:00", 0), ("2026-12-23T07:00:00+07:00", 1), ("2026-12-20T06:30:00+07:00", 0)], "2026-12-23T09:00:00+07:00")', ['a list in no order', 'danh sách lộn xộn'], { mong: "('ok', 0)" }],
  ],
  an: 4,
  goiY: [['Turn all texts into `datetime` first; with zones they compare correctly.', 'Đổi mọi chuỗi thành `datetime` trước; có múi giờ thì chúng so với nhau đúng.'], ['Find the last **good** run, not the last run.', 'Tìm lượt **tốt** gần nhất, không phải lượt gần nhất.'], ['`sum(condition for …)` counts.', '`sum(điều kiện for …)` là đếm.']],
  loi: [['Comparing the texts: `…T01:00:00+00:00` stands before `…T06:30:00+07:00` in the alphabet, but it is later.', 'So các chuỗi: `…T01:00:00+00:00` đứng trước `…T06:30:00+07:00` theo bảng chữ cái, nhưng lại muộn hơn.'], ['`runs[-1]` with an empty list: the watchman himself dies exactly when nothing has ever run.', '`runs[-1]` với danh sách rỗng: chính người canh lại chết đúng lúc chưa có gì từng chạy.']],
  gt: ['“Silent” and “failing” need different people: silent means the scheduler or the computer, failing means the program or its partners. A good alarm already says which.', '“silent” và “failing” cần những người khác nhau: im lặng là chuyện của trình đặt lịch hoặc cái máy, còn hỏng là chuyện của chương trình hoặc đối tác. Báo động tốt thì nói luôn là bên nào.'],
  kn: ['datetime', 'time zone', 'heartbeat'],
  sai: [['nhỏ hơn hẳn', G.replace('<= timedelta', '< timedelta')], ['không bỏ tương lai', G.replace(' if run[0] <= now', '')], ['không sắp', G.replace('done = sorted(run for run in done if run[0] <= now)', 'done = [run for run in done if run[0] <= now]')], ['so chuỗi', G.replace('done = [(datetime.fromisoformat(at), code) for at, code in runs]', 'done = [(datetime.fromisoformat(at), code) for at, code in sorted(runs)]').replace('sorted(run for run in done if run[0] <= now)', '[run for run in done if run[0] <= now]')], ['đếm lượt hỏng', G.replace('sum(at > good[-1] for at, _ in done)', 'sum(code != 0 for _, code in done)')], ['lẫn silent', G.replace('("failing" if since else "silent")', '"failing"')], ['bỏ múi giờ', G.replace('now = datetime.fromisoformat(now)', 'now = datetime.fromisoformat(now).replace(tzinfo=None)').replace('(datetime.fromisoformat(at), code)', '(datetime.fromisoformat(at).replace(tzinfo=None), code)')], ['never đếm 0', G.replace('"never", len(done)', '"never", 0')]],
  dung: [['vòng lặp', `from datetime import datetime\n\n\ndef health(runs, now, patience=26):\n    t = datetime.fromisoformat(now).timestamp()\n    ages = sorted(((t - datetime.fromisoformat(a).timestamp()) / 3600, c) for a, c in runs)\n    after = 0\n    for age, code in ages:\n        if age < 0:\n            continue\n        if code == 0:\n            if age <= patience:\n                return "ok", after\n            return ("failing", after) if after else ("silent", 0)\n        after += 1\n    return "never", after\n`]],
});
export default modun('py-12-5-van-hanh-ban-giao', '12.5 Alive, failing or silent', [D1]);
