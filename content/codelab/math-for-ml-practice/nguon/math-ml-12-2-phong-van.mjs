import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-12-2-phong-van',
  doc({
    ten: 'Question one: which one is more similar?¦Câu hỏi một: cái nào giống hơn?',
    mo: 'In an interview you are shown the taste list of a guest, [1, 1], and two dishes: A = [2, 2] and B = [9, 1]. The first number stands for sweet, the second for sour. "Which dish fits better?" A good answer begins with a question: how do we measure?\nThe dot product multiplies position by position and adds up, for example [1, 2] with [3, 4] gives 1 × 3 + 2 × 4 = 11. Dishes with large numbers have an advantage.\nThe cosine divides the dot product by the lengths of both lists. The length is the root of the sum of squares: [3, 4] has length √(9 + 16) = 5, and in Python `hypot(3, 4)` computes it. Now only the mixture counts, not the size. The cosine is at most 1, and 1 means exactly the same mixture.¦Trong buổi phỏng vấn, người ta cho bạn xem danh sách khẩu vị của một vị khách, [1, 1], và hai món: A = [2, 2] và B = [9, 1]. Số đầu là vị ngọt, số sau là vị chua. "Món nào hợp hơn?" Câu trả lời hay bắt đầu bằng một câu hỏi: đo bằng cách nào?\nTích vô hướng nhân từng vị trí rồi cộng lại, ví dụ [1, 2] với [3, 4] cho ra 1 × 3 + 2 × 4 = 11. Món nào số lớn thì có lợi thế.\nCosine chia tích vô hướng cho độ dài của cả hai danh sách. Độ dài là căn của tổng các bình phương: [3, 4] dài √(9 + 16) = 5, trong Python `hypot(3, 4)` tính giúp bạn. Khi đó chỉ còn tỷ lệ pha trộn được tính, to nhỏ không còn quan trọng. Cosine nhiều nhất là 1, và bằng 1 nghĩa là pha trộn y hệt.',
    setup: 'from math import hypot\n\nguest, A, B = [1, 1], [2, 2], [9, 1]\n\ndef dot(p, q):\n    return p[0] * q[0] + p[1] * q[1]\n\ndef cosine(p, q):\n    return dot(p, q) / (hypot(*p) * hypot(*q))',
    hoi: ['dot(guest, A)', 'dot(guest, B)', 'cosine(guest, A) > cosine(guest, B)'], dap: ['4', '10', 'True'],
    sai: [['1 × 2 + 1 × 2.¦1 × 2 + 1 × 2.', 0, '2'], ['1 × 9 + 1 × 1.¦1 × 9 + 1 × 1.', 1, '9'], ['A has the same half-and-half mixture as the guest, B leans to one side.¦A pha nửa nọ nửa kia đúng như vị khách, còn B nghiêng hẳn một bên.', 2, 'False']],
    goiY: 'Draw the three arrows on paper. Which two point the same way?¦Bạn vẽ ba mũi tên ra giấy. Hai mũi tên nào chỉ cùng hướng?',
    gt: 'Dot product says B, cosine says A, and both are right. A strong candidate names the difference: does size carry meaning here (how popular, how much), or only the mixture?¦Tích vô hướng nói B, cosine nói A, và cả hai đều đúng. Ứng viên giỏi nói ra khác biệt: ở đây độ lớn có ý nghĩa gì không (phổ biến cỡ nào, nhiều cỡ nào), hay chỉ có tỷ lệ pha trộn?',
    mau: 'search by meaning compares lists in this way. If all lists are first brought to length 1, dot product and cosine give the same ranking.¦tìm kiếm theo ý nghĩa so các danh sách theo cách này. Nếu đưa mọi danh sách về độ dài 1 trước thì tích vô hướng và cosine cho cùng thứ hạng.',
  }),
  viet({
    ten: 'Question two: no loops, please¦Câu hỏi hai: đừng dùng vòng lặp nhé', goi: np,
    mo: 'A classic at the whiteboard: "Given many points A and many points B, compute all squared distances without a Python loop." It sounds nasty, but one school formula solves it. For numbers you know (a - b)² = a² - 2ab + b². For lists it is the same:\n`distance² = |a|² - 2 × (a · b) + |b|²`\nHere |a|² is the sum of the squares of a, and a · b the dot product. For all pairs at once: a column of all |a|², minus 2 × A @ Bᵀ, plus a row of all |b|².¦Một câu kinh điển trước bảng trắng: "Cho nhiều điểm A và nhiều điểm B, hãy tính mọi khoảng cách bình phương mà không dùng vòng lặp Python." Nghe hiểm hóc, nhưng một hằng đẳng thức ở trường là đủ. Với số, bạn đã biết (a - b)² = a² - 2ab + b². Với danh sách cũng y như vậy:\n`khoảng cách² = |a|² - 2 × (a · b) + |b|²`\nTrong đó |a|² là tổng bình phương các số trong a, còn a · b là tích vô hướng. Tính mọi cặp một lượt: một cột gồm mọi |a|², trừ 2 × A @ Bᵀ, cộng một hàng gồm mọi |b|².',
    spec: ['`A` (m × d) and `B` (k × d) are nested lists with at least one row each.¦`A` (m × d) và `B` (k × d) là danh sách lồng nhau, mỗi cái có ít nhất một hàng.',
      '`table` is a nested list of floats with m rows and k columns: row i, column j holds the squared distance between A[i] and B[j]. Tiny negative numbers caused by rounding must become 0.¦`table` là danh sách lồng nhau gồm số thực, có m hàng và k cột: hàng i, cột j là khoảng cách bình phương giữa A[i] và B[j]. Số âm bé tí do làm tròn phải đổi thành 0.',
      '`nearest` lists for every A[i] the position of the nearest B (int). There are no ties.¦`nearest` ghi cho mỗi A[i] vị trí của điểm B gần nhất (số nguyên). Không có trường hợp bằng nhau.',
      'Return `(table, nearest)`. By hand: a = [3, 4], b = [1, 1]: |a|² = 25, a · b = 7, |b|² = 2, so 25 - 14 + 2 = 13. Check: (3 - 1)² + (4 - 1)² = 4 + 9 = 13.¦Bạn trả `(table, nearest)`. Tính tay: a = [3, 4], b = [1, 1]: |a|² = 25, a · b = 7, |b|² = 2, vậy 25 - 14 + 2 = 13. Kiểm lại: (3 - 1)² + (4 - 1)² = 4 + 9 = 13.'],
    ham: 'all_distances(A, B)',
    giai: `
import numpy as np
A, B = np.array(A, dtype=float), np.array(B, dtype=float)
a2 = (A ** 2).sum(axis=1)[:, None]
b2 = (B ** 2).sum(axis=1)[None, :]
table = np.maximum(a2 - 2 * (A @ B.T) + b2, 0)
return table.tolist(), table.argmin(axis=1).tolist()`,
    ca: [['[[0, 0], [3, 4]], [[3, 4], [0, 0], [1, 1]]', '([[25.0, 0.0, 2.0], [0.0, 25.0, 13.0]], [1, 0])'], ['[[-1, 2], [0.5, 0]], [[1, 1], [2, -3]]', '([[5.0, 34.0], [1.25, 11.25]], [0, 0])'], ['[[1, 2, 3]], [[1, 2, 3]]', '([[0.0]], [0])'], ['[[2]], [[5], [1], [9]]', '([[9.0, 1.0, 49.0]], [1])', 'One point against three gives one row with three columns.¦Một điểm so với ba điểm cho ra một hàng ba cột.'],
      ['=(lambda t: min(t[0][0]) >= 0 and max(t[0][0]) < 0.001)(all_distances([[0.1, 0.7, 1234.567]], [[0.1, 0.7, 1234.567]]))', 'True', 'A squared distance is never negative.¦Khoảng cách bình phương không bao giờ âm.']],
    sai: [['The middle term has the factor 2.¦Hạng tử ở giữa có hệ số 2.', '- 2 * (A @ B.T)', '- (A @ B.T)'],
      ['The rows belong to A, the columns to B.¦Hàng thuộc về A, cột thuộc về B.', 'table.tolist(), table.argmin(axis=1).tolist()', 'table.T.tolist(), table.argmin(axis=1).tolist()'],
      ['For every row, search among the columns.¦Với mỗi hàng, bạn tìm trong các cột.', 'argmin(axis=1)', 'argmin(axis=0)'],
      ['The square of a difference is not the difference of the squares.¦Bình phương của hiệu không phải là hiệu của các bình phương.', 'np.maximum(a2 - 2 * (A @ B.T) + b2, 0)', 'abs(a2 - b2)']],
    khac: `
import numpy as np
A, B = np.asarray(A, float), np.asarray(B, float)
gap = A[:, np.newaxis, :] - B[np.newaxis, :, :]
squared = np.einsum('ijk,ijk->ij', gap, gap)
return squared.tolist(), [int(np.argmin(row)) for row in squared]`,
    goiY: 'Check the shapes: (m, 1) - (m, k) + (1, k). Broadcasting fills the gaps.¦Bạn kiểm shape: (m, 1) - (m, k) + (1, k). Broadcasting sẽ tự lấp chỗ trống.',
    gt: 'In the interview, say the formula aloud, check one pair by hand, then name the weak point: for two nearly equal points two large numbers are subtracted, and rounding may even give a value below 0.¦Trong buổi phỏng vấn, bạn đọc to công thức, kiểm tay một cặp, rồi nêu luôn điểm yếu: với hai điểm gần trùng nhau, ta trừ hai số lớn cho nhau, và làm tròn có thể cho ra cả giá trị dưới 0.',
    mau: 'k-means and nearest-neighbour search do this for millions of pairs. The matrix product is the part that a graphics card does extremely fast.¦k-means và tìm láng giềng gần nhất làm việc này cho hàng triệu cặp. Phép nhân ma trận chính là phần mà card đồ hoạ làm cực nhanh.',
  }));
