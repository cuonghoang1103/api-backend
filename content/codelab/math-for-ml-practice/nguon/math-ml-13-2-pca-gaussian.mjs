import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-13-2-pca-gaussian',
  doc({
    ten: 'Whose average is it?¦Trung bình của ai?',
    mo: 'A vet knows the resting pulse of a healthy horse: 40 beats on average with a spread of 5. Now a horse with 55 beats arrives. "Three spreads above normal," says the vet at once: (55 - 40) / 5 = 3.\nIt is important that 40 and 5 come from healthy horses only. If you computed the average anew from today\'s sick horses, everybody would suddenly look normal.\nAn arrow that shows the main direction of the data may point forwards or backwards. That does not matter, because the distance uses the square.¦Bác sĩ thú y biết mạch lúc nghỉ của ngựa khoẻ: trung bình 40 nhịp, độ trải 5. Giờ có con ngựa 55 nhịp được dắt tới. "Cao hơn bình thường ba lần độ trải," bác sĩ nói ngay: (55 - 40) / 5 = 3.\nĐiều quan trọng là 40 và 5 chỉ lấy từ ngựa khoẻ. Nếu tính lại trung bình từ mấy con ngựa ốm hôm nay thì con nào bỗng cũng trông bình thường.\nMũi tên chỉ hướng chính của dữ liệu có thể chỉ tới hoặc chỉ lui. Chuyện đó không sao, vì khoảng cách dùng bình phương.',
    setup: 'mean, spread = 40, 5\ntoday = [55, 60, 65]\n\nz = [(p - mean) / spread for p in today]\nown = sum(today) / 3\narrow = -1',
    hoi: ['z', '[p - own for p in today]', '(arrow * z[0])**2 == z[0]**2'], dap: ['[3.0, 4.0, 5.0]', '[-5.0, 0.0, 5.0]', 'True'],
    sai: [['15 / 5, 20 / 5, 25 / 5.¦15 / 5, 20 / 5, 25 / 5.', 0, '[-1.0, 0.0, 1.0]'], ["Today's average is 60, so the second horse looks perfectly normal.¦Trung bình của hôm nay là 60 nên con thứ hai trông hoàn toàn bình thường.", 1, '[15.0, 20.0, 25.0]'], ['(-3) × (-3) = 9 = 3 × 3.¦(-3) × (-3) = 9 = 3 × 3.', 2, 'False']],
    goiY: 'Compute the average of today first: (55 + 60 + 65) / 3.¦Bạn tính trung bình của hôm nay trước: (55 + 60 + 65) / 3.',
    gt: 'Measured with the healthy ruler, all three horses are clearly ill. Measured with their own average, the second one is "perfect". The same data, two rulers, opposite results.¦Đo bằng thước của ngựa khoẻ thì cả ba con rõ ràng đang ốm. Đo bằng trung bình của chính chúng thì con thứ hai "hoàn hảo". Cùng dữ liệu, hai cây thước, kết quả trái ngược.',
    mau: 'save mean and spread together with the model. Computing them anew on new data is one of the most frequent mistakes in real projects.¦bạn lưu trung bình và độ trải cùng với mô hình. Tính lại chúng trên dữ liệu mới là một trong những lỗi hay gặp nhất ở dự án thật.',
  }),
  viet({
    ten: 'The stable learns what normal means¦Chuồng ngựa học thế nào là bình thường', goi: np, dai: true,
    mo: 'Pulse and temperature of a healthy horse rise and fall together. A high pulse with a high temperature can be fine after a gallop, a high pulse with a low temperature is strange. So we want one number for "how strange", which knows this pattern.\nThe recipe learns from healthy rows only:\n1. Standardise every column: z = (value - mean) / spread, where spread² is the average squared distance to the mean.\n2. Table C = Zᵀ @ Z / n: how strongly the columns move together (n = number of healthy rows).\n3. `values, arrows = np.linalg.eigh(C)`: every column of arrows is a direction, its value tells how much the healthy data varies along it. eigh sorts from small to large.\nFor a new row: standardise it with the same mean and spread, project it on the k directions with the largest values (dot product t with each arrow), and compute\n`score = √(sum of t² / value)`.¦Mạch và thân nhiệt của ngựa khoẻ cùng tăng cùng giảm. Mạch cao kèm nhiệt độ cao có thể là bình thường sau khi phi nước đại, còn mạch cao mà nhiệt độ thấp thì lạ. Vì vậy ta muốn một con số cho "lạ cỡ nào", biết tới quy luật này.\nCông thức chỉ học từ các hàng của ngựa khoẻ:\n1. Chuẩn hoá từng cột: z = (giá trị - trung bình) / độ trải, trong đó độ trải² là trung bình của bình phương khoảng cách tới trung bình.\n2. Bảng C = Zᵀ @ Z / n: các cột đi cùng nhau mạnh tới đâu (n = số hàng ngựa khoẻ).\n3. `values, arrows = np.linalg.eigh(C)`: mỗi cột của arrows là một hướng, value của nó cho biết dữ liệu khoẻ dao động bao nhiêu theo hướng đó. eigh xếp từ nhỏ tới lớn.\nVới một hàng mới: chuẩn hoá bằng đúng trung bình và độ trải đó, chiếu lên k hướng có value lớn nhất (tích vô hướng t với từng mũi tên), rồi tính\n`score = √(tổng của t² / value)`.',
    spec: ['`healthy` and `new` are nested lists (rows × columns) with the same columns. Every healthy column varies.¦`healthy` và `new` là danh sách lồng nhau (hàng × cột) có cùng các cột. Cột nào của healthy cũng có dao động.',
      '`k` lies between 1 and the number of columns. The values of the k used directions are above 0, and the choice of these directions is always clear.¦`k` nằm từ 1 tới số cột. Value của k hướng được dùng đều lớn hơn 0, và việc chọn các hướng này luôn rõ ràng.',
      'Return the list of scores, one float per new row. Nothing may be learned from `new`.¦Bạn trả danh sách score, mỗi hàng mới một số thực. Không được học bất cứ thứ gì từ `new`.',
      'By hand: healthy [[1, 2], [3, 6], [5, 4], [7, 8]] has the means 4 and 5, both spreads √5, and C = [[1, 0.8], [0.8, 1]]. The directions are "both together" with the value 1.8 and "against each other" with 0.2.¦Tính tay: healthy [[1, 2], [3, 6], [5, 4], [7, 8]] có trung bình 4 và 5, cả hai độ trải là √5, và C = [[1; 0,8], [0,8; 1]]. Các hướng là "cùng nhau" với value 1,8 và "ngược nhau" với value 0,2.'],
    ham: 'strange_scores(healthy, new, k)',
    giai: `
import numpy as np
H = np.array(healthy, dtype=float)
mean, spread = H.mean(axis=0), H.std(axis=0)
Z = (H - mean) / spread
values, arrows = np.linalg.eigh(Z.T @ Z / len(Z))
values, arrows = values[-k:], arrows[:, -k:]
t = (np.array(new, dtype=float) - mean) / spread @ arrows
return np.sqrt((t ** 2 / values).sum(axis=1)).tolist()`,
    ca: [['[[1, 2], [3, 6], [5, 4], [7, 8]], [[4, 5], [8, 10], [7, 2]], 2', '~[0.0, 2.2360679775, 4.2426406871]', 'The third horse breaks the pattern: high pulse, low temperature.¦Con thứ ba phá vỡ quy luật: mạch cao, nhiệt độ thấp.'], ['[[1, 2], [3, 6], [5, 4], [7, 8]], [[4, 5], [8, 10], [7, 2]], 1', '~[0.0, 2.1213203436, 0.0]', 'With only one direction the broken pattern becomes invisible.¦Chỉ dùng một hướng thì chỗ phá vỡ quy luật trở nên vô hình.'],
      ['[[10, 5], [12, 3], [14, 4], [16, 1], [18, 2]], [[14, 3], [20, 0], [20, 6]], 2', '~[0.0, 2.2360679775, 6.7082039325]', 'Here the two columns move in opposite directions, and that is normal.¦Ở đây hai cột đi ngược chiều nhau, và thế mới là bình thường.'], ['[[1, 2], [3, 6], [5, 4], [7, 8]], [[7, 2]], 2', '~[4.2426406871]', 'A single new row must get the same score as in a group.¦Một hàng mới đứng riêng phải nhận cùng score như khi đứng chung.']],
    sai: [['Use mean and spread of the healthy rows.¦Bạn dùng trung bình và độ trải của các hàng khoẻ.', '(np.array(new, dtype=float) - mean) / spread @ arrows', '(np.array(new, dtype=float) - np.array(new, dtype=float).mean(axis=0)) / spread @ arrows'],
      ['Take the largest values. eigh puts them at the end.¦Bạn lấy các value lớn nhất. eigh xếp chúng ở cuối.', 'values[-k:], arrows[:, -k:]', 'values[:k], arrows[:, :k]'],
      ['Divide t² by the value: movement along a lively direction is less strange.¦Bạn chia t² cho value: dao động theo hướng vốn hay dao động thì ít lạ hơn.', 't ** 2 / values', 't ** 2'],
      ['Divide the table C by the number of healthy rows.¦Bạn chia bảng C cho số hàng ngựa khoẻ.', 'Z.T @ Z / len(Z)', 'Z.T @ Z']],
    khac: `
import numpy as np
H = np.asarray(healthy, float)
centre = H.sum(axis=0) / len(H)
scale = np.sqrt(((H - centre) ** 2).sum(axis=0) / len(H))
Z = (H - centre) / scale
_, s, Vt = np.linalg.svd(Z / np.sqrt(len(Z)), full_matrices=False)
out = []
for row in np.asarray(new, float):
    steps = Vt[:k] @ ((row - centre) / scale) / s[:k]
    out.append(float(np.sqrt(steps @ steps)))
return out`,
    goiY: 'Print values for the first test. They must be about 0.2 and 1.8, and their sum is the number of columns.¦Bạn in values ở ca đầu. Chúng phải khoảng 0,2 và 1,8, và tổng bằng số cột.',
    tip: 'eigh may turn an arrow around. The square makes that harmless.¦eigh có thể đảo chiều một mũi tên. Bình phương làm chuyện đó vô hại.',
    gt: 'Look at the third horse: neither its pulse nor its temperature is extreme, but the combination is. And beware of small k: the thin directions, along which healthy data hardly moves, are often the very ones that reveal a fault.¦Bạn nhìn con ngựa thứ ba: cả mạch lẫn nhiệt độ đều không quá đáng, nhưng kết hợp lại thì lạ. Và cẩn thận với k nhỏ: các hướng mỏng, nơi dữ liệu khoẻ hầu như không dao động, thường chính là chỗ làm lộ ra lỗi.',
    mau: 'with all directions this is the Mahalanobis distance. It is a strong first detector when there are plenty of normal examples and hardly any faulty ones.¦khi dùng mọi hướng, đây chính là khoảng cách Mahalanobis. Nó là bộ phát hiện đầu tay rất tốt khi có nhiều ví dụ bình thường và hầu như không có ví dụ lỗi.',
  }),
  viet({
    ten: 'Where does "strange" begin?¦Từ đâu thì gọi là "lạ"?',
    mo: 'In a stable, a program gives every horse a score that says how strange its measurements look: 0 means perfectly normal, a high number means very unusual. From which limit on should the vet be called? A low limit catches every sick horse but also wakes the vet for healthy ones. A high limit lets her sleep and misses sick horses.\nThe owner of the stable has fixed the rule before anybody saw the results: first catch as many sick horses as possible. Only then avoid needless calls.¦Ở một chuồng ngựa, chương trình cho mỗi con một điểm nói lên số đo của nó lạ tới đâu: 0 là hoàn toàn bình thường, số lớn là rất khác thường. Từ ngưỡng nào thì nên gọi bác sĩ? Ngưỡng thấp bắt được mọi con ốm nhưng cũng đánh thức bác sĩ vì ngựa khoẻ. Ngưỡng cao cho bác sĩ ngủ yên nhưng bỏ sót ngựa ốm.\nChủ chuồng đã chốt quy tắc trước khi ai đó nhìn thấy kết quả: trước hết bắt được càng nhiều ngựa ốm càng tốt. Sau đó mới tránh những cuộc gọi thừa.',
    spec: ['`scores` has one number per horse, `sick` has 1 or 0 per horse. `limits` is a non-empty list of different candidates in any order. The vet is called when score ≥ limit.¦`scores` có mỗi con ngựa một số, `sick` có 1 hoặc 0 cho mỗi con. `limits` là danh sách không rỗng gồm các ứng viên khác nhau, thứ tự bất kỳ. Gọi bác sĩ khi score ≥ ngưỡng.',
      'Choose the limit that catches the most sick horses. If several do, take the one with the fewest needless calls (calls for healthy horses). If several are still equal, take the highest limit.¦Bạn chọn ngưỡng bắt được nhiều ngựa ốm nhất. Nếu có nhiều ngưỡng như vậy thì lấy ngưỡng ít cuộc gọi thừa nhất (gọi vì ngựa khoẻ). Nếu vẫn bằng nhau thì lấy ngưỡng cao nhất.',
      'Return `(limit, caught, needless)`: the chosen limit and two ints.¦Bạn trả `(limit, caught, needless)`: ngưỡng đã chọn và hai số nguyên.',
      'By hand: scores [1, 2, 3, 4], sick [0, 0, 1, 1], limits [1.5, 2.5, 3.5]. 1.5 catches 2 with 1 needless call, 2.5 catches 2 with none, 3.5 catches only 1. The choice is 2.5.¦Tính tay: scores [1, 2, 3, 4], sick [0, 0, 1, 1], limits [1.5, 2.5, 3.5]. 1,5 bắt được 2 và có 1 cuộc gọi thừa, 2,5 bắt được 2 và không thừa cuộc nào, 3,5 chỉ bắt được 1. Chọn 2,5.'],
    ham: 'choose_limit(scores, sick, limits)',
    giai: `
def result(limit):
    called = [s >= limit for s in scores]
    caught = sum(1 for c, x in zip(called, sick) if c and x)
    needless = sum(1 for c, x in zip(called, sick) if c and not x)
    return caught, needless
def rank(limit):
    caught, needless = result(limit)
    return caught, -needless, limit
best = max(limits, key=rank)
return (best, *result(best))`,
    ca: [['[1, 2, 3, 4], [0, 0, 1, 1], [1.5, 2.5, 3.5]', '(2.5, 2, 0)'], ['[0.5, 2, 0.9, 3, 1.1], [0, 1, 0, 1, 0], [2, 1, 1.5]', '(2, 2, 0)', 'A score exactly at the limit already counts as a call.¦Điểm đúng bằng ngưỡng đã tính là gọi.'], ['[4, 1, 2, 3], [1, 1, 0, 0], [0.5, 1, 2.5, 3.5]', '(1, 2, 2)', 'Catching comes first, even if it costs two needless calls.¦Bắt được là ưu tiên số một, dù tốn hai cuộc gọi thừa.'], ['[1, 5, 6], [0, 1, 0], [7, 8]', '(8, 0, 0)'], ['[1, 2], [0, 0], [1, 3, 2]', '(3, 0, 0)']],
    sai: [['The number of caught horses has the first say.¦Số ngựa ốm bắt được có tiếng nói đầu tiên.', 'return caught, -needless, limit', 'return caught - needless, limit'],
      ['On a full tie take the highest limit.¦Khi bằng nhau hết thì lấy ngưỡng cao nhất.', 'return caught, -needless, limit', 'return caught, -needless, -limit'],
      ['A score equal to the limit is a call.¦Điểm bằng ngưỡng là có gọi.', 's >= limit', 's > limit'],
      ['Fewer needless calls are better.¦Càng ít cuộc gọi thừa càng tốt.', '-needless, limit', 'needless, limit']],
    khac: `
winner = None
for limit in sorted(limits):
    caught = needless = 0
    for s, x in zip(scores, sick):
        if s >= limit:
            if x:
                caught += 1
            else:
                needless += 1
    if winner is None or caught > winner[1] or (caught == winner[1] and needless <= winner[2]):
        winner = (limit, caught, needless)
return winner`,
    goiY: 'Python compares tuples from left to right. That is exactly "first …, then …, then …".¦Python so tuple từ trái sang phải. Đó chính là "trước hết …, rồi …, rồi …".',
    gt: 'The rule stands before the numbers. If you look at the test results first and then invent a rule, you will always find one that flatters your model.¦Quy tắc có trước, con số có sau. Nếu nhìn kết quả kiểm tra rồi mới nghĩ ra quy tắc, bạn lúc nào cũng tìm được một quy tắc nịnh mô hình của mình.',
    mau: 'the limit is chosen on the validation part and then frozen. The test part is used once, with this limit and no other.¦ngưỡng được chọn trên phần kiểm định rồi đóng băng. Phần kiểm tra chỉ dùng một lần, với đúng ngưỡng này.',
  }));
