import { modun, doc, viet, de, sk, dai } from './_ml.mjs';

export default modun('ml-1-4-khi-nao-can-toan',
  doc('Reading a karaoke bill|Đọc hoá đơn phòng hát',
    'A karaoke place learned a straight line for the bill from stays of 40 to 120 minutes. A guest plans to stay 200 minutes. The line answers happily, although nobody ever stayed that long.|Phòng hát học được một đường thẳng tính tiền từ các lượt 40 tới 120 phút. Có khách định ở 200 phút. Đường thẳng vẫn trả lời ngay, dù chưa ai từng ở lâu như vậy.',
    `seen = [40, 60, 90, 120]
def bill(minutes):
    return 12 + 0.5*minutes`,
    ['bill(60)','bill(90) - bill(60)','min(seen) <= 200 <= max(seen)'],['42.0','15.0','False'],
    [['The constant 12 disappears when you subtract two bills.|Số 12 cố định mất đi khi trừ 2 hoá đơn.',1,'27.0'],['200 minutes is beyond every known stay.|200 phút nằm ngoài mọi lượt đã biết.',2,'True']],
    'Thirty extra minutes cost thirty times the number beside minutes.|Thêm 30 phút thì thêm 30 lần con số đứng cạnh số phút.',
    'You can read this line without deriving any formula: 0.5 per minute means 15 for each extra half hour. The answer for 200 minutes is only a guess outside the known range. The karaoke place should mark it and collect some long stays first.|Bạn đọc được đường thẳng này mà chưa cần tự tìm công thức: 0,5 mỗi phút nghĩa là thêm nửa giờ thì thêm 15. Con số cho 200 phút chỉ là phỏng đoán ngoài vùng đã biết. Phòng hát nên đánh dấu nó và ghi thêm vài lượt ở lâu trước đã.'),
  viet('Refuse the wild guess|Từ chối đoán bừa',
    'A duck farm uses a line to predict feed from the number of ducks. One buyer asked about 5,000 ducks and got a confident answer from a model that had seen at most 300.|Trại vịt dùng một đường thẳng để đoán lượng cám từ số vịt. Có khách hỏi cho 5.000 con và nhận được câu trả lời rất chắc chắn, trong khi mô hình mới thấy nhiều nhất 300 con.',
    `seen is a list of numbers used in training. For each value in new, the prediction is slope*value + intercept.
Give the prediction as a float when the value lies between the smallest and largest seen values, both ends included. Otherwise give None.
Return the answers in the order of new. When seen is empty, every answer is None.|seen là danh sách số đã dùng khi học. Với mỗi giá trị trong new, dự đoán là slope*giá trị + intercept.
Trả dự đoán kiểu float khi giá trị nằm giữa số nhỏ nhất và lớn nhất trong seen, tính cả hai đầu. Ngoài khoảng đó thì trả None.
Danh sách kết quả theo thứ tự của new. seen rỗng thì mọi câu trả lời là None.`,
    'careful_feed(seen, new, slope, intercept)', `if not seen:
    return [None]*len(new)
low, high = min(seen), max(seen)
return [float(slope*x+intercept) if low <= x <= high else None for x in new]`,
    [['[120,300,50], [50,200,5000], 0.25, 3','[15.5, 53.0, None]'],['[10,20], [9.5,10,20,20.5], 2, 0','[None, 20.0, 40.0, None]'],['[7], [7,8], 1, 1','[8.0, None]'],['[], [4,5], 1, 0','[None, None]'],['[1,2], [], 1, 0','[]']],
    [['Both ends of the range are known.|Hai đầu khoảng đều là giá trị đã biết.','low <= x <= high','low < x < high'],['The list may be unsorted.|Danh sách có thể chưa xếp thứ tự.','min(seen), max(seen)','seen[0], seen[-1]'],['There is a lower limit too.|Khoảng còn có đầu dưới.','low <= x <= high','x <= high']],
    `answers = []
for x in new:
    known = any(s <= x for s in seen) and any(s >= x for s in seen)
    answers.append(intercept + slope*x + 0.0 if known else None)
return answers`,
    'Find the smallest and largest known values first.|Bạn tìm giá trị nhỏ nhất và lớn nhất đã biết trước.',
    'The farm gets answers for 50 and 200 ducks and an honest None for 5,000. Staying inside the range does not make a prediction right. The farm still needs to measure errors on flocks the model never saw.|Trại nhận được câu trả lời cho 50 và 200 con, còn 5.000 con thì là None. Nằm trong khoảng đã biết chưa có nghĩa là dự đoán đúng. Trại vẫn phải đo sai số trên những đàn mô hình chưa gặp.',de),
  viet('Gas for the glass furnace|Khí đốt cho lò thuỷ tinh',
    'A glass workshop learns gas use from working minutes. The manager reads the coefficient as litres per half hour and asks whether the line beats always guessing the usual amount.|Xưởng thổi thuỷ tinh học lượng khí đốt từ số phút làm việc. Quản lý đọc nhầm hệ số thành số lít cho nửa giờ và hỏi đường thẳng có hơn cách luôn đoán mức quen thuộc không.',
    `train and new are nonempty lists of (minutes, litres). train has at least two different values of minutes.
Fit LinearRegression on train, with minutes as the only column of X. The constant guess is the mean litres in train.
Return (extra litres for 30 more minutes, mean absolute error of the line on new, mean absolute error of the constant guess on new, better) as three floats and a bool. better is True only when the line has the smaller error.|train và new là danh sách không rỗng gồm các cặp (số phút, số lít). train có ít nhất 2 giá trị phút khác nhau.
Bạn học LinearRegression trên train, X chỉ có 1 cột là số phút. Cách đoán cố định luôn trả số lít trung bình của train.
Trả tuple (số lít tăng thêm khi làm thêm 30 phút, sai số tuyệt đối trung bình của đường thẳng trên new, sai số tuyệt đối trung bình của cách đoán cố định trên new, tốt hơn) gồm 3 float và 1 bool. Cờ tốt hơn chỉ là True khi đường thẳng có sai số nhỏ hơn.`,
    'furnace(train, new)', `from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
X = [[m] for m, g in train]
y = [g for m, g in train]
model = LinearRegression().fit(X, y)
truth = [g for m, g in new]
line = mean_absolute_error(truth, model.predict([[m] for m, g in new]))
usual = mean_absolute_error(truth, [sum(y)/len(y)]*len(new))
return float(model.coef_[0]*30), float(line), float(usual), bool(line < usual)`,
    [['[(30,10),(60,16),(90,22)], [(120,26),(45,14)]','(6.0, 1.5, 6.0, True)'],['[(30,10),(60,16),(90,22)], [(150,18),(150,20)]','(6.0, 15.0, 3.0, False)'],['[(10,9),(20,7),(40,6),(50,2)], [(30,4),(10,10)]','(-4.500000000000001, 1.4999999999999996, 3.0, True)'],['[(10,5),(20,5)], [(30,7)]','(0.0, 2.0, 2.0, False)']],
    [['The coefficient describes one minute.|Hệ số chỉ nói về 1 phút.','model.coef_[0]*30','model.coef_[0]'],['Take the usual amount from train.|Mức quen thuộc phải lấy từ train.','[sum(y)/len(y)]*len(new)','[sum(truth)/len(truth)]*len(new)'],['Judge both guesses on new shifts.|Bạn chấm cả hai cách trên ca mới.','mean_absolute_error(truth, model.predict([[m] for m, g in new]))','mean_absolute_error(y, model.predict(X))']],
    `import numpy as np
from sklearn.linear_model import LinearRegression
a, b = np.array(train, float), np.array(new, float)
m = LinearRegression().fit(a[:, :1], a[:, 1])
error = np.abs(m.predict(b[:, :1])-b[:, 1]).mean()
base = np.abs(b[:, 1]-a[:, 1].mean()).mean()
return float(30*m.coef_[0]), float(error), float(base), bool(base > error)`,
    'Make X a table with one column.|Bạn dựng X thành bảng có 1 cột.',
    'Half an hour costs about 6 litres. The line wins on ordinary shifts and loses badly on two 150-minute shifts far beyond training. Before planning gas orders, the workshop should add long shifts and compare again.|Nửa giờ tốn khoảng 6 lít. Đường thẳng thắng ở ca bình thường nhưng thua đậm ở 2 ca 150 phút vì chúng vượt xa dữ liệu đã học. Trước khi đặt khí theo mô hình, xưởng cần ghi thêm ca dài rồi so lại.',sk),
  viet('Popcorn from scratch|Tự tìm đường thẳng cho máy nổ bỏng',
    'A popcorn cart wants a line from seconds to cups. An engineer writes gradient descent by hand, tries several learning rates, then checks how far the result is from the library’s best line.|Xe bỏng ngô cần một đường thẳng từ số giây sang số cốc. Kỹ sư tự viết gradient descent, thử vài tốc độ học rồi xem kết quả còn cách đường tốt nhất của thư viện bao xa.',
    `rows is a list of (x, y) with at least two different x. The prediction is w*x + b and the loss is the mean of (prediction - y)**2 over rows.
For each rate, start from w = 0 and b = 0 and take exactly steps steps, steps >= 1. In one step compute both slopes at the current w and b: the mean of 2*(prediction - y)*x and the mean of 2*(prediction - y). Then subtract rate times its slope from each number, both at once.
A rate is usable when its final loss is smaller than the loss at w = 0, b = 0. Choose the usable rate with the smallest final loss, and take the earlier rate on a tie. Return None when no rate is usable.
excess is the final loss minus the loss of LinearRegression fitted on the same rows. quote is the chosen line at q, or None when q is outside the smallest to largest x (both ends included).
Return (chosen rate, final loss, excess, quote). Numbers are not rounded.|rows là danh sách các cặp (x, y), có ít nhất 2 giá trị x khác nhau. Dự đoán là w*x + b, độ sai chung là trung bình của (dự đoán - y)**2 trên rows.
Với mỗi tốc độ trong rates, bạn bắt đầu từ w = 0, b = 0 và đi đúng steps bước, steps >= 1. Ở mỗi bước, tính cả hai độ dốc tại w và b hiện có: trung bình của 2*(dự đoán - y)*x và trung bình của 2*(dự đoán - y). Sau đó trừ tốc độ nhân độ dốc tương ứng khỏi từng số, cập nhật cả hai cùng lúc.
Tốc độ dùng được khi độ sai cuối nhỏ hơn độ sai tại w = 0, b = 0. Chọn tốc độ dùng được có độ sai cuối nhỏ nhất, bằng nhau thì lấy tốc độ đứng trước. Không có tốc độ nào dùng được thì trả None.
Phần dư là độ sai cuối trừ độ sai của LinearRegression học trên cùng rows. Báo giá là giá trị đường đã chọn tại q, hoặc None khi q nằm ngoài khoảng x nhỏ nhất tới lớn nhất (tính cả hai đầu).
Trả tuple (tốc độ đã chọn, độ sai cuối, phần dư, báo giá). Các số không làm tròn.`,
    'popcorn(rows, rates, steps, q)', `from sklearn.linear_model import LinearRegression
n = len(rows)
def loss(w, b):
    return sum((w*x+b-y)**2 for x, y in rows)/n
best = None
for rate in rates:
    w = b = 0.0
    for _ in range(steps):
        errors = [w*x+b-y for x, y in rows]
        dw = sum(2*e*x for e, (x, y) in zip(errors, rows))/n
        db = sum(2*e for e in errors)/n
        w, b = w-rate*dw, b-rate*db
    end = loss(w, b)
    if end < loss(0, 0) and (best is None or end < best[1]):
        best = rate, end, w, b
if best is None:
    return None
rate, end, w, b = best
xs = [x for x, y in rows]
m = LinearRegression().fit([[x] for x in xs], [y for x, y in rows])
quote = w*q+b if min(xs) <= q <= max(xs) else None
return rate, end, end-loss(float(m.coef_[0]), float(m.intercept_)), quote`,
    [['[(0,1),(1,3),(2,5),(3,8)], [0.02,0.1,0.5], 5, 2','(0.1, 0.085155405625, 0.010155405625000058, 5.410025)'],['[(1,2),(3,6)], [0.1,0.05], 1, 4','(0.1, 0.6399999999999997, 0.6399999999999997, None)'],['[(-1,1),(1,3)], [0.5,1], 1, 0','(0.5, 0.0, -1.9721522630525295e-31, 2.0)'],['[(1,2),(3,6)], [1,2], 2, 2','None'],['[(0,4),(2,0)], [0.25,0.125,0.0625], 3, 2','(0.25, 2.125, 2.125, 0.5)']],
    [['Both slopes must use the same w and b.|Cả hai độ dốc phải dùng cùng một cặp w, b.',`db = sum(2*e for e in errors)/n
        w, b = w-rate*dw, b-rate*db`,`w = w-rate*dw
        db = sum(2*(w*x+b-y) for x, y in rows)/n
        b = b-rate*db`],['Restart from zero for every rate.|Mỗi tốc độ phải bắt đầu lại từ w = 0 và b = 0.',`for rate in rates:
    w = b = 0.0`,`w = b = 0.0
for rate in rates:`],['A line that got worse is not usable.|Đường làm độ sai tăng thì chưa dùng được.','end < loss(0, 0) and (best','(best']],
    `import numpy as np
from sklearn.linear_model import LinearRegression
X = np.array([[x, 1.0] for x, y in rows])
y = np.array([y for x, y in rows], float)
def loss(p):
    return float(np.mean((X @ p - y)**2))
runs = []
for i, rate in enumerate(rates):
    p = np.zeros(2)
    for _ in range(steps):
        p = p - rate*2*(X.T @ (X @ p - y))/len(y)
    if loss(p) < loss(np.zeros(2)):
        runs.append((loss(p), i, p))
if not runs:
    return None
end, i, p = min(runs, key=lambda r: r[:2])
lib = LinearRegression().fit(X[:, :1], y)
floor = float(np.mean((lib.predict(X[:, :1])-y)**2))
inside = X[:, 0].min() <= q <= X[:, 0].max()
return rates[i], end, end-floor, float(p @ [q, 1]) if inside else None`,
    'Test one step by hand with two rows before looping over rates.|Bạn thử tay một bước với 2 dòng trước khi lặp qua các tốc độ.',
    'The middle rate wins after five steps but still sits above the library’s best line. That excess tells the engineer to run longer, not that the data is hard. The cart then needs unseen batches, because a perfect fit on known rows says little about tomorrow.|Tốc độ ở giữa thắng sau 5 bước nhưng độ sai vẫn cao hơn đường tốt nhất của thư viện. Phần dư đó bảo kỹ sư chạy thêm, chưa nói rằng dữ liệu khó. Sau đó xe bỏng cần những mẻ chưa thấy, vì khớp dòng đã biết không nói được nhiều về ngày mai.',dai)
);
