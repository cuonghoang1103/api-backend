import { ham, modun } from './_agents.mjs';

export default modun('agt-11-1-luu-va-chay-tiep', '11.1 Starting again', [
  ham({
    ten: ['When may it start again?', 'Khi nào được bật lại?'], kho: 'MEDIUM', phut: 18, kn: ['exponential back-off'],
    mo: ['A program that dies is started again. But not at once, not forever: every start may ask the model anew. Write `next_start(crashes, base=60, most=5, longest=3600)`. `crashes` is the sorted list of the times (seconds) at which this run has crashed.', 'Chương trình chết thì được bật lại. Nhưng không bật ngay, cũng không bật mãi: lần bật nào cũng có thể hỏi lại mô hình. Viết `next_start(crashes, base=60, most=5, longest=3600)`. `crashes` là danh sách đã sắp xếp các thời điểm (giây) mà lượt chạy này đã sập.'],
    yeu: [['No crash yet: `0` (at once).', 'Chưa sập lần nào: trả `0` (bật ngay).'], ['After the first crash wait `base` seconds, then twice as long after each further one (60, 120, 240 …), but at most `longest`. Return the **time** of the next start, counted from the last crash.', 'Sau lần sập đầu thì đợi `base` giây, rồi mỗi lần sập tiếp theo đợi gấp đôi (60, 120, 240 …), nhiều nhất là `longest`. Trả **thời điểm** bật kế tiếp, tính từ lần sập cuối.'], ['After `most` crashes: `None`. Then a person has to look.', 'Sập đủ `most` lần: trả `None`. Khi đó phải có người xem.']],
    dau: `def next_start(crashes, base=60, most=5, longest=3600):
    pass
`,
    giai: `def next_start(crashes, base=60, most=5, longest=3600):
    if not crashes:
        return 0
    if len(crashes) >= most:
        return None
    return crashes[-1] + min(base * 2 ** (len(crashes) - 1), longest)
`,
    ca: [
      ['float(next_start([1000]))', ['after the first crash', 'sau lần sập đầu'], { mong: '1060.0' }],
      ['float(next_start([1000, 1100, 1300]))', ['after the third one: 240 seconds', 'sau lần thứ ba: 240 giây'], { mong: '1540.0' }],
      ['next_start([1, 2, 3, 4, 5])', ['the fifth crash: a person', 'lần sập thứ năm: giao cho người'], { mong: 'None' }],
      ['float(next_start([]))', ['never crashed', 'chưa sập lần nào'], { mong: '0.0' }],
      ['float(next_start(list(range(9)), most=20)), float(next_start([0] * 4, base=1))', ['not longer than an hour; another base', 'không quá một giờ; một mức gốc khác'], { mong: '(3608.0, 8.0)' }],
      ['next_start([7], most=1)', ['only one attempt allowed', 'chỉ cho một lần'], { mong: 'None' }],
    ], an: 3,
    goiY: [['Write a table: 1 crash 60, 2 crashes 120, 3 crashes 240. Which power of two is that?', 'Lập bảng: sập 1 lần 60, 2 lần 120, 3 lần 240. Đó là lũy thừa mấy của hai?'], ['`min(…, longest)` puts a lid on it.', '`min(…, longest)` đậy nắp cho nó.']],
    loi: [['`2 ** len(crashes)`: the first wait is already doubled.', '`2 ** len(crashes)`: lần đợi đầu đã bị nhân đôi.'], ['Keeping the number of crashes in a variable of the program that crashes. It begins at zero after each start; the list has to come from the diary.', 'Giữ số lần sập trong một biến của chính chương trình hay sập. Lần bật nào nó cũng bắt đầu từ không; danh sách này phải lấy từ nhật ký.']],
    gt: ['Growing pauses help against a provider that is overloaded: if all programs of the world came back after exactly one second, it would fall over again. (Real systems also add a little chance to the pause.)', 'Khoảng nghỉ dài dần giúp được khi nhà cung cấp quá tải: nếu mọi chương trình trên đời quay lại sau đúng một giây thì họ lại sập. (Hệ thống thật còn cộng thêm chút ngẫu nhiên vào khoảng nghỉ.)'],
    sai: [['lệch luỹ thừa', `def next_start(crashes, base=60, most=5, longest=3600):
    if not crashes:
        return 0
    return None if len(crashes) >= most else crashes[-1] + min(base * 2 ** len(crashes), longest)
`], ['tính từ lần sập đầu', `def next_start(crashes, base=60, most=5, longest=3600):
    if not crashes:
        return 0
    return None if len(crashes) >= most else crashes[0] + min(base * 2 ** (len(crashes) - 1), longest)
`], ['cho thêm một lần', `def next_start(crashes, base=60, most=5, longest=3600):
    if not crashes:
        return 0
    return None if len(crashes) > most else crashes[-1] + min(base * 2 ** (len(crashes) - 1), longest)
`]],
    dung: [['số thực', `import math


def next_start(crashes, base=60, most=5, longest=3600):
    n = len(crashes)
    if n == 0:
        return 0.0
    if n >= most:
        return None
    return crashes[-1] + min(base * math.pow(2, n - 1), longest)
`], ['nhân dần', `def next_start(crashes, base=60, most=5, longest=3600):
    if crashes and len(crashes) >= most:
        return None
    pause, last = 0, 0
    for last in crashes:
        pause = min(pause * 2 or base, longest)
    return last + pause
`]],
  }),
]);
