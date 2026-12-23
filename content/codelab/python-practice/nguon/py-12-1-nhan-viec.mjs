/** 12.1 — cộng dồn chênh lệch nhỏ qua cả tháng. */
import { ham, modun } from './_py.mjs';

const G = `def suspicious(days, limit):
    missing, streak, longest = {}, {}, {}
    for lines in days:
        for driver, expected, paid in lines:
            short = expected - paid
            missing[driver] = missing.get(driver, 0) + short
            streak[driver] = streak.get(driver, 0) + 1 if short > 0 else 0
            longest[driver] = max(longest.get(driver, 0), streak[driver])
    found = [
        (driver, total, longest[driver])
        for driver, total in missing.items()
        if total >= limit or longest[driver] >= 5
    ]
    return sorted(found, key=lambda x: (-x[1], x[0]))
`;
const D1 = ham({
  ten: ['Nine thousand every evening', 'Tối nào cũng thiếu chín nghìn'], kho: 'MEDIUM', phut: 25,
  mo: ['Differences below 10,000 dong are often ignored. Somebody has noticed this. Look at the whole month instead of the single day.', 'Chênh dưới 10.000 đồng thường được bỏ qua. Có người đã nhận ra điều đó. Hãy nhìn cả tháng thay vì từng ngày.'],
  yeu: [['`days` is a list of days in order; each day is a list of `(driver, expected, paid)` in whole dong. A driver stands at most once per day; on some days he does not work.', '`days` là danh sách các ngày theo thứ tự; mỗi ngày là danh sách `(tài xế, phải thu, đã nộp)` tính bằng đồng. Mỗi tài xế có nhiều nhất một dòng mỗi ngày; có ngày không đi làm.'], ['For each driver add up `expected - paid` over all days (too much on one day makes up for too little on another), and find the longest run of **his working days** on which something was missing. A day off neither continues nor breaks the run.', 'Với từng tài xế, cộng `expected - paid` qua mọi ngày (hôm nộp dư bù cho hôm nộp thiếu), và tìm chuỗi dài nhất các **ngày đi làm của người đó** mà ngày nào cũng thiếu. Ngày nghỉ không kéo dài cũng không cắt đứt chuỗi.'], ['`suspicious(days, limit)` returns `(driver, total missing, longest run)` for everybody whose total is at least `limit` **or** whose run is at least 5 days: largest total first, equal totals by name.', '`suspicious(days, limit)` trả về `(tài xế, tổng thiếu, chuỗi dài nhất)` của những ai có tổng thiếu từ `limit` trở lên **hoặc** chuỗi từ 5 ngày trở lên: tổng lớn trước, bằng nhau thì theo tên.']],
  dau: `def suspicious(days, limit):
    found = []
    for lines in days:
        for driver, expected, paid in lines:
            if expected - paid >= limit:
                found.append((driver, expected - paid, 1))
    return found
`,
  giai: G,
  ca: [
    ['suspicious([[("An", 100, 91), ("Binh", 100, 100)]] * 5, 1000)', ['nine every evening', 'tối nào cũng thiếu chín'], { mong: "[('An', 45, 5)]" }],
    ['suspicious([[("An", 100, 50)], [("An", 100, 100)], [("An", 100, 40)]], 100)', ['the total reaches the limit', 'tổng chạm ngưỡng'], { mong: "[('An', 110, 1)]" }],
    ['suspicious([[("An", 100, 0)], [("An", 100, 150)]], 60)', ['paid back later', 'hôm sau nộp bù'], { mong: '[]' }],
    ['suspicious([[("An", 9, 8)], [], [("Binh", 9, 9)], [("An", 9, 8)], [("An", 9, 8)], [("An", 9, 8)], [("An", 9, 8)]], 100)', ['days off do not count', 'ngày nghỉ không tính'], { mong: "[('An', 5, 5)]" }],
    ['suspicious([[("An", 9, 8)]] * 4 + [[("An", 9, 9)]] + [[("An", 9, 8)]] * 4, 100)', ['an honest day breaks the run', 'một ngày đủ là đứt chuỗi'], { mong: '[]' }],
    ['suspicious([[("C", 50, 0), ("B", 50, 0), ("D", 70, 0), ("A", 49, 0)]], 50)', ['order of the list', 'thứ tự danh sách'], { mong: "[('D', 70, 1), ('B', 50, 1), ('C', 50, 1)]" }],
    ['suspicious([[("An", 9, 8)]] * 6 + [[("An", 9, 99)]], 100)', ['the run was earlier in the month', 'chuỗi nằm ở đầu tháng'], { mong: "[('An', -84, 6)]" }],
  ],
  an: 4,
  goiY: [['Three dicts: total, current run, longest run.', 'Ba dict: tổng, chuỗi đang chạy, chuỗi dài nhất.'], ['The current run becomes 0 when a working day is complete.', 'Chuỗi đang chạy về 0 khi có một ngày đi làm nộp đủ.'], ['`key=lambda x: (-x[1], x[0])` sorts large totals first and equal ones by name.', '`key=lambda x: (-x[1], x[0])` xếp tổng lớn trước, bằng nhau thì theo tên.']],
  loi: [['Looking only at the current run at the end: a run at the beginning of the month is forgotten.', 'Cuối cùng chỉ nhìn chuỗi đang chạy: chuỗi hồi đầu tháng bị quên.'], ['Filtering single days by the limit first: exactly the small amounts disappear that you are looking for.', 'Lọc từng ngày theo ngưỡng trước: đúng những khoản nhỏ cần tìm lại biến mất.']],
  gt: ['The rule “ignore below 10,000” and the check “sum over the month” belong together. The result is a reason to ask, not a proof: perhaps the machine at the bank takes no coins.', 'Luật “bỏ qua dưới 10.000” phải đi cùng phép kiểm “cộng cả tháng”. Kết quả là lý do để hỏi, không phải bằng chứng: có khi máy ở ngân hàng không nhận tiền xu.'],
  kn: ['dict.get', 'running total', 'sorted key'],
  sai: [['chuỗi cuối', G.replace('longest[driver] = max(longest.get(driver, 0), streak[driver])', 'longest[driver] = streak[driver]')], ['không đứt chuỗi', G.replace(' if short > 0 else 0', ' if short > 0 else streak.get(driver, 0)')], ['chỉ cộng thiếu', G.replace('missing.get(driver, 0) + short', 'missing.get(driver, 0) + max(short, 0)')], ['lớn hơn hẳn ngưỡng', G.replace('total >= limit', 'total > limit')], ['sáu ngày', G.replace('>= 5', '>= 6')], ['quên chuỗi', G.replace(' or longest[driver] >= 5', '')], ['thứ tự tên', G.replace('sorted(found, key=lambda x: (-x[1], x[0]))', 'sorted(found, key=lambda x: -x[1])')], ['ngày nghỉ đứt chuỗi', G.replace('    for lines in days:\n', '    for lines in days:\n        for name in streak:\n            if name not in [x[0] for x in lines]:\n                streak[name] = 0\n')]],
  dung: [['theo từng tài xế', `from collections import defaultdict\nfrom itertools import groupby\n\n\ndef suspicious(days, limit):\n    history = defaultdict(list)\n    for lines in days:\n        for d, e, p in lines:\n            history[d].append(e - p)\n    out = []\n    for d, xs in history.items():\n        run = max((len(list(g)) for bad, g in groupby(xs, key=lambda x: x > 0) if bad), default=0)\n        if sum(xs) >= limit or run >= 5:\n            out.append((d, sum(xs), run))\n    out.sort()\n    out.sort(key=lambda x: x[1], reverse=True)\n    return out\n`]],
});
export default modun('py-12-1-nhan-viec', '12.1 Small amounts, whole month', [D1]);
