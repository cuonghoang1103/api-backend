import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-8-2-random-forest',
  doc('A vote at the mushroom farm|Phiếu bầu ở trại nấm',
    'Three trees estimate the chance of mould. The forest averages probabilities, while the foreman votes by counting scores above 0.5. The trees share a blind spot if all miss the same strain.|3 cây ước lượng xác suất mốc. Rừng lấy trung bình xác suất, còn quản đốc đếm số cây cho điểm trên 0,5 để bỏ phiếu. Nếu cả 3 cây đều bỏ sót cùng một giống nấm thì lấy trung bình vẫn khó sửa lỗi chung ấy.',
    `scores = [0.6,0.6,0.0]
mean = sum(scores)/len(scores)`,
    ['round(mean,2)','mean>0.5','sum(p>0.5 for p in scores)'],['0.4','False','2'],
    [['Average scores before thresholding.|Bạn lấy trung bình trước khi so ngưỡng.',1,'True'],['Count votes separately.|Bạn đếm riêng số phiếu.',0,'0.667']],
    'The forest uses the strength of each opinion.|Rừng giữ cả mức độ chắc chắn của từng cây.',
    'Two votes favour mould but the mean is only 0.4. The farm needs labelled trays before relying on this score. Check the error by strain and compare several seeds.|Có 2 phiếu nghi mốc nhưng điểm trung bình chỉ đạt 0,4. Trại cần khay đã kiểm mốc trước khi dùng điểm này. Đội nên xem lỗi theo giống nấm và so kết quả với nhiều hạt giống ngẫu nhiên.'),
  viet('Draws with replacement|Mẫu rút có hoàn lại',
    'A bakery checks loaves for hollow centres. Each tree draws as many loaf IDs as there are loaves, replacing the slip after each draw. A loaf can appear twice or stay outside the sample.|Lò bánh kiểm ổ bánh bị rỗng ruột. Mỗi cây rút số phiếu bằng số ổ bánh và trả phiếu sau từng lượt. Một ổ có thể xuất hiện 2 lần hoặc vắng mặt trong mẫu.',
    'Labels lists flags 0 or 1. Draw as many zero-based indices as there are labels using sklearn.utils.resample on list(range(len(labels))) with replace=True and random_state=42. Return (number of distinct loaves, missing indices in increasing order, float defect fraction in the draw). Empty inputs give None.|labels liệt kê cờ lỗi 0 hoặc 1. Dùng sklearn.utils.resample trên list(range(len(labels))) với replace=True và random_state=42, rút số chỉ số bằng độ dài labels. Trả tuple số ổ khác nhau kiểu int, danh sách chỉ số vắng theo thứ tự tăng và tỷ lệ lỗi trong mẫu kiểu float. Dữ liệu rỗng trả None.',
    'bootstrap(labels)', `from sklearn.utils import resample
if not labels:
    return None
draws = resample(list(range(len(labels))),replace=True,random_state=42)
seen = set(draws)
missing = [i for i in range(len(labels)) if i not in seen]
return len(seen),missing,sum(labels[i] for i in draws)/len(draws)`,
    [['[1,0,0,1]','(3, [1], 0.5)'],['[0,1,1]','(2, [1], 0.6666666666666666)'],['[0,0]','(2, [], 0.0)'],['[0,0,0,0,1]','(3, [0, 1], 0.6)'],['[]','None']],
    [['Keep repeated draws in the rate.|Bạn giữ lượt rút lặp khi tính tỷ lệ.','for i in draws','for i in seen'],['Count distinct IDs.|Bạn đếm mã khác nhau.','len(seen)','len(draws)']],
    `from collections import Counter
from sklearn.utils import resample
if not labels:
    return None
counts = Counter(resample(list(range(len(labels))),random_state=42))
miss = sorted(set(range(len(labels)))-counts.keys())
bad = sum(n*labels[i] for i,n in counts.items())
return len(counts),miss,bad/len(labels)`,
    'Track the IDs and the draws separately.|Bạn theo dõi riêng mã ổ bánh và lượt rút.',
    'The third loaf counts twice and the second stays out. One sample cannot establish the bakery’s defect rate. Check new loaves and how much the trees disagree.|Ổ thứ 3 được tính 2 lần còn ổ thứ 2 nằm ngoài mẫu. Lò chưa thể lấy mẫu này làm tỷ lệ lỗi chung. Thợ cần kiểm ổ mới và xem các cây bất đồng đến đâu.',sk),
  viet('Two copies of a signal|Hai bản của cùng một tín hiệu',
    'A cider press records acidity twice in different units. The engineer checks whether the forest still ranks the right batches when both columns move together. Each split considers one randomly chosen feature.|Xưởng ép táo ghi độ axit bằng 2 đơn vị. Kỹ sư muốn biết rừng còn xếp đúng các mẻ không khi tráo cả hai cột cùng lúc. Mỗi lần chia, cây xét 1 đặc trưng chọn ngẫu nhiên.',
    'Train and valid list (acidity in g/L, acidity in mg/L, reject flag 0 or 1), with both classes in each nonempty list. Fit RandomForestClassifier on train with 9 trees, max_features=1, bootstrap=False, max_depth=2 and random_state=42. On valid, reverse both input columns together, keeping labels fixed. Return (original AUC, original minus reversed AUC, bool that the sum of feature_importances_ exceeds 0.9). Use class 1 probabilities and roc_auc_score, which credits half for tied pairs. Either list empty gives None.|train và valid gồm bộ độ axit g/L, độ axit mg/L và cờ loại 0 hoặc 1, đủ hai lớp nếu có dữ liệu. Học RandomForestClassifier trên train với n_estimators=9, max_features=1, bootstrap=False, max_depth=2 và random_state=42. Trên valid, đảo thứ tự hàng của cả hai cột đầu vào cùng lúc, giữ nhãn cố định. Trả tuple AUC gốc, AUC gốc trừ AUC sau đảo kiểu float và cờ bool báo tổng feature_importances_ vượt 0,9. Dùng xác suất lớp 1 và roc_auc_score, tính nửa điểm cho cặp hoà. Một bên rỗng trả None.',
    'cider(train, valid)', `from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
if not train or not valid:
    return None
forest = RandomForestClassifier(n_estimators=9,max_features=1,bootstrap=False,max_depth=2,random_state=42)
forest.fit([r[:2] for r in train],[r[2] for r in train])
x = [r[:2] for r in valid]
y = [r[2] for r in valid]
def score(data):
    return float(roc_auc_score(y,forest.predict_proba(data)[:,1]))
return score(x),score(x)-score(x[::-1]),bool(sum(forest.feature_importances_)>0.9)`,
    [['[(1,1000,0),(3,3000,1)], [(1,1000,0),(3,3000,1)]','(1.0, 1.0, True)'],['[(1,1000,0),(3,3000,1)], [(3,3000,0),(1,1000,1)]','(0.0, -1.0, True)'],['[(1,1000,0),(3,3000,1)], [(1,1000,1),(1,1000,0)]','(0.5, 0.0, True)'],['[(1,1000,0),(3,3000,1)], [(1,1000,0),(3,3000,1),(3,3000,0),(1,1000,1)]','(0.5, 0.0, True)'],['[], []','None']],
    [['Move both copies together.|Bạn tráo cùng lúc cả hai bản.','score(x[::-1])','score([(a[0],b[1]) for a,b in zip(x,x[::-1])])'],['Keep the label order fixed.|Bạn giữ nguyên thứ tự nhãn.','score(x)-score(x[::-1])','score(x)-score(x)']],
    `from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
if not (train and valid):
    return None
a,b,t = zip(*train)
m = RandomForestClassifier(random_state=42,max_depth=2,bootstrap=False,max_features=1,n_estimators=9)
m.fit(list(zip(a,b)),t)
u,v,y = zip(*valid)
p = m.predict_proba(list(zip(u,v)))[:,1]
before = roc_auc_score(y,p)
return float(before),float(before-roc_auc_score(y,p[::-1])),bool(m.feature_importances_.sum()>0.9)`,
    'Keep the model fixed and compare the two rankings.|Bạn giữ nguyên rừng rồi so hai cách xếp hạng.',
    'Reversing both copies turns a perfect ranking into its reverse. The press needs more batches before using this forest. Check other permutations and test any proposed change to acidity separately.|Đảo cả hai bản khiến thứ tự đúng hoàn toàn thành ngược hẳn. Xưởng cần thêm mẻ trước khi dùng rừng này. Đội nên thử nhiều hoán vị và kiểm riêng tác dụng của việc thay đổi độ axit.',sk)
);
