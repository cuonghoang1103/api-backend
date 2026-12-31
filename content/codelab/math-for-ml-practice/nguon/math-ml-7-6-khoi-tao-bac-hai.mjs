import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-7-6-khoi-tao-bac-hai',
  doc({
    ten: 'Eight drummers, two microphones¦Tám tay trống, hai micro',
    mo: 'Eight drummers play into every microphone. If each drummer is recorded at full volume, the sum is far too loud. So the volumes are drawn at random around 0, with a spread that depends on how many drummers feed one microphone.\nA layer of a network has the same problem. fan_in is the number of inputs of a unit, fan_out the number of units that its value goes to. Two well known recipes give the variance of the random start weights: He uses 2 / fan_in, Xavier uses 2 / (fan_in + fan_out). A random generator wants the standard deviation, which is the square root of the variance.¦Tám tay trống cùng chơi vào mỗi micro. Nếu thu mỗi người ở mức to nhất thì tổng sẽ quá ồn. Vì vậy âm lượng được bốc ngẫu nhiên quanh 0, độ tản mát tuỳ theo có bao nhiêu tay trống dồn vào một micro.\nMột tầng của mạng nơ-ron cũng gặp chuyện đó. fan_in là số đầu vào của một nút, fan_out là số nút nhận giá trị của nó. Hai công thức nổi tiếng cho phương sai của trọng số ban đầu: He dùng 2 / fan_in, Xavier dùng 2 / (fan_in + fan_out). Bộ sinh số ngẫu nhiên thì cần độ lệch chuẩn, tức căn bậc hai của phương sai.',
    setup: 'fan_in, fan_out = 8, 2\nhe = 2 / fan_in\nxavier = 2 / (fan_in + fan_out)',
    hoi: ['he ** 0.5', 'xavier', 'he * fan_in / 2'], dap: ['0.5', '0.2', '1.0'],
    sai: [['0.25 is the variance. The standard deviation is its square root.¦0,25 là phương sai. Độ lệch chuẩn là căn bậc hai của nó.', 0, '0.25'], ['Xavier divides by the sum of both numbers.¦Xavier chia cho tổng của hai số.', 1, '0.25'], ['0.25 × 8 / 2.¦0,25 × 8 / 2.', 2, '0.5']],
    goiY: 'Write down the two variances first. Then answer the questions.¦Bạn ghi hai phương sai ra trước rồi mới trả lời.',
    gt: 'The last line shows why He was chosen: 8 inputs, each with variance 0.25, give a sum of 2, ReLU throws away about half of it, and 1 is left. The signal leaves the layer as strong as it came in.¦Dòng cuối cho thấy vì sao người ta chọn He: 8 đầu vào, mỗi cái có phương sai 0,25, cộng lại được 2, ReLU bỏ đi khoảng một nửa, còn đúng 1. Tín hiệu ra khỏi tầng mạnh y như lúc vào.',
    mau: '`torch.nn.init.kaiming_normal_` is the He recipe. A classic mistake is `torch.randn(...) * variance`; it must be multiplied by the standard deviation.¦`torch.nn.init.kaiming_normal_` chính là công thức He. Lỗi kinh điển là viết `torch.randn(...) * variance`; phải nhân với độ lệch chuẩn mới đúng.',
  }),
  viet({
    ten: 'A photocopy of a photocopy¦Bản photo của bản photo',
    mo: 'Copy a photo, then copy the copy, and so on. If the machine makes everything a little paler, nothing is visible after ten rounds. In a deep network the strength of the signal passes through the layers in the same way.\nTake strength 1 at the entrance. A layer with ReLU multiplies the strength by fan_in × variance / 2: all inputs are added up, each weighted with the variance of the weights, and ReLU removes one half.¦Bạn photo một tấm ảnh, rồi photo lại bản photo, cứ thế mãi. Nếu máy làm mọi thứ nhạt đi một chút thì sau mười lượt chẳng còn thấy gì. Trong mạng sâu, độ mạnh của tín hiệu cũng đi qua các tầng như thế.\nCoi độ mạnh ở đầu vào là 1. Một tầng có ReLU nhân độ mạnh với fan_in × phương sai / 2: mọi đầu vào được cộng lại, mỗi cái nhân với phương sai của trọng số, rồi ReLU bỏ đi một nửa.',
    spec: ['`widths` is a non-empty list of layer sizes. [8, 2, 6] means two layers of weights: from 8 to 2 units, then from 2 to 6. For the first one fan_in = 8 and fan_out = 2.¦`widths` là danh sách kích thước tầng, không rỗng. [8, 2, 6] nghĩa là có hai tầng trọng số: từ 8 tới 2 nút, rồi từ 2 tới 6 nút. Ở tầng đầu, fan_in = 8 và fan_out = 2.',
      "The variance depends on `rule`: `'he'` is 2 / fan_in, `'xavier'` is 2 / (fan_in + fan_out), `'torch'` is 1 / (3 × fan_in).¦Phương sai tuỳ theo `rule`: `'he'` là 2 / fan_in, `'xavier'` là 2 / (fan_in + fan_out), `'torch'` là 1 / (3 × fan_in).",
      'Return the list of strengths after each layer of weights, as floats. A single width has no layer, so the list is empty.¦Bạn trả danh sách độ mạnh sau từng tầng trọng số, kiểu số thực. Chỉ có một kích thước thì không có tầng nào nên danh sách rỗng.',
      "By hand: [8, 2] with 'xavier' has the variance 2 / 10 = 0.2, and the strength becomes 1 × 8 × 0.2 / 2 = 0.8.¦Tính tay: [8, 2] với 'xavier' có phương sai 2 / 10 = 0,2, và độ mạnh thành 1 × 8 × 0,2 / 2 = 0,8."],
    ham: 'signal_left(widths, rule)',
    giai: `
strength = 1.0
result = []
for fan_in, fan_out in zip(widths, widths[1:]):
    if rule == 'he':
        variance = 2 / fan_in
    elif rule == 'xavier':
        variance = 2 / (fan_in + fan_out)
    else:
        variance = 1 / (3 * fan_in)
    strength *= fan_in * variance / 2
    result.append(strength)
return result`,
    ca: [["[8, 2], 'xavier'", '[0.8]'], ["[8, 2, 6], 'he'", '[1.0, 1.0]', 'He was made for ReLU: the strength stays the same.¦He được thiết kế cho ReLU: độ mạnh giữ nguyên.'], ["[8, 2, 6], 'xavier'", '~[0.8, 0.2]'], ["[8, 2, 6], 'torch'", '~[0.1666666667, 0.0277777778]'],
      ["[5, 5, 5, 5], 'xavier'", '[0.5, 0.25, 0.125]', 'With equal widths Xavier loses one half in every layer.¦Khi các tầng rộng bằng nhau, Xavier mất một nửa ở mỗi tầng.'], ["[3], 'he'", '[]']],
    sai: [['fan_out is the next width, not the previous one.¦fan_out là kích thước kế tiếp, không phải kích thước trước.', 'zip(widths, widths[1:])', 'zip(widths[1:], widths)'],
      ['The strength is handed on from layer to layer.¦Độ mạnh được chuyền từ tầng này sang tầng kia.', 'strength *= fan_in', 'strength = fan_in'],
      ['ReLU removes one half.¦ReLU bỏ đi một nửa.', 'fan_in * variance / 2', 'fan_in * variance']],
    khac: `
from itertools import accumulate
from operator import mul
kept = {
    'he': lambda a, b: 1.0,
    'xavier': lambda a, b: a / (a + b),
    'torch': lambda a, b: 1 / 6,
}[rule]
factors = [kept(widths[i], widths[i + 1]) for i in range(len(widths) - 1)]
return list(accumulate(factors, mul))`,
    goiY: 'Walk over neighbouring widths in pairs: (8, 2), then (2, 6).¦Bạn duyệt từng cặp kích thước cạnh nhau: (8, 2), rồi (2, 6).',
    gt: 'A factor of 1/2 looks harmless, but after 20 layers less than one millionth is left. A good start keeps the factor close to 1, so that the last layer still hears something.¦Hệ số 1/2 trông vô hại, nhưng sau 20 tầng thì còn chưa tới một phần triệu. Khởi tạo tốt giữ hệ số gần 1 để tầng cuối vẫn còn nghe thấy tín hiệu.',
    mau: 'when a deep network does not learn at all, print the mean square of the activations of every layer in the first step. A row of shrinking numbers points to the initialisation.¦khi mạng sâu không học được gì, bạn in trung bình bình phương đầu ra của từng tầng ngay ở bước đầu. Một dãy số teo dần chỉ thẳng vào khâu khởi tạo.',
  }),
  viet({
    ten: 'One jump to the lowest station¦Một cú nhảy tới ga thấp nhất', goi: np,
    mo: 'Gradient descent walks downhill in many small steps. Newton is bolder: he also measures how the slope itself changes and jumps to the place where the slope should be 0.\nThe list g holds the slopes. The table H (the Hessian) says how much each slope changes when each position changes. The jump d solves the equations `H @ d = g`, and the new place is `w - d`.\nThere is a catch: a slope of 0 also exists on hilltops and mountain passes. The jump leads to a valley only if H bends upwards in every direction, and this is the case when all eigenvalues of H are above 0.¦Gradient descent đi xuống dốc bằng nhiều bước nhỏ. Newton táo bạo hơn: ông còn đo xem chính độ dốc thay đổi ra sao, rồi nhảy tới chỗ mà độ dốc phải bằng 0.\nDanh sách g chứa các độ dốc. Bảng H (ma trận Hessian) cho biết mỗi độ dốc thay đổi bao nhiêu khi từng vị trí thay đổi. Cú nhảy d là nghiệm của hệ `H @ d = g`, và chỗ mới là `w - d`.\nCó một điều phải coi chừng: đỉnh đồi và đèo cũng có độ dốc bằng 0. Cú nhảy chỉ dẫn tới thung lũng nếu H cong lên theo mọi hướng, tức là khi mọi trị riêng của H đều lớn hơn 0.',
    spec: ['`H` is a square symmetric table (nested list), `g` the list of slopes at `w`, and `w` the current place. H can always be solved.¦`H` là bảng vuông đối xứng (danh sách lồng nhau), `g` là danh sách độ dốc tại `w`, còn `w` là vị trí hiện tại. Hệ với H luôn giải được.',
      'Tools: `np.linalg.solve(H, g)` solves H @ d = g. `np.linalg.eigvalsh(H)` returns the eigenvalues of a symmetric table.¦Công cụ: `np.linalg.solve(H, g)` giải H @ d = g. `np.linalg.eigvalsh(H)` trả các trị riêng của một bảng đối xứng.',
      'Return `(new_w, valley)`: the new place as a list of floats, and a bool that is True when all eigenvalues of H are above 0.¦Bạn trả `(new_w, valley)`: vị trí mới dạng danh sách số thực, và một bool là True khi mọi trị riêng của H lớn hơn 0.',
      'By hand: H = [[2, 0], [0, 8]], g = [4, 8], w = [2, 1]. The jump is d = [4/2, 8/8] = [2, 1], so the new place is [0, 0].¦Tính tay: H = [[2, 0], [0, 8]], g = [4, 8], w = [2, 1]. Cú nhảy là d = [4/2, 8/8] = [2, 1], nên chỗ mới là [0, 0].'],
    ham: 'one_jump(H, g, w)',
    giai: `
import numpy as np
H = np.array(H, dtype=float)
d = np.linalg.solve(H, np.array(g, dtype=float))
new_w = np.array(w, dtype=float) - d
return new_w.tolist(), bool((np.linalg.eigvalsh(H) > 0).all())`,
    ca: [['[[2, 0], [0, 8]], [4, 8], [2, 1]', '([0.0, 0.0], True)', 'This is the oval bowl x² + 4y². Gradient descent needs many steps, Newton needs one.¦Đây là chiếc bát bầu dục x² + 4y². Gradient descent cần nhiều bước, Newton chỉ cần một.'],
      ['[[2, 1], [1, 2]], [3, 3], [5, 5]', '~([4.0, 4.0], True)'], ['[[4, 2], [2, 3]], [8, 2], [0, 0]', '~([-2.5, 1.0], True)'],
      ['[[2, 0], [0, -4]], [2, 4], [0, 0]', '([-1.0, 1.0], False)', 'One direction bends downwards. The jump lands on a saddle.¦Có một hướng cong xuống. Cú nhảy rơi vào điểm yên ngựa.'], ['[[1, 3], [3, 1]], [4, 4], [1, 1]', '~([0.0, 0.0], False)', 'All numbers of H are positive, yet it has the eigenvalue -2.¦Mọi số trong H đều dương, vậy mà nó có trị riêng -2.']],
    sai: [['Solve the equations. Dividing by the diagonal is not enough.¦Bạn phải giải hệ. Chia cho đường chéo là chưa đủ.', 'np.linalg.solve(H, np.array(g, dtype=float))', 'np.array(g, dtype=float) / np.diag(H)'],
      ['Subtract the jump.¦Bạn trừ cú nhảy đi.', 'np.array(w, dtype=float) - d', 'np.array(w, dtype=float) + d'],
      ['Look at the eigenvalues, not at the numbers in the table.¦Bạn xét trị riêng, đừng xét các số trong bảng.', '(np.linalg.eigvalsh(H) > 0).all()', '(H >= 0).all()']],
    khac: `
import numpy as np
H, g, w = (np.asarray(a, float) for a in (H, g, w))
new_w = w - np.linalg.inv(H) @ g
try:
    np.linalg.cholesky(H)  # exists only when every direction bends upwards
    valley = True
except np.linalg.LinAlgError:
    valley = False
return [float(v) for v in new_w], valley`,
    goiY: 'Check the jump: H @ d must give g again.¦Bạn kiểm cú nhảy: H @ d phải ra lại g.',
    gt: 'On a perfect bowl one jump is enough, because the bend is the same everywhere. Real losses change their bend, so the jump is only a guess, and with a negative eigenvalue it even heads for the wrong kind of flat place.¦Trên một chiếc bát hoàn hảo, một cú nhảy là đủ vì độ cong ở đâu cũng như nhau. Mất mát thật thì đổi độ cong, nên cú nhảy chỉ là một phỏng đoán, và khi có trị riêng âm thì nó còn nhắm vào nhầm loại chỗ phẳng.',
    mau: 'for a million weights H would have a million times a million numbers, so nobody stores it. L-BFGS keeps only a few recent moves and slopes and guesses the bend from them.¦với một triệu trọng số, H sẽ có một triệu nhân một triệu con số nên chẳng ai lưu nổi. L-BFGS chỉ giữ vài bước đi và độ dốc gần đây rồi đoán độ cong từ đó.',
  }),
  viet({
    ten: 'Training desk for the ticket printer¦Bàn huấn luyện cho máy in vé',
    mo: 'A ticket printer should learn how far to turn its roller for tickets of different lengths: turn = w × length. You put this chapter together in one small training loop: groups of rows, the average slope of a group, a limit for w, and a learning rate that becomes smaller.\nFor one row (x, y) the miss is w × x - y. The loss is the miss squared, and its slope is 2 × miss × x.¦Máy in vé phải học cách quay trục bao xa cho những tấm vé dài ngắn khác nhau: độ quay = w × độ dài. Bạn ghép cả chương vào một vòng huấn luyện nhỏ: chia nhóm hàng, độ dốc trung bình của nhóm, giới hạn cho w, và tốc độ học giảm dần.\nVới một hàng (x, y), độ lệch là w × x - y. Mất mát là bình phương độ lệch, còn độ dốc của nó là 2 × độ lệch × x.',
    spec: ['In every epoch go through `rows` (non-empty list of pairs) in order, in groups of `size`; the last group may be shorter. For each group: w = w - rate × average slope of the group.¦Ở mỗi epoch, bạn đi qua `rows` (danh sách cặp số không rỗng) theo thứ tự, từng nhóm `size` hàng; nhóm cuối có thể ngắn hơn. Với mỗi nhóm: w = w - rate × độ dốc trung bình của nhóm.',
      'Right after each correction bring w back into the range from -limit to limit: below -limit it becomes -limit, above limit it becomes limit.¦Ngay sau mỗi lần sửa, bạn đưa w về khoảng từ -limit tới limit: nhỏ hơn -limit thì thành -limit, lớn hơn limit thì thành limit.',
      'After each epoch, note the average loss of all rows with the current w, then halve the rate.¦Sau mỗi epoch, bạn ghi mất mát trung bình của mọi hàng với w hiện tại, rồi chia đôi rate.',
      'Return `(w, losses)`: a float and a list with one float per epoch. By hand: rows [(2, 1)], w = 3, rate = 0.25, one epoch, limit 10. Miss 5, slope 20, w = 3 - 5 = -2. The new miss is -5, so the loss is 25.¦Bạn trả `(w, losses)`: một số thực và danh sách mỗi epoch một số thực. Tính tay: rows là [(2, 1)], w = 3, rate = 0.25, một epoch, limit 10. Độ lệch 5, độ dốc 20, w = 3 - 5 = -2. Độ lệch mới là -5 nên mất mát là 25.'],
    ham: 'train_printer(rows, w, rate, size, limit, epochs)', dai: true,
    giai: `
w = float(w)
losses = []
for _ in range(epochs):
    for start in range(0, len(rows), size):
        group = rows[start:start + size]
        slope = sum(2 * (w * x - y) * x for x, y in group) / len(group)
        w -= rate * slope
        w = max(-limit, min(limit, w))
    losses.append(sum((w * x - y) ** 2 for x, y in rows) / len(rows))
    rate /= 2
return float(w), losses`,
    ca: [['[(2, 1)], 3, 0.25, 4, 10, 1', '(-2.0, [25.0])'], ['[(2, 1)], 3, 0.25, 4, 10, 3', '(0.5, [25.0, 0.0, 0.0])', 'The first rate jumps over the valley. Half of it lands exactly.¦Tốc độ đầu nhảy qua thung lũng. Một nửa của nó thì rơi đúng đáy.'],
      ['[(1, 3), (1, 5), (2, 4)], 0, 0.125, 2, 10, 2', '~(2.125, [3.3333333333, 3.03125])'], ['[(1, 2), (2, 4)], 0, 0.125, 2, 1, 2', '(1.0, [2.5, 2.5])', 'The best w is 2, but the limit stops it at 1.¦w tốt nhất là 2, nhưng giới hạn chặn nó ở 1.'],
      ['[(1, 2), (2, 4)], 0, 0.125, 1, 10, 2', '(2.0, [0.0, 0.0])'], ['[(1, 3), (1, 5), (2, 4)], 0, 0.125, 2, 10, 0', '(0.0, [])']],
    sai: [['Divide by the real size of the group.¦Bạn chia cho số hàng thật của nhóm.', '/ len(group)', '/ size'],
      ['The rate is halved after every epoch.¦Sau mỗi epoch, tốc độ giảm một nửa.', '    rate /= 2\n', ''],
      ['Keep w inside the limit.¦Bạn giữ w trong giới hạn.', 'w = max(-limit, min(limit, w))', 'w = w'],
      ['The chain rule brings in a factor x.¦Quy tắc chuỗi sinh thêm hệ số x.', '2 * (w * x - y) * x', '2 * (w * x - y)']],
    khac: `
def clamp(v):
    return sorted((-limit, v, limit))[1]
history = []
for epoch in range(epochs):
    step = rate * 0.5 ** epoch
    queue = list(rows)
    while queue:
        group, queue = queue[:size], queue[size:]
        xy = sum(x * y for x, y in group)
        xx = sum(x * x for x, y in group)
        w = clamp(w - step * 2 * (w * xx - xy) / len(group))
    misses = [w * x - y for x, y in rows]
    history.append(sum(m * m for m in misses) / len(misses))
return w * 1.0, history`,
    goiY: 'Get one epoch with one group right first. Then add the groups, the limit and the halving, one at a time.¦Bạn làm đúng một epoch với một nhóm trước. Sau đó mới thêm chia nhóm, giới hạn và chia đôi tốc độ, từng thứ một.',
    tip: 'Print w after every correction for the third test and compare it with your paper.¦Bạn in w sau mỗi lần sửa ở ca thứ ba rồi so với giấy nháp.',
    gt: 'Ten lines hold the whole chapter. The first rate may be bold because it shrinks later. The limit is a fence: w stays at its edge and the loss stops falling, which is a price you chose to pay.¦Mười dòng mã chứa cả chương. Tốc độ đầu được phép táo bạo vì về sau nó nhỏ dần. Giới hạn là hàng rào: w nằm ở mép và mất mát thôi giảm, đó là cái giá bạn đã chọn trả.',
    mau: 'a real training script has exactly these parts: data loader, optimiser step, clipping, scheduler and a loss per epoch. Only the model in the middle is larger.¦kịch bản huấn luyện thật có đúng những phần này: bộ nạp dữ liệu, bước tối ưu, chặn giới hạn, lịch giảm tốc độ và mất mát mỗi epoch. Chỉ có mô hình ở giữa là lớn hơn.',
  }));
