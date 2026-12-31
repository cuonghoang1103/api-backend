import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-6-3-chuoi-nhieu-bien',
  doc({
    ten: 'One river, two arms, one sea¦Một con sông, hai nhánh, một biển',
    mo: `A river x splits into two arms and both reach the same sea: \`a = 3·x\`, \`b = x²\`, and \`out = a·b\`. When x rises a little, the water takes both ways. So the total slope is the sum over all paths, and along one path you multiply the slopes.
Going backwards from the sea is the clever order: first how \`out\` reacts to a and b, then on to x.¦Con sông x tách làm hai nhánh và cả hai cùng đổ ra một biển: \`a = 3·x\`, \`b = x²\`, và \`out = a·b\`. Khi x dâng một chút, nước đi theo cả hai đường. Vì vậy độ dốc tổng là tổng qua mọi đường đi, còn dọc một đường thì nhân các độ dốc.
Đi ngược từ biển lên là thứ tự khôn ngoan: trước tiên xem \`out\` phản ứng với a và b ra sao, rồi mới tới x.`,
    setup: `
x = 2
a = 3 * x
b = x**2
out = a * b

d_a = b            # how out reacts to a
d_b = a            # how out reacts to b
through_a = d_a * 3
through_b = d_b * 2 * x`,
    hoi: ['(a, b, out)', '(through_a, through_b)', 'through_a + through_b'],
    dap: ['(6, 4, 24)', '(12, 24)', '36'],
    sai: [['b is 2 squared.¦b là 2 bình phương.', 0, '(6, 2, 12)'],
      ['The slope of out for a is b, and the other way around.¦Độ dốc của out theo a là b, và ngược lại.', 1, '(18, 16)'],
      ['Both arms count. Do not keep only the last one.¦Cả hai nhánh đều tính. Đừng chỉ giữ nhánh sau.', 2, '24']],
    goiY: 'First walk forward and note a, b, out. Then walk back.¦Bạn đi xuôi trước, ghi a, b, out. Sau đó mới đi ngược.',
    gt: 'Through a: 4 × 3 = 12. Through b: 6 × 4 = 24. Together 36. Check with the short formula: out = 3x³ has the slope 9x², which is 36 at x = 2.¦Qua a: 4 × 3 = 12. Qua b: 6 × 4 = 24. Cộng lại là 36. Thử lại bằng công thức gọn: out = 3x³ có độ dốc 9x², tại x = 2 là 36.',
    mau: 'frameworks add gradients that arrive at the same place. That is also why PyTorch needs zero_grad: without it, the sum continues into the next batch.¦thư viện cộng dồn các gradient cùng về một chỗ. Cũng vì thế PyTorch cần zero_grad: thiếu nó thì tổng cứ cộng tiếp sang lô sau.',
  }),
  viet({
    ten: 'Backwards through the kite workshop¦Đi ngược qua xưởng làm diều',
    mo: `The price of a kite is computed in steps from cloth x and rods y: \`u = x·y\`, \`v = x + y\`, \`price = u·v\`. The owner asks how the price reacts to each of the four numbers x, y, u, v. Do it once by hand, backwards, in the way every library does it.
Start at the end with the slope 1. Go back step by step. When two ways lead to the same number, add what arrives; never overwrite it.¦Giá một con diều được tính qua nhiều bước từ vải x và nan y: \`u = x·y\`, \`v = x + y\`, \`price = u·v\`. Chủ xưởng hỏi giá phản ứng ra sao với từng con số trong bốn số x, y, u, v. Bạn làm bằng tay một lần, đi ngược, đúng như mọi thư viện vẫn làm.
Bắt đầu ở cuối với độ dốc 1. Lùi từng bước. Khi hai đường cùng dẫn về một con số thì cộng những gì về tới, đừng ghi đè.`,
    spec: ['`x` and `y` are ints.¦`x` và `y` là số nguyên.',
      'Return `(price, slopes)`. `slopes` is a dict with the keys `u`, `v`, `x`, `y`: how fast price changes when this number moves a little.¦Bạn trả `(price, slopes)`. `slopes` là dict có các khoá `u`, `v`, `x`, `y`: price đổi nhanh cỡ nào khi con số đó nhích một chút.',
      'Backwards: the slope for u is v, the slope for v is u. x reaches the price through u (with slope y) and through v (with slope 1); y reaches it through u (with slope x) and through v (with slope 1).¦Đi ngược: độ dốc theo u là v, theo v là u. x tới được price qua u (với độ dốc y) và qua v (với độ dốc 1); y tới được price qua u (với độ dốc x) và qua v (với độ dốc 1).',
      'All results are ints.¦Mọi kết quả là số nguyên.'],
    ham: 'kite_price(x, y)', may: ['kite_price(2, 3)[0]', '30'],
    giai: `
u = x * y
v = x + y
price = u * v
slope_u = v
slope_v = u
slope_x = slope_u * y + slope_v * 1
slope_y = slope_u * x + slope_v * 1
return price, {'u': slope_u, 'v': slope_v, 'x': slope_x, 'y': slope_y}`,
    ca: [['2, 3', "(30, {'u': 5, 'v': 6, 'x': 21, 'y': 16})", 'For x: 5 × 3 through u plus 6 × 1 through v.¦Với x: 5 × 3 qua u cộng 6 × 1 qua v.'], ['1, 0', "(0, {'u': 1, 'v': 0, 'x': 0, 'y': 1})", 'The price is 0 and still reacts to y.¦Giá bằng 0 mà vẫn phản ứng với y.'], ['4, -1', "(-12, {'u': 3, 'v': -4, 'x': -7, 'y': 8})"], ['5, 5', "(250, {'u': 10, 'v': 25, 'x': 75, 'y': 75})"]],
    sai: [['Both ways count. Add them.¦Cả hai đường đều tính. Bạn cộng lại.', 'slope_x = slope_u * y + slope_v * 1', 'slope_x = slope_u * y\nslope_x = slope_v * 1'],
      ['price = u·v, so the slope for u is v, not u.¦price = u·v nên độ dốc theo u là v, đừng lấy u.', 'slope_u = v\nslope_v = u', 'slope_u = u\nslope_v = v'],
      ['u reacts to x with the slope y, not x.¦u phản ứng với x theo độ dốc y, đừng lấy x.', 'slope_u * y + slope_v * 1', 'slope_u * x + slope_v * 1']],
    khac: `
total = {'u': 0, 'v': 0, 'x': 0, 'y': 0}
u, v = x * y, x + y
total['u'] += v
total['v'] += u
for name, through_u in (('x', y), ('y', x)):
    total[name] += total['u'] * through_u
    total[name] += total['v']
return u * v, total`,
    goiY: 'Write the forward lines first. Then read them from the last one to the first.¦Bạn viết các dòng đi xuôi trước. Sau đó đọc chúng từ dòng cuối lên dòng đầu.',
    tip: 'Compare with the central difference of price = x·y·(x + y).¦Bạn so với sai phân trung tâm của price = x·y·(x + y).',
    gt: 'One walk backwards gives all four slopes, because the work for u and v is reused for x and y. Going forwards you would need a separate walk for every input. With one output and a million inputs, backwards is the only sensible order.¦Một lượt đi ngược cho cả bốn độ dốc, vì công tính cho u và v được dùng lại cho x và y. Đi xuôi thì mỗi đầu vào cần một lượt riêng. Khi có một đầu ra mà cả triệu đầu vào, đi ngược là thứ tự hợp lý duy nhất.',
    mau: 'loss.backward() does this walk over a recorded list of steps. Each step only has to know its own small slopes.¦loss.backward() đi đúng lượt này trên danh sách các bước đã ghi lại. Mỗi bước chỉ cần biết các độ dốc nhỏ của riêng nó.',
  }),
  viet({
    ten: 'Whose fault is the noise?¦Tiếng ồn là do đâu?',
    mo: `Sound passes through several filter boxes, one after the other. At the end you know for each output how much it bothers the listener, a list \`e\`. Now send this blame back through the boxes until it reaches the inputs.
Every box has a Jacobian J: row i is output i, column j is input j. The blame of input j collects from all outputs it touches: \`Σ over i of J[i][j]·e[i]\`. That is "J flipped, times e".¦Âm thanh đi qua nhiều hộp lọc nối tiếp nhau. Ở cuối, bạn biết từng đầu ra làm người nghe khó chịu bao nhiêu, một danh sách \`e\`. Giờ hãy gửi phần lỗi này ngược qua các hộp cho tới khi về tới đầu vào.
Mỗi hộp có một Jacobian J: hàng i là đầu ra i, cột j là đầu vào j. Lỗi của đầu vào j gom từ mọi đầu ra mà nó chạm tới: \`Σ theo i của J[i][j]·e[i]\`, trong đó Σ là cộng dồn. Đó là "J lật lại, nhân với e".`,
    spec: ['`boxes` is a list of Jacobians in the order in which the sound passes them. Each is a list of rows of ints. The outputs of one box are the inputs of the next.¦`boxes` là danh sách các Jacobian theo thứ tự âm thanh đi qua. Mỗi cái là danh sách các hàng số nguyên. Đầu ra của hộp này là đầu vào của hộp kế.',
      '`e` is a list of ints, one per output of the last box.¦`e` là danh sách số nguyên, mỗi đầu ra của hộp cuối một con số.',
      'Go from the last box to the first. For each box: new e[j] = Σ over i of J[i][j] · e[i].¦Bạn đi từ hộp cuối về hộp đầu. Với mỗi hộp: e[j] mới = Σ theo i của J[i][j] · e[i].',
      'Return the list of all blames, starting with e itself, then after the last box, and so on up to the inputs of the first box. No boxes gives `[e]`.¦Bạn trả danh sách mọi phần lỗi, bắt đầu bằng chính e, rồi sau hộp cuối, cứ thế cho tới đầu vào của hộp đầu. Không có hộp nào thì trả `[e]`.'],
    ham: 'send_back(boxes, e)',
    giai: `
trail = [e]
for J in reversed(boxes):
    e = [sum(J[i][j] * e[i] for i in range(len(J))) for j in range(len(J[0]))]
    trail.append(e)
return trail`,
    ca: [['[[[2, 0, 1], [0, 3, 1]]], [1, 10]', '[[1, 10], [2, 30, 11]]', 'Input 2 touches both outputs: 1 × 1 + 1 × 10.¦Đầu vào 2 chạm cả hai đầu ra: 1 × 1 + 1 × 10.'], ['[[[1, 2], [0, 1]], [[3, 0], [1, 1]]], [1, 2]', '[[1, 2], [5, 2], [5, 12]]', 'The second box comes first on the way back.¦Trên đường về, hộp thứ hai được đi qua trước.'], ['[[[1], [2], [3]], [[1, 0, 1]]], [4]', '[[4], [4, 0, 4], [16]]', 'The sizes change from 1 to 3 and back to 1.¦Kích thước đi từ 1 sang 3 rồi về 1.'], ['[], [7]', '[[7]]']],
    sai: [['Going back uses the columns of J, that is J flipped.¦Đường về dùng các cột của J, tức J đã lật.', 'J[i][j] * e[i] for i in range(len(J))) for j in range(len(J[0]))', 'a * b for a, b in zip(row, e)) for row in J'],
      ['Walk from the last box to the first.¦Bạn đi từ hộp cuối về hộp đầu.', 'reversed(boxes)', 'boxes'],
      ['Blame that arrives by several ways is added, not overwritten.¦Lỗi về theo nhiều đường thì cộng lại, đừng ghi đè.', 'sum(J[i][j] * e[i] for i in range(len(J)))', '[J[i][j] * e[i] for i in range(len(J))][-1]']],
    khac: `
if not boxes:
    return [list(e)]
flipped = [list(zip(*J)) for J in boxes]
trail = [list(e)]
while flipped:
    J_t = flipped.pop()
    trail.append([sum(a * b for a, b in zip(column, trail[-1])) for column in J_t])
return trail`,
    goiY: 'Do one box on paper. Your new list must be as long as the number of columns of J.¦Bạn làm một hộp trên giấy. Danh sách mới phải dài bằng số cột của J.',
    gt: 'The sizes guide you: a box with 2 outputs and 3 inputs turns 2 blames into 3. Only a vector travels back, never a product of two big tables. That keeps the cost of the way back close to the cost of the way forward.¦Kích thước dẫn đường cho bạn: hộp có 2 đầu ra và 3 đầu vào biến 2 phần lỗi thành 3. Đi về chỉ có một vector, không bao giờ phải nhân hai bảng lớn với nhau. Nhờ vậy lượt về chỉ tốn xấp xỉ lượt đi.',
    mau: 'this list of vectors is what backpropagation computes for the outputs of every layer. The slopes of the weights are made from it in one more small step.¦danh sách vector này chính là thứ backpropagation tính ra cho đầu ra của từng tầng. Độ dốc của trọng số được làm ra từ nó bằng thêm một bước nhỏ.',
  }));
