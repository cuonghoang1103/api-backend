import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-8-5-phan-phoi',
  doc({
    ten: 'Which lighthouses are lit tonight?¦Đêm nay những hải đăng nào sáng?',
    mo: 'Along a coast every lighthouse is lit with the chance p, each one independently of the others. How likely is it that exactly k of n are lit? This is the binomial distribution.\nThe formula has three parts: the number of ways to choose the k lit ones, `comb(n, k)`, times p for each lit one, times (1 - p) for each dark one.\nExample with 2 lighthouses and p = 0.5: exactly one is lit in 2 ways (left or right), so 2 × 0.5 × 0.5 = 0.5.¦Dọc bờ biển, mỗi ngọn hải đăng sáng với khả năng p, ngọn nào cũng độc lập với những ngọn khác. Khả năng có đúng k trong n ngọn sáng là bao nhiêu? Đó là phân phối nhị thức.\nCông thức gồm ba phần: số cách chọn k ngọn sáng, `comb(n, k)`, nhân p cho mỗi ngọn sáng, nhân (1 - p) cho mỗi ngọn tắt.\nVí dụ với 2 ngọn và p = 0,5: có đúng một ngọn sáng thì có 2 cách (trái hoặc phải), nên được 2 × 0,5 × 0,5 = 0,5.',
    setup: 'from math import comb\n\ndef lit(k, n, p):\n    return comb(n, k) * p ** k * (1 - p) ** (n - k)',
    hoi: ['lit(0, 2, 0.5)', 'lit(2, 3, 0.5)', 'sum(lit(k, 3, 0.5) for k in range(4))'], dap: ['0.25', '0.375', '1.0'],
    sai: [['Both must be dark: 0.5 × 0.5.¦Cả hai ngọn phải tắt: 0,5 × 0,5.', 0, '0.5'], ['There are 3 ways to choose the dark one, each with the chance 0.125.¦Có 3 cách chọn ngọn tắt, mỗi cách có khả năng 0,125.', 1, '0.125'], ['One of the four counts 0, 1, 2, 3 must happen.¦Một trong bốn số 0, 1, 2, 3 chắc chắn xảy ra.', 2, '0.875']],
    goiY: 'comb(3, 2) = 3. Any number to the power 0 is 1.¦comb(3, 2) = 3. Số nào mũ 0 cũng bằng 1.',
    gt: 'All chances of a distribution add up to 1, because something has to happen. The count can never be larger than n: with 3 lighthouses, 4 lit ones are impossible.¦Mọi khả năng của một phân phối cộng lại bằng 1, vì chắc chắn phải có một điều xảy ra. Số đếm không bao giờ vượt n: có 3 ngọn thì không thể có 4 ngọn sáng.',
    mau: 'dropout switches off each unit with a fixed chance in the same manner. How many units of a layer survive follows a binomial distribution.¦dropout tắt từng nút với một khả năng cố định theo đúng kiểu này. Số nút còn sống trong một tầng tuân theo phân phối nhị thức.',
  }),
  viet({
    ten: 'The tea machine draws a flavour¦Máy pha trà bốc vị ngẫu nhiên',
    mo: 'A tea machine picks a flavour at random, but not with equal chances: ginger 0.5, mint 0.3, lemon 0.2. The computer itself can only produce a number u, spread evenly between 0 and 1. How does u become a flavour?\nLay the chances one after another on a ruler: ginger covers 0 to 0.5, mint 0.5 to 0.8, lemon 0.8 to 1. Now see in which part u falls.¦Máy pha trà chọn vị ngẫu nhiên nhưng khả năng không đều nhau: gừng 0,5, bạc hà 0,3, chanh 0,2. Bản thân máy tính chỉ tạo được một số u rải đều giữa 0 và 1. Làm sao u biến thành một vị trà?\nBạn đặt các khả năng nối tiếp nhau trên một cây thước: gừng chiếm từ 0 tới 0,5, bạc hà từ 0,5 tới 0,8, chanh từ 0,8 tới 1. Rồi xem u rơi vào đoạn nào.',
    spec: ['`chances` is a dict flavour → chance. The chances add up to 1. The order of the dict is the order on the ruler.¦`chances` là dict từ vị trà tới khả năng. Các khả năng cộng lại bằng 1. Thứ tự trong dict là thứ tự trên thước.',
      '`draws` is a list of numbers u with 0 ≤ u < 1. For each u choose the first flavour whose running total (its own chance plus all before it) is larger than u.¦`draws` là danh sách các số u với 0 ≤ u < 1. Với mỗi u, bạn chọn vị đầu tiên có tổng dồn (khả năng của nó cộng mọi khả năng đứng trước) lớn hơn u.',
      'If rounding leaves the last total just below 1 and no flavour is found, take the last flavour. No test puts u exactly on a border.¦Nếu làm tròn khiến tổng cuối nhỉnh dưới 1 và không tìm được vị nào thì lấy vị cuối. Không ca nào đặt u đúng ngay ranh giới.',
      'Return `(picked, counts)`: the list of flavours in the order of the draws, and a dict with the number of picks for every flavour, also for those with 0. By hand: u = 0.6 is above 0.5 and below 0.8, so it is mint.¦Bạn trả `(picked, counts)`: danh sách vị trà theo thứ tự bốc, và dict ghi số lần của mọi vị, kể cả vị có 0 lần. Tính tay: u = 0,6 lớn hơn 0,5 và nhỏ hơn 0,8 nên là bạc hà.'],
    ham: 'draw_tea(chances, draws)',
    giai: `
counts = {name: 0 for name in chances}
picked = []
for u in draws:
    total = 0.0
    for name, p in chances.items():
        total += p
        if total > u:
            break
    picked.append(name)
    counts[name] += 1
return picked, counts`,
    ca: [["{'ginger': 0.5, 'mint': 0.3, 'lemon': 0.2}, [0.6, 0.1, 0.95]", "(['mint', 'ginger', 'lemon'], {'ginger': 1, 'mint': 1, 'lemon': 1})"], ["{'ginger': 0.5, 'mint': 0.3, 'lemon': 0.2}, [0.0, 0.49, 0.51, 0.79]", "(['ginger', 'ginger', 'mint', 'mint'], {'ginger': 2, 'mint': 2, 'lemon': 0})"],
      ["{'none': 0.0, 'all': 1.0}, [0.0, 0.7]", "(['all', 'all'], {'none': 0, 'all': 2})", 'A chance of 0 has no space on the ruler, not even for u = 0.¦Khả năng 0 không có chỗ nào trên thước, kể cả khi u = 0.'], ["{'a': 0.1, 'b': 0.1, 'c': 0.1, 'd': 0.7}, [0.25, 0.9999999999999999]", "(['c', 'd'], {'a': 0, 'b': 0, 'c': 1, 'd': 1})"], ["{'x': 1.0}, []", "([], {'x': 0})"]],
    sai: [['Compare u with the running total, not with a single chance.¦Bạn so u với tổng dồn, đừng so với từng khả năng.', 'total += p', 'total = p'],
      ['Larger than u, not "larger or equal", otherwise a chance of 0 can win.¦Phải lớn hơn u, không phải "lớn hơn hoặc bằng", nếu không thì khả năng 0 cũng thắng được.', 'if total > u:', 'if total >= u:'],
      ['Start at 0 again for every draw.¦Mỗi lần bốc lại bắt đầu từ 0.', 'for u in draws:\n    total = 0.0', 'total = 0.0\nfor u in draws:'],
      ['List flavours that were never drawn with the count 0.¦Vị chưa bốc lần nào vẫn phải có mặt với số 0.', 'return picked, counts', 'return picked, {k: v for k, v in counts.items() if v}']],
    khac: `
from bisect import bisect_right
from itertools import accumulate
names = list(chances)
borders = list(accumulate(chances.values()))
where = [min(bisect_right(borders, u), len(names) - 1) for u in draws]
picked = [names[i] for i in where]
return picked, {n: picked.count(n) for n in names}`,
    goiY: 'Write the running totals next to the flavours: 0.5, 0.8, 1.0. Then place u = 0.6 by eye.¦Bạn ghi các tổng dồn cạnh từng vị: 0,5, 0,8, 1,0. Rồi nhìn bằng mắt xem u = 0,6 nằm đâu.',
    gt: 'Exactly one flavour is drawn each time. That is a categorical distribution. If you asked every flavour on its own "yes or no?", you could end up with two teas in one cup, or with none.¦Mỗi lần chỉ bốc đúng một vị. Đó là phân phối categorical. Nếu bạn hỏi riêng từng vị "có hay không?" thì có khi hai loại trà vào chung một ly, hoặc chẳng có loại nào.',
    mau: 'a language model chooses its next word like this: softmax gives the chances, u picks one of them. With the same random seed you get the same sentence again.¦mô hình ngôn ngữ chọn từ tiếp theo đúng như vậy: softmax cho các khả năng, u bốc một trong số đó. Dùng cùng một hạt giống ngẫu nhiên thì ra lại đúng câu cũ.',
  }),
  viet({
    ten: 'Beds in the hedgehog hospital¦Số giường ở bệnh viện nhím',
    mo: 'A hedgehog hospital takes in `rate` animals per night on average. Some nights nobody comes, some nights there are many. When guests arrive independently at a steady average rate, the Poisson distribution describes their number:\n`P(k) = e^(-rate) × rate^k / k!`, where k! means 1 × 2 × … × k, and 0! is 1.\nExample with rate 2: P(0) = e^(-2) ≈ 0.135, and P(1) = 0.135 × 2 ≈ 0.271. You decide how many beds are needed so that a night with too few beds stays rare.¦Một bệnh viện nhím trung bình mỗi đêm nhận `rate` con. Có đêm chẳng có con nào, có đêm rất đông. Khi khách tới độc lập với nhau theo một nhịp trung bình đều đặn, phân phối Poisson mô tả số khách:\n`P(k) = e^(-rate) × rate^k / k!`, trong đó k! là 1 × 2 × … × k, còn 0! bằng 1.\nVí dụ với rate là 2: P(0) = e^(-2) ≈ 0,135 và P(1) = 0,135 × 2 ≈ 0,271. Bạn tính xem cần mấy giường để đêm thiếu giường chỉ còn là chuyện hiếm.',
    spec: ['`rate` is a number above 0, `risk` a number strictly between 0 and 1.¦`rate` là số lớn hơn 0, `risk` là số nằm giữa 0 và 1.',
      'With b beds, a night is too full when more than b hedgehogs come. The chance is 1 - (P(0) + P(1) + … + P(b)).¦Với b giường, một đêm bị quá tải khi có hơn b con nhím. Khả năng đó là 1 - (P(0) + P(1) + … + P(b)).',
      'Find the smallest b (starting from 0) for which this chance is not larger than `risk`. No test lies exactly on the limit.¦Bạn tìm b nhỏ nhất (bắt đầu từ 0) để khả năng này không lớn hơn `risk`. Không ca nào nằm đúng ngay giới hạn.',
      'Return `(b, chance)`: an int, and the chance of a night that is too full with b beds, a float. By hand: rate 2, risk 0.6. With 0 beds the chance is 0.865, too much. With 1 bed it is 1 - 0.135 - 0.271 = 0.594, so b = 1.¦Bạn trả `(b, chance)`: một số nguyên, và khả năng một đêm quá tải khi có b giường, kiểu số thực. Tính tay: rate 2, risk 0.6. Với 0 giường, khả năng là 0,865, quá lớn. Với 1 giường là 1 - 0,135 - 0,271 = 0,594, vậy b = 1.'],
    ham: 'beds_needed(rate, risk)',
    giai: `
from math import exp
beds = 0
p = exp(-rate)
covered = p
while 1 - covered > risk:
    beds += 1
    p *= rate / beds
    covered += p
return beds, 1 - covered`,
    ca: [['2, 0.6', '~(1, 0.5939941503)'], ['2, 0.2', '~(3, 0.1428765395)'], ['2, 0.1', '~(4, 0.0526530173)'], ['0.5, 0.4', '~(0, 0.3934693403)', 'On most nights nobody comes. Here even 0 beds meet the limit.¦Phần lớn các đêm không có con nào. Ở đây 0 giường cũng đạt giới hạn.'], ['4, 0.01', '~(9, 0.0081322428)', 'An average of 4 needs 9 beds, if only one night in a hundred may be too full.¦Trung bình 4 con mà cần tới 9 giường, nếu một trăm đêm chỉ được một đêm quá tải.']],
    sai: [['Too full means more guests than beds. b guests still fit into b beds.¦Quá tải là số khách nhiều hơn số giường. b con thì vẫn vừa b giường.', 'covered = p\n', 'covered = 0.0\n'],
      ['Divide by k! step by step: P(k) = P(k - 1) × rate / k.¦Bạn chia dần cho k!: P(k) = P(k - 1) × rate / k.', 'p *= rate / beds', 'p *= rate'],
      ['Return the chance that the night is too full, not that it is fine.¦Bạn trả khả năng đêm bị quá tải, không phải khả năng đêm ổn.', 'return beds, 1 - covered', 'return beds, covered']],
    khac: `
from math import exp, factorial
from itertools import count
def too_full(b):
    return 1 - sum(exp(-rate) * rate ** k / factorial(k) for k in range(b + 1))
b = next(b for b in count() if too_full(b) <= risk)
return b, too_full(b)`,
    goiY: 'Print P(0), P(1), P(2) for rate 2 and compare: 0.135, 0.271, 0.271.¦Bạn in P(0), P(1), P(2) với rate 2 rồi so: 0,135, 0,271, 0,271.',
    gt: 'Planning with the average, 4 beds for 4 guests, would leave animals outside in about four nights of ten. A distribution tells you what the average hides: how bad an ordinary bad night can be.¦Nếu chỉ tính theo trung bình, 4 giường cho 4 con, thì khoảng bốn trên mười đêm sẽ có con phải nằm ngoài. Phân phối cho bạn biết điều mà trung bình che đi: một đêm xấu bình thường thì xấu tới đâu.',
    mau: 'the same calculation decides how many servers must run for a given number of requests per second. Models that predict counts often use a Poisson loss.¦phép tính này cũng quyết định cần chạy mấy máy chủ cho một lượng yêu cầu mỗi giây. Mô hình dự báo số đếm thường dùng hàm mất mát Poisson.',
  }));
