import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-4-3-svd',
  doc({
    ten: 'Shrinking a scanned ticket¦Ép nhỏ tấm vé đã quét',
    mo: `The SVD writes any table as a sum of simple layers, each one a column times a row. Every layer has a strength σ ("sigma"), and the strengths come sorted from large to small. Keep the strong layers, drop the weak ones, and you get a smaller copy.
How good is the copy? Square the strengths. The squares of the dropped ones add up to the total squared error. How large is it? One layer of a 60 × 40 picture needs a column of 60 numbers, a row of 40 and one strength.¦SVD viết bảng nào cũng thành tổng của các lớp đơn giản, mỗi lớp là một cột nhân một hàng. Lớp nào cũng có một độ mạnh σ (đọc là "xích-ma"), và các độ mạnh được xếp từ lớn tới nhỏ. Giữ các lớp mạnh, bỏ các lớp yếu thì bạn có một bản sao nhỏ hơn.
Bản sao tốt tới đâu? Bạn bình phương các độ mạnh. Tổng bình phương của những lớp bị bỏ chính là tổng sai lệch bình phương. Nó nặng bao nhiêu? Một lớp của bức hình 60 × 40 cần một cột 60 số, một hàng 40 số và một độ mạnh.`,
    setup: `
strengths = [8, 4, 4, 2]
squares = [s * s for s in strengths]
rows, cols = 60, 40

def error(k):
    return sum(squares[k:])

def numbers_to_store(k):
    return k * (rows + cols + 1)`,
    hoi: ['squares[0] / sum(squares)', 'error(2)', 'numbers_to_store(2)'],
    dap: ['0.64', '20', '202'],
    sai: [['Compare squares with squares, not strengths with strengths.¦Bạn so bình phương với bình phương, đừng so độ mạnh với độ mạnh.', 0, '0.4444444444444444'],
      ['Only the layers after the second one are dropped.¦Chỉ những lớp sau lớp thứ hai mới bị bỏ.', 1, '80'],
      ['Two layers need 2 × 101 numbers.¦Hai lớp cần 2 × 101 con số.', 2, '4800']],
    goiY: 'Write down the four squares first: 64, 16, 16, 4.¦Bạn ghi bốn số bình phương ra trước: 64, 16, 16, 4.',
    gt: 'The first layer alone holds 64 of 100, so 64 %. With two layers the error is 16 + 4 = 20. The copy takes 202 numbers instead of 2400.¦Riêng lớp đầu đã giữ 64 trên 100, tức 64 %. Giữ hai lớp thì sai lệch là 16 + 4 = 20. Bản sao chỉ tốn 202 con số thay vì 2400.',
    mau: 'the same trade is made when a large weight matrix is compressed. People plot the strengths first; a sharp drop means that few layers are enough.¦người ta cũng đánh đổi như vậy khi nén một ma trận trọng số lớn. Trước tiên họ vẽ các độ mạnh ra; đường tụt dốc nhanh nghĩa là vài lớp là đủ.',
  }),
  viet({
    ten: 'The X-ray of a sea shell¦Ảnh X-quang vỏ ốc', goi: np,
    mo: `A museum scans shells with X-rays and wants small copies for the web page. You keep the k strongest layers of the SVD and rebuild the picture from them.
\`U, s, Vt = np.linalg.svd(A, full_matrices=False)\` gives three pieces: columns of U, strengths s from large to small, and rows of Vt. Note the t: numpy returns the third piece already flipped, so its rows are the ones you need. Layer number i is column i of U times s[i] times row i of Vt.¦Bảo tàng chụp X-quang vỏ ốc và cần bản nhỏ để đưa lên trang web. Bạn giữ k lớp mạnh nhất của SVD rồi dựng lại bức hình từ đó.
\`U, s, Vt = np.linalg.svd(A, full_matrices=False)\` cho ba mảnh: các cột của U, các độ mạnh s từ lớn tới nhỏ, và các hàng của Vt. Bạn để ý chữ t: numpy trả mảnh thứ ba ở dạng đã lật sẵn nên chính các hàng của nó là thứ bạn cần. Lớp số i là cột i của U nhân s[i] nhân hàng i của Vt.`,
    spec: ['`A` is a table as a list of rows of numbers. `k` is an int from 0 to the smaller side of A. The strength number k is clearly larger than the next one.¦`A` là một bảng viết dạng danh sách các hàng số. `k` là số nguyên từ 0 tới cạnh nhỏ hơn của A. Độ mạnh của lớp cuối cùng được giữ lớn hơn hẳn lớp kế tiếp.',
      'Return `(copy, error)`. `copy` is the sum of the k strongest layers, a list of rows of floats with the shape of A. With k = 0 it is all zeros.¦Bạn trả `(copy, error)`. `copy` là tổng của k lớp mạnh nhất, dạng danh sách các hàng số thực, cùng shape với A. Khi k = 0 thì nó toàn số 0.',
      '`error` is the sum over all cells of (A - copy)², a float.¦`error` là tổng qua mọi ô của (A - copy)², kiểu số thực.',
      'By hand: [[3, 0], [0, 2]] with k = 1 keeps the 3 and drops the 2, so the error is 4.¦Tính tay: [[3, 0], [0, 2]] với k = 1 thì giữ số 3, bỏ số 2, nên sai lệch là 4.'],
    ham: 'small_copy(A, k)',
    giai: `
import numpy as np
A = np.array(A, dtype=float)
U, s, Vt = np.linalg.svd(A, full_matrices=False)
copy = (U[:, :k] * s[:k]) @ Vt[:k]
return copy.tolist(), float(((A - copy)**2).sum())`,
    ca: [['[[3, 0], [0, 2]], 1', '~([[3.0, 0.0], [0.0, 0.0]], 4.0)'], ['[[1, 2], [2, 4], [3, 6]], 1', '~([[1.0, 2.0], [2.0, 4.0], [3.0, 6.0]], 0.0)', 'Every row is a multiple of [1, 2], so one layer is enough.¦Hàng nào cũng là bội của [1, 2] nên một lớp là đủ.'], ['[[2, 1], [1, 2]], 1', '~([[1.5, 1.5], [1.5, 1.5]], 1.0)'], ['[[0, 5, 0], [1, 0, 0]], 1', '~([[0.0, 5.0, 0.0], [0.0, 0.0, 0.0]], 1.0)', 'The table is not square: 2 rows, 3 columns.¦Bảng này không vuông: 2 hàng, 3 cột.'], ['[[4, 1]], 0', '([[0.0, 0.0]], 17.0)']],
    sai: [['Vt is already flipped. Take its rows.¦Vt đã được lật sẵn. Bạn lấy các hàng của nó.', '@ Vt[:k]', '@ Vt.T[:k]'],
      ['Each layer must be multiplied by its strength.¦Lớp nào cũng phải nhân với độ mạnh của nó.', '(U[:, :k] * s[:k])', 'U[:, :k]'],
      ['Keep the strongest layers, which come first.¦Bạn giữ những lớp mạnh nhất, chúng nằm ở đầu.', '(U[:, :k] * s[:k]) @ Vt[:k]', '(U[:, ::-1][:, :k] * s[::-1][:k]) @ Vt[::-1][:k]'],
      ['Square the gaps before adding.¦Bạn bình phương độ lệch rồi mới cộng.', '((A - copy)**2).sum()', '(A - copy).sum()']],
    khac: `
import numpy as np
A = np.array(A, float)
U, s, Vt = np.linalg.svd(A)
copy = np.zeros_like(A)
for i in range(k):
    copy += s[i] * np.outer(U[:, i], Vt[i])
return [[float(v) for v in row] for row in copy], float(sum(s[k:]**2))`,
    goiY: 'Rebuild with all layers first. The copy must equal A before you start dropping.¦Bạn dựng lại với đủ mọi lớp trước. Bản sao phải bằng A rồi hãy bỏ bớt.',
    gt: 'The error equals the sum of the dropped σ², so you know the quality before you rebuild anything. No other table of rank k comes closer to A. The signs inside U and Vt may differ between computers, but they cancel in the product.¦Sai lệch bằng đúng tổng các σ² bị bỏ, nên bạn biết chất lượng trước cả khi dựng lại. Không bảng hạng k nào khác gần A hơn. Dấu trong U và Vt có thể khác nhau giữa các máy, nhưng khi nhân lại thì chúng triệt tiêu.',
    mau: 'recommenders and text search squeeze huge tables in this way. Remember that an empty cell in a rating table is unknown; plain SVD would treat a 0 there as a real score.¦hệ gợi ý và tìm kiếm văn bản ép những bảng khổng lồ theo cách này. Bạn nhớ rằng ô trống trong bảng chấm điểm nghĩa là chưa biết, còn SVD thường sẽ coi số 0 ở đó là một điểm thật.',
  }),
  viet({
    ten: 'Maps over a weak radio¦Gửi bản đồ qua sóng vô tuyến yếu',
    mo: `A mountain rescue team sends height maps by radio, and every number costs time. A map is an \`m × n\` table. After the SVD it can be sent as k layers, and each layer costs m + n + 1 numbers. The strengths σ are known and sorted from large to small.
The leader says: "Send the smallest number of layers that keeps at least this share of the energy." Energy means the sum of σ². Sometimes the layers end up costing more than the plain map; then send the map as it is.¦Đội cứu hộ trên núi gửi bản đồ độ cao qua sóng vô tuyến, và con số nào cũng tốn thời gian. Bản đồ là một bảng \`m × n\`. Sau khi làm SVD, có thể gửi nó dưới dạng k lớp, mỗi lớp tốn m + n + 1 con số. Các độ mạnh σ đã biết, xếp từ lớn tới nhỏ.
Đội trưởng nói: "Gửi ít lớp nhất mà vẫn giữ được ít nhất chừng này năng lượng." Năng lượng nghĩa là tổng của các σ². Có khi các lớp cộng lại còn tốn hơn cả bản đồ gốc, lúc đó thì gửi luôn bản gốc.`,
    spec: ['`strengths` is a non-empty list of positive numbers from large to small. `m`, `n` are ints. `keep` is a number between 0 and 1.¦`strengths` là danh sách không rỗng các số dương, xếp từ lớn tới nhỏ. `m`, `n` là số nguyên. `keep` là số nằm giữa 0 và 1.',
      'k is the smallest number of leading layers with (sum of their σ²) / (sum of all σ²) ≥ keep. The tests never sit exactly on this limit.¦k là số lớp đầu ít nhất sao cho (tổng σ² của chúng) / (tổng mọi σ²) ≥ keep. Bộ chấm không có ca nào nằm đúng ngay mức này.',
      "Return `('layers', k, cost)` with cost = k·(m + n + 1) when this cost is smaller than m·n. Otherwise return `('map', k, m·n)`. k and cost are ints.¦Bạn trả `('layers', k, cost)` với cost = k·(m + n + 1) khi mức tốn này nhỏ hơn m·n. Nếu không nhỏ hơn thì trả `('map', k, m·n)`. k và mức tốn là số nguyên.",
      'By hand: strengths 3, 1 have squares 9 and 1. The first layer keeps 0.9.¦Tính tay: độ mạnh 3, 1 có bình phương là 9 và 1. Lớp đầu giữ được 0,9.'],
    ham: 'radio_plan(strengths, m, n, keep)',
    giai: `
squares = [s * s for s in strengths]
goal = keep * sum(squares)
k, got = 0, 0
while got < goal:
    got += squares[k]
    k += 1
cost = k * (m + n + 1)
if cost < m * n:
    return 'layers', k, cost
return 'map', k, m * n`,
    ca: [['[3, 1], 50, 40, 0.8', "('layers', 1, 91)"], ['[3, 1], 50, 40, 0.95', "('layers', 2, 182)", 'One layer keeps only 0.9.¦Một lớp chỉ giữ được 0,9.'], ['[5, 4, 3, 1], 6, 5, 0.9', "('map', 3, 30)", 'Three layers cost 36 numbers, more than the 30 of the map.¦Ba lớp tốn 36 con số, nhiều hơn 30 con số của bản đồ.'], ['[2, 2, 2, 2], 100, 100, 0.6', "('layers', 3, 603)", 'Equal strengths: no layer is more useful than another.¦Độ mạnh bằng nhau: không lớp nào có ích hơn lớp nào.']],
    sai: [['Energy uses the squares of the strengths.¦Năng lượng tính bằng bình phương của độ mạnh.', 's * s for s', 's for s'],
      ['A layer needs a column, a row and a strength.¦Một lớp cần một cột, một hàng và một độ mạnh.', 'k * (m + n + 1)', 'k * (m + n)'],
      ['Compare the cost with the plain map before you decide.¦Bạn so mức tốn với bản đồ gốc rồi mới quyết.', 'if cost < m * n:', 'if True:']],
    khac: `
from itertools import accumulate
total = sum(s ** 2 for s in strengths)
running = list(accumulate(s ** 2 for s in strengths))
k = 1 + sum(1 for r in running if r / total < keep)
plain = m * n
packed = k * m + k * n + k
return ('layers', k, packed) if packed < plain else ('map', k, plain)`,
    goiY: 'Make a running total of the squares and stop at the first one that is large enough.¦Bạn cộng dồn các bình phương rồi dừng ở chỗ đầu tiên đủ lớn.',
    gt: 'A large smooth map drops from 2000 numbers to 91. The small one, 6 × 5, gains nothing: each layer costs 12 and three are needed. Compression pays when the table is big and the strengths fall quickly, both together.¦Bản đồ lớn và mượt giảm từ 2000 con số còn 91. Bản đồ nhỏ 6 × 5 thì không lợi gì: mỗi lớp tốn 12 mà phải cần tới ba lớp. Nén chỉ đáng khi bảng đủ lớn và độ mạnh tụt nhanh, phải có cả hai.',
    mau: 'the rank of a LoRA patch and the number of PCA components are chosen with this rule. The share, such as 0.9, is a human decision and should be tested on the final task.¦hạng của bản vá LoRA hay số thành phần PCA cũng được chọn theo luật này. Mức giữ lại, chẳng hạn 0,9, là quyết định của con người và nên được thử trên chính việc cuối cùng.',
  }));
