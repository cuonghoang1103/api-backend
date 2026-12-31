import { modun, doc, viet, pd, sk } from './_ml.mjs';

export default modun('ml-11-3-xay-quy-trinh',
  doc('The upside-down call list|Danh sách gọi bị lộn ngược',
    'A ghost tour ranks bookings by the chance that nobody shows up. The program took the first probability column, and the staff spent an evening calling the most reliable guests.|Tour kể chuyện ma xếp các phiếu theo khả năng khách vắng. Chương trình lấy cột xác suất đầu tiên, thế là nhân viên mất cả buổi tối gọi cho những khách đáng tin nhất.',
    `classes = ["came", "missed"]
proba = [[0.9, 0.1], [0.2, 0.8], [0.6, 0.4]]
real = [0, 1, 0]          # 1 means missed
def auc(score):
    pairs = [(a, b) for a, r in zip(score, real) if r for b, s in zip(score, real) if not s]
    return sum(1.0 if a > b else 0.5 if a == b else 0.0 for a, b in pairs)/len(pairs)
column = classes.index("missed")`,
    ['auc([p[column] for p in proba])','auc([p[0] for p in proba])','auc([0.3, 0.3, 0.3])'],['1.0','0.0','0.5'],
    [['The first column is the chance of coming.|Cột đầu là khả năng khách tới.',1,'1.0'],['Equal scores count as half a win.|Điểm bằng nhau được tính nửa lần thắng.',2,'0.0']],
    'Write the three scores used in each call.|Bạn ghi ra ba điểm số dùng trong mỗi lần gọi.',
    'The same model scores 1.0 or 0.0 depending on one column number, and no error appears. A constant score gives 0.5, the line that every model must beat. Find the column by its class name, and test it on a booking that clearly should rank high.|Cùng một mô hình mà điểm là 1,0 hay 0,0 chỉ vì một số thứ tự cột, và chẳng lỗi nào hiện ra. Điểm cố định cho 0,5, đó là vạch mà mọi mô hình phải vượt. Bạn nên tìm cột theo tên lớp và thử trên một phiếu chắc chắn phải đứng cao.'),
  viet('Every ticket gets one score|Mỗi vé đúng một điểm',
    'A tree-climbing park joins model scores back to its tickets. The number of rows looked right, yet one ticket had two scores and another had none.|Công viên leo cây ghép điểm của mô hình trở lại các vé. Số dòng nhìn thì đúng, vậy mà có vé mang 2 điểm còn vé khác chưa có điểm nào.',
    `tickets is a list of different ticket ids. scores is a list of (ticket id, score) and may contain repeated or unknown ids.
Return (ready, missing, repeated, unknown). missing lists tickets that have no score. repeated lists ids that appear more than once in scores, even with equal scores. unknown lists ids in scores that are not in tickets.
Each of the three lists holds different ids in alphabetical order. An id may be in both repeated and unknown. ready is True exactly when all three lists are empty.|tickets là danh sách các mã vé khác nhau. scores là danh sách cặp (mã vé, điểm), có thể chứa mã lặp lại hoặc mã lạ.
Trả tuple (sẵn sàng, thiếu, lặp, lạ). Thiếu gồm các vé chưa có điểm. Lặp gồm các mã xuất hiện hơn 1 lần trong scores, kể cả khi điểm giống nhau. Lạ gồm các mã trong scores mà tickets chưa có.
Mỗi danh sách trong ba danh sách gồm các mã khác nhau, xếp theo bảng chữ cái. Một mã có thể vừa lặp vừa lạ. Cờ sẵn sàng là True đúng khi cả ba danh sách đều rỗng.`,
    'score_join(tickets, scores)', `import pandas as pd
s = pd.Series([i for i, _ in scores], dtype=object)
missing = sorted(set(tickets)-set(s))
repeated = sorted(set(s[s.duplicated()]))
unknown = sorted(set(s)-set(tickets))
return not (missing or repeated or unknown), missing, repeated, unknown`,
    [["['T3','T1','T2'], [('T1',0.4),('T3',0.2),('T3',0.2)]","(False, ['T2'], ['T3'], [])"],["['a','b'], [('b',0.1),('a',0.9)]",'(True, [], [], [])'],["['a'], [('a',0.1),('z',0.5),('z',0.6),('y',0.3)]","(False, [], ['z'], ['y', 'z'])"],["['b','a'], []","(False, ['a', 'b'], [], [])"],["['a'], [('a',0.1),('c',0.2)]","(False, [], [], ['c'])"],['[], []','(True, [], [], [])']],
    [['Equal row counts prove nothing.|Số dòng bằng nhau chưa chứng minh được gì.','not (missing or repeated or unknown)','len(tickets) == len(scores)'],['The same id twice is a problem even with equal scores.|Mã lặp lại vẫn là vấn đề dù điểm bằng nhau.','repeated = sorted(set(s[s.duplicated()]))','repeated = sorted({i for i, _ in scores if len({v for j, v in scores if j == i}) > 1})'],['Look for ids that came from another batch.|Bạn tìm cả các mã đến từ đợt khác.','unknown = sorted(set(s)-set(tickets))','unknown = []']],
    `from collections import Counter
count = Counter(i for i, _ in scores)
missing = sorted(t for t in tickets if count[t] == 0)
repeated = sorted(i for i, n in count.items() if n > 1)
unknown = sorted(i for i in count if i not in tickets)
ready = all(count[t] == 1 for t in tickets) and not unknown and not repeated
return ready, missing, repeated, unknown`,
    'Compare ids, not the number of rows.|Bạn so mã vé, đừng so số dòng.',
    'Three tickets and three scores look fine, but T2 has none and T3 has two. Such a mistake can hide behind a good score because most rows are still right. Run this check after every join and stop the report when it fails.|Ba vé và 3 điểm nhìn thì ổn, nhưng T2 chưa có điểm còn T3 có tới 2. Lỗi kiểu này dễ nấp sau một con số đẹp vì phần lớn các dòng vẫn đúng. Công viên nên chạy phép kiểm này sau mỗi lần ghép và dừng báo cáo khi nó báo hỏng.',pd),
  viet('Which columns help the chess school?|Cột nào giúp được trường cờ?',
    'A chess school predicts who will leave next term. Two teachers bring two sets of columns, and the school wants both judged on the same later pupils, with a fair rule written before the scores appear.|Trường cờ đoán ai sẽ nghỉ ở kỳ sau. Hai thầy mang tới hai bộ cột, và trường muốn chấm cả hai trên cùng những học sinh về sau, theo luật công bằng viết sẵn trước khi thấy điểm.',
    `X is a list of rows of numbers in time order, y holds 0 or 1. options is a nonempty list of (name, columns), where columns is a list of column positions. size is a positive int.
Use TimeSeriesSplit(n_splits=3, test_size=size). For every option and every split, fit make_pipeline(StandardScaler(), LogisticRegression()) on the training rows with only the chosen columns, and compute roc_auc_score on the test rows with the probability of class 1.
Return (sizes, means, winner). sizes lists the three numbers of training rows. means lists the mean of the three AUC values per option, in the order of options. winner is the name of the option with the highest unrounded mean, the earlier option on a tie.
In all test data every training part and every test part contains both classes.|X là danh sách các hàng số theo thứ tự thời gian, y gồm 0 hoặc 1. options là danh sách không rỗng gồm các cặp (tên, các cột), trong đó các cột là danh sách vị trí cột. size là số nguyên dương.
Bạn dùng TimeSeriesSplit(n_splits=3, test_size=size). Với mỗi lựa chọn và mỗi lần chia, học make_pipeline(StandardScaler(), LogisticRegression()) trên các hàng học, chỉ với các cột đã chọn, rồi tính roc_auc_score trên các hàng kiểm bằng xác suất của lớp 1.
Trả tuple (số hàng học, các trung bình, bên thắng). Số hàng học gồm 3 số, mỗi lần chia một số. Các trung bình là trung bình ba giá trị AUC của từng lựa chọn, theo thứ tự của options. Bên thắng là tên lựa chọn có trung bình chưa làm tròn cao nhất, bằng nhau thì lấy lựa chọn đứng trước.
Trong dữ liệu chấm, phần học và phần kiểm nào cũng có đủ cả hai lớp.`,
    'pick_columns(X, y, options, size)', `import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import TimeSeriesSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = np.array(X, float), np.array(y)
folds = list(TimeSeriesSplit(n_splits=3, test_size=size).split(X))
means = []
for _, cols in options:
    A, scores = X[:, cols], []
    for tr, te in folds:
        model = make_pipeline(StandardScaler(), LogisticRegression()).fit(A[tr], y[tr])
        scores.append(roc_auc_score(y[te], model.predict_proba(A[te])[:, 1]))
    means.append(float(np.mean(scores)))
winner = options[means.index(max(means))][0]
return [len(tr) for tr, _ in folds], [round(m, 3) for m in means], winner`,
    [["[[i%5, (i*7)%11] for i in range(40)], [int((i*7)%11 > 5) for i in range(40)], [('visits',[0]),('losses',[1])], 8","([16, 24, 32], [0.446, 1.0], 'losses')"],["[[i%4, i%3] for i in range(30)], [int(i%4 > 1) for i in range(30)], [('b',[0,1]),('a',[0])], 6","([12, 18, 24], [1.0, 1.0], 'b')"],["[[(i*3)%7, i] for i in range(36)], [int((i*3)%7+(i%5) > 5) for i in range(36)], [('day',[1]),('score',[0])], 7","([15, 22, 29], [0.378, 0.917], 'score')"]],
    [['Use the probability of class 1.|Bạn dùng xác suất của lớp 1.','predict_proba(A[te])[:, 1]','predict_proba(A[te])[:, 0]'],['Judge on later pupils, never on the training rows.|Bạn chấm trên học sinh về sau, không chấm trên hàng đã học.','roc_auc_score(y[te], model.predict_proba(A[te])[:, 1])','roc_auc_score(y[tr], model.predict_proba(A[tr])[:, 1])'],['Each option may see only its own columns.|Mỗi lựa chọn chỉ được thấy cột của mình.','A, scores = X[:, cols], []','A, scores = X, []']],
    `import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import TimeSeriesSplit, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
table = pd.DataFrame(X)
cut = TimeSeriesSplit(n_splits=3, test_size=size)
best, means = None, []
for name, cols in options:
    pipe = Pipeline([('scale', StandardScaler()), ('model', LogisticRegression())])
    m = cross_val_score(pipe, table[cols].to_numpy(), y, cv=cut, scoring='roc_auc').mean()
    means.append(round(float(m), 3))
    if best is None or m > best[0]:
        best = m, name
n = len(table)
return [n-3*size, n-2*size, n-size], means, best[1]`,
    'Print the row numbers of each split before fitting.|Bạn in số thứ tự hàng của từng lần chia trước khi học.',
    'Counting losses separates the leavers and counting visits does no better than a coin. Both options were judged on the same pupils, so the comparison is fair. Keep one final group of pupils unseen, and report the winner on it exactly once.|Số trận thua tách được người sắp nghỉ, còn số buổi tới lớp chẳng hơn gì tung đồng xu. Hai lựa chọn được chấm trên cùng các học sinh nên phép so công bằng. Trường nên giữ lại một nhóm cuối chưa ai xem và báo điểm của bên thắng trên nhóm đó đúng một lần.',{...sk,round:'Round only the mean values with round(x, 3) at the end. Return plain Python values.|Bạn chỉ làm tròn các trung bình bằng round(x, 3) ở bước cuối rồi trả giá trị Python thông thường.'})
);
