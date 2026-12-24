import { ham, modun } from './_agents.mjs';

export default modun('agt-11-4-lab', '11.4 Has the test hit the gap?', [
  ham({
    ten: ['A green test that saw nothing', 'Phép thử xanh mà chẳng thấy gì'], kho: 'EASY', phut: 15, kn: ['probability', 'coverage'],
    mo: ['A program runs through `lines` lines, and the dangerous gap is only `gap` lines wide. A test cuts the power `cuts` times at a random line. Write `missed(gap, lines, cuts)` and `cuts_needed(gap, lines, sure)`.', 'Một chương trình chạy qua `lines` dòng, và khe nguy hiểm chỉ rộng `gap` dòng. Phép thử rút điện `cuts` lần ở dòng ngẫu nhiên. Viết `missed(gap, lines, cuts)` và `cuts_needed(gap, lines, sure)`.'],
    yeu: [['`missed`: the probability that **no** cut hits the gap, `(1 - gap / lines) ** cuts`, rounded to 4 digits.', '`missed`: xác suất **không** lần cắt nào trúng khe, `(1 - gap / lines) ** cuts`, làm tròn 4 chữ số.'], ['`cuts_needed`: the smallest number of cuts with which the gap is hit with at least the probability `sure` (0 < `sure` < 1). `gap` is at least 1.', '`cuts_needed`: số lần cắt nhỏ nhất để xác suất trúng khe đạt ít nhất `sure` (0 < `sure` < 1). `gap` ít nhất là 1.']],
    dau: `def missed(gap, lines, cuts):
    pass


def cuts_needed(gap, lines, sure):
    pass
`,
    giai: `def missed(gap, lines, cuts):
    return round((1 - gap / lines) ** cuts, 4)


def cuts_needed(gap, lines, sure):
    cuts, not_hit = 0, 1.0
    while 1 - not_hit < sure:
        cuts += 1
        not_hit *= 1 - gap / lines
    return cuts
`,
    ca: [
      ['missed(3, 1500, 200)', ['our lab: 3 of 1500 lines, 200 cuts', 'lab của ta: 3 trên 1500 dòng, 200 lần cắt'], { mong: '0.6701' }],
      ['missed(3, 40, 200)', ['all cuts in the small file', 'mọi lần cắt đều trong tệp nhỏ'], { mong: '0.0' }],
      ['cuts_needed(1, 2, 0.9)', ['half of the lines, 90 percent sure', 'nửa số dòng, chắc 90 phần trăm'], { mong: '4' }],
      ['cuts_needed(3, 1500, 0.95)', ['to be 95 percent sure in the lab', 'để chắc 95 phần trăm trong lab'], { mong: '1497' }],
      ['cuts_needed(5, 5, 0.99), float(missed(5, 5, 1)), float(missed(1, 10, 0))', ['the gap is everywhere; no cuts', 'khe ở khắp nơi; không cắt lần nào'], { mong: '(1, 0.0, 1.0)' }],
    ], an: 2,
    goiY: [['The probability to hit at least once is 1 minus the probability to miss every time.', 'Xác suất trúng ít nhất một lần bằng 1 trừ xác suất lần nào cũng trượt.'], ['A loop that adds one cut after the other is fast enough and easier than a logarithm.', 'Một vòng lặp thêm từng lần cắt là đủ nhanh và dễ hơn dùng logarit.']],
    loi: [['`cuts * gap / lines` as the chance to hit: with many cuts this becomes larger than 1.', 'Lấy `cuts * gap / lines` làm cơ hội trúng: cắt nhiều lần thì con số vượt quá 1.'], ['Rounding inside the loop, or using the rounded `missed`: near the border the result is wrong by some cuts.', 'Làm tròn bên trong vòng lặp, hoặc dùng `missed` đã làm tròn: gần ranh giới kết quả lệch vài lần cắt.']],
    gt: ['200 random cuts miss a gap of three lines in two of three attempts. So do not roll dice: go through the lines one after the other and cut each of them once, as in Lesson 11.2.', '200 lần cắt ngẫu nhiên bỏ lỡ khe ba dòng tới hai trong ba lượt thử. Vậy đừng gieo xúc xắc: hãy đi lần lượt từng dòng và cắt mỗi dòng một lần, như ở Bài 11.2.'],
    sai: [['nhân thẳng', `def missed(gap, lines, cuts):
    return round(max(0.0, 1 - cuts * gap / lines), 4)


def cuts_needed(gap, lines, sure):
    n = 0
    while n * gap / lines < sure:
        n += 1
    return n
`], ['thừa một lần cắt', `def missed(gap, lines, cuts):
    return round((1 - gap / lines) ** cuts, 4)


def cuts_needed(gap, lines, sure):
    n = 0
    while 1 - (1 - gap / lines) ** n < sure:
        n += 1
    return n + 1
`], ['nhầm trúng với trượt', `def missed(gap, lines, cuts):
    return round((1 - gap / lines) ** cuts, 4)


def cuts_needed(gap, lines, sure):
    n = 0
    while (1 - gap / lines) ** n > sure:
        n += 1
    return n
`]],
    dung: [['logarit', `from math import ceil, log


def missed(gap, lines, cuts):
    left = 1
    for _ in range(cuts):
        left -= left * gap / lines
    return round(left, 4)


def cuts_needed(gap, lines, sure):
    if gap == lines:
        return 1
    return ceil(log(1 - sure) / log(1 - gap / lines))
`]],
  }),
]);
