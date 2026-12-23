import { ham, modun } from './_rag.mjs';

export default modun('rag-8-3-llm-as-judge', '8.3 May this referee mark?', [
  ham({
    ten: ['Agreement, minus luck', 'Mức khớp, trừ phần may rủi'], kho: 'MEDIUM', phut: 18, kn: ['kappa', 'base rate'],
    mo: ['Two markers write “yes” or “no” under the same answers. If 95 of 100 answers are good, two people who always write “yes” agree in most cases without reading anything. Write `kappa(a, b)`: `(observed - by chance) / (1 - by chance)`, rounded to 2 places.', 'Hai người chấm ghi “yes” hoặc “no” dưới cùng những câu trả lời. Nếu 95 trên 100 câu là tốt thì hai người lúc nào cũng ghi “yes” sẽ khớp nhau gần hết mà chẳng cần đọc. Viết `kappa(a, b)`: `(khớp thật - khớp do may) / (1 - khớp do may)`, làm tròn 2 chữ số.'],
    yeu: [['`observed`: share of equal marks. `by chance`: for each mark, its share with `a` times its share with `b`, added up over all marks that occur.', 'Khớp thật: tỉ lệ chấm giống nhau. Khớp do may: với mỗi loại điểm, tỉ lệ của nó ở `a` nhân tỉ lệ của nó ở `b`, cộng qua mọi loại xuất hiện.'], ['Both have written the same single mark everywhere: `None`, because then nothing can be said.', 'Cả hai ghi đúng một loại điểm giống nhau ở mọi câu: `None`, vì khi đó không nói được gì.'], ['Lists of different length, or empty ones: `ValueError`.', 'Hai danh sách dài khác nhau, hoặc rỗng: `ValueError`.']],
    dau: `def kappa(a, b):
    pass
`,
    giai: `def kappa(a, b):
    n = len(a)
    if n == 0 or n != len(b):
        raise ValueError("two lists of the same length, please")
    same = sum(x == y for x, y in zip(a, b)) / n
    luck = sum(a.count(mark) * b.count(mark) for mark in {*a, *b}) / n**2
    if luck == 1:
        return None
    return round((same - luck) / (1 - luck), 2)
`,
    ca: [
      ['kappa(["y", "y", "n", "n"], ["y", "y", "n", "n"])', ['always equal', 'lúc nào cũng khớp'], { mong: '1.0' }],
      ['kappa(["y", "n", "y", "n"], ["y", "y", "n", "n"])', ['half equal: that is luck', 'khớp một nửa: đó là may rủi'], { mong: '0.0' }],
      ['kappa(["y"] * 19 + ["n"], ["y"] * 20)', ['95% equal and yet worth nothing', 'khớp 95% mà chẳng đáng gì'], { mong: '0.0' }],
      ['kappa(["y", "y"], ["y", "y"])', ['only one kind of mark', 'chỉ có một loại điểm'], { mong: 'None' }],
      ['kappa(["y"], [])', ['different length', 'dài khác nhau'], { nem: 'ValueError' }],
      ['kappa(["right", "partly", "wrong", "right"], ["right", "wrong", "wrong", "right"])', ['three marks', 'ba loại điểm'], { mong: '0.6' }],
      ['kappa(["y", "n"], ["n", "y"])', ['always different', 'lúc nào cũng khác'], { mong: '-1.0' }],
    ], an: 3,
    goiY: [['The set of all marks is `{*a, *b}`; there may be more than two.', 'Tập mọi loại điểm là `{*a, *b}`; có thể nhiều hơn hai.'], ['Work with counts and divide by `n**2` at the end; then `luck == 1` can be compared exactly.', 'Tính bằng số đếm rồi mới chia cho `n**2`; khi đó so `luck == 1` được chính xác.']],
    loi: [['Reporting only “95% agreement”: with 95% good answers this is no achievement.', 'Chỉ báo “khớp 95%”: khi 95% câu trả lời là tốt thì đó chẳng phải thành tích.'], ['Taking a high kappa as proof that the marks are right. It says that two agree; both can have the same blind spot.', 'Coi kappa cao là bằng chứng chấm đúng. Nó chỉ nói hai bên đồng ý; cả hai có thể mù cùng một chỗ.']],
    gt: ['0 is luck, 1 is complete agreement. The third check is the one to remember: a marker who has fallen asleep on “yes” gets 95% and kappa 0.', '0 là may rủi, 1 là khớp hoàn toàn. Phép kiểm thứ ba là cái đáng nhớ: người chấm ngủ gật trên chữ “yes” được 95% mà kappa bằng 0.'],
    sai: [['chỉ tính tỉ lệ khớp', `def kappa(a, b):
    if not a or len(a) != len(b):
        raise ValueError
    return round(sum(x == y for x, y in zip(a, b)) / len(a), 2)
`], ['may rủi luôn 0,5', `def kappa(a, b):
    if not a or len(a) != len(b):
        raise ValueError
    if len({*a, *b}) == 1:
        return None
    s = sum(x == y for x, y in zip(a, b)) / len(a)
    return round((s - 0.5) / 0.5, 2)
`]],
    dung: [['Counter, phân số', `from collections import Counter
from fractions import Fraction


def kappa(a, b):
    if not a or len(a) != len(b):
        raise ValueError("length")
    n, ca, cb = len(a), Counter(a), Counter(b)
    same = Fraction(sum(x == y for x, y in zip(a, b)), n)
    luck = sum(Fraction(ca[m] * cb[m], n * n) for m in ca)
    return None if luck == 1 else round(float((same - luck) / (1 - luck)), 2)
`]],
  }),
]);
