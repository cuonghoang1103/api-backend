import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-6-4-backprop-tay',
  doc({
    ten: 'Two helpers decide about a drawbridge¦Hai người giúp việc trên cầu kéo',
    mo: `Two helpers watch a drawbridge. Each one mixes the two measurements \`x\` in his own way and calls out a number, but never a negative one: that is a ReLU, \`max(0, z)\`. The bridge keeper weighs both calls with \`v\` and gets the answer \`out\`.
The answer should have been \`y\`. How much blame, written δ ("delta"), goes back to each helper? It is error × his weight in v × slope of his ReLU. The slope is 1 if he called out something and 0 if he stayed silent.¦Hai người giúp việc trông một cây cầu kéo. Mỗi người trộn hai số đo \`x\` theo cách riêng rồi hô một con số, nhưng không bao giờ hô số âm: đó là ReLU, \`max(0, z)\`. Người giữ cầu cân hai tiếng hô bằng \`v\` rồi ra đáp số \`out\`.
Đáp số đáng lẽ phải là \`y\`. Mỗi người giúp việc nhận về bao nhiêu phần lỗi, viết là δ (đọc là "đen-ta")? Nó bằng sai lệch × trọng số của người đó trong v × độ dốc ReLU của người đó. Độ dốc là 1 nếu người ấy có hô, là 0 nếu im lặng.`,
    setup: `
x = [1, 2]
W = [[1, 1],
     [-1, 0]]
v = [2, 5]
y = 4

z = [row[0]*x[0] + row[1]*x[1] for row in W]
h = [max(0, k) for k in z]
out = v[0]*h[0] + v[1]*h[1]
error = out - y
delta = [error * v[i] * (1 if z[i] > 0 else 0) for i in range(2)]`,
    hoi: ['(z, h)', '(out, error)', 'delta'],
    dap: ['([3, -1], [3, 0])', '(6, 2)', '[4, 0]'],
    sai: [['ReLU turns -1 into 0 and leaves 3 alone.¦ReLU biến -1 thành 0 và giữ nguyên số 3.', 0, '([3, -1], [3, -1])'],
      ['2 × 3 + 5 × 0 = 6, and 6 - 4 = 2.¦2 × 3 + 5 × 0 = 6, và 6 - 4 = 2.', 1, '(6, -2)'],
      ['The silent helper gets no blame, although his weight 5 is large.¦Người im lặng không nhận lỗi nào, dù trọng số 5 của anh ta lớn.', 2, '[4, 10]']],
    goiY: 'Go down line by line and write the numbers beside the code.¦Bạn đi từng dòng xuống và ghi các con số cạnh dòng mã.',
    gt: 'Helper 1 called out 3 and shares the blame: 2 × 2 × 1 = 4. Helper 2 was silent, so changing him a little changes nothing, and his δ is 0.¦Người thứ nhất hô số 3 nên có phần lỗi: 2 × 2 × 1 = 4. Người thứ hai im lặng, nên chỉnh anh ta một chút cũng chẳng đổi gì, và δ của anh ta bằng 0.',
    mau: 'these ten lines are a complete network with one hidden layer. Bigger networks have more helpers and more rows of them, the rule for δ stays the same.¦mười dòng này là một mạng hoàn chỉnh có một tầng ẩn. Mạng lớn hơn có nhiều người giúp việc hơn và nhiều hàng người hơn, còn luật tính δ thì vẫn vậy.',
  }),
  viet({
    ten: 'Pulling the strings of a puppet¦Giật dây con rối',
    mo: `A puppet has some strings (the inputs \`x\`), a few joints inside, and one hand whose height you control. Forward: every joint i computes \`z[i] = W[i]·x + b[i]\` and passes on \`h[i] = max(0, z[i])\`; the hand stands at \`out = v·h\`. The dot between two lists means: multiply matching numbers and add. The hand should be at height y.
Backward: error \`e = out - y\`; the blame of joint i is \`δ[i] = e·v[i]\` when z[i] > 0, else 0. Then every slope is "blame × what came in".¦Con rối có vài sợi dây (đầu vào \`x\`), vài khớp bên trong, và một bàn tay mà bạn điều khiển độ cao. Đi xuôi: khớp i tính \`z[i] = W[i]·x + b[i]\` rồi chuyển đi \`h[i] = max(0, z[i])\`; bàn tay nằm ở \`out = v·h\`. Dấu chấm giữa hai danh sách nghĩa là: nhân các số cùng vị trí rồi cộng. Bàn tay đáng lẽ phải ở độ cao y.
Đi ngược: sai lệch \`e = out - y\`; phần lỗi của khớp i là \`δ[i] = e·v[i]\` khi z[i] > 0, ngược lại là 0. Sau đó độ dốc nào cũng là "phần lỗi × thứ đã đi vào".`,
    spec: ['`x` is a list of d numbers. `W` has m rows with d numbers, `b` and `v` have m numbers, `y` is a number. The data in the tests are ints.¦`x` là danh sách d con số. `W` có m hàng, mỗi hàng d số, `b` và `v` có m số, `y` là một số. Dữ liệu trong bộ chấm là số nguyên.',
      'loss = e² / 2 (a float).¦loss = e² / 2 (số thực).',
      'dW[i][j] = δ[i]·x[j], db[i] = δ[i], dv[i] = e·h[i].¦dW[i][j] = δ[i]·x[j], db[i] = δ[i], dv[i] = e·h[i].',
      'Return `(loss, dW, db, dv)`; dW as a list of m rows, db and dv as lists.¦Bạn trả `(loss, dW, db, dv)`; dW là danh sách m hàng, db và dv là danh sách.',
      'By hand: x = [1, 2], W = [[1, 1]], b = [0], v = [2], y = 4: h = 3, out = 6, e = 2, loss 2.0, δ = 4, dW = [[4, 8]], db = [4], dv = [6].¦Tính tay: x = [1, 2], W = [[1, 1]], b = [0], v = [2], y = 4: h = 3, out = 6, e = 2, loss bằng 2.0, δ = 4, dW = [[4, 8]], db = [4], dv = [6].'],
    ham: 'puppet_slopes(x, W, b, v, y)', dai: true,
    giai: `
def dot(p, q):
    return sum(s * t for s, t in zip(p, q))
z = [dot(row, x) + shift for row, shift in zip(W, b)]
h = [max(0, k) for k in z]
e = dot(v, h) - y
delta = [e * v[i] if z[i] > 0 else 0 for i in range(len(z))]
dW = [[d * s for s in x] for d in delta]
dv = [e * k for k in h]
return e * e / 2, dW, delta, dv`,
    ca: [['[1, 2], [[1, 1]], [0], [2], 4', '(2.0, [[4, 8]], [4], [6])'], ['[1, 2], [[1, 1], [-1, 0]], [0, 0], [2, 5], 4', '(2.0, [[4, 8], [0, 0]], [4, 0], [6, 0])', 'Joint 1 is silent, so all its slopes are 0.¦Khớp 1 im lặng nên mọi độ dốc của nó bằng 0.'], ['[3, 0, 1], [[1, 5, -1], [0, 1, 2]], [1, 1], [2, -1], 7', '(8.0, [[-24, 0, -8], [12, 0, 4]], [-8, 4], [-12, -12])', 'A string that is 0 leaves its column at 0.¦Sợi dây bằng 0 thì cả cột của nó bằng 0.'], ['[2], [[3]], [-1], [4], 20', '(0.0, [[0]], [0], [0])', 'A perfect hand needs no correction.¦Tay đã đúng chỗ thì không cần chỉnh gì.']],
    sai: [['A silent joint gets no blame.¦Khớp im lặng không nhận lỗi.', 'e * v[i] if z[i] > 0 else 0', 'e * v[i]'],
      ['The slope of W uses the input x, not the output h.¦Độ dốc của W dùng đầu vào x, đừng dùng đầu ra h.', '[[d * s for s in x] for d in delta]', '[[d * s for s in h] for d in delta]'],
      ['The error is out - y. Turning it around flips every slope.¦Sai lệch là out - y. Lấy ngược lại thì mọi độ dốc đổi dấu.', 'e = dot(v, h) - y', 'e = y - dot(v, h)'],
      ['The blame must pass through v.¦Phần lỗi phải đi qua v.', 'e * v[i] if z[i] > 0', 'e if z[i] > 0']],
    khac: `
m, d = len(W), len(x)
z = [sum(W[i][j] * x[j] for j in range(d)) + b[i] for i in range(m)]
out = sum(v[i] * z[i] for i in range(m) if z[i] > 0)
e = out - y
dW, db, dv = [[0] * d for _ in range(m)], [0] * m, [0] * m
for i in range(m):
    if z[i] > 0:
        db[i] = e * v[i]
        dv[i] = e * z[i]
        for j in range(d):
            dW[i][j] = db[i] * x[j]
return e**2 / 2, dW, db, dv`,
    goiY: 'Print z, h, out, e and δ and compare with the worked example before you build dW.¦Bạn in z, h, out, e và δ rồi so với ví dụ tính tay, sau đó mới dựng dW.',
    tip: 'dW must have exactly the shape of W. Check that first.¦dW phải có đúng shape của W. Bạn kiểm điều đó trước tiên.',
    gt: 'The table dW is made of two lists only: blame per joint times input per string. This is the outer product δ·xᵀ. If a slope looks doubtful, measure it with the central difference from lesson 5.2.¦Bảng dW chỉ được làm từ hai danh sách: lỗi của từng khớp nhân với đầu vào của từng sợi dây. Đó là tích ngoài δ·xᵀ. Thấy độ dốc nào đáng ngờ thì bạn đo lại bằng sai phân trung tâm ở bài 5.2.',
    mau: 'nn.Linear in PyTorch does precisely this in its backward pass, with a whole batch of examples at once. x and z are kept from the forward pass, that is why training needs more memory than using the model.¦nn.Linear trong PyTorch làm đúng như vậy ở lượt đi ngược, với cả một lô ví dụ cùng lúc. x và z được giữ lại từ lượt đi xuôi, vì thế huấn luyện tốn bộ nhớ hơn lúc dùng mô hình.',
  }),
  viet({
    ten: 'Museum guards who never wake up¦Những người gác bảo tàng ngủ mãi', goi: np,
    mo: `Each hidden neuron is like a museum guard: for every visitor it computes \`z\` and reacts only if z > 0. A guard who reacts to nobody in the whole batch is called dead: his slopes are 0 for every visitor, so training never changes him.
A step that was too large often pushes the shift b far below 0, and whole rows of guards fall asleep. You write the inspection, with one matrix multiplication for all visitors and all guards.¦Mỗi nơ-ron ẩn giống một người gác bảo tàng: với từng khách, nó tính \`z\` và chỉ phản ứng khi z > 0. Người gác không phản ứng với ai trong cả lô thì gọi là nơ-ron chết: độ dốc của nó bằng 0 với mọi khách nên huấn luyện không bao giờ chỉnh được nó.
Một bước quá lớn thường đẩy phần cộng thêm b xuống rất thấp, và cả dãy người gác cùng ngủ. Bạn viết phần kiểm tra, chỉ dùng một phép nhân ma trận cho mọi khách và mọi người gác.`,
    spec: ['`X` has one row per visitor and d columns. `W` has one row per guard and d columns. `b` has one number per guard. All are nested lists or lists of numbers.¦`X` có mỗi khách một hàng và d cột. `W` có mỗi người gác một hàng và d cột. `b` có mỗi người gác một con số. Tất cả là danh sách số hoặc danh sách lồng nhau.',
      'z for visitor n and guard i is Σ over j of X[n][j]·W[i][j], plus b[i]. The guard reacts when z > 0.¦z của khách n với người gác i là Σ theo j của X[n][j]·W[i][j], cộng b[i]. Người gác phản ứng khi z > 0.',
      'Return `(dead, share)`. `dead` is the list of guard numbers (from 0, ints) that react to no visitor. `share` is a list with the fraction of visitors each guard reacts to, as floats.¦Bạn trả `(dead, share)`. `dead` là danh sách số thứ tự người gác (đếm từ 0, số nguyên) không phản ứng với khách nào. `share` là danh sách phần khách mà từng người gác phản ứng, kiểu số thực.'],
    ham: 'sleeping_guards(X, W, b)',
    giai: `
import numpy as np
X, W, b = np.array(X, dtype=float), np.array(W, dtype=float), np.array(b, dtype=float)
awake = X @ W.T + b > 0
share = awake.mean(axis=0)
return np.flatnonzero(share == 0).tolist(), share.tolist()`,
    ca: [['[[1, 2], [3, -1], [0, 1], [-2, 0]], [[1, 0], [0, 1], [1, 1]], [0, 0, -9]', '([2], [0.5, 0.5, 0.0])', 'Guard 2 has a shift of -9 and sleeps through everything.¦Người gác 2 có phần cộng thêm -9 nên ngủ suốt.'], ['[[1, 1], [2, 2]], [[1, 0], [0, -1]], [0, 0]', '([1], [1.0, 0.0])'], ['[[0, 0], [1, 0]], [[1, 0], [-1, 0]], [0, 0]', '([1], [0.5, 0.0])', 'z = 0 is not a reaction.¦z = 0 thì chưa phải là phản ứng.'], ['[[1, 3]], [[1, -2], [2, 0], [0, 1]], [0, -1, 2]', '([0], [0.0, 1.0, 1.0])']],
    sai: [['Add the shift b before you look at the sign.¦Bạn cộng b rồi mới xét dấu.', 'X @ W.T + b > 0', 'X @ W.T > 0'],
      ['z = 0 does not count as a reaction.¦z = 0 thì chưa tính là phản ứng.', 'X @ W.T + b > 0', 'X @ W.T + b >= 0'],
      ['A guard is dead if he sleeps for all visitors, not just for one.¦Người gác là chết khi ngủ với mọi khách, đừng tính khi chỉ ngủ với một khách.', 'share == 0', 'share < 1'],
      ['Average over the visitors, one number per guard.¦Bạn lấy trung bình theo khách, mỗi người gác một con số.', 'awake.mean(axis=0)', 'awake.mean(axis=1)']],
    khac: `
import numpy as np
z = np.einsum('nj,ij->ni', np.array(X, float), np.array(W, float)) + np.array(b, float)
counts = [int((column > 0).sum()) for column in z.T]
return [i for i, c in enumerate(counts) if c == 0], [c / len(X) for c in counts]`,
    goiY: 'Write the shapes: X is visitors × d, W is guards × d. Which one must be flipped?¦Bạn viết shape ra: X là khách × d, W là người gác × d. Phải lật cái nào?',
    gt: 'X @ W.T has one row per visitor and one column per guard, the shift is added to every row. A dead neuron is not a wrong neuron. It just gets no message any more, because every blame is multiplied by the slope 0.¦X @ W.T có mỗi khách một hàng, mỗi người gác một cột, phần cộng thêm được cộng vào từng hàng. Nơ-ron chết không hẳn là nơ-ron sai. Nó chỉ không nhận được tin gì nữa, vì phần lỗi nào cũng bị nhân với độ dốc 0.',
    mau: 'dashboards for training often show this share per layer. A lower learning rate, better starting weights or a leaky ReLU keep the number of dead neurons small.¦bảng theo dõi huấn luyện thường hiện tỷ lệ này cho từng tầng. Tốc độ học thấp hơn, trọng số ban đầu tốt hơn hoặc leaky ReLU giúp số nơ-ron chết ít đi.',
  }),
  viet({
    ten: 'The robot archer corrects its aim¦Robot bắn cung chỉnh lại đường ngắm',
    mo: `A robot archer has one inner unit with a ReLU. From distance x it computes \`z = w·x + b\`, \`h = max(0, z)\` and the bow angle \`out = v·h\`. The right angle would be y. You build one full training step: forward, backward, correct, and check whether it helped.
There is one classic trap. All corrections must use the old numbers. If you change v first and then compute the blame for w with the new v, you walk in a direction nobody calculated.¦Robot bắn cung có một nơ-ron bên trong dùng ReLU. Từ khoảng cách x, nó tính \`z = w·x + b\`, \`h = max(0, z)\` và góc cung \`out = v·h\`. Góc đúng phải là y. Bạn dựng trọn một bước huấn luyện: đi xuôi, đi ngược, chỉnh, rồi kiểm xem có khá hơn không.
Có một cái bẫy kinh điển. Mọi chỗ chỉnh phải dùng các con số cũ. Nếu bạn sửa v trước rồi mới tính phần lỗi của w bằng v mới, thì bạn đang đi theo một hướng mà không ai tính ra cả.`,
    spec: ["`p` is a dict with the numbers `'w'`, `'b'`, `'v'`. `x`, `y` and `rate` (the learning rate) are numbers. Leave `p` unchanged.¦`p` là dict chứa các số `'w'`, `'b'`, `'v'`. `x`, `y` và `rate` (tốc độ học) là các con số. Bạn đừng sửa `p`.",
      'The loss of a set of numbers is (out - y)² / 2.¦Mất mát của một bộ số là (out - y)² / 2.',
      'With e = out - y and δ = e·v when z > 0, else 0: the slopes are dw = δ·x, db = δ, dv = e·h. New number = old number - rate · slope, for w, b and v together, all from the old numbers.¦Với e = out - y và δ = e·v khi z > 0, ngược lại là 0: các độ dốc là dw = δ·x, db = δ, dv = e·h. Số mới = số cũ - rate · độ dốc, chỉnh w, b và v cùng lúc, tất cả tính từ số cũ.',
      "Return `(new, before, after)`: a dict with the new `'w'`, `'b'`, `'v'`, and the loss with the old and with the new numbers. All values are floats.¦Bạn trả `(new, before, after)`: dict chứa `'w'`, `'b'`, `'v'` mới, rồi mất mát ứng với bộ số cũ và với bộ số mới. Mọi giá trị là số thực."],
    ham: 'archer_step(p, x, y, rate)', dai: true, may: ["archer_step({'w': 1, 'b': 0, 'v': 2}, 2, 6, 0.125)[0]", "{'w': 2.0, 'b': 0.5, 'v': 2.5}"],
    giai: `
def forward(q):
    z = q['w'] * x + q['b']
    h = max(0, z)
    return z, h, q['v'] * h
def loss(q):
    return float((forward(q)[2] - y)**2 / 2)
z, h, out = forward(p)
e = out - y
delta = e * p['v'] if z > 0 else 0
slopes = {'w': delta * x, 'b': delta, 'v': e * h}
new = {name: float(p[name] - rate * slopes[name]) for name in ('w', 'b', 'v')}
return new, loss(p), loss(new)`,
    ca: [["{'w': 1, 'b': 0, 'v': 2}, 2, 6, 0.125", "({'w': 2.0, 'b': 0.5, 'v': 2.5}, 2.0, 13.78125)", 'All new numbers are right, yet the loss rises: this rate is too large.¦Các số mới đều đúng, vậy mà mất mát tăng: tốc độ học này quá lớn.'], ["{'w': 1, 'b': 0, 'v': 2}, 2, 6, 0.03125", "({'w': 1.25, 'b': 0.125, 'v': 2.125}, 2.0, 0.0889892578125)", 'The same start with a smaller rate gets close to the target.¦Cùng xuất phát đó, tốc độ nhỏ hơn thì tới gần đích.'], ["{'w': -1, 'b': 0, 'v': 2}, 3, 6, 0.5", "({'w': -1.0, 'b': 0.0, 'v': 2.0}, 18.0, 18.0)", 'z is negative, so nothing can be learned from this example.¦z âm nên ví dụ này không dạy được gì.'], ["{'w': 1, 'b': 1, 'v': 1}, 1, 2, 0.25", "({'w': 1.0, 'b': 1.0, 'v': 1.0}, 0.0, 0.0)"],
      ["=(lambda p: (archer_step(p, 2, 6, 0.125)[0], p))({'w': 1, 'b': 0, 'v': 2})", "({'w': 2.0, 'b': 0.5, 'v': 2.5}, {'w': 1, 'b': 0, 'v': 2})", 'The second part is your dict p after the call. It must stay the same.¦Phần thứ hai là dict p của bạn sau lời gọi. Nó phải còn nguyên.']],
    sai: [['Compute every slope from the old numbers first, then correct.¦Bạn tính mọi độ dốc từ số cũ trước rồi mới chỉnh.', "delta = e * p['v'] if z > 0 else 0", "delta = e * (p['v'] - rate * e * h) if z > 0 else 0"],
      ['Go against the slope: subtract.¦Bạn đi ngược độ dốc, tức là trừ.', 'p[name] - rate', 'p[name] + rate'],
      ['Do not write into p. The caller still needs it.¦Bạn đừng ghi vào p. Người gọi vẫn còn cần nó.', 'return new, loss(p), loss(new)', 'before = loss(p)\np.update(new)\nreturn new, before, loss(p)'],
      ['A silent unit gets no blame.¦Nơ-ron im lặng không nhận lỗi.', "e * p['v'] if z > 0 else 0", "e * p['v']"]],
    khac: `
w, b, v = p['w'], p['b'], p['v']
half = lambda w, b, v: (v * max(0.0, w * x + b) - y)**2 / 2
z = w * x + b
on = 1.0 if z > 0 else 0.0
e = v * z * on - y
w2, b2, v2 = w - rate * e * v * on * x, b - rate * e * v * on, v - rate * e * z * on
return {'w': float(w2), 'b': float(b2), 'v': float(v2)}, float(half(w, b, v)), float(half(w2, b2, v2))`,
    goiY: 'Write a small forward function. You need it twice, for the old and for the new numbers.¦Bạn viết một hàm đi xuôi nhỏ. Bạn cần nó hai lần, cho bộ số cũ và bộ số mới.',
    tip: 'Do the first call on paper: out = 4, e = -2, δ = -4.¦Bạn làm lời gọi đầu trên giấy: out = 4, e = -2, δ = -4.',
    gt: 'The slopes promise less loss only for small steps. With rate 0.125 the archer shoots far over the target, with 0.03125 the loss falls from 2 to about 0.1. Repeating this step over many examples is training, nothing else is hidden behind the word.¦Độ dốc chỉ hứa giảm mất mát với bước nhỏ. Với tốc độ 0,125 robot bắn vọt quá đích, với 0,03125 thì mất mát giảm từ 2 còn khoảng 0,1. Lặp bước này trên nhiều ví dụ chính là huấn luyện, sau chữ đó không giấu thêm gì nữa.',
    mau: 'optimizer.step() corrects all weights at once after backward() has finished, exactly for the reason of this trap. Watching the loss before and after is the first thing to do when training behaves strangely.¦optimizer.step() chỉnh mọi trọng số cùng lúc sau khi backward() đã xong, chính vì cái bẫy này. Nhìn mất mát trước và sau là việc đầu tiên nên làm khi huấn luyện có gì lạ.',
  }));
