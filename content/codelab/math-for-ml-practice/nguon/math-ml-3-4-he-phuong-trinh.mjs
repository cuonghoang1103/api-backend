import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-3-4-he-phuong-trinh',
  doc({
    ten: 'Two receipts from the fruit stall¦Hai tờ phiếu của sạp trái cây',
    mo: `You bought mangoes and pears twice and want the price of each. Every receipt is one equation: \`mangoes × x + pears × y = total\`. Two receipts usually give exactly one pair of prices. But not always.
If the second receipt is just a multiple of the first, it adds nothing new and many price pairs fit. If the fruit is a multiple but the total is not, the receipts contradict each other and no pair fits. The function below compares cross products to tell the three cases apart.¦Bạn mua xoài và lê hai lần, giờ muốn biết giá từng loại. Mỗi tờ phiếu là một phương trình: \`mangoes × x + pears × y = total\`. Hai tờ phiếu thường cho đúng một cặp giá. Nhưng không phải lúc nào cũng vậy.
Nếu phiếu thứ hai chỉ là bội của phiếu thứ nhất thì nó không nói thêm gì, và có rất nhiều cặp giá hợp. Nếu phần trái cây là bội mà tổng tiền lại không phải, hai phiếu mâu thuẫn và không cặp giá nào hợp. Hàm dưới đây so các tích chéo để tách ba trường hợp.`,
    setup: `
def answers(first, second):
    a, b, e = first
    c, d, f = second
    if a*d - b*c != 0:
        return 'one'
    if a*f - c*e == 0 and b*f - d*e == 0:
        return 'many'
    return 'none'`,
    hoi: ['answers((2, 1, 7), (1, 1, 5))', 'answers((2, 1, 7), (4, 2, 14))', 'answers((2, 1, 7), (4, 2, 15))'],
    dap: ["'one'", "'many'", "'none'"],
    sai: [['The second receipt is the first one doubled, so it adds no information.¦Phiếu thứ hai là phiếu thứ nhất nhân đôi nên không thêm thông tin gì.', 1, "'one'"],
      ['Twice the fruit cannot cost 15 when once costs 7.¦Mua gấp đôi thì không thể tốn 15 khi mua một phần tốn 7.', 2, "'many'"]],
    goiY: 'Compare the second receipt with twice the first: (4, 2, 14).¦Bạn so phiếu thứ hai với hai lần phiếu thứ nhất: (4, 2, 14).',
    gt: 'The first pair of receipts gives x = 2 and y = 3 only. In the second pair, 1 mango at 3 and 1 pear at 1 fits, and so does 2 and 3. In the third pair the seller made a mistake somewhere: no price can satisfy both.¦Cặp phiếu đầu chỉ có một đáp án x = 2, y = 3. Với cặp thứ hai, xoài giá 3 và lê giá 1 cũng hợp, mà 2 và 3 cũng hợp. Ở cặp thứ ba, người bán đã ghi sai đâu đó: không giá nào thoả cả hai phiếu.',
    mau: 'two feature columns that carry the same information give a model many equally good weight pairs. The predictions agree, the single weights mean nothing.¦hai cột đặc trưng mang cùng thông tin khiến mô hình có rất nhiều cặp trọng số tốt như nhau. Dự báo vẫn giống nhau, còn từng trọng số riêng lẻ thì vô nghĩa.',
  }),
  viet({
    ten: 'Water through three pipes¦Nước chảy qua ba cái ống',
    mo: `The flow in a small garden system obeys as many equations as there are pipes: \`A x = b\`. Row i of A holds the numbers in front of the unknowns, b holds the right sides. Gaussian elimination solves it like a careful person: use the first equation to remove the first unknown from all the others, go on with the second, and at the end read the answers from bottom to top.
One detail decides everything. If the number you want to divide by is 0, swap that row with a lower one first.¦Dòng nước trong một hệ tưới nhỏ tuân theo số phương trình bằng số ống: \`A x = b\`. Hàng i của A chứa các con số đứng trước ẩn, b chứa vế phải. Phép khử Gauss giải hệ như một người cẩn thận: dùng phương trình thứ nhất để xoá ẩn thứ nhất khỏi các phương trình còn lại, rồi tới phương trình thứ hai, cuối cùng đọc đáp án từ dưới lên.
Có một chi tiết quyết định tất cả. Nếu con số bạn định chia bằng 0 thì phải đổi hàng đó với một hàng bên dưới trước.`,
    spec: ['`A` is a square matrix of ints, at least 1×1, as a list of rows. `b` is a list of ints with one number per row. Do not use numpy.¦`A` là ma trận vuông gồm số nguyên, ít nhất 1×1, viết dạng danh sách các hàng. `b` là danh sách số nguyên, mỗi hàng một con số. Bạn đừng dùng numpy.',
      'Return the list x of floats with A x = b, in the order of the columns.¦Bạn trả về danh sách số thực x thoả A x = b, theo thứ tự các cột.',
      'If the system does not have exactly one solution, return `None`. Treat a number as 0 when its size is below 0.000000001.¦Nếu hệ không có đúng một nghiệm thì trả `None`. Con số nào có độ lớn dưới 0,000000001 thì bạn coi như bằng 0.',
      'Do not change `A` or `b`.¦Bạn đừng sửa `A` và `b`.',
      'By hand: x + y = 5 and x - y = 1 give x = 3, y = 2.¦Tính tay: x + y = 5 và x - y = 1 cho ra x = 3, y = 2.'],
    ham: 'solve_pipes(A, b)', dai: true,
    giai: `
n = len(A)
M = [[float(v) for v in row] + [float(e)] for row, e in zip(A, b)]
for col in range(n):
    best = max(range(col, n), key=lambda r: abs(M[r][col]))
    if abs(M[best][col]) < 1e-9:
        return None
    M[col], M[best] = M[best], M[col]
    for r in range(col + 1, n):
        factor = M[r][col] / M[col][col]
        for c in range(col, n + 1):
            M[r][c] -= factor * M[col][c]
x = [0.0] * n
for i in range(n - 1, -1, -1):
    rest = sum(M[i][j] * x[j] for j in range(i + 1, n))
    x[i] = (M[i][n] - rest) / M[i][i]
return x`,
    ca: [['[[1, 1], [1, -1]], [5, 1]', '[3.0, 2.0]'], ['[[0, 2], [4, 1]], [6, 11]', '[2.0, 3.0]', 'The first number is 0. What must happen before you divide?¦Con số đầu tiên bằng 0. Trước khi chia thì phải làm gì?'], ['[[1, 2], [2, 4]], [3, 6]', 'None', 'The second equation repeats the first one.¦Phương trình thứ hai lặp lại phương trình thứ nhất.'], ['[[2, 1, 0], [1, 3, 1], [0, 1, 4]], [4, 10, 14]', '~[1.0, 2.0, 3.0]'], ['[[1, 1, 1], [2, 2, 5], [4, 6, 8]], [6, 21, 40]', '~[1.0, 2.0, 3.0]', 'After the first step a 0 appears in the middle.¦Sau bước đầu, một số 0 xuất hiện ở giữa.'], ['[[5]], [10]', '[2.0]'],
      ['=(lambda A, b: (solve_pipes(A, b), A, b))([[1, 1], [1, -1]], [5, 1])', '([3.0, 2.0], [[1, 1], [1, -1]], [5, 1])', 'The last two parts are your inputs after the call. They must stay the same.¦Hai phần cuối là dữ liệu của bạn sau lời gọi. Chúng phải còn nguyên.']],
    sai: [['A 0 on the diagonal needs a row swap.¦Gặp số 0 trên đường chéo thì phải đổi hàng.', 'best = max(range(col, n), key=lambda r: abs(M[r][col]))', 'best = col'],
      ['The right side takes part in every row step.¦Vế phải cũng phải biến đổi theo ở mọi bước.', 'for c in range(col, n + 1):', 'for c in range(col, n):'],
      ['Read the answers from the last row upwards.¦Bạn đọc đáp án từ hàng cuối ngược lên.', 'for i in range(n - 1, -1, -1):', 'for i in range(n):']],
    khac: `
from fractions import Fraction
n = len(A)
M = [[Fraction(v) for v in row] + [Fraction(e)] for row, e in zip(A, b)]
for col in range(n):
    pick = next((r for r in range(col, n) if M[r][col] != 0), None)
    if pick is None:
        return None
    M[col], M[pick] = M[pick], M[col]
    M[col] = [v / M[col][col] for v in M[col]]
    for r in range(n):
        if r != col:
            M[r] = [u - M[r][col] * v for u, v in zip(M[r], M[col])]
return [float(row[n]) for row in M]`,
    goiY: 'Glue b to A as one more column, so every row step moves both.¦Bạn dán b vào A thành thêm một cột để bước nào trên hàng cũng kéo theo cả hai.',
    tip: 'Solve [[1, 1], [1, -1]] by hand and print M after every step.¦Bạn giải tay [[1, 1], [1, -1]] rồi in M ra sau từng bước.',
    gt: 'Every step replaces a row by "row minus factor times another row", which never changes the solutions. Picking the largest number of the column as divisor avoids the 0 and also keeps rounding errors small. When even the largest one is 0, the equations do not fix the unknown.¦Mỗi bước thay một hàng bằng "hàng đó trừ hệ số nhân hàng khác", việc này không làm đổi nghiệm. Chọn số lớn nhất trong cột để chia thì tránh được số 0, sai số làm tròn cũng nhỏ. Khi cả số lớn nhất cũng bằng 0 thì hệ không đủ để chốt ẩn đó.',
    mau: 'np.linalg.solve does the same elimination with the same row swaps, only in fast compiled code. Its message "Singular matrix" is your None.¦np.linalg.solve cũng khử như vậy, cũng đổi hàng như vậy, chỉ là chạy bằng mã biên dịch rất nhanh. Thông báo "Singular matrix" của nó chính là chữ None của bạn.',
  }),
  viet({
    ten: 'Five parcels, no exact price¦Năm bưu kiện, không có giá chuẩn', goi: np,
    mo: `A post office wants a simple rule: \`price = w × weight + b\`. Five parcels give five equations for two unknowns, and no w, b satisfies all of them. So you ask for the best compromise: the pair that makes the sum of squared misses as small as possible. This is called least squares, and \`np.linalg.lstsq(X, y, rcond=None)\` finds it. X needs one column with the weights and one column of ones, which carries b.
The function also returns a list called residuals, and that list is empty in some cases. Compute the sum yourself.¦Bưu cục muốn có một luật đơn giản: \`price = w × weight + b\`. Năm bưu kiện cho năm phương trình với hai ẩn, và không có w, b nào thoả hết. Vậy bạn tìm cách dung hoà tốt nhất: cặp số khiến tổng bình phương các độ lệch nhỏ nhất. Cách này gọi là bình phương tối thiểu, và \`np.linalg.lstsq(X, y, rcond=None)\` tìm giúp bạn. X cần một cột chứa cân nặng và một cột toàn số 1 để mang b.
Hàm đó còn trả một danh sách tên là residuals, có trường hợp nó rỗng. Bạn hãy tự tính tổng.`,
    spec: ['`weights` and `prices` are lists of numbers with the same length, at least 2, and at least two weights are different.¦`weights` và `prices` là hai danh sách số dài bằng nhau, ít nhất 2 phần tử, và có ít nhất hai cân nặng khác nhau.',
      'Return `(w, b, left)`, three floats. w and b minimise Σ (w·weight + b - price)², where Σ adds over all parcels. `left` is that smallest sum.¦Bạn trả `(w, b, left)`, ba số thực. w và b làm cho Σ (w·weight + b - price)² nhỏ nhất, trong đó Σ là cộng dồn qua mọi bưu kiện. `left` chính là tổng nhỏ nhất đó.',
      'By hand: weights 0, 1, 2 and prices 1, 1, 4 give w = 1.5, b = 0.5 and misses -0.5, 1, -0.5.¦Tính tay: cân nặng 0, 1, 2 và giá 1, 1, 4 cho w = 1,5, b = 0,5, các độ lệch là -0,5, 1, -0,5.'],
    ham: 'price_rule(weights, prices)',
    giai: `
import numpy as np
x = np.array(weights, dtype=float)
y = np.array(prices, dtype=float)
X = np.column_stack([x, np.ones(len(x))])
coef, *_ = np.linalg.lstsq(X, y, rcond=None)
misses = X @ coef - y
return float(coef[0]), float(coef[1]), float((misses**2).sum())`,
    ca: [['[0, 1, 2], [1, 1, 4]', '~(1.5, 0.5, 1.5)'], ['[1, 2, 3, 4, 5], [3, 5, 4, 8, 10]', '~(1.7, 0.9, 5.1)'], ['[1, 3], [4, 10]', '~(3.0, 1.0, 0.0)', 'Two parcels fit exactly, and then the residuals list of numpy is empty.¦Hai bưu kiện thì khớp trọn, và lúc đó danh sách residuals của numpy rỗng.'], ['[2, 2, 4], [6, 8, 7]', '~(0.0, 7.0, 2.0)', 'Two parcels have the same weight and different prices.¦Có hai bưu kiện cùng cân nặng mà khác giá.']],
    sai: [['Without a column of ones the line must pass through 0.¦Thiếu cột toàn số 1 thì đường thẳng buộc phải đi qua gốc.', 'np.ones(len(x))', 'np.zeros(len(x))'],
      ['Return the sum of the squares, not of the misses.¦Bạn trả tổng của bình phương, đừng trả tổng của độ lệch.', '(misses**2).sum()', 'misses.sum()'],
      ['The first column carries w, the second carries b.¦Cột thứ nhất mang w, cột thứ hai mang b.', 'float(coef[0]), float(coef[1])', 'float(coef[1]), float(coef[0])']],
    khac: `
n = len(weights)
mx, my = sum(weights) / n, sum(prices) / n
sxy = sum((x - mx) * (y - my) for x, y in zip(weights, prices))
sxx = sum((x - mx)**2 for x in weights)
w = sxy / sxx
b = my - w * mx
return w, b, sum((w * x + b - y)**2 for x, y in zip(weights, prices))`,
    goiY: 'Print X. Every row should be [weight, 1].¦Bạn in X ra xem. Hàng nào cũng phải là [cân nặng, 1].',
    gt: 'The misses are at a right angle to both columns of X. That gives two facts you can test: the misses add up to 0, and the misses times the weights add up to 0. With two parcels everything fits, which proves nothing about the third one.¦Các độ lệch vuông góc với cả hai cột của X. Nhờ vậy bạn có hai điều để thử: tổng các độ lệch bằng 0, và tổng của độ lệch nhân cân nặng cũng bằng 0. Có hai bưu kiện thì khớp hết, nhưng điều đó chưa nói gì về bưu kiện thứ ba.',
    mau: 'this is linear regression with nothing hidden. LinearRegression in scikit-learn calls a least squares solver of the same family.¦đây là hồi quy tuyến tính ở dạng không giấu gì cả. LinearRegression trong scikit-learn cũng gọi một bộ giải bình phương tối thiểu cùng họ.',
  }));
