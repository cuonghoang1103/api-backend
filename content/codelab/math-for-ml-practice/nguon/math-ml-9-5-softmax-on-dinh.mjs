import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-9-5-softmax-on-dinh',
  doc({
    ten: 'Tug of war between two teams¦Kéo co giữa hai đội',
    mo: 'Two teams pull a rope. If team A is stronger by the number z, its chance to win is given by the sigmoid: 1 / (1 + e^(-z)). With z = 0 both are equally strong. A large z means an almost certain win.\nThe number e^(-z) becomes tiny for large z. For z = -1000 however, e^1000 is too large for the computer, and Python stops with an error. The second formula avoids this: for a negative z compute e^z / (1 + e^z), which is the same number on a safe path.¦Hai đội kéo co. Nếu đội A mạnh hơn một mức z thì khả năng thắng của đội A tính bằng sigmoid: 1 / (1 + e^(-z)). Với z = 0, hai đội ngang sức. z lớn nghĩa là gần như chắc thắng.\nSố e^(-z) trở nên bé tí khi z lớn. Nhưng với z = -1000 thì e^1000 quá lớn so với sức chứa của máy, và Python dừng lại báo lỗi. Công thức thứ hai tránh được chuyện đó: với z âm, bạn tính e^z / (1 + e^z), vẫn là con số ấy nhưng đi đường an toàn.',
    setup: 'from math import exp\n\ndef win(z):\n    if z >= 0:\n        return 1 / (1 + exp(-z))\n    return exp(z) / (1 + exp(z))',
    hoi: ['win(0)', 'win(3) + win(-3)', 'win(-1000)'], dap: ['0.5', '1.0', '0.0'],
    sai: [['e^0 = 1, so 1 / (1 + 1).¦e^0 = 1, vậy là 1 / (1 + 1).', 0, '0.0'], ['If A wins with this chance, B wins with the rest.¦Nếu A thắng với khả năng này thì B thắng với phần còn lại.', 1, '0.0'], ['e^(-1000) is so tiny that the computer stores 0.0. No error happens here.¦e^(-1000) bé tới mức máy ghi là 0.0. Ở đây không có lỗi nào.', 2, '1.0']],
    goiY: 'For the second question think of the two teams, not of numbers.¦Ở câu thứ hai, bạn nghĩ tới hai đội, đừng tính số.',
    gt: 'win(-1000) comes out as exactly 0.0. That is fine as a chance, but the next step in training would be log(0), and that fails. So the logarithm must be built into the formula, as in the next exercises.¦win(-1000) cho ra đúng 0.0. Làm khả năng thì được, nhưng bước kế tiếp trong huấn luyện là log(0), và chỗ đó sẽ hỏng. Vì vậy logarit phải được gộp sẵn vào công thức, như ở các đề sau.',
    mau: 'gates in networks and the output of logistic regression are such a sigmoid. Libraries pick the safe one of the two formulas for you.¦các cổng trong mạng nơ-ron và đầu ra của hồi quy logistic là sigmoid như vậy. Thư viện tự chọn giúp bạn công thức an toàn trong hai cái.',
  }),
  viet({
    ten: 'The gigantic vote at the flower show¦Cuộc bình chọn khổng lồ ở hội hoa', goi: np,
    mo: 'At a flower show machines hand out scores, and some of them count in thousands. Softmax turns a row of scores into chances: each score z becomes e^z, divided by the sum of all e^z in the row. You need the logarithm of these chances for every row.\nThe naive way computes e^1003, which is infinity in numpy, and infinity / infinity is `nan`, "not a number". The safe way uses the rule that only differences count: subtract the largest score m of the row first. Then\n`log chance = (z - m) - log(sum of all e^(z - m))`.\nThe temperature T divides all scores before that: T below 1 makes the winner clearer, T above 1 makes the row more even.¦Ở hội hoa, máy chấm điểm, có máy chấm tới hàng nghìn. Softmax đổi một hàng điểm thành các khả năng: mỗi điểm z thành e^z, chia cho tổng mọi e^z trong hàng. Với mỗi hàng, bạn cần logarit của các khả năng ấy.\nCách ngây thơ tính e^1003, trong numpy số này là vô cực, và vô cực chia vô cực ra `nan`, tức "không phải số". Cách an toàn dựa vào quy tắc chỉ hiệu số mới quan trọng: trừ điểm lớn nhất m của hàng trước. Khi đó\n`log khả năng = (z - m) - log(tổng mọi e^(z - m))`.\nNhiệt độ T chia mọi điểm trước khi làm việc đó: T nhỏ hơn 1 làm bên thắng nổi bật hơn, T lớn hơn 1 làm cả hàng đều nhau hơn.',
    spec: ['`rows` is a nested list, all rows of the same length of at least 1. `T` is a number above 0.¦`rows` là danh sách lồng nhau, mọi hàng dài bằng nhau và có ít nhất 1 số. `T` là số lớn hơn 0.',
      'For each row: divide by T, subtract the largest value of this row, then use the formula above. Every row has its own largest value.¦Với mỗi hàng: chia cho T, trừ số lớn nhất của chính hàng đó, rồi dùng công thức ở trên. Hàng nào có số lớn nhất của hàng nấy.',
      'Return the log chances as a nested list of floats with the same shape. No `nan` and no infinity may appear.¦Bạn trả logarit của các khả năng dưới dạng danh sách lồng nhau gồm số thực, cùng shape. Không được có `nan` hay vô cực.',
      'By hand: the row [5, 5] becomes [0, 0]. The sum is 1 + 1 = 2, so both log chances are 0 - log(2) ≈ -0.6931.¦Tính tay: hàng [5, 5] thành [0, 0]. Tổng là 1 + 1 = 2, nên cả hai logarit là 0 - log(2) ≈ -0,6931.'],
    ham: 'log_chances(rows, T)',
    giai: `
import numpy as np
z = np.array(rows, dtype=float) / T
z = z - z.max(axis=1, keepdims=True)
return (z - np.log(np.exp(z).sum(axis=1, keepdims=True))).tolist()`,
    ca: [['[[5, 5]], 3', '~[[-0.6931471806, -0.6931471806]]'], ['[[1001, 1002, 1003], [1, 2, 3]], 1', '~[[-2.4076059644, -1.4076059644, -0.4076059644], [-2.4076059644, -1.4076059644, -0.4076059644]]', 'Both rows have the same differences, so they have the same chances.¦Hai hàng có cùng hiệu số nên có cùng khả năng.'], ['[[0, 2]], 0.5', '~[[-4.0181499279, -0.0181499279]]'], ['[[0, 2]], 2', '~[[-1.3132616875, -0.3132616875]]', 'A high temperature brings the two closer together.¦Nhiệt độ cao kéo hai bên lại gần nhau.'],
      ['[[-1000, 0]], 1', '~[[-1000.0, 0.0]]', 'The chance itself is stored as 0, but its logarithm is an ordinary number: -1000.¦Bản thân khả năng bị ghi thành 0, nhưng logarit của nó là con số bình thường: -1000.']],
    sai: [['Every row needs its own largest value.¦Mỗi hàng cần số lớn nhất của riêng nó.', 'z.max(axis=1, keepdims=True)', 'z.max(axis=0, keepdims=True)'],
      ['Do not compute the chance first and the logarithm afterwards: log(0) has no value.¦Bạn đừng tính khả năng trước rồi mới lấy logarit: log(0) không có giá trị.', '(z - np.log(np.exp(z).sum(axis=1, keepdims=True)))', 'np.log(np.maximum(np.exp(z) / np.exp(z).sum(axis=1, keepdims=True), 1e-300))'],
      ['Divide the scores by T, do not multiply.¦Bạn chia điểm cho T, đừng nhân.', 'dtype=float) / T', 'dtype=float) * T']],
    khac: `
import math
out = []
for row in rows:
    scaled = [v / T for v in row]
    m = max(scaled)
    lse = m + math.log(math.fsum(math.exp(v - m) for v in scaled))
    out.append([v - lse for v in scaled])
return out`,
    goiY: 'Use keepdims=True, so that the largest value of each row can be subtracted from the whole row.¦Bạn dùng keepdims=True để trừ được số lớn nhất của mỗi hàng khỏi cả hàng.',
    gt: 'After the subtraction the largest number is 0, so every e^z lies between 0 and 1 and nothing can overflow. The part `m + log(sum of e^(z - m))` is so common that it has a name: LogSumExp.¦Trừ xong, số lớn nhất là 0, nên mọi e^z nằm giữa 0 và 1, không gì tràn được. Phần `m + log(tổng e^(z - m))` hay gặp tới mức có tên riêng: LogSumExp.',
    mau: 'this is `log_softmax`. Chat programs offer the temperature as a setting: low for facts, higher for poems.¦đây là `log_softmax`. Các chương trình trò chuyện cho chỉnh nhiệt độ: thấp khi cần chính xác, cao hơn khi làm thơ.',
  }),
  viet({
    ten: 'The alarm that shouts a number¦Còi báo hét lên một con số',
    mo: 'An alarm outputs a raw score z: strongly positive means "danger", strongly negative means "all calm". The truth y is 1 or 0. The loss is -log(sigmoid(z)) for y = 1 and -log(1 - sigmoid(z)) for y = 0.\nFor z = -1000 and y = 1 the sigmoid is stored as 0, and the logarithm fails. The correct loss is simply 1000. This form of the same formula never fails:\n`max(z, 0) - z × y + log(1 + e^(-|z|))`, where |z| is z without its sign.¦Một còi báo cho ra điểm thô z: dương nhiều là "nguy hiểm", âm nhiều là "yên ổn". Sự thật y là 1 hoặc 0. Mất mát là -log(sigmoid(z)) khi y = 1 và -log(1 - sigmoid(z)) khi y = 0.\nVới z = -1000 và y = 1, sigmoid bị ghi thành 0 và logarit hỏng. Mất mát đúng thật ra chỉ là 1000. Dạng viết sau của cùng công thức không bao giờ hỏng:\n`max(z, 0) - z × y + log(1 + e^(-|z|))`, trong đó |z| là z bỏ dấu.',
    spec: ['`scores` and `truths` are lists of the same length of at least 1. Each truth is 0 or 1.¦`scores` và `truths` là hai danh sách dài bằng nhau, có ít nhất 1 phần tử. Mỗi sự thật là 0 hoặc 1.',
      '`loss` is the average of the loss over all alarms, a float.¦`loss` là trung bình mất mát của mọi lần báo, kiểu số thực.',
      '`worst` is the position of the largest single loss (int, no ties).¦`worst` là vị trí của mất mát lớn nhất (số nguyên, không có trường hợp bằng nhau).',
      'Return `(loss, worst)`. By hand: z = 0 and y = 1 gives 0 - 0 + log(1 + 1) ≈ 0.6931, the loss of pure guessing.¦Bạn trả `(loss, worst)`. Tính tay: z = 0 và y = 1 cho ra 0 - 0 + log(1 + 1) ≈ 0,6931, đúng bằng mất mát khi đoán mò.'],
    ham: 'alarm_loss(scores, truths)',
    giai: `
from math import exp, log1p
losses = [max(z, 0) - z * y + log1p(exp(-abs(z))) for z, y in zip(scores, truths)]
return sum(losses) / len(losses), losses.index(max(losses))`,
    ca: [['[0], [1]', '~(0.6931471806, 0)'], ['[2, -3], [1, 0]', '~(0.0877576813, 0)', 'Both alarms are right. The second one is surer and pays less.¦Cả hai lần báo đều đúng. Lần sau chắc hơn nên mất ít hơn.'], ['[2, -3], [0, 1]', '~(2.5877576813, 1)', 'Both alarms are wrong. The surer one pays more.¦Cả hai lần báo đều sai. Lần chắc hơn phải trả nhiều hơn.'], ['[-1000], [1]', '~(1000.0, 0)', 'Danger, but the alarm swore that all is calm. The loss is large, not infinite.¦Có nguy hiểm mà còi cam đoan yên ổn. Mất mát lớn nhưng không phải vô cực.'],
      ['[1000, 1000], [1, 0]', '~(500.0, 1)'], ['[0.5, -3, 4], [1, 0, 0]', '~(1.5136047546, 2)']],
    sai: [['Do not go through the sigmoid and a logarithm of it.¦Bạn đừng đi vòng qua sigmoid rồi lấy logarit của nó.', 'max(z, 0) - z * y + log1p(exp(-abs(z)))', '-log1p(max((1 / (1 + exp(-max(min(z, 700), -700))) if y else 1 - 1 / (1 + exp(-max(min(z, 700), -700)))), 1e-12) - 1)'],
      ['The first part is z only when z is positive.¦Phần đầu chỉ bằng z khi z dương.', 'max(z, 0) - z * y', 'abs(z) - z * y'],
      ['The truth y must play a role.¦Sự thật y phải có vai trò trong công thức.', ' - z * y', ' - z']],
    khac: `
import math
def softplus(t):
    # log(1 + e^t) without overflow
    return t + math.log1p(math.exp(-t)) if t > 0 else math.log1p(math.exp(t))
each = [softplus(-z) if y == 1 else softplus(z) for z, y in zip(scores, truths)]
worst = max(range(len(each)), key=lambda i: (each[i], -i))
return math.fsum(each) / len(each), worst`,
    goiY: 'Check the formula for z = 2 by hand with y = 1 and with y = 0. The two losses differ by exactly 2.¦Bạn kiểm công thức bằng tay với z = 2, một lần y = 1 và một lần y = 0. Hai mất mát chênh nhau đúng 2.',
    gt: 'For a large wrong score the loss grows like the score itself, so the slope stays useful and training can still repair the mistake. If you cut the chance at a small number instead, the loss stops growing and the slope becomes 0.¦Với điểm sai rất lớn, mất mát tăng gần như chính điểm đó, nên độ dốc vẫn có ích và huấn luyện còn sửa được lỗi. Nếu bạn chặn khả năng ở một số nhỏ thì mất mát thôi tăng và độ dốc thành 0.',
    mau: 'this is `BCEWithLogitsLoss`: it wants the raw score. Feeding it sigmoid(z) by mistake applies the sigmoid twice, and the model learns badly without any error message.¦đây là `BCEWithLogitsLoss`: nó cần điểm thô. Lỡ đưa sigmoid(z) vào là sigmoid bị áp hai lần, mô hình học rất tệ mà chẳng có thông báo lỗi nào.',
  }),
  viet({
    ten: 'Report card for a bird-sound model¦Phiếu điểm cho mô hình nghe tiếng chim', goi: np,
    mo: 'A model listens to birds and gives a raw score to every species. You write its report card from the raw scores and the true species. This exercise puts the chapter together.\nFirst turn each row into log chances L. Safe recipe: divide the row by T, subtract its largest value, then subtract log(sum of e^value).\nThe loss of a row is -L at the true species: the surprise about the truth. The doubt of a row is its entropy, the sum of -chance × L over all species, with chance = e^L: how undecided the model is, whatever the truth.¦Một mô hình nghe tiếng chim và cho mỗi loài một điểm thô. Bạn viết phiếu điểm cho nó từ điểm thô và loài đúng. Đề này ghép cả chương lại.\nTrước hết, đổi mỗi hàng thành logarit khả năng L. Công thức an toàn: chia hàng cho T, trừ số lớn nhất của hàng, rồi trừ log(tổng của e^giá trị).\nMất mát của một hàng là -L tại loài đúng: độ bất ngờ trước sự thật. Độ phân vân của một hàng là entropy của nó, tức tổng của -khả năng × L qua mọi loài, với khả năng = e^L: mô hình lưỡng lự tới đâu, bất kể sự thật.',
    spec: ['`scores` is a nested list (sounds × species), `truth` a list with the position of the true species for each sound, `T` a temperature above 0. Scores may be as large as 1000.¦`scores` là danh sách lồng nhau (âm thanh × loài), `truth` là danh sách vị trí của loài đúng cho mỗi âm thanh, `T` là nhiệt độ lớn hơn 0. Điểm có thể lớn tới 1000.',
      '`loss`: the average loss of the rows. `perplexity`: e to the power of this average loss. `doubt`: the average doubt of the rows. All are floats, natural logarithm.¦`loss`: trung bình mất mát của các hàng. `perplexity`: e mũ trung bình đó. `doubt`: trung bình độ phân vân của các hàng. Tất cả là số thực, dùng logarit tự nhiên.',
      '`worst`: the position of the sound with the largest loss (int, no ties).¦`worst`: vị trí của âm thanh có mất mát lớn nhất (số nguyên, không có trường hợp bằng nhau).',
      'Return `(loss, perplexity, doubt, worst)`. By hand: one row [0, 0, 0, 0] gives every species the chance 1/4. The loss and the doubt are both log(4) ≈ 1.3863, the perplexity is 4.¦Bạn trả `(loss, perplexity, doubt, worst)`. Tính tay: một hàng [0, 0, 0, 0] cho mỗi loài khả năng 1/4. Mất mát và độ phân vân đều là log(4) ≈ 1,3863, perplexity là 4.'],
    ham: 'bird_report(scores, truth, T)', dai: true,
    giai: `
import numpy as np
z = np.array(scores, dtype=float) / T
z -= z.max(axis=1, keepdims=True)
L = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
losses = -L[np.arange(len(L)), truth]
doubt = -(np.exp(L) * L).sum(axis=1)
loss = float(losses.mean())
return loss, float(np.exp(loss)), float(doubt.mean()), int(losses.argmax())`,
    ca: [['[[0, 0, 0, 0]], [2], 1', '~(1.3862943611, 4.0, 1.3862943611, 0)'], ['[[2, 0], [0, 2], [0, 2]], [0, 1, 0], 1', '~(0.7935946777, 2.2113311792, 0.3653338551, 2)'], ['[[2, 0], [0, 2], [0, 2]], [0, 1, 0], 4', '~(0.6407436508, 1.8978917234, 0.6628473186, 2)', 'A higher temperature makes the model more modest, and its one mistake costs less.¦Nhiệt độ cao hơn làm mô hình khiêm tốn hơn, và lỗi duy nhất của nó đỡ tốn hơn.'],
      ['[[800, 0, 0], [0, 0, 0]], [0, 2], 1', '~(0.5493061443, 1.7320508076, 0.5493061443, 1)', 'A score of 800 must not produce nan.¦Điểm 800 không được sinh ra nan.'], ['[[3, 1, 0], [0, 1, 3]], [0, 1], 2', '~(0.9643687841, 2.6231313716, 0.9059592565, 1)']],
    sai: [['The loss looks only at the true species.¦Mất mát chỉ nhìn vào loài đúng.', '-L[np.arange(len(L)), truth]', '-L.max(axis=1)'],
      ['The doubt is weighted with the chances, not with the log chances alone.¦Độ phân vân phải nhân với các khả năng, không chỉ cộng logarit.', '(np.exp(L) * L).sum(axis=1)', 'L.mean(axis=1)'],
      ['The perplexity belongs to the natural logarithm, so use e.¦Perplexity đi với logarit tự nhiên nên phải dùng e.', 'np.exp(loss)', '2 ** loss'],
      ['Divide the scores by T first.¦Bạn chia điểm cho T trước.', 'dtype=float) / T', 'dtype=float)']],
    khac: `
import math
losses, doubts = [], []
for row, t in zip(scores, truth):
    row = [v / T for v in row]
    m = max(row)
    weights = [math.exp(v - m) for v in row]
    total = math.fsum(weights)
    losses.append(math.log(total) - (row[t] - m))
    doubts.append(-math.fsum(w / total * math.log(w / total) for w in weights if w > 0))
mean = math.fsum(losses) / len(losses)
return mean, math.exp(mean), math.fsum(doubts) / len(doubts), losses.index(max(losses))`,
    goiY: 'Get L right first: every row of e^L must add up to 1.¦Bạn làm đúng L trước: mỗi hàng của e^L phải cộng lại bằng 1.',
    tip: '`L[np.arange(len(L)), truth]` picks one number per row.¦`L[np.arange(len(L)), truth]` lấy ra mỗi hàng một số.',
    gt: 'Loss and doubt answer different questions. In the second test the model is quite sure (doubt 0.37) but one of its three answers is wrong, so the loss is twice as large. When both numbers agree, the model knows how much it knows.¦Mất mát và độ phân vân trả lời hai câu hỏi khác nhau. Ở ca thứ hai, mô hình khá chắc (độ phân vân 0,37) nhưng sai một trong ba câu, nên mất mát lớn gấp đôi. Khi hai con số khớp nhau, mô hình biết mình biết tới đâu.',
    mau: 'choosing T on validation data so that the loss becomes smallest is called temperature scaling. It repairs overconfident models without changing a single answer.¦chọn T trên tập kiểm định sao cho mất mát nhỏ nhất gọi là temperature scaling. Nó chữa mô hình quá tự tin mà không đổi câu trả lời nào.',
  }));
