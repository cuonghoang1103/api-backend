import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-4-5-chuan-ma-tran',
  doc({
    ten: 'Three numbers about one gear box¦Ba con số nói về một hộp số', goi: np,
    mo: `How "big" is a matrix? There are several honest answers. The Frobenius norm squares every cell, adds up and takes the root. The spectral norm is the largest stretch: how many times longer the luckiest arrow of length 1 becomes. The condition number is the largest stretch divided by the smallest. When it is huge, a tiny error in the input can become a huge error in the answer.
For a matrix with numbers only on the diagonal, the stretches are simply these numbers.¦Một ma trận "to" bao nhiêu? Có vài câu trả lời, câu nào cũng đúng. Chuẩn Frobenius bình phương mọi ô, cộng lại rồi lấy căn. Chuẩn phổ là mức giãn lớn nhất: mũi tên may mắn nhất trong những mũi tên dài 1 sẽ dài ra mấy lần. Số điều kiện là mức giãn lớn nhất chia cho mức giãn nhỏ nhất. Khi nó khổng lồ, một sai số bé tí ở đầu vào có thể thành sai số khổng lồ trong đáp án.
Với ma trận chỉ có số trên đường chéo thì các mức giãn chính là những con số đó.`,
    setup: `
import numpy as np

gears = np.array([[4.0, 0.0],
                  [0.0, 3.0]])
worn = np.array([[4.0, 0.0],
                 [0.0, 0.5]])

frobenius = float(np.sqrt((gears**2).sum()))
stretches = np.linalg.svd(gears)[1]`,
    hoi: ['frobenius', 'float(stretches[0])', 'float(np.linalg.cond(worn))'],
    dap: ['5.0', '4.0', '8.0'],
    sai: [['The root of 16 + 9.¦Căn của 16 + 9.', 0, '7.0'],
      ['The largest stretch is the larger number on the diagonal.¦Mức giãn lớn nhất là số lớn hơn trên đường chéo.', 1, '5.0'],
      ['Divide 4 by 0.5.¦Bạn lấy 4 chia cho 0,5.', 2, '2.0']],
    goiY: 'No theory needed: 4² + 3², then the larger one, then 4 divided by 0.5.¦Không cần lý thuyết: 4² + 3², rồi số lớn hơn, rồi 4 chia cho 0,5.',
    gt: 'Frobenius counts everything, 5. The spectral norm looks at the best direction only, 4. The worn gear box stretches one direction 8 times more than the other, so errors along the weak direction are blown up 8 times more when you undo it.¦Frobenius tính tất cả, được 5. Chuẩn phổ chỉ nhìn hướng tốt nhất, được 4. Hộp số bị mòn giãn hướng này gấp 8 lần hướng kia, nên khi gỡ ngược lại, sai số dọc hướng yếu bị phóng to thêm 8 lần.',
    mau: 'weight decay adds the squared Frobenius norm of the weights to the loss. A large condition number of the data table explains training that crawls or weights that jump.¦weight decay cộng bình phương chuẩn Frobenius của trọng số vào mất mát. Số điều kiện lớn của bảng dữ liệu giải thích vì sao huấn luyện ì ạch hoặc trọng số nhảy loạn.',
  }),
  viet({
    ten: 'Two thermometers in one oven¦Hai nhiệt kế trong một lò bánh', goi: np,
    mo: `A baker has two thermometers in the same oven, and they always show almost the same number. From them he guesses how brown the bread will be: \`guess = w[0] × first + w[1] × second\`. The numbers in w are the weights, and finding them from past days is called regression.
Here is the trouble. Both thermometers say the same thing, so the weights 900 and -899 guess as well as 1 and 0. One tiny wobble and the weights jump somewhere else.
The cure is called ridge: charge a fee for large weights. You do not have to prove anything, just follow 3 steps.
Step 1. Flip the table X, so that its rows become columns. The flipped table is written Xᵀ. Multiply: Xᵀ @ X and Xᵀ @ y.
Step 2. The fee is a number called \`lam\`. That is short for lambda, the Greek letter λ that books use here; the full word \`lambda\` already has another meaning in Python. Add \`lam\` to every number on the diagonal of Xᵀ @ X, from the top left to the bottom right. Leave the other numbers alone. Call the result M.
Step 3. Find the list w for which M @ w = Xᵀ @ y.¦
Chủ lò bánh cắm hai nhiệt kế vào cùng một lò, và hai cây luôn hiện con số gần như bằng nhau. Từ đó ông đoán bánh sẽ vàng tới đâu: \`guess = w[0] × nhiệt kế 1 + w[1] × nhiệt kế 2\`. Các số trong w gọi là trọng số, và việc tìm ra chúng từ những ngày đã qua gọi là hồi quy.
Rắc rối nằm ở đây. Hai nhiệt kế nói cùng một điều nên bộ trọng số 900 và -899 đoán cũng tốt như 1 và 0. Chỉ cần rung nhẹ là trọng số nhảy đi nơi khác.
Cách chữa có tên là ridge: thu một khoản phí với trọng số lớn. Bạn không phải chứng minh gì, chỉ làm theo 3 bước.
Bước 1. Lật bảng X để hàng thành cột. Bảng đã lật viết là Xᵀ. Bạn nhân ra Xᵀ @ X và Xᵀ @ y.
Bước 2. Khoản phí là một con số tên \`lam\`. Đó là viết tắt của lambda, chữ Hy Lạp λ mà sách hay dùng ở chỗ này; nguyên chữ \`lambda\` thì Python đã dùng vào việc khác. Cộng \`lam\` vào từng số trên đường chéo của Xᵀ @ X, từ góc trên trái xuống góc dưới phải. Các số khác giữ nguyên. Gọi kết quả là M.
Bước 3. Tìm danh sách w sao cho M @ w = Xᵀ @ y.`,
    spec: ['`X` is a list of rows of numbers, one row per day. `y` is a list with one number per day. `lam` is a number greater than 0. Use the numbers as they are: no extra column, no averages taken away.¦`X` là danh sách các hàng số, mỗi ngày một hàng. `y` là danh sách mỗi ngày một con số. `lam` là số lớn hơn 0. Bạn dùng nguyên các con số: không thêm cột, không trừ trung bình.',
      'Tools: `np.eye(d)` is a d × d table with 1 on the diagonal and 0 elsewhere. `np.linalg.solve(M, r)` finds the w with M @ w = r.¦Công cụ: `np.eye(d)` là bảng d × d có số 1 trên đường chéo và số 0 ở chỗ khác. `np.linalg.solve(M, r)` tìm w thoả M @ w = r.',
      'Return `(w, size)`. `w` is the list from step 3, as floats. `size` is its length: square every weight, add, take the square root. It is a float.¦Bạn trả `(w, size)`. `w` là danh sách ở bước 3, kiểu số thực. `size` là độ dài của nó: bình phương từng trọng số, cộng lại, lấy căn bậc hai. Kết quả là số thực.',
      'By hand, with one thermometer and two days: X = [[1], [1]], y = [3, 5], lam = 2. Step 1 gives 1 + 1 = 2 and 3 + 5 = 8. Step 2 gives 2 + 2 = 4. Step 3 asks 4 × w = 8, so w = [2] and size = 2.¦Tính tay với một nhiệt kế và hai ngày: X = [[1], [1]], y = [3, 5], lam = 2. Bước 1 ra 1 + 1 = 2 và 3 + 5 = 8. Bước 2 ra 2 + 2 = 4. Bước 3 hỏi 4 × w = 8, vậy w = [2] và size = 2.'],
    ham: 'calm_weights(X, y, lam)',
    giai: `
import numpy as np
X = np.array(X, dtype=float)
y = np.array(y, dtype=float)
left = X.T @ X + lam * np.eye(X.shape[1])
w = np.linalg.solve(left, X.T @ y)
return w.tolist(), float(np.sqrt((w**2).sum()))`,
    ca: [['[[1], [1]], [3, 5], 2', '~([2.0], 2.0)'], ['[[1, 1], [2, 2]], [2, 4], 10', '~([0.5, 0.5], 0.7071067812)', 'Two identical thermometers. Plain regression has no single answer, ridge shares the weight equally.¦Hai nhiệt kế y hệt nhau. Hồi quy thường không có đáp án duy nhất, còn ridge chia đều trọng số.'], ['[[3, 0], [0, 1], [0, 0]], [20, 6, 9], 1', '~([6.0, 3.0], 6.7082039325)', 'The weak column is pulled down more: 6 becomes 3, while 6.67 becomes 6.¦Cột yếu bị kéo xuống nhiều hơn: 6 còn 3, trong khi 6,67 chỉ còn 6.'], ['[[1, 0], [1, 2]], [4, 8], 4', '~([1.4545454545, 1.6363636364], 2.1893808325)']],
    sai: [['lam goes on the diagonal only.¦lam chỉ cộng vào đường chéo.', 'lam * np.eye(X.shape[1])', 'lam'],
      ['The penalty λ belongs in the equation.¦Mức phạt λ phải có mặt trong phương trình.', 'X.T @ X + lam * np.eye(X.shape[1])', 'X.T @ X + 1e-12 * np.eye(X.shape[1])'],
      ['Adding λ makes the weights smaller. Check the sign.¦Cộng λ thì trọng số nhỏ đi. Bạn xem lại dấu.', 'X.T @ X + lam', 'X.T @ X - 0.5 * lam'],
      ['The size is a root of the sum of squares.¦Độ dài là căn của tổng bình phương.', 'np.sqrt((w**2).sum())', '(w**2).sum()']],
    khac: `
import numpy as np
X = np.array(X, float)
d = X.shape[1]
tall = np.vstack([X, lam ** 0.5 * np.eye(d)])
target = np.concatenate([np.array(y, float), np.zeros(d)])
w = np.linalg.lstsq(tall, target, rcond=None)[0]
return [float(v) for v in w], float(np.linalg.norm(w))`,
    goiY: 'Build the matrix on the left and print it. Only the diagonal may differ from XᵀX.¦Bạn dựng ma trận bên trái rồi in ra. Chỉ đường chéo được khác với XᵀX.',
    gt: 'With two identical columns XᵀX has determinant 0 and cannot be solved. Adding λ on the diagonal lifts every direction a little, so the answer exists and is unique. The price is a small pull towards 0, stronger for weak directions.¦Hai cột y hệt nhau thì XᵀX có định thức bằng 0 và không giải được. Cộng λ vào đường chéo nâng mọi hướng lên một chút nên đáp án tồn tại và duy nhất. Cái giá là trọng số bị kéo nhẹ về 0, hướng càng yếu càng bị kéo mạnh.',
    mau: 'this is Ridge in scikit-learn, where λ is called alpha and is chosen on validation data. In neural networks the same idea is called weight decay.¦đây là Ridge trong scikit-learn, ở đó λ mang tên alpha và được chọn trên dữ liệu kiểm định. Trong mạng nơ-ron, ý này gọi là weight decay.',
  }),
  viet({
    ten: 'Grams, tonnes and a nervous solver¦Gam, tấn và bộ giải hay giật mình', goi: np,
    mo: `A cheese dairy sends a table with salt in grams and milk in tonnes. One column holds thousands, the other holds numbers near 1. The solver complains about an ill-conditioned matrix. Before you blame the data, bring the columns to the same size and look again: often the trouble was only the units.
The condition number of a table is its largest strength σ divided by its smallest, and \`np.linalg.cond(X)\` computes it. A value near 1 is comfortable.¦Xưởng phô mai gửi một bảng ghi muối theo gam và sữa theo tấn. Một cột toàn hàng nghìn, cột kia chỉ quanh số 1. Bộ giải kêu ma trận có số điều kiện xấu. Trước khi đổ lỗi cho dữ liệu, bạn đưa các cột về cùng độ lớn rồi nhìn lại: nhiều khi rắc rối chỉ do đơn vị.
Số điều kiện của một bảng là độ mạnh σ lớn nhất chia cho độ mạnh nhỏ nhất, và \`np.linalg.cond(X)\` tính giúp bạn. Gần 1 là thoải mái.`,
    spec: ['`X` is a list of rows of numbers with more rows than columns or equally many. No column is all zeros and the columns are independent.¦`X` là danh sách các hàng số, số hàng nhiều hơn hoặc bằng số cột. Không cột nào toàn số 0 và các cột độc lập với nhau.',
      'Divide every column by its own length, the root of the sum of its squares. Do not take averages away.¦Bạn chia mỗi cột cho độ dài của chính nó, tức căn của tổng bình phương. Đừng trừ trung bình.',
      "Return `(before, after, verdict)`: the condition number of X, the condition number of the scaled table, both floats, and a verdict. The verdict is `'units'` when before > 100 and after ≤ 100, `'columns'` when after > 100, and `'fine'` otherwise. No test sits on the limit.¦Bạn trả `(before, after, verdict)`: số điều kiện của X, số điều kiện của bảng đã chỉnh, cả hai là số thực, rồi tới kết luận. Kết luận là `'units'` khi before > 100 và after ≤ 100, là `'columns'` khi after > 100, còn lại là `'fine'`. Không ca nào nằm đúng ngay mức 100.",
      'By hand: [[1000, 0], [0, 1]] has 1000 / 1 = 1000 before and 1 after.¦Tính tay: [[1000, 0], [0, 1]] có trước khi chỉnh là 1000 / 1 = 1000, sau khi chỉnh là 1.'],
    ham: 'blame_units(X)',
    giai: `
import numpy as np
X = np.array(X, dtype=float)
lengths = np.sqrt((X**2).sum(axis=0))
before = float(np.linalg.cond(X))
after = float(np.linalg.cond(X / lengths))
if after > 100:
    return before, after, 'columns'
return before, after, 'units' if before > 100 else 'fine'`,
    ca: [['[[1000, 0], [0, 1]]', "(1000.0, 1.0, 'units')"], ['[[3, 0], [0, 6], [0, 0]]', "(2.0, 1.0, 'fine')"], ['[[1000, 1], [1000, -1], [1000, 1], [1000, -1]]', "~(1000.0, 1.0, 'units')"], ['[[10, 10.01], [10, 9.99]]', "~(2000.0005000004, 2000.0005, 'columns')", 'Two columns that are almost the same stay a problem after scaling.¦Hai cột gần như giống hệt nhau thì chỉnh thang xong vẫn còn rắc rối.']],
    sai: [['One length for the whole table changes nothing. Use one per column.¦Chia cả bảng cho một độ dài chung thì không đổi gì. Mỗi cột phải có độ dài riêng.', '(X**2).sum(axis=0)', '(X**2).sum()'],
      ['Columns, not rows: sum along axis 0.¦Chia theo cột, đừng chia theo hàng: cộng theo trục 0.', 'np.sqrt((X**2).sum(axis=0))', 'np.sqrt((X**2).sum(axis=1, keepdims=True) + 1e-30)'],
      ['Similar columns are not a matter of units. Look at the number after scaling.¦Hai cột na ná nhau thì không phải do đơn vị. Bạn nhìn con số sau khi chỉnh.', 'if after > 100:', 'if after > before:']],
    khac: `
import numpy as np
X = np.array(X, float)
def cond(M):
    s = np.linalg.svd(M, compute_uv=False)
    return float(s.max() / s.min())
scaled = np.column_stack([c / np.linalg.norm(c) for c in X.T])
a, b = cond(X), cond(scaled)
verdict = 'columns' if b > 100 else ('units' if a > 100 else 'fine')
return a, b, verdict`,
    goiY: 'Scale one column by hand: [3, 4] has length 5 and becomes [0.6, 0.8].¦Bạn chỉnh tay thử một cột: [3, 4] dài 5 nên thành [0,6; 0,8].',
    gt: 'In the third table one column holds 1000 and the other ±1, yet they point in completely different directions. Scaling brings the number from 1000 to 1. In the last table the columns say almost the same thing, and no choice of units can repair that.¦Ở bảng thứ ba, một cột chứa 1000 còn cột kia chứa ±1, nhưng chúng chỉ hai hướng hoàn toàn khác nhau. Chỉnh thang đưa con số từ 1000 về 1. Ở bảng cuối, hai cột nói gần như cùng một điều, và đổi đơn vị kiểu nào cũng không cứu được.',
    mau: 'StandardScaler in front of a linear model or a network does this job, and training becomes faster. If the number stays large, drop a column, merge the two or use ridge.¦StandardScaler đặt trước mô hình tuyến tính hay mạng nơ-ron làm đúng việc này, nhờ vậy huấn luyện nhanh hơn. Nếu con số vẫn lớn thì bỏ bớt một cột, gộp hai cột lại hoặc dùng ridge.',
  }),
  viet({
    ten: 'Health check for a new table¦Khám sức khoẻ cho một bảng mới', goi: np,
    mo: `Every Monday a new sensor table arrives from the wind farm. Before anybody trains on it, you answer three questions. How many columns say something new? How far apart are the strongest and the weakest direction? How many directions are enough to describe the table?
Start by centring: take away from every column its own average. Call the result C.
Picture the rows of C as a cloud of dots. The cloud is wide in one direction and narrow in another. \`np.linalg.svd(C, compute_uv=False)\` measures these widths and returns them as a list, largest first. Each number is a strength, written σ ("sigma"). A strength of almost 0 means the cloud is flat in that direction, so some column only repeats the others.
Example: the rows [5, 0], [1, 0], [3, 1], [3, -1]. The averages are 3 and 0, so C has the columns 2, -2, 0, 0 and 0, 0, 1, -1. Here each σ is the root of a sum of squares: √8 ≈ 2.83 and √2 ≈ 1.41.¦
Sáng thứ hai nào cũng có một bảng cảm biến mới từ trại điện gió. Trước khi ai đó đem huấn luyện, bạn trả lời ba câu hỏi. Có mấy cột mang tin mới? Hướng mạnh nhất và hướng yếu nhất chênh nhau bao nhiêu lần? Cần mấy hướng là đủ để mô tả bảng?
Việc đầu tiên là trừ trung bình: mỗi cột trừ đi trung bình của chính nó. Gọi kết quả là C.
Bạn hình dung các hàng của C là một đám chấm. Đám chấm ấy rộng theo hướng này và hẹp theo hướng khác. \`np.linalg.svd(C, compute_uv=False)\` đo các bề rộng đó rồi trả về một danh sách, số lớn đứng trước. Mỗi con số là một độ mạnh, viết là σ (đọc là "xích-ma"). Độ mạnh gần bằng 0 nghĩa là đám chấm bẹp dí theo hướng ấy, tức có cột chỉ lặp lại các cột khác.
Ví dụ: các hàng [5, 0], [1, 0], [3, 1], [3, -1]. Trung bình là 3 và 0, nên C có hai cột 2, -2, 0, 0 và 0, 0, 1, -1. Ở đây mỗi σ là căn của một tổng bình phương: √8 ≈ 2,83 và √2 ≈ 1,41.`,
    spec: ['`X` is a list of rows of numbers, with more rows than columns. At least one column changes from row to row.¦`X` là danh sách các hàng số, số hàng nhiều hơn số cột. Có ít nhất một cột thay đổi giữa các hàng.',
      '`rank` (int) counts the directions that really carry something: the σ that are larger than 0.000001 times the largest σ. In the example both are, so rank = 2.¦`rank` (số nguyên) đếm những hướng thật sự có tin: các σ lớn hơn 0,000001 lần σ lớn nhất. Trong ví dụ, cả hai đều đạt nên rank = 2.',
      '`cond` (float) is the largest σ divided by the smallest σ, in the example 2.83 / 1.41 = 2. When rank is smaller than the number of columns, the smallest σ is only noise, so give `None`.¦`cond` (số thực) là σ lớn nhất chia cho σ nhỏ nhất, trong ví dụ là 2,83 / 1,41 = 2. Khi rank nhỏ hơn số cột thì σ nhỏ nhất chỉ là nhiễu, nên bạn ghi `None`.',
      '`k` (int): square every σ and divide by the sum of all squares. This is the share of each direction, in the example 8/10 = 0.8 and 2/10 = 0.2. Add the shares from the first one on. k is how many you need until the sum is at least 0.9, here 2. No test sits exactly on 0.9. Return `(rank, cond, k)`.¦`k` (số nguyên): bình phương từng σ rồi chia cho tổng mọi bình phương. Đó là phần của mỗi hướng, trong ví dụ là 8/10 = 0,8 và 2/10 = 0,2. Bạn cộng các phần từ hướng đầu tiên trở đi. k là số hướng cần cộng tới khi tổng đạt ít nhất 0,9, ở đây là 2. Không ca nào nằm đúng ngay mức 0,9. Bạn trả `(rank, cond, k)`.'],
    ham: 'table_check(X)', dai: true,
    giai: `
import numpy as np
X = np.array(X, dtype=float)
s = np.linalg.svd(X - X.mean(axis=0), compute_uv=False)
rank = int((s > 1e-6 * s[0]).sum())
cond = float(s[0] / s[-1]) if rank == X.shape[1] else None
share = np.cumsum(s**2) / (s**2).sum()
k = int((share < 0.9).sum()) + 1
return rank, cond, k`,
    ca: [['[[5, 0], [1, 0], [3, 1], [3, -1]]', '~(2, 2.0, 2)', 'Centred, the first column has squares 4 + 4 and the second 1 + 1, so the shares are 0.8 and 0.2.¦Trừ trung bình xong, cột đầu có bình phương 4 + 4, cột sau 1 + 1, nên tỷ lệ là 0,8 và 0,2.'], ['[[14, 100], [6, 100], [10, 101], [10, 99]]', '~(2, 4.0, 1)'], ['[[1, 2, 3], [2, 0, 2], [4, 1, 5], [0, 3, 3]]', '(2, None, 2)', 'The third column is the sum of the first two.¦Cột thứ ba là tổng của hai cột đầu.'], ['[[1, 7], [2, 7], [6, 7]]', '(1, None, 1)', 'A column that never changes says nothing after centring.¦Cột không đổi thì trừ trung bình xong chẳng còn nói gì.'], ['[[14, 5, 5], [6, 5, 5], [10, 7, 5], [10, 3, 5], [10, 5, 6], [10, 5, 4]]', '~(3, 4.0, 2)']],
    sai: [['Centre the columns first.¦Bạn trừ trung bình từng cột trước.', 'X - X.mean(axis=0)', 'X'],
      ['Shares of variance use the squares of σ.¦Tỷ lệ phương sai tính bằng bình phương của σ.', 'np.cumsum(s**2) / (s**2).sum()', 'np.cumsum(s) / s.sum()'],
      ['A smallest σ near 0 gives a meaningless huge number. Report None.¦σ nhỏ nhất gần bằng 0 thì ra một số khổng lồ vô nghĩa. Bạn ghi None.', ' if rank == X.shape[1] else None', ''],
      ['Count the direction that crosses 0.9 as well.¦Bạn tính cả hướng làm tổng vượt mức 0,9.', 'int((share < 0.9).sum()) + 1', 'max(1, int((share < 0.9).sum()))']],
    khac: `
import numpy as np
X = np.array(X, float)
C = X - X.sum(axis=0) / len(X)
U, s, Vt = np.linalg.svd(C, full_matrices=False)
sizes = [float(v) for v in s]
good = [v for v in sizes if v > sizes[0] / 1e6]
total, got, k = sum(v * v for v in sizes), 0.0, 0
while got < 0.9 * total:
    got += sizes[k] ** 2
    k += 1
return len(good), (sizes[0] / sizes[-1] if len(good) == len(sizes) else None), k`,
    goiY: 'Get the list σ once, then answer the three questions from it one after the other.¦Bạn lấy danh sách σ một lần, rồi từ đó trả lời lần lượt ba câu hỏi.',
    tip: 'Print s for the table with the sum column. The last number should be almost 0.¦Bạn in s của bảng có cột tổng. Con số cuối phải gần bằng 0.',
    gt: 'One decomposition answers everything. The second table looks alarming because its second column sits near 100, but after centring it is calm: condition 4 and one direction is enough. Numbers near 0 are compared with the largest σ because "small" has a meaning only next to something.¦Một lần phân rã trả lời được tất cả. Bảng thứ hai trông đáng ngại vì cột sau nằm quanh 100, nhưng trừ trung bình xong thì hiền lành: số điều kiện là 4 và một hướng là đủ. Số gần 0 được so với σ lớn nhất, vì "nhỏ" chỉ có nghĩa khi đặt cạnh một thứ khác.',
    mau: 'teams put such a check in front of the training job. A rank that drops overnight usually means that somebody added a copied column or that a sensor froze.¦các nhóm đặt phép kiểm này ngay trước bước huấn luyện. Hạng tụt sau một đêm thường có nghĩa là ai đó thêm một cột chép lại, hoặc một cảm biến bị đứng.',
  }));
