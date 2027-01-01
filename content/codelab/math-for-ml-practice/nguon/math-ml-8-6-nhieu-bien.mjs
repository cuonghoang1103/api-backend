import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-8-6-nhieu-bien',
  doc({
    ten: 'Snow and closed schools¦Tuyết rơi và trường đóng cửa',
    mo: 'In a mountain town somebody wrote down for 100 winter mornings whether it had snowed and whether the school was closed. The table has two rows (snow, no snow) and two columns (closed, open).\nThree kinds of chances live in this table. Joint: one cell divided by everything. Marginal: one whole row or column divided by everything. Conditional: one cell divided by its own row.¦Ở một thị trấn miền núi, có người ghi trong 100 buổi sáng mùa đông xem tuyết có rơi không và trường có đóng cửa không. Bảng có hai hàng (có tuyết, không tuyết) và hai cột (đóng cửa, mở cửa).\nBảng này chứa ba loại khả năng. Khả năng đồng thời (joint): một ô chia cho tất cả. Khả năng riêng (marginal): cả một hàng hoặc cả một cột chia cho tất cả. Khả năng có điều kiện (conditional): một ô chia cho hàng của nó.',
    setup: '#            closed  open\ntable = [[30, 10],   # snow\n         [20, 40]]   # no snow\neverything = 100',
    hoi: ['table[0][0] / everything', 'sum(table[0]) / everything', 'table[0][0] / sum(table[0])'], dap: ['0.3', '0.4', '0.75'],
    sai: [['One cell out of all 100 mornings.¦Một ô chia cho cả 100 buổi sáng.', 0, '0.75'], ['Snow fell on 30 + 10 mornings.¦Tuyết rơi vào 30 + 10 buổi sáng.', 1, '0.5'], ['Only the 40 mornings with snow count here.¦Ở đây chỉ tính 40 buổi sáng có tuyết.', 2, '0.3']],
    goiY: 'Write the sum of each row to the right of the table and the sum of each column below it.¦Bạn ghi tổng mỗi hàng ở bên phải bảng và tổng mỗi cột ở dưới bảng.',
    gt: 'The three numbers fit together: joint = marginal × conditional, 0.3 = 0.4 × 0.75. That one line is all that is needed to go from any two of them to the third.¦Ba con số khớp với nhau: đồng thời = riêng × có điều kiện, 0,3 = 0,4 × 0,75. Chỉ cần một dòng đó là từ hai số bất kỳ suy ra số thứ ba.',
    mau: 'a classifier estimates the conditional chance: given this row of features, how likely is each label? The marginal chance of a label is only its share in the data.¦bộ phân loại ước lượng khả năng có điều kiện: với hàng dữ liệu này, mỗi nhãn có khả năng bao nhiêu? Khả năng riêng của một nhãn chỉ là tỷ lệ của nó trong dữ liệu.',
  }),
  viet({
    ten: 'Do big cheese wheels have thick rinds?¦Bánh phô mai to thì vỏ có dày không?', goi: np,
    mo: 'A cheese maker measures several things on every wheel: weight, thickness of the rind, age. She wants to know which of them grow together.\nThe covariance of two columns is the average of the products of their distances from the mean: (weight - mean weight) × (rind - mean rind), averaged over all wheels. Positive: they grow together. Negative: one grows while the other shrinks. Near 0: no straight tie.\nAll covariances together form a square table with one row and one column per measurement.¦Người làm phô mai đo vài thứ trên mỗi bánh: cân nặng, độ dày vỏ, số tháng ủ. Chị muốn biết thứ nào lớn lên cùng nhau.\nHiệp phương sai của hai cột là trung bình của tích các khoảng cách tới trung bình: (cân nặng - cân nặng trung bình) × (vỏ - vỏ trung bình), lấy trung bình trên mọi bánh. Dương: hai thứ cùng tăng. Âm: thứ này tăng thì thứ kia giảm. Gần 0: không có quan hệ thẳng.\nMọi hiệp phương sai gom lại thành một bảng vuông, mỗi phép đo chiếm một hàng và một cột.',
    spec: ['`wheels` is a non-empty nested list with one row per wheel and one column per measurement.¦`wheels` là danh sách lồng nhau không rỗng, mỗi bánh một hàng, mỗi phép đo một cột.',
      'Divide by the number of wheels n. (`np.cov` divides by n - 1 unless you tell it otherwise.)¦Bạn chia cho số bánh n. (`np.cov` chia cho n - 1 nếu bạn không dặn khác.)',
      'Return `(means, table)`: the list of column means, and the nested list in which table[i][j] is the covariance of column i and column j. All numbers are floats.¦Bạn trả `(means, table)`: danh sách trung bình từng cột, và danh sách lồng nhau trong đó table[i][j] là hiệp phương sai của cột i và cột j. Mọi số đều là số thực.',
      'By hand: [[1, 2], [3, 6]] has the means 2 and 4. The distances are -1, 1 and -2, 2. The products average to (2 + 2) / 2 = 2, so table = [[1, 2], [2, 4]].¦Tính tay: [[1, 2], [3, 6]] có trung bình 2 và 4. Các khoảng cách là -1, 1 và -2, 2. Trung bình các tích là (2 + 2) / 2 = 2, nên table = [[1, 2], [2, 4]].'],
    ham: 'grow_together(wheels)',
    giai: `
import numpy as np
X = np.array(wheels, dtype=float)
means = X.mean(axis=0)
C = X - means
table = C.T @ C / len(X)
return means.tolist(), table.tolist()`,
    ca: [['[[1, 2], [3, 6]]', '([2.0, 4.0], [[1.0, 2.0], [2.0, 4.0]])'], ['[[1, 5], [2, 4], [3, 3]]', '~([2.0, 4.0], [[0.6666666667, -0.6666666667], [-0.6666666667, 0.6666666667]])', 'One goes up while the other goes down: the covariance is negative.¦Cái này lên thì cái kia xuống: hiệp phương sai là số âm.'],
      ['[[2, 0], [0, 1], [-2, 0], [0, -1]]', '([0.0, 0.0], [[2.0, 0.0], [0.0, 0.5]])'], ['[[1, 2, 0], [3, 2, 4], [5, 2, 2]]', '~([3.0, 2.0, 2.0], [[2.6666666667, 0.0, 1.3333333333], [0.0, 0.0, 0.0], [1.3333333333, 0.0, 2.6666666667]])', 'The middle column never changes, so its row and its column are 0.¦Cột giữa không bao giờ đổi nên hàng và cột của nó toàn số 0.'], ['[[7, 7]]', '([7.0, 7.0], [[0.0, 0.0], [0.0, 0.0]])']],
    sai: [['Take the mean away from every column first.¦Bạn trừ trung bình từng cột trước.', 'C = X - means', 'C = X'],
      ['Divide by n.¦Bạn chia cho n.', '/ len(X)', '/ max(len(X) - 1, 1)'],
      ['One row and one column per measurement, not per wheel.¦Mỗi hàng và mỗi cột ứng với một phép đo, không phải một bánh.', 'C.T @ C', 'C @ C.T']],
    khac: `
import numpy as np
columns = [np.array(c, float) for c in zip(*wheels)]
means = [float(c.sum() / c.size) for c in columns]
table = [[float(np.mean(a * b) - ma * mb) + 0.0 for b, mb in zip(columns, means)]
         for a, ma in zip(columns, means)]
return means, table`,
    goiY: 'The diagonal of the table holds the usual variances. Check them first.¦Đường chéo của bảng chứa các phương sai quen thuộc. Bạn kiểm chúng trước.',
    gt: 'The table is always symmetric, because it does not matter which column you name first. The formula `C.T @ C / n` hides no new idea: it is "multiply and average" for all pairs at once.¦Bảng luôn đối xứng, vì gọi cột nào trước cũng vậy. Công thức `C.T @ C / n` không giấu ý tưởng mới nào: nó chỉ là "nhân rồi lấy trung bình" cho mọi cặp cùng lúc.',
    mau: 'PCA starts from exactly this table. Its eigenvectors are the directions in which the data spreads most.¦PCA bắt đầu từ chính bảng này. Các vector riêng của nó là những hướng dữ liệu tản ra nhiều nhất.',
  }),
  viet({
    ten: 'Which swan looks ill?¦Con thiên nga nào có vẻ ốm?', goi: np,
    mo: 'A vet weighs swans and measures their wings. Heavy swans have long wings, so the two numbers go together. A swan that is heavy with long wings is just large. A swan that is heavy with short wings is strange, even if both numbers alone look ordinary.\nThe ordinary distance does not notice this. The Mahalanobis distance does: with r = the swan minus the average swan, it computes `r · S⁻¹ · r`, where S is the covariance table of healthy swans: `S[i][j]` is the average of (column i - its mean) × (column j - its mean) over all healthy swans. In code: solve `S @ z = r`, then take the dot product of r and z.¦Bác sĩ thú y cân thiên nga và đo sải cánh. Con nặng thì cánh dài, nên hai con số đi cùng nhau. Con nặng mà cánh dài chỉ là con to. Con nặng mà cánh ngắn thì lạ, dù từng con số riêng lẻ trông vẫn bình thường.\nKhoảng cách thông thường không nhận ra điều đó. Khoảng cách Mahalanobis thì có: với r = con thiên nga trừ đi con trung bình, nó tính `r · S⁻¹ · r`, trong đó S là bảng hiệp phương sai của những con khoẻ: `S[i][j]` là trung bình của (cột i - trung bình cột i) × (cột j - trung bình cột j) trên mọi con khoẻ. Viết bằng mã: giải `S @ z = r`, rồi lấy tích vô hướng của r và z.',
    spec: ['`healthy` and `new` are nested lists, one row per swan, with the same columns. The covariance table of the healthy swans can always be solved.¦`healthy` và `new` là danh sách lồng nhau, mỗi con một hàng, cùng các cột như nhau. Hệ với bảng hiệp phương sai của đàn khoẻ luôn giải được.',
      'Compute the column means and the covariance table S from `healthy` only, dividing by the number of healthy swans. Use this same mean for the new swans.¦Bạn tính trung bình từng cột và bảng hiệp phương sai S chỉ từ `healthy`, chia cho số con khoẻ. Với các con mới, bạn cũng dùng chính trung bình này.',
      'The score of a new swan is r · z with S @ z = r. Do not take the square root.¦Điểm của một con mới là r · z với S @ z = r. Bạn không lấy căn bậc hai.',
      'Return `(scores, strangest)`: a list of floats, and the position of the largest score (int, no ties). By hand: S = [[2, 0], [0, 0.5]], mean 0 and r = [0, 2]: z = [0, 4], so the score is 8.¦Bạn trả `(scores, strangest)`: danh sách số thực, và vị trí của điểm lớn nhất (số nguyên, không có trường hợp bằng nhau). Tính tay: S = [[2, 0], [0, 0.5]], trung bình 0 và r = [0, 2]: z = [0, 4], vậy điểm là 8.'],
    ham: 'strange_swans(healthy, new)',
    giai: `
import numpy as np
H = np.array(healthy, dtype=float)
mean = H.mean(axis=0)
C = H - mean
S = C.T @ C / len(H)
scores = []
for swan in new:
    r = np.array(swan, dtype=float) - mean
    scores.append(float(r @ np.linalg.solve(S, r)))
return scores, scores.index(max(scores))`,
    ca: [['[[2, 0], [-2, 0], [0, 1], [0, -1]], [[2, 0], [0, 2]]', '~([2.0, 8.0], 1)', 'Both swans lie 2 away from the average. Only the second one is far out for its column.¦Cả hai con đều cách trung bình 2 đơn vị. Chỉ con thứ hai là quá xa so với cột của nó.'],
      ['[[1, 1], [2, 2], [3, 3], [2, 1], [2, 3]], [[4, 4], [3, 1], [2, 2]]', '~([10.0, 12.5, 0.0], 1)', '[4, 4] lies farther away, but it follows the pattern. [3, 1] breaks it.¦[4, 4] nằm xa hơn, nhưng nó theo đúng nếp chung. [3, 1] thì phá nếp.'],
      ['[[10, 100], [12, 120], [14, 140], [12, 100], [12, 140]], [[16, 160], [14, 100]]', '~([10.0, 12.5], 1)', 'Other units, same scores. This ruler adapts to the data.¦Đơn vị khác mà điểm vẫn vậy. Cây thước này tự co giãn theo dữ liệu.'], ['[[2, 0], [-2, 0], [0, 1], [0, -1]], [[0, 0]]', '~([0.0], 0)']],
    sai: [['The mean comes from the healthy swans, not from 0.¦Trung bình lấy từ đàn khoẻ, không phải từ 0.', 'np.array(swan, dtype=float) - mean', 'np.array(swan, dtype=float)'],
      ['The ordinary distance ignores how the columns go together.¦Khoảng cách thông thường bỏ qua việc các cột đi cùng nhau.', 'r @ np.linalg.solve(S, r)', 'r @ r'],
      ['Use the whole table S, not only its diagonal.¦Bạn dùng cả bảng S, đừng chỉ dùng đường chéo.', 'np.linalg.solve(S, r)', '(r / np.diag(S))']],
    khac: `
import numpy as np
H = np.asarray(healthy, float)
S = np.atleast_2d(np.cov(H, rowvar=False, bias=True))
lam, V = np.linalg.eigh(S)
# turn into the directions of the data, then measure each in its own spread
turned = (np.asarray(new, float) - H.mean(0)) @ V
scores = (turned ** 2 / lam).sum(axis=1)
return [float(s) for s in scores], int(scores.argmax())`,
    goiY: 'Print the mean and S for the first test: [0, 0] and [[2, 0], [0, 0.5]].¦Bạn in trung bình và S của ca đầu: [0, 0] và [[2, 0], [0, 0.5]].',
    gt: 'The table S knows how the healthy swans are spread, so every direction is measured in its own typical size. That is why 160 centimetres and 16 decimetres lead to the same score.¦Bảng S biết đàn khoẻ tản ra thế nào, nên mỗi hướng được đo bằng kích thước điển hình của chính nó. Vì vậy 160 xăng-ti-mét hay 16 đề-xi-mét đều cho cùng một điểm.',
    mau: 'anomaly detection for machines uses this score, and the last chapter builds a whole project on it. If two columns are copies of each other, S cannot be solved and one column has to go.¦việc phát hiện bất thường của máy móc dùng đúng điểm này, và chương cuối dựng cả một dự án trên nó. Nếu hai cột là bản sao của nhau thì hệ với S không giải được, phải bỏ bớt một cột.',
  }));
