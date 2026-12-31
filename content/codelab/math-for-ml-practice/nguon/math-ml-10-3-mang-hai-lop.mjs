import { modun, doc, viet, np } from './_mml.mjs';

const MANG_EN = 'X holds one row per card. The hidden workers first compute `Z = X @ W + b`: one column of W per worker, plus his own offset in b. Then every negative report is replaced by 0: `H = max(Z, 0)`, called ReLU. At last the reports are added up with the weights v: `s = H @ v + c`.';
const MANG_VI = 'X chứa mỗi tấm thẻ một hàng. Các nút ẩn trước hết tính `Z = X @ W + b`: mỗi nút ứng với một cột của W, cộng thêm phần riêng của nó trong b. Sau đó mọi báo cáo âm bị thay bằng 0: `H = max(Z, 0)`, gọi là ReLU. Cuối cùng cộng các báo cáo lại theo trọng số v: `s = H @ v + c`.';

export default modun('math-ml-10-3-mang-hai-lop',
  doc({
    ten: 'Three stagehands and one curtain¦Ba người kéo màn sân khấu',
    mo: 'Three stagehands decide together how far the curtain opens. Each one works out a number. If it is negative, he stays silent and reports 0. This is ReLU. The director adds up the reports, each multiplied by her trust in that person.\nThe curtain opened too far by 2 (`error = 2`). Whose number should be corrected, and how much? The blame of a stagehand is error × trust, but somebody who stayed silent gets 0: changing his number a little would still give the report 0.¦Ba người kéo màn cùng quyết định màn mở rộng bao nhiêu. Mỗi người tính ra một con số. Nếu số đó âm, người ấy im lặng và báo 0. Đó là ReLU. Đạo diễn cộng các báo cáo lại, mỗi báo cáo nhân với mức tin tưởng dành cho người đó.\nMàn mở quá tay 2 đơn vị (`error = 2`). Phải sửa con số của ai, sửa bao nhiêu? Phần trách nhiệm của một người là error × mức tin tưởng, nhưng ai đã im lặng thì nhận 0: con số của người đó có đổi chút ít thì báo cáo vẫn là 0.',
    setup: 'numbers = [3, -1, 2]\ntrust = [1, 5, -2]\nerror = 2\n\nreports = [max(n, 0) for n in numbers]\nblame = [error * t if n > 0 else 0 for n, t in zip(numbers, trust)]',
    hoi: ['reports', 'sum(r * t for r, t in zip(reports, trust))', 'blame'], dap: ['[3, 0, 2]', '-1', '[2, 0, -4]'],
    sai: [['Only the negative number becomes 0.¦Chỉ số âm mới thành 0.', 0, '[3, -1, 2]'], ['3 × 1 + 0 × 5 + 2 × (-2).¦3 × 1 + 0 × 5 + 2 × (-2).', 1, '-6'], ['The second one was silent, so his trust of 5 does not matter.¦Người thứ hai im lặng nên mức tin tưởng 5 không có tác dụng.', 2, '[2, 10, -4]']],
    goiY: 'Finish the forward way (numbers, reports, sum) before you think about the blame.¦Bạn đi hết chiều xuôi (con số, báo cáo, tổng) rồi mới nghĩ tới trách nhiệm.',
    gt: 'The third stagehand gets a negative blame: the director trusts him with -2, so a larger number from him closes the curtain. To open less, his number should even grow. The signs do all the work.¦Người thứ ba nhận trách nhiệm âm: đạo diễn đặt cho anh mức tin -2, nên anh nói số lớn hơn thì màn khép lại. Muốn mở ít đi thì số của anh còn phải tăng. Dấu cộng trừ lo hết mọi việc.',
    mau: 'the test `n > 0` is the gate of ReLU in the backward pass. Forgetting it is a classic mistake, because the training still runs, only worse.¦phép thử `n > 0` là chiếc cổng của ReLU ở lượt ngược. Quên nó là lỗi kinh điển, vì huấn luyện vẫn chạy, chỉ là kém đi.',
  }),
  viet({
    ten: 'Reading damaged postcodes, the way forward¦Đọc mã bưu chính bị nhoè, chiều xuôi', goi: np,
    mo: `A sorting machine decides whether a smudged sign is the letter A (label 1) or not (label 0). It is a network with one hidden layer.
${MANG_EN}
The raw score s is turned into a loss with the safe formula \`log(1 + e^s) - y × s\`. numpy computes the first part without overflow: \`np.logaddexp(0, s)\`.¦Máy phân thư phải quyết định một ký tự bị nhoè có phải chữ A không (nhãn 1) hay không phải (nhãn 0). Đó là một mạng có một tầng ẩn.
${MANG_VI}
Điểm thô s được đổi thành mất mát bằng công thức an toàn \`log(1 + e^s) - y × s\`. numpy tính phần đầu mà không bị tràn số: \`np.logaddexp(0, s)\`.`,
    spec: ['`X` (cards × inputs) and `W` (inputs × workers) are nested lists. `y` has one label per card, `b` and `v` one number per worker, `c` is a number.¦`X` (thẻ × đầu vào) và `W` (đầu vào × nút ẩn) là danh sách lồng nhau. `y` có mỗi thẻ một nhãn, `b` và `v` có mỗi nút ẩn một số, `c` là một số.',
      'Return `(scores, loss)`: the list of raw scores s, one float per card, and the average loss over all cards, a float.¦Bạn trả `(scores, loss)`: danh sách điểm thô s, mỗi thẻ một số thực, và mất mát trung bình trên mọi thẻ, kiểu số thực.',
      'By hand: X = [[1, 2]], W = [[1, -1], [1, 0]], b = [0, 0], v = [1, 2], c = -3. Z = [1 + 2, -1 + 0] = [3, -1], H = [3, 0], s = 3 × 1 + 0 × 2 - 3 = 0. For y = 1 the loss is log(2) - 0 ≈ 0.6931.¦Tính tay: X = [[1, 2]], W = [[1, -1], [1, 0]], b = [0, 0], v = [1, 2], c = -3. Z = [1 + 2, -1 + 0] = [3, -1], H = [3, 0], s = 3 × 1 + 0 × 2 - 3 = 0. Với y = 1, mất mát là log(2) - 0 ≈ 0,6931.'],
    ham: 'read_forward(X, y, W, b, v, c)',
    giai: `
import numpy as np
X, W = np.array(X, dtype=float), np.array(W, dtype=float)
y, b, v = (np.array(a, dtype=float) for a in (y, b, v))
H = np.maximum(X @ W + b, 0)
s = H @ v + c
loss = np.mean(np.logaddexp(0, s) - y * s)
return s.tolist(), float(loss)`,
    ca: [['[[1, 2]], [1], [[1, -1], [1, 0]], [0, 0], [1, 2], -3', '~([0.0], 0.6931471806)'], ['[[1, 0], [0, 1]], [1, 0], [[1, -1], [2, 1]], [0, 0.5], [1, -1], 0', '~([1.0, 0.5], 0.6436693358)'],
      ['[[2, 1], [1, 3], [0, 1]], [1, 0, 1], [[0.5, -1], [-1, 1]], [0.25, 0], [2, -1], 0.5', '~([1.0, -1.5, -0.5], 0.4962506499)'], ['[[1000, 0], [0, 1000]], [0, 1], [[1], [-1]], [0], [1], 0', '~([1000.0, 0.0], 500.3465735903)', 'A score of 1000 must not end in infinity.¦Điểm 1000 không được dẫn tới vô cực.'], ['[[1]], [1], [[1]], [-1000], [1], -800', '~([-800.0], 800.0)', 'The worker stays silent, only c is left.¦Nút ẩn im lặng nên chỉ còn lại c.']],
    sai: [['Replace negative reports by 0.¦Bạn thay báo cáo âm bằng 0.', 'np.maximum(X @ W + b, 0)', '(X @ W + b)'],
      ['ReLU works on Z, after b was added.¦ReLU áp lên Z, sau khi đã cộng b.', 'np.maximum(X @ W + b, 0)', '(np.maximum(X @ W, 0) + b)'],
      ['The label takes part in the loss.¦Nhãn phải góp mặt trong mất mát.', 'np.logaddexp(0, s) - y * s', 'np.logaddexp(0, -s)'],
      ['Average over the cards.¦Bạn lấy trung bình qua các thẻ.', 'np.mean(', 'np.sum(']],
    khac: `
import math
import numpy as np
scores, losses = [], []
for row, label in zip(X, y):
    s = float(c)
    for k in range(len(b)):
        z = sum(row[i] * W[i][k] for i in range(len(row))) + b[k]
        s += v[k] * z if z > 0 else 0.0
    scores.append(s)
    t = -s if label == 1 else s  # the loss is log(1 + e^t)
    losses.append(max(t, 0) + math.log1p(math.exp(-abs(t))))
return scores, math.fsum(losses) / len(losses)`,
    goiY: 'Print Z and H for the example. Z must be [[3, -1]] and H must be [[3, 0]].¦Bạn in Z và H của ví dụ. Z phải là [[3, -1]] còn H phải là [[3, 0]].',
    gt: 'Without ReLU the two layers would melt into a single one, because a weighted sum of weighted sums is again a weighted sum. The bend allows a worker to matter for some cards and to stay silent for others.¦Không có ReLU thì hai tầng chập lại thành một, vì tổng có trọng số của các tổng có trọng số vẫn chỉ là tổng có trọng số. Chỗ gãy cho phép một nút có tiếng nói ở thẻ này và im lặng ở thẻ khác.',
    mau: 'when the model is used, only the scores are computed. The loss needs the true label, which nobody has at that moment.¦lúc mô hình được đem dùng, người ta chỉ tính điểm. Mất mát cần nhãn đúng, mà lúc đó chưa ai có.',
  }),
  viet({
    ten: 'Reading damaged postcodes, the way back¦Đọc mã bưu chính bị nhoè, chiều ngược', goi: np, dai: true,
    mo: `Now the sorting machine should learn. You need the slope of the average loss for every number in W, b, v and c.
${MANG_EN}
Walk back in small steps, n is the number of cards:
1. p = 1 / (1 + e^(-s)) is the chance per card, and \`d = (p - y) / n\` is its mistake, already divided for the average.
2. Slope of v: \`H.T @ d\`. Slope of c: the sum of d.
3. Blame of every worker on every card: \`D[i][k] = d[i] × v[k]\`, but 0 where Z[i][k] is not above 0.
4. Slope of W: \`X.T @ D\`. Slope of b: the sum of each column of D.¦Giờ máy phân thư phải học. Bạn cần độ dốc của mất mát trung bình theo từng con số trong W, b, v và c.
${MANG_VI}
Bạn đi ngược từng bước nhỏ, n là số thẻ:
1. p = 1 / (1 + e^(-s)) là khả năng của mỗi thẻ, và \`d = (p - y) / n\` là phần sai của nó, đã chia sẵn để lấy trung bình.
2. Độ dốc của v: \`H.T @ d\`. Độ dốc của c: tổng của d.
3. Trách nhiệm của từng nút ở từng thẻ: \`D[i][k] = d[i] × v[k]\`, nhưng bằng 0 ở chỗ Z[i][k] không lớn hơn 0.
4. Độ dốc của W: \`X.T @ D\`. Độ dốc của b: tổng mỗi cột của D.`,
    spec: ['The arguments are the same as in the exercise before: `X` (cards × inputs), `y`, `W` (inputs × workers), `b`, `v`, `c`. All scores stay between -30 and 30.¦Các tham số giống đề trước: `X` (thẻ × đầu vào), `y`, `W` (đầu vào × nút ẩn), `b`, `v`, `c`. Mọi điểm nằm trong khoảng -30 tới 30.',
      'Return `(slope_W, slope_b, slope_v, slope_c)`: a nested list with the shape of W, two lists and one number, everything as floats.¦Bạn trả `(slope_W, slope_b, slope_v, slope_c)`: một danh sách lồng nhau cùng shape với W, hai danh sách và một con số, tất cả là số thực.',
      'By hand with the card of the last exercise: Z = [3, -1], H = [3, 0], s = 0, p = 0.5, y = 1, so d = -0.5. Slope of v: [-1.5, 0]. D = [-0.5 × 1, 0]. Slope of W: [[-0.5, 0], [-1, 0]].¦Tính tay với tấm thẻ của đề trước: Z = [3, -1], H = [3, 0], s = 0, p = 0,5, y = 1, nên d = -0,5. Độ dốc của v: [-1,5; 0]. D = [-0,5 × 1; 0]. Độ dốc của W: [[-0,5; 0], [-1; 0]].'],
    ham: 'read_backward(X, y, W, b, v, c)',
    giai: `
import numpy as np
X, W = np.array(X, dtype=float), np.array(W, dtype=float)
y, b, v = (np.array(a, dtype=float) for a in (y, b, v))
Z = X @ W + b
H = np.maximum(Z, 0)
s = H @ v + c
d = (1 / (1 + np.exp(-s)) - y) / len(y)
D = np.outer(d, v) * (Z > 0)
return (X.T @ D).tolist(), D.sum(axis=0).tolist(), (H.T @ d).tolist(), float(d.sum())`,
    ca: [['[[1, 2]], [1], [[1, -1], [1, 0]], [0, 0], [1, 2], -3', '([[-0.5, 0.0], [-1.0, 0.0]], [-0.5, 0.0], [-1.5, 0.0], -0.5)'],
      ['[[1, 0], [0, 1]], [1, 0], [[1, -1], [2, 1]], [0, 0.5], [1, -1], 0', '~([[-0.1344707107, 0.0], [0.3112296656, -0.3112296656]], [0.1767589549, -0.3112296656], [0.4879886205, 0.4668444984], 0.1767589549)'],
      ['[[2, 1], [1, 3], [0, 1]], [1, 0, 1], [[0.5, -1], [-1, 1]], [0.25, 0], [2, -1], 0.5', '~([[-0.3585885618, -0.0608085079], [-0.1792942809, 0.0250609199]], [-0.1792942809, 0.1466779358], [-0.0224117851, -0.0858694279], -0.2363250763)', 'Each worker is silent on some of the three cards.¦Mỗi nút ẩn im lặng ở vài thẻ trong ba thẻ.']],
    sai: [['A silent worker gets no blame.¦Nút im lặng không nhận trách nhiệm.', 'np.outer(d, v) * (Z > 0)', 'np.outer(d, v)'],
      ['The average is already in d: divide by n once.¦Trung bình đã nằm sẵn trong d: chỉ chia cho n một lần.', '(X.T @ D).tolist()', '(X.T @ D / len(y)).tolist()'],
      ['The slope of v uses the reports H, not Z.¦Độ dốc của v dùng báo cáo H, không dùng Z.', '(H.T @ d)', '(Z.T @ d)'],
      ['The mistake is p - y. Forgetting the sigmoid gives s - y.¦Phần sai là p - y. Quên sigmoid thì thành s - y.', '(1 / (1 + np.exp(-s)) - y)', '(s - y)']],
    khac: `
import math
n, inputs, workers = len(X), len(W), len(b)
gW = [[0.0] * workers for _ in range(inputs)]
gb, gv, gc = [0.0] * workers, [0.0] * workers, 0.0
for row, label in zip(X, y):
    z = [sum(row[i] * W[i][k] for i in range(inputs)) + b[k] for k in range(workers)]
    h = [q if q > 0 else 0.0 for q in z]
    s = sum(hk * vk for hk, vk in zip(h, v)) + c
    mistake = (1 / (1 + math.exp(-s)) - label) / n
    gc += mistake
    for k in range(workers):
        gv[k] += mistake * h[k]
        if z[k] > 0:
            gb[k] += mistake * v[k]
            for i in range(inputs):
                gW[i][k] += mistake * v[k] * row[i]
return gW, gb, gv, gc`,
    goiY: 'Check the shapes after every step: D has one row per card and one column per worker, like Z.¦Bạn kiểm shape sau mỗi bước: D có mỗi thẻ một hàng và mỗi nút ẩn một cột, giống Z.',
    tip: 'Nudge a single number of W by 0.0001 up and down with your forward function. The change of the loss divided by 0.0002 must match the slope.¦Bạn nhích một số trong W lên và xuống 0,0001 bằng hàm chiều xuôi đã viết. Mức thay đổi của mất mát chia cho 0,0002 phải khớp độ dốc.',
    gt: 'Every slope is a product of two things: what came in, and how much blame flowed back. That is true for each layer of each network, and this is why the backward pass costs about as much as the forward pass.¦Độ dốc nào cũng là tích của hai thứ: cái gì đã đi vào, và bao nhiêu trách nhiệm chảy ngược về. Điều này đúng cho từng tầng của mọi mạng, vì vậy lượt ngược chỉ tốn cỡ bằng lượt xuôi.',
    mau: '`loss.backward()` fills the field `.grad` of every weight with exactly these numbers. Then the optimiser takes a step.¦`loss.backward()` ghi đúng những con số này vào trường `.grad` của từng trọng số. Sau đó bộ tối ưu mới bước một bước.',
  }));
