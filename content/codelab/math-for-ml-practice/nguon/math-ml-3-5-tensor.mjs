import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-3-5-tensor',
  doc({
    ten: 'Same numbers, scrambled picture¦Vẫn các con số đó mà hình rối tung', goi: np,
    mo: `A bee camera stores a tiny picture as a table with 2 rows and 3 columns. Another program wants 3 rows and 2 columns. Two calls give that shape, and only one of them is right.
\`T\` (transpose) turns columns into rows: each number keeps its neighbours. \`reshape(3, 2)\` reads all numbers row by row and pours them into the new boxes. No error appears, but the picture is scrambled.¦Máy quay tổ ong lưu một bức hình bé xíu thành bảng 2 hàng 3 cột. Chương trình khác lại cần 3 hàng 2 cột. Có hai lệnh cho ra đúng shape đó, và chỉ một lệnh là đúng ý.
\`T\` (chuyển vị) đổi cột thành hàng: con số nào cũng vẫn giữ hàng xóm của mình. \`reshape(3, 2)\` thì đọc hết các số theo từng hàng rồi đổ vào những ô mới. Không có lỗi nào hiện ra, còn bức hình thì rối tung.`,
    setup: `
import numpy as np

photo = np.array([[1, 2, 3],
                  [4, 5, 6]])
batch = np.zeros((8, 3, 32, 48))     # photos, colours, height, width`,
    hoi: ['photo.T.tolist()', 'photo.reshape(3, 2).tolist()', 'batch.transpose(0, 2, 3, 1).shape'],
    dap: ['[[1, 4], [2, 5], [3, 6]]', '[[1, 2], [3, 4], [5, 6]]', '(8, 32, 48, 3)'],
    sai: [['T turns the first column [1, 4] into the first row.¦T biến cột đầu [1, 4] thành hàng đầu.', 0, '[[1, 2], [3, 4], [5, 6]]'],
      ['reshape keeps the reading order 1, 2, 3, 4, 5, 6.¦reshape giữ nguyên thứ tự đọc 1, 2, 3, 4, 5, 6.', 1, '[[1, 4], [2, 5], [3, 6]]'],
      ['transpose(0, 2, 3, 1) puts old axis 1, the colours, at the end.¦transpose(0, 2, 3, 1) đưa trục 1 cũ, tức màu, ra cuối.', 2, '(8, 48, 32, 3)']],
    goiY: 'For the last one, write the sizes 8, 3, 32, 48 above the numbers 0, 1, 2, 3.¦Với câu cuối, bạn viết các kích thước 8, 3, 32, 48 lên trên các số 0, 1, 2, 3.',
    gt: 'In photo the numbers 1 and 4 stand above each other. After T they stand side by side, still together. After reshape, 1 sits next to 2 and 4 is one row lower. A tensor is a table with more than two axes, and transpose lets you choose their order.¦Trong photo, số 1 nằm ngay trên số 4. Sau T, chúng đứng cạnh nhau, vẫn đi cùng nhau. Sau reshape thì 1 đứng cạnh 2, còn 4 rơi xuống hàng dưới. Tensor là bảng có nhiều hơn hai trục, và transpose cho bạn chọn thứ tự các trục.',
    mau: 'one library wants photos as (batch, colours, height, width), another wants colours last. Using reshape for that change trains a model on noise, without any warning.¦thư viện này muốn ảnh theo (lô, màu, cao, rộng), thư viện kia muốn màu ở cuối. Dùng reshape để đổi thì mô hình học trên ảnh nhiễu mà không có cảnh báo nào.',
  }),
  viet({
    ten: 'The camera trap speaks another order¦Bẫy ảnh ghi theo thứ tự khác',
    mo: 'A camera trap in the forest saves each photo as height × width × colour: for every pixel, a small list of colour numbers. Your model wants colour × height × width: one full table per colour. Before you call a library, move the axes by hand once and see where each number goes: \`new[c][i][j] = photo[i][j][c]\`.¦Bẫy ảnh trong rừng lưu mỗi tấm theo cao × rộng × màu: mỗi điểm ảnh có một danh sách nhỏ các con số màu. Mô hình của bạn lại cần màu × cao × rộng: mỗi màu một bảng đầy đủ. Trước khi gọi thư viện, bạn thử dời các trục bằng tay một lần để thấy từng con số đi đâu: \`new[c][i][j] = photo[i][j][c]\`.',
    spec: ['`photo` is a list of rows. Each row is a list of pixels. Each pixel is a list of colour numbers. No list is empty and the shape is regular. Do not use numpy.¦`photo` là danh sách các hàng. Mỗi hàng là danh sách điểm ảnh. Mỗi điểm ảnh là danh sách các con số màu. Không danh sách nào rỗng và kích thước đều đặn. Bạn đừng dùng numpy.',
      'Return `(tables, means)`. `tables` holds one table per colour with tables[c][i][j] = photo[i][j][c].¦Bạn trả `(tables, means)`. `tables` chứa mỗi màu một bảng, với tables[c][i][j] = photo[i][j][c].',
      '`means` is a list with the average of each colour over all pixels, as floats.¦`means` là danh sách trung bình của từng màu tính trên mọi điểm ảnh, kiểu số thực.',
      'By hand: one row with the pixels [1, 9] and [3, 5] gives the tables [[1, 3]] and [[9, 5]] and the means 2 and 7.¦Tính tay: một hàng có hai điểm ảnh [1, 9] và [3, 5] cho ra hai bảng [[1, 3]] và [[9, 5]], trung bình là 2 và 7.'],
    ham: 'colours_first(photo)',
    giai: `
height, width, colours = len(photo), len(photo[0]), len(photo[0][0])
tables = [[[photo[i][j][c] for j in range(width)] for i in range(height)] for c in range(colours)]
means = [sum(sum(row) for row in table) / (height * width) for table in tables]
return tables, means`,
    ca: [['[[[1, 9], [3, 5]]]', '([[[1, 3]], [[9, 5]]], [2.0, 7.0])'], ['[[[1, 2, 3], [4, 5, 6]], [[7, 8, 9], [10, 11, 12]]]', '([[[1, 4], [7, 10]], [[2, 5], [8, 11]], [[3, 6], [9, 12]]], [5.5, 6.5, 7.5])', 'Every colour table keeps 2 rows and 2 columns.¦Bảng của màu nào cũng giữ 2 hàng và 2 cột.'], ['[[[7]], [[8]], [[0]]]', '([[[7], [8], [0]]], [5.0])', 'Three rows, one column, one colour.¦Ba hàng, một cột, một màu.']],
    sai: [['Height stays before width.¦Chiều cao vẫn đứng trước chiều rộng.', '[[photo[i][j][c] for j in range(width)] for i in range(height)]', '[[photo[i][j][c] for i in range(height)] for j in range(width)]'],
      ['Pouring the numbers in reading order is reshape. The colours get mixed.¦Đổ số theo thứ tự đọc là reshape. Các màu sẽ lẫn vào nhau.', 'photo[i][j][c]', '[v for r in photo for p in r for v in p][(c * height + i) * width + j]'],
      ['Average over all pixels, height times width.¦Bạn chia cho mọi điểm ảnh, tức cao nhân rộng.', '(height * width)', 'width']],
    khac: `
tables = []
for c in range(len(photo[0][0])):
    table = []
    for row in photo:
        table.append([pixel[c] for pixel in row])
    tables.append(table)
means = []
for t in tables:
    flat = [v for row in t for v in row]
    means.append(sum(flat) / len(flat))
return tables, means`,
    goiY: 'Build the table of the first colour alone, then repeat it for the others.¦Bạn dựng riêng bảng của màu thứ nhất, rồi lặp lại cho các màu khác.',
    gt: 'No number changes, only its address: photo[i][j][c] moves to tables[c][i][j]. The average per colour is a cheap test. If the colours were mixed by accident, these averages change.¦Không con số nào đổi, chỉ có địa chỉ đổi: photo[i][j][c] dời sang tables[c][i][j]. Trung bình theo màu là một phép thử rẻ tiền. Lỡ làm lẫn màu thì các số trung bình này sẽ khác ngay.',
    mau: 'photos are normalised with one average per colour, so the axis must be right before that step. In numpy the move is transpose(2, 0, 1).¦ảnh được chuẩn hoá bằng trung bình của từng màu nên trục phải đúng trước bước đó. Trong numpy, việc dời này là transpose(2, 0, 1).',
  }),
  viet({
    ten: 'Which interpreter listens to whom?¦Phiên dịch nào nghe ai?', goi: np,
    mo: `In a meeting room, several interpreters write what they look for (a query) and what they offer (a key). Both are vectors of length d. The score "how well does the offer of j fit the search of i" is a dot product, and all scores of one room form \`Q @ K.T\`, divided by \`√d\` so that long vectors do not explode.
Now there are several rooms at once, so \`Q\` and \`K\` have shape (rooms, people, d). Here \`.T\` is a trap: it flips all three axes. You only want to swap the last two: \`K.swapaxes(-1, -2)\`.¦Trong một phòng họp, mỗi phiên dịch viết ra thứ mình cần nghe (query) và thứ mình nói được (key). Cả hai là vector dài d. Điểm "lời của j hợp với nhu cầu của i tới đâu" là một tích vô hướng, và mọi điểm trong phòng gói lại thành \`Q @ K.T\`, chia cho \`√d\` để vector dài không làm số phình to.
Giờ có nhiều phòng cùng lúc nên \`Q\` và \`K\` có shape (số phòng, số người, d). Ở đây \`.T\` là cái bẫy: nó lật cả ba trục. Bạn chỉ cần đổi chỗ hai trục cuối: \`K.swapaxes(-1, -2)\`.`,
    spec: ['`Q` and `K` are nested lists with the same shape (rooms, people, d), all sizes at least 1.¦`Q` và `K` là danh sách lồng nhau có cùng shape (số phòng, số người, d), kích thước nào cũng ít nhất bằng 1.',
      'Return `(scores, picks)`. `scores` has shape (rooms, people, people); scores[r][i][j] is the dot product of Q[r][i] and K[r][j], divided by √d. Use nested lists of floats.¦Bạn trả `(scores, picks)`. `scores` có shape (số phòng, số người, số người); scores[r][i][j] là tích vô hướng của Q[r][i] với K[r][j], chia cho √d. Dùng danh sách lồng nhau gồm số thực.',
      '`picks[r][i]` is the position j with the largest score for person i in room r, an int. On a tie take the smaller j.¦`picks[r][i]` là vị trí j có điểm cao nhất đối với người i trong phòng r, kiểu số nguyên. Bằng nhau thì lấy j nhỏ hơn.',
      'By hand: d = 4, query [2, 0, 0, 0], key [3, 0, 0, 0]: 6 / √4 = 3.¦Tính tay: d = 4, query [2, 0, 0, 0], key [3, 0, 0, 0]: 6 / √4 = 3.'],
    ham: 'room_scores(Q, K)',
    giai: `
import numpy as np
Q = np.array(Q, dtype=float)
K = np.array(K, dtype=float)
scores = Q @ K.swapaxes(-1, -2) / np.sqrt(Q.shape[-1])
return scores.tolist(), scores.argmax(axis=-1).tolist()`,
    ca: [['[[[2, 0, 0, 0], [0, 4, 0, 0]]], [[[3, 0, 0, 0], [1, 1, 0, 0]]]', '([[[3.0, 1.0], [0.0, 2.0]]], [[0, 1]])'],
      ['[[[1], [2]], [[0], [3]], [[5], [1]]], [[[1], [4]], [[2], [2]], [[-1], [0]]]', '([[[1.0, 4.0], [2.0, 8.0]], [[0.0, 0.0], [6.0, 6.0]], [[-5.0, 0.0], [-1.0, 0.0]]], [[1, 1], [0, 0], [1, 1]])', 'Three rooms with two people each. Rooms must not mix.¦Ba phòng, mỗi phòng hai người. Các phòng không được lẫn vào nhau.'],
      ['[[[1, 1, 1, 1], [2, 0, 0, 0]]], [[[0, 2, 0, 2], [4, 0, 0, 0]]]', '([[[2.0, 2.0], [0.0, 4.0]]], [[0, 1]])', 'Rows are the searching people, columns the offering ones.¦Hàng là người cần nghe, cột là người nói.']],
    sai: [['Divide by the root of d, not by d.¦Bạn chia cho căn của d, đừng chia cho d.', 'np.sqrt(Q.shape[-1])', 'Q.shape[-1]'],
      ['Queries are the rows, keys the columns.¦Query nằm ở hàng, key nằm ở cột.', 'Q @ K.swapaxes(-1, -2)', 'K @ Q.swapaxes(-1, -2)'],
      ['.T flips all three axes and mixes rooms with vectors.¦.T lật cả ba trục nên phòng lẫn với vector.', 'K.swapaxes(-1, -2)', 'K.T']],
    khac: `
import numpy as np
Q, K = np.asarray(Q, float), np.asarray(K, float)
s = np.einsum('rid,rjd->rij', Q, K) * Q.shape[2] ** -0.5
picks = [[max(range(len(row)), key=lambda j: (row[j], -j)) for row in room] for room in s.tolist()]
return s.tolist(), picks`,
    goiY: 'Write the shapes under the @: (rooms, people, d) and (rooms, d, people).¦Bạn viết shape xuống dưới dấu @: (phòng, người, d) và (phòng, d, người).',
    gt: 'numpy treats the first axis as "do this for every room" and multiplies the last two axes. After swapaxes the inner sizes d and d meet and disappear. In the first room, person 1 is served best by person 1 with score 2.¦numpy coi trục đầu là "làm việc này cho từng phòng" rồi nhân trên hai trục cuối. Sau swapaxes thì hai kích thước d ở giữa gặp nhau và biến mất. Ở phòng đầu, người số 1 hợp nhất với chính người số 1, được 2 điểm.',
    mau: 'this is the score step of attention in every transformer. A softmax on each row comes next and turns the scores into weights.¦đây là bước tính điểm của attention trong mọi transformer. Ngay sau đó là softmax trên từng hàng để đổi điểm thành trọng số.',
  }),
  viet({
    ten: 'Forecast desk of the ferry company¦Bàn dự báo của hãng phà', goi: np,
    mo: `The ferry company predicts passengers from a table of days: one row per day, one column per clue (heat, holiday). Yesterday someone sent the table flipped and the numbers came out wrong. You write the whole desk: learn the weights from past days, refuse a table with the wrong shape, and forecast several weeks in one go.
One forecast is: every clue times its weight, all added up, plus a fixed number \`b\`. For a whole table this is \`X @ w + b\`.
A tiny example with one clue. The past days are X = [[0], [1], [2]] with y = [10, 12, 14] passengers. Every degree brings 2 more, and a day with 0 degrees has 10, so w = [2] and b = 10. Now a week with two days arrives, [[3], [4]]. The forecasts are 2 × 3 + 10 = 16 and 2 × 4 + 10 = 18.
How does the computer find w and b at once? Put a column of ones behind X: [[0, 1], [1, 1], [2, 1]]. Then b is simply the weight of that column, and \`np.linalg.lstsq(table, y, rcond=None)[0]\` returns all weights in one list, here [2, 10].¦
Hãng phà đoán số khách từ một bảng ngày: mỗi ngày một hàng, mỗi dấu hiệu một cột (độ nóng, ngày lễ). Hôm qua có người gửi bảng bị lật và con số ra sai bét. Bạn viết trọn bàn dự báo: học trọng số từ những ngày đã qua, từ chối bảng sai shape, và dự báo nhiều tuần trong một lần.
Một con số dự báo là: từng dấu hiệu nhân trọng số của nó, cộng hết lại, rồi cộng thêm một số cố định \`b\`. Tính cho cả bảng thì viết là \`X @ w + b\`.
Một ví dụ thật nhỏ với một dấu hiệu. Những ngày đã qua là X = [[0], [1], [2]] với y = [10, 12, 14] khách. Cứ thêm một độ thì thêm 2 khách, còn ngày 0 độ có 10 khách, vậy w = [2] và b = 10. Giờ có một tuần gồm hai ngày gửi tới, [[3], [4]]. Dự báo là 2 × 3 + 10 = 16 và 2 × 4 + 10 = 18.
Máy tìm w và b cùng lúc bằng cách nào? Bạn ghép một cột toàn số 1 vào sau X: [[0, 1], [1, 1], [2, 1]]. Khi đó b chỉ là trọng số của cột ấy, và \`np.linalg.lstsq(table, y, rcond=None)[0]\` trả mọi trọng số trong một danh sách, ở đây là [2, 10].`,
    spec: ['`X` is a list of rows (days × clues), `y` a list with one number per day. There are more days than clues, and there is exactly one best fit.¦`X` là danh sách các hàng (ngày × dấu hiệu), `y` là danh sách mỗi ngày một con số. Số ngày nhiều hơn số dấu hiệu và chỉ có đúng một bộ số khớp tốt nhất.',
      'Learn the w and b that miss least on the past days: square the difference between forecast and y for every day, add, and make this sum as small as possible. `lstsq` does this.¦Bạn học w và b sao cho sai ít nhất trên những ngày đã qua: bình phương hiệu giữa dự báo và y của từng ngày, cộng lại, và tổng này phải nhỏ nhất. `lstsq` làm đúng việc đó.',
      '`weeks` is a nested list with shape (weeks, days, clues). If its last size differs from the number of clues in X, return `None`.¦`weeks` là danh sách lồng nhau có shape (số tuần, số ngày, số dấu hiệu). Nếu kích thước cuối của nó khác số dấu hiệu trong X thì trả `None`.',
      'Otherwise return the forecasts as nested lists of floats with shape (weeks, days). In the example the week [[3], [4]] gives `[[16.0, 18.0]]`.¦Nếu khớp, bạn trả các con số dự báo dưới dạng danh sách lồng nhau gồm số thực, shape (số tuần, số ngày). Trong ví dụ, tuần [[3], [4]] cho ra `[[16.0, 18.0]]`.'],
    ham: 'forecast_weeks(X, y, weeks)', dai: true,
    giai: `
import numpy as np
X = np.array(X, dtype=float)
y = np.array(y, dtype=float)
weeks = np.array(weeks, dtype=float)
if weeks.shape[-1] != X.shape[1]:
    return None
table = np.column_stack([X, np.ones(len(X))])
coef, *_ = np.linalg.lstsq(table, y, rcond=None)
w, b = coef[:-1], coef[-1]
return (weeks @ w + b).tolist()`,
    ca: [['[[1, 0], [2, 0], [3, 1], [4, 1]], [12, 14, 26, 28], [[[5, 0], [5, 1]], [[0, 0], [10, 1]]]', '~[[20.0, 30.0], [10.0, 40.0]]', 'The past days follow 2 × heat + 10 × holiday + 10.¦Những ngày đã qua đi theo 2 × độ nóng + 10 × ngày lễ + 10.'],
      ['[[0], [1], [2]], [1, 1, 4], [[[3]], [[4]], [[0]]]', '~[[5.0], [6.5], [0.5]]', 'No line fits exactly here, so take the least squares one.¦Ở đây không đường nào khớp trọn nên bạn lấy đường bình phương tối thiểu.'],
      ['[[1, 0], [2, 0], [3, 1], [4, 1]], [12, 14, 26, 28], [[[5, 5, 5], [0, 1, 0]]]', 'None', 'This week has 3 clues per day, the model knows 2.¦Tuần này có 3 dấu hiệu mỗi ngày, còn mô hình chỉ biết 2.'],
      ['[[1, 1], [1, 2], [2, 1], [3, 5]], [0, 1, -1, 2], [[[0, 0], [10, 0], [0, 10]]]', '~[[0.0, -10.0, 10.0]]']],
    sai: [['Check the shape of the last axis before you predict.¦Bạn kiểm kích thước trục cuối trước khi dự báo.', 'if weeks.shape[-1] != X.shape[1]:', 'if weeks.shape[0] != X.shape[1]:'],
      ['Without a column of ones there is no b.¦Thiếu cột toàn số 1 thì không có b.', 'np.ones(len(X))', 'np.zeros(len(X))'],
      ['Add b to every forecast.¦Dự báo nào cũng phải cộng b.', 'weeks @ w + b', 'weeks @ w']],
    khac: `
import numpy as np
A = np.array([list(row) + [1] for row in X], float)
theta = np.linalg.solve(A.T @ A, A.T @ np.array(y, float))
answer = []
for week in weeks:
    line = []
    for day in week:
        if len(day) + 1 != len(theta):
            return None
        line.append(float(np.dot(theta[:-1], day) + theta[-1]))
    answer.append(line)
return answer`,
    goiY: 'Split it: check the shape, learn, predict. Each part is one or two lines.¦Bạn chia thành ba phần: kiểm shape, học, dự báo. Mỗi phần chỉ một hai dòng.',
    tip: 'Print weeks.shape and w.shape next to each other before you multiply.¦Bạn in weeks.shape và w.shape cạnh nhau trước khi nhân.',
    gt: 'The last axis of the table meets the weights and disappears, whatever stands before it. So the same line handles one day, one week or a year of weeks. The shape check turns a silent wrong answer into a clear "no".¦Trục cuối của bảng gặp trọng số rồi biến mất, phía trước có bao nhiêu trục cũng được. Vì vậy cùng một dòng mã lo được một ngày, một tuần hay cả năm. Phép kiểm shape biến một kết quả sai trong im lặng thành một chữ "không" rõ ràng.',
    mau: 'every prediction service has these three parts, learned weights, an input check and a batch of rows. Most incidents after a release come from the middle one being absent.¦dịch vụ dự báo nào cũng có ba phần này: trọng số đã học, phép kiểm đầu vào và một lô các hàng. Nhiều sự cố sau khi phát hành là do thiếu phần ở giữa.',
  }));
