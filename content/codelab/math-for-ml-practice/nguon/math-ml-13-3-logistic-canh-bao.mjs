import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-13-3-logistic-canh-bao',
  doc({
    ten: 'Large weights cost rent¦Trọng số lớn phải trả tiền thuê',
    mo: 'A beekeeper trains a small model that warns before a swarm flies off. Her notebook has only a few entries, so the model is tempted to use gigantic weights and to be absolutely sure about everything.\nAgainst this there is a penalty on large weights. Think of it as a rent, and that is its name in the code: for the weights w it is (sum of w × w) / (2 × n), where n is the number of notebook entries. The total bill is J = loss + rent. With many entries the rent is small, with few entries it is strict.\nTwo finished models are compared, both trained on 4 entries. The careful model `shy` has the loss 0.5 and the small weights [1, 1]. The daring model `bold` has the smaller loss 0.25, but the larger weights [3, 1]. The names `shy` and `bold` hold their total bills.¦Người nuôi ong huấn luyện một mô hình nhỏ để báo trước khi đàn ong bay đi. Sổ của bác chỉ có vài dòng, nên mô hình rất muốn dùng trọng số khổng lồ và chắc chắn tuyệt đối về mọi thứ.\nĐể chống lại, ta đặt một khoản phạt cho trọng số lớn. Bạn cứ hình dung đó là tiền thuê, trong mã nó tên là `rent`: với các trọng số w, khoản này bằng (tổng của w × w) / (2 × n), trong đó n là số dòng trong sổ. Tổng hoá đơn là J = mất mát + tiền thuê. Sổ nhiều dòng thì tiền thuê nhỏ, ít dòng thì rất gắt.\nTa so hai mô hình đã học xong, cùng học từ 4 dòng. Mô hình rụt rè `shy` có mất mát 0,5 và trọng số nhỏ [1, 1]. Mô hình táo bạo `bold` có mất mát nhỏ hơn, 0,25, nhưng trọng số lớn hơn, [3, 1]. Hai tên `shy` và `bold` chứa tổng hoá đơn của chúng.',
    setup: 'def rent(w, n):\n    return sum(v * v for v in w) / (2 * n)\n\nshy = 0.5 + rent([1, 1], 4)\nbold = 0.25 + rent([3, 1], 4)',
    hoi: ['rent([3, 4], 10)', 'shy < bold', 'rent([3, 4], 1000) < 0.02'], dap: ['1.25', 'True', 'True'],
    sai: [['(9 + 16) / 20.¦(9 + 16) / 20.', 0, '2.5'], ['0.5 + 2/8 = 0.75 against 0.25 + 10/8 = 1.5.¦0,5 + 2/8 = 0,75 so với 0,25 + 10/8 = 1,5.', 1, 'False'], ['25 / 2000 = 0.0125.¦25 / 2000 = 0,0125.', 2, 'False']],
    goiY: 'Square the weights first, then add, then divide by 2n.¦Bạn bình phương các trọng số trước, rồi cộng, rồi chia cho 2n.',
    gt: 'The bold model has the smaller loss and still loses the comparison. With 1000 entries the same weights cost almost nothing: if there is much evidence, the model may be bold.¦Mô hình táo bạo có mất mát nhỏ hơn mà vẫn thua. Với 1000 dòng ghi chép, cùng những trọng số ấy gần như chẳng tốn gì: có nhiều bằng chứng thì mô hình được phép táo bạo.',
    mau: 'this is L2 regularisation. If one straight cut separates all examples perfectly, the weights would grow forever without it.¦đây là điều chuẩn L2. Nếu một đường thẳng tách được mọi ví dụ một cách hoàn hảo thì không có nó, trọng số sẽ lớn lên mãi.',
  }),
  viet({
    ten: 'The bill and its slope¦Hoá đơn và độ dốc của nó', goi: np,
    mo: 'A beekeeper has a model that warns before a swarm flies off. For given weights w she needs two things: the total bill J, which says how bad these weights are, and the slope of J, which says how to change them.\nHer notebook is the table X, one row per entry. Every row begins with a 1, so the first weight is added every time: it is the base level. The label y is 1 if the swarm flew off, otherwise 0.\nRaw scores: `z = X @ w`. Loss of an entry with label y: `log(1 + e^z) - y × z`, computed safely by `np.logaddexp(0, z) - y * z`. The chance is p = 1 / (1 + e^(-z)).\nTotal bill: `J = average loss + (w · w) / (2n)`, where n is the number of entries. The second part is a penalty on large weights, called rent in the tests. It counts all weights, the first one too.\nSlope: `Xᵀ @ (p - y) / n + w / n`. The part w / n is the slope of the rent.¦Người nuôi ong có một mô hình báo trước khi đàn ong bay đi. Với một bộ trọng số w, bác cần hai thứ: tổng hoá đơn J, cho biết bộ trọng số này dở tới đâu, và độ dốc của J, cho biết nên đổi chúng thế nào.\nSổ của bác là bảng X, mỗi dòng ghi là một hàng. Hàng nào cũng bắt đầu bằng số 1, nên trọng số đầu tiên lần nào cũng được cộng vào: đó là mức nền. Nhãn y là 1 nếu đàn ong bay đi, ngược lại là 0.\nĐiểm thô: `z = X @ w`. Mất mát của một dòng có nhãn y: `log(1 + e^z) - y × z`, tính an toàn bằng `np.logaddexp(0, z) - y * z`. Khả năng là p = 1 / (1 + e^(-z)).\nTổng hoá đơn: `J = mất mát trung bình + (w · w) / (2n)`, với n là số dòng. Phần thứ hai là khoản phạt cho trọng số lớn, trong bộ chấm gọi là tiền thuê. Nó tính mọi trọng số, kể cả trọng số đầu tiên.\nĐộ dốc: `Xᵀ @ (p - y) / n + w / n`. Phần w / n là độ dốc của tiền thuê.',
    spec: ['`X` is a nested list (n entries × weights), its first column is 1 everywhere. `y` holds 1 or 0 per entry, `w` one number per weight.¦`X` là danh sách lồng nhau (n dòng × số trọng số), cột đầu toàn số 1. `y` ghi 1 hoặc 0 cho mỗi dòng, `w` có mỗi trọng số một số.',
      'Return `(J, slope)`: a float and a list of floats. Scores may be as large as 1000 or as small as -1000; the results must still be ordinary numbers.¦Bạn trả `(J, slope)`: một số thực và một danh sách số thực. Điểm có thể lớn tới 1000 hoặc nhỏ tới -1000; kết quả vẫn phải là số bình thường.',
      'By hand: X = [[1, 0]], y = [1], w = [0, 0]: z = 0, p = 0.5, J = log(2) ≈ 0.6931, slope = [-0.5, 0].¦Tính tay: X = [[1, 0]], y = [1], w = [0, 0]: z = 0, p = 0,5, J = log(2) ≈ 0,6931, slope = [-0,5; 0].'],
    ham: 'bill_and_slope(X, y, w)',
    giai: `
import numpy as np
X, y, w = (np.array(a, dtype=float) for a in (X, y, w))
n = len(X)
z = X @ w
J = np.mean(np.logaddexp(0, z) - y * z) + w @ w / (2 * n)
p = np.exp(-np.logaddexp(0, -z))
slope = X.T @ (p - y) / n + w / n
return float(J), slope.tolist()`,
    ca: [['[[1, 0]], [1], [0, 0]', '~(0.6931471806, [-0.5, 0.0])'], ['[[1, 0], [1, 2]], [0, 1], [0, 1]', '~(0.6600375958, [0.190398539, 0.380797078])'], ['[[1, -1], [1, 0.5], [1, 2]], [0, 0, 1], [-0.5, 1.5]', '~(0.7605857217, [0.0351737476, 0.5033896561])', 'The base level pays rent as well.¦Mức nền cũng phải trả tiền thuê.'], ['[[1, 1000], [1, -1000]], [0, 1], [0, 1]', '~(1000.25, [0.0, 1000.5])', 'Both notes are completely wrong, but nothing may overflow.¦Cả hai dòng đều sai hoàn toàn, nhưng không gì được tràn.']],
    sai: [['The rent is divided by 2n.¦Tiền thuê chia cho 2n.', 'w @ w / (2 * n)', 'w @ w / 2'],
      ['The rent has a slope too: w / n.¦Tiền thuê cũng có độ dốc: w / n.', ' + w / n', ''],
      ['The first weight belongs to the penalty, too.¦Trọng số đầu tiên cũng bị tính tiền thuê.', 'w @ w / (2 * n)', 'w[1:] @ w[1:] / (2 * n)'],
      ['The mistake is p - y.¦Phần sai là p - y.', '(p - y) / n + w / n', '(y - p) / n + w / n']],
    khac: `
import math
n, k = len(X), len(w)
J = sum(v * v for v in w) / (2 * n)
slope = [v / n for v in w]
for row, label in zip(X, y):
    z = sum(a * b for a, b in zip(row, w))
    wrong_way = -z if label else z
    J += (max(wrong_way, 0) + math.log1p(math.exp(-abs(wrong_way)))) / n
    p = 0.5 + 0.5 * math.tanh(z / 2)
    for j in range(k):
        slope[j] += (p - label) * row[j] / n
return J, slope`,
    goiY: 'Compute loss and rent separately for the second test: about 0.4100 and 0.25.¦Bạn tính riêng mất mát và tiền thuê cho ca thứ hai: khoảng 0,4100 và 0,25.',
    gt: 'At the best weights the pull of the data and the pull of the rent cancel each other. If your own result differs from a library, compare two things first: what is the rent divided by, and does the base level pay?¦Ở bộ trọng số tốt nhất, lực kéo của dữ liệu và lực kéo của tiền thuê triệt tiêu nhau. Nếu kết quả của bạn khác thư viện, bạn so hai điều trước: tiền thuê chia cho cái gì, và mức nền có trả không?',
    mau: 'most libraries leave the base level free of rent, because it only shifts the overall frequency. Here it pays so that the formula stays short.¦đa số thư viện miễn tiền thuê cho mức nền, vì nó chỉ dịch tần suất chung. Ở đây nó cũng trả để công thức ngắn gọn.',
  }),
  viet({
    ten: 'The bees get their early warning¦Đàn ong có cảnh báo sớm', goi: np, dai: true,
    mo: 'A beekeeper trains a model that warns before a swarm flies off. Her notebook is the table X, one row per entry. Every row begins with a 1, and the label y is 1 if the swarm flew off, otherwise 0.\nYou look for weights w that make the total bill J small. J is the average loss plus a penalty on large weights; the exact formula stands below. The method is called Adam. It remembers an average of the slopes (m) and an average of their squares (v), so that every weight gets a step of a sensible size.\nStart with w, m and v full of zeros. For the steps t = 1, 2, 3, …:\n1. Slope of the bill: z = X @ w, p = 1 / (1 + e^(-z)), g = Xᵀ @ (p - y) / n + w / n.\n2. m = 0.9 × m + 0.1 × g, and v = 0.999 × v + 0.001 × g × g.\n3. Both start at 0 and are therefore too small at first. Correct this: a = m / (1 - 0.9^t), b = v / (1 - 0.999^t).\n4. w = w - rate × a / (√b + 0.00000001).\nIn steps 2 to 4 every weight is treated by itself: the first number of g changes the first number of m, v and w, and so on.¦Người nuôi ong huấn luyện một mô hình báo trước khi đàn ong bay đi. Sổ của bác là bảng X, mỗi dòng ghi là một hàng. Hàng nào cũng bắt đầu bằng số 1, và nhãn y là 1 nếu đàn ong bay đi, ngược lại là 0.\nBạn đi tìm bộ trọng số w làm cho tổng hoá đơn J nhỏ. J là mất mát trung bình cộng một khoản phạt cho trọng số lớn; công thức đầy đủ ở phía dưới. Cách làm tên là Adam. Nó nhớ trung bình của các độ dốc (m) và trung bình của bình phương chúng (v), nhờ đó mỗi trọng số được bước một bước có độ lớn hợp lý.\nBắt đầu với w, m và v toàn số 0. Với các bước t = 1, 2, 3, …:\n1. Độ dốc của hoá đơn: z = X @ w, p = 1 / (1 + e^(-z)), g = Xᵀ @ (p - y) / n + w / n.\n2. m = 0,9 × m + 0,1 × g, và v = 0,999 × v + 0,001 × g × g.\n3. Cả hai khởi đầu bằng 0 nên lúc đầu quá nhỏ. Bạn sửa lại: a = m / (1 - 0,9^t), b = v / (1 - 0,999^t).\n4. w = w - rate × a / (√b + 0,00000001).\nTừ bước 2 tới bước 4, mỗi trọng số được tính riêng: số đầu của g làm đổi số đầu của m, v và w, cứ thế tiếp.',
    spec: ['`X` is a nested list (n entries × weights), its first column is 1 everywhere. `y` holds 1 or 0 per entry. `rate` is above 0, `steps` is a whole number of 0 or more.¦`X` là danh sách lồng nhau (n dòng × số trọng số), cột đầu toàn số 1. `y` ghi 1 hoặc 0 cho mỗi dòng. `rate` lớn hơn 0, `steps` là số nguyên từ 0 trở lên.',
      '`J` is the bill at the final weights: the average of log(1 + e^z) - y × z over all n entries, plus (w · w) / (2n). Here w · w is the sum of the squared weights.¦`J` là hoá đơn tại bộ trọng số cuối: trung bình của log(1 + e^z) - y × z trên cả n dòng, cộng (w · w) / (2n). Ở đây w · w là tổng bình phương của các trọng số.',
      'Return `(w, J)`: a list of floats and a float. With steps = 0 the weights are zeros and J = log(2) ≈ 0.6931.¦Bạn trả `(w, J)`: một danh sách số thực và một số thực. Với steps = 0, các trọng số bằng 0 và J = log(2) ≈ 0,6931.',
      'By hand, step 1: a = g and b = g × g, so a / √b is just the sign of g. Every weight moves by almost exactly `rate`, against the sign of its slope.¦Tính tay, bước 1: a = g và b = g × g, nên a / √b chỉ là dấu của g. Mỗi trọng số dời gần đúng `rate`, ngược với dấu của độ dốc.'],
    ham: 'train_warning(X, y, rate, steps)',
    giai: `
import numpy as np
X, y = np.array(X, dtype=float), np.array(y, dtype=float)
n, k = X.shape
w, m, v = np.zeros(k), np.zeros(k), np.zeros(k)
for t in range(1, steps + 1):
    p = np.exp(-np.logaddexp(0, -(X @ w)))
    g = X.T @ (p - y) / n + w / n
    m = 0.9 * m + 0.1 * g
    v = 0.999 * v + 0.001 * g * g
    a = m / (1 - 0.9 ** t)
    b = v / (1 - 0.999 ** t)
    w = w - rate * a / (np.sqrt(b) + 1e-8)
z = X @ w
J = np.mean(np.logaddexp(0, z) - y * z) + w @ w / (2 * n)
return w.tolist(), float(J)`,
    ca: [['[[1, -1], [1, 0.5], [1, 2]], [0, 0, 1], 0.03, 0', '~([0.0, 0.0], 0.6931471806)'], ['[[1, -1], [1, 0.5], [1, 2]], [0, 0, 1], 0.03, 1', '~([-0.0299999982, 0.0299999993], 0.6761440321)', 'The first step has the size of the rate.¦Bước đầu có độ lớn bằng rate.'], ['[[1, -1], [1, 0.5], [1, 2]], [0, 0, 1], 0.03, 2', '~([-0.0599050517, 0.0599542912], 0.6601647893)'], ['[[1, -1], [1, 0.5], [1, 2]], [0, 0, 1], 0.03, 50', '~([-0.4363814114, 0.6623438214], 0.5295637783)'],
      ['[[1, 1], [1, 3], [1, -2], [1, 0]], [1, 1, 0, 0], 0.1, 20', '~([-0.2134102336, 1.1272092552], 0.4274913738)']],
    sai: [['Correct m and v for their start at 0.¦Bạn sửa m và v vì chúng khởi đầu bằng 0.', 'a = m / (1 - 0.9 ** t)', 'a = m'],
      ['The rent belongs to the slope as well.¦Tiền thuê cũng nằm trong độ dốc.', '/ n + w / n\n    m', '/ n\n    m'],
      ['v remembers the squares of the slopes.¦v nhớ bình phương của độ dốc.', '0.001 * g * g', '0.001 * abs(g)'],
      ['Divide by the root of b.¦Bạn chia cho căn của b.', 'np.sqrt(b) + 1e-8', 'b + 1e-8'],
      ['The bill belongs to the final weights.¦Hoá đơn phải tính tại bộ trọng số cuối.', 'z = X @ w\nJ', 'z = X @ np.zeros(k)\nJ']],
    khac: `
import math
n, k = len(X), len(X[0])
def chance(z):
    return 0.5 + 0.5 * math.tanh(z / 2)
def score(w, row):
    return sum(a * b for a, b in zip(w, row))
w, m, v = [0.0] * k, [0.0] * k, [0.0] * k
fade1 = fade2 = 1.0
for _ in range(steps):
    errors = [chance(score(w, row)) - label for row, label in zip(X, y)]
    g = [(sum(e * row[j] for e, row in zip(errors, X)) + w[j]) / n for j in range(k)]
    fade1, fade2 = fade1 * 0.9, fade2 * 0.999
    for j in range(k):
        m[j] += 0.1 * (g[j] - m[j])
        v[j] += 0.001 * (g[j] ** 2 - v[j])
        w[j] -= rate * (m[j] / (1 - fade1)) / (math.sqrt(v[j] / (1 - fade2)) + 1e-8)
J = sum(c * c for c in w) / (2 * n)
for row, label in zip(X, y):
    J -= math.log(chance(score(w, row)) if label else 1 - chance(score(w, row))) / n
return w, J`,
    goiY: 'Test with steps = 1 first. If the weights are not ±rate, look at the correction in step 3.¦Bạn thử steps = 1 trước. Nếu trọng số không phải ±rate, hãy xem lại phép sửa ở bước 3.',
    tip: 'The bill should go down: 0.693, 0.676, 0.660, … 0.530.¦Hoá đơn phải giảm dần: 0,693; 0,676; 0,660; … 0,530.',
    gt: 'About fifteen lines train a real model: score, chance, mistake, slope, step. The chain rule, the logarithm and the averages from earlier chapters each have their fixed place in it.¦Chừng mười lăm dòng là huấn luyện được một mô hình thật: điểm, khả năng, phần sai, độ dốc, bước. Quy tắc chuỗi, logarit và các trung bình ở những chương trước đều có chỗ cố định trong đó.',
    mau: 'in PyTorch these lines are called `loss.backward()` and `optimizer.step()`. Now you know what is behind them and can check them on a tiny example.¦trong PyTorch, những dòng này có tên là `loss.backward()` và `optimizer.step()`. Giờ bạn biết đằng sau chúng là gì và tự kiểm được trên một ví dụ bé xíu.',
  }));
