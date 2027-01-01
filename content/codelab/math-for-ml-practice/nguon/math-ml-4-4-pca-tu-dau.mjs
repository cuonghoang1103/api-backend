import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-4-4-pca-tu-dau',
  doc({
    ten: 'Penguins on the scale¦Chim cánh cụt lên cân',
    mo: `PCA looks for the direction in which data varies most. Before that come three small steps on every column. First centre it: take away the average, so the column adds up to 0. Then the variance: square, add, divide by \`n - 1\`, one less than the number of rows. Finally the share: the variance along one direction divided by the total.
Three penguins and a list of two direction variances are enough to practise.¦PCA đi tìm hướng mà dữ liệu biến động nhiều nhất. Trước đó, cột nào cũng qua ba bước nhỏ. Đầu tiên là trừ trung bình, để cột cộng lại bằng 0. Kế tới phương sai: bình phương, cộng lại, chia cho \`n - 1\`, tức số dòng bớt đi 1. Cuối cùng là tỷ lệ: phương sai dọc theo một hướng chia cho tổng.
Ba con chim cánh cụt và phương sai của hai hướng là đủ để tập.`,
    setup: `
weights = [4, 7, 10]

mean = sum(weights) / len(weights)
centred = [w - mean for w in weights]
variance = sum(c**2 for c in centred) / (len(weights) - 1)

along = [12, 4]        # variance along two directions found by PCA`,
    hoi: ['centred', 'variance', 'along[0] / sum(along)'],
    dap: ['[-3.0, 0.0, 3.0]', '9.0', '0.75'],
    sai: [['Take the average, 7, away from every weight.¦Bạn trừ trung bình, tức 7, khỏi từng cân nặng.', 0, '[4.0, 7.0, 10.0]'],
      ['Divide by 3 - 1, not by 3.¦Bạn chia cho 3 - 1, đừng chia cho 3.', 1, '6.0'],
      ['A share compares with the total, 16.¦Tỷ lệ là so với tổng, tức 16.', 2, '3.0']],
    goiY: 'The average of 4, 7, 10 is 7. What is left of each penguin?¦Trung bình của 4, 7, 10 là 7. Mỗi con chim còn lại bao nhiêu?',
    gt: 'The centred weights are -3, 0 and 3. Their squares add up to 18, and 18 / 2 = 9. The first direction carries 12 of 16, so 75 % of what makes the penguins different.¦Cân nặng sau khi trừ trung bình là -3, 0 và 3. Tổng bình phương là 18, chia 2 được 9. Hướng thứ nhất giữ 12 trên 16, tức 75 % những gì làm các con chim khác nhau.',
    mau: 'explained_variance_ratio_ in scikit-learn is the list of these shares. If you forget to centre, the first direction mostly points at the average.¦explained_variance_ratio_ trong scikit-learn chính là danh sách các tỷ lệ này. Quên trừ trung bình thì hướng đầu tiên hầu như chỉ trỏ về phía số trung bình.',
  }),
  viet({
    ten: 'Four rulers on a maple leaf¦Bốn cây thước đo lá phong', goi: np,
    mo: `A botanist measures leaves with several rulers that mostly tell the same story. You write PCA yourself, in the shortest honest way: take the column averages away, then run the SVD on what is left, \`U, s, Vt = np.linalg.svd(C, full_matrices=False)\`. The rows of Vt are the directions, strongest first. The variance along direction i is \`s[i]² / (n - 1)\`, and its share is s[i]² divided by the sum of all s².¦Một nhà thực vật đo lá bằng nhiều cây thước mà phần lớn kể cùng một chuyện. Bạn tự viết PCA theo cách ngắn nhất: trừ trung bình của từng cột, rồi chạy SVD trên phần còn lại, \`U, s, Vt = np.linalg.svd(C, full_matrices=False)\`. Các hàng của Vt là các hướng, hướng mạnh nhất đứng đầu. Phương sai dọc hướng thứ i là \`s[i]² / (n - 1)\`, còn tỷ lệ của nó là s[i]² chia cho tổng mọi s².`,
    spec: ['`X` is a list of n rows of numbers, n at least 2, and not all rows are equal. `k` is an int, at least 1 and at most the number of columns and rows.¦`X` là danh sách n hàng số, n ít nhất bằng 2, và các hàng không giống nhau hết. `k` là số nguyên, ít nhất 1, không quá số cột và số hàng.',
      'Return `(mean, directions, shares)`: the list of column averages, the k strongest directions as a list of rows with length 1, and the shares of these k directions of the total variance. All numbers are floats.¦Bạn trả `(mean, directions, shares)`: danh sách trung bình từng cột, k hướng mạnh nhất dạng danh sách các hàng dài đúng 1, và tỷ lệ của k hướng đó trong tổng phương sai. Mọi con số là số thực.',
      'A direction may point either way, so the grader checks properties. `check(X, k)` returns, rounded to 6 decimals: `mean`, `shares`, how far the directions are from having length 1 and standing at right angles, and the squared error left after rebuilding X from the k directions.¦Hướng trỏ về phía nào cũng đúng nên máy chấm kiểm tính chất. `check(X, k)` trả về, làm tròn 6 chữ số: `mean`, `shares`, mức lệch của các hướng so với yêu cầu dài đúng 1 và vuông góc nhau, và tổng sai lệch bình phương còn lại sau khi dựng lại X từ k hướng.'],
    ham: 'leaf_pca(X, k)', dai: true, may: ['leaf_pca([[1, 1], [2, 2], [3, 3]], 1)[0]', '[2.0, 2.0]'],
    truoc: `
def check(X, k):
    mean, dirs, shares = leaf_pca(X, k)
    dot = lambda a, b: sum(p * q for p, q in zip(a, b))
    off = max(abs(dot(dirs[i], dirs[j]) - (i == j)) for i in range(k) for j in range(k))
    left = 0
    for row in X:
        c = [x - m for x, m in zip(row, mean)]
        back = [sum(dot(c, d) * d[j] for d in dirs) for j in range(len(c))]
        left += sum((p - q)**2 for p, q in zip(c, back))
    r = lambda v: round(v, 6) + 0.0
    return [r(m) for m in mean], [r(s) for s in shares], r(off), r(left)
`,
    giai: `
import numpy as np
X = np.array(X, dtype=float)
mean = X.mean(axis=0)
U, s, Vt = np.linalg.svd(X - mean, full_matrices=False)
shares = s**2 / (s**2).sum()
return mean.tolist(), Vt[:k].tolist(), shares[:k].tolist()`,
    ca: [['=check([[1, 1], [2, 2], [3, 3]], 1)', '([2.0, 2.0], [1.0], 0.0, 0.0)', 'All leaves lie on one line, so one direction keeps everything.¦Mọi chiếc lá nằm trên một đường thẳng nên một hướng giữ được tất cả.'], ['=check([[10, 0], [14, 0], [12, 1], [12, -1]], 1)', '([12.0, 0.0], [0.8], 0.0, 2.0)', 'Without taking the average away, the first direction points at (12, 0) for the wrong reason.¦Quên trừ trung bình thì hướng đầu trỏ về (12, 0) vì một lý do sai.'], ['=check([[10, 0], [14, 0], [12, 1], [12, -1]], 2)', '([12.0, 0.0], [0.8, 0.2], 0.0, 0.0)'], ['=check([[5, 7, 12], [5, 7, 6], [7, 7, 9], [3, 7, 9], [5, 8, 9], [5, 6, 9]], 1)', '([5.0, 7.0, 9.0], [0.642857], 0.0, 10.0)', 'The strongest direction is the third ruler here, 18 of 28.¦Ở đây hướng mạnh nhất nằm theo cây thước thứ ba, 18 trên 28.']],
    sai: [['Take the column averages away before the SVD.¦Bạn trừ trung bình từng cột rồi mới chạy SVD.', 'np.linalg.svd(X - mean, full_matrices=False)', 'np.linalg.svd(X, full_matrices=False)'],
      ['Shares compare squares.¦Tỷ lệ phải so các bình phương.', 's**2 / (s**2).sum()', 's / s.sum()'],
      ['Average down each column, not over the whole table.¦Bạn lấy trung bình từng cột, đừng lấy trung bình cả bảng.', 'X.mean(axis=0)', 'np.full(X.shape[1], X.mean())'],
      ['The directions are the rows of Vt.¦Các hướng là các hàng của Vt.', 'Vt[:k].tolist()', 'Vt.T[:k].tolist()']],
    khac: `
import numpy as np
X = np.array(X, float)
mean = X.sum(axis=0) / len(X)
C = X - mean
S = C.T @ C / (len(X) - 1)
values, vectors = np.linalg.eigh(S)
order = values.argsort()[::-1][:k]
return mean.tolist(), [(-vectors[:, i]).tolist() for i in order], [float(values[i] / values.sum()) for i in order]`,
    goiY: 'Print X - mean. Every column must add up to 0.¦Bạn in X - mean ra xem. Cột nào cũng phải cộng lại bằng 0.',
    tip: 'Run check yourself on three points of a line. The last number must be 0.¦Bạn tự chạy check với ba điểm thẳng hàng. Con số cuối phải bằng 0.',
    gt: 'In the second table the leaves spread by 2 units along the first ruler and 1 along the second. The squares give 8 and 2, so the shares are 0.8 and 0.2. The part you drop is exactly the 2 that is left as error.¦Ở bảng thứ hai, các lá lệch nhau 2 đơn vị theo cây thước đầu và 1 đơn vị theo cây thước sau. Bình phương lên được 8 và 2 nên tỷ lệ là 0,8 và 0,2. Phần bạn bỏ đi đúng bằng số 2 còn lại trong sai lệch.',
    mau: 'libraries compute PCA through the SVD because it is more exact than building the covariance table first. If the columns have different units, scale them before you start.¦thư viện tính PCA qua SVD vì như vậy chính xác hơn dựng bảng hiệp phương sai trước. Nếu các cột khác đơn vị, bạn nên đưa chúng về cùng thang rồi hãy bắt đầu.',
  }),
  viet({
    ten: 'Coding the walk of a guide dog¦Ghi lại dáng đi của chó dẫn đường',
    mo: `A trainer learned PCA from hundreds of walks: an average \`mean\` and a few directions, each of length 1 and at right angles to each other. A new dog arrives today. Its walk must be coded with the saved numbers, not with an average computed today; otherwise a single dog would always get the code 0.
To code a row: take the saved average away, then the dot product with every direction. To rebuild: average plus each code times its direction.¦Một huấn luyện viên đã học PCA từ hàng trăm lượt đi: một \`mean\` là trung bình và vài hướng, hướng nào cũng dài đúng 1 và vuông góc với nhau. Hôm nay có một chú chó mới. Phải ghi dáng đi của nó bằng các con số đã lưu, đừng dùng trung bình tính trong hôm nay; nếu không thì một chú chó đứng riêng lúc nào cũng ra mã 0.
Muốn mã hoá một dòng: trừ trung bình đã lưu, rồi lấy tích vô hướng với từng hướng. Muốn dựng lại: lấy trung bình cộng với từng mã nhân hướng của nó.`,
    spec: ['`rows` is a list of vectors, `mean` one vector, `directions` a non-empty list of vectors. All vectors have the same length. Do not use numpy.¦`rows` là danh sách các vector, `mean` là một vector, `directions` là danh sách không rỗng các vector. Mọi vector dài bằng nhau. Bạn đừng dùng numpy.',
      'The code of a row holds one number per direction: Σ (rowⱼ - meanⱼ)·directionⱼ, where Σ adds over all positions j.¦Mã của một dòng có mỗi hướng một con số: Σ (rowⱼ - meanⱼ)·directionⱼ, trong đó Σ là cộng dồn qua mọi vị trí j.',
      'The rebuilt row is mean + code₁·direction₁ + code₂·direction₂ + …¦Dòng dựng lại là mean + mã₁·hướng₁ + mã₂·hướng₂ + …',
      'Return `(codes, rebuilt)`, both as lists with one list of floats per row. No rows gives `([], [])`.¦Bạn trả `(codes, rebuilt)`, cả hai là danh sách mà mỗi dòng ứng với một danh sách số thực. Không có dòng nào thì trả `([], [])`.'],
    ham: 'code_walks(rows, mean, directions)',
    giai: `
codes, rebuilt = [], []
for row in rows:
    code = [float(sum((x - m) * d for x, m, d in zip(row, mean, direction))) for direction in directions]
    back = [float(m) for m in mean]
    for c, direction in zip(code, directions):
        for j in range(len(back)):
            back[j] += c * direction[j]
    codes.append(code)
    rebuilt.append(back)
return codes, rebuilt`,
    ca: [['[[13, 24]], [10, 20], [[0.6, 0.8]]', '~([[5.0]], [[13.0, 24.0]])', 'One dog alone still gets a code, because the average was saved earlier.¦Chỉ một chú chó vẫn có mã, vì trung bình đã được lưu từ trước.'], ['[[14, 17]], [10, 20], [[0.6, 0.8]]', '~([[0.0]], [[10.0, 20.0]])', 'This dog differs at a right angle to the direction, so the code misses it.¦Chú chó này khác theo hướng vuông góc nên mã không thấy gì.'], ['[[3, 5, 9], [1, 1, 1]], [1, 1, 1], [[1, 0, 0], [0, 0, 1]]', '([[2.0, 8.0], [0.0, 0.0]], [[3.0, 1.0, 9.0], [1.0, 1.0, 1.0]])'], ['[], [1, 2], [[1, 0]]', '([], [])']],
    sai: [['Take the saved average away first.¦Bạn phải trừ trung bình đã lưu trước.', '(x - m) * d', 'x * d'],
      ['Rebuilding starts from the average, not from 0.¦Dựng lại thì bắt đầu từ trung bình, đừng bắt đầu từ 0.', 'back = [float(m) for m in mean]', 'back = [0.0 for m in mean]'],
      ['Use the average that came with the directions, not a new one from today.¦Bạn dùng trung bình đi kèm các hướng, đừng tính lại từ dữ liệu hôm nay.', 'codes, rebuilt = [], []', 'codes, rebuilt = [], []\nmean = [sum(c) / len(rows) for c in zip(*rows)] or mean']],
    khac: `
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))
base = [dot(mean, d) for d in directions]
codes = [[float(dot(row, d) - b) for d, b in zip(directions, base)] for row in rows]
rebuilt = []
for code in codes:
    rebuilt.append([float(m + dot(code, column)) for m, column in zip(mean, zip(*directions))])
return codes, rebuilt`,
    goiY: 'Do one row and one direction on paper: [13, 24] minus [10, 20] is [3, 4].¦Bạn làm một dòng với một hướng trên giấy: [13, 24] trừ [10, 20] là [3, 4].',
    gt: 'The first dog is rebuilt perfectly, the second one comes back as the average dog. The distance between a row and its rebuilt copy shows how unusual it is for these directions. That distance is what people watch to spot strange cases.¦Chú chó thứ nhất được dựng lại y nguyên, chú thứ hai trở về thành một chú chó trung bình. Khoảng cách giữa dòng gốc và bản dựng lại cho biết nó lạ tới đâu so với các hướng này. Người ta theo dõi chính khoảng cách đó để phát hiện ca bất thường.',
    mau: 'fit learns the average and the directions once, transform uses them on new data. Learning them again on the test rows is a leak and also changes the meaning of the codes.¦fit học trung bình và các hướng đúng một lần, transform đem chúng dùng cho dữ liệu mới. Học lại trên các dòng kiểm tra là rò rỉ, mà còn làm đổi ý nghĩa của mã.',
  }));
