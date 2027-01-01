import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-3-1-ma-tran-la-gi',
  doc({
    ten: 'The orchid table loses a dimension¦Bảng hoa lan rơi mất một chiều', goi: np,
    mo: `An orchid house keeps a matrix \`X\`: one row per plant, one column per measurement (leaves, buds, height). With 4 plants and 3 measurements its shape is \`(4, 3)\`, always rows first.
You can take one column in two ways. \`X[:, 0]\` gives a bare list of numbers with shape \`(4,)\`. \`X[:, [0]]\`, with an extra pair of brackets, keeps a table that has one column. The numbers are the same, the shapes are not.¦Nhà trồng lan giữ một ma trận \`X\`: mỗi cây một hàng, mỗi số đo một cột (số lá, số nụ, chiều cao). Có 4 cây và 3 số đo thì shape là \`(4, 3)\`, lúc nào cũng ghi số hàng trước.
Có hai cách lấy một cột. \`X[:, 0]\` cho ra một dãy số trần với shape \`(4,)\`. \`X[:, [0]]\`, có thêm một cặp ngoặc vuông, thì vẫn giữ là một bảng có một cột. Con số y như nhau, còn shape thì khác.`,
    setup: `
import numpy as np

X = np.array([
    [5, 2, 31],
    [7, 0, 28],
    [4, 6, 40],
    [6, 1, 35],
])`,
    hoi: ['X[2].tolist()', 'X[:, 1].tolist()', '(X[:, 0].shape, X[:, [0]].shape)'],
    dap: ['[4, 6, 40]', '[2, 0, 6, 1]', '((4,), (4, 1))'],
    sai: [['X[2] is the third row, counting starts at 0.¦X[2] là hàng thứ ba, vì đếm từ 0.', 0, '[7, 0, 28]'],
      ['The colon means "every row", so X[:, 1] is a column.¦Dấu hai chấm nghĩa là "mọi hàng", nên X[:, 1] là một cột.', 1, '[7, 0, 28]'],
      ['One extra pair of brackets keeps the second dimension.¦Thêm một cặp ngoặc vuông thì chiều thứ hai được giữ lại.', 2, '((4,), (4,))']],
    goiY: 'Read the brackets as [which rows, which columns].¦Bạn đọc cặp ngoặc là [hàng nào, cột nào].',
    gt: 'X[2] is plant number 3. X[:, 1] is the number of buds of every plant. A shape (4,) has one direction only, (4, 1) has two, and libraries treat them differently.¦X[2] là cây thứ ba. X[:, 1] là số nụ của mọi cây. Shape (4,) chỉ có một chiều, (4, 1) có hai chiều, và các thư viện xử lý chúng khác nhau.',
    mau: 'the data table given to a model is always (samples, features). A one-feature model often fails on the first try because it received (n,) instead of (n, 1).¦bảng dữ liệu đưa vào mô hình luôn là (số mẫu, số đặc trưng). Mô hình một đặc trưng hay hỏng ngay lần chạy đầu vì nhận (n,) thay vì (n, 1).',
  }),
  viet({
    ten: 'Opening a mystery stamp machine¦Mở cái máy đóng dấu bí ẩn',
    mo: `An old stamp machine bends every drawing: you give it a point, it returns another point. The manual is lost. You suspect that a matrix hides inside.
Here is the trick that finds it. Send in the step \`[1, 0]\`, and what comes out is the first column. Send in \`[0, 1]\`, and you get the second column. This works only if the machine is linear, and a linear machine never moves the point 0.¦Có cái máy đóng dấu cũ làm méo mọi bản vẽ: bạn đưa vào một điểm, nó trả ra điểm khác. Sách hướng dẫn thì mất rồi. Bạn ngờ rằng bên trong có một ma trận.
Có một mẹo để tìm ra nó. Đưa vào bước \`[1, 0]\` thì thứ đi ra là cột thứ nhất. Đưa vào \`[0, 1]\` thì được cột thứ hai. Mẹo này chỉ đúng khi máy là tuyến tính, mà máy tuyến tính thì không bao giờ xê dịch điểm gốc toàn số 0.`,
    spec: ['`machine` is a function that takes a list of `n` numbers and returns a list of numbers. `n` is an int, at least 1.¦`machine` là một hàm nhận danh sách `n` con số rồi trả về một danh sách số. `n` là số nguyên, ít nhất bằng 1.',
      'First send in n zeros. If the output is not all zeros, no matrix can do the job: return `None`.¦Trước hết bạn đưa vào n số 0. Nếu đầu ra không phải toàn số 0 thì không ma trận nào làm được việc này: trả `None`.',
      'Otherwise return the matrix as a list of rows. Column j is the output for the vector with 1 at position j and 0 elsewhere.¦Nếu qua được bước đó, bạn trả về ma trận dưới dạng danh sách các hàng. Cột j là đầu ra của vector có số 1 ở vị trí j, các vị trí khác là 0.',
      'By hand: [1, 0] gives [2, 3] and [0, 1] gives [0, 4], so the rows are [2, 0] and [3, 4].¦Tính tay: [1, 0] cho ra [2, 3], [0, 1] cho ra [0, 4], vậy các hàng là [2, 0] và [3, 4].'],
    ham: 'find_matrix(machine, n)',
    giai: `
if any(machine([0] * n)):
    return None
columns = []
for j in range(n):
    step = [0] * n
    step[j] = 1
    columns.append(machine(step))
return [[column[i] for column in columns] for i in range(len(columns[0]))]`,
    ca: [['lambda v: [2*v[0], 3*v[0] + 4*v[1]], 2', '[[2, 0], [3, 4]]', 'Each output is a column, but the answer is a list of rows.¦Mỗi đầu ra là một cột, còn kết quả phải là danh sách các hàng.'], ['lambda v: [v[0] + 5, v[1]], 2', 'None', 'This machine slides everything by 5, so even 0 moves.¦Máy này đẩy mọi thứ đi 5 đơn vị nên cả điểm 0 cũng xê dịch.'],
      ['lambda v: [v[0] + v[1] + v[2], v[2] - v[0]], 3', '[[1, 1, 1], [-1, 0, 1]]', 'Three numbers in, two numbers out: 2 rows and 3 columns.¦Vào ba con số, ra hai con số: 2 hàng và 3 cột.'], ['lambda v: [-v[1], v[0]], 2', '[[0, -1], [1, 0]]'], ['lambda v: [7*v[0]], 1', '[[7]]']],
    sai: [['What comes out is a column. Listing the outputs as rows gives the transposed matrix.¦Thứ đi ra là một cột. Xếp chúng thành hàng thì được ma trận đã lật.', '[[column[i] for column in columns] for i in range(len(columns[0]))]', 'columns'],
      ['A machine that slides the picture is not linear.¦Máy đẩy bức vẽ sang chỗ khác thì không tuyến tính.', 'if any(machine([0] * n)):', 'if False:'],
      ['Send in exactly one 1 each time.¦Mỗi lần bạn chỉ đưa vào đúng một số 1.', 'step[j] = 1', 'step[: j + 1] = [1] * (j + 1)']],
    khac: `
zero = machine([0 for _ in range(n)])
if [z for z in zero if z != 0]:
    return None
rows = [[] for _ in zero]
for j in range(n):
    out = machine([1 if k == j else 0 for k in range(n)])
    for i, value in enumerate(out):
        rows[i].append(value)
return rows`,
    goiY: 'Collect the outputs for [1, 0, …], [0, 1, …] and so on. Are they rows or columns?¦Bạn gom đầu ra của [1, 0, …], [0, 1, …] và cứ thế. Chúng là hàng hay cột?',
    gt: 'A matrix is a table of answers: column j says where step j lands. Everything else follows by mixing the columns. Sliding is not in the club, because it moves the origin; that is what the separate + b is for.¦Ma trận là bảng ghi sẵn câu trả lời: cột j cho biết bước thứ j rơi vào đâu. Mọi điểm khác chỉ là pha trộn các cột. Phép đẩy ngang không thuộc nhóm này vì nó xê dịch gốc, vì vậy mới cần phần + b đi riêng.',
    mau: 'each column of a weight matrix shows what one input feature adds to every neuron of the next layer. Reading a column is a real way to inspect a model.¦mỗi cột của ma trận trọng số cho biết một đặc trưng đầu vào góp gì cho từng nơ-ron ở tầng sau. Đọc một cột là cách thật để soi mô hình.',
  }),
  viet({
    ten: 'Turning the mosaic floor¦Xoay sàn gạch khảm',
    mo: `An artist prepares a mosaic on the ground and has to fit it into a room: stretch it, turn it, then slide it to the right place. Stretching and turning fit in one 2×2 matrix \`M\`. Sliding does not, it is a separate vector \`s\` added at the end: \`new = M·p + s\`.
\`M·p\` means: each row of M is multiplied number by number with p and added up.¦Một nghệ nhân ghép sẵn bức tranh gạch dưới đất rồi phải đưa nó vào phòng: kéo giãn, xoay, sau đó đẩy tới đúng chỗ. Kéo và xoay gói được trong một ma trận 2×2 \`M\`. Đẩy thì không, nó là một vector \`s\` cộng riêng ở cuối: \`new = M·p + s\`.
\`M·p\` nghĩa là: lấy từng hàng của M nhân từng số với p rồi cộng lại.`,
    spec: ['`tiles` is a list of points `[x, y]`. `M` is a list of 2 rows with 2 numbers each. `s` is `[sx, sy]`. All numbers are ints.¦`tiles` là danh sách các điểm `[x, y]`. `M` là danh sách 2 hàng, mỗi hàng 2 con số. `s` là `[sx, sy]`. Mọi con số đều là số nguyên.',
      'For each point p return M·p + s: the first number is M[0][0]·x + M[0][1]·y + sx, the second one uses the second row and sy.¦Với mỗi điểm p, bạn trả M·p + s: số thứ nhất là M[0][0]·x + M[0][1]·y + sx, số thứ hai dùng hàng thứ hai và sy.',
      'Return the new points in the same order, as lists of ints. Leave `tiles` unchanged. No tiles gives `[]`.¦Bạn trả các điểm mới theo đúng thứ tự, mỗi điểm là một danh sách số nguyên. Đừng sửa `tiles`. Không có viên gạch nào thì trả `[]`.',
      'By hand: M = [[0, -1], [1, 0]] turns [1, 0] into [0, 1], a quarter turn to the left.¦Tính tay: M = [[0, -1], [1, 0]] biến [1, 0] thành [0, 1], tức xoay trái một phần tư vòng.'],
    ham: 'place_tiles(tiles, M, s)', de: true,
    giai: `
placed = []
for x, y in tiles:
    new_x = M[0][0] * x + M[0][1] * y + s[0]
    new_y = M[1][0] * x + M[1][1] * y + s[1]
    placed.append([new_x, new_y])
return placed`,
    ca: [['[[1, 0], [0, 2]], [[0, -1], [1, 0]], [0, 0]', '[[0, 1], [-2, 0]]'], ['[[1, 1], [0, 0]], [[2, 0], [0, 3]], [10, -1]', '[[12, 2], [10, -1]]', 'The corner at 0 only slides.¦Góc nằm ở gốc thì chỉ bị đẩy đi.'], ['[[1, 2]], [[1, 1], [0, 1]], [0, 0]', '[[3, 2]]', 'The first new number needs both old numbers.¦Con số mới thứ nhất cần cả hai con số cũ.'], ['[], [[1, 0], [0, 1]], [3, 3]', '[]'],
      ['=(lambda T: (place_tiles(T, [[0, 1], [1, 0]], [0, 0]), T))([[4, 9]])', '([[9, 4]], [[4, 9]])', 'The second part is your input after the call. It must stay the same.¦Phần thứ hai là dữ liệu của bạn sau lời gọi. Nó phải còn nguyên.']],
    sai: [['Use rows of M, not columns.¦Bạn dùng hàng của M, đừng dùng cột.', 'M[0][0] * x + M[0][1] * y', 'M[0][0] * x + M[1][0] * y'],
      ['The new y still needs the old x. Overwriting x too early breaks it.¦y mới vẫn cần x cũ. Ghi đè x quá sớm là hỏng.', 'new_y = M[1][0] * x', 'new_y = M[1][0] * new_x'],
      ['Slide after turning, not before.¦Bạn xoay xong rồi mới đẩy.', 'for x, y in tiles:', 'for x, y in [[a + s[0], b + s[1]] for a, b in tiles]:']],
    khac: `
def apply(p):
    return [sum(m * v for m, v in zip(row, p)) + shift for row, shift in zip(M, s)]
return [apply(p) for p in tiles]`,
    goiY: 'Compute both new numbers from the old x and y, then store them.¦Bạn tính cả hai số mới từ x và y cũ, xong mới cất.',
    gt: 'The rotation [[0, -1], [1, 0]] sends right to up and up to left. The shift comes last, so every tile slides by the same amount. Written with one matrix and one vector, the same code handles any stretch and any turn.¦Phép xoay [[0, -1], [1, 0]] đưa hướng phải thành hướng lên, hướng lên thành hướng trái. Phần đẩy đứng cuối nên viên nào cũng dời đi như nhau. Viết bằng một ma trận và một vector thì cùng đoạn mã này lo được mọi kiểu kéo và xoay.',
    mau: 'M·p + s is a layer of a network, usually written Wx + b. W stretches and turns the data, b slides it.¦M·p + s chính là một tầng của mạng, thường viết là Wx + b. W kéo giãn và xoay dữ liệu, còn b đẩy nó đi.',
  }));
