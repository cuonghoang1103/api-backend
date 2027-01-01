import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-10-1-hoi-quy-tuyen-tinh',
  doc({
    ten: 'Is this line really the best one?¦Đường này đã là tốt nhất chưa?',
    mo: 'A baker tried 0, 1 and 2 spoons of yeast. The dough rose by 1, 0 and 5 centimetres. Somebody proposes the rule "2 centimetres per spoon" and claims that no straight line is better.\nYou can check this without trying other lines. First write down the list `miss`: for each of the 3 tries, prediction minus measurement. For the best line two sums must be 0: all misses added up, and all products miss × spoons added up. If one of them is not 0, a small change of the line would still help.\nYour 3 results are the list `miss` itself, the second sum, and the sum of the squared misses. The first sum is a check just for you: add up your list and see whether 0 comes out.¦Thợ bánh thử 0, 1 và 2 thìa men. Bột nở thêm 1, 0 và 5 xăng-ti-mét. Có người đề xuất quy tắc "mỗi thìa 2 xăng-ti-mét" và quả quyết không đường thẳng nào tốt hơn.\nBạn kiểm được mà không cần thử đường khác. Trước hết bạn viết ra danh sách `miss`: với từng lần trong 3 lần thử, lấy dự báo trừ số đo. Với đường tốt nhất, hai tổng phải bằng 0: cộng mọi độ lệch, và cộng mọi tích độ lệch × số thìa. Nếu một trong hai khác 0 thì chỉnh đường một chút vẫn còn khá hơn.\nBa kết quả cần nộp là chính danh sách `miss`, tổng thứ hai, và tổng các bình phương của độ lệch. Tổng thứ nhất chỉ để bạn tự kiểm: cộng danh sách của mình xem có ra 0 không.',
    setup: 'spoons = [0, 1, 2]\nrise = [1, 0, 5]\nmiss = [2 * s - r for s, r in zip(spoons, rise)]',
    hoi: ['miss', 'sum(m * s for m, s in zip(miss, spoons))', 'sum(m * m for m in miss)'], dap: ['[-1, 2, -1]', '0', '6'],
    sai: [['Prediction minus measurement: 0 - 1, 2 - 0, 4 - 5.¦Dự báo trừ số đo: 0 - 1, 2 - 0, 4 - 5.', 0, '[1, -2, 1]'], ['-1 × 0 + 2 × 1 + (-1) × 2.¦-1 × 0 + 2 × 1 + (-1) × 2.', 1, '1'], ['Squares have no sign: 1 + 4 + 1.¦Bình phương không còn dấu: 1 + 4 + 1.', 2, '0']],
    goiY: 'Write the three predictions 0, 2, 4 below the three measurements.¦Bạn viết ba con số dự báo 0, 2, 4 ngay dưới ba số đo.',
    gt: 'The misses add up to 0 and the weighted sum is 0 too, so the claim is true: no other line has a smaller sum of squares than 6. The best line does not have to hit a single point.¦Các độ lệch cộng lại bằng 0 và tổng có trọng số cũng bằng 0, nên lời quả quyết là đúng: không đường nào có tổng bình phương nhỏ hơn 6. Đường tốt nhất không nhất thiết đi qua điểm nào.',
    mau: 'these two sums are the slopes of the loss, one per setting. Training stops exactly where they become 0.¦hai tổng này chính là độ dốc của mất mát, mỗi tham số một cái. Huấn luyện dừng đúng ở chỗ chúng bằng 0.',
  }),
  viet({
    ten: 'How many pegs for the campers?¦Cần bao nhiêu cọc lều?',
    mo: 'A campsite wrote down how many tent pegs groups of different sizes borrowed. The rule should be: pegs = b + w × people. b is a fixed stock, w the number of extra pegs per person.\nThe best b and w satisfy two equations, the normal equations. They say that the misses add up to 0, once plainly and once weighted with the group size:\n`n × b + Sx × w = Sy`\n`Sx × b + Sxx × w = Sxy`\nHere n is the number of groups, Sx the sum of all x, Sy the sum of all y, Sxx the sum of x × x, and Sxy the sum of x × y. Two equations with two unknowns: you can solve them with school mathematics.¦Một khu cắm trại ghi lại số cọc lều mà các nhóm đông ít khác nhau đã mượn. Quy tắc cần tìm là: số cọc = b + w × số người. b là phần cố định, w là số cọc thêm cho mỗi người.\nb và w tốt nhất thoả hai phương trình, gọi là phương trình chuẩn. Chúng nói rằng các độ lệch cộng lại bằng 0, một lần để nguyên và một lần nhân với số người:\n`n × b + Sx × w = Sy`\n`Sx × b + Sxx × w = Sxy`\nTrong đó n là số nhóm, Sx là tổng mọi x, Sy là tổng mọi y, Sxx là tổng của x × x, Sxy là tổng của x × y. Hai phương trình hai ẩn: kiến thức phổ thông là đủ giải.',
    spec: ['`people` (x) and `pegs` (y) are lists of the same length. At least two group sizes differ, so there is exactly one solution.¦`people` (x) và `pegs` (y) là hai danh sách dài bằng nhau. Có ít nhất hai nhóm khác số người, nên chỉ có đúng một nghiệm.',
      'Multiply the second equation by n and the first by Sx, then subtract: this gives w = (n × Sxy - Sx × Sy) / (n × Sxx - Sx × Sx). Then b = (Sy - w × Sx) / n.¦Bạn nhân phương trình thứ hai với n, nhân phương trình thứ nhất với Sx rồi trừ đi: được w = (n × Sxy - Sx × Sy) / (n × Sxx - Sx × Sx). Sau đó b = (Sy - w × Sx) / n.',
      'Return `(b, w, forecast, squares)`, 4 floats: `forecast` is b + w × `new_people`, and `squares` is the sum of (prediction - pegs)² over the known groups.¦Bạn trả `(b, w, forecast, squares)`, gồm 4 số thực: `forecast` là b + w × `new_people`, còn `squares` là tổng của (dự báo - số cọc)² trên các nhóm đã biết.',
      'By hand: people [0, 1, 2], pegs [1, 0, 5]. n = 3, Sx = 3, Sy = 6, Sxx = 5, Sxy = 10. w = (30 - 18) / (15 - 9) = 2 and b = (6 - 6) / 3 = 0.¦Tính tay: people [0, 1, 2], pegs [1, 0, 5]. n = 3, Sx = 3, Sy = 6, Sxx = 5, Sxy = 10. w = (30 - 18) / (15 - 9) = 2 và b = (6 - 6) / 3 = 0.'],
    ham: 'peg_rule(people, pegs, new_people)',
    giai: `
n = len(people)
Sx, Sy = sum(people), sum(pegs)
Sxx = sum(x * x for x in people)
Sxy = sum(x * y for x, y in zip(people, pegs))
w = (n * Sxy - Sx * Sy) / (n * Sxx - Sx * Sx)
b = (Sy - w * Sx) / n
squares = sum((b + w * x - y) ** 2 for x, y in zip(people, pegs))
return b, w, b + w * new_people, float(squares)`,
    ca: [['[0, 1, 2], [1, 0, 5], 3', '(0.0, 2.0, 6.0, 6.0)'], ['[1, 2, 3], [3, 5, 8], 4', '~(0.3333333333, 2.5, 10.3333333333, 0.1666666667)'], ['[2, 4, 6, 8], [5, 9, 13, 17], 0', '(1.0, 2.0, 1.0, 0.0)', 'All points lie on one line, so nothing is missed.¦Mọi điểm nằm trên một đường nên không lệch chút nào.'],
      ['[1, 1, 4], [2, 4, 9], 10', '~(1.0, 2.0, 21.0, 2.0)', 'Two groups of the same size borrowed different numbers. The line goes through their middle.¦Hai nhóm cùng số người mượn số cọc khác nhau. Đường đi qua chính giữa.'], ['[0, 10], [7, 7], 5', '(7.0, 0.0, 7.0, 0.0)']],
    sai: [['b takes up the rest after w is known.¦b nhận phần còn lại sau khi đã biết w.', '(Sy - w * Sx) / n', 'Sy / n'],
      ['Sxx is the sum of the squares, not the square of the sum.¦Sxx là tổng các bình phương, không phải bình phương của tổng.', 'sum(x * x for x in people)', 'sum(people) ** 2 / 2'],
      ['Do not leave out the fixed stock b.¦Bạn đừng bỏ phần cố định b.', 'b = (Sy - w * Sx) / n', 'b = 0.0'],
      ['Square each miss before adding.¦Bạn bình phương từng độ lệch rồi mới cộng.', 'sum((b + w * x - y) ** 2 for', 'sum((b + w * x - y) for']],
    khac: `
from statistics import fmean
mx, my = fmean(people), fmean(pegs)
w = sum((x - mx) * (y - my) for x, y in zip(people, pegs)) / sum((x - mx) ** 2 for x in people)
def rule(x):
    return my + w * (x - mx)
return rule(0), w, rule(new_people), sum((rule(x) - y) ** 2 for x, y in zip(people, pegs))`,
    goiY: 'Compute the five sums first and compare them with the example.¦Bạn tính năm tổng trước rồi so với ví dụ.',
    gt: 'With one clue you can still write the solution by hand. With many clues the same two lines become `XᵀX @ θ = Xᵀy`, where θ ("theta") is the list of all settings, and a solver does the subtracting.¦Với một dấu hiệu, bạn còn viết nghiệm bằng tay được. Với nhiều dấu hiệu, chính hai dòng ấy thành `XᵀX @ θ = Xᵀy`, trong đó θ (đọc là "tê-ta") là danh sách mọi tham số, và bộ giải lo việc trừ.',
    mau: 'linear regression is still the first model to try on a new table. It trains in no time and shows what a larger network has to beat.¦hồi quy tuyến tính vẫn là mô hình nên thử đầu tiên trên một bảng mới. Nó học xong tức thì và cho biết mạng lớn hơn phải vượt qua mức nào.',
  }),
  viet({
    ten: 'The same clue written twice¦Một manh mối bị ghi hai lần', goi: np,
    mo: 'A weather table has two columns for the same thing: snow in centimetres, and the same snow in millimetres. You want the two weights w that predict y best. The usual way, solving the normal equations `XᵀX @ w = Xᵀy`, fails here, because infinitely many pairs of weights fit equally well.\nThe SVD offers a way out. It splits the table into directions: `U, s, Vt = np.linalg.svd(X, full_matrices=False)`. Each number in s says how strongly the table reacts along one direction. A strength of almost 0 means: along this direction the data says nothing. Leave such directions out, and use only the rest.¦Bảng thời tiết có hai cột cho cùng một thứ: tuyết tính bằng xăng-ti-mét, và vẫn tuyết đó tính bằng mi-li-mét. Bạn cần hai trọng số w dự báo y tốt nhất. Cách quen thuộc là giải phương trình chuẩn `XᵀX @ w = Xᵀy`, nhưng ở đây không giải được, vì có vô số cặp trọng số khớp tốt như nhau.\nSVD cho một lối ra. Nó tách bảng thành các hướng: `U, s, Vt = np.linalg.svd(X, full_matrices=False)`. Mỗi số trong s cho biết bảng phản ứng mạnh tới đâu theo một hướng. Độ mạnh gần bằng 0 nghĩa là theo hướng đó dữ liệu chẳng nói gì. Bạn bỏ những hướng ấy và chỉ dùng phần còn lại.',
    spec: ['`X` is a nested list (days × clues) with at least one number that is not 0. `y` has one number per day. There is no extra b here.¦`X` là danh sách lồng nhau (ngày × dấu hiệu), có ít nhất một số khác 0. `y` có mỗi ngày một con số. Ở đây không có phần b cộng thêm.',
      'Keep a direction i when s[i] is larger than 0.000000001 × s[0]. The first number s[0] is the largest.¦Giữ hướng i khi s[i] lớn hơn 0,000000001 × s[0]. Số đầu tiên s[0] là số lớn nhất.',
      'Three steps with the kept directions: a = Uᵀ @ y (how much of y lies along each direction), divide each a[i] by s[i], then w = Vtᵀ @ (these numbers).¦Ba bước với các hướng được giữ: a = Uᵀ @ y (y có bao nhiêu phần theo từng hướng), chia mỗi a[i] cho s[i], rồi w = Vtᵀ @ (các số vừa được).',
      'Return `(w, kept)`: the weights as a list of floats, and the number of kept directions (int). By hand: X = [[2]], y = [6]: one direction with strength 2, so w = 6 / 2 = 3.¦Bạn trả `(w, kept)`: danh sách trọng số dạng số thực và số hướng được giữ (số nguyên). Tính tay: X = [[2]], y = [6]: một hướng với độ mạnh 2, nên w = 6 / 2 = 3.'],
    ham: 'careful_weights(X, y)',
    giai: `
import numpy as np
U, s, Vt = np.linalg.svd(np.array(X, dtype=float), full_matrices=False)
keep = s > 1e-9 * s[0]
a = U[:, keep].T @ np.array(y, dtype=float)
w = Vt[keep].T @ (a / s[keep])
return w.tolist(), int(keep.sum())`,
    ca: [['[[2]], [6]', '~([3.0], 1)'], ['[[1, 0], [0, 2], [0, 0]], [3, 8, 5]', '~([3.0, 4.0], 2)'], ['[[1, 1], [2, 2], [3, 3]], [2, 4, 6]', '~([1.0, 1.0], 1)', 'Two equal columns share the work equally.¦Hai cột giống nhau chia đều công việc.'],
      ['[[1, 10], [2, 20]], [101, 202]', '~([1.0, 10.0], 1)', 'The answer with the shortest list of weights is chosen among infinitely many.¦Trong vô số đáp án, bộ trọng số có độ dài ngắn nhất được chọn.'], ['[[1, 1], [1, 2], [1, 3]], [3, 6, 7]', '~([1.3333333333, 2.0], 2)']],
    sai: [['Leave out directions with a strength of almost 0.¦Bạn bỏ những hướng có độ mạnh gần 0.', 'keep = s > 1e-9 * s[0]', 'keep = s > -1'],
      ['Divide by the strength to undo it.¦Bạn chia cho độ mạnh để gỡ nó ra.', '(a / s[keep])', '(a * s[keep])'],
      ['svd returns Vt, already flipped. Flip it back for the last step.¦svd trả về Vt, tức là đã lật sẵn. Bước cuối bạn phải lật nó lại.', 'np.linalg.svd(np.array(X, dtype=float), full_matrices=False)', 'np.linalg.svd(np.array(X, dtype=float), full_matrices=False)\nVt = Vt.T'],
      ['Drop weak directions, not weak columns.¦Bạn bỏ hướng yếu, đừng bỏ cột.', 'int(keep.sum())', 'len(w)']],
    khac: `
import numpy as np
w, _, rank, _ = np.linalg.lstsq(np.asarray(X, float), np.asarray(y, float), rcond=1e-9)
return [float(v) for v in w], int(rank)`,
    goiY: 'Print s for the table with two equal columns. One number is large, the other almost 0.¦Bạn in s của bảng có hai cột giống nhau. Một số lớn, số kia gần bằng 0.',
    gt: 'Dividing by a strength near 0 would blow a tiny rounding error up to a huge weight. Skipping that direction costs nothing, because the data had no opinion about it. Predictions stay the same, only the weights become calm.¦Chia cho một độ mạnh gần 0 sẽ thổi sai số bé tí thành trọng số khổng lồ. Bỏ hướng đó không mất gì, vì dữ liệu vốn chẳng có ý kiến về nó. Dự báo vẫn như cũ, chỉ có trọng số là hiền lại.',
    mau: '`np.linalg.lstsq` and the linear regression of scikit-learn work in this way, so a doubled column does not crash them. The weights of such columns still mean little one by one.¦`np.linalg.lstsq` và hồi quy tuyến tính của scikit-learn làm theo cách này nên cột bị lặp không làm chúng sập. Dù vậy, trọng số riêng của từng cột như thế chẳng nói lên mấy.',
  }));
