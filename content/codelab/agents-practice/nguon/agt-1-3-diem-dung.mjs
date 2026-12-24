import { ham, modun } from './_agents.mjs';

export default modun('agt-1-3-diem-dung', '1.3 Brakes', [
  ham({
    ten: ['A price that nobody knows', 'Cái giá không ai biết'], kho: 'EASY', phut: 12, kn: ['exceptions', 'dict'],
    mo: ['The money brake adds up what each turn has cost. Write `dollars(turns, model, prices)`. `turns` is a list of `(tokens_in, tokens_out)`, `prices` maps a model to `(price_in, price_out)` in dollars for **one million** tokens.', 'Phanh tiền cộng dồn chi phí từng lượt. Viết `dollars(turns, model, prices)`. `turns` là danh sách `(tokens_in, tokens_out)`, `prices` nối tên mô hình với `(price_in, price_out)` tính bằng đô la cho **một triệu** token.'],
    yeu: [['Return the sum in dollars, rounded to 6 digits.', 'Trả tổng tiền bằng đô la, làm tròn 6 chữ số.'], ['If the model is not in the list, raise `ValueError` with the text `no price for x: the money brake would be off`. Also if there are no turns yet.', 'Mô hình không có trong bảng thì ném `ValueError` với chữ `no price for x: the money brake would be off`. Kể cả khi chưa có lượt nào.']],
    dau: `def dollars(turns, model, prices):
    pass
`,
    giai: `def dollars(turns, model, prices):
    if model not in prices:
        raise ValueError(f"no price for {model}: the money brake would be off")
    price_in, price_out = prices[model]
    total = sum(i * price_in + o * price_out for i, o in turns)
    return round(total / 1_000_000, 6)
`,
    ca: [
      ['dollars([(4000, 100), (6000, 200)], "small", {"small": (1, 5)})', ['two turns', 'hai lượt'], { mong: '0.0115' }],
      ['dollars([(4000, 100)], "new", {"small": (1, 5)})', ['an unknown model', 'mô hình lạ'], { nem: 'ValueError', chua: 'no price for new: the money brake would be off' }],
      ['dollars([], "new", {"small": (1, 5)})', ['unknown, and nothing asked yet: say it before the first call', 'mô hình lạ, chưa hỏi gì: phải nói trước lời gọi đầu'], { nem: 'ValueError', chua: 'no price for new' }],
      ['float(dollars([], "small", {"small": (1, 5)}))', ['nothing asked', 'chưa hỏi gì'], { mong: '0.0' }],
      ['float(dollars([(1_000_000, 1_000_000)], "free", {"free": (0, 0)}))', ['a model that costs nothing has a price, too', 'mô hình miễn phí thì vẫn là có giá'], { mong: '0.0' }],
      ['dollars([(1_000_000, 0)], "odd", {"odd": (0.12345678, 5)})', ['rounded to 6 digits', 'làm tròn 6 chữ số'], { mong: '0.123457' }],
    ], an: 2,
    goiY: [['Ask first whether the model is in the list, then calculate.', 'Hỏi mô hình có trong bảng không trước, rồi mới tính.'], ['Multiply everything first and divide by one million at the end.', 'Nhân hết trước, cuối cùng mới chia cho một triệu.']],
    loi: [['`prices.get(model, (0, 0))`: a new model costs nothing according to your program, and the brake never pulls.', '`prices.get(model, (0, 0))`: theo chương trình của bạn thì mô hình mới không tốn gì, và phanh không bao giờ ăn.'], ['Checking inside the loop over the turns: with no turns yet there is no error, and the first question goes out without a brake.', 'Kiểm bên trong vòng lặp qua các lượt: chưa có lượt nào thì không báo lỗi, và câu hỏi đầu tiên đi ra không có phanh.']],
    gt: ['We had exactly this mistake in our first version: for an unknown model the brake was silent. A brake that cannot measure must not let the car start.', 'Bản đầu của chúng tôi mắc đúng lỗi này: gặp mô hình lạ thì phanh im re. Phanh không đo được thì không được cho xe chạy.'],
    sai: [['giá mặc định 0', `def dollars(turns, model, prices):
    a, b = prices.get(model, (0, 0))
    return round(sum(i * a + o * b for i, o in turns) / 1e6, 6)
`], ['chỉ báo khi có lượt', `def dollars(turns, model, prices):
    total = 0
    for i, o in turns:
        if model not in prices:
            raise ValueError(f"no price for {model}: the money brake would be off")
        total += i * prices[model][0] + o * prices[model][1]
    return round(total / 1e6, 6)
`], ['cộng vào ra rồi nhân một giá', `def dollars(turns, model, prices):
    if model not in prices:
        raise ValueError(f"no price for {model}: the money brake would be off")
    return round(sum(i + o for i, o in turns) * prices[model][1] / 1e6, 6)
`]],
    dung: [['cộng dần từ số nguyên 0', `def dollars(turns, model, prices):
    if model not in prices:
        raise ValueError(f"no price for {model}: the money brake would be off")
    total = 0
    for i, o in turns:
        total += i / 1_000_000 * prices[model][0] + o / 1_000_000 * prices[model][1]
    return round(total, 6)
`], ['try KeyError', `def dollars(turns, model, prices):
    try:
        per_in, per_out = prices[model]
    except KeyError:
        raise ValueError(f"no price for {model}: the money brake would be off") from None
    spent = 0.0
    for tokens_in, tokens_out in turns:
        spent += tokens_in * per_in + tokens_out * per_out
    return round(spent / 10**6, 6)
`]],
  }),
  ham({
    ten: ['Round and round', 'Chạy vòng vòng'], kho: 'HARD', phut: 25, kn: ['slicing', 'pattern'],
    mo: ['A model that calls A, B, A, B, A, B never repeats the call right before, and still goes in a circle. Write `circle(calls, times)`: the length of the **shortest** pattern that fills the **end** of the list at least `times` times in a row, or `0`.', 'Mô hình gọi A, B, A, B, A, B thì không lần nào lặp lời gọi ngay trước, vậy mà vẫn chạy vòng. Viết `circle(calls, times)`: độ dài của mẫu **ngắn nhất** lấp đầy phần **cuối** danh sách ít nhất `times` lần liên tiếp, hoặc `0`.'],
    yeu: [['`calls` is a list of texts, `times` is at least 2.', '`calls` là danh sách chuỗi, `times` ít nhất là 2.'], ['Only the end counts: a circle from which the model has got out is none.', 'Chỉ tính phần cuối: vòng mà mô hình đã thoát ra thì không còn là vòng.']],
    dau: `def circle(calls, times):
    pass
`,
    giai: `def circle(calls, times):
    for size in range(1, len(calls) // times + 1):
        end = calls[-size * times :]
        if end == end[:size] * times:
            return size
    return 0
`,
    ca: [
      ['circle(["A", "B", "A", "B", "A", "B"], 3)', ['two calls, three times', 'hai lời gọi, ba lần'], { mong: '2' }],
      ['circle(["look", "A", "A", "A"], 3)', ['the simplest circle', 'cái vòng đơn giản nhất'], { mong: '1' }],
      ['circle(["A", "B", "A", "B", "A"], 3)', ['not yet three times', 'chưa đủ ba lần'], { mong: '0' }],
      ['circle(["A", "A", "A", "B"], 3)', ['it has got out', 'đã thoát ra'], { mong: '0' }],
      ['circle(["x", "A", "B", "C", "A", "B", "C"], 2)', ['a pattern of three', 'mẫu gồm ba lời gọi'], { mong: '3' }],
      ['circle(["A"] * 6, 2)', ['the shortest pattern, not the longest', 'mẫu ngắn nhất, không phải dài nhất'], { mong: '1' }],
      ['circle([], 2), circle(["A"], 2)', ['too short for anything', 'quá ngắn'], { mong: '(0, 0)' }],
    ], an: 3,
    goiY: [['Try the sizes 1, 2, 3 … A pattern of `size` that comes `times` times needs `size * times` calls.', 'Thử các độ dài 1, 2, 3 … Mẫu dài `size` lặp `times` lần thì cần `size * times` lời gọi.'], ['A list times a number repeats the list: `["A", "B"] * 2`.', 'Danh sách nhân với một số thì lặp lại danh sách: `["A", "B"] * 2`.']],
    loi: [['Comparing only with the call before: finds patterns of length 1 and no others.', 'Chỉ so với lời gọi ngay trước: chỉ tìm ra mẫu dài 1.'], ['Slicing with `-0`: `calls[-0:]` is the whole list. Begin with size 1.', 'Cắt lát với `-0`: `calls[-0:]` là cả danh sách. Hãy bắt đầu từ độ dài 1.']],
    gt: ['In the course we simply count how often each call was wanted. That is coarser and catches more; this function is more exact and tells you **what** the circle looks like, which helps when you read the log.', 'Trong khoá, ta chỉ đếm mỗi lời gọi được muốn mấy lần. Cách đó thô hơn và bắt được nhiều hơn; hàm này chính xác hơn và cho biết cái vòng **ra sao**, rất có ích khi đọc nhật ký.'],
    sai: [['chỉ mẫu dài 1', `def circle(calls, times):
    return int(len(calls) >= times and len(set(calls[-times:])) == 1)
`], ['lệch một ở range', `def circle(calls, times):
    for size in range(1, len(calls) // times):
        end = calls[-size * times :]
        if end == end[:size] * times:
            return size
    return 0
`], ['tìm ở mọi chỗ', `def circle(calls, times):
    for size in range(1, len(calls) // times + 1):
        for at in range(len(calls) - size * times + 1):
            part = calls[at : at + size * times]
            if part == part[:size] * times:
                return size
    return 0
`]],
    dung: [['đếm ngược', `def circle(calls, times):
    back = calls[::-1]
    fits = (
        size
        for size in range(1, len(back) + 1)
        if size * times <= len(back)
        and all(back[n] == back[n % size] for n in range(size * times))
    )
    return next(fits, 0)
`]],
  }),
]);
