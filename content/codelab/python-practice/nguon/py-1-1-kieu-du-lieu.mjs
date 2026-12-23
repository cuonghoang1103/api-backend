/** 1.1 — số, chuỗi, boolean, đổi kiểu. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Numbers and conversions', 'Số và đổi kiểu'], kho: 'EASY', phut: 7,
  mo: ['Integers have no upper limit, floats are stored in binary, and conversions are strict.', 'Số nguyên không có giới hạn trên, số thực lưu ở hệ nhị phân, còn việc đổi kiểu thì khắt khe.'],
  cau: [
    ['0.1 + 0.2 == 0.3', ['Neither 0.1 nor 0.2 can be stored exactly in binary.', 'Cả 0.1 lẫn 0.2 đều không lưu chính xác được ở hệ nhị phân.']],
    ['round(2.5)', ['Exactly in the middle Python goes to the even neighbour.', 'Đứng đúng giữa thì Python chọn số chẵn bên cạnh.']],
    ['int(3.9)', ['`int` cuts off, it does not round.', '`int` cắt bỏ phần lẻ, không làm tròn.']],
    ['int("3.9")', ['A text with a point is not a whole number.', 'Chuỗi có dấu chấm không phải là số nguyên.']],
    ['17 % 5, 17 // 5', ['Remainder 2, five fits three times.', 'Dư 2, và 5 vừa được ba lần.']],
    ['True + True', ['`bool` is a kind of `int`: True counts as 1.', '`bool` là một loại `int`: True tính là 1.']],
    ['bool("False")', ['Every non-empty text is true, whatever it says.', 'Chuỗi nào không rỗng cũng là đúng, bất kể nó ghi gì.']],
  ],
  goiY: [['A comma between two expressions gives a tuple in parentheses.', 'Dấu phẩy giữa hai biểu thức cho ra tuple trong ngoặc tròn.'], ['Ask for `"False"`: is the text empty?', 'Với `"False"` hãy hỏi: chuỗi này có rỗng không?']],
  loi: [['Rounding 2.5 to 3 as at school.', 'Làm tròn 2.5 thành 3 như ở trường.'], ['Believing that `int()` understands every text with digits.', 'Tưởng `int()` hiểu mọi chuỗi có chữ số.']],
  kn: ['int', 'float', 'bool', 'round'],
});

const D2 = ham({
  ten: ['Split a bill so that not one dong is lost', 'Chia hoá đơn mà không mất đồng nào'], kho: 'EASY', phut: 10,
  mo: ['Some friends share a bill. Everybody pays whole dong, and the sum must be exactly the bill.', 'Mấy người bạn chia nhau hoá đơn. Ai cũng trả số đồng chẵn, và tổng phải đúng bằng hoá đơn.'],
  yeu: [['`split_bill(total, people)` returns a list with one amount per person.', '`split_bill(total, people)` trả về list, mỗi người một số tiền.'], ['The amounts differ by at most 1. Those who pay 1 more stand at the front.', 'Các số tiền lệch nhau nhiều nhất là 1. Người trả thêm 1 đồng đứng ở đầu.'], ['Use only whole numbers, no floats: also huge amounts must be exact.', 'Chỉ dùng số nguyên, không dùng số thực: số tiền rất lớn cũng phải chính xác.']],
  dau: `def split_bill(total, people):
    share = total / people
    return [share] * people
`,
  giai: `def split_bill(total, people):
    share, rest = divmod(total, people)          # e.g. 100 -> 33, rest 1
    return [share + 1] * rest + [share] * (people - rest)
`,
  ca: [['split_bill(100, 3)', null, { mong: '[34, 33, 33]' }], ['split_bill(90, 3)', ['divides evenly', 'chia hết']], ['split_bill(11, 4)', null], ['split_bill(2, 5)', ['less dong than people', 'số đồng ít hơn số người']], ['split_bill(10**18, 3)', ['a huge amount', 'số tiền rất lớn']]],
  an: 2,
  goiY: [['`//` gives the share, `%` the rest that has to be distributed.', '`//` cho phần mỗi người, `%` cho số dư phải chia tiếp.'], ['The rest is always smaller than the number of people: the first `rest` people pay one more.', 'Số dư luôn nhỏ hơn số người: `rest` người đầu tiên trả thêm một đồng.']],
  loi: [['`total / people` gives floats, and 33.333 dong cannot be paid.', '`total / people` cho số thực, mà không ai trả được 33,333 đồng.'], ['`int(total / people)` is wrong for very large amounts, because a float has only about 16 digits.', '`int(total / people)` sai với số tiền rất lớn, vì số thực chỉ có khoảng 16 chữ số.']],
  gt: ['`divmod` gives share and rest in one step. Money is calculated in whole numbers of the smallest unit; that is the rule in every accounting system.', '`divmod` cho luôn phần chia và số dư. Tiền thì tính bằng số nguyên của đơn vị nhỏ nhất; hệ thống kế toán nào cũng theo quy tắc này.'],
  kn: ['//', '%', 'divmod'],
  sai: [['dồn hết số dư cho người đầu', `def split_bill(t, p):\n    r = [t // p] * p\n    r[0] += t % p\n    return r\n`], ['đi qua số thực', `def split_bill(t, p):\n    s = int(t / p)\n    r = t - s * p\n    return [s + 1] * r + [s] * (p - r)\n`], ['người trả thêm đứng cuối', `def split_bill(t, p):\n    s, r = divmod(t, p)\n    return [s] * (p - r) + [s + 1] * r\n`]],
  dung: [['vòng lặp', `def split_bill(total, people):\n    out = []\n    for i in range(people):\n        out.append(total // people + (1 if i < total % people else 0))\n    return out\n`]],
});

const D3 = ham({
  ten: ['Clock arithmetic with // and %', 'Tính giờ bằng // và %'], kho: 'MEDIUM', phut: 15,
  mo: ['A driver starts at a minute of the day and works for some minutes, sometimes past midnight. The plan shows times such as `23:05`.', 'Tài xế bắt đầu vào một phút trong ngày và làm trong một số phút, có khi qua nửa đêm. Bảng phân công hiện giờ kiểu `23:05`.'],
  yeu: [['`clock(minutes)` turns minutes since midnight into `HH:MM`, always with two digits: `clock(65)` → `01:05`.', '`clock(minutes)` đổi số phút tính từ nửa đêm thành `HH:MM`, luôn đủ hai chữ số: `clock(65)` → `01:05`.'], ['Past midnight the clock begins again: `clock(1445)` → `00:05`. Negative minutes belong to the day before: `clock(-10)` → `23:50`.', 'Qua nửa đêm thì đồng hồ quay lại từ đầu: `clock(1445)` → `00:05`. Số phút âm là của ngày hôm trước: `clock(-10)` → `23:50`.'], ['`end_of_shift(start, minutes)` returns the end as text, with ` +1` for every midnight that was passed: `end_of_shift(1380, 90)` → `00:30 +1`. Without a midnight nothing is added.', '`end_of_shift(start, minutes)` trả về giờ kết thúc, kèm ` +1` theo số lần qua nửa đêm: `end_of_shift(1380, 90)` → `00:30 +1`. Không qua nửa đêm thì không thêm gì.']],
  dau: `def clock(minutes):
    return f"{minutes / 60}:{minutes}"


def end_of_shift(start, minutes):
    return clock(start + minutes)
`,
  giai: `DAY = 24 * 60


def clock(minutes):
    minutes = minutes % DAY                       # -10 % 1440 is 1430 in Python
    return f"{minutes // 60:02}:{minutes % 60:02}"


def end_of_shift(start, minutes):
    end = start + minutes
    days = end // DAY
    return clock(end) + (f" +{days}" if days else "")
`,
  ca: [['[clock(65), clock(600)]', null, { mong: "['01:05', '10:00']" }], ['[clock(1445), clock(-10)]', ['past midnight, before midnight', 'qua nửa đêm, trước nửa đêm'], { mong: "['00:05', '23:50']" }], ['[end_of_shift(1380, 90), end_of_shift(480, 60)]', null, { mong: "['00:30 +1', '09:00']" }], ['[clock(0), clock(1439), clock(1440)]', ['the borders of the day', 'hai đầu của một ngày']], ['[end_of_shift(1380, 60), end_of_shift(1380, 59)]', ['exactly midnight', 'đúng nửa đêm']], ['end_of_shift(600, 3000)', ['two midnights', 'qua nửa đêm hai lần']]],
  an: 3,
  goiY: [['`minutes // 60` are the hours, `minutes % 60` the rest. In an f-string `:02` pads with a zero.', '`minutes // 60` là số giờ, `minutes % 60` là phần còn lại. Trong f-string, `:02` đệm số 0.'], ['A day has 1440 minutes. `%` with a positive divisor never gives a negative number in Python.', 'Một ngày có 1440 phút. Trong Python, `%` với số chia dương không bao giờ cho số âm.']],
  loi: [['Using `/`: the result is a float such as `1.0833`.', 'Dùng `/`: kết quả là số thực như `1.0833`.'], ['Repairing negative minutes with `if`: `%` already does it, different from JavaScript.', 'Chữa số phút âm bằng `if`: `%` đã làm sẵn rồi, khác với JavaScript.']],
  gt: ['`//` counts how many full days, hours or boxes fit, `%` gives the rest. In JavaScript `-10 % 1440` is `-10`, and the same formula would print a wrong time.', '`//` đếm được bao nhiêu ngày, giờ hay thùng đầy, `%` cho phần còn dư. Trong JavaScript `-10 % 1440` là `-10`, và cùng công thức đó sẽ in ra giờ sai.'],
  kn: ['//', '%', 'f-string'],
  sai: [['không đệm số 0', `def clock(m):\n    m %= 1440\n    return f"{m // 60}:{m % 60:02}"\n\ndef end_of_shift(s, m):\n    d = (s + m) // 1440\n    return clock(s + m) + (f" +{d}" if d else "")\n`], ['không quay vòng', `def clock(m):\n    return f"{m // 60:02}:{m % 60:02}"\n\ndef end_of_shift(s, m):\n    d = (s + m) // 1440\n    return clock((s + m) % 1440) + (f" +{d}" if d else "")\n`], ['luôn +1', `def clock(m):\n    m %= 1440\n    return f"{m // 60:02}:{m % 60:02}"\n\ndef end_of_shift(s, m):\n    return clock(s + m) + (" +1" if s + m >= 1440 else "")\n`], ['nửa đêm tính lệch', `def clock(m):\n    m %= 1440\n    return f"{m // 60:02}:{m % 60:02}"\n\ndef end_of_shift(s, m):\n    d = (s + m - 1) // 1440\n    return clock(s + m) + (f" +{d}" if d else "")\n`]],
  dung: [['divmod', `def clock(minutes):\n    h, m = divmod(minutes, 60)\n    return str(h % 24).zfill(2) + ":" + str(m).zfill(2)\n\n\ndef end_of_shift(start, minutes):\n    days, rest = divmod(start + minutes, 1440)\n    text = clock(rest)\n    if days > 0:\n        text += f" +{days}"\n    return text\n`]],
});

export default modun('py-1-1-kieu-du-lieu', '1.1 Numbers, strings and booleans', [D1, D2, D3]);
