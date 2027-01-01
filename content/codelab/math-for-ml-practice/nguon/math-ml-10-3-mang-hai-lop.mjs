import { modun, doc, viet, np } from './_mml.mjs';

const MANG_EN = 'The machine is a small neural network. Between the input and the answer sit a few hidden units: little calculators that all look at the same card, each with its own weights. One pass takes 3 steps:\n1. `Z = X @ W + b`. X has one row per card, W has one column per hidden unit, b has one extra number per hidden unit. So `Z[i][k]` is what unit k calculates for card i.\n2. `H = max(Z, 0)`: every negative number becomes 0. This step is called ReLU.\n3. `s = H @ v + c`: multiply the numbers in H by the weights v, add up, then add c. s is the raw score of a card: the higher, the more it looks like an A.';
const MANG_VI = 'Máy là một mạng nơ-ron nhỏ. Giữa đầu vào và câu trả lời có vài nút ẩn: những máy tính con cùng nhìn một tấm thẻ, mỗi nút có bộ trọng số riêng. Một lượt tính gồm 3 bước:\n1. `Z = X @ W + b`. X có mỗi thẻ một hàng, W có mỗi nút ẩn một cột, b có mỗi nút ẩn một số cộng thêm. Vậy `Z[i][k]` là con số nút k tính ra cho thẻ i.\n2. `H = max(Z, 0)`: mọi số âm thành 0. Bước này gọi là ReLU.\n3. `s = H @ v + c`: nhân các số trong H với trọng số v, cộng lại, rồi cộng c. s là điểm thô của một thẻ: càng cao thì thẻ càng giống chữ A.';

