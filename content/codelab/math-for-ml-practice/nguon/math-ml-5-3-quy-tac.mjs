import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-5-3-quy-tac',
  doc({
    ten: 'Sleepy neurons on a flat hill¦Nơ-ron buồn ngủ trên đoạn phẳng',
    mo: `Three curves appear in almost every network. The sigmoid squeezes any number into 0 to 1; if its value is \`s\`, its slope is simply \`s·(1 - s)\`. The tanh squeezes into -1 to 1; with value \`a\` its slope is \`1 - a²\`. The ReLU \`max(0, z)\` has slope 1 for positive z and 0 for negative z.
On the flat ends the slopes are nearly 0. A neuron sitting there learns almost nothing.¦Có ba đường cong xuất hiện trong gần như mọi mạng. Sigmoid ép số nào cũng vào khoảng 0 tới 1; nếu giá trị của nó là \`s\` thì độ dốc đơn giản là \`s·(1 - s)\`. Tanh ép vào khoảng -1 tới 1; giá trị là \`a\` thì độ dốc là \`1 - a²\`. ReLU \`max(0, z)\` có độ dốc 1 khi z dương và 0 khi z âm.
Ở hai đầu phẳng, độ dốc gần như bằng 0. Nơ-ron nằm ở đó hầu như không học được gì.`,
    setup: `
def sigmoid_slope(s):
    return s * (1 - s)

def tanh_slope(a):
    return 1 - a**2

def relu_slope(z):
    return 1 if z > 0 else 0`,
    hoi: ['sigmoid_slope(0.5)', 'tanh_slope(0.5)', '[relu_slope(z) for z in (-3, 0.2, 40)]'],
    dap: ['0.25', '0.75', '[0, 1, 1]'],
    sai: [['0.5 times 0.5.¦0,5 nhân 0,5.', 0, '0.5'],
      ['1 minus 0.25.¦1 trừ 0,25.', 1, '0.5'],
      ['The slope of ReLU does not grow with z.¦Độ dốc của ReLU không lớn dần theo z.', 2, '[0, 0.2, 40]']],
    goiY: 'You feed in the value of the curve, not its input.¦Bạn đưa vào giá trị của đường cong, đừng nhầm với đầu vào của nó.',
    gt: 'The sigmoid is never steeper than 0.25, and that is at its middle. At s = 0.99 the slope is only 0.0099. ReLU keeps slope 1 for every positive input, one reason why deep networks prefer it.¦Sigmoid không bao giờ dốc quá 0,25, mà đó là ở chính giữa. Tại s = 0,99 độ dốc chỉ còn 0,0099. ReLU giữ độ dốc 1 với mọi đầu vào dương, đó là một lý do mạng sâu thích nó.',
    mau: 'the backward pass multiplies by these slopes at every layer. Libraries store the output s or a during the forward pass, because the slope can be made from it for free.¦lượt đi ngược nhân với các độ dốc này ở mọi tầng. Thư viện cất lại đầu ra s hay a trong lượt đi xuôi, vì từ nó suy ra độ dốc mà không tốn gì.',
  }),
  viet({
    ten: 'A dimmer switch with a chain inside¦Núm chỉnh đèn có một chuỗi bên trong',
    mo: `A theatre dimmer turns a knob position x into brightness in two steps: first \`z = w·x + b\`, then \`s = 1 / (1 + e^(-z))\`, the sigmoid. How much does the brightness change when w moves a little? The chain rule says: multiply the slopes along the way.
s reacts to z with slope \`s·(1 - s)\`. z reacts to w with slope x, to b with slope 1, and to x with slope w.¦Núm chỉnh đèn sân khấu biến vị trí núm x thành độ sáng qua hai bước: trước tiên \`z = w·x + b\`, rồi \`s = 1 / (1 + e^(-z))\`, tức sigmoid. Khi w nhích một chút thì độ sáng đổi bao nhiêu? Quy tắc chuỗi nói: nhân các độ dốc dọc đường đi.
s phản ứng với z theo độ dốc \`s·(1 - s)\`. z phản ứng với w theo độ dốc x, với b theo độ dốc 1, và với x theo độ dốc w.`,
    spec: ['`w`, `b`, `x` are numbers. e is the number math.e, and `math.exp(v)` gives e^v.¦`w`, `b`, `x` là các con số. e là số math.e, và `math.exp(v)` cho ra e^v.',
      'Return `(s, ds_dw, ds_db, ds_dx)`, four floats: the brightness and how fast it changes with w, with b and with x.¦Bạn trả `(s, ds_dw, ds_db, ds_dx)`, bốn số thực: độ sáng, rồi tốc độ thay đổi của nó theo w, theo b và theo x.',
      'By hand: w = 2, b = -6, x = 3 gives z = 0, so s = 0.5 and s·(1 - s) = 0.25. The three slopes are 0.75, 0.25 and 0.5.¦Tính tay: w = 2, b = -6, x = 3 cho z = 0, vậy s = 0,5 và s·(1 - s) = 0,25. Ba độ dốc là 0,75, 0,25 và 0,5.'],
    ham: 'dimmer(w, b, x)',
    giai: `
import math
z = w * x + b
s = 1 / (1 + math.exp(-z))
inner = s * (1 - s)
return s, inner * x, inner * 1, inner * w`,
    ca: [['2, -6, 3', '(0.5, 0.75, 0.25, 0.5)'], ['-4, 8, 2', '(0.5, 0.5, 0.25, -1.0)', 'A negative w turns the last slope around.¦w âm làm độ dốc cuối quay ngược chiều.'], ['1, 0, 2', '~(0.8807970780, 0.2099871708, 0.1049935854, 0.1049935854)'], ['5, 0, 4', '~(0.9999999979, 8.244614e-09, 2.061154e-09, 1.0305768e-08)', 'Far out on the flat part, all slopes are almost 0.¦Ra xa trên đoạn phẳng thì mọi độ dốc gần như bằng 0.']],
    sai: [['Multiply by the slope of the inner step as well.¦Bạn phải nhân thêm độ dốc của bước bên trong.', 'inner * x, inner * 1, inner * w', 'inner, inner, inner'],
      ['The slope of the sigmoid is s·(1 - s), built from s, not from z.¦Độ dốc của sigmoid là s·(1 - s), tính từ s chứ đừng tính từ z.', 's * (1 - s)', 'z * (1 - z)'],
      ['z changes with w at the rate x, and with x at the rate w.¦z đổi theo w với tốc độ x, và đổi theo x với tốc độ w.', 'inner * x, inner * 1, inner * w', 'inner * w, inner * 1, inner * x']],
    khac: `
from math import exp
grow = exp(w * x + b)
s = grow / (grow + 1)
ds_db = grow / (grow + 1)**2
return s, x * ds_db, ds_db, w * ds_db`,
    goiY: 'Name the shared factor once. All three slopes use it.¦Bạn đặt tên cho thừa số chung một lần. Cả ba độ dốc đều dùng nó.',
    gt: 'Every slope starts with the same factor s·(1 - s), the reaction of the outer step. Only the last factor changes. When the dimmer is nearly at full brightness, this shared factor kills all three slopes together.¦Độ dốc nào cũng bắt đầu bằng cùng thừa số s·(1 - s), tức phản ứng của bước ngoài. Chỉ thừa số cuối là khác nhau. Khi đèn đã gần sáng hết cỡ, thừa số chung này dập tắt cả ba độ dốc cùng lúc.',
    mau: 'this is one neuron of logistic regression, including its complete backward step. Reusing the shared factor is the whole trick of backpropagation.¦đây là một nơ-ron của hồi quy logistic, đã kèm trọn bước đi ngược của nó. Dùng lại thừa số chung chính là mẹo cốt lõi của backpropagation.',
  }),
  viet({
    ten: 'A whisper through twenty rooms¦Lời thì thầm qua hai mươi căn phòng',
    mo: `In a party game a message is whispered from room to room, and in every room it gets a little quieter. In a deep network the slope travels back in the same way: each layer multiplies it by \`weight × slope of the curve\`. If these factors are below 1, almost nothing arrives at the first layer. If they are above 1, it explodes.
You want to know how strong the signal is on arrival, and where it gets lost.¦Trong trò truyền tin, lời nhắn được thì thầm từ phòng này sang phòng khác, qua mỗi phòng lại nhỏ đi một chút. Trong mạng sâu, độ dốc cũng đi ngược về như vậy: mỗi tầng nhân nó với \`trọng số × độ dốc của đường cong\`. Các thừa số này nhỏ hơn 1 thì hầu như chẳng còn gì tới được tầng đầu. Lớn hơn 1 thì nó bùng nổ.
Bạn muốn biết tín hiệu còn mạnh bao nhiêu khi tới nơi, và nó mất hút ở đâu.`,
    spec: ["`layers` is a list of `(w, value, kind)` in the order in which the slope travels back. `kind` is `'sigmoid'`, `'tanh'` or `'relu'`, and `value` is the output of the curve in that layer.¦`layers` là danh sách `(w, value, kind)` theo thứ tự độ dốc đi ngược về. `kind` là `'sigmoid'`, `'tanh'` hoặc `'relu'`, còn `value` là đầu ra của đường cong ở tầng đó.",
      'Slope of the curve: value·(1 - value) for sigmoid, 1 - value² for tanh, and for relu 1 when value > 0, else 0.¦Độ dốc của đường cong: sigmoid là value·(1 - value), tanh là 1 - value², còn relu là 1 khi value > 0, ngược lại là 0.',
      'The signal starts at 1. Every layer multiplies it by w · slope of the curve.¦Tín hiệu bắt đầu bằng 1. Mỗi tầng nhân nó với w · độ dốc của đường cong.',
      'Return `(signal, lost)`: the final signal as a float, and the position (from 0) of the first layer after which |signal| < 0.01, or `None` if that never happens. The bars mean size without sign.¦Bạn trả `(signal, lost)`: tín hiệu cuối cùng kiểu số thực, và vị trí (đếm từ 0) của tầng đầu tiên mà sau nó |signal| < 0,01, hoặc `None` nếu không có tầng nào như vậy. Hai vạch đứng nghĩa là lấy độ lớn, bỏ dấu.'],
    ham: 'whisper(layers)',
    giai: `
signal, lost = 1.0, None
for i, (w, value, kind) in enumerate(layers):
    if kind == 'sigmoid':
        slope = value * (1 - value)
    elif kind == 'tanh':
        slope = 1 - value**2
    else:
        slope = 1 if value > 0 else 0
    signal *= w * slope
    if lost is None and abs(signal) < 0.01:
        lost = i
return signal, lost`,
    ca: [["[(1, 0.5, 'sigmoid')] * 5", '(0.0009765625, 3)', 'Even at its steepest point the sigmoid keeps only a quarter per layer.¦Ngay ở chỗ dốc nhất, mỗi tầng sigmoid cũng chỉ giữ lại một phần tư.'], ["[(1, 3.0, 'relu')] * 20", '(1.0, None)', 'ReLU passes the signal on without loss.¦ReLU chuyển tín hiệu đi mà không làm hao.'], ["[(2, 0.5, 'tanh'), (-4, 0.5, 'sigmoid'), (3, 7.0, 'relu')]", '(-4.5, None)'], ["[(5, 2.0, 'relu'), (3, 0, 'relu'), (100, 1.0, 'relu')]", '(0.0, 1)', 'One sleeping ReLU stops everything behind it.¦Một ReLU đang ngủ là chặn hết phía sau.'], ["[(0.004, 1.0, 'relu'), (1000, 1.0, 'relu')]", '(4.0, 0)', 'The signal can recover, yet the first loss still counts.¦Tín hiệu có thể mạnh lại, nhưng lần mất đầu tiên vẫn tính.']],
    sai: [['The factors multiply. They do not add up.¦Các thừa số nhân với nhau, đừng cộng.', 'signal *= w * slope', 'signal += w * slope'],
      ['The weight takes part in every layer too.¦Tầng nào cũng phải nhân cả trọng số.', 'signal *= w * slope', 'signal *= slope'],
      ['The slope of ReLU is 1 or 0, not the value itself.¦Độ dốc của ReLU là 1 hoặc 0, đừng lấy chính giá trị.', 'slope = 1 if value > 0 else 0', 'slope = value'],
      ['Report the first loss, not the last one.¦Bạn báo lần mất đầu tiên, đừng báo lần cuối.', 'if lost is None and abs(signal) < 0.01:', 'if abs(signal) < 0.01:']],
    khac: `
from itertools import accumulate
rules = {'sigmoid': lambda v: v - v * v, 'tanh': lambda v: (1 - v) * (1 + v), 'relu': lambda v: float(v > 0)}
factors = [w * rules[kind](value) for w, value, kind in layers]
trail = list(accumulate(factors, lambda a, b: a * b, initial=1.0))
quiet = [i for i, s in enumerate(trail[1:]) if -0.01 < s < 0.01]
return trail[-1] + 0.0, quiet[0] if quiet else None`,
    goiY: 'Compute the slope first, then multiply, then look whether the signal is already lost.¦Bạn tính độ dốc trước, rồi nhân, rồi xem tín hiệu đã mất chưa.',
    gt: 'Five sigmoid layers leave one thousandth of the signal: 0.25 to the power of 5. This is the vanishing gradient. The cures you will meet, ReLU, careful starting weights, normalisation and skip connections, all keep these factors near 1.¦Năm tầng sigmoid chỉ để lại một phần nghìn tín hiệu: 0,25 mũ 5. Đó là hiện tượng gradient biến mất. Các cách chữa bạn sẽ gặp, gồm ReLU, chọn trọng số ban đầu cẩn thận, chuẩn hoá và nối tắt, đều nhằm giữ các thừa số này quanh số 1.',
    mau: 'print the size of the gradient per layer when a deep model refuses to learn. A steady fall towards the first layers looks exactly like the first call here.¦khi mô hình sâu không chịu học, bạn in độ lớn gradient của từng tầng. Nếu nó tụt đều về phía các tầng đầu thì trông y như lời gọi thứ nhất ở đây.',
  }));
