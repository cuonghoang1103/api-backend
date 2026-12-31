import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-7-4-knn-svm',
  doc('The nearest sound|Âm thanh gần nhất',
    'A music teacher labels recordings by instrument. Each pair of readings gives two sound features, with the new recording at the origin. Use squared Euclidean distance and vote by majority.|Giáo viên nhạc gán nhãn nhạc cụ cho bản thu. Mỗi bản có 2 số đo âm thanh, bản mới nằm ở gốc toạ độ. Bạn dùng bình phương khoảng cách Euclid và lấy phiếu đa số.',
    `rows = [(1,0,'flute'),(2,2,'drum'),(0,3,'drum')]
near = sorted(rows,key=lambda r:r[0]**2+r[1]**2)`,
    ['near[0][2]','near[1][2]','sum(r[2]=="drum" for r in near)/3'],["'flute'","'drum'",'0.6666666666666666'],
    [['Check the closest point first.|Bạn xem điểm gần nhất trước.',0,"'drum'"],['Count all three votes.|Bạn đếm cả 3 phiếu.',2,'0.3333333333333333']],
    'The nearest label can differ from the majority.|Nhãn gần nhất có thể khác nhãn đa số.',
    'One neighbour votes for flute while three neighbours favour drum. The teacher needs held-out recordings before choosing k. Check whether the two features use comparable scales.|Hỏi 1 hàng xóm thì chọn sáo, hỏi 3 thì đa số chọn trống. Giáo viên cần bản thu riêng để chọn k. Đội nên kiểm xem thang đo của hai đặc trưng có tương đương không.'),
  viet('Which soil sample is closest?|Mẫu đất nào gần nhất?',
    'A nursery compares a new plot with labelled soil samples. Moisture is measured in percentage points and depth in cm, so the team supplies a scale for each coordinate.|Vườn ươm so ô đất mới với mẫu đã gắn nhãn. Độ ẩm tính theo điểm phần trăm, độ sâu theo cm nên đội cung cấp thang riêng cho từng trục.',
    'Rows lists (moisture, depth, label 0 or 1). Query is a pair of readings and scale is a pair of positive divisors in the same units. Rank by squared distance ((x−u)/a)²+((y−v)/b)² for query (u,v) and scale (a,b), breaking ties by input order. Return (list of the first k zero-based indices, fraction of label 1 as float). Return None for k outside 1 to len(rows), including empty rows.|rows gồm bộ ba độ ẩm, độ sâu và nhãn 0 hoặc 1. query là cặp số đo, scale gồm 2 số chia dương cùng đơn vị. Xếp theo bình phương khoảng cách ((x−u)/a)²+((y−v)/b)² với query là (u,v) và scale là (a,b), hoà thì giữ thứ tự đầu vào. Trả tuple danh sách k chỉ số đầu tính từ 0 và tỷ lệ nhãn 1 kiểu float. k ngoài khoảng 1 đến len(rows) thì trả None, kể cả khi rỗng.',
    'nearest(rows, query, scale, k)', `if not 1<=k<=len(rows):
    return None
u,v = query
a,b = scale
def distance(i):
    x,y,_ = rows[i]
    return ((x-u)/a)**2+((y-v)/b)**2
ids = sorted(range(len(rows)),key=distance)[:k]
return ids,sum(rows[i][2] for i in ids)/k`,
    [['[(3,0,1),(0,10,0),(1,5,1)], (0,0), (1,10), 2','([1, 2], 0.5)'],['[(0,2,1),(2,0,0)], (0,0), (1,1), 1','([0], 1.0)'],['[(1,2,0),(3,5,1)], (4,5), (1,2), 1','([1], 1.0)'],['[], (0,0), (1,1), 1','None']],
    [['Scale both axes.|Bạn đổi thang cả hai trục.','(y-v)/b','(y-v)'],['Measure from the query.|Bạn đo từ điểm cần hỏi.','(x-u)/a','x/a']],
    `from math import dist
if k<1 or k>len(rows):
    return None
def normal(r):
    return [x/s for x,s in zip(r,scale)]
ranked = sorted((dist(normal(row),normal(query)),i) for i,row in enumerate(rows))
chosen = [i for d,i in ranked[:k]]
return chosen, sum(rows[i][-1] for i in chosen)/len(chosen)`,
    'Preserve the original positions when sorting.|Bạn giữ chỉ số ban đầu khi xếp mẫu.',
    'The scaled distances put samples 1 and 2 first, with a split vote. The nursery should seek more samples before choosing a treatment. Check the scale and k on separate plots.|Sau khi đổi thang, mẫu 1 và 2 đứng đầu và bỏ phiếu trái nhau. Vườn cần thêm mẫu trước khi chọn cách xử lý. Đội nên kiểm thang đo và k trên các ô đất riêng.'),
  viet('A line or a local vote?|Đường thẳng hay phiếu hàng xóm?',
    'A recycling line sorts parts by two sensor readings. A supervisor wants to compare a linear SVM with local voting on the same validation parts.|Dây chuyền tái chế phân loại linh kiện bằng 2 số đo. Quản lý muốn so SVM tuyến tính với cách bỏ phiếu quanh từng điểm trên cùng các linh kiện xác nhận.',
    'Train and valid list (two readings x,y, binary label). Nonempty train has both labels and at least three rows. Fit separate StandardScaler pipelines with KNeighborsClassifier(n_neighbors=3) and SVC(kernel="linear", C=1). Return (correct neighbour votes, correct SVM predictions, number of positive SVM scores) as int counts on valid. Use decision_function for signed scores. Empty train gives None, empty valid gives (0,0,0).|train và valid gồm bộ ba số đo x, y và nhãn 0 hoặc 1. Nếu có dữ liệu thì train đủ hai nhãn và ít nhất 3 dòng. Bạn học riêng hai pipeline StandardScaler với KNeighborsClassifier(n_neighbors=3) và SVC(kernel="linear", C=1). Trả tuple số lượt k-NN đúng, số lượt SVM đúng và số điểm SVM dương kiểu int trên valid. Dùng decision_function lấy điểm có dấu. train rỗng trả None, valid rỗng trả (0,0,0).',
    'compare(train, valid)', `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
if not train:
    return None
if not valid:
    return 0,0,0
def fit(est):
    return make_pipeline(StandardScaler(),est).fit([r[:2] for r in train],[r[2] for r in train])
knn = fit(KNeighborsClassifier(n_neighbors=3))
svm = fit(SVC(kernel='linear',C=1))
x = [r[:2] for r in valid]
def hits(m):
    return sum(int(p==r[2]) for p,r in zip(m.predict(x),valid))
return hits(knn), hits(svm), int(sum(svm.decision_function(x)>0))`,
    [['[(-3,0,0),(-2,0,0),(-1,0,0),(3,0,1)], [(3,0,1),(-2,0,0)]','(1, 2, 1)'],['[(-3,0,0),(-2,0,0),(2,0,1),(3,0,1)], [(1,0,1),(2,0,0)]','(1, 1, 2)'],['[(-2,0,0),(-1,0,0),(2,0,1)], []','(0, 0, 0)'],['[], []','None']],
    [['Use all three neighbours.|Bạn dùng đủ 3 hàng xóm.','n_neighbors=3','n_neighbors=1'],['Check the positive side of the line.|Bạn xét phía dương của đường biên.','decision_function(x)>0','decision_function(x)<0']],
    `from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.pipeline import Pipeline
if not train:
    return None
if not valid:
    return (0,0,0)
a,b,y = zip(*train)
u,v,t = zip(*valid)
query = list(zip(u,v))
def model(est):
    return Pipeline([('scale',StandardScaler()),('model',est)]).fit(list(zip(a,b)),y)
k = model(KNeighborsClassifier(3))
s = model(SVC(kernel='linear'))
return int((k.predict(query)==t).sum()),int((s.predict(query)==t).sum()),sum(v>0 for v in s.decision_function(query).tolist())`,
    'A signed score tells which side of the boundary a part lies on.|Điểm có dấu cho biết linh kiện ở phía nào của đường biên.',
    'Three neighbours outvote the isolated positive part. The linear model wins this tiny trial, but the line needs more validation cases before deployment. Check unusual parts and sensor drift.|Ba hàng xóm khiến linh kiện dương đứng riêng bị xếp về lớp âm. SVM tuyến tính thắng lần thử nhỏ này nhưng xưởng cần thêm mẫu xác nhận trước khi dùng. Đội nên kiểm cả linh kiện lạ và độ trôi cảm biến.',sk)
);
