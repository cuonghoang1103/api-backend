import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-9-2-map',
  doc({
    ten: 'Three sunny days in a new town¦Ba ngày nắng ở thị trấn mới',
    mo: 'You move to a new town. The sun shines on your first 3 days. Is the chance of sun now 100 %? Counting says 3 of 3. Common sense says: too early.\nMAP adds common sense as invented days: with a = 2 and b = 2 you act as if you had already seen one sunny and one grey day. The formula is (sunny + a - 1) / (days + a + b - 2).¦Bạn dọn tới một thị trấn mới. Ba ngày đầu trời đều nắng. Vậy khả năng nắng là 100 % ư? Đếm thì ra 3 trên 3. Lẽ thường thì bảo: còn sớm quá.\nMAP thêm lẽ thường vào dưới dạng những ngày tưởng tượng: với a = 2 và b = 2, bạn làm như mình đã thấy trước một ngày nắng và một ngày âm u. Công thức là (số ngày nắng + a - 1) / (số ngày + a + b - 2).',
    setup: 'def careful(sunny, days, a=2, b=2):\n    return (sunny + a - 1) / (days + a + b - 2)',
    hoi: ['careful(3, 3)', 'careful(0, 2)', 'careful(98, 98)'], dap: ['0.8', '0.25', '0.99'],
    sai: [['(3 + 1) / (3 + 2).¦(3 + 1) / (3 + 2).', 0, '1.0'], ['Even without any sunny day the answer is not 0: (0 + 1) / (2 + 2).¦Chưa có ngày nắng nào thì đáp số cũng không bằng 0: (0 + 1) / (2 + 2).', 1, '0.0'], ['(98 + 1) / (98 + 2).¦(98 + 1) / (98 + 2).', 2, '1.0']],
    goiY: 'With a = b = 2 the formula is (sunny + 1) / (days + 2).¦Với a = b = 2, công thức thành (số ngày nắng + 1) / (số ngày + 2).',
    gt: 'After 3 days the invented days still count a lot and pull 1.0 down to 0.8. After 98 days they hardly matter. The more you see, the less your first opinion counts.¦Sau 3 ngày, những ngày tưởng tượng còn nặng ký và kéo 1,0 xuống 0,8. Sau 98 ngày thì chúng gần như không đáng kể. Thấy càng nhiều, ý kiến ban đầu càng nhẹ đi.',
    mau: 'shops smooth the ratings of new products like this, so that a single five-star review does not jump to first place.¦các trang bán hàng làm trơn điểm của sản phẩm mới theo cách này, để một lượt đánh giá năm sao không nhảy ngay lên hạng nhất.',
  }),
  viet({
    ten: 'Two strict accountants¦Hai kế toán khó tính',
    mo: 'Several departments ask for a budget. Two accountants think that less is better, but each has a different style.\nRidge divides every wish by the same number: wish / (1 + s). Everybody shrinks in proportion, nobody ever gets exactly 0.\nLasso takes the same amount s away from everybody, towards 0. Whoever wished for less than s gets nothing. This is called soft thresholding: small wishes become exactly 0.¦Vài phòng ban xin ngân sách. Hai kế toán đều nghĩ càng ít càng tốt, nhưng mỗi người một kiểu.\nRidge chia mọi mong muốn cho cùng một số: mong muốn / (1 + s). Ai cũng co lại theo tỷ lệ, không ai về đúng 0.\nLasso bớt của mỗi người cùng một khoản s, về phía 0. Ai xin ít hơn s thì chẳng được gì. Cách này gọi là soft thresholding: mong muốn nhỏ trở thành đúng 0.',
    spec: ['`wishes` is a list of numbers; negative numbers mean giving money back. `s` is the strictness, 0 or more.¦`wishes` là danh sách số; số âm nghĩa là trả lại tiền. `s` là độ khó tính, từ 0 trở lên.',
      'Ridge: wish / (1 + s). Lasso: if the size of the wish (without its sign) is at most s, the result is 0; otherwise move the wish by s towards 0 and keep its sign.¦Ridge: mong muốn / (1 + s). Lasso: nếu độ lớn của mong muốn (bỏ dấu) không quá s thì kết quả là 0; nếu lớn hơn thì dời mong muốn một đoạn s về phía 0 và giữ nguyên dấu.',
      'Return `(ridge, lasso, zeros)`: two lists of floats, and the number of results of lasso that are 0 (int).¦Bạn trả `(ridge, lasso, zeros)`: hai danh sách số thực và số kết quả bằng 0 của lasso (số nguyên).',
      'By hand with s = 1: the wish 3 becomes 1.5 (ridge) and 2 (lasso). The wish -4 becomes -2 and -3. The wish 0.5 becomes 0.25 and 0.¦Tính tay với s = 1: mong muốn 3 thành 1,5 (ridge) và 2 (lasso). Mong muốn -4 thành -2 và -3. Mong muốn 0,5 thành 0,25 và 0.'],
    ham: 'two_accountants(wishes, s)', de: true,
    giai: `
ridge = [w / (1 + s) for w in wishes]
lasso = []
for w in wishes:
    if abs(w) <= s:
        lasso.append(0.0)
    elif w > 0:
        lasso.append(float(w - s))
    else:
        lasso.append(float(w + s))
return ridge, lasso, lasso.count(0.0)`,
    ca: [['[3, -4, 0.5], 1', '([1.5, -2.0, 0.25], [2.0, -3.0, 0.0], 1)'], ['[8, 2, -1, -6], 3', '([2.0, 0.5, -0.25, -1.5], [5.0, 0.0, 0.0, -3.0], 2)', 'Lasso drops the two small ones completely. Ridge keeps all four.¦Lasso bỏ hẳn hai số nhỏ. Ridge giữ lại cả bốn.'],
      ['[2, -5], 0', '([2.0, -5.0], [2.0, -5.0], 0)', 'With strictness 0 nothing changes.¦Độ khó tính bằng 0 thì không có gì thay đổi.'], ['[2, -2], 2', '~([0.6666666667, -0.6666666667], [0.0, 0.0], 2)'], ['[], 5', '([], [], 0)']],
    sai: [['A negative wish moves up towards 0.¦Mong muốn âm thì dời lên về phía 0.', 'lasso.append(float(w + s))', 'lasso.append(float(w - s))'],
      ['Lasso never changes the sign. Small wishes end at 0.¦Lasso không bao giờ đổi dấu. Mong muốn nhỏ dừng ở 0.', 'if abs(w) <= s:', 'if w == 0:'],
      ['Ridge divides by 1 + s, it does not subtract.¦Ridge chia cho 1 + s chứ không trừ.', 'w / (1 + s)', 'w * (1 - s)']],
    khac: `
from math import copysign
soft = [copysign(max(abs(w) - s, 0.0), w) + 0.0 for w in wishes]
shrink = 1 / (1 + s)
return [w * shrink for w in wishes], soft, sum(1 for v in soft if not v)`,
    goiY: 'Handle the three cases of lasso one by one: small, positive, negative.¦Bạn xử lý lần lượt ba trường hợp của lasso: nhỏ, dương, âm.',
    gt: 'Behind both stands an opinion about the weights before seeing data. Ridge believes in a bell around 0, lasso in a sharp peak at 0. The peak is why lasso produces real zeros.¦Đằng sau mỗi cách là một ý kiến về trọng số trước khi thấy dữ liệu. Ridge tin vào một đường chuông quanh 0, lasso tin vào một đỉnh nhọn tại 0. Chính đỉnh nhọn đó làm lasso sinh ra những số 0 thật sự.',
    mau: 'use lasso when you suspect that many columns are useless and want them gone. Use ridge when every column may help a little.¦bạn dùng lasso khi nghi nhiều cột vô ích và muốn loại hẳn chúng. Dùng ridge khi cột nào cũng có thể góp một chút.',
  }),
  viet({
    ten: 'Which ghost tour is the best?¦Chuyến đi xem ma nào hay nhất?',
    mo: 'An old town offers several ghost tours. After the tour people vote with thumbs up or down. A tour with 2 votes, both up, has 100 %. A tour with 200 votes has 95 %. Which one would you put first?\nGive every tour the same invented votes before you compare: a - 1 thumbs up and b - 1 thumbs down. The fair score is (up + a - 1) / (votes + a + b - 2).¦Một phố cổ có vài chuyến đi xem ma. Đi xong, khách bỏ phiếu khen hoặc chê. Một chuyến có 2 phiếu, cả hai đều khen, được 100 %. Một chuyến có 200 phiếu, được 95 %. Bạn xếp chuyến nào lên đầu?\nTrước khi so, bạn tặng mỗi chuyến số phiếu tưởng tượng như nhau: a - 1 phiếu khen và b - 1 phiếu chê. Điểm công bằng là (khen + a - 1) / (số phiếu + a + b - 2).',
    spec: ['`tours` is a dict name → (up, votes) with 0 ≤ up ≤ votes; a tour may have 0 votes. `a` and `b` are whole numbers of at least 2.¦`tours` là dict từ tên tới (khen, số phiếu), 0 ≤ khen ≤ số phiếu; có thể có chuyến 0 phiếu. `a` và `b` là số nguyên, ít nhất là 2.',
      'Return `(ranking, scores)`. `scores` is a dict name → fair score (float), in the order of `tours`. `ranking` is the list of names from the highest to the lowest fair score.¦Bạn trả `(ranking, scores)`. `scores` là dict từ tên tới điểm công bằng (số thực), theo thứ tự của `tours`. `ranking` là danh sách tên từ điểm cao nhất tới thấp nhất.',
      'On equal scores the tour with more votes comes first. If this is equal too, keep the order of `tours`.¦Điểm bằng nhau thì chuyến nhiều phiếu hơn đứng trước. Nếu số phiếu cũng bằng nhau thì giữ thứ tự trong `tours`.',
      'By hand with a = b = 2: 2 of 2 gives 3/4 = 0.75. 8 of 8 gives 9/10 = 0.9. No votes at all give 1/2.¦Tính tay với a = b = 2: 2 trên 2 cho ra 3/4 = 0,75. 8 trên 8 cho ra 9/10 = 0,9. Không có phiếu nào thì ra 1/2.'],
    ham: 'rank_tours(tours, a, b)',
    giai: `
scores = {name: (up + a - 1) / (votes + a + b - 2) for name, (up, votes) in tours.items()}
ranking = sorted(tours, key=lambda name: (-scores[name], -tours[name][1]))
return ranking, scores`,
    ca: [["{'crypt': (2, 2), 'tower': (8, 8), 'well': (0, 0)}, 2, 2", "(['tower', 'crypt', 'well'], {'crypt': 0.75, 'tower': 0.9, 'well': 0.5})"], ["{'new': (2, 2), 'classic': (190, 200)}, 6, 6", "~(['classic', 'new'], {'new': 0.5833333333, 'classic': 0.9285714286})", 'Two happy guests cannot beat two hundred votes.¦Hai vị khách vui vẻ không thắng nổi hai trăm phiếu.'],
      ["{'small': (1, 2), 'large': (49, 98), 'empty': (0, 0)}, 2, 2", "(['large', 'small', 'empty'], {'small': 0.5, 'large': 0.5, 'empty': 0.5})", 'Three equal scores. The tour with more votes goes first.¦Ba điểm bằng nhau. Chuyến nhiều phiếu hơn đứng trước.'], ["{'x': (0, 3), 'y': (3, 3), 'z': (0, 3)}, 3, 2", "~(['y', 'x', 'z'], {'x': 0.3333333333, 'y': 0.8333333333, 'z': 0.3333333333})"], ['{}, 2, 2', '([], {})']],
    sai: [['Plain shares let two votes win. Add the invented votes.¦Tỷ lệ thô để hai phiếu thắng. Bạn cộng thêm phiếu tưởng tượng.', '(up + a - 1) / (votes + a + b - 2)', 'up / max(votes, 1)'],
      ['a belongs to the thumbs up, and both a and b count below.¦a thuộc về phiếu khen, còn ở mẫu số thì tính cả a lẫn b.', '(votes + a + b - 2)', '(votes + a - 1)'],
      ['On a tie the tour with more votes comes first.¦Bằng điểm thì chuyến nhiều phiếu hơn đứng trước.', '(-scores[name], -tours[name][1])', '-scores[name]']],
    khac: `
from fractions import Fraction
exact = {n: Fraction(u + a - 1, v + a + b - 2) for n, (u, v) in tours.items()}
order = list(tours)
order.sort(key=lambda n: tours[n][1], reverse=True)
order.sort(key=exact.get, reverse=True)
return order, {n: float(s) for n, s in exact.items()}`,
    goiY: 'Compute all scores first. Then sort with a key made of two parts.¦Bạn tính hết điểm trước, rồi sắp xếp bằng khoá gồm hai phần.',
    gt: 'Larger a and b mean a stronger first opinion: with a = b = 6 the new tour starts at 0.5 and needs many votes to climb. This score is the most likely chance (the mode). The average belief is (up + a) / (votes + a + b), a slightly different number.¦a và b lớn hơn nghĩa là ý kiến ban đầu mạnh hơn: với a = b = 6, chuyến mới xuất phát từ 0,5 và cần nhiều phiếu mới leo lên được. Điểm này là khả năng dễ xảy ra nhất (mode). Niềm tin trung bình lại là (khen + a) / (số phiếu + a + b), một con số hơi khác.',
    mau: 'adding a weight penalty to a loss is the same act for a neural network: an opinion that weights are small, which many rows of data can overrule.¦thêm khoản phạt trọng số vào mất mát là cùng một việc đối với mạng nơ-ron: một ý kiến rằng trọng số nên nhỏ, và nhiều hàng dữ liệu có thể lấn át ý kiến đó.',
  }));
