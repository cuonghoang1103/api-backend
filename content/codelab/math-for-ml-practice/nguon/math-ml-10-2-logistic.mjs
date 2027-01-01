import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-10-2-logistic',
  doc({
    ten: 'Betting on the frog race¦Đặt cược cuộc đua ếch',
    mo: 'At a frog race people speak in odds. "3 to 1" means: 3 chances to win against 1 to lose, so the chance is 3 / (3 + 1) = 0.75. Odds are chance / (1 - chance).\nLogistic regression predicts such a chance p. The result y is 1 for a win and 0 for a loss. When you work out how the loss changes with the raw score of the model, all fractions cancel and something very short remains: `p - y`. For a weight, multiply by its input x: `(p - y) × x`.¦Ở cuộc đua ếch, người ta nói bằng tỷ lệ cược (odds). "3 ăn 1" nghĩa là: 3 phần thắng so với 1 phần thua, nên khả năng thắng là 3 / (3 + 1) = 0,75. Odds bằng khả năng / (1 - khả năng).\nHồi quy logistic dự báo khả năng p như thế. Kết quả y là 1 nếu thắng và 0 nếu thua. Khi tính xem mất mát thay đổi thế nào theo điểm thô của mô hình, mọi phân số triệt tiêu nhau và chỉ còn một thứ rất ngắn: `p - y`. Với một trọng số thì nhân thêm đầu vào x của nó: `(p - y) × x`.',
    setup: 'def odds(p):\n    return p / (1 - p)\n\ndef slope(p, y, x):\n    return (p - y) * x',
    hoi: ['odds(0.75)', 'slope(0.75, 1, 4)', 'slope(0.75, 0, 4)'], dap: ['3.0', '-1.0', '3.0'],
    sai: [['0.75 against 0.25.¦0,75 so với 0,25.', 0, '0.75'], ['p - y = 0.75 - 1 = -0.25, times 4.¦p - y = 0,75 - 1 = -0,25, nhân 4.', 1, '1.0'], ['p - y = 0.75 - 0, times 4.¦p - y = 0,75 - 0, nhân 4.', 2, '-3.0']],
    goiY: 'Compute p - y first. It is negative when the frog won.¦Bạn tính p - y trước. Nó âm khi con ếch thắng.',
    gt: 'The frog won and the model had said 75 %: a small push upwards. The frog lost: a push down that is three times as strong. The slope is just the mistake, measured in the size of the input.¦Ếch thắng mà mô hình đã nói 75 %: chỉ cần đẩy lên nhẹ. Ếch thua: đẩy xuống mạnh gấp ba. Độ dốc chính là phần sai, đo theo độ lớn của đầu vào.',
    mau: 'every classifier that ends in softmax or sigmoid starts its backward pass with p - y. That is why these pairs of output and loss are so popular.¦mọi bộ phân loại kết thúc bằng softmax hay sigmoid đều bắt đầu lượt lan truyền ngược bằng p - y. Vì vậy cặp đầu ra và mất mát này được dùng rất nhiều.',
  }),
  viet({
    ten: 'Will the cat come home tonight?¦Tối nay con mèo có về nhà không?',
    mo: 'Every evening you note some numbers, for example the hours of rain and the bowls of food, and whether the cat came home. A model turns the numbers into a chance:\nscore z = w[0] × x[0] + w[1] × x[1] + … + b, and then chance p = 1 / (1 + e^(-z)).\nNow let the model learn for one step. The mistake of an evening is e = p - y, where y is 1 if the cat came. The slope of a weight is the average of e × (its input) over all evenings, and the slope of b is the average of e.¦Mỗi tối bạn ghi vài con số, ví dụ số giờ mưa và số bát thức ăn, kèm theo việc con mèo có về nhà hay không. Mô hình đổi các số đó thành khả năng:\nđiểm z = w[0] × x[0] + w[1] × x[1] + … + b, rồi khả năng p = 1 / (1 + e^(-z)).\nGiờ hãy cho mô hình học một bước. Phần sai của một tối là e = p - y, với y là 1 nếu mèo về. Độ dốc của một trọng số là trung bình của e × (đầu vào của nó) qua mọi buổi tối, còn độ dốc của b là trung bình của e.',
    spec: ['`rows` is a non-empty list of evenings, each a list with as many numbers as `w`. `came` holds 1 or 0 per evening. `w` is a list, `b` a number.¦`rows` là danh sách buổi tối không rỗng, mỗi buổi là danh sách có số phần tử bằng `w`. `came` ghi 1 hoặc 0 cho mỗi buổi. `w` là danh sách, `b` là một số.',
      'Compute all mistakes with the old w and b. Only then change them: new w[j] = w[j] - rate × slope of w[j], new b = b - rate × slope of b.¦Bạn tính mọi phần sai bằng w và b cũ. Sau đó mới sửa: w[j] mới = w[j] - rate × độ dốc của w[j], b mới = b - rate × độ dốc của b.',
      'Scores may be as large as 1000 or -1000. For a negative z use p = e^z / (1 + e^z), otherwise e^(-z) becomes too large and Python stops with an error.¦Điểm có thể lớn tới 1000 hoặc nhỏ tới -1000. Với z âm, bạn dùng p = e^z / (1 + e^z), nếu không thì e^(-z) quá lớn và Python dừng lại báo lỗi.',
      'Return `(new_w, new_b)`: a list of floats and a float, and leave the list `w` unchanged. By hand: rows [[2]], came [1], w = [0], b = 0, rate 1. z = 0, p = 0.5, e = -0.5. new_w = [0 + 1] = [1] and new_b = 0.5.¦Bạn trả `(new_w, new_b)`: một danh sách số thực và một số thực, đồng thời giữ nguyên danh sách `w`. Tính tay: rows [[2]], came [1], w = [0], b = 0, rate 1. z = 0, p = 0,5, e = -0,5. new_w = [0 + 1] = [1] và new_b = 0,5.'],
    ham: 'learn_once(rows, came, w, b, rate)',
    truoc: '\nold = [0.5, -1]\n',
    giai: `
from math import exp
def chance(z):
    if z >= 0:
        return 1 / (1 + exp(-z))
    return exp(z) / (1 + exp(z))
n = len(rows)
mistakes = [chance(sum(wi * xi for wi, xi in zip(w, row)) + b) - y for row, y in zip(rows, came)]
new_w = [w[j] - rate * sum(e * row[j] for e, row in zip(mistakes, rows)) / n for j in range(len(w))]
return new_w, float(b - rate * sum(mistakes) / n)`,
    ca: [['[[2]], [1], [0], 0, 1', '([1.0], 0.5)'], ['[[1, 0], [3, 2]], [0, 1], [0, 0], 0, 0.5', '([0.25, 0.25], 0.0)'], ['[[1, 0], [3, 2]], [0, 1], [0.5, -1], 0.25, 0.5', '~([0.7518377009, -0.7189117496], 0.2207494504)'],
      ['[[1000], [-1000]], [1, 0], [1], 0, 0.1', '~([1.0], 0.0)', 'The model is already sure and right, so nothing changes.¦Mô hình đã chắc và đúng nên không có gì thay đổi.'], ['[[1000]], [0], [1], 0, 0.1', '~([-99.0], -0.1)', 'Completely sure and wrong: the push has full strength.¦Chắc tuyệt đối mà sai: lực đẩy mạnh hết cỡ.'],
      ['=(learn_once([[1, 0], [3, 2]], [0, 1], old, 0.25, 0.5) and old)', '[0.5, -1]', 'The list w of the caller must stay as it was.¦Danh sách w của người gọi phải giữ nguyên.']],
    sai: [['The mistake is p - y, and you step against it.¦Phần sai là p - y, và bạn đi ngược lại.', ' + b) - y for', ' + b) + y for'],
      ['Every weight has its own input x[j].¦Mỗi trọng số có đầu vào x[j] của riêng nó.', 'sum(e * row[j] for e, row in zip(mistakes, rows)) / n', 'sum(mistakes) / n'],
      ['Take the average over the evenings.¦Bạn lấy trung bình qua các buổi tối.', 'float(b - rate * sum(mistakes) / n)', 'float(b - rate * sum(mistakes))'],
      ['Build a new list instead of changing w.¦Bạn tạo danh sách mới thay vì sửa w.', 'return new_w,', 'w[:] = new_w\nreturn new_w,']],
    khac: `
from math import tanh
total = [0.0] * len(w)
shift = 0.0
for row, y in zip(rows, came):
    z = b
    for wi, xi in zip(w, row):
        z += wi * xi
    e = 0.5 + 0.5 * tanh(z / 2) - y  # the same sigmoid in another dress
    shift += e
    for j, xi in enumerate(row):
        total[j] += e * xi
k = rate / len(rows)
return [wi - k * t for wi, t in zip(w, total)], b - k * shift`,
    goiY: 'Print the list of mistakes for the second test. With w = 0 every chance is 0.5, so they are 0.5 and -0.5.¦Bạn in danh sách phần sai của ca thứ hai. Với w = 0, mọi khả năng là 0,5 nên chúng là 0,5 và -0,5.',
    gt: 'Rain and food push the weights only on evenings when the model was wrong, and more when the input was large. In the last but one test the slope is 1000 times the mistake: that is why inputs should be brought to a similar size first.¦Mưa và thức ăn chỉ đẩy trọng số vào những tối mô hình sai, và đẩy mạnh hơn khi đầu vào lớn. Ở ca kế cuối, độ dốc lớn gấp 1000 lần phần sai: vì vậy nên đưa các đầu vào về độ lớn gần nhau trước.',
    mau: 'the last layer of nearly every classifier learns with this step. In matrix form it is one line: `X.T @ (p - y) / n`.¦tầng cuối của gần như mọi bộ phân loại học bằng bước này. Viết theo ma trận chỉ còn một dòng: `X.T @ (p - y) / n`.',
  }),
  viet({
    ten: 'When should the lifeguard whistle?¦Khi nào cứu hộ nên thổi còi?',
    mo: 'A model gives each swimmer a score z, and the chance of trouble is p = 1 / (1 + e^(-z)). From which chance on should the lifeguard whistle? Not from 0.5. A needless whistle is a small annoyance, a missed emergency is terrible.\nSay a needless whistle costs `cost_alarm` and a missed one costs `cost_miss`. Whistle when staying silent would cost more on average: p × cost_miss ≥ (1 - p) × cost_alarm. Solved for p, this gives the threshold `t = cost_alarm / (cost_alarm + cost_miss)`.\nThe same border can be drawn on the raw score: p reaches t exactly when z reaches `log(t / (1 - t))`. Then no sigmoid is needed at all.¦Mô hình cho mỗi người bơi một điểm z, và khả năng gặp nạn là p = 1 / (1 + e^(-z)). Từ khả năng nào trở lên thì cứu hộ nên thổi còi? Không phải từ 0,5. Thổi còi thừa chỉ hơi phiền, còn bỏ sót một ca nguy cấp thì rất tệ.\nGiả sử thổi thừa tốn `cost_alarm` và bỏ sót tốn `cost_miss`. Hãy thổi khi im lặng tính trung bình sẽ tốn hơn: p × cost_miss ≥ (1 - p) × cost_alarm. Giải theo p thì được ngưỡng `t = cost_alarm / (cost_alarm + cost_miss)`.\nCó thể vạch cùng ranh giới ấy ngay trên điểm thô: p chạm t đúng lúc z chạm `log(t / (1 - t))`. Khi đó chẳng cần sigmoid nữa.',
    spec: ['`scores` is a list of numbers z, possibly very large or very small. Both costs are above 0.¦`scores` là danh sách số z, có thể rất lớn hoặc rất nhỏ. Cả hai chi phí đều lớn hơn 0.',
      'Return `(t, border, whistles)`. `t` is the threshold for the chance and `border` the threshold for the score, both floats, with the natural logarithm.¦Bạn trả `(t, border, whistles)`. `t` là ngưỡng cho khả năng, `border` là ngưỡng cho điểm, cả hai là số thực, dùng logarit tự nhiên.',
      '`whistles` is a list of bools, one per score: True when z is at least `border`. No score lies exactly on it.¦`whistles` là danh sách bool, mỗi điểm một giá trị: True khi z lớn hơn hoặc bằng `border`. Không điểm nào nằm đúng ngay ranh giới.',
      'By hand: cost_alarm = 1, cost_miss = 3. t = 1/4 and border = log(0.25 / 0.75) = log(1/3) ≈ -1.0986. A score of -1 is enough to whistle.¦Tính tay: cost_alarm = 1, cost_miss = 3. t = 1/4 và border = log(0,25 / 0,75) = log(1/3) ≈ -1,0986. Điểm -1 là đủ để thổi còi.'],
    ham: 'whistle_rule(scores, cost_alarm, cost_miss)',
    giai: `
from math import log
t = cost_alarm / (cost_alarm + cost_miss)
border = log(t / (1 - t))
return t, border, [z >= border for z in scores]`,
    ca: [['[-2, -1, 0, 2], 1, 3', '~(0.25, -1.0986122887, [False, True, True, True])'], ['[-0.5, 0.5], 1, 1', '(0.5, 0.0, [False, True])', 'Equal costs lead back to the famous 0.5.¦Hai chi phí bằng nhau thì quay về con số 0,5 quen thuộc.'], ['[1, 1.3, 1.4, 900], 4, 1', '~(0.8, 1.3862943611, [False, False, True, True])', 'Here the whistle is the expensive mistake.¦Ở đây thổi còi thừa mới là lỗi đắt giá.'],
      ['[-6, -7, -900], 1, 1000', '~(0.000999001, -6.907755279, [True, False, False])'], ['[], 1, 3', '~(0.25, -1.0986122887, [])']],
    sai: [['The more a miss costs, the lower the threshold must be.¦Bỏ sót càng đắt thì ngưỡng càng phải thấp.', 'cost_alarm / (cost_alarm + cost_miss)', 'cost_miss / (cost_alarm + cost_miss)'],
      ['Compare scores with the border for scores, not with t.¦Bạn so điểm với ranh giới của điểm, đừng so với t.', 'z >= border', 'z >= t'],
      ['The border is the log of the odds, not the log of t.¦Ranh giới là logarit của odds, không phải logarit của t.', 'log(t / (1 - t))', 'log(t)']],
    khac: `
from fractions import Fraction
from math import log
share = Fraction(cost_alarm) / (Fraction(cost_alarm) + Fraction(cost_miss))
# t / (1 - t) is simply cost_alarm / cost_miss
line = log(cost_alarm) - log(cost_miss)
return float(share), line, [not z < line for z in scores]`,
    goiY: 'Check with equal costs: t must be 0.5 and the border 0.¦Bạn kiểm với hai chi phí bằng nhau: t phải là 0,5 và ranh giới là 0.',
    gt: 'The odds t / (1 - t) are just cost_alarm / cost_miss. If a miss is 1000 times as bad, one chance in a thousand is already enough to whistle. The model stays the same, only the decision changes.¦Odds t / (1 - t) chính là cost_alarm / cost_miss. Nếu bỏ sót tệ gấp 1000 lần thì chỉ một phần nghìn khả năng cũng đủ để thổi còi. Mô hình vẫn vậy, chỉ có quyết định thay đổi.',
    mau: 'the threshold belongs to the people who carry the costs, not to the training code. This rule is only right when the chances of the model can be trusted.¦ngưỡng thuộc về những người gánh chi phí, không thuộc về mã huấn luyện. Quy tắc này chỉ đúng khi khả năng mà mô hình đưa ra là đáng tin.',
  }));
