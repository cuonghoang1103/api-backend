import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-7-1-logistic-regression',
  doc('The chance of a leak|Xác suất rò nước',
    'A pipe monitor turns a score z into a leak probability with the sigmoid 1/(1+exp(−z)). The operator can change the alert threshold without training again. For an actual leak the log loss is −log(p), using the natural log.|Bộ theo dõi đường ống đổi điểm z thành xác suất rò nước bằng sigmoid 1/(1+exp(−z)). Người trực có thể đổi ngưỡng báo động mà không cần học lại. Khi thật sự có rò nước, log loss bằng −log(p) với log tự nhiên.',
    `from math import exp, log
def p(z):
    return 1/(1+exp(-z))`,
    ['p(0)','round(p(-2),3)','round(-log(p(-1)),3)'],['0.5','0.119','1.313'],
    [['Zero score means equal odds.|Điểm 0 ứng với hai khả năng ngang nhau.',0,'0.0'],['Check the minus sign.|Bạn xem lại dấu âm.',1,'0.881'],['Use the probability of the true class.|Bạn lấy xác suất của lớp thật.',2,'0.313']],
    'Compute the leak probability before taking the log.|Bạn tính xác suất rò trước khi lấy log.',
    'A score of −1 gives a leak probability near 0.269 and a loss of 1.313. The operator needs a separate trial before enabling alerts. Check whether predicted risks match observed leak rates.|Điểm −1 cho xác suất rò khoảng 0,269 và mức phạt 1,313. Người trực cần thử riêng trước khi bật báo động. Đội nên đối chiếu xác suất dự báo với tỷ lệ rò thực tế.'),
  viet('The first inspection|Kiểm tra chiếc máy nào trước?',
    'A workshop ranks motors by the chance of a fault. The mechanic wants to see which readings increase the risk score and whether the model ranks two new motors in the expected order.|Xưởng xếp động cơ theo nguy cơ hỏng. Thợ muốn biết số đo nào làm điểm rủi ro tăng và máy xếp hai động cơ mới theo thứ tự nào.',
    'Train lists (temperature in °C, fault flag 0 or 1), with both labels if nonempty. Pair contains two temperatures. Fit StandardScaler and default LogisticRegression as a pipeline on the training temperature column. Return (positive slope, first probability larger, both probabilities between 0 and 1 exclusive) as bools. Use predict_proba for class 1. Empty train or pair gives None. Compare before rounding.|train gồm cặp nhiệt độ °C và cờ lỗi 0 hoặc 1, đủ hai nhãn nếu có dữ liệu. pair gồm 2 nhiệt độ. Bạn học pipeline StandardScaler và LogisticRegression mặc định trên cột nhiệt độ tập học. Trả tuple 3 bool báo hệ số dốc dương, xác suất đầu lớn hơn xác suất sau và cả hai xác suất nằm hẳn giữa 0 và 1. Dùng predict_proba cho lớp 1, so trước khi làm tròn. train hoặc pair rỗng trả None.',
    'motor(train, pair)', `from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
if not train or not pair:
    return None
pipe = make_pipeline(StandardScaler(),LogisticRegression())
pipe.fit([[x] for x,y in train],[y for x,y in train])
a,b = pipe.predict_proba([[t] for t in pair])[:,1]
return bool(pipe[-1].coef_[0,0]>0), bool(a>b), bool(0<a<1 and 0<b<1)`,
    [['[(10,0),(20,0),(30,1),(40,1)], [35,15]','(True, True, True)'],['[(10,1),(20,1),(30,0),(40,0)], [35,15]','(False, False, True)'],['[(1,0),(2,1)], [1,2]','(True, False, True)'],['[], []','None']],
    [['Read the probability for faults.|Bạn đọc xác suất lỗi.','[:,1]','[:,0]'],['Use probabilities for ranking.|Bạn dùng xác suất để xếp hạng.','pipe.predict_proba([[t] for t in pair])[:,1]','pipe.predict([[t] for t in pair])']],
    `from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
if not pair or not train:
    return None
x,y = zip(*train)
scale = StandardScaler()
m = LogisticRegression().fit(scale.fit_transform(list(zip(x))),y)
probs = m.predict_proba(scale.transform(list(zip(pair)))).tolist()
p,q = [r[list(m.classes_).index(1)] for r in probs]
return bool(m.coef_.item()>0), p>q, min(p,q)>0 and max(p,q)<1`,
    'Check the label order before reading a probability column.|Bạn kiểm thứ tự nhãn trước khi lấy cột xác suất.',
    'The warmer motor ranks first in this sample. That order alone cannot justify automatic shutdown. Check the loss on labelled motors and the cost of stopping a healthy one.|Trong mẫu này, động cơ nóng hơn đứng đầu. Thứ tự ấy chưa đủ để tự động ngắt máy. Xưởng cần đo lỗi trên máy đã có nhãn và tính chi phí dừng nhầm máy tốt.',sk),
  viet('Routing a repair request|Chuyển yêu cầu về đúng tổ',
    'A repair desk routes requests to three teams. A developer assumed the probability columns followed the order in which the teams first appeared.|Quầy sửa đồ chuyển yêu cầu cho 3 tổ. Người viết chương trình tưởng thứ tự cột xác suất trùng thứ tự các tổ xuất hiện lần đầu.',
    'Train lists (two numeric readings, written as x,y, and a string team). Each of three teams has training examples unless train is empty. New lists pairs of readings. Fit default LogisticRegression with StandardScaler in a pipeline. Return a list of (team string with largest probability, bool that the three probabilities sum to within 0.00001 of 1). Use classes_ for column order, choosing the first column on a tie. Either list empty gives [].|train gồm bộ ba số đo x, y và tên tổ kiểu str, có đủ 3 tổ nếu có dữ liệu. new gồm các cặp số đo. Bạn học pipeline StandardScaler và LogisticRegression mặc định. Trả danh sách cặp tên tổ có xác suất lớn nhất và cờ bool báo tổng 3 xác suất lệch 1 tối đa 0,00001. Dùng classes_ để đọc thứ tự cột, chọn cột đầu khi hoà. Một bên rỗng trả [].',
    'route(train, new)', `from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
if not train or not new:
    return []
m = make_pipeline(StandardScaler(),LogisticRegression())
m.fit([r[:2] for r in train],[r[2] for r in train])
labels = m.classes_.tolist()
return [(labels[row.argmax()],bool(abs(sum(row)-1)<=0.00001)) for row in m.predict_proba(new)]`,
    [["[(0,0,'z'),(8,0,'a'),(0,8,'b')], [(8,0),(0,8),(0,0)]","[('a', True), ('b', True), ('z', True)]"],["[(1,1,'c'),(1,7,'a'),(7,1,'b')], [(1,1),(1,7)]","[('c', True), ('a', True)]"],["[(1,1,'a'),(1,7,'c'),(7,1,'b')], [(7,1)]","[('b', True)]"],['[], []','[]']],
    [['Read the learned class order.|Bạn đọc thứ tự lớp đã học.','m.classes_.tolist()','list(dict.fromkeys(r[2] for r in train))'],['Use the largest probability.|Bạn chọn xác suất lớn nhất.','row.argmax()','row.argmin()']],
    `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
if not (train and new):
    return []
a,b,y = zip(*train)
pipe = Pipeline([('scale',StandardScaler()),('classify',LogisticRegression())])
pipe.fit(list(zip(a,b)),y)
out = []
for r in pipe.predict_proba(new).tolist():
    out.append((str(pipe[-1].classes_[r.index(max(r))]),abs(1-sum(r))<=1e-5))
return out`,
    'The first training row need not name the first output column.|Dòng học đầu tiên có thể mang tên khác cột đầu ra đầu tiên.',
    'The three probes return a, b and z. Correct routing of familiar examples cannot justify deployment. The desk needs a confusion matrix on later requests for each team.|Ba mẫu thử lần lượt về tổ a, b và z. Chuyển đúng những mẫu quen chưa đủ để đưa máy vào dùng. Quầy cần ma trận nhầm lẫn trên các yêu cầu mới cho từng tổ.',sk)
);
