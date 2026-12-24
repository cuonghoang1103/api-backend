import { ham, modun } from './_agents.mjs';

export default modun('agt-9-2-giam-chi-phi', '9.2 Does the cache pay?', [
  ham({
    ten: ['From which round on does it pay?', 'Từ lượt nào thì có lời?'], kho: 'MEDIUM', phut: 22, kn: ['simulation', 'loop'],
    mo: ['Writing into the prompt cache costs more than normal input, reading much less. For a run of one round it is a loss. Write `pays_from(first, added, prices)`: the smallest number of rounds with which the run with a cache costs **less** than without one.', 'Ghi vào bộ đệm lời hỏi đắt hơn đầu vào thường, đọc thì rẻ hơn nhiều. Lượt chạy chỉ có một vòng thì lỗ. Viết `pays_from(first, added, prices)`: số vòng nhỏ nhất mà lượt chạy có bộ đệm tốn **ít hơn** không có.'],
    yeu: [['Round 1 sends `first` tokens, each further round everything from before plus `added` new ones.', 'Vòng 1 gửi `first` token, mỗi vòng sau gửi lại mọi thứ trước đó cộng thêm `added` token mới.'], ['`prices` is `(new, write, read)` per token. Without a cache everything costs `new`. With a cache what the round before had already sent costs `read`, the rest `write`.', '`prices` là `(new, write, read)` cho mỗi token. Không có bộ đệm thì mọi thứ tính giá `new`. Có bộ đệm thì phần mà vòng trước đã gửi tính giá `read`, phần còn lại tính giá `write`.'], ['If it does not pay within 1,000 rounds, return `None`. All numbers are whole.', 'Nếu trong 1.000 vòng vẫn chưa có lời thì trả về `None`. Mọi con số đều là số nguyên.']],
    dau: `def pays_from(first, added, prices):
    pass
`,
    giai: `def pays_from(first, added, prices):
    new, write, read = prices
    plain = cached = before = 0
    size = first
    for number in range(1, 1001):
        plain += size * new
        cached += before * read + (size - before) * write
        if cached < plain:
            return number
        before, size = size, size + added
    return None
`,
    ca: [
      ['pays_from(2000, 500, (200, 250, 10))', ['with the prices of Lesson 9.1 the second round is enough', 'với giá ở Bài 9.1, tới vòng thứ hai là đủ'], { mong: '2' }],
      ['pays_from(1000, 0, (100, 200, 10))', ['the dearer cache for one hour', 'loại bộ đệm một giờ, ghi đắt hơn'], { mong: '3' }],
      ['pays_from(100, 1000, (100, 200, 10))', ['a small beginning and much that is new', 'mở đầu nhỏ mà phần mới nhiều'], { mong: '5' }],
      ['pays_from(1000, 0, (100, 100, 100))', ['the same price everywhere: never less', 'giá nào cũng như nhau: không bao giờ rẻ hơn'], { mong: 'None' }],
      ['pays_from(1000, 100, (100, 90, 10))', ['writing cheaper than new input: at once', 'ghi còn rẻ hơn đầu vào thường: lời ngay'], { mong: '1' }],
      ['pays_from(1000, 0, (100, 30000, 0))', ['it takes three hundred rounds', 'phải tới ba trăm vòng'], { mong: '301' }],
      ['pays_from(1000, 0, (100, 1000, 0))', ['exactly equal is not less', 'bằng đúng thì chưa phải là ít hơn'], { mong: '11' }],
    ], an: 2,
    goiY: [['Keep two sums and go through the rounds one by one.', 'Giữ hai tổng và đi qua từng vòng một.'], ['Remember how large the request of the round before was: that much can be read.', 'Nhớ yêu cầu của vòng trước to bằng nào: chừng đó là phần đọc được.']],
    loi: [['Counting only `first` as read: what the earlier rounds have added lies in the cache as well.', 'Chỉ tính `first` là phần đọc được: những gì các vòng trước thêm vào cũng nằm trong bộ đệm.'], ['Comparing a single round instead of the sums: round 2 is cheaper, but it still has to pay back round 1.', 'So từng vòng thay vì so tổng: vòng 2 rẻ hơn thật, nhưng còn phải bù phần lỗ của vòng 1.']],
    gt: ['Thinking tokens are not in this calculation. They are output, and the cache does not make output cheaper (Lesson 9.2).', 'Phép tính này chưa có token suy nghĩ. Chúng là đầu ra, mà bộ đệm không làm đầu ra rẻ đi (Bài 9.2).'],
    sai: [['chỉ đọc được phần đầu', `def pays_from(first, added, prices):
    new, write, read = prices
    plain = cached = 0
    size = first
    for n in range(1, 1001):
        plain += size * new
        cached += first * write if n == 1 else first * read + (size - first) * write
        if cached < plain:
            return n
        size += added
    return None
`], ['so từng vòng', `def pays_from(first, added, prices):
    new, write, read = prices
    before, size = 0, first
    for n in range(1, 1001):
        if before * read + (size - before) * write < size * new:
            return n
        before, size = size, size + added
    return None
`], ['bằng nhau cũng tính là lời', `def pays_from(first, added, prices):
    new, write, read = prices
    plain = cached = before = 0
    size = first
    for n in range(1, 1001):
        plain += size * new
        cached += before * read + (size - before) * write
        if cached <= plain:
            return n
        before, size = size, size + added
    return None
`]],
    dung: [['công thức tổng', `def pays_from(first, added, prices):
    new, write, read = prices
    for n in range(1, 1001):
        sent = n * first + added * n * (n - 1) // 2
        last = first + added * (n - 1)
        if last * write + (sent - last) * read < sent * new:
            return n
`]],
  }),
]);
