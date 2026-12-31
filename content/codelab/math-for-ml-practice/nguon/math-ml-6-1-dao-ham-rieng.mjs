import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-6-1-dao-ham-rieng',
  doc({
    ten: 'Two taps, one bath temperature¦Hai vòi nước, một nhiệt độ bồn tắm',
    mo: `The comfort of a bath depends on two taps x and y: \`f(x, y) = x² + 3·x·y\`. With two inputs there are two slopes. The partial derivative for x asks: if only x moves and y stays frozen, how fast does f change? Treat y like a plain number and you get \`2x + 3y\`. Freeze x instead and the slope for y is \`3x\`.
Both slopes together form a list, the gradient. It points in the direction where f grows fastest.¦Độ dễ chịu của bồn tắm phụ thuộc vào hai vòi x và y: \`f(x, y) = x² + 3·x·y\`. Có hai đầu vào thì có hai độ dốc. Đạo hàm riêng theo x hỏi: nếu chỉ x nhích, còn y đứng yên, thì f đổi nhanh cỡ nào? Bạn coi y như một con số thường và được \`2x + 3y\`. Ngược lại, giữ yên x thì độ dốc theo y là \`3x\`.
Hai độ dốc gộp thành một danh sách, gọi là gradient. Nó chỉ về hướng làm f tăng nhanh nhất.`,
    setup: `
def f(x, y):
    return x**2 + 3 * x * y

def gradient(x, y):
    return [2 * x + 3 * y, 3 * x]

step = 0.01
g = gradient(2, 1)
moved = f(2 - step * g[0], 1 - step * g[1])`,
    hoi: ['gradient(2, 1)', 'f(3, 1) - f(2, 1)', 'moved < f(2, 1)'],
    dap: ['[7, 6]', '8', 'True'],
    sai: [['2 × 2 + 3 × 1, and 3 × 2.¦2 × 2 + 3 × 1, và 3 × 2.', 0, '[4, 6]'],
      ['A whole step of 1 is large: 9 + 9 minus 4 + 6.¦Bước cả 1 đơn vị là lớn: 9 + 9 trừ đi 4 + 6.', 1, '7'],
      ['We step against the gradient, so f goes down.¦Ta bước ngược hướng gradient nên f giảm.', 2, 'False']],
    goiY: 'For the second line compute f(3, 1) and f(2, 1) one after the other.¦Với câu thứ hai, bạn tính lần lượt f(3, 1) và f(2, 1).',
    gt: 'The slope 7 for x is true for tiny moves only. A whole step gives 18 - 10 = 8, because the curve bends. Walking a little against the gradient lowers f, which is the whole idea of gradient descent.¦Độ dốc 7 theo x chỉ đúng với những cái nhích rất nhỏ. Bước cả một đơn vị thì được 18 - 10 = 8 vì đường cong uốn đi. Bước một chút ngược hướng gradient thì f giảm, đó là toàn bộ ý tưởng của gradient descent.',
    mau: 'a model with a million weights has a million partial derivatives, one per weight. The list is as long as the list of weights, always.¦mô hình có một triệu trọng số thì có một triệu đạo hàm riêng, mỗi trọng số một cái. Danh sách đó luôn dài đúng bằng danh sách trọng số.',
  }),
  viet({
    ten: 'Nudging the knobs of a synthesizer¦Nhích từng núm của cây đàn điện tử',
    mo: `A synthesizer has many knobs, and a function scores how harsh the sound is. The formula is a secret. You still want to know what each knob does. So nudge one knob up a little, then down a little, divide the change by the distance, put it back, go to the next. The list of answers is the gradient, measured instead of derived.
Two knobs may be linked, for example when the same knob appears twice in the formula. You do not have to care; the measurement sees the total effect.¦Cây đàn điện tử có nhiều núm vặn, và một hàm chấm xem tiếng gắt tới mức nào. Công thức thì giữ kín. Bạn vẫn muốn biết từng núm làm gì. Vậy hãy nhích một núm lên một chút, rồi xuống một chút, lấy thay đổi chia cho quãng nhích, trả nó về, sang núm kế tiếp. Danh sách đáp số chính là gradient, đo ra chứ không cần suy ra.
Có khi một núm xuất hiện hai lần trong công thức. Bạn khỏi phải lo; phép đo thấy trọn tác động.`,
    spec: ['`f` takes a list of numbers and returns a number. `x` is the list of knob positions, at least one.¦`f` nhận một danh sách số và trả về một con số. `x` là danh sách vị trí các núm, có ít nhất một núm.',
      'For position i compute (f with x[i] + h minus f with x[i] - h) / (2h), with h = 0.0001 and all other knobs at their place.¦Với vị trí i, bạn tính (f khi x[i] + h trừ f khi x[i] - h) / (2h), với h = 0.0001 và mọi núm khác ở nguyên chỗ.',
      'Return `(gradient, strongest)`: the list of slopes, each rounded with `round(value, 4)`, and the position of the slope with the largest size without sign. On a tie take the smaller position. Compare the rounded values.¦Bạn trả `(gradient, strongest)`: danh sách độ dốc, mỗi số làm tròn bằng `round(value, 4)`, và vị trí của độ dốc có độ lớn lớn nhất khi bỏ dấu. Bằng nhau thì lấy vị trí nhỏ hơn. Bạn so các số đã làm tròn.',
      '`x` must be unchanged at the end.¦Xong việc thì `x` phải còn nguyên như cũ.'],
    ham: 'nudge_all(f, x)',
    giai: `
h = 0.0001
gradient = []
for i in range(len(x)):
    up, down = list(x), list(x)
    up[i] += h
    down[i] -= h
    gradient.append(round((f(up) - f(down)) / (2 * h), 4))
sizes = [abs(g) for g in gradient]
return gradient, sizes.index(max(sizes))`,
    ca: [['lambda v: v[0]**2 + 3*v[0]*v[1], [2.0, 1.0]', '([7.0, 6.0], 0)'], ['lambda v: 5*v[0] - 8*v[1] + v[2]*v[2], [1.0, 1.0, 3.0]', '([5.0, -8.0, 6.0], 1)', 'Knob 1 is the strongest although its slope is negative.¦Núm 1 mạnh nhất dù độ dốc của nó âm.'], ['lambda v: (v[0] + 1) * (v[0] + 2), [3.0]', '([9.0], 0)', 'The same knob appears twice, both effects add up: 5 + 4.¦Một núm xuất hiện hai lần, hai tác động cộng lại: 5 + 4.'], ['lambda v: v[0]*v[1]*v[2], [2.0, 3.0, 4.0]', '([12.0, 8.0, 6.0], 0)'],
      ['=(lambda x: (nudge_all(lambda v: 2*v[0] + 2*v[1], x), x))([1.0, 4.0])', '(([2.0, 2.0], 0), [1.0, 4.0])', 'The second part is your list x after the call. It must stay the same.¦Phần thứ hai là danh sách x của bạn sau lời gọi. Nó phải còn nguyên.']],
    sai: [['Every knob must go back before the next one moves.¦Núm nào cũng phải về chỗ cũ rồi mới nhích núm kế.', 'up, down = list(x), list(x)', 'up, down = x, list(x)'],
      ['Compare the sizes without sign.¦Bạn so độ lớn đã bỏ dấu.', 'abs(g) for g', 'g for g'],
      ['One knob at a time. Moving all of them mixes the effects.¦Mỗi lần chỉ một núm. Nhích hết cùng lúc thì các tác động lẫn vào nhau.', 'up[i] += h\n    down[i] -= h', 'up = [v + h for v in x]\n    down = [v - h for v in x]']],
    khac: `
def slope(i):
    at = lambda d: f([v + d if k == i else v for k, v in enumerate(x)])
    return round((at(1e-4) - at(-1e-4)) / 2e-4, 4)
g = [slope(i) for i in range(len(x))]
return g, max(range(len(g)), key=lambda i: (abs(g[i]), -i))`,
    goiY: 'Start from a fresh copy of x for every knob.¦Với mỗi núm, bạn bắt đầu từ một bản chép mới của x.',
    gt: 'This needs two calls of f per knob, so a million knobs cost two million calls. Backpropagation gives the same list for the price of about two calls in total. The measurement remains useful as a check on a small example.¦Cách này cần gọi f hai lần cho mỗi núm, một triệu núm là hai triệu lần gọi. Backpropagation cho ra đúng danh sách đó mà tổng cộng chỉ tốn cỡ hai lần gọi. Phép đo vẫn có ích để kiểm trên một ví dụ nhỏ.',
    mau: 'shared weights, such as one filter used at every place of a photo, also add up their slopes. A framework does it for you, handwritten code often forgets it.¦trọng số dùng chung, như một bộ lọc quét khắp tấm ảnh, cũng cộng dồn các độ dốc lại. Thư viện tự làm việc đó, còn mã viết tay thì hay quên.',
  }),
  viet({
    ten: 'A paraglider looks for the valley¦Dù lượn tìm đường xuống thung lũng',
    mo: `In thick fog a paraglider feels only the slope under the wings. The rule: go against the gradient, new position = position - step · gradient. But a step that is too long flies over the valley and lands higher on the other side.
A careful pilot therefore checks. If the new place is not lower, halve the step and try again from the old place.¦Trong sương mù dày, người bay dù lượn chỉ cảm được độ dốc dưới cánh. Luật là: đi ngược hướng gradient, vị trí mới = vị trí - bước · gradient. Nhưng bước quá dài thì bay vọt qua thung lũng rồi đáp ở chỗ cao hơn bên kia.
Phi công cẩn thận vì vậy luôn kiểm lại. Chỗ mới mà không thấp hơn thì chia đôi bước rồi thử lại từ chỗ cũ.`,
    spec: ['`f` takes a list of numbers and returns the height. `grad` takes the same list and returns the gradient as a list. `x` is the start, `step` a positive number.¦`f` nhận một danh sách số và trả về độ cao. `grad` nhận cũng danh sách đó và trả về gradient dạng danh sách. `x` là chỗ xuất phát, `step` là số dương.',
      'Try new = x - step · grad(x), number by number. If f(new) < f(x), accept it. If not, halve the step and try again from x, with at most 20 tries in total.¦Bạn thử new = x - step · grad(x), từng con số một. Nếu f(new) < f(x) thì nhận. Nếu không thì chia đôi bước và thử lại từ x, tổng cộng nhiều nhất 20 lần thử.',
      'Return `(new, used)`: the accepted position as a list of floats, and the step that was used. If no try was accepted, for example because the gradient is 0, return `(x, 0)`.¦Bạn trả `(new, used)`: vị trí được nhận dạng danh sách số thực, và bước đã dùng. Khi mọi lần thử đều hỏng, ví dụ vì gradient bằng 0, bạn trả `(x, 0)`.',
      'By hand: f = x², x = 3, gradient 6, step 0.5: new = 3 - 0.5 · 6 = 0, which is lower.¦Tính tay: f = x², x = 3, gradient 6, bước 0,5: vị trí mới = 3 - 0,5 · 6 = 0, thấp hơn thật.'],
    ham: 'glide(f, grad, x, step)',
    may: ['glide(lambda v: v[0]**2, lambda v: [2*v[0]], [3.0], 0.5)', '([0.0], 0.5)'],
    giai: `
g = grad(x)
for _ in range(20):
    new = [float(a - step * b) for a, b in zip(x, g)]
    if f(new) < f(x):
        return new, step
    step = step / 2
return x, 0`,
    ca: [['lambda v: v[0]**2, lambda v: [2*v[0]], [3.0], 0.5', '([0.0], 0.5)'], ['lambda v: v[0]**2, lambda v: [2*v[0]], [4.0], 4', '([0.0], 0.5)', 'Steps 4, 2 and 1 are all too long. With 1 you land at -4, exactly as high.¦Các bước 4, 2 và 1 đều quá dài. Với bước 1 bạn đáp ở -4, cao y như cũ.'], ['lambda v: v[0]**2 + 10*v[1]**2, lambda v: [2*v[0], 20*v[1]], [8.0, 1.0], 0.25', '([6.0, -1.5], 0.125)', 'One direction is much steeper than the other.¦Một hướng dốc hơn hướng kia rất nhiều.'], ['lambda v: v[0]**2 + 7, lambda v: [2*v[0]], [0.0], 1', '([0.0], 0)', 'Already at the bottom.¦Đã ở đáy rồi.']],
    sai: [['Go against the gradient, not along it.¦Bạn đi ngược hướng gradient, đừng đi theo nó.', 'a - step * b', 'a + step * b'],
      ['A place of the same height is no progress.¦Chỗ cao bằng cũ thì chưa phải là tiến bộ.', 'if f(new) < f(x):', 'if f(new) <= f(x):'],
      ['Check the height before you accept the step.¦Bạn kiểm độ cao rồi mới nhận bước.', 'if f(new) < f(x):', 'if True:']],
    khac: `
slope, here = list(grad(x)), f(x)
for k in range(20):
    s = step / 2**k
    there = [float(p) - s * d for p, d in zip(x, slope)]
    if here - f(there) > 0:
        return there, s
return list(x), 0`,
    goiY: 'Compute the gradient once, at the start. Only the step changes between the tries.¦Bạn tính gradient một lần lúc đầu. Giữa các lần thử chỉ có bước là đổi.',
    gt: 'The gradient gives the direction, not the right distance. For x² from 4, the step 1 jumps to -4, equally high, and would bounce forever. In the third call the steep second direction decides how long the step may be.¦Gradient cho biết hướng, còn đi bao xa thì nó không nói. Với x² xuất phát từ 4, bước 1 nhảy sang -4, cao y như cũ, và cứ thế nảy qua nảy lại mãi. Ở lời gọi thứ ba, chính hướng thứ hai rất dốc quyết định bước được dài bao nhiêu.',
    mau: 'the step is the learning rate. A loss that rises or turns into nan in the first minutes nearly always means that it is too large.¦bước chính là tốc độ học. Mất mát tăng lên hoặc thành nan trong vài phút đầu thì gần như chắc chắn là nó quá lớn.',
  }));
