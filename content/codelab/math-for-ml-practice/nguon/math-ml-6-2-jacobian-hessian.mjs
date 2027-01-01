import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-6-2-jacobian-hessian',
  doc({
    ten: 'Three dials move two needles¦Ba núm xoay điều khiển hai cây kim',
    mo: `A seismograph has three input dials and two output needles. Which dial moves which needle, and how strongly? Put the answers in a table: one row per output, one column per input. The cell in row i, column j says how fast output i changes when input j moves. This table is the Jacobian.
Here the needles are \`u = 2·a + b·c\` and \`v = b²\`.¦Máy ghi địa chấn có ba núm đầu vào và hai cây kim đầu ra. Núm nào làm kim nào chạy, và mạnh cỡ nào? Bạn xếp câu trả lời vào một bảng: mỗi đầu ra một hàng, mỗi đầu vào một cột. Ô ở hàng i, cột j cho biết đầu ra i đổi nhanh cỡ nào khi đầu vào j nhích. Bảng này là Jacobian.
Ở đây hai kim là \`u = 2·a + b·c\` và \`v = b²\`.`,
    setup: `
def jacobian(a, b, c):
    return [
        [2, c, b],        # how u reacts to a, b, c
        [0, 2 * b, 0],    # how v reacts to a, b, c
    ]

J = jacobian(1, 3, 5)`,
    hoi: ['(len(J), len(J[0]))', 'J[0][1]', 'J[1]'],
    dap: ['(2, 3)', '5', '[0, 6, 0]'],
    sai: [['Outputs are the rows, inputs the columns.¦Đầu ra là hàng, đầu vào là cột.', 0, '(3, 2)'],
      ['How u reacts to b: the factor beside b is c.¦u phản ứng với b ra sao: thừa số đứng cạnh b là c.', 1, '3'],
      ['v knows nothing about a and c.¦v chẳng liên quan gì tới a và c.', 2, '[2, 6, 0]']],
    goiY: 'a = 1, b = 3, c = 5. Fill in the table row by row.¦a = 1, b = 3, c = 5. Bạn điền bảng theo từng hàng.',
    gt: 'Two needles and three dials give a 2 × 3 table. Moving b a little changes u by about 5 times and v by about 6 times that amount. Zeros show which dials have no effect.¦Hai kim và ba núm cho bảng 2 × 3. Nhích b một chút thì u đổi khoảng 5 lần, v đổi khoảng 6 lần mức nhích đó. Các số 0 cho biết núm nào không có tác dụng.',
    mau: 'every layer of a network has a Jacobian between its inputs and its outputs. For a layer Wx + b this table is simply W.¦tầng nào của mạng cũng có một Jacobian giữa đầu vào và đầu ra. Với tầng Wx + b thì bảng đó chính là W.',
  }),
  viet({
    ten: 'The crane that places a mirror¦Cần cẩu đặt tấm gương',
    mo: `A small crane turns its two joints, and the hook moves in the room. The driver wants to know: if I turn joint 0 a little, where does the hook go? That is one column of the Jacobian: the change of all outputs when a single input moves. Measure it with the central difference and set the columns next to each other.
With the finished table J you can also predict any small move: change of the hook ≈ J times change of the joints.¦Một cần cẩu nhỏ xoay hai khớp, và cái móc di chuyển trong phòng. Người lái muốn biết: xoay khớp 0 một chút thì móc đi về đâu? Đó là một cột của Jacobian: thay đổi của mọi đầu ra khi chỉ một đầu vào nhích. Bạn đo bằng sai phân trung tâm rồi đặt các cột cạnh nhau.
Có bảng J rồi thì đoán được mọi cái nhích nhỏ: thay đổi của móc ≈ J nhân với thay đổi của các khớp.`,
    spec: ['`f` takes a list of n numbers and returns a list of m numbers. `x` is the current input, `move` a list of n small changes.¦`f` nhận một danh sách n con số và trả về danh sách m con số. `x` là đầu vào hiện tại, `move` là danh sách n thay đổi nhỏ.',
      'J has m rows and n columns. J[i][j] = (output i with x[j] + h minus output i with x[j] - h) / (2h), with h = 0.0001, rounded with `round(value, 4)`.¦J có m hàng và n cột. J[i][j] = (đầu ra i khi x[j] + h trừ đầu ra i khi x[j] - h) / (2h), với h = 0.0001, làm tròn bằng `round(value, 4)`.',
      '`guess` is J times move: guess[i] = Σ over j of J[i][j] · move[j], where Σ means add up. Use the rounded J.¦`guess` là J nhân move: guess[i] = Σ theo j của J[i][j] · move[j], trong đó Σ là cộng dồn. Bạn dùng J đã làm tròn.',
      'Return `(J, guess)`, J as a list of rows of floats, guess as a list of floats.¦Bạn trả `(J, guess)`, J là danh sách các hàng số thực, guess là danh sách số thực.'],
    ham: 'hook_moves(f, x, move)', dai: true,
    giai: `
h = 0.0001
columns = []
for j in range(len(x)):
    up, down = list(x), list(x)
    up[j] += h
    down[j] -= h
    columns.append([round((p - q) / (2 * h), 4) for p, q in zip(f(up), f(down))])
J = [list(row) for row in zip(*columns)]
guess = [float(sum(a * b for a, b in zip(row, move))) for row in J]
return J, guess`,
    ca: [['lambda v: [2*v[0] + v[1]*v[2], v[1]**2], [1.0, 3.0, 5.0], [0.5, 0, 0]', '([[2.0, 5.0, 3.0], [0.0, 6.0, 0.0]], [1.0, 0.0])', 'Two outputs and three inputs: 2 rows, 3 columns.¦Hai đầu ra, ba đầu vào: 2 hàng, 3 cột.'], ['lambda v: [v[0]*v[1], v[0] - v[1]], [2.0, 4.0], [0.25, 0.5]', '([[4.0, 2.0], [1.0, -1.0]], [2.0, -0.25])'], ['lambda v: [v[0]**2, 3*v[0], 7.0], [5.0], [0.5]', '([[10.0], [3.0], [0.0]], [5.0, 1.5, 0.0])', 'An output that never changes has a row of zeros.¦Đầu ra không bao giờ đổi thì có một hàng toàn số 0.']],
    sai: [['Each measurement is a column. Rows belong to the outputs.¦Mỗi lần đo là một cột. Hàng thì thuộc về đầu ra.', 'J = [list(row) for row in zip(*columns)]', 'J = columns'],
      ['Divide by 2h, the full distance.¦Bạn chia cho 2h, tức trọn quãng nhích.', '(2 * h)', 'h'],
      ['Use the row of J with the whole move.¦Bạn lấy từng hàng của J nhân với cả move.', 'for row in J]', 'for row in zip(*J)]']],
    khac: `
m, n = len(f(x)), len(x)
J = [[0.0] * n for _ in range(m)]
for i in range(m):
    for j in range(n):
        hi = f([v + 1e-4 * (k == j) for k, v in enumerate(x)])[i]
        lo = f([v - 1e-4 * (k == j) for k, v in enumerate(x)])[i]
        J[i][j] = round((hi - lo) / 2e-4, 4)
guess = [0.0] * m
for i in range(m):
    for j in range(n):
        guess[i] += J[i][j] * move[j]
return J, guess`,
    goiY: 'One nudge of one input gives you a full column. Collect the columns first.¦Nhích một đầu vào một lần là bạn có trọn một cột. Cứ gom các cột trước đã.',
    gt: 'The Jacobian is a matrix because, seen from close by, every smooth function looks linear. Its columns answer "where does a unit step of input j go", exactly like the matrix of the stamp machine in lesson 3.1.¦Jacobian là một ma trận vì nhìn thật gần thì hàm trơn nào cũng trông như tuyến tính. Các cột của nó trả lời "bước đơn vị của đầu vào j đi tới đâu", y như ma trận của máy đóng dấu ở bài 3.1.',
    mau: 'nobody stores the Jacobian of a large layer; it would not fit in memory. Libraries only multiply with it, which is the topic of the next exercise.¦không ai cất Jacobian của một tầng lớn; nó không vừa bộ nhớ. Thư viện chỉ nhân với nó, và đó là chuyện của bài kế tiếp.',
  }),
  viet({
    ten: 'Is this pass a valley or a saddle?¦Đèo này là thung lũng hay yên ngựa?',
    mo: `A hiker stands on a flat spot: the slope is 0 in every direction. Is it the bottom of a valley, a peak, or a mountain pass, down on one side and up on the other? The pass is called a saddle point.
With two inputs the bending is a small table, the Hessian \`[[p, q], [q, r]]\`: p bends along x, r along y, q mixes both. Two numbers decide. \`det = p·r - q²\`, and the sign of p.¦Một người đi bộ đứng ở chỗ phẳng: độ dốc bằng 0 theo mọi hướng. Đây là đáy thung lũng, là đỉnh núi, hay là đèo, một bên đi xuống một bên đi lên? Cái đèo đó gọi là điểm yên ngựa.
Có hai đầu vào thì độ cong là một bảng nhỏ, gọi là Hessian \`[[p, q], [q, r]]\`: p là độ cong theo x, r theo y, q là phần pha trộn cả hai. Hai con số quyết định tất cả: \`det = p·r - q²\`, và dấu của p.`,
    spec: ['`H` is `[[p, q], [q, r]]` with ints, measured at a point where both slopes are 0.¦`H` là `[[p, q], [q, r]]` gồm các số nguyên, đo tại một điểm mà cả hai độ dốc bằng 0.',
      "`kind`: `'saddle'` when det < 0; `'valley'` when det > 0 and p > 0; `'peak'` when det > 0 and p < 0; `'unsure'` when det = 0.¦`kind`: `'saddle'` khi det < 0; `'valley'` khi det > 0 và p > 0; `'peak'` khi det > 0 và p < 0; `'unsure'` khi det = 0.",
      '`bend` is the bending in the direction d = [dx, dy]: p·dx² + 2·q·dx·dy + r·dy², an int. It is positive when the ground curves upwards along d.¦`bend` là độ cong theo hướng d = [dx, dy]: p·dx² + 2·q·dx·dy + r·dy², số nguyên. Nó dương khi mặt đất cong lên dọc theo d.',
      'Return `(kind, bend)`.¦Bạn trả `(kind, bend)`.'],
    ham: 'read_ground(H, d)', de: true,
    giai: `
(p, q), (_, r) = H
det = p * r - q**2
if det < 0:
    kind = 'saddle'
elif det == 0:
    kind = 'unsure'
else:
    kind = 'valley' if p > 0 else 'peak'
dx, dy = d
return kind, p * dx**2 + 2 * q * dx * dy + r * dy**2`,
    ca: [['[[2, 0], [0, 6]], [1, 1]', "('valley', 8)"], ['[[2, 0], [0, -2]], [0, 1]', "('saddle', -2)", 'Up along x, down along y.¦Lên theo x, xuống theo y.'], ['[[1, 3], [3, 1]], [1, -1]', "('saddle', -4)", 'Both p and r are positive, yet the diagonal direction goes down.¦Cả p lẫn r đều dương, vậy mà đi theo đường chéo thì lại xuống.'], ['[[-3, 1], [1, -2]], [2, 0]', "('peak', -12)"], ['[[1, 2], [2, 4]], [2, -1]', "('unsure', 0)", 'Along this direction the ground does not bend at all.¦Dọc hướng này mặt đất không hề cong.']],
    sai: [['Positive p and r are not enough. The mixed part q can win.¦p và r dương là chưa đủ. Phần pha trộn q có thể lấn át.', "if det < 0:\n    kind = 'saddle'\nelif det == 0:", "if p * r < 0:\n    kind = 'saddle'\nelif det == 0:"],
      ['q appears twice in the table, so it counts twice.¦q xuất hiện hai lần trong bảng nên phải tính hai lần.', '2 * q * dx * dy', 'q * dx * dy'],
      ['With det = 0 the test cannot decide.¦det = 0 thì phép thử này không quyết được.', "elif det == 0:\n    kind = 'unsure'\n", '']],
    khac: `
p, q, r = H[0][0], H[0][1], H[1][1]
names = {True: 'valley', False: 'peak'}
det = p * r - q * q
kind = names[p > 0] if det > 0 else ('saddle' if det else 'unsure')
Hd = [p * d[0] + q * d[1], q * d[0] + r * d[1]]
return kind, Hd[0] * d[0] + Hd[1] * d[1]`,
    goiY: 'Compute det first, it already settles the saddle.¦Bạn tính det trước, riêng nó đã đủ để nhận ra yên ngựa.',
    gt: 'In the third call both axes curve upwards, but walking diagonally goes down. That is why single numbers on the diagonal are not enough and the whole table counts. det is the product of the two eigenvalues: a negative product means one up and one down.¦Ở lời gọi thứ ba, cả hai trục đều cong lên, nhưng đi chéo thì lại xuống. Vì vậy chỉ nhìn các số trên đường chéo là chưa đủ, phải xét cả bảng. det bằng tích hai trị riêng: tích âm nghĩa là một hướng lên, một hướng xuống.',
    mau: 'in networks with many weights, flat spots are mostly saddles, not bad valleys. The noise of small batches usually pushes the training off them.¦trong mạng có nhiều trọng số, chỗ phẳng đa phần là yên ngựa chứ không phải thung lũng xấu. Nhiễu của các lô nhỏ thường đủ đẩy quá trình huấn luyện ra khỏi đó.',
  }));
