import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-9-1-mle',
  doc({
    ten: 'A bottle cap that lands on its edge¦Nắp chai rơi nghiêng',
    mo: 'You throw a bottle cap 4 times. It lands open side up 3 times and once upside down. What is its real chance p of landing open side up? Nobody knows, but you can compare candidates.\nFor each candidate p, ask: how likely are exactly the throws that I saw? That is p × p × p × (1 - p). This number is called the likelihood of p. The candidate that makes the seen data most likely wins. The method is called maximum likelihood.¦Bạn ném một nắp chai 4 lần. Ba lần nó nằm ngửa, một lần nằm úp. Khả năng nằm ngửa thật sự p là bao nhiêu? Không ai biết, nhưng bạn có thể so các ứng viên.\nVới mỗi ứng viên p, bạn hỏi: đúng những lần ném mình vừa thấy có khả năng xảy ra bao nhiêu? Đó là p × p × p × (1 - p). Con số này gọi là likelihood của p. Ứng viên nào làm dữ liệu đã thấy dễ xảy ra nhất thì thắng. Cách làm này tên là maximum likelihood.',
    setup: 'def likelihood(p):\n    return p ** 3 * (1 - p)',
    hoi: ['likelihood(0.5)', 'likelihood(1.0)', 'likelihood(0.75) > likelihood(0.9)'], dap: ['0.0625', '0.0', 'True'],
    sai: [['0.5 × 0.5 × 0.5 × 0.5.¦0,5 × 0,5 × 0,5 × 0,5.', 0, '0.5'], ['p = 1 says "never upside down", but you saw it once.¦p = 1 nghĩa là "không bao giờ úp", nhưng bạn đã thấy một lần úp.', 1, '1.0'], ['About 0.105 against 0.073.¦Khoảng 0,105 so với 0,073.', 2, 'False']],
    goiY: 'Multiply four numbers: three times p and once 1 - p.¦Bạn nhân bốn con số: ba lần p và một lần 1 - p.',
    gt: 'The winner is 0.75, exactly the share you saw, 3 of 4. And a candidate that calls something impossible is out as soon as it happens once.¦Bên thắng là 0,75, đúng bằng tỷ lệ bạn đã thấy, 3 trên 4. Còn ứng viên nào nói một chuyện là không thể thì bị loại ngay khi chuyện đó xảy ra một lần.',
    mau: 'training a classifier is the same search. The weights are the candidates, and the best ones make the true labels as likely as possible.¦huấn luyện bộ phân loại cũng là cuộc tìm kiếm này. Các bộ trọng số là ứng viên, và bộ tốt nhất làm cho các nhãn đúng dễ xảy ra nhất.',
  }),
  viet({
    ten: 'The candidate list of the fortune teller¦Danh sách ứng viên của thầy bói',
    mo: 'A fortune teller at the fair is right on some evenings and wrong on others. You keep a list of her hits and misses, and a list of candidates for her true hit chance p. Which candidate explains the evenings best?\nMultiply over all evenings: p for a hit, 1 - p for a miss. This product is the likelihood.¦Bà thầy bói ở hội chợ tối đúng tối sai. Bạn có danh sách những lần bà đoán trúng hay trật, và một danh sách ứng viên cho khả năng đoán trúng thật sự p. Ứng viên nào giải thích các buổi tối đó tốt nhất?\nBạn nhân dồn qua mọi buổi tối: p cho lần trúng, 1 - p cho lần trật. Tích này là likelihood.',
    spec: ['`hits` is a list of bools (True for a hit). `candidates` is a non-empty list of numbers from 0 to 1, in any order.¦`hits` là danh sách bool (True là trúng). `candidates` là danh sách không rỗng gồm các số từ 0 tới 1, thứ tự tuỳ ý.',
      'For an empty list `hits` the likelihood of every candidate is 1.¦Khi `hits` rỗng thì likelihood của mọi ứng viên bằng 1.',
      'Return `(best, likelihood)`: the candidate with the largest likelihood and that likelihood, both floats. On a tie take the candidate that stands first in the list.¦Bạn trả `(best, likelihood)`: ứng viên có likelihood lớn nhất và chính likelihood đó, cả hai là số thực. Bằng nhau thì lấy ứng viên đứng trước trong danh sách.',
      'By hand: hits [True, False], candidates [0.5, 0.9]. 0.5 × 0.5 = 0.25 and 0.9 × 0.1 = 0.09, so 0.5 wins.¦Tính tay: hits là [True, False], candidates là [0.5, 0.9]. 0,5 × 0,5 = 0,25 và 0,9 × 0,1 = 0,09, vậy 0,5 thắng.'],
    ham: 'best_candidate(hits, candidates)', de: true,
    giai: `
best, top = None, -1.0
for p in candidates:
    value = 1.0
    for hit in hits:
        value *= p if hit else 1 - p
    if value > top:
        best, top = p, value
return float(best), float(top)`,
    ca: [['[True, False], [0.5, 0.9]', '(0.5, 0.25)'], ['[True, True, False, True], [0, 0.25, 0.5, 0.75, 1]', '(0.75, 0.10546875)'], ['[False, False, False], [0.5, 0, 0.25]', '(0.0, 1.0)', 'Three misses: "never right" explains them perfectly. Keep the ends 0 and 1 in the race.¦Trật cả ba lần: "không bao giờ trúng" giải thích trọn vẹn. Bạn đừng loại hai đầu 0 và 1.'],
      ['[True] * 5, [0.5, 0.9]', '~(0.9, 0.59049)'], ['[True, False], [0.25, 0.75]', '(0.25, 0.1875)', 'Both candidates explain the data equally well. Take the first.¦Hai ứng viên giải thích dữ liệu tốt ngang nhau. Bạn lấy ứng viên đứng trước.'], ['[], [0.3, 0.6]', '(0.3, 1.0)']],
    sai: [['A miss has the chance 1 - p.¦Lần trật có khả năng 1 - p.', 'p if hit else 1 - p', 'p'],
      ['On a tie the first candidate stays.¦Bằng nhau thì giữ ứng viên đứng trước.', 'if value > top:', 'if value >= top:'],
      ['Multiply the chances, do not add them.¦Bạn nhân các khả năng, đừng cộng.', 'value *= p if hit else 1 - p', 'value += p if hit else 1 - p']],
    khac: `
yes = sum(hits)
no = len(hits) - yes
values = [p ** yes * (1 - p) ** no for p in candidates]
i = values.index(max(values))
return candidates[i] * 1.0, values[i] * 1.0`,
    goiY: 'Write a small table on paper: one row per candidate, one factor per evening.¦Bạn kẻ một bảng nhỏ ra giấy: mỗi ứng viên một hàng, mỗi buổi tối một thừa số.',
    gt: 'The order of the evenings plays no role, only the numbers of hits and misses. And notice the weakness: after three misses in a row this method believes "never right" for sure. The next lesson softens that.¦Thứ tự các buổi tối không quan trọng, chỉ số lần trúng và trật mới quan trọng. Bạn cũng thấy điểm yếu: sau ba lần trật liên tiếp, cách này tin chắc là "không bao giờ trúng". Bài sau sẽ làm mềm chuyện đó.',
    mau: 'with many rows the product becomes 0 in the computer. That is why training code adds log chances, and because it minimises, it puts a minus in front.¦khi có nhiều hàng, tích này thành 0 trong máy. Vì vậy mã huấn luyện cộng logarit của các khả năng, và vì nó đi tìm số nhỏ nhất nên có thêm dấu trừ ở trước.',
  }),
  viet({
    ten: 'Which bell fits the arrival times?¦Đường chuông nào khớp giờ tàu tới?',
    mo: 'A station clerk notes by how many minutes the evening train misses its schedule. He wants to describe these numbers with a bell curve. A bell has two knobs: its centre m and its width, given by the variance v.\nHow well does a bell fit? The measure is the negative log likelihood, small is good:\n`cost = n/2 × log(2 × π × v) + (sum of (x - m)²) / (2 × v)`. Here n is the number of readings, and log is the natural logarithm. The first part punishes wide bells, the second part punishes readings far from the centre.\nThe best bell has a simple answer: m is the average of the readings, and v is the average of their squared distances to m.¦Nhân viên nhà ga ghi mỗi tối tàu lệch giờ bao nhiêu phút. Anh muốn mô tả các con số này bằng một đường cong hình chuông. Chuông có hai núm vặn: tâm m và độ rộng, cho bằng phương sai v.\nChuông khớp tốt tới đâu? Thước đo là likelihood âm lấy logarit, càng nhỏ càng tốt:\n`cost = n/2 × log(2 × π × v) + (tổng các (x - m)²) / (2 × v)`. Ở đây n là số lượng số đo, log là logarit tự nhiên. Phần đầu phạt chuông quá rộng, phần sau phạt những số đo nằm xa tâm.\nChuông tốt nhất có đáp án gọn: m là trung bình các số đo, còn v là trung bình các bình phương khoảng cách tới m.',
    spec: ['`readings` is a list of numbers that are not all equal. `m` is any number, `v` is above 0.¦`readings` là danh sách số không phải tất cả bằng nhau. `m` là số bất kỳ, `v` lớn hơn 0.',
      '`cost` is the cost of the bell (m, v) that the clerk suggested. `best_m` and `best_v` belong to the best bell; divide by n for best_v.¦`cost` là cost của chuông (m, v) mà anh nhân viên đề xuất. `best_m` và `best_v` là của chuông tốt nhất; với best_v bạn chia cho n.',
      'Return `(cost, best_m, best_v, best_cost)`, 4 floats. `best_cost` is the cost of the best bell.¦Bạn trả `(cost, best_m, best_v, best_cost)`, gồm 4 số thực. `best_cost` là cost của chuông tốt nhất.',
      'By hand: readings [1, 3], m = 2, v = 1. The first part is 2/2 × log(6.2832) ≈ 1.8379, the second is (1 + 1) / 2 = 1, so the cost is about 2.8379. This is already the best bell.¦Tính tay: readings là [1, 3], m = 2, v = 1. Phần đầu là 2/2 × log(6,2832) ≈ 1,8379, phần sau là (1 + 1) / 2 = 1, nên cost khoảng 2,8379. Đây cũng chính là chuông tốt nhất.'],
    ham: 'fit_bell(readings, m, v)',
    giai: `
from math import log, pi
n = len(readings)
def cost(m, v):
    return n / 2 * log(2 * pi * v) + sum((x - m) ** 2 for x in readings) / (2 * v)
best_m = sum(readings) / n
best_v = sum((x - best_m) ** 2 for x in readings) / n
return cost(m, v), best_m, best_v, cost(best_m, best_v)`,
    ca: [['[1, 3], 2, 1', '~(2.8378770664, 2.0, 1.0, 2.8378770664)'], ['[2, 4, 9], 0, 1', '~(53.2568155996, 5.0, 8.6666666667, 7.4960419736)', 'The suggested bell sits at 0 and is narrow. It pays a lot for the reading 9.¦Chuông đề xuất nằm ở 0 và rất hẹp. Nó phải trả giá đắt cho số đo 9.'], ['[5, 5, 5, 9], 0, 1', '~(81.6757541328, 6.0, 3.0, 7.8729787102)'], ['[10, 12, 14, 12, 12], 0, 1', '~(368.5946926660, 12.0, 1.6, 8.2697017391)']],
    sai: [['Divide by n, not by n - 1.¦Bạn chia cho n, đừng chia cho n - 1.', 'for x in readings) / n\nreturn', 'for x in readings) / (n - 1)\nreturn'],
      ['Every reading pays for the width of the bell: n/2 times the logarithm.¦Số đo nào cũng phải trả cho độ rộng của chuông: n/2 lần logarit.', 'n / 2 * log', '0.5 * log'],
      ['The squared distances are divided by 2v.¦Các bình phương khoảng cách phải chia cho 2v.', '/ (2 * v)', '/ 2']],
    khac: `
from math import exp, log, pi, sqrt
from statistics import fmean, pvariance
def height(x, m, v):
    return exp(-(x - m) ** 2 / (2 * v)) / sqrt(2 * pi * v)
def cost(m, v):
    # log of the bell height, written out so that far readings do not become 0
    return sum(0.5 * log(2 * pi * v) + 0.5 * ((x - m) / sqrt(v)) ** 2 for x in readings)
bm, bv = fmean(readings), float(pvariance(readings))
return cost(m, v), bm, bv, cost(bm, bv)`,
    goiY: 'Write cost(m, v) as a helper function and call it twice.¦Bạn viết cost(m, v) thành một hàm con rồi gọi hai lần.',
    gt: 'If the width v is fixed, only the squared distances can change the cost. So the smallest cost means the smallest sum of squares: least squares is maximum likelihood with a bell. For the best bell the second part is always n/2.¦Nếu giữ nguyên độ rộng v thì chỉ các bình phương khoảng cách làm cost thay đổi. Vậy cost nhỏ nhất chính là tổng bình phương nhỏ nhất: bình phương tối thiểu là maximum likelihood với đường cong hình chuông. Với chuông tốt nhất, phần sau luôn bằng n/2.',
    mau: 'choosing mean squared error as loss quietly assumes that the mistakes follow a bell. Some models also predict v and are then trained with this very cost, for example `GaussianNLLLoss`.¦chọn sai số bình phương trung bình làm mất mát là ngầm giả định sai số có dạng hình chuông. Có mô hình dự báo luôn cả v và được huấn luyện bằng đúng cost này, ví dụ `GaussianNLLLoss`.',
  }));
