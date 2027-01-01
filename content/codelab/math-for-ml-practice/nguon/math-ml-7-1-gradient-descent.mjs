import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-7-1-gradient-descent',
  doc({
    ten: 'The lamp that should hang at 6 metres¦Chiếc đèn phải treo ở độ cao 6 mét',
    mo: 'A theatre lamp looks best at a height of 6 metres. The program does not see the 6. It only feels a slope: how fast the picture gets worse when the lamp goes up a little.\nThe rule of gradient descent is one line: new height = old height - rate × slope. A minus sign, because the slope points towards worse. The rate says how bold each move is.\nExample: at 7 metres the slope is 2 × (7 - 6) = 2. With a rate of 0.25 the lamp goes to 7 - 0.25 × 2 = 6.5.¦Đèn sân khấu đẹp nhất ở độ cao 6 mét. Chương trình không nhìn thấy số 6. Nó chỉ cảm được độ dốc: đèn nhích lên một chút thì hình xấu đi nhanh cỡ nào.\nQuy tắc của gradient descent gói trong một dòng: độ cao mới = độ cao cũ - tốc độ × độ dốc. Có dấu trừ vì độ dốc chỉ về phía xấu hơn. Tốc độ (rate) cho biết mỗi bước mạnh tay tới đâu.\nVí dụ: ở 7 mét, độ dốc là 2 × (7 - 6) = 2. Với tốc độ 0,25 thì đèn về 7 - 0,25 × 2 = 6,5.',
    setup: 'def slope(height):\n    return 2 * (height - 6)\n\ndef move(height, rate):\n    return height - rate * slope(height)',
    hoi: ['move(2, 0.25)', 'move(move(2, 0.25), 0.25)', 'move(2, 1)'], dap: ['4.0', '5.0', '10'],
    sai: [['The slope at 2 is negative, so the lamp goes up, not down.¦Độ dốc ở 2 là số âm nên đèn đi lên, không đi xuống.', 0, '0.0'], ['The second move starts from the new height and has a new slope.¦Bước thứ hai xuất phát từ độ cao mới và có độ dốc mới.', 1, '6.0'], ['With rate 1 the lamp does not stop at 6, it flies past.¦Với tốc độ 1, đèn không dừng ở 6 mà bay quá.', 2, '6']],
    goiY: 'First work out the slope, then rate × slope, and only then subtract. Subtracting a negative number means adding.¦Bạn tính độ dốc trước, rồi tới tốc độ × độ dốc, sau cùng mới trừ. Trừ một số âm tức là cộng.',
    gt: 'With a rate of 0.25 the distance to 6 is halved by every move: 4, 2, 1. With a rate of 1 the lamp jumps from 2 to 10, which is just as far away on the other side. It would jump back and forth for ever.¦Với tốc độ 0,25, mỗi bước cắt khoảng cách tới 6 còn một nửa: 4, 2, 1. Với tốc độ 1, đèn nhảy từ 2 sang 10, tức là xa y như cũ nhưng ở phía bên kia. Nó sẽ nhảy qua nhảy lại mãi.',
    mau: 'every weight of a network is changed by exactly this line, millions of weights in one go. The learning rate is usually the first setting that people tune.¦mọi trọng số trong mạng nơ-ron đều được sửa bằng đúng dòng này, hàng triệu trọng số một lượt. Tốc độ học thường là thứ đầu tiên người ta chỉnh.',
  }),
  viet({
    ten: 'A marble in an oval bowl¦Viên bi trong chiếc bát hình bầu dục',
    mo: 'A marble lies in an oval bowl. Its height is `x² + 4y²`: the bowl is 4 times steeper in the y direction. You let it roll in small moves and write down why it stopped: was the ground flat, or did you run out of moves?\nThe slope in the x direction is 2x, the slope in the y direction is 8y. The length of the slope is √((2x)² + (8y)²): square both, add, take the square root.¦Một viên bi nằm trong chiếc bát hình bầu dục. Độ cao của nó là `x² + 4y²`: theo hướng y, bát dốc gấp 4 lần. Bạn cho bi lăn từng bước nhỏ và ghi lại vì sao nó dừng: vì chỗ đó đã phẳng, hay vì hết số bước?\nĐộ dốc theo hướng x là 2x, theo hướng y là 8y. Độ dài của độ dốc là √((2x)² + (8y)²): bình phương hai số, cộng lại, lấy căn bậc hai.',
    spec: ['One move: x becomes x - rate × 2x and y becomes y - rate × 8y. Both use the old position.¦Một bước: x thành x - rate × 2x và y thành y - rate × 8y. Cả hai đều dùng vị trí cũ.',
      "Before every move, look in this order. If the length of the slope is smaller than `tol`, stop with the reason `'flat'`. Otherwise, if `limit` moves were already made, stop with the reason `'limit'`. Otherwise move.¦Trước mỗi bước, bạn xét theo thứ tự này. Nếu độ dài của độ dốc nhỏ hơn `tol` thì dừng với lý do `'flat'`. Nếu chưa phẳng mà đã đi đủ `limit` bước thì dừng với lý do `'limit'`. Còn lại thì đi tiếp.",
      'Return `(reason, moves, height)`: the reason, the number of moves made (int), and the height x² + 4y² at the end (float).¦Bạn trả `(reason, moves, height)`: lý do, số bước đã đi (số nguyên) và độ cao x² + 4y² lúc dừng (số thực).',
      'By hand: x = 4, y = 0, rate = 0.25. Each move halves x: 4, 2, 1. The slopes are 8, 4, 2. With tol = 3 the marble stops after 2 moves at height 1.¦Tính tay: x = 4, y = 0, rate = 0.25. Mỗi bước làm x còn một nửa: 4, 2, 1. Độ dốc lần lượt là 8, 4, 2. Với tol = 3, bi dừng sau 2 bước ở độ cao 1.'],
    ham: 'roll(x, y, rate, tol, limit)',
    giai: `
moves = 0
while True:
    gx, gy = 2 * x, 8 * y
    if (gx * gx + gy * gy) ** 0.5 < tol:
        reason = 'flat'
        break
    if moves == limit:
        reason = 'limit'
        break
    x -= rate * gx
    y -= rate * gy
    moves += 1
return reason, moves, float(x * x + 4 * y * y)`,
    ca: [['4, 0, 0.25, 3, 50', "('flat', 2, 1.0)"], ['2, 1, 0.125, 2, 50', "('flat', 3, 0.7119140625)"],
      ['0, 1, 0.25, 1, 10', "('limit', 10, 4.0)", 'With a rate of 0.25 the steep direction jumps from 1 to -1 and back. Nothing is won in 10 moves.¦Với tốc độ 0,25, hướng dốc nhảy từ 1 sang -1 rồi quay lại. Đi 10 bước mà chẳng được gì.'],
      ['0, 0, 0.125, 1, 5', "('flat', 0, 0.0)", 'The marble starts on flat ground.¦Bi nằm sẵn ở chỗ phẳng.'], ['4, 0, 0.25, 0.9, 4', "('flat', 4, 0.0625)", 'After 4 moves the ground is flat and the moves are used up. Flat is asked first.¦Sau 4 bước, chỗ đó đã phẳng mà số bước cũng vừa hết. Bạn xét phẳng trước.'],
      ['2, 1, 0.3125, 0.5, 4', "~('limit', 4, 102.5171892643)", 'This rate is too large: the height grows with every move.¦Tốc độ này quá lớn: độ cao tăng sau từng bước.']],
    sai: [['Both slopes count, not only the one of x.¦Cả hai độ dốc đều được tính, không riêng gì của x.', '(gx * gx + gy * gy) ** 0.5', 'abs(gx)'],
      ['Go against the slope.¦Bạn đi ngược độ dốc.', 'x -= rate * gx', 'x += rate * gx'],
      ['Ask about flat ground first.¦Bạn xét chỗ phẳng trước.', "if (gx * gx + gy * gy) ** 0.5 < tol:", 'if moves < limit and (gx * gx + gy * gy) ** 0.5 < tol:'],
      ['The slope of 4y² is 8y.¦Độ dốc của 4y² là 8y.', '8 * y', '4 * y']],
    khac: `
from math import hypot
def flat(p):
    return hypot(2 * p[0], 8 * p[1]) < tol
p, n = (x, y), 0
while not flat(p) and n < limit:
    p = (p[0] * (1 - 2 * rate), p[1] * (1 - 8 * rate))
    n += 1
return ('flat' if flat(p) else 'limit'), n, float(p[0] ** 2 + 4 * p[1] ** 2)`,
    goiY: 'Print x, y and the length of the slope before each move. Compare the first two lines with your paper.¦Bạn in x, y và độ dài của độ dốc trước mỗi bước, rồi so hai dòng đầu với giấy nháp.',
    gt: 'One rate has to serve both directions. In the x direction 0.25 is a fine choice, in the y direction it jumps to the other wall. The steepest direction decides how large the rate may be.¦Một tốc độ phải phục vụ cả hai hướng. Theo hướng x, 0,25 là lựa chọn đẹp; theo hướng y, nó nhảy sang thành bát bên kia. Hướng dốc nhất quyết định tốc độ được phép lớn tới đâu.',
    mau: 'training scripts store the reason for stopping next to the final loss. A run that hit its limit is not finished, even if the number looks nice.¦kịch bản huấn luyện ghi lý do dừng ngay cạnh mất mát cuối. Lượt chạy dừng vì hết số bước thì chưa xong, dù con số trông đẹp.',
  }),
  viet({
    ten: 'Two clerks, one learning rate¦Hai nhân viên dùng chung một tốc độ học',
    mo: 'Two clerks look for one number w that lies close to all readings of a tide gauge. Every reading r costs a loss of (w - r)²: the farther away w is, the more it costs. The slope of this loss is 2 × (w - r).\nThe first clerk adds up the slopes of all readings. The second clerk takes their average. Both use the same rate, yet the first one may shoot past the target, because a sum over n readings is n times as large as an average.¦Hai nhân viên tìm một con số w nằm gần mọi số đo của trạm thuỷ triều. Mỗi số đo r gây ra một khoản mất mát (w - r)²: w càng ở xa thì càng tốn. Độ dốc của khoản mất mát này là 2 × (w - r).\nNgười thứ nhất cộng độ dốc của mọi số đo. Người thứ hai lấy trung bình các độ dốc ấy. Hai người dùng cùng một tốc độ, vậy mà người thứ nhất có thể vọt quá đích, vì tổng của n số đo lớn gấp n lần trung bình.',
    spec: ['Both clerks start at `w` and make `steps` moves: new w = w - rate × slope. In every move they use all the `readings`, a non-empty list of numbers.¦Hai người cùng xuất phát từ `w` và đi `steps` bước: w mới = w - rate × độ dốc. Bước nào cũng dùng toàn bộ `readings`, một danh sách số không rỗng.',
      'For the first clerk the slope is the sum of all 2 × (w - r). For the second clerk it is that sum divided by the number of readings.¦Độ dốc của người thứ nhất là tổng mọi 2 × (w - r). Độ dốc của người thứ hai là tổng đó chia cho số lượng số đo.',
      'Return `(w_sum, w_mean, same_rate)`, 3 floats. `same_rate` is the rate the second clerk would need to make exactly the moves of the first.¦Bạn trả `(w_sum, w_mean, same_rate)`, gồm 3 số thực. `same_rate` là tốc độ mà người thứ hai cần có để đi y hệt người thứ nhất.',
      'By hand: readings [1, 3], w = 4, rate = 0.125, one step. The slopes are 6 and 2. The sum is 8 and gives 4 - 1 = 3. The average is 4 and gives 4 - 0.5 = 3.5.¦Tính tay: readings là [1, 3], w = 4, rate = 0.125, một bước. Hai độ dốc là 6 và 2. Tổng là 8, cho ra 4 - 1 = 3. Trung bình là 4, cho ra 4 - 0,5 = 3,5.'],
    ham: 'two_clerks(readings, w, rate, steps)',
    giai: `
a = b = float(w)
n = len(readings)
for _ in range(steps):
    a -= rate * sum(2 * (a - r) for r in readings)
    b -= rate * sum(2 * (b - r) for r in readings) / n
return a, b, float(rate * n)`,
    ca: [['[1, 3], 4, 0.125, 1', '(3.0, 3.5, 0.25)'], ['[1, 3], 4, 0.125, 2', '(2.5, 3.125, 0.25)'], ['[1, 2, 3, 6], 7, 0.0625, 2', '(4.0, 6.0625, 0.25)'],
      ['[2, 4, 6, 8], 1, 0.25, 2', '(1.0, 4.0, 1.0)', 'The first clerk jumps from 1 to 9 and back to 1. The second one moves closer every time.¦Người thứ nhất nhảy từ 1 sang 9 rồi lại về 1. Người thứ hai thì mỗi bước một gần hơn.'],
      ['[5], 9, 0.25, 3', '(5.5, 5.5, 0.25)', 'One reading: sum and average are the same.¦Chỉ có một số đo thì tổng và trung bình là một.'], ['[1, 3], 4, 0.125, 0', '(4.0, 4.0, 0.25)']],
    sai: [['The second clerk divides by the number of readings.¦Người thứ hai phải chia cho số lượng số đo.', ' / n\nreturn', '\nreturn'],
      ['A larger slope needs a smaller rate. Think about which clerk has the larger slope.¦Độ dốc lớn hơn thì cần tốc độ nhỏ hơn. Bạn nghĩ xem ai có độ dốc lớn hơn.', 'float(rate * n)', 'float(rate / n)'],
      ['Every reading has the factor 2.¦Số đo nào cũng có hệ số 2.', 'sum(2 * (a - r)', 'sum((a - r)']],
    khac: `
n = len(readings)
middle = sum(readings) / n
# every move multiplies the distance to the average by a fixed factor
gap = w - middle
return middle + gap * (1 - 2 * n * rate) ** steps, middle + gap * (1 - 2 * rate) ** steps, 1.0 * rate * n`,
    goiY: 'Keep two separate numbers, one per clerk, and move both inside the same loop.¦Bạn giữ hai con số riêng, mỗi người một số, rồi cho cả hai đi trong cùng một vòng lặp.',
    gt: 'Both formulas have their lowest point at the average of the readings. Only the size of the slope differs, by the factor n. That is why a rate copied from another script can explode: perhaps that script used the average and yours uses the sum.¦Cả hai công thức đều có điểm thấp nhất ở trung bình các số đo. Chỉ độ lớn của độ dốc khác nhau, đúng n lần. Vì thế tốc độ chép từ kịch bản khác có thể làm nổ kết quả: có khi bên đó dùng trung bình còn bên bạn dùng tổng.',
    mau: "the loss functions of PyTorch have the setting `reduction='mean'` or `reduction='sum'`. Changing it without changing the learning rate changes the whole training.¦các hàm mất mát của PyTorch có tham số `reduction='mean'` hoặc `reduction='sum'`. Đổi nó mà không đổi tốc độ học là đổi luôn cả quá trình huấn luyện.",
  }));
