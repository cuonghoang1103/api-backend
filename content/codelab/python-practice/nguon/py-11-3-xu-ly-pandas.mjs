/** 11.3 — phép thử hoán vị đếm hết mọi cách chia. */
import { ham, modun } from './_py.mjs';

const G = `from itertools import combinations


def gap(rainy, dry):
    return sum(rainy) / len(rainy) - sum(dry) / len(dry)


def chance(rainy, dry):
    days, seen = [*rainy, *dry], abs(gap(rainy, dry))
    hits = ways = 0
    for chosen in combinations(range(len(days)), len(rainy)):
        one = [days[i] for i in chosen]
        rest = [days[i] for i in range(len(days)) if i not in chosen]
        ways += 1
        hits += abs(gap(one, rest)) >= seen - 1e-9
    return hits / ways


def sentence(rainy, dry):
    if chance(rainy, dry) >= 0.05:
        return "not enough data to say"
    return "later" if gap(rainy, dry) > 0 else "earlier"
`;
const D1 = ham({
  ten: ['Is it more than chance?', 'Có hơn mức tình cờ không?'], kho: 'HARD', phut: 30,
  mo: ['On rainy days more orders were late. Or is it chance? In the lesson you shuffled a thousand times. With few days you can do better: try **every** way of choosing the rainy days, and count.', 'Ngày mưa thì nhiều đơn trễ hơn. Hay chỉ là tình cờ? Trong bài bạn đã xáo một nghìn lần. Khi ít ngày thì làm được tốt hơn: thử **mọi** cách chọn ngày mưa, rồi đếm.'],
  yeu: [['`rainy` and `dry` are lists with the late share of each day in percent, both not empty. All days weigh the same.', '`rainy` và `dry` là danh sách tỉ lệ trễ của từng ngày, tính bằng phần trăm, cả hai không rỗng. Mọi ngày nặng như nhau.'], ['`gap(rainy, dry)`: average of the rainy days minus average of the dry days.', '`gap(rainy, dry)`: trung bình ngày mưa trừ trung bình ngày khô.'], ['`chance(rainy, dry)`: of all ways to call `len(rainy)` of the days “rainy”, the share (0 to 1) whose gap is at least as large as the real one, up **or** down. The real way counts, too.', '`chance(rainy, dry)`: trong mọi cách gọi `len(rainy)` ngày là “mưa”, tỉ lệ (0 tới 1) các cách có mức chênh ít nhất bằng mức chênh thật, lên **hoặc** xuống. Cách chia thật cũng được tính.'], ['`sentence(rainy, dry)`: `"later"` or `"earlier"` if the chance is below 0.05, otherwise `"not enough data to say"`.', '`sentence(rainy, dry)`: `"later"` hoặc `"earlier"` nếu tình cờ dưới 0,05, còn lại `"not enough data to say"`.']],
  dau: `def gap(rainy, dry):
    return sum(rainy) / len(rainy) - sum(dry) / len(dry)


def chance(rainy, dry):
    return 0


def sentence(rainy, dry):
    if abs(gap(rainy, dry)) < 2:
        return "not enough data to say"
    return "later" if gap(rainy, dry) > 0 else "earlier"
`,
  giai: G,
  ca: [
    ['(gap([20, 22], [8, 10, 9]), chance([20, 22], [8, 10, 9]))', null, { mong: '(12.0, 0.1)' }],
    ['(chance([20, 21, 22], [5, 6, 7]), sentence([20, 21, 22], [5, 6, 7]))', ['three and three days: never enough', 'ba ngày với ba ngày: không bao giờ đủ'], { mong: "(0.1, 'not enough data to say')" }],
    ['(sentence([20, 21, 22, 23], [5, 6, 7, 8]), sentence([5, 6, 7, 8], [20, 21, 22, 23]))', ['four and four, clearly apart', 'bốn với bốn, tách hẳn nhau'], { mong: "('later', 'earlier')" }],
    ['(chance([10, 10], [10, 10]), sentence([10, 10], [10, 10]))', ['all days equal', 'mọi ngày như nhau'], { mong: "(1.0, 'not enough data to say')" }],
    ['(round(chance([9, 14, 12], [8, 11, 7, 10, 9]), 4), sentence([9, 14, 12], [8, 11, 7, 10, 9]))', ['a gap that chance can do', 'mức chênh mà tình cờ làm được'], {}],
    ['round(chance([11.8, 6.4, 10.8], [8.5, 6.3, 15.0, 5.5]), 4)', ['equal gaps with rounding errors', 'mức chênh bằng nhau nhưng lệch ở số lẻ cuối'], { mong: '0.8' }],
    ['round(chance([8, 8, 8], [6, 5, 8, 5]), 4)', ['days with the same share', 'các ngày có cùng tỉ lệ'], { mong: '0.1429' }],
  ],
  an: 3,
  goiY: [['`itertools.combinations(range(n), k)` gives every choice of `k` places out of `n`.', '`itertools.combinations(range(n), k)` cho mọi cách chọn `k` chỗ trong `n` chỗ.'], ['Choose **places**, not values: two days may have the same share.', 'Hãy chọn **vị trí**, không chọn giá trị: hai ngày có thể có cùng tỉ lệ.'], ['Compare with a little patience for floats: `>= seen - 1e-9`.', 'So sánh có nới cho số thực: `>= seen - 1e-9`.']],
  loi: [['Only counting gaps upwards: “at least as unusual” has two directions.', 'Chỉ đếm chênh lên: “ít nhất cũng lạ như vậy” có hai chiều.'], ['`>` instead of `>=`: the real way is not counted, and with three days each the result is 0% instead of 10%.', '`>` thay vì `>=`: cách chia thật không được đếm, và ba ngày mỗi bên thì ra 0% thay vì 10%.']],
  gt: ['Six days can be split into three and three in 20 ways. Two of them are as extreme as a perfect separation, so the chance can never fall below 10%. The number of days decides what your data are able to say at all.', 'Sáu ngày chia thành ba và ba có 20 cách. Hai cách trong đó cũng lệch hẳn như khi tách hoàn toàn, nên con số tình cờ không bao giờ xuống dưới 10%. Số ngày quyết định dữ liệu của bạn nói được tới đâu.'],
  kn: ['permutation test', 'combinations', 'chance'],
  sai: [['một chiều', G.replace('abs(gap(one, rest))', 'gap(one, rest)')], ['lớn hơn hẳn', G.replace('>= seen - 1e-9', '> seen + 1e-9')], ['không nới số thực', G.replace(' - 1e-9', '')], ['chọn theo giá trị', G.replace('for i in range(len(days)) if i not in chosen]', 'for i in range(len(days)) if days[i] not in one] or [0]')], ['không trừ cách thật', G.replace('return hits / ways', 'return (hits - 1) / ways')], ['ngưỡng 10%', G.replace('>= 0.05', '> 0.1')], ['luôn later', G.replace('"later" if gap(rainy, dry) > 0 else "earlier"', '"later"')]],
  dung: [['dùng tổng', `from itertools import combinations\nfrom math import comb, isclose\n\n\ndef gap(rainy, dry):\n    return sum(rainy) / len(rainy) - sum(dry) / len(dry)\n\n\ndef chance(rainy, dry):\n    days = list(rainy) + list(dry)\n    k, n, total = len(rainy), len(days), sum(days)\n    real = abs(gap(rainy, dry))\n    count = 0\n    for picked in combinations(days, k):\n        s = sum(picked)\n        g = abs(s / k - (total - s) / (n - k))\n        if g > real or isclose(g, real, abs_tol=1e-9):\n            count += 1\n    return count / comb(n, k)\n\n\ndef sentence(rainy, dry):\n    if chance(rainy, dry) < 0.05:\n        return "earlier" if gap(rainy, dry) < 0 else "later"\n    return "not enough data to say"\n`]],
});
export default modun('py-11-3-xu-ly-pandas', '11.3 More than chance?', [D1]);
