import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-5-2-dao-ham',
  doc({
    ten: 'The lift in the old salt mine¦Thang máy trong mỏ muối cổ',
    mo: `A lift starts slowly and gets faster: after t seconds it is \`t²\` metres deep. How fast is it at the moment t = 3? Take a short time h and divide: metres gained by seconds passed. That is the slope of a line through two points. Make h smaller and the answer settles. The value it settles at is the derivative, written \`f'(3)\`.
There is also a fairer way to measure: look a little back and a little forward at once, the central difference.¦Thang máy khởi động chậm rồi nhanh dần: sau t giây nó xuống sâu \`t²\` mét. Đúng lúc t = 3 nó chạy nhanh cỡ nào? Bạn lấy một khoảng thời gian ngắn h rồi chia: số mét đi thêm chia số giây trôi qua. Đó là độ dốc của đường thẳng qua hai điểm. Cho h nhỏ dần thì đáp số đứng lại. Chỗ nó đứng lại là đạo hàm, viết là \`f'(3)\`.
Có một cách đo công bằng hơn: nhìn lùi một chút và nhìn tới một chút cùng lúc, gọi là sai phân trung tâm.`,
    setup: `
def depth(t):
    return t**2

def forward(t, h):
    return (depth(t + h) - depth(t)) / h

def central(t, h):
    return (depth(t + h) - depth(t - h)) / (2 * h)`,
    hoi: ['forward(3, 1)', 'round(forward(3, 0.001), 3)', 'central(3, 1)'],
    dap: ['7.0', '6.001', '6.0'],
    sai: [['From 9 metres to 16 metres in one second.¦Từ 9 mét tới 16 mét trong một giây.', 0, '6.0'],
      ['A small h leaves a small rest, here 0.001.¦h nhỏ thì còn dư một chút, ở đây là 0,001.', 1, '6.0'],
      ['From 4 metres to 16 metres in two seconds.¦Từ 4 mét tới 16 mét trong hai giây.', 2, '12.0']],
    goiY: 'Compute depth(2), depth(3) and depth(4) first.¦Bạn tính depth(2), depth(3) và depth(4) trước.',
    gt: 'For t² the forward slope is 6 + h: 7 for h = 1, then 6.001. It walks towards 6, and f\'(3) = 2 × 3 = 6. The central difference hits 6 at once because the two errors cancel.¦Với t² thì độ dốc nhìn tới là 6 + h: bằng 7 khi h = 1, rồi 6,001. Nó tiến về 6, và f\'(3) = 2 × 3 = 6. Sai phân trung tâm ra đúng 6 ngay vì hai sai số triệt tiêu nhau.',
    mau: 'a derivative of the loss tells how much the loss changes when one weight moves a little. All of training is built on this one number, computed for every weight.¦đạo hàm của mất mát cho biết mất mát đổi bao nhiêu khi một trọng số nhích một chút. Cả việc huấn luyện dựng trên con số đó, tính cho từng trọng số.',
  }),
  viet({
    ten: 'Too big, too small, just right¦Quá to, quá nhỏ, vừa đẹp',
    mo: `You measure slopes with the central difference \`(f(x + h) - f(x - h)) / (2h)\`. A friend says "then take h as small as possible". Try it: a computer keeps only about 16 digits. With h = 0.000000000000001 the two values of f agree in nearly all digits, and what is left after subtracting is mostly rounding noise. With h = 1 you look too far away.
Let the numbers speak: compare several h with the slope you know from the formula.¦Bạn đo độ dốc bằng sai phân trung tâm \`(f(x + h) - f(x - h)) / (2h)\`. Bạn của bạn nói "vậy cứ lấy h càng nhỏ càng tốt". Thử mà xem: máy tính chỉ giữ khoảng 16 chữ số. Với h = 0,000000000000001 thì hai giá trị của f giống nhau ở gần hết các chữ số, trừ đi xong hầu như chỉ còn nhiễu do làm tròn. Còn h = 1 thì lại nhìn quá xa.
Bạn hãy để con số lên tiếng: so nhiều h khác nhau với độ dốc đã biết từ công thức.`,
    spec: ['`f` is a function of one number, `x` a number, `true_slope` the exact slope at x. `steps` is a non-empty list of positive numbers.¦`f` là hàm của một con số, `x` là một số, `true_slope` là độ dốc chính xác tại x. `steps` là danh sách không rỗng các số dương.',
      'For every h compute the central difference and its error |difference - true_slope|, where the bars mean size without sign.¦Với mỗi h, bạn tính sai phân trung tâm và sai số |sai phân - true_slope|, hai vạch đứng nghĩa là lấy độ lớn, bỏ dấu.',
      'Return `(best, good)`. `best` is the h with the smallest error. On a tie take the one that comes first in `steps`.¦Bạn trả `(best, good)`. `best` là h có sai số nhỏ nhất. Bằng nhau thì lấy h đứng trước trong `steps`.',
      '`good` is the list of all h with an error below 0.001, in the order of `steps`.¦`good` là danh sách mọi h có sai số dưới 0,001, theo thứ tự trong `steps`.'],
    ham: 'best_step(f, x, true_slope, steps)',
    may: ['best_step(lambda x: x**3, 2, 12, [1, 0.0001])', '(0.0001, [0.0001])'],
    giai: `
def error(h):
    slope = (f(x + h) - f(x - h)) / (2 * h)
    return abs(slope - true_slope)
best = min(steps, key=error)
good = [h for h in steps if error(h) < 0.001]
return best, good`,
    ca: [['lambda x: x**3, 2, 12, [1, 0.0001, 1e-15]', '(0.0001, [0.0001])', 'The tiniest h loses: rounding noise wins there.¦h nhỏ nhất lại thua: ở đó nhiễu làm tròn lấn át.'], ['lambda x: x**3, 2, 12, [0.1, 0.01, 1e-15, 1]', '(0.01, [0.01])', 'The error of h is h² here: 0.01 for 0.1 and 0.0001 for 0.01.¦Ở đây sai số của h là h²: 0,01 với h = 0,1 và 0,0001 với h = 0,01.'], ['lambda x: x*x, 3, 6, [2, 1]', '(2, [2, 1])', 'For x² the central difference is exact, so both are perfect.¦Với x² thì sai phân trung tâm đúng tuyệt đối nên cả hai đều hoàn hảo.'], ['lambda x: 1/x, 1, -1, [0.5, 0.001, 1e-16]', '(0.001, [0.001])']],
    sai: [['The distance between the two points is 2h.¦Khoảng cách giữa hai điểm là 2h.', '(2 * h)', 'h'],
      ['The smallest h is not the best one.¦h nhỏ nhất chưa phải h tốt nhất.', 'min(steps, key=error)', 'min(steps)'],
      ['Look back and forward, not only forward.¦Bạn nhìn cả lùi lẫn tới, đừng chỉ nhìn tới.', '(f(x + h) - f(x - h)) / (2 * h)', '(f(x + h) - f(x)) / h'],
      ['An error has no sign. Take its size.¦Sai số thì bỏ dấu. Bạn lấy độ lớn.', 'abs(slope - true_slope)', 'slope - true_slope']],
    khac: `
best, best_error, good = None, None, []
for h in steps:
    back, front = f(x - h), f(x + h)
    miss = max((front - back) / h / 2 - true_slope, true_slope - (front - back) / h / 2)
    if miss < 1e-3:
        good.append(h)
    if best is None or miss < best_error:
        best, best_error = h, miss
return best, good`,
    goiY: 'Print h, the slope and the error in one line for every h.¦Với mỗi h, bạn in ra một dòng gồm h, độ dốc và sai số.',
    gt: 'There are two enemies. A large h bends the answer because the curve is not straight. A tiny h drowns it in rounding noise. Values around 0.0001 stay away from both.¦Có hai kẻ địch. h lớn làm lệch đáp số vì đường cong đâu có thẳng. h bé tí thì nhấn chìm nó trong nhiễu làm tròn. Những giá trị quanh 0,0001 tránh được cả hai.',
    mau: 'gradient checks in real projects use such a middle h together with 64-bit numbers. With 32-bit numbers the noise is far larger, and correct code can look broken.¦phép kiểm gradient trong dự án thật dùng một h ở khoảng giữa như vậy, kèm số 64 bit. Với số 32 bit thì nhiễu lớn hơn nhiều, mã đúng cũng có thể trông như sai.',
  }),
  viet({
    ten: 'Do your slopes tell the truth?¦Độ dốc bạn tính có thật không?',
    mo: `You coded a loss and, by hand, the slopes of that loss for every weight. A wrong slope does not crash. The model just learns badly, and you search for a week. The remedy takes five lines: measure every slope again with the central difference and compare.
How close is close enough? A fixed limit is unfair, since 0.001 is a lot for a slope of 0.002 and nothing for a slope of 5000. So allow a small fixed part plus a part that grows with the slope.¦Bạn viết một hàm mất mát, rồi tự tay viết độ dốc của nó theo từng trọng số. Độ dốc sai không làm chương trình chết. Mô hình chỉ học dở, và bạn đi tìm cả tuần. Thuốc chữa chỉ có năm dòng: đo lại từng độ dốc bằng sai phân trung tâm rồi so.
Gần bao nhiêu là đủ gần? Một mức cố định thì không công bằng, vì 0,001 là nhiều với độ dốc 0,002 mà chẳng là gì với độ dốc 5000. Vậy nên cho phép một phần nhỏ cố định, cộng một phần lớn dần theo độ dốc.`,
    spec: ['`loss` takes a list of weights and returns a number. `w` is the list of weights, `slopes` your list of slopes with the same length.¦`loss` nhận một danh sách trọng số và trả về một con số. `w` là danh sách trọng số, `slopes` là danh sách độ dốc bạn tính, dài bằng nhau.',
      'For each position i measure m = (loss with w[i] + h) - (loss with w[i] - h), divided by 2h, with h = 0.0001. The other weights stay as they are, and `w` must be unchanged at the end.¦Với mỗi vị trí i, bạn đo m = (loss khi w[i] + h) - (loss khi w[i] - h), chia cho 2h, với h = 0.0001. Các trọng số khác giữ nguyên, và xong việc thì `w` phải y như cũ.',
      'A slope is accepted when |slopes[i] - m| ≤ 0.000001 + 0.0001·|m|. The bars mean size without sign. No test sits near this limit.¦Độ dốc được chấp nhận khi |slopes[i] - m| ≤ 0,000001 + 0,0001·|m|. Hai vạch đứng nghĩa là lấy độ lớn, bỏ dấu. Không ca nào nằm sát mức này.',
      'Return the list of positions that are not accepted. All fine means `[]`.¦Bạn trả danh sách vị trí không được chấp nhận. Ổn hết thì trả `[]`.'],
    ham: 'wrong_slopes(loss, w, slopes)', dai: true,
    giai: `
h = 0.0001
bad = []
for i in range(len(w)):
    up, down = list(w), list(w)
    up[i] += h
    down[i] -= h
    m = (loss(up) - loss(down)) / (2 * h)
    if abs(slopes[i] - m) > 1e-6 + 1e-4 * abs(m):
        bad.append(i)
return bad`,
    ca: [['lambda w: w[0]**2 + 3*w[1], [2.0, 5.0], [4.0, 3.0]', '[]'], ['lambda w: w[0]**2 + 3*w[1], [2.0, 5.0], [2.0, 3.0]', '[0]', 'Somebody forgot the factor 2 of the square.¦Có người quên thừa số 2 của bình phương.'], ['lambda w: (w[0] - 1)**2 / 1000, [2.0], [0.0021]', '[0]', 'The true slope is 0.002, so an error of 0.0001 is 5 percent.¦Độ dốc thật là 0,002, nên lệch 0,0001 là lệch tới 5 phần trăm.'], ['lambda w: 5000*w[0] + w[1], [1.0, 1.0], [5000.1, 1.0]', '[]', 'For a slope of 5000 a difference of 0.1 is fine.¦Với độ dốc 5000 thì lệch 0,1 là bình thường.'],
      ['lambda w: ((w[0] - 1)**2 + (w[0] - 5)**2) / 2, [4.0], [4.0]', '[0]', 'The loss is a mean over 2 rows, so the slope must be a mean as well.¦Mất mát là trung bình trên 2 dòng thì độ dốc cũng phải là trung bình.'],
      ['=(lambda w: (wrong_slopes(lambda v: v[0]*v[1], w, [3.0, 2.0]), w))([2.0, 3.0])', '([], [2.0, 3.0])', 'The second part is your list w after the call. It must stay the same.¦Phần thứ hai là danh sách w của bạn sau lời gọi. Nó phải còn nguyên.']],
    sai: [['A fixed limit is blind for small slopes.¦Mức cố định thì mù trước những độ dốc nhỏ.', '1e-6 + 1e-4 * abs(m)', '0.01'],
      ['A purely fixed tiny limit rejects large correct slopes.¦Chỉ dùng mức cố định bé tí thì loại oan những độ dốc lớn mà đúng.', '1e-6 + 1e-4 * abs(m)', '1e-6'],
      ['Move one weight at a time and put it back.¦Mỗi lần bạn chỉ nhích một trọng số rồi trả nó về.', 'up, down = list(w), list(w)', 'up, down = w, list(w)']],
    khac: `
def measured(i):
    moved = lambda d: [v + d * (k == i) for k, v in enumerate(w)]
    return (loss(moved(1e-4)) - loss(moved(-1e-4))) / 2e-4
return [i for i, s in enumerate(slopes) if not abs(s - measured(i)) <= 1e-6 + 1e-4 * abs(measured(i))]`,
    goiY: 'Copy w before you move a weight, then you never have to put it back.¦Bạn chép w ra bản khác trước khi nhích, thế là khỏi phải trả lại.',
    tip: 'Test a loss with a slope you know by heart, such as w[0] squared.¦Bạn thử với hàm mất mát mà mình thuộc lòng độ dốc, chẳng hạn w[0] bình phương.',
    gt: 'A slope that is exactly twice too large, like the one of the mean, is the most common mistake: loss and slope use different averages. The check finds it in a second, no matter how the slope was derived.¦Độ dốc to gấp đúng hai lần, như ở ca lấy trung bình, là lỗi hay gặp nhất: mất mát và độ dốc chia theo hai kiểu khác nhau. Phép kiểm này tìm ra trong một giây, bất kể bạn đã suy ra độ dốc bằng cách nào.',
    mau: 'PyTorch ships this test as torch.autograd.gradcheck, with the same two parts called atol and rtol. Run it on every layer you write yourself.¦PyTorch có sẵn phép kiểm này, tên là torch.autograd.gradcheck, với đúng hai phần như trên gọi là atol và rtol. Tầng nào tự viết thì bạn nên chạy nó.',
  }));
