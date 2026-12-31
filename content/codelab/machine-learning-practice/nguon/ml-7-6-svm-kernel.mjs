import { modun, doc, viet, sk, dai } from './_ml.mjs';

export default modun('ml-7-6-svm-kernel',
  doc('The price of crossing a margin|Cái giá của việc lấn lề',
    'A fabric sorter uses a signed score. With labels −1 and 1, a point incurs a margin violation of max(0,1−label·score), charged at C per unit. A positive score puts the point on the positive side.|Máy phân loại vải dùng điểm có dấu. Với nhãn −1 và 1, mỗi điểm lấn lề max(0,1−nhãn·điểm) và chịu phạt C cho mỗi đơn vị. Điểm dương nằm về phía lớp dương.',
    `items = [(1,0.5),(-1,0.5),(-1,-2)]
def cost(c):
    return c*sum(max(0,1-y*s) for y,s in items)`,
    ['cost(1)','cost(3)','sum(y*s<0 for y,s in items)'],['2.0','6.0','1'],
    [['Count correct points inside the margin too.|Bạn tính cả điểm đúng nằm trong lề.',0,'1.5'],['Only a wrong sign is a classification error.|Chỉ sai dấu mới là lỗi phân loại ở đây.',2,'2']],
    'A correct sign can still fall short of the margin.|Đúng dấu vẫn có thể chưa ra khỏi lề.',
    'Two points incur a penalty but only one is misclassified. The sorter needs separate validation before choosing C. Check whether fewer violations improve the error rate on new fabrics.|Có 2 điểm chịu phạt nhưng chỉ 1 điểm phân loại sai. Xưởng cần tập xác nhận riêng để chọn C. Đội nên kiểm xem giảm vi phạm có giúp giảm lỗi trên vải mới không.'),
  viet('A score from support vectors|Tính điểm từ vector hỗ trợ',
    'A harbour sensor identifies unusual echoes. The engineer has the support vectors and signed coefficients from an RBF model and wants to reproduce the score without building new features.|Cảm biến ở cảng nhận diện tiếng vọng bất thường. Kỹ sư có các vector hỗ trợ và hệ số có dấu của mô hình RBF, muốn tính lại điểm mà không cần tạo cột mới.',
    'Support lists (x,y,signed coefficient) in standardised coordinates. Query is a pair (u,v) on that scale. With positive gamma, use K=exp(−gamma·((x−u)²+(y−v)²)). Return the float intercept plus the sum of coefficient times K. Empty support gives the intercept as float.|support gồm bộ ba x, y và hệ số có dấu trên thang chuẩn hoá. query là cặp u, v cùng thang. Với gamma dương, dùng K=exp(−gamma·((x−u)²+(y−v)²)). Trả điểm kiểu float bằng intercept cộng tổng các tích hệ số với K. support rỗng trả intercept kiểu float.',
    'echo(support, query, gamma, intercept)', `from math import exp
u,v = query
return float(intercept+sum(w*exp(-gamma*((x-u)**2+(y-v)**2)) for x,y,w in support))`,
    [['[(0,0,2),(1,0,-1)], (0,0), 1, -1','0.6321205588285577'],['[(3,4,1)], (0,0), 0.2, 0','0.006737946999085467'],['[(1,1,2),(1,1,-2)], (1,1), 3, 0.5','0.5'],['[], (1,2), 1, 2','2.0']],
    [['Use squared distance.|Bạn dùng bình phương khoảng cách.','((x-u)**2+(y-v)**2)','((x-u)**2+(y-v)**2)**0.5'],['Preserve signed coefficients.|Bạn giữ dấu hệ số.','w*exp','abs(w)*exp']],
    `from math import dist,exp
score = float(intercept)
for x,y,w in support:
    d = dist(query,(x,y))
    score += w*exp(-d*d*gamma)
return score`,
    'A support vector at the query has similarity 1.|Vector hỗ trợ trùng điểm hỏi có độ giống bằng 1.',
    'The nearer echo contributes 2 and the other subtracts about 0.368. The harbour cannot treat the score as a probability. It needs labelled echoes and a tested alert threshold.|Tiếng vọng gần góp 2 điểm, tiếng còn lại trừ khoảng 0,368. Cảng chưa thể đọc điểm này thành xác suất. Đội cần tiếng vọng đã gắn nhãn và ngưỡng báo động đã thử.'),
  viet('Opposite corners|Hai góc đối diện',
    'A robot sorts pieces by two readings. Opposite corners share a label, so a straight line cannot separate all four corners. The team checks the RBF option on a new set of pieces.|Robot phân loại chi tiết theo 2 số đo. Hai góc đối diện cùng nhãn nên một đường thẳng khó tách đủ 4 góc. Đội kiểm phương án RBF trên một lô chi tiết mới.',
    'Train lists (x,y,label) with both binary labels unless empty. New lists (x,y). Fit StandardScaler and SVC with kernel="rbf", C=10 and gamma=0.5 as a pipeline. Return (list of predicted integer labels, bool that every decision_function score is positive for label 1 and negative for label 0). Empty train gives None, empty new gives ([],True).|train gồm bộ ba x, y và nhãn 0 hoặc 1, có đủ hai lớp nếu có dữ liệu. new gồm cặp x, y. Bạn học pipeline StandardScaler và SVC với kernel="rbf", C=10 và gamma=0.5. Trả tuple danh sách nhãn dự báo kiểu int và cờ bool báo mọi điểm decision_function đều dương cho nhãn 1, âm cho nhãn 0. train rỗng trả None, new rỗng trả ([],True).',
    'corners(train, new)', `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
if not train:
    return None
if not new:
    return [],True
m = make_pipeline(StandardScaler(),SVC(kernel='rbf',C=10,gamma=0.5))
m.fit([r[:2] for r in train],[r[2] for r in train])
pred = m.predict(new).tolist()
scores = m.decision_function(new)
return pred, all((2*y-1)*s>0 for y,s in zip(pred,scores))`,
    [['[(9,-10,1),(11,10,1),(9,10,0),(11,-10,0)], [(11,9),(9,9),(11,-9)]','([1, 0, 0], True)'],['[(-1,-1,0),(1,1,0),(-1,1,1),(1,-1,1)], [(1,1),(-1,1)]','([0, 1], True)'],['[(-1,0,0),(1,0,1)], []','([], True)'],['[], []','None']],
    [['A straight boundary cannot split the corners.|Đường thẳng không tách được các góc.','kernel=\'rbf\'',"kernel='linear'"],['Use the training scale for new pieces.|Bạn dùng thang đo tập học cho chi tiết mới.','m.predict(new)','m[-1].predict(new)']],
    `from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
if not train:
    return None
if not new:
    return [],True
x,y,t = zip(*train)
scale = StandardScaler()
svc = SVC(C=10,gamma=0.5).fit(scale.fit_transform(list(zip(x,y))),t)
points = scale.transform(new)
labels = svc.predict(points).tolist()
return labels, all(s>0 if label else s<0 for s,label in zip(svc.decision_function(points).tolist(),labels))`,
    'The scale belongs to the training batch.|Thang đo phải lấy từ lô học.',
    'The RBF model follows the alternating labels near the corners. The team needs more pieces before turning on automatic sorting. Test the region between the corners and watch the number of support vectors.|Mô hình RBF theo được nhãn xen kẽ gần các góc. Đội cần thêm chi tiết trước khi bật phân loại tự động. Kỹ sư nên kiểm vùng giữa các góc và theo dõi số vector hỗ trợ.',sk),
  viet('A final trial at the repair depot|Đợt kiểm cuối ở xưởng bảo trì',
    'A depot flags pumps for inspection. The team will compare two SVM settings on a rehearsal batch, freeze the choice, then report the cost of false alarms and missed failures on the final batch.|Xưởng bảo trì chọn máy bơm cần kiểm tra. Đội sẽ so hai cấu hình SVM trên đợt diễn tập, chốt lựa chọn rồi báo chi phí báo nhầm và bỏ sót trên đợt cuối.',
    'Each list contains (two numeric readings x,y, failure flag 0 or 1). Nonempty train has both labels. Return None if any list is empty. Fit a StandardScaler and SVC pipeline on train for each setting, using class_weight="balanced". Setting 0 is linear with C=1. Setting 1 uses RBF with C=10 and gamma=0.5. Flag decision_function scores above 0.25. Minimise validation cost FP + 4·FN, breaking ties by lower setting number. Return (chosen setting, validation cost, test TN, FP, FN, TP, test cost, test recall) as seven ints and a float. TN and TP count correct negatives and positives. FP counts false alerts, FN missed failures. Recall is TP/(TP+FN), or None when there are no test failures.|Mỗi danh sách gồm bộ ba số đo x, y và cờ lỗi 0 hoặc 1. train có đủ 2 nhãn nếu có dữ liệu. Một danh sách rỗng trả None. Với mỗi cấu hình, bạn học pipeline StandardScaler và SVC trên train, dùng class_weight="balanced". Cấu hình 0 dùng kernel tuyến tính với C=1. Cấu hình 1 dùng RBF với C=10 và gamma=0.5. Báo khi điểm decision_function vượt 0,25. Chọn chi phí FP + 4·FN thấp nhất trên valid, hoà thì lấy số cấu hình nhỏ hơn. Trả tuple số cấu hình, chi phí valid, TN, FP, FN, TP trên test, chi phí test và recall test, gồm 7 int rồi 1 float. TN và TP đếm âm đúng và dương đúng, FP đếm báo nhầm, FN đếm bỏ sót. Recall bằng TP/(TP+FN), thiếu máy lỗi trên test thì trả None cho recall.',
    'pumps(train, valid, test)', `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import confusion_matrix
if not train or not valid or not test:
    return None
def fit(est):
    return make_pipeline(StandardScaler(),est).fit([r[:2] for r in train],[r[2] for r in train])
models = [fit(SVC(kernel='linear',C=1,class_weight='balanced')),
          fit(SVC(kernel='rbf',C=10,gamma=0.5,class_weight='balanced'))]
def report(m,rows):
    scores = m.decision_function([r[:2] for r in rows])
    truth = [r[2] for r in rows]
    tn,fp,fn,tp = confusion_matrix(truth,scores>0.25,labels=[0,1]).ravel().tolist()
    return tn,fp,fn,tp,fp+4*fn
costs = [report(m,valid)[-1] for m in models]
chosen = costs.index(min(costs))
tn,fp,fn,tp,cost = report(models[chosen],test)
return chosen,costs[chosen],tn,fp,fn,tp,cost,tp/(tp+fn) if tp+fn else None`,
    [['[(-1,-1,1),(1,1,1),(-1,1,0),(1,-1,0)], [(1,1,1),(1,-1,0)], [(1,1,1),(1,-1,1),(-1,1,0),(-1,-1,0),(-1,1,1),(-1,1,1)]','(1, 0, 1, 1, 3, 1, 13, 0.25)'],['[(-2,0,0),(-1,0,0),(1,0,1),(2,0,1)], [(2,0,1)], [(-2,0,0),(1,0,0)]','(0, 0, 1, 1, 0, 0, 1, None)'],['[(-2,0,0),(-1,0,0),(1,0,1),(2,0,1)], [(2,0,1)], [(2,0,1),(-1,0,1),(-2,0,1)]','(0, 0, 0, 0, 2, 1, 8, 0.3333333333333333)'],['[(-1,-1,1),(1,1,1),(-1,1,0),(1,-1,0)], [(1,1,1)], [(1,1,0),(-1,-1,0)]','(1, 0, 0, 2, 0, 0, 2, None)'],['[], [], []','None']],
    [['Choose before opening the final batch.|Bạn chọn trước khi mở đợt cuối.','report(m,valid)','report(m,test)'],['Recall counts actual failures.|Bạn tính recall trên số máy lỗi thật.','tp/(tp+fn) if tp+fn','tp/(tp+fp) if tp+fp']],
    `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
if not (train and valid and test):
    return None
x,y,t = zip(*train)
def build(**args):
    pipe = Pipeline([('scale',StandardScaler()),('svc',SVC(class_weight='balanced',**args))])
    return pipe.fit(list(zip(x,y)),t)
fits = [build(kernel='linear'),build(C=10,gamma=0.5)]
def count(model,rows):
    a,b,labels = zip(*rows)
    scores = model.decision_function(list(zip(a,b)))
    cells = [0]*4
    for y,s in zip(labels,scores):
        cells[2*y+int(s>0.25)] += 1
    return cells,cells[1]+4*cells[2]
loss = [count(m,valid)[1] for m in fits]
i = int(loss[1]<loss[0])
cells,price = count(fits[i],test)
failures = sum(cells[2:])
return i,loss[i],*cells,price,cells[3]/failures if failures else None`,
    'Keep the class totals fixed when comparing settings.|Bạn giữ nguyên số máy mỗi lớp khi so cấu hình.',
    'The curved boundary wins the rehearsal, then misses three of four failures. The depot should keep manual checks for now. It needs more failures and an acceptable miss rate before deployment.|Biên cong thắng ở đợt diễn tập nhưng bỏ sót 3 trong 4 máy lỗi ở đợt cuối. Xưởng nên giữ bước kiểm thủ công. Đội cần thêm ca lỗi và mức bỏ sót chấp nhận được trước khi triển khai.',dai)
);
