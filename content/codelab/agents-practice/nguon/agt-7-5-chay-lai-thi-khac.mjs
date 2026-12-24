import { ham, modun } from './_agents.mjs';

export default modun('agt-7-5-chay-lai-thi-khac', '7.5 How much is enough?', [
  ham({
    ten: ['How many must get better?', 'Phải có bao nhiêu việc tốt lên?'], kho: 'MEDIUM', phut: 25, kn: ['math.comb', 'loop'],
    mo: ['With the new prompt two jobs have become worse. How many must have become better, so that you may no longer call it chance? Write `needed(worse)`: the smallest number of better jobs for which a fair coin splits at least as unevenly in **fewer than 5 of 100** cases.', 'Với lời dặn mới, có hai việc kém đi. Phải có bao nhiêu việc tốt lên thì mới thôi gọi đó là ngẫu nhiên? Viết `needed(worse)`: số việc tốt lên nhỏ nhất mà một đồng xu công bằng chia lệch ít nhất chừng đó trong **chưa tới 5 trên 100** trường hợp.'],
    yeu: [['The chance for `up` better and `worse` worse jobs, `n = up + worse`: twice the sum of `comb(n, i) / 2**n` for all `i` from the larger of the two up to `n`, at most 1.', 'Xác suất cho `up` việc tốt lên và `worse` việc kém đi, `n = up + worse`: hai lần tổng của `comb(n, i) / 2**n` với mọi `i` từ số lớn hơn trong hai số tới `n`, nhiều nhất là 1.'], ['Only numbers above `worse` are of interest: the new version is to be **better**.', 'Chỉ xét những số lớn hơn `worse`: bản mới phải **tốt hơn**.']],
    dau: `from math import comb


def needed(worse):
    pass
`,
    giai: `from math import comb


def chance(up, down):
    n = up + down
    tail = sum(comb(n, i) for i in range(max(up, down), n + 1))
    return min(1.0, 2 * tail / 2**n)


def needed(worse):
    up = worse + 1
    while chance(up, worse) >= 0.05:
        up += 1
    return up
`,
    ca: [
      ['needed(0)', ['none has become worse', 'không việc nào kém đi'], { mong: '6' }],
      ['needed(1)', ['one worse', 'một việc kém đi'], { mong: '8' }],
      ['needed(2)', ['two worse', 'hai việc kém đi'], { mong: '10' }],
      ['needed(5)', ['five worse', 'năm việc kém đi'], { mong: '15' }],
      ['needed(20)', ['with many the lead becomes smaller in proportion', 'nhiều việc thì khoảng cách nhỏ dần theo tỉ lệ'], { mong: '36' }],
      ['needed(60)', ['large numbers', 'số lớn'], { mong: '85' }],
    ], an: 2,
    goiY: [['Write the chance as a function of its own and test it first: 3 to 0 gives 0.25.', 'Viết phép tính xác suất thành một hàm riêng và thử trước: 3 và 0 cho ra 0,25.'], ['Then count upwards from `worse + 1`.', 'Rồi đếm lên từ `worse + 1`.']],
    loi: [['Forgetting the factor 2: you would also have been surprised if it had gone the other way.', 'Quên nhân 2: nếu lệch theo hướng ngược lại thì bạn cũng đã ngạc nhiên như vậy.'], ['Only taking the chance of exactly this split, not of all that are at least as uneven.', 'Chỉ lấy xác suất của đúng cách chia này, không lấy cả những cách chia lệch hơn.']],
    gt: ['Six to nothing is the least. Jobs that stay the same do not help here, so a set needs many more jobs than you believe (Lesson 7.5).', 'Sáu và không là mức ít nhất. Những việc không thay đổi thì không giúp gì, nên bộ việc cần nhiều hơn bạn tưởng (Bài 7.5).'],
    sai: [['quên nhân 2', `from math import comb

def needed(worse):
    up = worse + 1
    while sum(comb(up + worse, i) for i in range(up, up + worse + 1)) / 2 ** (up + worse) >= 0.05:
        up += 1
    return up
`], ['chỉ đúng cách chia này', `from math import comb

def needed(worse):
    up = worse + 1
    while 2 * comb(up + worse, up) / 2 ** (up + worse) >= 0.05:
        up += 1
    return up
`], ['một công thức nhớ mang máng', `def needed(worse):
    return worse + 6 if worse < 2 else round(worse * 1.5 + 7)
`]],
    dung: [['cộng đuôi nhỏ', `from math import comb

def needed(worse):
    for up in range(worse + 1, 10_000):
        n = up + worse
        small = sum(comb(n, i) for i in range(worse + 1))
        if 40 * small < 2 ** n:
            return up
`]],
  }),
]);
