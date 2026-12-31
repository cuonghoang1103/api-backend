import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-8-4-bien-ngau-nhien',
  doc({
    ten: 'The wheel with one golden field¦Vòng quay có một ô vàng',
    mo: 'A wheel has ten equal fields. Nine pay 0 coins, one golden field pays 10. The expected value E is the average payment over very many spins: every payment times its share, added up.\nThe variance measures how far the payments lie from E: take the distance to E, square it, and average these squares. There is a shortcut: the average of the squares minus the square of the average.¦Vòng quay có mười ô bằng nhau. Chín ô trả 0 đồng xu, một ô vàng trả 10. Kỳ vọng E là số xu trung bình khi quay rất nhiều lần: mỗi mức trả nhân với tỷ lệ của nó rồi cộng lại.\nPhương sai đo xem các mức trả nằm xa E tới đâu: lấy khoảng cách tới E, bình phương, rồi lấy trung bình các bình phương đó. Có một đường tắt: trung bình của bình phương trừ đi bình phương của trung bình.',
    setup: 'fields = [0] * 9 + [10]\nmean = sum(fields) / len(fields)\nmean_of_squares = sum(f * f for f in fields) / len(fields)',
    hoi: ['mean', 'mean_of_squares', 'mean_of_squares - mean ** 2'], dap: ['1.0', '10.0', '9.0'],
    sai: [['10 coins shared over ten fields.¦10 xu chia cho mười ô.', 0, '5.0'], ['Square first, then average: 100 / 10.¦Bình phương trước rồi mới lấy trung bình: 100 / 10.', 1, '1.0'], ['The average of the squares is 10, the square of the average is 1.¦Trung bình của bình phương là 10, bình phương của trung bình là 1.', 2, '0.0']],
    goiY: 'Nine fields add nothing. Only the golden one matters in both sums.¦Chín ô không góp gì. Trong cả hai tổng chỉ có ô vàng là đáng kể.',
    gt: 'No spin ever pays 1 coin, and still 1 is the fair price of a spin. The variance of 9 (a typical distance of 3) says that single spins jump around a lot.¦Chẳng lần quay nào trả đúng 1 xu, vậy mà 1 xu vẫn là giá công bằng cho một lần quay. Phương sai 9 (khoảng cách điển hình là 3) cho biết từng lần quay nhảy rất mạnh.',
    mau: 'the loss that we minimise in training is an expected value too: the average miss over all rows that could come.¦mất mát mà ta tối thiểu hoá khi huấn luyện cũng là một kỳ vọng: độ lệch trung bình trên mọi hàng có thể gặp.',
  }),
  viet({
    ten: 'How moody is this vending machine?¦Máy bán hàng này thất thường cỡ nào?',
    mo: 'A vending machine returns too much or too little change. Somebody counted how often each wrong amount happened. You turn the counts into three numbers: the average mistake, the variance and the standard deviation.\nAll values here are known, nothing is a sample, so you divide by the full count n and not by n - 1.¦Một máy bán hàng hay thối dư hoặc thối thiếu tiền. Có người đã đếm mỗi mức sai xảy ra bao nhiêu lần. Bạn đổi các số đếm thành ba con số: mức sai trung bình, phương sai và độ lệch chuẩn.\nỞ đây mọi giá trị đều đã biết, không phải lấy mẫu, nên bạn chia cho đủ số lượng n chứ không chia cho n - 1.',
    spec: ['`values` is a list of numbers, `counts` a list of whole numbers of the same length: values[i] happened counts[i] times. The counts are not all 0.¦`values` là danh sách số, `counts` là danh sách số nguyên cùng độ dài: values[i] xảy ra counts[i] lần. Các số đếm không phải toàn 0.',
      '`mean`: add value × count, then divide by n, the sum of the counts.¦`mean`: cộng các tích giá trị × số lần, rồi chia cho n, tức tổng các số đếm.',
      '`var`: add count × (value - mean)², then divide by n. `std` is the square root of `var`.¦`var`: cộng các tích số lần × (giá trị - mean)², rồi chia cho n. `std` là căn bậc hai của `var`.',
      'Return `(mean, var, std)` as floats. By hand: values [-1, 1] with counts [1, 1]: mean 0, both squares are 1, so var = 1 and std = 1.¦Bạn trả `(mean, var, std)`, kiểu số thực. Tính tay: values [-1, 1] với counts [1, 1]: trung bình 0, hai bình phương đều bằng 1, nên var = 1 và std = 1.'],
    ham: 'moody(values, counts)',
    giai: `
n = sum(counts)
mean = sum(v * c for v, c in zip(values, counts)) / n
var = sum(c * (v - mean) ** 2 for v, c in zip(values, counts)) / n
return mean, var, var ** 0.5`,
    ca: [['[-1, 1], [1, 1]', '(0.0, 1.0, 1.0)'], ['[0, 5], [3, 1]', '~(1.25, 4.6875, 2.1650635095)'], ['[0, 300], [3, 1]', '~(75.0, 16875.0, 129.9038105677)', 'The same machine in seconds instead of minutes: the mean grows 60 times, the variance 3600 times.¦Vẫn máy đó nhưng đổi phút ra giây: trung bình lớn gấp 60, phương sai lớn gấp 3600.'],
      ['[4], [9]', '(4.0, 0.0, 0.0)', 'Always the same mistake: a machine can be wrong and not moody at all.¦Lần nào cũng sai y như nhau: máy sai nhưng không hề thất thường.'], ['[1, 2, 3], [1, 0, 1]', '(2.0, 1.0, 1.0)']],
    sai: [['Weight every value with its count.¦Mỗi giá trị phải nhân với số lần của nó.', 'sum(v * c for v, c in zip(values, counts)) / n', 'sum(values) / len(values)'],
      ['Divide by n, the number of all cases.¦Bạn chia cho n, số lượng mọi trường hợp.', 'for v, c in zip(values, counts)) / n\nreturn', 'for v, c in zip(values, counts)) / max(n - 1, 1)\nreturn'],
      ['The standard deviation is the root of the variance.¦Độ lệch chuẩn là căn của phương sai.', 'var ** 0.5', 'var'],
      ['The squared distances need the counts too.¦Các bình phương khoảng cách cũng phải nhân số lần.', 'c * (v - mean) ** 2', '(v - mean) ** 2']],
    khac: `
from statistics import fmean, pvariance
from math import sqrt
every = [v for v, c in zip(values, counts) for _ in range(c)]
spread = float(pvariance(every))
return fmean(every), spread, sqrt(spread)`,
    goiY: 'Find n and the mean first. The variance needs the finished mean.¦Bạn tìm n và trung bình trước. Phương sai cần trung bình đã tính xong.',
    gt: 'The second and third test describe the same machine in minutes and in units 60 times smaller. The variance is measured in squared units, which is why people prefer to report the standard deviation.¦Ca thứ hai và thứ ba nói về cùng một máy, đo bằng phút và bằng đơn vị nhỏ hơn 60 lần. Phương sai có đơn vị bình phương, vì vậy người ta thích báo độ lệch chuẩn hơn.',
    mau: '`np.var` divides by n, while `pandas` divides by n - 1 unless told otherwise. The same column then shows two different variances.¦`np.var` chia cho n, còn `pandas` chia cho n - 1 nếu bạn không dặn gì. Cùng một cột mà hiện hai phương sai khác nhau là vì vậy.',
  }),
  viet({
    ten: 'Two rowers, one finishing time¦Hai tay chèo, một thời gian về đích',
    mo: 'In a relay the first rower hands over to the second. You have the times of both for several races. The average total time is simply the sum of the two averages, always.\nWith the variance it is different. Adding the two variances is only right when the times are not tied together. If both are slow on windy days, the totals spread much more. If one rows harder whenever the other was slow, the totals spread less.¦Trong cuộc đua tiếp sức, tay chèo thứ nhất trao lượt cho người thứ hai. Bạn có thời gian của cả hai qua vài cuộc đua. Tổng thời gian trung bình luôn bằng tổng hai trung bình.\nPhương sai thì khác. Cộng hai phương sai chỉ đúng khi hai thời gian không dính với nhau. Nếu cả hai cùng chậm vào ngày nhiều gió thì tổng tản mát hơn nhiều. Nếu người này chèo gắng hơn mỗi khi người kia chậm thì tổng lại ít tản mát hơn.',
    spec: ['`first` and `second` are lists of the same length n ≥ 1. Position i belongs to race i.¦`first` và `second` là hai danh sách dài bằng nhau, n ≥ 1. Vị trí i là cuộc đua thứ i.',
      'The variance of a list is the average of (value - mean)², dividing by n.¦Phương sai của một danh sách là trung bình của (giá trị - trung bình)², chia cho n.',
      'Return `(mean, guess, real)` as floats: the average of the totals first[i] + second[i], the sum of the two single variances, and the variance of the totals.¦Bạn trả `(mean, guess, real)`, kiểu số thực: trung bình của các tổng first[i] + second[i], tổng hai phương sai riêng lẻ, và phương sai của các tổng.',
      'By hand: [10, 12] and [20, 22]. Both variances are 1, so guess = 2. The totals are 30 and 34, their variance is 4.¦Tính tay: [10, 12] và [20, 22]. Hai phương sai đều bằng 1 nên guess = 2. Các tổng là 30 và 34, phương sai của chúng là 4.'],
    ham: 'relay_spread(first, second)',
    giai: `
def mean(values):
    return sum(values) / len(values)
def var(values):
    m = mean(values)
    return mean([(v - m) ** 2 for v in values])
totals = [a + b for a, b in zip(first, second)]
return mean(totals), var(first) + var(second), var(totals)`,
    ca: [['[10, 12], [20, 22]', '(32.0, 2.0, 4.0)', 'Slow together, fast together: the real spread is larger than the guess.¦Cùng chậm, cùng nhanh: độ tản mát thật lớn hơn con số đoán.'], ['[10, 12], [22, 20]', '(32.0, 2.0, 0.0)', 'The second rower always makes up for the first. The total never changes.¦Người thứ hai luôn bù cho người đầu. Tổng không bao giờ đổi.'],
      ['[10, 12, 11, 11], [20, 20, 22, 18]', '(31.0, 2.5, 2.5)', 'These times are not tied together, so the guess is right.¦Hai thời gian này không dính với nhau nên con số đoán là đúng.'], ['[1, 2, 6], [4, 3, 8]', '~(8.0, 9.3333333333, 18.0)'], ['[50], [60]', '(110.0, 0.0, 0.0)']],
    sai: [['The real spread comes from the totals of each race.¦Độ tản mát thật phải tính từ tổng của từng cuộc đua.', 'var(totals)', 'var(first) + var(second)'],
      ['The guess is the sum of two variances, not of two standard deviations.¦Con số đoán là tổng hai phương sai, không phải tổng hai độ lệch chuẩn.', 'var(first) + var(second), var', 'var(first) ** 0.5 + var(second) ** 0.5, var'],
      ['Divide by n.¦Bạn chia cho n.', 'return mean([(v - m) ** 2 for v in values])', 'return sum((v - m) ** 2 for v in values) / max(len(values) - 1, 1)']],
    khac: `
n = len(first)
ma, mb = sum(first) / n, sum(second) / n
va = sum((a - ma) ** 2 for a in first) / n
vb = sum((b - mb) ** 2 for b in second) / n
together = sum((a - ma) * (b - mb) for a, b in zip(first, second)) / n
return ma + mb, va + vb, va + vb + 2 * together`,
    goiY: 'Two small helpers, mean and var, are enough. Use them three times.¦Hai hàm con nhỏ, mean và var, là đủ. Bạn dùng chúng ba lần.',
    gt: 'The gap between real and guess is twice the covariance, the number that tells how much two columns move together. It is positive in the first test, negative in the second and 0 in the third.¦Khoảng chênh giữa real và guess bằng hai lần hiệp phương sai, con số cho biết hai cột cùng lên xuống tới đâu. Nó dương ở ca đầu, âm ở ca hai và bằng 0 ở ca ba.',
    mau: 'averaging several models only calms the predictions when their errors are not tied together. Five copies of the same model have the same errors, so nothing is gained.¦lấy trung bình nhiều mô hình chỉ làm dự báo ổn định hơn khi sai số của chúng không dính nhau. Năm bản sao của cùng một mô hình sai y hệt nhau nên chẳng được lợi gì.',
  }));
