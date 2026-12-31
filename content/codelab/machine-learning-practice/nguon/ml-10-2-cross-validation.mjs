import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-10-2-cross-validation',
  doc('A turn in each fold|Đến lượt từng phần kiểm',
    'An orchestra tests a score for spotting wrong notes. Each fold holds out one set of takes, using the others to train a fresh model. Several takes can belong to the same player.|Dàn nhạc thử mô hình phát hiện nốt sai. Mỗi lượt giữ riêng 1 phần bản thu để kiểm, dùng các phần còn lại học mô hình mới. Một nhạc công có thể góp nhiều bản thu.',
    `folds = [['An','Binh'],['An','Chi'],['Dung','Em']]
held = folds[0]
train = folds[1]+folds[2]`,
    ['len(train)','len(set(train)&set(held))','len(folds)-1'],['4','1','2'],
    [['Count takes rather than players.|Bạn đếm bản thu theo lượt.',0,'3'],['A take can be new while the player is familiar.|Bản thu có thể mới dù nhạc công đã quen.',1,'0']],
    'Track one take across all fits.|Bạn theo dõi 1 bản thu qua mọi lượt học.',
    'An appears on both sides, and each take trains two models. The orchestra needs a test with unseen players before adoption. Keep all takes by one musician in the same fold.|An có mặt ở cả hai phía và mỗi bản thu góp vào 2 lượt học. Dàn nhạc cần thử với nhạc công mới trước khi dùng mô hình. Đội nên giữ các bản thu của cùng người trong một phần.'),
  viet('A ruler for each fold|Thước đo riêng cho từng phần',
    'A fish hatchery measures fry length. The technician wants to see how the training mean changes when the validation fold contains unusually long fish.|Trại cá giống đo chiều dài cá con. Kỹ thuật viên muốn xem trung bình tập học đổi thế nào khi phần kiểm chứa cá dài khác thường.',
    'Lengths lists cm and labels lists matching flags 0 or 1. Each class has at least two rows when nonempty. Use StratifiedKFold with n_splits=2 and shuffle=False. Fit StandardScaler on the one-column training data in each fold. Return a list of (training mean in cm as float, list of standardised validation lengths as floats) in fold and row order. Empty inputs give [].|lengths liệt kê chiều dài cm và labels gồm cờ 0 hoặc 1 tương ứng. Mỗi lớp có ít nhất 2 dòng nếu có dữ liệu. Dùng StratifiedKFold với n_splits=2 và shuffle=False. Mỗi lượt học StandardScaler trên bảng 1 cột của phần học. Trả danh sách tuple trung bình học theo cm kiểu float và danh sách chiều dài kiểm đã chuẩn hoá kiểu float, theo thứ tự lượt và dòng. Dữ liệu rỗng trả [].',
    'rulers(lengths, labels)', `from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold
out = []
if not lengths:
    return out
x = [[v] for v in lengths]
for train,valid in StratifiedKFold(n_splits=2,shuffle=False).split(x,labels):
    scale = StandardScaler().fit([x[i] for i in train])
    values = scale.transform([x[i] for i in valid]).ravel().tolist()
    out.append((round(float(scale.mean_[0]),3),[round(v,3) for v in values]))
return out`,
    [['[2,4,6,10], [0,0,1,1]','[(7.0, [-1.667, -0.333]), (4.0, [0.0, 3.0])]'],['[1,1,3,3], [0,1,0,1]','[(3.0, [-2.0, -2.0]), (1.0, [2.0, 2.0])]'],['[2,4,8,12], [1,0,1,0]','[(10.0, [-4.0, -3.0]), (3.0, [5.0, 9.0])]'],['[], []','[]']],
    [['Fit only on the training indices.|Bạn học theo chỉ số phần học.','fit([x[i] for i in train])','fit(x)'],['Preserve the class mix.|Bạn giữ tỷ lệ lớp.','StratifiedKFold(n_splits=2,shuffle=False).split(x,labels)','__import__("sklearn.model_selection",fromlist=["KFold"]).KFold(2).split(x)']],
    `from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold
if not labels:
    return []
result = []
folds = StratifiedKFold(2).split(lengths,labels)
for a,b in folds:
    train = [[lengths[i]] for i in a]
    scaler = StandardScaler().fit(train)
    z = [round(float(scaler.transform([[lengths[i]]])[0,0]),3) for i in b]
    result.append((round(sum(r[0] for r in train)/len(train),3),z))
return result`,
    'Use the validation rows only for transform.|Bạn chỉ dùng phần kiểm ở bước transform.',
    'The first fold learns a mean of 7 cm from lengths 4 and 10. The hatchery needs a model score before adopting this procedure. Put the scaler inside the pipeline and test it with new batches.|Lượt đầu học trung bình 7 cm từ 2 số đo 4 và 10 cm. Trại cần điểm mô hình trước khi áp dụng quy trình. Bạn nên đặt bộ chuẩn hoá trong pipeline và thử với các lứa mới.',{...sk,...tron}),
  viet('A new scanner on the line|Máy quét mới trên dây chuyền',
    'A factory wants to detect scratches on images from unfamiliar scanners. The engineer suspects that row splitting rewards a model for recognising a scanner. Each scanner has the same number of images.|Nhà máy muốn phát hiện vết xước trên ảnh từ máy quét mới. Kỹ sư nghi cách chia theo dòng giúp mô hình ghi nhớ máy quét. Mỗi máy có cùng số ảnh.',
    'Rows list (scanner ID as int, brightness on a 0 to 255 scale, scratch flag 0 or 1). There are two scanners with equal counts when nonempty. Use GroupKFold with n_splits=2 and shuffle=False. Fit a fresh pipeline of StandardScaler then DecisionTreeClassifier(max_depth=1, random_state=42) on brightness only in each fold. Return (out-of-fold integer predictions in original row order, overall accuracy as float). Empty gives None.|rows gồm mã máy kiểu int, độ sáng từ 0 đến 255 và cờ xước 0 hoặc 1. Có 2 máy với số ảnh bằng nhau nếu có dữ liệu. Dùng GroupKFold với n_splits=2 và shuffle=False. Mỗi lượt học pipeline mới gồm StandardScaler rồi DecisionTreeClassifier(max_depth=1, random_state=42) chỉ trên độ sáng. Trả tuple danh sách nhãn dự báo kiểu int từ lượt giữ riêng từng dòng, theo thứ tự gốc, và độ chính xác chung kiểu float. Rỗng trả None.',
    'scanners(rows)', `from sklearn.model_selection import GroupKFold
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
if not rows:
    return None
groups,x,y = zip(*rows)
pred = [0]*len(rows)
for a,b in GroupKFold(2).split(x,y,groups):
    pipe = make_pipeline(StandardScaler(),DecisionTreeClassifier(max_depth=1,random_state=42))
    pipe.fit([[x[i]] for i in a],[y[i] for i in a])
    for i,p in zip(b,pipe.predict([[x[i]] for i in b]).tolist()):
        pred[i] = p
return pred,sum(a==b for a,b in zip(pred,y))/len(y)`,
    [['[(1,1,0),(2,9,1),(1,2,0),(2,8,1)]','([1, 0, 1, 0], 0.0)'],['[(1,1,0),(2,1,0),(1,9,1),(2,9,1)]','([0, 0, 1, 1], 1.0)'],['[(1,2,0),(2,2,1),(1,9,1),(2,9,1)]','([1, 0, 1, 1], 0.5)'],['[]','None']],
    [['Keep each scanner together.|Bạn giữ các ảnh cùng máy trong một phần.','GroupKFold(2).split(x,y,groups)','__import__("sklearn.model_selection",fromlist=["KFold"]).KFold(2).split(x)'],['Restore the original row order.|Bạn trả dự báo về đúng dòng gốc.','pred[i] = p','pred[len(rows)-1-i] = p']],
    `from sklearn.model_selection import GroupKFold,cross_val_predict
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score
if not rows:
    return None
ids,values,labels = zip(*rows)
pipe = Pipeline([('scale',StandardScaler()),('tree',DecisionTreeClassifier(random_state=42,max_depth=1))])
p = cross_val_predict(pipe,list(zip(values)),labels,groups=ids,cv=GroupKFold(n_splits=2))
return p.tolist(),float(accuracy_score(labels,p))`,
    'Each prediction must come from a model that never saw its scanner.|Mỗi dự báo phải đến từ mô hình chưa gặp máy quét ấy.',
    'In the first trial each training fold has just one class, so every prediction is wrong. The factory needs more scanners before deployment. Check both class counts in each fold before trying AUC.|Ở lần thử đầu, mỗi phần học chỉ có 1 lớp nên mọi dự báo đều sai. Nhà máy cần thêm máy quét trước khi triển khai. Kỹ sư nên kiểm số mẫu từng lớp trong mỗi phần trước khi dùng AUC.',sk)
);
