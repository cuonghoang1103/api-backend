import { modun, doc, viet, np, de } from './_ml.mjs';

export default modun('ml-3-4-random-seed',
  doc('The lucky draw|Bốc thăm trúng thưởng',
    'A toy shop draws winners with numpy. The clerk creates a new generator with seed 7 for each call to `draw`, but uses one single generator for the two lines below it.|Tiệm đồ chơi bốc thăm bằng numpy. Nhân viên tạo bộ sinh số mới với seed 7 mỗi lần gọi `draw`, nhưng dùng chung một bộ sinh số cho hai dòng ở dưới.',
    `import numpy as np
def draw(seed):
    return np.random.default_rng(seed).random(4).tolist()
rng = np.random.default_rng(7)
first, second = rng.random(4).tolist(), rng.random(4).tolist()`,
    ['draw(7) == draw(7)','first == second','first == draw(7)'],['True','False','True'],
    [['One generator moves on after each draw.|Một bộ sinh số luôn đi tiếp sau mỗi lần bốc.',1,'True'],['The first draw of a fresh generator with the same seed is identical.|Lần bốc đầu của bộ sinh số mới cùng seed thì y hệt.',2,'False']],
    'Ask how many draws each generator has made.|Bạn đếm xem mỗi bộ sinh số đã bốc mấy lần.',
    'A seed fixes the whole sequence, not a single number. An extra draw anywhere earlier shifts everything after it, so scores can change although nobody touched the model. Give splitting and modelling their own generators and write both seeds down.|Seed cố định cả dãy số, không cố định riêng một con số. Chỉ cần thêm một lần bốc ở phía trước là mọi số sau đó đổi theo, nên điểm có thể khác dù chẳng ai sửa mô hình. Bạn nên tách bộ sinh số cho việc chia dữ liệu và cho mô hình, rồi ghi lại cả hai seed.',np),
  viet('Positions are not codes|Vị trí không phải là mã',
    'A toy maker shuffles his boxes with numpy and prints the order. The helper took those numbers as box codes and tested the wrong boxes.|Xưởng đồ chơi gỗ xáo thứ tự các hộp bằng numpy rồi in ra. Người phụ việc tưởng những con số đó là mã hộp nên đem kiểm nhầm hộp.',
    `ids and labels are lists of equal length: labels[i] belongs to ids[i], and labels are 0 or 1. order is a shuffled list of the positions 0, 1, 2, … of these lists, as printed by rng.permutation. k is at least 0 and at most the length of ids.
The test part takes the rows at the first k positions of order. The rest are for training.
Return (test ids in the order drawn, number of test labels equal to 1, training ids sorted from small to large).|ids và labels là 2 danh sách dài bằng nhau: labels[i] thuộc về ids[i], nhãn là 0 hoặc 1. order là danh sách đã xáo của các vị trí 0, 1, 2, … trong hai danh sách này, đúng như rng.permutation in ra. k từ 0 tới độ dài của ids.
Phần kiểm lấy các dòng ở k vị trí đầu của order. Phần còn lại dùng để học.
Trả tuple (ids của phần kiểm theo thứ tự bốc, số nhãn bằng 1 trong phần kiểm, ids của phần học xếp từ nhỏ tới lớn).`,
    'split_boxes(ids, labels, order, k)', `test, train = order[:k], order[k:]
return [ids[p] for p in test], sum(labels[p] for p in test), sorted(ids[p] for p in train)`,
    [['[50,10,40,20], [1,1,0,1], [2,0,3,1], 2','([40, 50], 1, [10, 20])'],['[7,8,9], [1,1,0], [1,2,0], 1','([8], 1, [7, 9])'],['[3,1,2], [0,1,1], [0,1,2], 3','([3, 1, 2], 2, [])'],['[4,5], [1,0], [1,0], 0','([], 0, [4, 5])'],['[2,0,1], [1,0,0], [0,2,1], 2','([2, 1], 1, [0])']],
    [['Use order to look up the codes.|Bạn dùng order để tra mã hộp.','[ids[p] for p in test]','list(test)'],['The labels move with their rows.|Nhãn phải đi theo dòng của nó.','sum(labels[p] for p in test)','sum(labels[:k])'],['Training must exclude the test rows.|Phần học phải bỏ các dòng đã đem kiểm.','sorted(ids[p] for p in train)','sorted(ids[k:])']],
    `rows = list(zip(ids, labels))
drawn = [rows[p] for p in order]
test_ids = [code for code, _ in drawn[:k]]
hits = sum(label for _, label in drawn[:k])
return test_ids, hits, sorted(code for code, _ in drawn[k:])`,
    'Read order as “which row comes next”.|Bạn đọc order theo nghĩa “dòng nào tới lượt”.',
    'Positions 2 and 0 point to boxes 40 and 50. Mixing codes with positions can put the same box in both parts, and no error appears. Save the test ids themselves with the project, because the same seed gives another split when the row order changes.|Vị trí 2 và 0 trỏ tới hộp 40 và 50. Lẫn mã với vị trí có thể khiến một hộp nằm ở cả hai phần mà chương trình chẳng báo lỗi. Xưởng nên lưu luôn danh sách ids của phần kiểm, vì cùng seed mà thứ tự dòng đổi thì cách chia cũng đổi.',de),
  viet('Regulars at the board-game café|Khách quen quán cờ',
    'A board-game café predicts who will come back. Regulars have several rows each. A random split by row puts the same regular on both sides, so the score mostly rewards recognising faces.|Quán cờ đoán khách nào sẽ quay lại. Khách quen có nhiều dòng trong bảng. Chia ngẫu nhiên theo dòng khiến một người nằm ở cả hai phần, và điểm cao phần lớn nhờ nhận ra mặt quen.',
    `people lists the person of each row. Every person appears the same number of times. hold is the number of persons to hold out, at least 1 and smaller than the number of different persons.
Sort the different names, draw hold of them with np.random.default_rng(seed) (no person twice), and send all their rows to the test part. All other rows are for training.
Return (training rows, test rows, shared, repeatable). The first two are ints. shared is the number of persons with rows in both parts. repeatable is True when a second draw with a fresh generator and the same seed chooses the same persons.
Any drawing method of the generator is fine, because only these four results are checked.|people ghi tên người của từng dòng. Ai cũng xuất hiện số lần bằng nhau. hold là số người cần giữ lại để kiểm, ít nhất là 1 và nhỏ hơn số người khác nhau.
Bạn xếp các tên khác nhau theo thứ tự, bốc hold người bằng np.random.default_rng(seed) (không ai bị bốc 2 lần), rồi đưa mọi dòng của họ sang phần kiểm. Các dòng còn lại dùng để học.
Trả tuple (số dòng học, số dòng kiểm, số người chung, lặp lại được). Hai số đầu kiểu int. Số người chung là số người có dòng ở cả hai phần. Cờ lặp lại được là True khi bốc lần thứ hai bằng bộ sinh số mới cùng seed mà ra đúng những người đó.
Dùng cách bốc nào của bộ sinh số cũng được, vì máy chỉ kiểm 4 kết quả này.`,
    'hold_out(people, hold, seed)', `import numpy as np
names = sorted(set(people))
def draw():
    return set(np.random.default_rng(seed).permutation(names)[:hold].tolist())
chosen = draw()
test = [p for p in people if p in chosen]
train = [p for p in people if p not in chosen]
return len(train), len(test), len(set(train) & set(test)), draw() == chosen`,
    [["['An','Bo','Chi','An','Bo','Chi'], 1, 5",'(4, 2, 0, True)'],["['a','a','a','b','b','b','c','c','c','d','d','d'], 2, 0",'(6, 6, 0, True)'],["['x','y','z','t','u'], 3, 99",'(2, 3, 0, True)'],["['q','r']*4, 1, 12",'(4, 4, 0, True)']],
    [['Draw persons, not rows.|Bạn bốc người, không bốc dòng.','p for p in people if p in chosen]','p for i, p in enumerate(people) if i < hold]'],['A person must not stay on both sides.|Một người không được ở cả hai phần.','p for p in people if p not in chosen]','p for p in people]'],['hold counts persons.|hold đếm số người.','permutation(names)[:hold]','permutation(names)[hold:]']],
    `import numpy as np
def choose():
    rng = np.random.default_rng(seed)
    return sorted(rng.choice(sorted(set(people)), size=hold, replace=False).tolist())
first, again = choose(), choose()
sides = {name: set() for name in people}
sizes = [0, 0]
for name in people:
    side = int(name in first)
    sizes[side] += 1
    sides[name].add(side)
return sizes[0], sizes[1], sum(len(s) == 2 for s in sides.values()), first == again`,
    'Work on the list of different names first.|Bạn làm việc với danh sách tên khác nhau trước.',
    'The held-out regular brings both of his rows to the test part and nobody is shared. The score now speaks about new guests. If the café wants to predict next month, it also needs a split by date, and one seed is not enough to show how the score moves.|Khách được giữ lại mang cả 2 dòng của mình sang phần kiểm và không ai nằm ở hai bên. Điểm lúc này mới nói về khách mới. Nếu quán muốn đoán cho tháng sau thì còn phải chia theo ngày, và một seed chưa đủ cho thấy điểm dao động ra sao.',np),
  viet('A nearest-centre checker in numpy|Tự viết bộ phân loại theo tâm gần nhất',
    'An umbrella repair stall sorts broken umbrellas by two readings, and some readings are missing. The owner wants a small model written only with numpy, tested on rows it never learned from.|Quầy sửa ô phân loại ô hỏng theo vài số đo, có ô trống. Chủ quầy muốn một mô hình nhỏ chỉ viết bằng numpy và được thử trên những dòng chưa từng học.',
    `X is a list of rows of numbers with equal length, a missing value is None. y holds labels 0 or 1. order is a shuffled list of the positions 0, 1, 2, … and the first k positions are the test rows. Both labels appear in the training rows, and every column has a real value there.
Learn everything from the training rows only, in this order. First the mean of the real values of each column, used to fill missing values in both parts. Then the mean and the standard deviation (numpy default) of each filled column, used to scale both parts as (value - mean)/std. A std of 0 is replaced by 1.
The centre of a label is the column mean of its scaled training rows. Predict the label of the centre with the smaller squared distance, and label 0 on a tie.
Return (predicted labels of the test rows in the order drawn, accuracy on the test rows, accuracy on the training rows) as a list of ints and two floats. k is at least 1.|X là danh sách các hàng số dài bằng nhau, ô trống là None. y gồm nhãn 0 hoặc 1. order là danh sách đã xáo của các vị trí 0, 1, 2, …, k vị trí đầu là các dòng kiểm. Các dòng học có đủ 2 nhãn và cột nào cũng có số thật.
Mọi thứ chỉ học từ các dòng học, theo thứ tự sau. Trước tiên là trung bình các số thật của từng cột, dùng để điền ô trống ở cả hai phần. Tiếp theo là trung bình và độ lệch chuẩn (mặc định của numpy) của từng cột đã điền, dùng để chuẩn hoá cả hai phần thành (giá trị - trung bình)/độ lệch chuẩn. Độ lệch chuẩn bằng 0 thì thay bằng 1.
Tâm của một nhãn là trung bình theo cột của các dòng học đã chuẩn hoá mang nhãn đó. Dự đoán nhãn có tâm với bình phương khoảng cách nhỏ hơn, bằng nhau thì chọn nhãn 0.
Trả tuple (nhãn dự đoán của các dòng kiểm theo thứ tự bốc, tỷ lệ đúng trên dòng kiểm, tỷ lệ đúng trên dòng học) gồm 1 danh sách int và 2 float. k ít nhất là 1.`,
    'umbrella(X, y, order, k)', `import numpy as np
A, y = np.array(X, float), np.array(y)
test, train = np.array(order[:k]), np.array(order[k:])
fill = np.nanmean(A[train], axis=0)
A = np.where(np.isnan(A), fill, A)
mean, std = A[train].mean(axis=0), A[train].std(axis=0)
std[std == 0] = 1
Z = (A-mean)/std
centres = np.array([Z[train][y[train] == c].mean(axis=0) for c in (0, 1)])
distance = ((Z[:, None, :]-centres)**2).sum(axis=2)
guess = distance.argmin(axis=1)
def accuracy(part):
    return float((guess[part] == y[part]).mean())
return guess[test].tolist(), accuracy(test), accuracy(train)`,
    [['[[1,100],[2,None],[9,300],[8,320],[3,120],[7,None]], [0,0,1,1,0,1], [4,5,0,1,2,3], 2','([0, 1], 1.0, 1.0)'],['[[0,5],[2,5],[10,5],[12,5],[4,5],[9,None]], [0,0,1,1,1,0], [4,5,0,1,2,3], 2','([0, 1], 0.0, 1.0)'],['[[1,900],[2,100],[8,910],[9,110],[3,905]], [0,0,1,1,0], [4,3,2,1,0], 1','([0], 1.0, 1.0)'],['[[0,1],[10,3],[None,50],[1,1],[9,3]], [0,1,1,0,1], [2,0,1,3,4], 1','([1], 1.0, 1.0)'],['[[0,1],[10,1],[2,3],[3,3],[1000,2],[None,2]], [0,1,0,0,1,0], [4,5,0,1,2,3], 2','([1, 0], 1.0, 1.0)'],['[[0],[4],[2]], [0,1,1], [2,0,1], 1','([0], 0.0, 1.0)']],
    [['Fill gaps with the training mean only.|Bạn chỉ điền bằng trung bình của phần học.','np.nanmean(A[train], axis=0)','np.nanmean(A, axis=0)'],['Scale with numbers learned from training rows.|Bạn chuẩn hoá bằng số học từ phần học.','A[train].mean(axis=0), A[train].std(axis=0)','A[test].mean(axis=0), A[test].std(axis=0)'],['Each column needs its own scale.|Mỗi cột cần thang đo riêng.','Z = (A-mean)/std','Z = A-mean']],
    `n = len(X[0])
test, train = order[:k], order[k:]
def mean(v):
    return sum(v)/len(v)
rows = [list(r) for r in X]
scale = []
for j in range(n):
    m = mean([X[i][j] for i in train if X[i][j] is not None])
    for r in rows:
        if r[j] is None:
            r[j] = m
    column = [rows[i][j] for i in train]
    c = mean(column)
    s = mean([(v-c)**2 for v in column])**0.5
    scale.append((c, s or 1))
Z = [[(v-c)/s for v, (c, s) in zip(r, scale)] for r in rows]
centre = []
for label in (0, 1):
    members = [Z[i] for i in train if y[i] == label]
    centre.append([mean(col) for col in zip(*members)])
def guess(i):
    d = [sum((a-b)**2 for a, b in zip(Z[i], c)) for c in centre]
    return int(d[1] < d[0])
def accuracy(part):
    return mean([guess(i) == y[i] for i in part])
return [guess(i) for i in test], accuracy(test), accuracy(train)`,
    'Print the shape after every step: rows by columns, then rows by centres.|Bạn in kích thước sau mỗi bước: hàng nhân cột, rồi hàng nhân số tâm.',
    'Two test umbrellas are both right, and so are the four training ones. Two rows can be right by luck. The stall should repeat the test with other seeds, add more broken umbrellas, and compare with always choosing the more common fault.|Hai chiếc ô đem kiểm đều đoán đúng, bốn chiếc đã học cũng vậy. Hai dòng thì có thể đúng nhờ may. Quầy nên thử lại với seed khác, thêm nhiều ô hỏng và so với cách luôn đoán lỗi phổ biến nhất.',{...np,long:true})
);