export default modun('math-ml-10-3-mang-hai-lop',
  doc({
    ten: 'Three stagehands and one curtain¦Ba người kéo màn sân khấu',
    mo: 'Three stagehands pull a curtain together. Each one works out a number (the list `numbers`). If it is negative, he stays silent and reports 0. Keeping positive numbers and turning negative ones into 0 is called ReLU. The director multiplies each report by her trust in that person (the list `trust`) and adds up. The sum says how far the curtain opens.\nThis time the curtain opened too far by 2 (`error` = 2). Whose number should be corrected, and how much? The blame of a stagehand is error × trust, but somebody who stayed silent gets 0: changing his number a little would still give the report 0.\nA small neural network learns in the same way. There the stagehands are called hidden units.¦Ba người cùng kéo một tấm màn. Mỗi người tính ra một con số (danh sách `numbers`). Nếu số đó âm, người ấy im lặng và báo 0. Giữ số dương, biến số âm thành 0: việc đó gọi là ReLU. Đạo diễn nhân mỗi báo cáo với mức tin tưởng dành cho người đó (danh sách `trust`) rồi cộng lại. Tổng này cho biết màn mở rộng bao nhiêu.\nLần này màn mở quá tay 2 đơn vị (`error` = 2). Phải sửa con số của ai, sửa bao nhiêu? Phần trách nhiệm của một người là error × mức tin tưởng, nhưng ai đã im lặng thì nhận 0: con số của người đó có đổi chút ít thì báo cáo vẫn là 0.\nMột mạng nơ-ron nhỏ cũng học theo cách này. Ở đó, những người kéo màn được gọi là nút ẩn.',
    setup: 'numbers = [3, -1, 2]\ntrust = [1, 5, -2]\nerror = 2\n\nreports = [max(n, 0) for n in numbers]\nblame = [error * t if n > 0 else 0 for n, t in zip(numbers, trust)]',
    hoi: ['reports', 'sum(r * t for r, t in zip(reports, trust))', 'blame'], dap: ['[3, 0, 2]', '-1', '[2, 0, -4]'],
    sai: [['Only the negative number becomes 0.¦Chỉ số âm mới thành 0.', 0, '[3, -1, 2]'], ['3 × 1 + 0 × 5 + 2 × (-2).¦3 × 1 + 0 × 5 + 2 × (-2).', 1, '-6'], ['The second one was silent, so his trust of 5 does not matter.¦Người thứ hai im lặng nên mức tin tưởng 5 không có tác dụng.', 2, '[2, 10, -4]']],
    goiY: 'Finish the forward way (numbers, reports, sum) before you think about the blame.¦Bạn đi hết chiều xuôi (con số, báo cáo, tổng) rồi mới nghĩ tới trách nhiệm.',
    gt: 'The third stagehand gets a negative blame: the director trusts him with -2, so a larger number from him closes the curtain. To open less, his number should even grow. The signs do all the work.¦Người thứ ba nhận trách nhiệm âm: đạo diễn đặt cho anh mức tin -2, nên anh nói số lớn hơn thì màn khép lại. Muốn mở ít đi thì số của anh còn phải tăng. Dấu cộng trừ lo hết mọi việc.',
    mau: 'the test `n > 0` is the gate of ReLU in the backward pass. Forgetting it is a classic mistake, because the training still runs, only worse.¦phép thử `n > 0` là chiếc cổng của ReLU ở lượt ngược. Quên nó là lỗi kinh điển, vì huấn luyện vẫn chạy, chỉ là kém đi.',
  }),
  viet({
    ten: 'Reading damaged postcodes, the way forward¦Đọc mã bưu chính bị nhoè, chiều xuôi', goi: np,
    mo: `A sorting machine reads cards. On every card there is one smudged character, already turned into a few numbers. Is it the letter A (label 1) or not (label 0)?
${MANG_EN}
The loss says how wrong a score is. For a card with raw score s and label y it is \`log(1 + e^s) - y × s\`. numpy computes the first part without overflow: \`np.logaddexp(0, s)\`.¦Máy phân thư đọc từng tấm thẻ. Trên mỗi thẻ có một ký tự bị nhoè, đã được đổi sẵn thành vài con số. Đó có phải chữ A không: đúng thì nhãn là 1, không phải thì nhãn là 0.
${MANG_VI}
Mất mát cho biết điểm sai tới đâu. Với thẻ có điểm thô s và nhãn y, nó bằng \`log(1 + e^s) - y × s\`. numpy tính phần đầu mà không bị tràn số: \`np.logaddexp(0, s)\`.`,
    spec: ['`X` (cards × inputs) and `W` (inputs × hidden units) are nested lists. `y` has one label per card, `b` and `v` one number per hidden unit, `c` is a number.¦`X` (thẻ × đầu vào) và `W` (đầu vào × nút ẩn) là danh sách lồng nhau. `y` có mỗi thẻ một nhãn, `b` và `v` có mỗi nút ẩn một số, `c` là một số.',
      'Return `(scores, loss)`: the list of raw scores s, one float per card, and the average loss over all cards, a float.¦Bạn trả `(scores, loss)`: danh sách điểm thô s, mỗi thẻ một số thực, và mất mát trung bình trên mọi thẻ, kiểu số thực.',
      'By hand, one card and two hidden units: X = [[1, 2]], y = [1], W = [[1, -1], [1, 0]], b = [0, 0], v = [1, 2], c = -3. Unit 0 uses the first column of W: 1 × 1 + 2 × 1 = 3. Unit 1 uses the second: 1 × (-1) + 2 × 0 = -1. So Z = [[3, -1]] and H = [[3, 0]]. The score is s = 3 × 1 + 0 × 2 - 3 = 0, and the loss is log(1 + 1) - 1 × 0 ≈ 0.6931.¦Tính tay, một thẻ và hai nút ẩn: X = [[1, 2]], y = [1], W = [[1, -1], [1, 0]], b = [0, 0], v = [1, 2], c = -3. Nút 0 dùng cột đầu của W: 1 × 1 + 2 × 1 = 3. Nút 1 dùng cột thứ hai: 1 × (-1) + 2 × 0 = -1. Vậy Z = [[3, -1]] và H = [[3, 0]]. Điểm là s = 3 × 1 + 0 × 2 - 3 = 0, còn mất mát là log(1 + 1) - 1 × 0 ≈ 0,6931.'],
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
    gt: 'Without ReLU the two layers would melt into a single one, because a weighted sum of weighted sums is again a weighted sum. The bend allows a hidden unit to matter for some cards and to stay silent for others.¦Không có ReLU thì hai tầng chập lại thành một, vì tổng có trọng số của các tổng có trọng số vẫn chỉ là tổng có trọng số. Chỗ gãy cho phép một nút có tiếng nói ở thẻ này và im lặng ở thẻ khác.',
    mau: 'when the model is used, only the scores are computed. The loss needs the true label, which nobody has at that moment.¦lúc mô hình được đem dùng, người ta chỉ tính điểm. Mất mát cần nhãn đúng, mà lúc đó chưa ai có.',
  }),
  viet({
    ten: 'Reading damaged postcodes, the way back¦Đọc mã bưu chính bị nhoè, chiều ngược', goi: np, dai: true,
    mo: `A sorting machine reads cards. On every card there is one smudged character, already turned into a few numbers. It is the letter A (label y = 1) or not (label y = 0). The machine should learn from its mistakes, and for that you need slopes: how fast does the average loss change when one number in W, b, v or c grows a little?
${MANG_EN}
The loss of a card is \`log(1 + e^s) - y × s\`. You do not have to find its slopes yourself. Just walk back in 4 small steps, n is the number of cards:
1. p = 1 / (1 + e^(-s)) is the chance that the card shows an A, and \`d = (p - y) / n\` is its mistake, already divided for the average.
2. Slope of v: \`H.T @ d\`. Slope of c: the sum of d.
3. Blame of every hidden unit on every card: \`D[i][k] = d[i] × v[k]\`, but 0 where Z[i][k] is not above 0.
4. Slope of W: \`X.T @ D\`. Slope of b: the sum of each column of D.¦Máy phân thư đọc từng tấm thẻ. Trên mỗi thẻ có một ký tự bị nhoè, đã được đổi sẵn thành vài con số. Ký tự ấy là chữ A (nhãn y = 1) hoặc không phải (nhãn y = 0). Máy phải học từ lỗi của nó, và muốn vậy bạn cần các độ dốc: mất mát trung bình đổi nhanh cỡ nào khi một con số trong W, b, v hoặc c tăng lên chút ít?
${MANG_VI}
Mất mát của một thẻ là \`log(1 + e^s) - y × s\`. Bạn không phải tự tìm độ dốc của nó. Cứ đi ngược theo 4 bước nhỏ, n là số thẻ:
1. p = 1 / (1 + e^(-s)) là khả năng thẻ đó mang chữ A, và \`d = (p - y) / n\` là phần sai của nó, đã chia sẵn để lấy trung bình.
2. Độ dốc của v: \`H.T @ d\`. Độ dốc của c: tổng của d.
3. Trách nhiệm của từng nút ẩn ở từng thẻ: \`D[i][k] = d[i] × v[k]\`, nhưng bằng 0 ở chỗ Z[i][k] không lớn hơn 0.
4. Độ dốc của W: \`X.T @ D\`. Độ dốc của b: tổng mỗi cột của D.`,
    spec: ['`X` (cards × inputs) and `W` (inputs × hidden units) are nested lists. `y` has one label per card, `b` and `v` one number per hidden unit, `c` is a number. All scores stay between -30 and 30.¦`X` (thẻ × đầu vào) và `W` (đầu vào × nút ẩn) là danh sách lồng nhau. `y` có mỗi thẻ một nhãn, `b` và `v` có mỗi nút ẩn một số, `c` là một số. Mọi điểm nằm trong khoảng -30 tới 30.',
      'Return `(slope_W, slope_b, slope_v, slope_c)`: a nested list with the shape of W, two lists and one number, everything as floats.¦Bạn trả `(slope_W, slope_b, slope_v, slope_c)`: một danh sách lồng nhau cùng shape với W, hai danh sách và một con số, tất cả là số thực.',
      'By hand, one card and two hidden units: X = [[1, 2]], y = [1], W = [[1, -1], [1, 0]], b = [0, 0], v = [1, 2], c = -3. Forward: Z = [[3, -1]], H = [[3, 0]], s = 3 × 1 + 0 × 2 - 3 = 0. Back: p = 0.5 and d = (0.5 - 1) / 1 = -0.5. Slope of v: [3 × (-0.5), 0 × (-0.5)] = [-1.5, 0]. Slope of c: -0.5. D = [[-0.5 × 1, 0]], the second number is 0 because Z is -1 there. Slope of W: [[-0.5, 0], [-1, 0]]. Slope of b: [-0.5, 0].¦Tính tay, một thẻ và hai nút ẩn: X = [[1, 2]], y = [1], W = [[1, -1], [1, 0]], b = [0, 0], v = [1, 2], c = -3. Lượt xuôi: Z = [[3, -1]], H = [[3, 0]], s = 3 × 1 + 0 × 2 - 3 = 0. Lượt ngược: p = 0,5 và d = (0,5 - 1) / 1 = -0,5. Độ dốc của v: [3 × (-0,5); 0 × (-0,5)] = [-1,5; 0]. Độ dốc của c: -0,5. D = [[-0,5 × 1; 0]], số thứ hai bằng 0 vì ở đó Z là -1. Độ dốc của W: [[-0,5; 0], [-1; 0]]. Độ dốc của b: [-0,5; 0].'],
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
    sai: [['A silent unit gets no blame.¦Nút im lặng không nhận trách nhiệm.', 'np.outer(d, v) * (Z > 0)', 'np.outer(d, v)'],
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
    goiY: 'Check the shapes after every step: D has one row per card and one column per hidden unit, like Z.¦Bạn kiểm shape sau mỗi bước: D có mỗi thẻ một hàng và mỗi nút ẩn một cột, giống Z.',
    tip: 'Write a small helper that computes only the average loss. Nudge a single number of W by 0.0001 up and down. The change of the loss divided by 0.0002 must match the slope.¦Bạn viết một hàm phụ chỉ tính mất mát trung bình, rồi nhích một số trong W lên và xuống 0,0001. Mức thay đổi của mất mát chia cho 0,0002 phải khớp độ dốc.',
    gt: 'Every slope is a product of two things: what came in, and how much blame flowed back. That is true for each layer of each network, and this is why the backward pass costs about as much as the forward pass.¦Độ dốc nào cũng là tích của hai thứ: cái gì đã đi vào, và bao nhiêu trách nhiệm chảy ngược về. Điều này đúng cho từng tầng của mọi mạng, vì vậy lượt ngược chỉ tốn cỡ bằng lượt xuôi.',
    mau: '`loss.backward()` fills the field `.grad` of every weight with exactly these numbers. Then the optimiser takes a step.¦`loss.backward()` ghi đúng những con số này vào trường `.grad` của từng trọng số. Sau đó bộ tối ưu mới bước một bước.',
  }));
