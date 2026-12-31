import { modun, doc, viet, dai } from './_ml.mjs';

export default modun('ml-0-2-quy-trinh-ml',
  doc('Four hives, four pairs|Bốn tổ ong, bốn cặp so sánh',
    'A beekeeper scores how likely each hive is to swarm. She pairs every hive that swarmed with every hive that stayed. Ranking the swarming hive higher earns 1 point and a tie earns half a point.|Người nuôi ong chấm điểm khả năng chia đàn của từng tổ. Chị ghép mỗi tổ đã chia đàn với mỗi tổ ở lại. Xếp tổ chia đàn cao hơn được 1 điểm, bằng nhau được nửa điểm.',
    `swarmed = [0.8, 0.4]
stayed = [0.4, 0.1]
def pair(a, b):
    return float(a > b) + 0.5*(a == b)`,
    ['pair(0.4, 0.8)','pair(0.4, 0.4)','sum(pair(a, b) for a in swarmed for b in stayed)/4'],['0.0','0.5','0.875'],
    [['A tie is worth half a point.|Hoà được nửa điểm.',1,'0.0'],['Divide the points by all four pairs.|Bạn chia tổng điểm cho cả 4 cặp.',2,'3.5']],
    'Write the four pairs on paper first.|Bạn viết 4 cặp ra giấy trước.',
    'A share of 0.875 is the ROC AUC for these hives. Always giving the same score would earn 0.5. Two swarms are too few to trust it, and the beekeeper still needs to know how many hives she can visit each day.|Tỷ lệ 0,875 chính là ROC AUC của nhóm tổ này. Cho mọi tổ cùng một điểm thì chỉ được 0,5. Hai tổ chia đàn là quá ít để tin, và người nuôi ong còn phải biết mỗi ngày mình thăm được bao nhiêu tổ.'),
  viet('Split by the calendar|Chia theo lịch',
    'A lighthouse keeps a log of nights when the lamp failed. The keeper wants to learn from early nights, choose settings on later ones, and judge the choice on the latest nights.|Ngọn hải đăng ghi lại những đêm đèn bị hỏng. Người gác muốn học từ các đêm đầu, chọn cấu hình trên các đêm sau rồi chấm lựa chọn trên những đêm mới nhất.',
    `rows is a list of (night number, failed), where failed is 0 or 1. Rows may be in any order. first and second are night numbers with first < second.
Nights before first are train. Nights from first up to but not including second are validation. All other nights are test.
Return ([(rows, failures) for train, validation, test in that order], baseline). baseline is the accuracy on test of always predicting the more common label in train, and when both labels are equally common in train, always predict label 0.
baseline is None when train or test is empty.|rows là danh sách cặp (số thứ tự đêm, hỏng), hỏng là 0 hoặc 1. Các dòng có thể xếp lộn xộn. first và second là số thứ tự đêm, first < second.
Đêm trước first thuộc tập học. Đêm từ first đến trước second thuộc tập xác nhận. Các đêm còn lại thuộc tập kiểm.
Trả tuple gồm danh sách 3 cặp (số dòng, số đêm hỏng) theo thứ tự tập học, tập xác nhận, tập kiểm, rồi đến baseline. baseline là tỷ lệ đúng trên tập kiểm khi luôn đoán nhãn nhiều hơn trong tập học, hai nhãn nhiều như nhau thì luôn đoán nhãn 0.
baseline là None khi tập học hoặc tập kiểm rỗng.`,
    'calendar_split(rows, first, second)', `parts = [[], [], []]
for night, failed in rows:
    parts[(night >= first)+(night >= second)].append(failed)
train, valid, test = parts
usual = int(sum(train)*2 > len(train))
baseline = None
if train and test:
    baseline = sum(y == usual for y in test)/len(test)
return [(len(p), sum(p)) for p in parts], baseline`,
    [['[(5,0),(1,0),(2,1),(3,0),(4,1),(6,1),(7,0),(8,0)], 4, 6','([(3, 1), (2, 1), (3, 1)], 0.6666666666666666)'],['[(1,1),(2,1),(3,0),(9,1)], 3, 5','([(2, 2), (1, 0), (1, 1)], 1.0)'],['[(1,1),(2,0),(7,0),(8,1)], 3, 7','([(2, 1), (0, 0), (2, 1)], 0.5)'],['[(4,1),(5,0)], 4, 5','([(0, 0), (1, 1), (1, 0)], None)'],['[(1,1),(2,1),(3,0),(6,0),(7,0),(8,1)], 3, 5','([(2, 2), (1, 0), (3, 1)], 0.3333333333333333)'],['[(1,0),(2,0)], 3, 4','([(2, 0), (0, 0), (0, 0)], None)']],
    [['Night second belongs to test.|Đêm second thuộc tập kiểm.','night >= second','night > second'],['Night first already belongs to validation.|Đêm first đã thuộc tập xác nhận.','night >= first','night > first'],['Learn the usual label from train.|Nhãn phổ biến phải học từ tập học.','sum(train)*2 > len(train)','sum(test)*2 > len(test)']],
    `train = [y for n, y in rows if n < first]
valid = [y for n, y in rows if first <= n < second]
test = [y for n, y in rows if n >= second]
summary = [(len(train), sum(train)), (len(valid), sum(valid)), (len(test), sum(test))]
if not train or not test:
    return summary, None
usual = 1 if train.count(1) > train.count(0) else 0
return summary, test.count(usual)/len(test)`,
    'Decide the part of a row from its night number, not its place in the list.|Bạn xếp dòng theo số đêm, không theo vị trí trong danh sách.',
    'Always saying the lamp will work scores about 0.667 on the latest nights. A model must beat that number on the same nights. The keeper also needs more failures in test before the comparison means much.|Luôn đoán đèn chạy tốt đạt khoảng 0,667 trên các đêm mới nhất. Mô hình phải vượt con số này trên đúng những đêm ấy. Tập kiểm cũng cần thêm đêm hỏng thì phép so mới đáng tin.'),
  viet('Who gets the reminder call?|Gọi nhắc ai trước?',
    'A barber shop can phone only a few customers a day. The owner asks whether the new model finds more no-shows than her old habit of calling whoever booked earliest.|Tiệm cắt tóc mỗi ngày chỉ gọi nhắc được vài khách. Chủ tiệm hỏi mô hình mới có tìm được nhiều người vắng hơn thói quen cũ là gọi người đặt sớm nhất không.',
    `rows is a list of (id, score, days ahead, missed). id is a unique int, score a float, days ahead an int, missed 0 or 1. k is a positive int.
The model calls the k rows with the highest score. The old habit calls the k rows with the most days ahead. In both lists, ties go to the smaller id. If there are fewer than k rows, call all of them.
Return (ids called by the model in calling order, no-shows found by the model, no-shows found by the habit).|rows là danh sách bộ bốn (id, score, số ngày đặt trước, vắng). id là số nguyên không trùng, score là số thực, số ngày đặt trước là int, vắng là 0 hoặc 1. k là số nguyên dương.
Mô hình gọi k dòng có score cao nhất. Thói quen cũ gọi k dòng đặt trước nhiều ngày nhất. Ở cả hai cách, bằng nhau thì gọi id nhỏ hơn trước. Có ít hơn k dòng thì gọi hết.
Trả tuple (danh sách id mô hình gọi theo thứ tự gọi, số người vắng mô hình tìm được, số người vắng thói quen cũ tìm được).`,
    'calls(rows, k)', `def pick(column):
    return sorted(rows, key=lambda r: (-r[column], r[0]))[:k]
model, habit = pick(1), pick(2)
return [r[0] for r in model], sum(r[3] for r in model), sum(r[3] for r in habit)`,
    [['[(4,0.9,2,1),(1,0.3,9,0),(3,0.6,5,1),(2,0.6,9,1)], 2','([4, 2], 2, 1)'],['[(8,0.5,1,0),(7,0.5,1,1),(6,0.2,7,1)], 1','([7], 1, 1)'],['[(5,0.1,3,1),(9,0.4,8,0)], 5','([9, 5], 1, 1)'],['[(3,0.2,1,1),(1,0.2,4,0),(2,0.7,4,1)], 2','([2, 1], 1, 1)'],['[], 3','([], 0, 0)']],
    [['Equal scores go to the smaller id.|Bằng điểm thì gọi id nhỏ hơn trước.','(-r[column], r[0])','(-r[column], -r[0])'],['Call the highest scores first.|Bạn gọi điểm cao nhất trước.','-r[column], r[0]','r[column], r[0]'],['Count no-shows, not calls.|Bạn đếm người vắng, không đếm cuộc gọi.','sum(r[3] for r in habit)','len(habit)']],
    `ordered = sorted(rows)
by_score = sorted(ordered, key=lambda r: r[1], reverse=True)[:k]
by_days = sorted(ordered, key=lambda r: r[2], reverse=True)[:k]
found = [0, 0]
for i, chosen in enumerate((by_score, by_days)):
    for row in chosen:
        found[i] += row[3]
return ([row[0] for row in by_score], *found)`,
    'Both lists must have the same number of calls.|Hai danh sách phải có cùng số cuộc gọi.',
    'With two calls the model finds two no-shows and the habit finds one. That says the list is better, not that a call changes anyone’s mind. The shop should compare a week of calls with a week without them.|Với 2 cuộc gọi, mô hình tìm được 2 người vắng, thói quen cũ tìm được 1. Kết quả này cho biết danh sách tốt hơn, chưa cho biết cuộc gọi có làm khách đổi ý. Tiệm nên so một tuần có gọi với một tuần không gọi.'),
  viet('The canoe rental trial|Đợt thử ở bến thuyền',
    'A canoe rental wants to know which groups will return late. The team tries a logistic regression against a one-line rule, chooses on the middle weeks, then reports once on the latest weeks.|Bến cho thuê thuyền muốn biết nhóm nào sẽ trả trễ. Đội thử hồi quy logistic với một luật chỉ dùng 1 cột, chọn trên các tuần giữa rồi báo cáo đúng một lần trên các tuần mới nhất.',
    `rows is a list of (week, group size, hours booked, late), late is 0 or 1. Week < first is train, first <= week < second is validation, the rest is test. All three parts contain both labels.
Candidate 'rule' uses hours booked itself as the score. Candidate 'model' is make_pipeline(StandardScaler(), LogisticRegression()) fitted on group size and hours booked from train only. Its score is the probability of late = 1.
Measure each candidate with roc_auc_score on validation. Choose the larger value and choose 'rule' on a tie. Do not refit after choosing.
On test, take the k highest scores of the chosen candidate. Equal scores keep the order of rows. k is not larger than the number of test rows.
Return (chosen name, validation AUC of the chosen candidate, its test AUC, late groups among the k, late share of all test rows) with four numbers after the name. Floats are not rounded.|rows là danh sách bộ bốn (tuần, số người, số giờ đặt, trễ), trễ là 0 hoặc 1. Tuần < first là tập học, first <= tuần < second là tập xác nhận, còn lại là tập kiểm. Cả 3 tập đều có đủ 2 nhãn.
Phương án 'rule' lấy luôn số giờ đặt làm điểm. Phương án 'model' là make_pipeline(StandardScaler(), LogisticRegression()), chỉ học từ số người và số giờ đặt của tập học. Điểm của nó là xác suất trễ = 1.
Bạn chấm mỗi phương án bằng roc_auc_score trên tập xác nhận. Chọn giá trị lớn hơn, bằng nhau thì chọn 'rule'. Chọn xong không học lại.
Trên tập kiểm, lấy k điểm cao nhất của phương án đã chọn. Điểm bằng nhau thì giữ thứ tự trong rows. k không vượt quá số dòng tập kiểm.
Trả tuple (tên phương án, AUC xác nhận của nó, AUC trên tập kiểm của nó, số nhóm trễ trong k dòng, tỷ lệ trễ trên cả tập kiểm), sau tên là 4 con số. Các số thực không làm tròn.`,
    'canoe_trial(rows, first, second, k)', `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
train = [r for r in rows if r[0] < first]
valid = [r for r in rows if first <= r[0] < second]
test = [r for r in rows if r[0] >= second]
model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit([r[1:3] for r in train], [r[3] for r in train])
def scores(name, part):
    if name == 'rule':
        return [r[2] for r in part]
    return model.predict_proba([r[1:3] for r in part])[:, 1].tolist()
def auc(name, part):
    return float(roc_auc_score([r[3] for r in part], scores(name, part)))
chosen = 'model' if auc('model', valid) > auc('rule', valid) else 'rule'
risk = scores(chosen, test)
top = sorted(range(len(test)), key=lambda i: -risk[i])[:k]
late = [r[3] for r in test]
return chosen, auc(chosen, valid), auc(chosen, test), sum(late[i] for i in top), sum(late)/len(late)`,
    [['[(1,2,3,0),(1,8,2,1),(2,3,4,0),(2,7,4,1),(3,2,2,0),(3,9,3,1),(4,2,4,0),(4,8,3,1),(5,3,3,0),(5,7,2,1),(6,9,4,1),(6,2,4,0),(7,3,3,0),(7,8,2,0),(8,7,3,1)], 4, 6, 2',"('model', 1.0, 0.8333333333333334, 1, 0.4)"],['[(1,4,1,0),(1,4,2,0),(2,4,6,1),(2,4,7,1),(3,4,2,0),(3,4,6,1),(4,4,1,0),(4,4,8,1),(4,4,3,1)], 3, 4, 1',"('rule', 1.0, 1.0, 1, 0.6666666666666666)"],['[(5,2,5,1),(1,2,3,0),(1,8,2,1),(2,3,4,0),(2,7,4,1),(3,2,4,0),(3,8,3,1),(4,9,1,1),(4,2,6,0)], 3, 4, 2',"('model', 1.0, 1.0, 2, 0.6666666666666666)"],['[(1,2,3,0),(1,8,2,1),(2,3,4,0),(2,7,4,1),(3,2,2,0),(3,9,5,1),(4,9,1,1),(4,2,6,0)], 3, 4, 1',"('rule', 1.0, 0.0, 0, 0.5)"]],
    [['Choose on validation, before opening test.|Bạn chọn trên tập xác nhận, trước khi mở tập kiểm.',"auc('model', valid) > auc('rule', valid)","auc('model', test) > auc('rule', test)"],['A tie keeps the simple rule.|Bằng điểm thì giữ luật đơn giản.',"> auc('rule', valid)",">= auc('rule', valid)"],['The last number covers every test row, not only the k chosen.|Con số cuối tính trên cả tập kiểm, không chỉ k dòng đã chọn.','sum(late)/len(late)','sum(late[i] for i in top)/k']],
    `import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
d = np.array(rows, float)
a, b, c = d[d[:, 0] < first], d[(d[:, 0] >= first) & (d[:, 0] < second)], d[d[:, 0] >= second]
pipe = make_pipeline(StandardScaler(), LogisticRegression()).fit(a[:, 1:3], a[:, 3])
makers = {'rule': lambda p: p[:, 2], 'model': lambda p: pipe.predict_proba(p[:, 1:3])[:, 1]}
valid = {name: roc_auc_score(b[:, 3], f(b)) for name, f in makers.items()}
name = max(valid, key=valid.get)
risk = makers[name](c)
top = np.argsort(-risk, kind='stable')[:k]
return name, float(valid[name]), float(roc_auc_score(c[:, 3], risk)), int(c[top, 3].sum()), float(c[:, 3].mean())`,
    'Write one scoring function and use it on both later parts.|Bạn viết 1 hàm chấm điểm rồi dùng cho cả hai tập sau.',
    'The model is perfect on four validation groups, then drops on test and finds one late group in two visits. The team should report the test number, not the perfect one. More weeks and a cost for each wrong warning are needed before staff rely on the list.|Mô hình đúng tuyệt đối trên 4 nhóm xác nhận, sang tập kiểm thì tụt và chỉ tìm được 1 nhóm trễ trong 2 lượt. Đội phải báo con số trên tập kiểm, không báo con số tuyệt đối. Cần thêm nhiều tuần dữ liệu và chi phí cho mỗi lần nhắc nhầm trước khi nhân viên dựa vào danh sách.',dai)
);
