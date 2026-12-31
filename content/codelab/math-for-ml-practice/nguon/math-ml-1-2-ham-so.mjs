import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-1-2-ham-so',
  doc({
    ten: 'Discount first or delivery first?¦Giảm giá trước hay cộng phí giao trước?',
    mo: `A flower-tea shop has two small functions. \`half(x)\` cuts the price in half. \`ship(x)\` adds 6 for delivery. Written \`half(ship(x))\`, the inner function runs first: add 6, then cut in half. Swapping them changes the bill.
The shop also uses \`relu(x) = max(0, x)\`, which keeps positive numbers and turns negative ones into 0. It tells how much the customer still has to pay after a voucher.¦Tiệm trà hoa có hai hàm nhỏ. \`half(x)\` giảm giá còn một nửa. \`ship(x)\` cộng thêm 6 tiền giao. Viết \`half(ship(x))\` thì hàm nằm trong chạy trước: cộng 6 rồi mới chia đôi. Đổi chỗ hai hàm là hoá đơn khác ngay.
Tiệm còn dùng \`relu(x) = max(0, x)\`, giữ nguyên số dương và biến số âm thành 0. Nó cho biết khách còn phải trả bao nhiêu sau khi trừ phiếu quà.`,
    setup: `
def half(x):
    return x / 2

def ship(x):
    return x + 6

def relu(x):
    return max(0, x)`,
    hoi: ['half(ship(20))', 'ship(half(20))', 'relu(20 - 35)'],
    dap: ['13.0', '16.0', '0'],
    sai: [['The function inside the brackets runs first.¦Hàm nằm trong ngoặc chạy trước.', 0, '16.0'],
      ['relu never returns a negative number.¦relu không bao giờ trả về số âm.', 2, '-15'],
      ['relu cuts at 0; it does not remove the minus sign.¦relu chặn ở 0, nó chẳng bỏ dấu trừ đi.', 2, '15']],
    goiY: 'Start from the innermost bracket and work outwards.¦Bạn bắt đầu từ cặp ngoặc trong cùng rồi tính dần ra ngoài.',
    gt: 'half(ship(20)) is (20 + 6) / 2 = 13. ship(half(20)) is 20 / 2 + 6 = 16. The voucher is worth more than the tea, so relu gives 0: nothing left to pay.¦half(ship(20)) là (20 + 6) / 2 = 13. ship(half(20)) là 20 / 2 + 6 = 16. Phiếu quà lớn hơn tiền trà nên relu cho ra 0: khách không còn phải trả gì.',
    mau: 'a network is one function inside another: layer 3 of layer 2 of layer 1. relu sits between the layers, and changing the order changes the answer.¦mạng nơ-ron là hàm lồng trong hàm: tầng 3 của tầng 2 của tầng 1. relu nằm giữa các tầng, đổi thứ tự là đổi kết quả.',
  }),
  viet({
    ten: 'Three machines on one belt¦Ba cái máy trên một băng chuyền',
    mo: 'A workshop presses dried flowers. The thickness of a flower passes through a chain of machines, and the output of one machine is the input of the next. An affine machine multiplies and then adds: \`w × x + b\`. A relu machine turns negative numbers into 0. You write the belt that runs them in order.¦Một xưởng ép hoa khô. Độ dày của bông hoa đi qua một dãy máy, đầu ra của máy này là đầu vào của máy sau. Máy affine nhân rồi cộng: \`w × x + b\`. Máy relu biến số âm thành 0. Bạn viết băng chuyền chạy chúng theo thứ tự.',
    spec: ["`machines` is a list. Each item is either `('affine', w, b)` or `('relu',)`.¦`machines` là danh sách. Mỗi phần tử là `('affine', w, b)` hoặc `('relu',)`.",
      'Start from `x`. Run the machines from first to last. An affine machine changes x into w * x + b. A relu machine changes x into max(0, x).¦Bạn bắt đầu từ `x` rồi chạy các máy từ đầu tới cuối. Máy affine đổi x thành w * x + b. Máy relu đổi x thành max(0, x).',
      'Return a list with the value after each machine, in order. No machines gives `[]`. All numbers are ints.¦Bạn trả về danh sách giá trị sau từng máy, theo đúng thứ tự. Chưa có máy nào thì trả `[]`. Mọi con số đều là số nguyên.',
      'By hand: x = 1 through 2x - 5 gives -3, and relu turns it into 0.¦Tính tay: x = 1 qua máy 2x - 5 ra -3, relu biến nó thành 0.'],
    ham: 'run_belt(x, machines)', de: true,
    giai: `
values = []
for machine in machines:
    if machine[0] == 'affine':
        _, w, b = machine
        x = w * x + b
    else:
        x = max(0, x)
    values.append(x)
return values`,
    ca: [["1, [('affine', 2, -5), ('relu',), ('affine', 3, 4)]", '[-3, 0, 4]'], ["1, [('affine', 2, -5), ('affine', 3, 4)]", '[-3, -5]', 'Without relu the negative number travels on.¦Bỏ relu thì số âm đi tiếp.'], ["7, []", '[]', 'An empty belt changes nothing.¦Băng chuyền trống thì không có gì để ghi.'], ["2, [('relu',), ('affine', -1, 0), ('relu',)]", '[2, -2, 0]']],
    sai: [['Feed each machine with the output of the one before.¦Máy sau nhận đầu ra của máy trước.', 'x = w * x + b', 'x = x + b'],
      ['Multiply first, then add b.¦Bạn nhân trước rồi mới cộng b.', 'w * x + b', 'w * (x + b)'],
      ['relu keeps positive numbers as they are.¦relu giữ nguyên số dương.', 'max(0, x)', 'min(0, x)']],
    khac: `
from itertools import accumulate
def step(value, machine):
    if len(machine) == 1:
        return value if value > 0 else 0
    return machine[1] * value + machine[2]
return list(accumulate(machines, step, initial=x))[1:]`,
    goiY: 'Keep one variable for the flower and overwrite it after every machine.¦Bạn giữ một biến cho bông hoa rồi ghi đè nó sau mỗi máy.',
    gt: 'Two affine machines in a row act like one: 3(2x - 5) + 4 is 6x - 11. Put relu between them and the belt can bend, so the results 4 and -5 differ. The bend is what makes several machines worth having.¦Hai máy affine liền nhau chỉ như một máy: 3(2x - 5) + 4 chính là 6x - 11. Đặt relu vào giữa thì băng chuyền có chỗ gập, nên kết quả 4 khác với -5. Nhờ chỗ gập đó mà có nhiều máy mới đáng.',
    mau: 'this belt is a network with one number per layer. Without relu or another curved function, a hundred layers would still draw one straight line.¦băng chuyền này là một mạng có mỗi tầng một con số. Thiếu relu hay một hàm cong khác thì một trăm tầng vẫn chỉ vẽ được một đường thẳng.',
  }),
  viet({
    ten: 'Is this sensor a straight line?¦Cảm biến này có thẳng không?',
    mo: 'A greenhouse buys moisture sensors. The seller says the voltage follows a straight line, \`y = w·x + b\`. Before wiring forty of them, you test one sensor on a few pots. If the steps are equal, the line is real. If they are not, a simple "multiply and add" will give wrong readings.¦Nhà kính mua cảm biến độ ẩm. Người bán nói điện áp đi theo một đường thẳng, \`y = w·x + b\`. Trước khi lắp bốn chục cái, bạn thử một cái với vài chậu cây. Bước tăng đều nhau thì đúng là đường thẳng. Bước tăng lệch nhau thì phép "nhân rồi cộng" sẽ đọc sai.',
    spec: ['`points` is a list of at least 2 pairs `(x, y)` of ints, with x strictly increasing.¦`points` là danh sách ít nhất 2 cặp `(x, y)` kiểu số nguyên, x tăng dần và không có hai x nào bằng nhau.',
      'The slope between two points is the change of y divided by the change of x. The points form a line when every pair of neighbours has the same slope.¦Độ dốc giữa hai điểm là mức đổi của y chia cho mức đổi của x. Các điểm nằm trên một đường thẳng khi hai điểm liền nhau nào cũng cho cùng một độ dốc.',
      "Return `('bent', None, None)` when they do not form a line.¦Các điểm không nằm trên một đường thẳng thì bạn trả `('bent', None, None)`.",
      "Otherwise return `(kind, w, b)` with w and b as floats, where y = w·x + b passes through all points. `kind` is `'linear'` when b is 0 and `'affine'` when it is not.¦Nằm trên một đường thẳng thì trả `(kind, w, b)`, w và b là số thực sao cho y = w·x + b đi qua mọi điểm. `kind` là `'linear'` khi b bằng 0, là `'affine'` khi b khác 0.",
      'All slopes in the tests are whole numbers, halves or quarters, so you may compare them with `==`.¦Mọi độ dốc trong bộ chấm đều là số nguyên, phần hai hoặc phần tư nên bạn so sánh bằng `==` được.'],
    ham: 'check_sensor(points)',
    giai: `
slopes = [(y1 - y0) / (x1 - x0) for (x0, y0), (x1, y1) in zip(points, points[1:])]
if any(s != slopes[0] for s in slopes):
    return 'bent', None, None
x0, y0 = points[0]
w = slopes[0]
b = y0 - w * x0
return ('linear' if b == 0 else 'affine'), w, b`,
    ca: [['[(1, 5), (2, 7), (4, 11)]', "('affine', 2.0, 3.0)", 'x jumps by 2 in the last step, so divide by the change of x.¦Bước cuối x nhảy 2 đơn vị nên bạn phải chia cho mức đổi của x.'], ['[(0, 0), (2, 1), (6, 3)]', "('linear', 0.5, 0.0)"], ['[(0, 0), (1, 1), (2, 4)]', "('bent', None, None)", 'The steps are 1 and then 3.¦Bước tăng là 1 rồi tới 3.'], ['[(2, 9), (6, 8)]', "('affine', -0.25, 9.5)"], ['[(0, 0), (1, 1), (2, 3), (3, 4)]', "('bent', None, None)", 'The steps are 1, 2, 1: look at the middle one.¦Bước tăng là 1, 2, 1: bạn xem kỹ bước ở giữa.'], ['[(-1, -4), (3, 12), (5, 20)]', "('linear', 4.0, 0.0)"]],
    sai: [['Divide the change of y by the change of x.¦Bạn lấy mức đổi của y chia cho mức đổi của x.', '(y1 - y0) / (x1 - x0)', '(y1 - y0) / 1'],
      ['b is the value of the line at x = 0, not the first y.¦b là giá trị của đường thẳng tại x = 0, đừng lấy luôn y đầu tiên.', 'b = y0 - w * x0', 'b = float(y0)'],
      ['Check every step, not only the first and the last.¦Bạn kiểm mọi bước, đừng chỉ so bước đầu với bước cuối.', 'any(s != slopes[0] for s in slopes)', 'slopes[0] != slopes[-1]']],
    khac: `
(xa, ya), (xb, yb) = points[0], points[-1]
for x, y in points:
    if (y - ya) * (xb - xa) != (yb - ya) * (x - xa):
        return ('bent', None, None)
w = (yb - ya) / (xb - xa)
b = yb - w * xb
return ('affine' if b else 'linear', w, float(b))`,
    goiY: 'Compute the slope between neighbours first. What must be true for a line?¦Bạn tính độ dốc giữa các điểm liền nhau trước. Đường thẳng thì các độ dốc phải thế nào?',
    gt: 'A line has one slope everywhere. A linear function also passes through the origin, so twice the input gives twice the output. With b ≠ 0 that promise breaks: 2x + 3 gives 5 at x = 1 and 7 at x = 2, not 10.¦Đường thẳng thì ở đâu cũng có cùng một độ dốc. Hàm tuyến tính còn đi qua gốc toạ độ, nên đầu vào gấp đôi thì đầu ra gấp đôi. Khi b khác 0 thì điều đó hỏng: 2x + 3 cho 5 tại x = 1 và 7 tại x = 2, còn gấp đôi của 5 là 10.',
    mau: 'linear regression assumes this straight line. When a quick check like yours says "bent", people add a curved feature or choose a model that can bend.¦hồi quy tuyến tính giả định đúng đường thẳng này. Khi phép kiểm nhanh như của bạn báo "bent", người ta thêm một đặc trưng cong hoặc chọn mô hình biết uốn.',
  }));
