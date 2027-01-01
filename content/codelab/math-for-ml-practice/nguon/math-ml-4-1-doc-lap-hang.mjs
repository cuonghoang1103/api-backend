import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-4-1-doc-lap-hang',
  doc({
    ten: 'Three columns, two facts¦Ba cột mà chỉ có hai tin', goi: np,
    mo: `A cinema snack bar logs popcorn, drinks and the total. The total is popcorn plus drinks, so it repeats what the first two columns already say. The rank of a table counts the columns that bring something new. Such columns are called independent.
The same idea makes big models cheaper to adjust. Instead of storing a full 1000 × 500 change, LoRA stores two thin tables, 1000 × 8 and 8 × 500, whose product has rank at most 8.¦Quầy bắp nước ở rạp ghi số bắp, số nước và tổng cộng. Tổng bằng bắp cộng nước nên nó chỉ nhắc lại điều hai cột đầu đã nói. Hạng của một bảng đếm xem có mấy cột mang tin mới. Các cột như vậy gọi là độc lập.
Cũng ý đó giúp chỉnh mô hình lớn rẻ hơn. Thay vì lưu cả bảng thay đổi 1000 × 500, LoRA lưu hai bảng hẹp, 1000 × 8 và 8 × 500, tích của chúng có hạng nhiều nhất là 8.`,
    setup: `
import numpy as np

log = np.array([[3, 1, 4],
                [2, 5, 7],
                [6, 0, 6],
                [1, 1, 2]])

def rank(table):
    return int(np.linalg.matrix_rank(table))

full = 1000 * 500
thin = 1000 * 8 + 8 * 500`,
    hoi: ['rank(log)', 'rank(log[:, [0, 1]])', 'thin'],
    dap: ['2', '2', '12000'],
    sai: [['The third column is the sum of the other two and brings nothing new.¦Cột thứ ba là tổng của hai cột kia nên không mang tin gì mới.', 0, '3'],
      ['Popcorn and drinks are not multiples of each other.¦Cột bắp và cột nước không phải là bội của nhau.', 1, '1'],
      ['Two thin tables hold 8000 and 4000 numbers.¦Hai bảng hẹp chứa 8000 và 4000 con số.', 2, '500000']],
    goiY: 'Ask of each column: can I compute it from the columns before it?¦Với mỗi cột, bạn hỏi: có tính được nó từ các cột đứng trước không?',
    gt: 'Dropping the total keeps the rank at 2, so no information is lost. The thin tables need 12000 numbers instead of 500000, about 42 times fewer.¦Bỏ cột tổng đi thì hạng vẫn là 2, tức không mất tin gì. Hai bảng hẹp chỉ cần 12000 con số thay vì 500000, ít hơn khoảng 42 lần.',
    mau: 'a total column or a full set of one-hot columns next to a bias lets endless many weight sets give the same prediction. LoRA uses low rank on purpose, so that a big model can be adjusted on one graphics card.¦một cột tổng, hay đủ bộ cột one-hot đứng cạnh bias, khiến vô số bộ trọng số cho cùng một dự báo. LoRA thì cố ý dùng hạng thấp để chỉnh được mô hình lớn trên một card đồ hoạ.',
  }),
  viet({
    ten: 'An address in the slanted old town¦Địa chỉ trong khu phố cổ xiên',
    mo: `In the old town the streets run slanted. People there do not say "3 east, 4 north". They say "2 blocks along Silk Street and 1 block along Drum Street". Both name the same corner. With street directions \`u\` and \`v\`, the slanted address \`(p, q)\` of a corner \`x\` satisfies \`p·u + q·v = x\`. The two directions are called a basis.
It works only if the two streets point in different directions. If they are parallel, most corners cannot be reached.¦Ở khu phố cổ, đường phố chạy xiên. Dân ở đó không nói "3 về đông, 4 về bắc". Họ nói "đi 2 dãy nhà dọc phố Lụa rồi 1 dãy dọc phố Trống". Hai cách chỉ cùng một góc phố. Với hướng phố \`u\` và \`v\`, địa chỉ xiên \`(p, q)\` của góc phố \`x\` thoả \`p·u + q·v = x\`. Hai hướng đó gọi là một cơ sở.
Cách này chỉ dùng được khi hai phố chạy theo hai hướng khác nhau. Nếu chúng song song thì hầu hết các góc phố đều không tới được.`,
    spec: ['`u`, `v` and `x` are lists of 2 ints. Do not use numpy.¦`u`, `v` và `x` là ba danh sách, mỗi danh sách 2 số nguyên. Bạn đừng dùng numpy.',
      'Return `(p, q)`, two floats with p·u + q·v = x.¦Bạn trả `(p, q)`, hai số thực thoả p·u + q·v = x.',
      'When u and v are parallel, or one of them is [0, 0], return `None`, even if x happens to lie on that line.¦Khi u và v song song, hoặc một trong hai là [0, 0], bạn trả `None`, kể cả khi x tình cờ nằm trên đường đó.',
      'Help: with d = u[0]·v[1] - u[1]·v[0], the answers are p = (x[0]·v[1] - x[1]·v[0]) / d and q = (u[0]·x[1] - u[1]·x[0]) / d. The streets are parallel exactly when d = 0.¦Gợi sẵn cho bạn: đặt d = u[0]·v[1] - u[1]·v[0] thì p = (x[0]·v[1] - x[1]·v[0]) / d và q = (u[0]·x[1] - u[1]·x[0]) / d. Hai phố song song đúng khi d = 0.'],
    ham: 'slanted_address(u, v, x)', de: true,
    giai: `
d = u[0] * v[1] - u[1] * v[0]
if d == 0:
    return None
p = (x[0] * v[1] - x[1] * v[0]) / d
q = (u[0] * x[1] - u[1] * x[0]) / d
return p, q`,
    ca: [['[1, 1], [1, -1], [3, 1]', '(2.0, 1.0)', 'Check: 2·[1, 1] + 1·[1, -1] = [3, 1].¦Thử lại: 2·[1, 1] + 1·[1, -1] = [3, 1].'], ['[2, 0], [1, 4], [5, 4]', '(2.0, 1.0)'], ['[1, 2], [3, 6], [2, 4]', 'None', 'The second street is the first one, three times longer.¦Phố thứ hai cùng hướng với phố thứ nhất, chỉ dài gấp ba.'], ['[0, 2], [4, 0], [2, 5]', '(2.5, 0.5)'], ['[0, 0], [1, 3], [1, 3]', 'None']],
    sai: [['Keep the order: p belongs to u, q belongs to v.¦Bạn giữ đúng thứ tự: p đi với u, q đi với v.', 'return p, q', 'return q, p'],
      ['Parallel streets make d equal to 0. Test it before dividing.¦Hai phố song song thì d bằng 0. Bạn kiểm trước khi chia.', 'if d == 0:', 'if u == v:'],
      ['q uses u and x, in that order.¦q dùng u rồi tới x, theo đúng thứ tự đó.', '(u[0] * x[1] - u[1] * x[0])', '(x[0] * u[1] - x[1] * u[0])']],
    khac: `
from fractions import Fraction as F
rows = [[F(u[0]), F(v[0]), F(x[0])], [F(u[1]), F(v[1]), F(x[1])]]
if rows[0][0] == 0:
    rows.reverse()
if rows[0][0] == 0:
    return None
k = rows[1][0] / rows[0][0]
low = [b - k * a for a, b in zip(rows[0], rows[1])]
if low[1] == 0:
    return None
q = low[2] / low[1]
return float((rows[0][2] - q * rows[0][1]) / rows[0][0]), float(q)`,
    goiY: 'Compute d first. If it is not 0, put your p and q back into p·u + q·v.¦Bạn tính d trước. Nếu nó khác 0, hãy thay p và q trở lại vào p·u + q·v.',
    gt: 'The corner did not move, only its name changed from [3, 1] to (2, 1). Two independent directions give every corner exactly one address. Two parallel streets give most corners none, and the lucky ones endless many.¦Góc phố vẫn đứng yên, chỉ có tên gọi đổi từ [3, 1] sang (2, 1). Hai hướng độc lập cho mỗi góc phố đúng một địa chỉ. Hai phố song song thì đa số góc không có địa chỉ nào, còn vài góc may mắn lại có vô số.',
    mau: 'PCA gives every row a new address along better streets. The data stays the same; only the axes used to describe it change.¦PCA cho mỗi dòng dữ liệu một địa chỉ mới theo những con phố hợp hơn. Dữ liệu vẫn vậy, chỉ có hệ trục dùng để mô tả nó là đổi.',
  }),
  viet({
    ten: 'Columns that say nothing new¦Những cột không nói thêm điều gì', goi: np,
    mo: 'A bicycle workshop exports a table for a model. Somebody added helpful extra columns: totals, doubled values, a column of ones next to a full set of yes/no columns. The model still runs, but its weights jump wildly from week to week. You write a filter that walks from left to right and keeps a column only when it raises the rank, the number of independent columns.¦Tiệm xe đạp xuất một bảng cho mô hình. Có người tốt bụng thêm vài cột: cột tổng, cột nhân đôi, cột toàn số 1 nằm cạnh đủ bộ cột có hay không. Mô hình vẫn chạy nhưng trọng số tuần này nhảy một kiểu, tuần sau nhảy kiểu khác. Bạn viết bộ lọc đi từ trái sang phải, chỉ giữ lại cột nào làm tăng hạng, tức tăng số cột độc lập.',
    spec: ['`X` is a list of rows of small ints, at least 1 row and 1 column.¦`X` là danh sách các hàng gồm số nguyên nhỏ, ít nhất 1 hàng và 1 cột.',
      'Go through the columns from left to right. Keep a column when the rank of the kept columns together with it is larger than the rank of the kept columns alone. `np.linalg.matrix_rank(table)` gives the rank. No columns at all have rank 0.¦Bạn đi qua các cột từ trái sang phải. Giữ một cột khi hạng của những cột đã giữ cộng thêm nó lớn hơn hạng của những cột đã giữ. `np.linalg.matrix_rank(table)` cho ra hạng. Chưa giữ cột nào thì hạng là 0.',
      'Return the list of kept column numbers, counted from 0, in increasing order, as ints.¦Bạn trả danh sách số thứ tự các cột được giữ, đếm từ 0, tăng dần, kiểu số nguyên.'],
    ham: 'useful_columns(X)',
    giai: `
import numpy as np
X = np.array(X, dtype=float)
kept = []
for j in range(X.shape[1]):
    if np.linalg.matrix_rank(X[:, kept + [j]]) > len(kept):
        kept.append(j)
return kept`,
    ca: [['[[3, 1, 4], [2, 5, 7], [6, 0, 6]]', '[0, 1]', 'Column 2 is column 0 plus column 1.¦Cột 2 bằng cột 0 cộng cột 1.'], ['[[1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 0, 1], [1, 1, 0, 0]]', '[0, 1, 2]', 'The three yes/no columns add up to the column of ones.¦Ba cột có hay không cộng lại thành đúng cột toàn số 1.'], ['[[2, 4, 1], [3, 6, 5]]', '[0, 2]', 'Column 1 is column 0 doubled.¦Cột 1 là cột 0 nhân đôi.'], ['[[0, 7], [0, 1]]', '[1]', 'A column of zeros adds nothing.¦Cột toàn số 0 không thêm được gì.'], ['[[1, 2, 3], [4, 5, 7]]', '[0, 1]', 'With 2 rows there are at most 2 independent columns.¦Chỉ có 2 hàng thì nhiều nhất cũng chỉ có 2 cột độc lập.']],
    sai: [['Comparing single columns misses sums. Check the kept columns together.¦So từng cặp cột thì bỏ sót cột tổng. Bạn phải xét chung với các cột đã giữ.', 'np.linalg.matrix_rank(X[:, kept + [j]]) > len(kept)', 'X[:, j].any() and all(np.linalg.matrix_rank(X[:, [i, j]]) == 2 for i in kept)'],
      ['A first column of zeros must not be kept.¦Cột đầu mà toàn số 0 thì đừng giữ.', 'kept = []', 'kept = [0]']],
    khac: `
import numpy as np
kept, basis = [], []
for j, column in enumerate(np.array(X, float).T):
    rest = column.copy()
    for unit in basis:
        rest -= (rest @ unit) * unit
    for unit in basis:
        rest -= (rest @ unit) * unit
    size = np.linalg.norm(rest)
    if size > 1e-9:
        basis.append(rest / size)
        kept.append(j)
return kept`,
    goiY: 'Keep a list of accepted column numbers and test one more number at a time.¦Bạn giữ danh sách số thứ tự cột đã nhận rồi thử thêm từng số một.',
    gt: 'The total column fits inside the span of the first two, so the rank stays at 2. The bias plus all yes/no columns is the classic trap: the ones column is their sum, so one of them must go.¦Cột tổng nằm gọn trong những gì hai cột đầu pha ra được nên hạng vẫn là 2. Bias đi cùng đủ bộ cột có hay không là cái bẫy kinh điển: cột toàn số 1 bằng tổng của chúng, nên phải bỏ bớt một cột.',
    mau: 'regression tables are cleaned this way before anyone reads the weights. With real measurements columns are almost dependent, never exactly, and then the condition number of lesson 4.5 is the better alarm.¦người ta dọn bảng hồi quy như vậy trước khi đọc trọng số. Với số đo thật, các cột chỉ gần phụ thuộc chứ ít khi đúng tuyệt đối, khi đó số điều kiện ở bài 4.5 là cái chuông tốt hơn.',
  }));
