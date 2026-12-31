import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-10-6-calibration',
  doc('A forecast for the orchard|Dự báo cho vườn cây',
    'A grower sees the same frost probability for four plots. A 1 marks frost. The sum of probabilities is the expected count if the forecasts are calibrated. Brier score is the mean squared difference between each probability and its flag.|Chủ vườn thấy cùng xác suất sương giá cho 4 khoảnh đất. Nhãn 1 là có sương giá. Nếu xác suất được hiệu chỉnh tốt thì tổng xác suất cho số khoảnh kỳ vọng. Điểm Brier là trung bình bình phương chênh lệch giữa từng xác suất và nhãn.',
    `p = 0.75
flags = [1,0,1,0]`,
    ['p*len(flags)','sum(flags)/len(flags)','sum((p-y)**2 for y in flags)/len(flags)'],['3.0','0.5','0.3125'],
    [['Separate the expected count from the observed count.|Bạn tách số kỳ vọng khỏi số thực tế.',0,'2.0'],['Square each error before averaging.|Bạn bình phương từng lỗi trước khi lấy trung bình.',2,'0.0625']],
    'One frost-free plot cannot settle whether the forecast is reliable.|Một khoảnh đất thiếu sương giá chưa đủ để phán xét dự báo.',
    'The forecast expects three frosty plots but only two had frost. The grower needs more nights before relying on this estimate. Compare Brier scores with a constant historical rate.|Dự báo kỳ vọng 3 khoảnh có sương giá nhưng thực tế chỉ có 2. Chủ vườn cần thêm nhiều đêm trước khi tin vào ước lượng này. Đội nên so điểm Brier với cách dùng tỷ lệ lịch sử cố định.'),
  viet('Check each probability band|Kiểm từng khoảng xác suất',
    'A bike shed predicts which locks will jam. The technician wants to know whether high scores are too confident and how many locks support each comparison.|Nhà xe dự báo ổ khoá nào sẽ kẹt. Kỹ thuật viên muốn biết điểm cao có quá tự tin không và mỗi phép so dựa trên bao nhiêu ổ.',
    'Rows list (probability from 0 to 1, jam flag 0 or 1). Use calibration_curve with n_bins=4, strategy="uniform". The bins are [0,0.25], (0.25,0.5], (0.5,0.75], (0.75,1]. Skip empty bins. Return a list of (count int, mean forecast float, observed fraction float) in increasing bin order. Empty gives [].|rows gồm xác suất từ 0 đến 1 và cờ kẹt 0 hoặc 1. Dùng calibration_curve với n_bins=4, strategy="uniform". Các khoảng lần lượt là từ 0 đến 0,25, trên 0,25 đến 0,5, trên 0,5 đến 0,75 và trên 0,75 đến 1, đều lấy đầu mút bên phải. Bỏ khoảng rỗng. Trả danh sách tuple số ổ kiểu int, dự báo trung bình và tỷ lệ thực tế kiểu float theo thứ tự khoảng tăng dần. Rỗng trả [].',
    'bands(rows)', `from sklearn.calibration import calibration_curve
if not rows:
    return []
p,y = zip(*rows)
actual,forecast = calibration_curve(y,p,n_bins=4,strategy='uniform')
counts = [sum((v>lo or lo==0) and v<=lo+0.25 for v in p) for lo in (0,0.25,0.5,0.75)]
return [(n,round(f,3),round(a,3)) for n,f,a in zip((n for n in counts if n),forecast.tolist(),actual.tolist())]`,
    [['[(0.9,0),(0.1,1),(0.2,0),(0.8,1)]','[(2, 0.15, 0.5), (2, 0.85, 0.5)]'],['[(0,0),(1,1),(0.4,1)]','[(1, 0.0, 0.0), (1, 0.4, 1.0), (1, 1.0, 1.0)]'],['[(0.68,1),(0.6,1)]','[(2, 0.64, 1.0)]'],['[]','[]']],
    [['Keep forecast and observation in order.|Bạn kiểm thứ tự dự báo và thực tế.','forecast.tolist(),actual.tolist()','actual.tolist(),forecast.tolist()'],['Match counts to nonempty bands.|Bạn ghép số đếm với các khoảng có dữ liệu.','(n for n in counts if n)','counts']],
    `from math import ceil
from statistics import fmean
out = []
for i in range(4):
    group = [(p,y) for p,y in rows if max(0,ceil(4*p)-1)==i]
    if group:
        pred,truth = zip(*group)
        out.append((len(group),round(fmean(pred),3),round(fmean(truth),3)))
return out`,
    'Read the two arrays returned by calibration_curve in their documented order.|Bạn xem thứ tự hai mảng mà calibration_curve trả về.',
    'The high band predicts 0.85 but only half its locks jam. The shed needs more observations before changing the maintenance plan. Check the counts by lock type and compare a constant forecast.|Khoảng cao dự báo 0,85 nhưng chỉ nửa số ổ bị kẹt. Nhà xe cần thêm quan sát trước khi đổi lịch bảo trì. Đội nên xem số ổ theo từng loại và so với dự báo cố định.',{...sk,...tron}),
  viet('Keep the tree frozen|Giữ nguyên cây khi hiệu chỉnh',
    'A swimming centre predicts whether a lane will need cleaning. The team wants to try sigmoid and isotonic calibration without teaching the tree again. The final shift is for checking both methods.|Hồ bơi dự báo làn nào cần vệ sinh. Đội muốn thử hiệu chỉnh sigmoid và isotonic mà vẫn giữ nguyên cây đã học. Ca cuối dành để kiểm cả hai cách.',
    'Each list contains (turbidity in NTU, cleaning flag 0 or 1). Nonempty train has both classes and nonempty cal has at least two samples per class. Any empty list gives None. Fit DecisionTreeClassifier(max_depth=1, random_state=42) on train. For each method in order sigmoid, isotonic, fit CalibratedClassifierCV on cal with FrozenEstimator wrapping that tree, cv=2 and ensemble=False. On test use class 1 probabilities. Return (raw Brier as float, list of two bools for whether each Brier is strictly lower than raw, list of two bools for whether each mean probability exceeds 0.6). Brier is the mean of (probability minus flag) squared.|Mỗi danh sách gồm độ đục NTU và cờ vệ sinh 0 hoặc 1. train có đủ hai lớp và cal có ít nhất 2 mẫu mỗi lớp nếu có dữ liệu. Có danh sách rỗng trả None. Học DecisionTreeClassifier(max_depth=1, random_state=42) trên train. Với từng cách theo thứ tự sigmoid, isotonic, học CalibratedClassifierCV trên cal, bọc cây bằng FrozenEstimator, dùng cv=2 và ensemble=False. Trên test lấy xác suất lớp 1. Trả tuple Brier gốc kiểu float, danh sách 2 cờ bool báo Brier từng cách thấp hơn hẳn điểm gốc và danh sách 2 cờ bool báo xác suất trung bình từng cách vượt 0,6. Brier là trung bình bình phương chênh lệch giữa xác suất và cờ.',
    'lanes(train, cal, test)', `from sklearn.tree import DecisionTreeClassifier
from sklearn.frozen import FrozenEstimator
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import brier_score_loss
if not (train and cal and test):
    return None
def xy(rows):
    return [[x] for x,y in rows],[y for x,y in rows]
tree = DecisionTreeClassifier(max_depth=1,random_state=42).fit(*xy(train))
x,y = xy(test)
raw = float(brier_score_loss(y,tree.predict_proba(x)[:,1]))
better,high = [],[]
for method in ('sigmoid','isotonic'):
    model = CalibratedClassifierCV(FrozenEstimator(tree),method=method,cv=2,ensemble=False)
    model.fit(*xy(cal))
    p = model.predict_proba(x)[:,1]
    better.append(bool(brier_score_loss(y,p)<raw))
    high.append(bool(p.mean()>0.6))
return raw,better,high`,
    [['[(0,0),(8,1)], [(0,0)]*3+[(0,1),(8,0)]+[(8,1)]*3, [(0,1),(8,0)]','(1.0, [True, True], [False, False])'],['[(0,0),(8,1)], [(0,0)]*3+[(0,1),(8,0)]+[(8,1)]*3, [(8,1)]','(0.0, [False, False], [True, True])'],['[(0,0),(8,1)], [(0,0),(0,1),(8,1),(8,0)]*2, [(8,0)]','(1.0, [True, True], [False, False])'],['[], [], []','None']],
    [['Keep the calibration rows separate.|Bạn giữ riêng các dòng hiệu chỉnh.','model.fit(*xy(cal))','model.fit(*xy(train))'],['Use the probability of cleaning.|Bạn lấy xác suất cần vệ sinh.','model.predict_proba(x)[:,1]','model.predict_proba(x)[:,0]']],
    `from sklearn.tree import DecisionTreeClassifier
from sklearn.frozen import FrozenEstimator
from sklearn.calibration import CalibratedClassifierCV
from statistics import fmean
if not train or not cal or not test:
    return None
a,t = zip(*train)
b,c = zip(*cal)
u,v = zip(*test)
tree = DecisionTreeClassifier(random_state=42,max_depth=1).fit(list(zip(a)),t)
def probs(m):
    return [p[1] for p in m.predict_proba(list(zip(u))).tolist()]
def error(ps):
    return fmean((p-y)**2 for p,y in zip(ps,v))
base = error(probs(tree))
forecasts = []
for kind in ['sigmoid','isotonic']:
    fitted = CalibratedClassifierCV(FrozenEstimator(tree),cv=2,method=kind,ensemble=False).fit(list(zip(b)),c)
    forecasts.append(probs(fitted))
return base,[error(p)<base for p in forecasts],[fmean(p)>0.6 for p in forecasts]`,
    'The calibration fit uses the frozen tree’s scores on cal.|Lượt hiệu chỉnh dùng điểm của cây đã giữ cố định trên cal.',
    'The raw tree gets both cases wrong in the first trial, so softer forecasts reduce Brier. The centre needs more shifts before using those probabilities. Check calibration by lane and compare the expected cleaning count with the actual count.|Cây gốc đoán sai cả 2 ca đầu nên dự báo bớt cực đoan làm giảm Brier. Hồ bơi cần thêm ca trực trước khi dùng các xác suất ấy. Đội nên kiểm hiệu chỉnh theo làn và so số lượt vệ sinh kỳ vọng với số thực tế.',sk)
);
