import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-0-2-neu-da-hoc-ml',
  doc({
    ten: 'The night bus that looked perfect¦Chuyến xe đêm tưởng như đoán trúng',
    mo: 'A night bus team guesses the number of riders on 3 trips. The errors \`guess - real\` add up to 0, so somebody says the model is perfect. Put the errors in a row and look at their squares before you agree. MSE, the mean squared error, is the average of the squared errors.¦Đội xe buýt đêm đoán số khách của 3 chuyến. Cộng các sai lệch \`guess - real\` lại thì ra 0, thế là có người khen mô hình đoán trúng hết. Bạn xếp các sai lệch thành một hàng, xem bình phương của chúng rồi hãy gật đầu. MSE là trung bình của các sai lệch bình phương.',
    setup: `
guess = [20, 31, 12]
real = [26, 25, 12]

errors = [g - r for g, r in zip(guess, real)]
mse = sum(e**2 for e in errors) / len(errors)`,
    hoi: ['errors', 'sum(errors)', 'mse'],
    dap: ['[-6, 6, 0]', '0', '24.0'],
    sai: [['The error is guess minus real, so too few riders gives a negative number.¦Sai lệch là số đoán trừ số thật, đoán thiếu thì ra số âm.', 0, '[6, -6, 0]'],
      ['Squares cannot cancel each other.¦Bình phương thì không còn bù trừ cho nhau.', 2, '0.0'],
      ['Average over 3 trips.¦Bạn chia đều cho 3 chuyến.', 2, '72.0']],
    goiY: 'Compute the 3 errors first, keep their signs, then square them.¦Bạn tính 3 sai lệch trước, giữ nguyên dấu, rồi mới bình phương.',
    gt: 'The errors are -6, 6 and 0. Their sum is 0 because one trip was too low and another too high. The squares are 36, 36 and 0, so MSE is 24.¦Các sai lệch là -6, 6 và 0. Tổng bằng 0 vì một chuyến đoán thiếu, một chuyến đoán thừa. Bình phương lên thì được 36, 36 và 0 nên MSE bằng 24.',
    mau: 'the row of errors is a vector, and every regression loss starts from it. Training code computes it for a whole batch in one line.¦hàng sai lệch này là một vector, độ lệch của bài toán hồi quy nào cũng bắt đầu từ đó. Mã huấn luyện tính nó cho cả lô chỉ trong một dòng.',
  }),
  viet({
    ten: 'How generous is the claw machine?¦Máy gắp thú rộng rãi tới đâu?',
    mo: 'Bảo watches a claw machine and writes 1 for a win, 0 for a miss. He has a few guesses for the chance of winning. A good guess is one that makes the results he saw quite likely. That number is called the likelihood: multiply the chance of each result, one after another.¦Bảo đứng xem máy gắp thú, gắp được thì ghi 1, trượt thì ghi 0. Cậu có vài con số đoán cho xác suất trúng. Số đoán tốt là số khiến những gì cậu vừa thấy trở nên dễ xảy ra. Con số đó gọi là likelihood: nhân lần lượt xác suất của từng kết quả.',
    spec: ['`results` is a non-empty list of 1 and 0. `rates` is a non-empty list of winning chances, each between 0 and 1.¦`results` là danh sách không rỗng gồm các số 1 và 0. `rates` là danh sách không rỗng gồm các xác suất trúng, mỗi số nằm giữa 0 và 1.',
      'For a rate p, a win has chance p and a miss has chance 1 - p. The likelihood of p is the product over all results.¦Với xác suất p, lần trúng có xác suất p, lần trượt có xác suất 1 - p. Likelihood của p là tích trên mọi kết quả.',
      'Return `(best, likelihoods)`. `best` is the rate with the largest likelihood; on a tie take the one that comes first in `rates`. `likelihoods` is a list of floats in the order of `rates`.¦Bạn trả về `(best, likelihoods)`. `best` là xác suất có likelihood lớn nhất, bằng nhau thì lấy số đứng trước trong `rates`. `likelihoods` là danh sách số thực theo thứ tự của `rates`.',
      'By hand: results 1, 0 with p = 0.25 give 0.25 × 0.75 = 0.1875.¦Tính tay: kết quả 1, 0 với p = 0,25 cho ra 0,25 × 0,75 = 0,1875.'],
    ham: 'best_rate(results, rates)',
    giai: `
likelihoods = []
for p in rates:
    product = 1.0
    for r in results:
        product *= p if r == 1 else 1 - p
    likelihoods.append(product)
return rates[likelihoods.index(max(likelihoods))], likelihoods`,
    ca: [['[1, 0], [0.25, 0.5]', '(0.5, [0.1875, 0.25])'], ['[1, 1, 0, 1, 1], [0.5, 0.75]', '(0.75, [0.03125, 0.0791015625])', 'Four wins and one miss: the miss also changes the product.¦Bốn lần trúng, một lần trượt: lần trượt cũng làm tích đổi.'],
      ['[0, 0], [0.75, 0.25, 0.5]', '(0.25, [0.0625, 0.5625, 0.25])', 'Only misses, so a small chance of winning fits better.¦Toàn trượt nên xác suất trúng nhỏ sẽ hợp hơn.'], ['[1, 0], [0.75, 0.25]', '(0.75, [0.1875, 0.1875])', 'On a tie keep the first rate.¦Bằng nhau thì giữ số đứng trước.']],
    sai: [['A miss has chance 1 - p, not p.¦Lần trượt có xác suất 1 - p.', 'p if r == 1 else 1 - p', 'p'],
      ['Multiply the chances. Adding them is a different question.¦Bạn nhân các xác suất, cộng lại là câu hỏi khác.', 'product *= p', 'product += p'],
      ['Start the product at 1.¦Tích bắt đầu từ 1.', 'product = 1.0', 'product = 0.0']],
    khac: `
from math import prod
wins = sum(results)
misses = len(results) - wins
scores = [p**wins * (1 - p)**misses for p in rates]
best = 0
for i, s in enumerate(scores):
    if s > scores[best]:
        best = i
return rates[best], scores`,
    goiY: 'Take one rate and one result at a time. What is the chance of a miss?¦Bạn xét từng xác suất với từng kết quả. Lần trượt có xác suất bao nhiêu?',
    gt: 'Every rate explains the same results more or less well. With 4 wins and 1 miss, 0.75 gives about 0.079 and 0.5 gives about 0.031, so 0.75 fits better. It is still not proof: five tries are very few.¦Mỗi con số đoán giải thích cùng một dãy kết quả, có số giải thích tốt hơn. Với 4 lần trúng và 1 lần trượt, 0,75 cho khoảng 0,079 còn 0,5 cho khoảng 0,031 nên 0,75 hợp hơn. Đó vẫn chưa phải bằng chứng chắc chắn, vì mới có năm lần gắp.',
    mau: 'logistic regression picks its weights in this way: the weights that make the known labels most likely. It adds logarithms instead of multiplying, which you will do in Chapter 1.¦hồi quy logistic cũng chọn trọng số theo cách này: bộ trọng số khiến các nhãn đã biết dễ xảy ra nhất. Nó cộng logarit thay cho phép nhân, việc đó bạn sẽ làm ở Chương 1.',
  }),
  viet({
    ten: 'One knob for two water gauges¦Một núm vặn cho hai thước nước',
    mo: 'Two ferry docks share one tide forecast. At the north dock it is always a bit low, at the south dock a bit high. The team can add one shared correction to every forecast, or give each dock its own. Before choosing, they compare the MSE, the average of the squared errors.¦Hai bến phà dùng chung một bản dự báo thuỷ triều. Ở bến bắc bản dự báo hay thấp hơn một chút, ở bến nam lại hay cao hơn. Đội có thể cộng cùng một mức sửa vào mọi dự báo, hoặc cho mỗi bến một mức riêng. Trước khi chọn, họ so MSE, tức trung bình của các sai lệch bình phương.',
    spec: ['`north` and `south` are non-empty lists of errors, forecast minus real level, in cm.¦`north` và `south` là hai danh sách không rỗng gồm các sai lệch, tính bằng mực nước dự báo trừ mực nước thật, đơn vị cm.',
      'A correction c turns each error e into e - c. The shared c is the average of all errors from both docks. The separate c of a dock is the average of the errors of that dock.¦Mức sửa c biến mỗi sai lệch e thành e - c. Mức chung là trung bình mọi sai lệch của cả hai bến. Mức riêng của bến nào là trung bình các sai lệch của bến đó.',
      'Return `(before, shared, separate)`: three floats, each the MSE over all errors of both docks, without correction, with the shared one, with the separate ones.¦Bạn trả về `(before, shared, separate)`: ba số thực, mỗi số là MSE tính trên mọi sai lệch của cả hai bến, lần lượt khi chưa sửa, khi sửa chung và khi sửa riêng.',
      'By hand: north [-3, -1] and south [2] give `before` = (9 + 1 + 4) / 3.¦Tính tay: bến bắc [-3, -1] và bến nam [2] thì `before` bằng (9 + 1 + 4) / 3.'],
    ham: 'compare_knobs(north, south)',
    giai: `
def mean(xs):
    return sum(xs) / len(xs)
both = north + south
c = mean(both)
cn, cs = mean(north), mean(south)
before = mean([e**2 for e in both])
shared = mean([(e - c)**2 for e in both])
separate = mean([(e - cn)**2 for e in north] + [(e - cs)**2 for e in south])
return before, shared, separate`,
    ca: [['[-4, -2], [2, 4]', '(10.0, 10.0, 1.0)'], ['[3, 5], [4]', '(16.666666666666668, 0.6666666666666666, 0.6666666666666666)', 'Both docks lean the same way, so one knob is enough.¦Hai bến lệch cùng một phía nên một núm là đủ.'],
      ['[-6], [1, 2, 3]', '(12.5, 12.5, 0.5)', 'The docks have different numbers of readings.¦Hai bến có số lần đo khác nhau.'], ['[2, 4], [8, 10]', '(46.0, 10.0, 1.0)']],
    sai: [['Average all squared errors together, not the average of two averages.¦Bạn lấy trung bình trên mọi sai lệch, đừng lấy trung bình của hai số trung bình.', 'separate = mean([(e - cn)**2 for e in north] + [(e - cs)**2 for e in south])', 'separate = (mean([(e - cn)**2 for e in north]) + mean([(e - cs)**2 for e in south])) / 2'],
      ['The shared correction uses every error, however many each dock has.¦Mức sửa chung tính trên mọi sai lệch, dù mỗi bến có bao nhiêu lần đo.', 'c = mean(both)', 'c = (mean(north) + mean(south)) / 2'],
      ['Take the correction away from each error. Adding it doubles the lean.¦Bạn trừ mức sửa khỏi từng sai lệch, cộng vào thì càng lệch thêm.', '(e - c)**2 for e in both', '(e + c)**2 for e in both']],
    khac: `
n = len(north) + len(south)
sq = lambda xs: sum(x * x for x in xs)
def left(xs):
    # sum of (x - mean)^2 = sum of x^2 - n * mean^2
    return sq(xs) - sum(xs)**2 / len(xs)
return sq(north + south) / n, left(north + south) / n, (left(north) + left(south)) / n`,
    goiY: 'Compute the correction from the errors, subtract it from each error, then square.¦Bạn tính mức sửa từ các sai lệch, trừ nó khỏi từng sai lệch rồi mới bình phương.',
    gt: 'In the first call the shared correction is 0: the two docks pull in opposite directions and cancel. MSE stays at 10. With one knob per dock it falls to 1. The errors were not random, the model had too few knobs.¦Ở lời gọi đầu, mức sửa chung bằng 0 vì hai bến kéo về hai phía rồi triệt tiêu nhau. MSE đứng yên ở 10. Mỗi bến một núm thì MSE còn 1. Sai lệch ở đây có quy luật hẳn hoi, chỉ là mô hình thiếu núm để sửa.',
    mau: 'the shared correction is a bias term, and a separate one per dock is what a one-hot column gives you. When errors differ by group, the model usually needs another weight.¦mức sửa chung chính là bias, còn mức riêng cho mỗi bến là thứ bạn có được khi thêm cột one-hot. Khi sai lệch khác nhau theo nhóm, thường là mô hình còn thiếu trọng số.',
  }),
  viet({
    ten: 'Flat slope, wrong forecast¦Độ dốc bằng 0 mà vẫn đoán sai',
    mo: 'A shaved ice stand guesses its bowls with one weight: `guess = w × heat`. The owner stops tuning as soon as the slope is 0 and calls the model finished. You write a small report so that she sees both numbers, the slope and the error that is left.¦Quầy đá bào đoán số bát bán ra bằng một trọng số: `guess = w × heat`, trong đó heat là độ nóng. Chị chủ cứ thấy độ dốc bằng 0 là ngừng chỉnh và bảo mô hình đã xong. Bạn viết một bản báo cáo nhỏ để chị thấy cả hai con số: độ dốc và phần sai còn lại.',
    spec: ['`rows` is a non-empty list of `(heat, bowls)`, both ints. `w` is a number. The error of a row is `w * heat - bowls`.¦`rows` là danh sách không rỗng các cặp `(heat, bowls)` kiểu số nguyên. `w` là một con số. Sai lệch của mỗi dòng là `w * heat - bowls`.',
      '`mse` is the average of the squared errors. `slope` is the average of `2 * error * heat`; it says how fast the MSE grows when w grows.¦`mse` là trung bình của các sai lệch bình phương. `slope` là trung bình của `2 * error * heat`, cho biết MSE tăng nhanh thế nào khi w tăng.',
      "`advice` is `'raise'` when the slope is below -0.001, `'lower'` when it is above 0.001, and `'stop'` otherwise.¦`advice` là `'raise'` khi độ dốc nhỏ hơn -0,001, là `'lower'` khi lớn hơn 0,001, còn lại là `'stop'`.",
      'Return `(mse, slope, advice)`. The first two are floats.¦Bạn trả về `(mse, slope, advice)`, hai số đầu là số thực.'],
    ham: 'report(rows, w)',
    giai: `
n = len(rows)
errors = [w * heat - bowls for heat, bowls in rows]
mse = sum(e**2 for e in errors) / n
slope = sum(2 * e * heat for e, (heat, _) in zip(errors, rows)) / n
advice = 'raise' if slope < -0.001 else 'lower' if slope > 0.001 else 'stop'
return mse, slope, advice`,
    ca: [['[(1, 5), (3, 9)], 2', "(9.0, -12.0, 'raise')"], ['[(1, 0), (1, 10)], 5', "(25.0, 0.0, 'stop')", 'The slope is flat, yet both guesses miss by 5.¦Độ dốc bằng 0 mà hai số đoán đều lệch 5.'],
      ['[(2, 4), (4, 8)], 3', "(10.0, 20.0, 'lower')"], ['[(2, 4), (4, 8)], 2', "(0.0, 0.0, 'stop')"]],
    sai: [['The slope for w also multiplies by the heat of that row.¦Độ dốc theo w còn phải nhân với độ nóng của dòng đó.', '2 * e * heat for', '2 * e for'],
      ['A negative slope means the MSE falls when w goes up.¦Độ dốc âm nghĩa là tăng w thì MSE giảm.', "'raise' if slope < -0.001 else 'lower' if slope > 0.001", "'lower' if slope < -0.001 else 'raise' if slope > 0.001"],
      ['Take the average over the rows.¦Bạn chia đều cho số dòng.', 'for e in errors) / n', 'for e in errors)']],
    khac: `
def mse(v):
    return sum((v * h - b)**2 for h, b in rows) / len(rows)
slope = (mse(w + 1) - mse(w - 1)) / 2
if abs(slope) <= 0.001:
    word = 'stop'
elif slope > 0:
    word = 'lower'
else:
    word = 'raise'
return mse(w), slope, word`,
    goiY: 'Keep the list of signed errors. Both numbers come from it.¦Bạn giữ lại danh sách sai lệch có dấu. Cả hai con số đều tính từ đó.',
    gt: 'In the second call two days had the same heat but 0 and 10 bowls. Five is the best single guess, so the slope is 0, and the MSE is still 25. A flat slope says "this weight cannot do better", not "the answer is right".¦Ở lời gọi thứ hai, hai ngày nóng như nhau mà một ngày bán 0 bát, một ngày bán 10 bát. Đoán 5 là tốt nhất có thể nên độ dốc bằng 0, vậy mà MSE vẫn là 25. Độ dốc bằng 0 chỉ nói rằng riêng trọng số này hết cách làm tốt hơn, chưa nói rằng đoán đã đúng.',
    mau: 'a loss curve that goes flat shows the same thing. If the loss is still high, look for a missing clue or a better model instead of training longer.¦đường độ lệch nằm ngang cũng kể đúng chuyện này. Nếu nó nằm ngang ở mức còn cao, bạn nên tìm thêm dấu hiệu hoặc đổi mô hình thay vì huấn luyện lâu hơn.',
  }));
