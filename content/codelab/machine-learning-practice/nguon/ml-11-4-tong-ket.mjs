import { modun, doc, viet, dai } from './_ml.mjs';

export default modun('ml-11-4-tong-ket',
  doc('Explain the list to the captain|Giải thích danh sách cho thuyền trưởng',
    'A houseboat company flags bookings that may be cancelled. The captain asks two plain questions about each threshold: how many calls must we make, and how many cancellations will we catch?|Công ty nhà thuyền đánh dấu các phiếu có thể bị huỷ. Thuyền trưởng hỏi hai câu đơn giản về mỗi ngưỡng: phải gọi bao nhiêu cuộc và bắt được bao nhiêu phiếu huỷ?',
    `scores = [0.9, 0.6, 0.35, 0.3, 0.1]
cancelled = [1, 0, 1, 0, 1]
def report(limit):
    flags = [s >= limit for s in scores]
    found = sum(f and c == 1 for f, c in zip(flags, cancelled))
    return sum(flags), found
right = sum((s >= 0.5) == (c == 1) for s, c in zip(scores, cancelled))`,
    ['report(0.5)','report(0.3)','right/len(scores)'],['(2, 1)','(4, 2)','0.4'],
    [['A score equal to the limit is flagged too.|Điểm bằng đúng ngưỡng cũng được đánh dấu.',1,'(3, 2)'],['Accuracy counts all five bookings.|Độ chính xác tính trên cả 5 phiếu.',2,'0.3333333333333333']],
    'Mark the flags under the scores for each limit.|Bạn đánh dấu cờ dưới từng điểm số cho mỗi ngưỡng.',
    'Lowering the limit doubles the calls and finds one more cancellation, and one with score 0.1 still slips through. Accuracy answers neither question of the captain. Report calls, catches and misses together, on bookings that were not used to choose the limit.|Hạ ngưỡng làm số cuộc gọi tăng gấp đôi và bắt thêm 1 phiếu huỷ, còn phiếu có điểm 0,1 vẫn lọt. Độ chính xác chẳng trả lời câu nào của thuyền trưởng. Bạn hãy báo số cuộc gọi, số bắt được và số bỏ sót cùng nhau, trên các phiếu chưa dùng để chọn ngưỡng.'),
  viet('Ten calls a day|Mỗi ngày mười cuộc gọi',
    'An eye clinic can phone a fixed number of patients per day. The report proudly says that the list finds most missed visits, but on quiet days the nurse calls almost everybody anyway.|Phòng khám mắt mỗi ngày chỉ gọi được một số bệnh nhân nhất định. Báo cáo khoe danh sách tìm được phần lớn ca vắng, trong khi ngày vắng khách thì y tá gọi gần hết mọi người.',
    `rows is a nonempty list of (day, created, id, score, missed), missed is 0 or 1 and all ids are different strings. per_day is a positive int.
For each day call the per_day rows with the highest score. Ties go to the smaller created, then to the id that comes first alphabetically. When a day has fewer rows, call all of them.
Return (calls, found, share, luck). calls is the total number of calls. found is the number of called rows with missed 1. share is found divided by all rows with missed 1, or 0.0 when there are none.
luck is calls divided by the number of rows, the share that random calls would reach on average.|rows là danh sách không rỗng gồm bộ năm (day, created, id, score, missed), missed là 0 hoặc 1 và các id là chuỗi khác nhau. per_day là số nguyên dương.
Mỗi ngày, gọi per_day dòng có score cao nhất. Bằng điểm thì ưu tiên created nhỏ hơn, rồi tới id đứng trước theo bảng chữ cái. Ngày nào có ít dòng hơn thì gọi hết.
Trả tuple (calls, found, share, luck). calls là tổng số cuộc gọi. found là số dòng được gọi có missed bằng 1. share bằng found chia cho số dòng có missed bằng 1, chẳng có dòng nào như vậy thì là 0.0.
luck bằng calls chia cho tổng số dòng, là tỷ lệ mà gọi ngẫu nhiên đạt được tính trung bình.`,
    'call_plan(rows, per_day)', `days = {}
for row in rows:
    days.setdefault(row[0], []).append(row)
called = []
for group in days.values():
    group.sort(key=lambda r: (-r[3], r[1], r[2]))
    called += group[:per_day]
found = sum(r[4] for r in called)
total = sum(r[4] for r in rows)
return len(called), found, found/total if total else 0.0, len(called)/len(rows)`,
    [["[(1,5,'a',0.9,1),(1,3,'b',0.4,0),(1,2,'c',0.4,1),(1,9,'d',0.1,1),(2,1,'e',0.2,0),(3,4,'f',0.7,0),(3,4,'g',0.7,1),(3,8,'h',0.3,0)], 2","(5, 3, 0.75, 0.625)"],["[(1,1,'b',0.5,1),(1,1,'a',0.5,0)], 1","(1, 0, 0.0, 0.5)"],["[(4,1,'x',0.2,0),(5,1,'y',0.1,0)], 3","(2, 0, 0.0, 1.0)"],["[(1,2,'a',0.6,0),(1,1,'z',0.6,1),(1,3,'k',0.8,1)], 2","(2, 2, 1.0, 0.6666666666666666)"],["[(1,1,'a',0.9,1),(1,2,'b',0.8,1),(2,1,'c',0.1,0),(2,2,'d',0.05,1)], 1","(2, 1, 0.3333333333333333, 0.5)"]],
    [['The limit is per day, not for the whole list.|Giới hạn tính theo từng ngày, không tính cho cả danh sách.','days.setdefault(row[0], [])','days.setdefault(0, [])'],['Older bookings go first on a tie.|Bằng điểm thì phiếu tạo trước được gọi trước.','(-r[3], r[1], r[2])','(-r[3], r[2])'],['Compare found with every missed visit.|Bạn so số tìm được với mọi ca vắng.','found/total if total else 0.0','found/len(called)']],
    `import pandas as pd
df = pd.DataFrame(rows, columns=['day', 'created', 'id', 'score', 'missed'])
order = df.sort_values(['day', 'score', 'created', 'id'], ascending=[True, False, True, True])
called = order[order.groupby('day').cumcount() < per_day]
found, total = int(called['missed'].sum()), int(df['missed'].sum())
return len(called), found, found/total if total else 0.0, len(called)/len(df)`,
    'Make one ordered list for every day.|Bạn lập một danh sách có thứ tự cho mỗi ngày.',
    'The list finds 75 percent of the missed visits, and random calling would reach about 62.5 percent with the same effort. The gap is the real value of the model. The clinic should also ask whether a phone call changes anything, which only a careful trial can show.|Danh sách tìm được 75% số ca vắng, còn gọi ngẫu nhiên với cùng công sức đạt khoảng 62,5%. Phần chênh mới là giá trị thật của mô hình. Phòng khám cũng nên hỏi cuộc gọi có thay đổi được gì không, điều đó chỉ một đợt thử cẩn thận mới cho biết.'),
  viet('The tool library’s final report|Báo cáo cuối của thư viện dụng cụ',
    'A tool library lends drills and ladders. It wants to remind the borrowers most likely to return late. You build the whole path: features from the past, a split by time, a simple rule beside a model, one choice, and one final report.|Thư viện dụng cụ cho mượn khoan và thang. Nơi này muốn nhắc trước những người dễ trả trễ nhất. Bạn dựng trọn đường đi: đặc trưng lấy từ quá khứ, chia theo thời gian, một luật đơn giản đứng cạnh mô hình, một lần chọn và một báo cáo cuối.',
    `rows is a list of (day, member, length, late) sorted by day, late is 0 or 1. Days may repeat.
For each row, past means the rows of the same member with a strictly smaller day. Its three features are [late rows in past/(number of past rows + 1), 1 if past is empty else 0, length].
Split: train has day < dev_day, dev has dev_day <= day < test_day, test has day >= test_day. All three parts contain both classes.
'rule' scores a row with its first feature. 'model' is make_pipeline(StandardScaler(), LogisticRegression()) fitted on the features of train, and its score is the probability of class 1.
Compute roc_auc_score of both on dev. Choose 'model' only when its AUC is strictly higher, otherwise 'rule'. If the model is chosen, fit a new pipeline on train and dev together.
On test, remind the k rows with the highest score, equal scores keep the order of rows. k is between 1 and the length of test.
Return (chosen name, rule AUC on dev, model AUC on dev, late rows reminded in test, late rows missed in test).|rows là danh sách bộ bốn (day, member, length, late) đã xếp theo ngày, late là 0 hoặc 1. Ngày có thể trùng nhau.
Với mỗi dòng, quá khứ là các dòng của cùng người mượn có ngày nhỏ hơn hẳn. Ba đặc trưng của dòng là [số lần trễ trong quá khứ/(số dòng quá khứ + 1), 1 nếu quá khứ rỗng, ngược lại 0, length].
Cách chia: phần học có day < dev_day, phần chọn có dev_day <= day < test_day, phần cuối có day >= test_day. Cả ba phần đều có đủ hai lớp.
'rule' chấm mỗi dòng bằng đặc trưng đầu tiên. 'model' là make_pipeline(StandardScaler(), LogisticRegression()) học trên đặc trưng của phần học, điểm là xác suất của lớp 1.
Tính roc_auc_score của cả hai trên phần chọn. Chỉ chọn 'model' khi AUC của nó cao hơn hẳn, còn lại chọn 'rule'. Nếu chọn mô hình, học một pipeline mới trên phần học và phần chọn gộp lại.
Ở phần cuối, nhắc k dòng có điểm cao nhất, bằng điểm thì giữ thứ tự trong rows. k từ 1 tới số dòng của phần cuối.
Trả tuple (tên đã chọn, AUC của luật trên phần chọn, AUC của mô hình trên phần chọn, số ca trễ được nhắc ở phần cuối, số ca trễ bị bỏ sót ở phần cuối).`,
    'tool_report(rows, dev_day, test_day, k)', `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
def features(row):
    past = [r[3] for r in rows if r[1] == row[1] and r[0] < row[0]]
    return [sum(past)/(len(past)+1), int(not past), row[2]]
def fit(part):
    pipe = make_pipeline(StandardScaler(), LogisticRegression())
    return pipe.fit([features(r) for r in part], [r[3] for r in part])
def rule(part):
    return [features(r)[0] for r in part]
def score(model, part):
    return model.predict_proba([features(r) for r in part])[:, 1].tolist()
train = [r for r in rows if r[0] < dev_day]
dev = [r for r in rows if dev_day <= r[0] < test_day]
test = [r for r in rows if r[0] >= test_day]
y = [r[3] for r in dev]
a = float(roc_auc_score(y, rule(dev)))
b = float(roc_auc_score(y, score(fit(train), dev)))
chosen = 'model' if b > a else 'rule'
s = score(fit(train+dev), test) if b > a else rule(test)
order = sorted(range(len(test)), key=lambda i: -s[i])
caught = sum(test[i][3] for i in order[:k])
return chosen, round(a, 3), round(b, 3), caught, sum(r[3] for r in test)-caught`,
    [["[(d, 'ABCDE'[d%5], 1+(d*3)%7, int((d*3)%7 > 3 or d%5 == 0)) for d in range(70)], 35, 52, 6","('model', 0.629, 0.909, 6, 2)"],["[(d//2, 'ABCD'[d%4], 1+(d*5)%3, int(d%4 == 1 or d%13 == 0)) for d in range(60)], 14, 22, 5","('rule', 0.818, 0.8, 4, 1)"],["[(d, 'PQR'[d%3], (d*4)%9, int(d%3 == 2 and d%4 > 0 or (d*4)%9 == 8)) for d in range(64)], 30, 46, 7","('model', 0.846, 0.923, 6, 0)"]],
    [['Today’s own result is not part of the past.|Kết quả của chính hôm nay không thuộc quá khứ.','r[0] < row[0]]','r[0] <= row[0]]'],['Choose on dev, then open test once.|Bạn chọn trên phần chọn rồi mới mở phần cuối một lần.',"b > a else 'rule'","b >= 0 else 'rule'"],['Remind the highest scores first.|Bạn nhắc người có điểm cao nhất trước.','key=lambda i: -s[i]','key=lambda i: s[i]']],
    `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
df = pd.DataFrame(rows, columns=['day', 'member', 'length', 'late'])
daily = df.groupby(['member', 'day'])['late'].agg(['sum', 'size'])
before = daily.groupby(level='member').cumsum()-daily
df = df.join(before, on=['member', 'day'])
df['rate'] = df['sum']/(df['size']+1)
df['new'] = (df['size'] == 0).astype(int)
cols = ['rate', 'new', 'length']
def model(part):
    return make_pipeline(StandardScaler(), LogisticRegression()).fit(part[cols].to_numpy(float), part['late'])
train, dev, test = df[df.day < dev_day], df[(df.day >= dev_day) & (df.day < test_day)], df[df.day >= test_day]
a = roc_auc_score(dev['late'], dev['rate'])
b = roc_auc_score(dev['late'], model(train).predict_proba(dev[cols].to_numpy(float))[:, 1])
if b > a:
    s = model(df[df.day < test_day]).predict_proba(test[cols].to_numpy(float))[:, 1]
else:
    s = test['rate'].to_numpy()
top = np.argsort(-s, kind='stable')[:k]
caught = int(test['late'].to_numpy()[top].sum())
return 'model' if b > a else 'rule', round(float(a), 3), round(float(b), 3), caught, int(test['late'].sum())-caught`,
    'Build and check the features of one member before anything else.|Bạn dựng và kiểm đặc trưng của một người mượn trước mọi việc khác.',
    'The report shows the choice, both scores, and what the reminders would have caught and missed. That is enough for an honest meeting, not for a launch. Before that, check that late returns were really recorded by the next loan, watch new members, and test whether a reminder changes behaviour.|Báo cáo cho thấy lựa chọn, cả hai điểm số, số ca trễ được nhắc và số ca bị sót. Chừng đó đủ cho một buổi họp trung thực, chưa đủ để đưa vào chạy. Trước đó, bạn cần kiểm ca trễ đã được ghi trước lần mượn kế tiếp hay chưa, để ý người mượn mới, và thử xem lời nhắc có đổi được thói quen không.',{...dai,round:'Round only the two AUC values with round(x, 3) at the very end. Return plain Python values.|Bạn chỉ làm tròn hai giá trị AUC bằng round(x, 3) ở bước cuối rồi trả giá trị Python thông thường.'})
);
