import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-9-4-cross-entropy-kl',
  doc({
    ten: 'Three quiz players¦Ba người chơi đố vui',
    mo: 'In a quiz a player does not just answer. She says how sure she is about every option. The penalty looks only at the chance she gave to the true answer: `-log(chance)`, with the natural logarithm. The loss of a player is the average penalty.\nBeing sure and right costs almost nothing. Being sure and wrong costs a lot.\nTo read a loss, apply exp: exp(loss) says between how many equally likely options the player seemed to hesitate.¦Trong trò đố vui này, người chơi không chỉ trả lời mà còn nói mình chắc bao nhiêu với từng lựa chọn. Khoản phạt chỉ nhìn khả năng mà người đó dành cho đáp án đúng: `-log(khả năng)`, dùng logarit tự nhiên. Mất mát của người chơi là khoản phạt trung bình.\nChắc mà đúng thì gần như không mất gì. Chắc mà sai thì phải trả đắt.\nMuốn đọc một con số mất mát, bạn áp exp: exp(mất mát) cho biết người chơi trông như đang phân vân giữa mấy lựa chọn ngang nhau.',
    setup: 'from math import exp, log\n\ndef loss(chances_of_truth):\n    return sum(-log(c) for c in chances_of_truth) / len(chances_of_truth)',
    hoi: ['loss([1.0, 1.0])', 'exp(loss([0.25, 0.25, 0.25]))', 'loss([0.6, 0.6]) < loss([0.99, 0.01])'], dap: ['0.0', '4.0', 'True'],
    sai: [['log(1) = 0: no surprise at all.¦log(1) = 0: không bất ngờ chút nào.', 0, '1.0'], ['exp undoes the logarithm: 1 / 0.25.¦exp gỡ logarit ra: 1 / 0,25.', 1, '0.25'], ['-log(0.01) is about 4.6. One such mistake ruins the average.¦-log(0,01) khoảng 4,6. Một lỗi như vậy làm hỏng cả trung bình.', 2, 'False']],
    goiY: 'You need no calculator: -log(1/4) = log(4), and exp(log(4)) = 4.¦Bạn không cần máy tính: -log(1/4) = log(4), và exp(log(4)) = 4.',
    gt: 'The careful player with 0.6 twice beats the boaster who was almost sure both times and wrong once. A fresh model with K options should start near log(K), as if it only guessed.¦Người thận trọng với hai lần 0,6 thắng kẻ khoe khoang gần như chắc chắn cả hai lần mà sai một lần. Mô hình mới tinh với K lựa chọn nên bắt đầu quanh log(K), như thể nó chỉ đoán mò.',
    mau: 'this is `CrossEntropyLoss`. If the first loss of a 10-class model is far from log(10) ≈ 2.30, look for a mistake before you train on.¦đây chính là `CrossEntropyLoss`. Nếu mất mát đầu tiên của mô hình 10 lớp nằm xa log(10) ≈ 2,30, bạn nên tìm lỗi trước khi huấn luyện tiếp.',
  }),
  viet({
    ten: 'Flag signals for two harbours¦Tín hiệu cờ cho hai bến cảng',
    mo: 'A harbour sends messages with flags. Frequent messages get short signals, rare ones get long signals. If harbour B copies the code of harbour A, but has other habits, its signals are longer than necessary.\nThree numbers describe this. P is what really happens at harbour B, Q is what the copied code expects.\nEntropy H(P): the average length with the best code for P: sum of -p × log(p).\nCross-entropy H(P, Q): the average length when the code was made for Q: sum of -p × log(q).\nKL(P, Q): the waste, H(P, Q) - H(P).\nA word about the unit. With log2 these lengths would be counted in bits, that is, in yes-or-no signs. Here you use the natural logarithm, as most machine learning libraries do. The idea is the same, but the unit is called nat and the numbers are smaller (1 bit ≈ 0.693 nats). So do not read them as a number of flags.¦Một bến cảng gửi tin bằng cờ. Tin hay gặp có tín hiệu ngắn, tin hiếm có tín hiệu dài. Nếu bến B chép bộ mã của bến A mà thói quen lại khác thì tín hiệu của nó dài hơn mức cần thiết.\nBa con số mô tả chuyện này. P là điều xảy ra thật ở bến B, Q là điều mà bộ mã chép về nghĩ sẽ xảy ra.\nEntropy H(P): độ dài trung bình với bộ mã tốt nhất cho P, tức tổng của -p × log(p).\nCross-entropy H(P, Q): độ dài trung bình khi bộ mã được làm cho Q, tức tổng của -p × log(q).\nKL(P, Q): phần lãng phí, bằng H(P, Q) - H(P).\nNói thêm về đơn vị. Nếu dùng log2 thì các độ dài này đếm bằng bit, tức bằng số dấu hiệu có hoặc không. Ở đây bạn dùng logarit tự nhiên, giống đa số thư viện học máy. Ý vẫn vậy, chỉ có đơn vị đổi tên thành nat và con số nhỏ đi (1 bit ≈ 0,693 nat). Vì thế bạn đừng đọc chúng thành số lá cờ.',
    spec: ['`P` and `Q` are lists of the same length with chances; each list adds up to 1. Use the natural logarithm.¦`P` và `Q` là hai danh sách khả năng dài bằng nhau; mỗi danh sách cộng lại bằng 1. Bạn dùng logarit tự nhiên.',
      'A message with p = 0 never happens. Leave it out of both sums, whatever q is.¦Tin có p = 0 không bao giờ xảy ra. Bạn bỏ nó khỏi cả hai tổng, bất kể q là bao nhiêu.',
      'If some message has p > 0 but q = 0, the code has no signal for something that happens: cross and kl are then `None`.¦Nếu có tin với p > 0 mà q = 0, tức là bộ mã không có tín hiệu cho chuyện vẫn xảy ra, thì cross và kl là `None`.',
      'Return `(entropy, cross, kl)`. By hand: P = [1, 0], Q = [0.8, 0.2]. The entropy is 0, cross is -log(0.8) ≈ 0.2231, and kl is the same.¦Bạn trả `(entropy, cross, kl)`. Tính tay: P = [1, 0], Q = [0.8, 0.2]. Entropy bằng 0, cross là -log(0,8) ≈ 0,2231 và kl cũng bằng vậy.'],
    ham: 'code_waste(P, Q)',
    giai: `
from math import log
entropy = 0.0
cross = 0.0
for p, q in zip(P, Q):
    if p == 0:
        continue
    entropy -= p * log(p)
    if q == 0:
        cross = None
    elif cross is not None:
        cross -= p * log(q)
if cross is None:
    return entropy, None, None
return entropy, cross, cross - entropy`,
    ca: [['[1, 0], [0.8, 0.2]', '~(0.0, 0.2231435513, 0.2231435513)'], ['[0.5, 0.5], [0.75, 0.25]', '~(0.6931471806, 0.8369882168, 0.1438410362)'], ['[0.75, 0.25], [0.5, 0.5]', '~(0.5623351446, 0.6931471806, 0.1308120359)', 'The same two lists the other way round give another waste. KL is not a distance.¦Cũng hai danh sách ấy đổi vai cho ra phần lãng phí khác. KL không phải là khoảng cách.'],
      ['[0.2, 0.3, 0.5], [0.2, 0.3, 0.5]', '~(1.0296530141, 1.0296530141, 0.0)', 'The right code wastes nothing.¦Bộ mã đúng thì không lãng phí gì.'], ['[0.5, 0.5, 0], [1, 0, 0]', '~(0.6931471806, None, None)'], ['[0.5, 0.5, 0], [0.5, 0.5, 0]', '~(0.6931471806, 0.6931471806, 0.0)', 'q = 0 does no harm for a message that never happens.¦q = 0 không gây hại gì với tin không bao giờ xảy ra.']],
    sai: [['In cross the logarithm looks at q, the weight stays p.¦Trong cross, logarit nhìn vào q, còn trọng số vẫn là p.', 'cross -= p * log(q)', 'cross -= q * log(p)'],
      ['A message that never happens can be ignored.¦Tin không bao giờ xảy ra thì bỏ qua được.', '    if p == 0:\n        continue\n    entropy -= p * log(p)', '    if p > 0:\n        entropy -= p * log(p)'],
      ['The waste is cross minus entropy.¦Phần lãng phí là cross trừ entropy.', 'cross - entropy', 'cross']],
    khac: `
import math
seen = [(p, q) for p, q in zip(P, Q) if p]
h = math.fsum(p * math.log(1 / p) for p, _ in seen)
if any(q == 0 for _, q in seen):
    return h, None, None
waste = math.fsum(p * math.log(p / q) for p, q in seen)
return h, h + waste, waste`,
    goiY: 'Go through the pairs (p, q) and decide first: p = 0? Then: q = 0?¦Bạn duyệt từng cặp (p, q) và xét trước: p = 0? Rồi mới tới: q = 0?',
    gt: 'The entropy belongs to the world and no code can beat it. Only the waste depends on Q. So when training pushes the cross-entropy down, it can only shrink the KL part.¦Entropy thuộc về thế giới thật, không bộ mã nào vượt qua được. Chỉ phần lãng phí là phụ thuộc Q. Vì vậy khi huấn luyện đẩy cross-entropy xuống, nó chỉ co được phần KL.',
    mau: 'distillation uses the KL between a large and a small model, and with softened labels the loss never reaches 0 because of the entropy part.¦kỹ thuật chưng cất dùng KL giữa mô hình lớn và mô hình nhỏ. Còn khi nhãn được làm mềm, mất mát không bao giờ về 0 vì vướng phần entropy.',
  }),
  viet({
    ten: 'Three weather apps, one accuracy¦Ba ứng dụng thời tiết, cùng một độ chính xác',
    mo: 'Three weather apps are right equally often. Still, one of them is worth more: it says 51 % when it is unsure and 98 % when it is sure. Accuracy does not see this difference, the loss does.\nFor every day you have the chances that the app gave to all kinds of weather, and the position of the weather that really came.¦Ba ứng dụng thời tiết đoán đúng nhiều như nhau. Vậy mà có một ứng dụng đáng giá hơn: nó nói 51 % khi chưa chắc và 98 % khi chắc. Độ chính xác không nhìn thấy khác biệt này, mất mát thì thấy.\nVới mỗi ngày, bạn có khả năng mà ứng dụng dành cho từng kiểu thời tiết, và vị trí của kiểu thời tiết đã xảy ra thật.',
    spec: ['`days` is a non-empty list of pairs `(chances, truth)`. `chances` is a list of K numbers above 0 that add up to 1, one per kind of weather. K is at least 2 and the same on every day. `truth` is a position in this list, counted from 0.¦`days` là danh sách không rỗng gồm các cặp `(chances, truth)`. `chances` là danh sách K số lớn hơn 0, cộng lại bằng 1, mỗi kiểu thời tiết một số. K ít nhất bằng 2 và ngày nào cũng như nhau. `truth` là một vị trí trong danh sách, đếm từ 0.',
      '`loss` is the average of -log(chance of the truth), natural logarithm. `accuracy` is the share of days on which the largest chance stands at the position `truth`; the largest is never tied.¦`loss` là trung bình của -log(khả năng dành cho điều đã xảy ra), logarit tự nhiên. `accuracy` là tỷ lệ những ngày mà khả năng lớn nhất nằm đúng vị trí `truth`; số lớn nhất không bao giờ bị trùng.',
      '`better` is `True` when the loss is smaller than log(K), where K is the length of `chances`. An app that always gives 1/K to everything has exactly this loss. No test lies on the limit.¦`better` là `True` khi loss nhỏ hơn log(K), với K là độ dài của `chances`. Ứng dụng lúc nào cũng cho mọi thứ 1/K có đúng mức mất mát này. Không ca nào nằm ngay giới hạn.',
      'Return `(loss, accuracy, better)`. By hand: one day ([0.7, 0.3], 0) has the loss -log(0.7) ≈ 0.357, accuracy 1, and log(2) ≈ 0.693, so better is True.¦Bạn trả `(loss, accuracy, better)`. Tính tay: một ngày ([0.7, 0.3], 0) có loss -log(0,7) ≈ 0,357, accuracy 1, và log(2) ≈ 0,693 nên better là True.'],
    ham: 'judge_app(days)',
    giai: `
from math import log
losses = [-log(chances[truth]) for chances, truth in days]
right = [max(range(len(chances)), key=lambda i: chances[i]) == truth for chances, truth in days]
loss = sum(losses) / len(days)
return loss, sum(right) / len(days), loss < log(len(days[0][0]))`,
    ca: [['[([0.7, 0.3], 0)]', '~(0.3566749439, 1.0, True)'], ['[([0.51, 0.49], 0), ([0.49, 0.51], 1)]', '~(0.6733445533, 1.0, True)', 'Always right, but hardly surer than a coin.¦Lúc nào cũng đúng, nhưng chỉ chắc hơn tung đồng xu một chút.'], ['[([0.7, 0.2, 0.1], 0), ([0.1, 0.8, 0.1], 1)]', '~(0.2899092476, 1.0, True)'],
      ['[([0.98, 0.01, 0.01], 0), ([0.01, 0.98, 0.01], 2)]', '~(2.3126864467, 0.5, False)', 'Half of the days right, and still worse than guessing: the one mistake was made with full confidence.¦Đúng nửa số ngày mà vẫn tệ hơn đoán mò: lỗi duy nhất được phạm với sự tự tin tuyệt đối.'], ['[([0.4, 0.3, 0.3], 0), ([0.3, 0.4, 0.3], 2)]', '~(1.0601317681, 0.5, True)']],
    sai: [['The loss looks at the chance of the truth, not at the largest chance.¦Mất mát nhìn khả năng của điều đã xảy ra, không phải khả năng lớn nhất.', '-log(chances[truth])', '-log(max(chances))'],
      ['The limit is log(K) with K kinds of weather.¦Mốc là log(K) với K kiểu thời tiết.', 'log(len(days[0][0]))', 'log(2)'],
      ['The average runs over the days.¦Trung bình tính theo số ngày.', 'loss = sum(losses) / len(days)', 'loss = sum(losses)']],
    khac: `
import math
K, product, hits = len(days[0][0]), 0.0, 0
for chances, truth in days:
    product += math.log(1.0 / chances[truth])
    hits += all(chances[truth] >= c for c in chances)
mean = product / len(days)
return mean, hits / len(days), math.exp(mean) < K`,
    goiY: 'Compute the two lists, losses and right answers, one after the other.¦Bạn tính lần lượt hai danh sách: các khoản mất mát và các câu đúng.',
    gt: 'The fourth and the fifth app both reach an accuracy of 0.5. Their losses are 2.31 and 1.06. If you plan a picnic by the percentages, you want the second one.¦Ứng dụng thứ tư và thứ năm cùng đạt độ chính xác 0,5. Mất mát của chúng là 2,31 và 1,06. Nếu bạn dựa vào tỷ lệ phần trăm để hẹn đi dã ngoại, bạn sẽ muốn ứng dụng sau.',
    mau: 'watch both curves during training. When accuracy stays the same while the validation loss climbs, the model is becoming too sure of its mistakes.¦khi huấn luyện, bạn theo dõi cả hai đường. Độ chính xác đứng yên mà mất mát trên tập kiểm định leo lên nghĩa là mô hình ngày càng tự tin vào chỗ sai của nó.',
  }));
