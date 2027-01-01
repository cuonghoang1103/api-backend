import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-3-3-chuyen-vi-nghich-dao',
  doc({
    ten: 'Can this shadow be undone?¦Có gỡ lại được không?',
    mo: `A toy projector changes a picture with a 2×2 matrix \`[[a, b], [c, d]]\`. Can the change be undone? One number answers: the determinant \`det = a·d - b·c\`. Its size says by how much areas grow. When it is 0 the whole picture is squashed onto a line, and nothing can bring it back.
You also meet the transpose: \`zip(*M)\` reads the columns of M as rows.¦Chiếc máy chiếu đồ chơi biến đổi bức hình bằng ma trận 2×2 \`[[a, b], [c, d]]\`. Có gỡ lại được không? Một con số trả lời: định thức \`det = a·d - b·c\`. Độ lớn của nó cho biết diện tích to lên mấy lần. Khi nó bằng 0 thì cả bức hình bị ép dẹt thành một đường thẳng, và không có cách nào dựng lại.
Bạn cũng gặp phép chuyển vị: \`zip(*M)\` đọc các cột của M thành hàng.`,
    setup: `
def det(M):
    (a, b), (c, d) = M
    return a*d - b*c

stretch = [[3, 1], [0, 2]]
squash = [[2, 4], [3, 6]]

flipped = [list(row) for row in zip(*stretch)]`,
    hoi: ['det(stretch)', 'det(squash) == 0', 'flipped'],
    dap: ['6', 'True', '[[3, 0], [1, 2]]'],
    sai: [['Multiply along the diagonal, then subtract the other diagonal.¦Bạn nhân theo đường chéo chính rồi trừ tích của đường chéo kia.', 0, '5'],
      ['2 × 6 and 4 × 3 are equal.¦2 × 6 và 4 × 3 bằng nhau.', 1, 'False'],
      ['The first column [3, 0] becomes the first row.¦Cột thứ nhất [3, 0] trở thành hàng thứ nhất.', 2, '[[3, 1], [0, 2]]']],
    goiY: 'For squash, compare its two columns. Is one a multiple of the other?¦Với squash, bạn so hai cột của nó. Cột này có phải là bội của cột kia không?',
    gt: 'stretch makes every area 6 times larger and can be undone. In squash the second column is twice the first, so both steps land on the same line: det is 0. The transpose of stretch swaps its rows and columns.¦stretch làm mọi diện tích to gấp 6 và gỡ lại được. Trong squash, cột thứ hai gấp đôi cột thứ nhất nên hai bước rơi vào cùng một đường thẳng: det bằng 0. Chuyển vị của stretch đổi hàng thành cột.',
    mau: 'two columns that repeat each other make a data matrix impossible to invert, and a regression solved by hand then fails. The check on det is the small version of that problem.¦hai cột lặp lại nhau khiến ma trận dữ liệu không nghịch đảo được, và bài hồi quy tự giải bằng tay sẽ hỏng. Phép kiểm det là bản thu nhỏ của chuyện đó.',
  }),
  viet({
    ten: 'The secret notes of two cousins¦Mật thư của hai anh em họ',
    mo: `Two cousins hide numbers with a 2×2 matrix \`K\`: they multiply each pair of numbers by K before sending it. To read a note you need the matrix that undoes K, the inverse, written \`K⁻¹\`. For a 2×2 matrix the recipe is short: swap a and d, change the signs of b and c, divide everything by \`det = a·d - b·c\`.
Some keys are bad keys: when det is 0, two different notes look the same after coding.¦Hai anh em họ giấu con số bằng một ma trận 2×2 \`K\`: trước khi gửi, họ nhân từng cặp số với K. Muốn đọc thư bạn cần ma trận gỡ được K, gọi là nghịch đảo, viết là \`K⁻¹\`. Với ma trận 2×2 \`[[a, b], [c, d]]\` thì công thức rất ngắn: đổi chỗ a và d, đổi dấu b và c, rồi chia hết cho \`det = a·d - b·c\`.
Có những chìa khoá hỏng: khi det bằng 0, hai lá thư khác nhau mã hoá xong lại trông như một.`,
    spec: ['`K` is `[[a, b], [c, d]]` with ints. `note` is a coded pair `[p, q]` of numbers.¦`K` là `[[a, b], [c, d]]` gồm các số nguyên. `note` là cặp số đã mã hoá `[p, q]`.',
      'If det is 0 return `None`.¦Nếu det bằng 0 thì trả `None`.',
      'Otherwise return `(inverse, message)`. `inverse` is K⁻¹ as a list of 2 rows of floats. `message` is K⁻¹ times the pair: [first row · note, second row · note], a list of 2 floats.¦Nếu det khác 0, bạn trả `(inverse, message)`. `inverse` là K⁻¹, danh sách 2 hàng số thực. `message` là K⁻¹ nhân với cặp số: [hàng thứ nhất · note, hàng thứ hai · note], danh sách 2 số thực. Dấu chấm giữa hàng và note là "nhân các số cùng vị trí rồi cộng".',
      'By hand: `[[2, 0], [0, 4]]` has det 8 and the inverse `[[0.5, 0], [0, 0.25]]`.¦Tính tay: `[[2, 0], [0, 4]]` có det bằng 8 và nghịch đảo là `[[0.5, 0], [0, 0.25]]`.'],
    ham: 'read_note(K, note)',
    giai: `
(a, b), (c, d) = K
det = a * d - b * c
if det == 0:
    return None
inverse = [[d / det, -b / det], [-c / det, a / det]]
message = [row[0] * note[0] + row[1] * note[1] for row in inverse]
return inverse, message`,
    ca: [['[[2, 1], [1, 1]], [7, 4]', '([[1.0, -1.0], [-1.0, 2.0]], [3.0, 1.0])', 'Check: K times [3, 1] gives [7, 4] back.¦Thử lại: K nhân [3, 1] ra đúng [7, 4].'], ['[[4, 2], [2, 2]], [10, 6]', '([[0.5, -0.5], [-0.5, 1.0]], [2.0, 1.0])'], ['[[2, 4], [1, 2]], [6, 3]', 'None', 'The rows repeat each other, so det is 0.¦Hai hàng lặp lại nhau nên det bằng 0.'], ['[[1, 3], [2, 2]], [5, 6]', '([[-0.5, 0.75], [0.5, -0.25]], [2.0, 1.0])', 'A negative det is fine.¦det âm vẫn dùng bình thường.']],
    sai: [['a and d change places.¦a và d phải đổi chỗ cho nhau.', '[[d / det, -b / det], [-c / det, a / det]]', '[[a / det, -b / det], [-c / det, d / det]]'],
      ['Divide every cell by det.¦Ô nào cũng phải chia cho det.', '[[d / det, -b / det], [-c / det, a / det]]', '[[float(d), float(-b)], [float(-c), float(a)]]'],
      ['b and c stay in place and change sign.¦b và c ở nguyên chỗ, chỉ đổi dấu.', '[[d / det, -b / det], [-c / det, a / det]]', '[[d / det, -c / det], [-b / det, a / det]]'],
      ['The inverse is not one divided by each cell.¦Nghịch đảo không phải là lấy 1 chia cho từng ô.', '[[d / det, -b / det], [-c / det, a / det]]', '[[1 / (x or 1) for x in row] for row in K]']],
    khac: `
from fractions import Fraction
(a, b), (c, d) = K
det = Fraction(a * d - b * c)
if not det:
    return None
rows = [(d, -b), (-c, a)]
p, q = note
return [[float(x / det) for x in r] for r in rows], [float((r[0] * p + r[1] * q) / det) for r in rows]`,
    goiY: 'Multiply your inverse by K on paper. You should get [[1, 0], [0, 1]].¦Bạn nhân nghịch đảo với K trên giấy. Kết quả phải là [[1, 0], [0, 1]].',
    gt: 'Coding turned [3, 1] into [7, 4], the inverse turns it back. The test "inverse times K gives the identity matrix" works for every size and needs no formula. A key with det 0 loses information, so there is nothing to undo.¦Mã hoá đã biến [3, 1] thành [7, 4], nghịch đảo đưa nó trở lại. Phép thử "nghịch đảo nhân K ra ma trận đơn vị" dùng được cho mọi kích thước mà không cần công thức nào. Chìa có det bằng 0 đã làm mất thông tin nên không còn gì để gỡ.',
    mau: 'the closed formula of linear regression contains an inverse. In practice the library solves the equations without forming it, as you will see in the next exercise.¦công thức kín của hồi quy tuyến tính có một nghịch đảo bên trong. Thực tế thư viện giải thẳng hệ phương trình chứ không dựng nghịch đảo ra, bạn sẽ thấy ở đề kế tiếp.',
  }),
  viet({
    ten: 'The telescope that was turned¦Chiếc kính thiên văn bị xoay', goi: np,
    mo: `A telescope records star positions in its own turned axes. The rotation \`R\` is known: \`seen = R @ real\`. To get the real positions back you could compute the inverse of R. For a pure rotation there is a gift: flipping the matrix is enough, because \`R.T @ R\` is the identity matrix, 1 on the diagonal and 0 elsewhere. Such a matrix is called orthogonal.
If R also stretches, the gift is gone and you solve the equations with \`np.linalg.solve(R, seen)\`.¦Kính thiên văn ghi vị trí ngôi sao theo trục đã bị xoay của nó. Phép xoay \`R\` thì đã biết: \`seen = R @ real\`. Muốn lấy lại vị trí thật, bạn có thể tính nghịch đảo của R. Riêng phép xoay thuần thì có món quà: chỉ cần lật ma trận, vì \`R.T @ R\` là ma trận đơn vị, đường chéo toàn 1, chỗ khác toàn 0. Ma trận như vậy gọi là trực giao.
Nếu R còn kéo giãn thì món quà mất, và bạn giải hệ phương trình bằng \`np.linalg.solve(R, seen)\`.`,
    spec: ['`R` is a square matrix that can be undone, as a list of rows. `seen` is a list of numbers, one per row of R.¦`R` là ma trận vuông gỡ lại được, viết dạng danh sách các hàng. `seen` là danh sách số, dài bằng số hàng của R.',
      "`way` is `'flip'` when every cell of R.T @ R differs from the identity matrix by at most 0.000001, otherwise `'solve'`.¦`way` là `'flip'` khi mọi ô của R.T @ R lệch với ma trận đơn vị không quá 0,000001, còn lại là `'solve'`.",
      'Return `(way, real)`. `real` is the vector with R @ real = seen, as a list of floats.¦Bạn trả `(way, real)`. `real` là vector thoả R @ real = seen, dưới dạng danh sách số thực.'],
    ham: 'turn_back(R, seen)',
    giai: `
import numpy as np
R = np.array(R, dtype=float)
seen = np.array(seen, dtype=float)
flat = np.abs(R.T @ R - np.eye(len(R))).max()
if flat <= 1e-6:
    return 'flip', (R.T @ seen).tolist()
return 'solve', np.linalg.solve(R, seen).tolist()`,
    ca: [['[[0, -1], [1, 0]], [-2, 5]', "('flip', [5.0, 2.0])", 'Check: R times [5, 2] gives [-2, 5].¦Thử lại: R nhân [5, 2] ra [-2, 5].'], ['[[0.6, -0.8], [0.8, 0.6]], [1, 7]', "~('flip', [6.2, 3.4])"], ['[[2, 0], [0, 4]], [6, 8]', "('solve', [3.0, 2.0])", 'This one stretches, so flipping is not enough.¦Ma trận này còn kéo giãn nên lật thôi chưa đủ.'], ['[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [7, 8, 9]', "('flip', [8.0, 9.0, 7.0])"], ['[[2, 1], [1, 1]], [5, 3]', "~('solve', [2.0, 1.0])", 'R equals its own flip here, yet the flip does not undo it.¦Ở đây lật R lại vẫn ra R, vậy mà lật không gỡ được nó.']],
    sai: [['The real position is R.T @ seen, not R @ seen.¦Vị trí thật là R.T @ seen, đừng nhân thêm một lần R.', '(R.T @ seen)', '(R @ seen)'],
      ['Flipping undoes a pure rotation only.¦Lật ma trận chỉ gỡ được phép xoay thuần.', 'if flat <= 1e-6:', 'if True:'],
      ['A symmetric matrix is not the same as an orthogonal one.¦Ma trận đối xứng khác với ma trận trực giao.', 'flat = np.abs(R.T @ R - np.eye(len(R))).max()', 'flat = np.abs(R.T - R).max()']],
    khac: `
import numpy as np
M = np.asarray(R, float)
n = M.shape[0]
is_rotation = all(abs(M[:, i] @ M[:, j] - (i == j)) <= 1e-6 for i in range(n) for j in range(n))
real, *_ = np.linalg.lstsq(M, np.asarray(seen, float), rcond=None)
return ('flip' if is_rotation else 'solve'), [float(v) for v in real]`,
    goiY: 'Print R.T @ R first. What do you see for a quarter turn, and what for a stretch?¦Bạn in R.T @ R ra trước. Xoay một phần tư vòng thì thấy gì, kéo giãn thì thấy gì?',
    gt: 'The columns of a rotation have length 1 and stand at right angles, so R.T @ R is the identity. Undoing it costs one flip and adds almost no rounding error. For other matrices, solving the equations is faster and more exact than computing the inverse and multiplying.¦Các cột của phép xoay dài đúng 1 và vuông góc với nhau nên R.T @ R là ma trận đơn vị. Gỡ nó chỉ tốn một lần lật và gần như không thêm sai số. Với ma trận khác, giải thẳng hệ phương trình vừa nhanh vừa chính xác hơn tính nghịch đảo rồi nhân.',
    mau: 'the direction matrices of PCA and SVD are orthogonal, so libraries undo them with a transpose. In code reviews, an explicit inverse is often a sign that solve was meant.¦ma trận hướng của PCA và SVD đều trực giao nên thư viện gỡ chúng bằng phép chuyển vị. Lúc đọc mã, gặp một lệnh nghịch đảo viết rõ ra thì thường người viết đáng lẽ nên dùng solve.',
  }));
