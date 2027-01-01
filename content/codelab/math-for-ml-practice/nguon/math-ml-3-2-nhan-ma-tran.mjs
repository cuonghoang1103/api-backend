import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-3-2-nhan-ma-tran',
  doc({
    ten: 'A star is not an at sign¦Dấu sao khác dấu a còng', goi: np,
    mo: `A drum school stores practice minutes in \`A\` and points per minute in \`B\`. Two operators look alike. \`A * B\` multiplies cell by cell. \`A @ B\` is matrix multiplication: the cell in row i, column j is the dot product of row i of A with column j of B, "multiply matching numbers and add".
Both run without an error when the tables are square, so the wrong one stays hidden.¦Lớp dạy trống ghi số phút tập trong \`A\` và điểm mỗi phút trong \`B\`. Có hai phép tính trông giống nhau. \`A * B\` nhân từng ô với ô cùng chỗ. \`A @ B\` là nhân ma trận: ô ở hàng i, cột j là tích vô hướng của hàng i trong A với cột j trong B, tức "nhân các số cùng vị trí rồi cộng".
Khi hai bảng đều vuông thì cả hai đều chạy êm, nên dùng nhầm mà không ai hay.`,
    setup: `
import numpy as np

A = np.array([[1, 2],
              [3, 0]])
B = np.array([[4, 1],
              [5, 2]])`,
    hoi: ['(A * B).tolist()', '(A @ B).tolist()', '(B @ A)[0, 0].item()'],
    dap: ['[[4, 2], [15, 0]]', '[[14, 5], [12, 3]]', '7'],
    sai: [['`*` works cell by cell.¦`*` nhân từng ô một.', 0, '[[14, 5], [12, 3]]'],
      ['Row of A with column of B, not row with row.¦Lấy hàng của A với cột của B, đừng lấy hàng với hàng.', 1, '[[6, 9], [12, 15]]'],
      ['Swapping the order changes the result.¦Đổi thứ tự là đổi kết quả.', 2, '14']],
    goiY: 'For the first cell of A @ B, put row [1, 2] on column [4, 5].¦Với ô đầu của A @ B, bạn đặt hàng [1, 2] lên cột [4, 5].',
    gt: 'The first cell of A @ B is 1 × 4 + 2 × 5 = 14. The first cell of B @ A uses row [4, 1] and column [1, 3]: 4 + 3 = 7. Same tables, other order, other answer.¦Ô đầu của A @ B là 1 × 4 + 2 × 5 = 14. Ô đầu của B @ A dùng hàng [4, 1] với cột [1, 3]: 4 + 3 = 7. Cùng hai bảng, đổi thứ tự thì ra kết quả khác.',
    mau: 'layers use @, masks and gates use *. A square weight matrix lets the wrong operator pass, so people test their code with tables that are not square.¦các tầng dùng @, còn mặt nạ và cổng thì dùng *. Ma trận trọng số vuông để lọt phép tính sai, nên người ta thử mã bằng những bảng không vuông.',
  }),
  viet({
    ten: 'Festival stalls and three suppliers¦Gian hàng hội chợ và ba nhà cung cấp',
    mo: `Every festival stall writes how much rice, sugar and oil it needs. Every supplier writes a price for each of them. The question "what would each stall pay each supplier?" is one matrix multiplication: stalls × goods times goods × suppliers gives stalls × suppliers. The middle size must match and then disappears.
Write it once with plain loops. After that the sign @ holds no more secrets.¦Mỗi gian hàng hội chợ ghi cần bao nhiêu gạo, đường, dầu. Mỗi nhà cung cấp ghi giá của từng thứ. Câu hỏi "gian nào mua của ai thì trả bao nhiêu?" là một phép nhân ma trận: gian × hàng nhân với hàng × nhà cung cấp thì ra gian × nhà cung cấp. Kích thước ở giữa phải khớp rồi biến mất.
Bạn viết nó một lần bằng vòng lặp thường. Sau đó dấu @ chẳng còn gì bí ẩn.`,
    spec: ['`A` and `B` are matrices written as non-empty lists of rows, and every row is a non-empty list of ints. Do not use numpy.¦`A` và `B` là hai ma trận viết dạng danh sách các hàng, không rỗng, mỗi hàng là danh sách số nguyên không rỗng. Bạn đừng dùng numpy.',
      'The cell in row i, column j of the result is Σ over k of A[i][k] · B[k][j]: walk along row i of A and down column j of B, multiply, add up.¦Ô ở hàng i, cột j của kết quả là Σ theo k của A[i][k] · B[k][j]: đi dọc hàng i của A và cột j của B, nhân từng cặp rồi cộng dồn.',
      'Return the result as a list of rows of ints. When the number of columns of A differs from the number of rows of B, return `None`.¦Bạn trả kết quả dưới dạng danh sách các hàng số nguyên. Khi số cột của A khác số hàng của B thì trả `None`.',
      'By hand: [[1, 2]] times [[3], [4]] is [[11]].¦Tính tay: [[1, 2]] nhân [[3], [4]] ra [[11]].'],
    ham: 'matmul(A, B)',
    giai: `
if len(A[0]) != len(B):
    return None
result = []
for i in range(len(A)):
    row = []
    for j in range(len(B[0])):
        total = 0
        for k in range(len(B)):
            total += A[i][k] * B[k][j]
        row.append(total)
    result.append(row)
return result`,
    ca: [['[[1, 2]], [[3], [4]]', '[[11]]'], ['[[1, 0, 2], [0, 3, 1]], [[5, 1], [2, 2], [4, 0]]', '[[13, 1], [10, 6]]', '2×3 times 3×2 gives 2×2.¦2×3 nhân 3×2 ra 2×2.'], ['[[3], [4]], [[1, 2]]', '[[3, 6], [4, 8]]', '2×1 times 1×2 gives a whole 2×2 table.¦2×1 nhân 1×2 ra cả một bảng 2×2.'], ['[[1, 2], [3, 4]], [[1, 2, 3]]', 'None', 'A has 2 columns and B has 1 row.¦A có 2 cột còn B chỉ có 1 hàng.'], ['[[1, 2], [3, 4]], [[0, 1], [1, 0]]', '[[2, 1], [4, 3]]'], ['[[1, 2]], [[3, 0, 1], [4, 1, 0]]', '[[11, 2, 1]]', '1×2 times 2×3 gives 1×3.¦1×2 nhân 2×3 ra 1×3.']],
    sai: [['Go down a column of B, not along a row.¦Trong B bạn đi dọc cột, đừng đi ngang hàng.', 'A[i][k] * B[k][j]', 'A[i][k] * B[j % len(B)][k % len(B[0])]'],
      ['The columns of A must match the rows of B.¦Số cột của A phải khớp số hàng của B.', 'if len(A[0]) != len(B):', 'if len(A) != len(B[0]):'],
      ['Add up the products along the row.¦Bạn cộng dồn các tích dọc theo hàng.', 'total += A[i][k]', 'total = A[i][k]']],
    khac: `
if any(len(row) != len(B) for row in A):
    return None
columns = list(zip(*B))
return [[sum(a * b for a, b in zip(row, column)) for column in columns] for row in A]`,
    goiY: 'Write the code for one cell first, then put two loops around it.¦Bạn viết mã cho một ô trước rồi bọc thêm hai vòng lặp.',
    gt: 'Three loops: which row, which column, and the running total. The inner size is used up by the total, so it is missing from the result. The third call is a surprise for many people: a column times a row grows into a full table.¦Ba vòng lặp: hàng nào, cột nào, và biến cộng dồn. Kích thước ở giữa bị phép cộng dồn dùng hết nên không còn trong kết quả. Lời gọi thứ ba hay làm người ta ngạc nhiên: một cột nhân một hàng lại nở ra cả một bảng.',
    mau: 'graphics cards exist to run these three loops very fast. Almost all the time spent on training goes into this one operation.¦card đồ hoạ được dùng để chạy ba vòng lặp này thật nhanh. Gần như toàn bộ thời gian huấn luyện nằm trong đúng phép tính đó.',
  }),
  viet({
    ten: 'Two warehouses, tables that do not fit¦Hai kho hàng, hai bảng ghép không khớp',
    mo: `Two warehouses send their tables and the join fails with "shapes not aligned". A colleague adds \`.T\` here and there until the error goes away. \`.T\` flips a table: rows become columns. The error may vanish while the answer means something else.
Better to list, calmly, which arrangements are possible at all, and what shape each one gives.¦Hai kho gửi bảng của mình tới và phép ghép báo lỗi "shapes not aligned". Bạn đồng nghiệp thêm \`.T\` chỗ này chỗ kia cho tới khi hết lỗi. \`.T\` lật bảng: hàng thành cột. Lỗi thì biến mất thật, còn kết quả có khi đã mang nghĩa khác.
Tốt hơn là bình tĩnh liệt kê xem ghép được theo những kiểu nào, và mỗi kiểu ra shape gì.`,
    spec: ['`a` and `b` are the shapes of A and B, tuples `(rows, columns)`.¦`a` và `b` là shape của A và B, mỗi cái là tuple `(số hàng, số cột)`.',
      'A product of shapes (m, k) and (k, n) is allowed when the middle numbers are equal, and it has shape (m, n). `.T` swaps the two numbers of a shape.¦Nhân shape (m, k) với (k, n) thì được khi hai số ở giữa bằng nhau, và kết quả có shape (m, n). `.T` đổi chỗ hai con số của shape.',
      "Check `'A @ B'`, `'A @ B.T'`, `'A.T @ B'`, `'A.T @ B.T'` in this order. Return a list of `(text, shape)` for the allowed ones, where `shape` is the shape of the result.¦Bạn xét `'A @ B'`, `'A @ B.T'`, `'A.T @ B'`, `'A.T @ B.T'` theo đúng thứ tự này. Trả về danh sách `(text, shape)` của những kiểu được phép, `shape` là shape của kết quả.",
      'Nothing is allowed: return `[]`.¦Không kiểu nào được thì trả `[]`.'],
    ham: 'ways_to_multiply(a, b)', de: true,
    giai: `
found = []
for name_a, left in [('A', a), ('A.T', a[::-1])]:
    for name_b, right in [('B', b), ('B.T', b[::-1])]:
        if left[1] == right[0]:
            found.append((name_a + ' @ ' + name_b, (left[0], right[1])))
return found`,
    ca: [['(40, 3), (12, 3)', "[('A @ B.T', (40, 12))]", 'Only one arrangement joins 3 with 3.¦Chỉ có một kiểu nối được 3 với 3.'], ['(2, 5), (5, 4)', "[('A @ B', (2, 4))]"], ['(6, 3), (6, 3)', "[('A @ B.T', (6, 6)), ('A.T @ B', (3, 3))]", 'Two arrangements run, and they answer different questions.¦Có hai kiểu chạy được, và chúng trả lời hai câu hỏi khác nhau.'], ['(2, 3), (4, 5)', '[]'],
      ['(3, 3), (3, 3)', "[('A @ B', (3, 3)), ('A @ B.T', (3, 3)), ('A.T @ B', (3, 3)), ('A.T @ B.T', (3, 3))]", 'With square tables every arrangement runs, so no error will warn you.¦Bảng vuông thì kiểu nào cũng chạy nên không có lỗi nào nhắc bạn.']],
    sai: [['Compare the inner numbers: columns of the left with rows of the right.¦Bạn so hai số ở giữa: số cột bên trái với số hàng bên phải.', 'left[1] == right[0]', 'left[0] == right[1]'],
      ['The outer numbers remain.¦Hai số ở ngoài mới là phần còn lại.', '(left[0], right[1])', '(left[1], right[0])'],
      ['.T swaps rows and columns.¦.T đổi chỗ hàng và cột.', "('B.T', b[::-1])", "('B.T', b)"]],
    khac: `
(m, n), (p, q) = a, b
table = [('A @ B', n == p, (m, q)), ('A @ B.T', n == q, (m, p)),
         ('A.T @ B', m == p, (n, q)), ('A.T @ B.T', m == q, (n, p))]
return [(text, shape) for text, ok, shape in table if ok]`,
    goiY: 'Write the two shapes side by side, for example (40, 3)(3, 12), and look at the middle.¦Bạn viết hai shape cạnh nhau, ví dụ (40, 3)(3, 12), rồi nhìn vào chỗ giữa.',
    gt: 'For (6, 3) and (6, 3) two products run. A @ B.T compares 6 orders with 6 orders; A.T @ B compares 3 goods with 3 goods. Names for the axes, "orders × goods", tell you which one you want. The shape alone does not.¦Với (6, 3) và (6, 3) thì hai kiểu đều chạy. A @ B.T so 6 đơn hàng với 6 đơn hàng, A.T @ B so 3 mặt hàng với 3 mặt hàng. Đặt tên cho từng trục, "đơn × hàng", thì mới biết bạn cần kiểu nào. Chỉ nhìn shape thì chưa đủ.',
    mau: 'most first errors with layers are shape errors. Writing the shape of every array in a comment is what experienced people do, not only beginners.¦lỗi đầu tiên với các tầng mạng đa số là lỗi shape. Ghi shape của từng mảng vào chú thích là việc người làm lâu năm vẫn làm, chẳng riêng người mới.',
  }));
