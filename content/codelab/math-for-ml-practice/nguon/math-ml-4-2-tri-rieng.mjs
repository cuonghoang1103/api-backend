import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-4-2-tri-rieng',
  doc({
    ten: 'The arrow that keeps its direction¦Mũi tên không đổi hướng',
    mo: `A kaleidoscope moves every arrow with the matrix \`A\`. Most arrows turn. A few special ones only get longer or shorter: for them \`A·v = λ·v\`. Such an arrow v is an eigenvector, and the number λ ("lambda") says how many times longer it gets.
You can test this without any theory: multiply and look.¦Kính vạn hoa dời mọi mũi tên bằng ma trận \`A\`. Đa số mũi tên bị xoay đi. Vài mũi tên đặc biệt chỉ dài ra hoặc ngắn lại: với chúng thì \`A·v = λ·v\`. Mũi tên v như vậy là vector riêng, còn con số λ (đọc là "lam-đa") cho biết nó dài ra mấy lần.
Bạn thử được mà không cần lý thuyết nào: cứ nhân rồi nhìn.`,
    setup: `
A = [[2, 1],
     [1, 2]]

def move(v):
    return [A[0][0]*v[0] + A[0][1]*v[1], A[1][0]*v[0] + A[1][1]*v[1]]`,
    hoi: ['move([1, 1])', 'move([1, -1])', 'move([1, 0]) == [2, 0]'],
    dap: ['[3, 3]', '[1, -1]', 'False'],
    sai: [['[1, 1] becomes 3 times longer.¦[1, 1] dài ra gấp 3.', 0, '[2, 2]'],
      ['The second row is 1 × 1 + 2 × (-1).¦Hàng thứ hai là 1 × 1 + 2 × (-1).', 1, '[1, 3]'],
      ['[1, 0] goes to [2, 1], so it turns.¦[1, 0] đi tới [2, 1], tức là nó bị xoay.', 2, 'True']],
    goiY: 'Each new number is a row of A times the arrow.¦Mỗi con số mới là một hàng của A nhân với mũi tên.',
    gt: '[1, 1] is an eigenvector with λ = 3. [1, -1] is one with λ = 1: it does not change at all. [1, 0] becomes [2, 1], a new direction, so it is not an eigenvector.¦[1, 1] là vector riêng với λ = 3. [1, -1] là vector riêng với λ = 1: nó giữ nguyên hoàn toàn. [1, 0] thành [2, 1], một hướng mới, nên nó không phải vector riêng.',
    mau: 'apply the same matrix many times, as a recurrent network does, and λ decides the result. Above 1 the signal explodes, below 1 it fades away.¦nhân cùng một ma trận nhiều lần, như mạng hồi quy vẫn làm, thì λ quyết định kết quả. Lớn hơn 1 là tín hiệu bùng nổ, nhỏ hơn 1 là nó tắt dần.',
  }),
  viet({
    ten: 'How a drum skin stretches most¦Mặt trống giãn mạnh nhất theo hướng nào', goi: np,
    mo: `A drum maker measures how a stretched skin pulls in two or three directions and writes a symmetric matrix \`A\` (the same when flipped). She wants the direction with the strongest stretch and how strong it is: the eigenvector with the largest eigenvalue λ, where \`A·v = λ·v\`.
\`np.linalg.eigh(A)\` is made for symmetric matrices. It returns the eigenvalues in increasing order and the eigenvectors as columns.¦Người làm trống đo xem mặt da căng kéo theo hai hay ba hướng ra sao rồi ghi thành ma trận đối xứng \`A\` (lật lại vẫn y như cũ). Bà cần hướng giãn mạnh nhất và độ mạnh của nó: vector riêng ứng với trị riêng λ lớn nhất, với \`A·v = λ·v\`.
\`np.linalg.eigh(A)\` dành cho ma trận đối xứng. Nó trả các trị riêng theo thứ tự tăng dần, còn các vector riêng nằm ở các cột.`,
    spec: ['`A` is a symmetric matrix as a list of rows of numbers. The largest eigenvalue is clearly larger than the next one.¦`A` là ma trận đối xứng viết dạng danh sách các hàng số. Trị riêng lớn nhất lớn hơn hẳn trị riêng đứng sau.',
      'Return `(lam, v)`: the largest eigenvalue as a float and an eigenvector of length 1 as a list of floats.¦Bạn trả `(lam, v)`: trị riêng lớn nhất kiểu số thực và một vector riêng dài đúng 1, dạng danh sách số thực.',
      'Both v and -v are correct, so the grader never compares single numbers of v. It calls `check(A)`, which returns three numbers rounded to 6 decimals: λ, the largest difference between A·v and λ·v, and the length of v.¦v và -v đều đúng nên máy chấm không so từng số của v. Nó gọi `check(A)`, hàm này trả ba con số làm tròn 6 chữ số: λ, độ lệch lớn nhất giữa A·v và λ·v, và độ dài của v.'],
    ham: 'strongest_stretch(A)', may: ['round(strongest_stretch([[2, 1], [1, 2]])[0], 6)', '3.0'],
    truoc: `
def check(A):
    lam, v = strongest_stretch(A)
    Av = [sum(a * x for a, x in zip(row, v)) for row in A]
    gap = max(abs(p - lam * x) for p, x in zip(Av, v))
    return round(lam, 6), round(gap, 6), round(sum(x * x for x in v) ** 0.5, 6)
`,
    giai: `
import numpy as np
values, vectors = np.linalg.eigh(np.array(A, dtype=float))
return float(values[-1]), vectors[:, -1].tolist()`,
    ca: [['=check([[2, 1], [1, 2]])', '(3.0, 0.0, 1.0)', 'The second number is the gap between A·v and λ·v and must be 0.¦Số thứ hai là độ lệch giữa A·v và λ·v, nó phải bằng 0.'], ['=check([[5, 0], [0, -9]])', '(5.0, 0.0, 1.0)', 'Largest means largest, not farthest from 0.¦Lớn nhất là lớn nhất, đừng lấy số xa 0 nhất.'], ['=check([[2, 0, 0], [0, 3, 4], [0, 4, 9]])', '(11.0, 0.0, 1.0)'], ['=check([[1, 2], [2, -2]])', '(2.0, 0.0, 1.0)']],
    sai: [['The eigenvectors are the columns of the second result, not its rows.¦Vector riêng là các cột của kết quả thứ hai, đừng lấy hàng.', 'vectors[:, -1]', 'vectors[-1]'],
      ['eigh sorts in increasing order, so the largest one is last.¦eigh xếp tăng dần nên số lớn nhất nằm cuối.', 'float(values[-1]), vectors[:, -1]', 'float(values[0]), vectors[:, 0]'],
      ['Take the value and the vector from the same position.¦Bạn lấy trị riêng và vector riêng ở cùng một vị trí.', 'vectors[:, -1]', 'vectors[:, 0]']],
    khac: `
import numpy as np
M = np.array(A, float)
shift = np.abs(M).sum()
v = np.arange(1.0, len(M) + 1)
for _ in range(3000):
    v = M @ v + shift * v
    v /= np.linalg.norm(v)
return float(v @ M @ v), (-v).tolist()`,
    goiY: 'Print both results of eigh for [[2, 1], [1, 2]] and test A·v by hand for each column.¦Bạn in cả hai kết quả của eigh với [[2, 1], [1, 2]] rồi thử A·v bằng tay cho từng cột.',
    gt: 'For a square matrix, rows and columns have the same shape, so taking a row by mistake raises no error. Only the test A·v = λ·v shows it. Get used to testing the property instead of comparing with numbers from a book: the sign of v can differ and still be right.¦Ma trận vuông thì hàng và cột cùng shape nên lấy nhầm hàng cũng không có lỗi nào. Chỉ phép thử A·v = λ·v mới lộ ra. Bạn nên quen với việc thử tính chất thay vì so với con số trong sách: v có thể khác dấu mà vẫn đúng.',
    mau: 'PCA is this function applied to a covariance matrix: the strongest stretch is the direction in which the data varies most.¦PCA là chính hàm này đem dùng cho ma trận hiệp phương sai: hướng giãn mạnh nhất là hướng mà dữ liệu biến động nhiều nhất.',
  }),
  viet({
    ten: 'Which mountain hut gets crowded?¦Chòi nào trên núi sẽ đông?',
    mo: `Hikers wander between huts. From a hut they pick one of its outgoing trails, each with the same chance. Now and then they ignore the trails and jump to any hut. Repeat this many times and the crowd settles: some huts are always busy.
Take 100 % of the hikers as 1. In every round 85 % follow trails and 15 % are spread equally over all huts. A hut without outgoing trails would swallow people, so its hikers also spread equally over all huts.
You need only dividing and adding here, round after round. You can solve the whole exercise without knowing what an eigenvalue is. Why is it in this lesson? Once the crowd has settled, one more round changes nothing, and a list that a step leaves unchanged is an eigenvector with λ = 1. An early way of ranking web pages, PageRank, counted in the same manner, with pages as huts and links as trails.¦
Khách leo núi đi lang thang giữa các chòi. Từ một chòi, họ chọn một trong các lối mòn đi ra, lối nào cũng có cơ hội như nhau. Thỉnh thoảng họ mặc kệ lối mòn và nhảy tới một chòi bất kỳ. Lặp lại nhiều lần thì đám đông ổn định: có những chòi lúc nào cũng đông.
Coi toàn bộ khách là 1. Mỗi vòng, 85 % khách đi theo lối mòn, còn 15 % chia đều cho mọi chòi. Chòi không có lối ra sẽ nuốt mất khách, nên khách ở đó cũng được chia đều cho mọi chòi.
Ở đây bạn chỉ cần chia và cộng, hết vòng này tới vòng khác. Chưa biết trị riêng là gì vẫn làm được trọn đề. Vậy sao đề nằm ở bài này? Khi đám đông đã ổn định, thêm một vòng nữa cũng không đổi gì, và danh sách mà một bước đi để nguyên như thế chính là vector riêng với λ = 1. PageRank, một cách xếp hạng trang web thời đầu, cũng đếm y như vậy: trang web là chòi, đường dẫn là lối mòn.`,
    spec: ['`trails` is a non-empty list. trails[i] is the list of huts you can reach from hut i. Huts are numbered from 0, without repeats inside one list. `rounds` is an int, 0 or more. Do not use numpy.¦`trails` là danh sách không rỗng. trails[i] là danh sách các chòi đi tới được từ chòi i. Chòi đánh số từ 0, trong một danh sách không có số lặp. `rounds` là số nguyên từ 0 trở lên. Bạn đừng dùng numpy.',
      'Start with the share 1/n in each of the n huts.¦Bắt đầu, mỗi chòi trong n chòi giữ phần 1/n.',
      'In one round, from the old shares: hut i splits its share equally among trails[i]; with no trails it splits its share equally among all n huts. The new share of a hut is 0.15/n plus 0.85 times everything it received.¦Trong một vòng, tính từ các phần cũ: chòi i chia đều phần của nó cho trails[i]; nếu không có lối ra thì chia đều cho cả n chòi. Phần mới của một chòi là 0,15/n cộng với 0,85 lần tổng những gì nó nhận được.',
      'Return the list of shares after `rounds` rounds, as floats.¦Bạn trả danh sách các phần sau `rounds` vòng, kiểu số thực.'],
    ham: 'hut_shares(trails, rounds)', dai: true,
    giai: `
n = len(trails)
share = [1 / n] * n
for _ in range(rounds):
    received = [0.0] * n
    for i, targets in enumerate(trails):
        goal = targets if targets else range(n)
        for j in goal:
            received[j] += share[i] / len(goal)
    share = [0.15 / n + 0.85 * r for r in received]
return share`,
    ca: [['[[1], [0, 2], [0]], 0', '~[0.3333333333, 0.3333333333, 0.3333333333]', 'Before the first round everybody has the same share.¦Trước vòng đầu, chòi nào cũng giữ phần như nhau.'], ['[[1], [0]], 1', '[0.5, 0.5]'], ['[[1], [0, 2], [0]], 1', '~[0.475, 0.3333333333, 0.1916666667]', 'Hut 0 receives all of hut 2 and half of hut 1.¦Chòi 0 nhận cả phần của chòi 2 và một nửa phần của chòi 1.'], ['[[1], []], 1', '~[0.2875, 0.7125]', 'Hut 1 has no way out, so its share spreads over both huts.¦Chòi 1 không có lối ra nên phần của nó chia đều cho cả hai chòi.'], ['[[1], [0, 2], [0]], 60', '~[0.3973996608, 0.3877897117, 0.2148106275]']],
    sai: [['A hut splits its share among its trails.¦Một chòi phải chia phần của nó cho các lối ra.', 'share[i] / len(goal)', 'share[i]'],
      ['Hikers in a hut without trails must not vanish.¦Khách ở chòi không có lối ra không được biến mất.', 'targets if targets else range(n)', 'targets'],
      ['The 15 % is spread over n huts.¦Phần 15 % phải chia cho n chòi.', '0.15 / n', '0.15'],
      ['Use the old shares during the whole round.¦Trong cả vòng, bạn phải dùng các phần cũ.', 'received[j] += share[i] / len(goal)', 'received[j] += share[i] / len(goal)\n            share[j] = received[j]']],
    khac: `
n = len(trails)
def chance(i, j):
    if not trails[i]:
        return 1 / n
    return trails[i].count(j) / len(trails[i])
G = [[0.15 / n + 0.85 * chance(i, j) for i in range(n)] for j in range(n)]
v = [1 / n for _ in range(n)]
for _ in range(rounds):
    v = [sum(g * x for g, x in zip(row, v)) for row in G]
return v`,
    goiY: 'Do one round on paper for two huts and check that the shares still add up to 1.¦Bạn làm một vòng trên giấy với hai chòi và kiểm xem các phần còn cộng lại bằng 1 không.',
    tip: 'Fill a fresh list during the round and replace the old one at the end.¦Trong một vòng, bạn ghi vào danh sách mới rồi cuối vòng mới thay danh sách cũ.',
    gt: 'After 60 rounds the numbers stop moving: one more round gives the same vector, so A·v = 1·v. Nobody solved an equation. Repeating the step was enough, because every other direction shrinks.¦Sau 60 vòng các con số đứng yên: thêm một vòng nữa vẫn ra vector đó, tức A·v = 1·v. Không ai phải giải phương trình nào. Chỉ cần lặp, vì mọi hướng khác đều co dần lại.',
    mau: 'repeating "multiply and rescale" is called power iteration. It is used when a matrix is too large for a full decomposition, for example a graph with millions of pages.¦lặp lại "nhân rồi chỉnh thang" gọi là power iteration. Người ta dùng nó khi ma trận quá lớn để phân rã trọn vẹn, ví dụ đồ thị có hàng triệu trang.',
  }));
