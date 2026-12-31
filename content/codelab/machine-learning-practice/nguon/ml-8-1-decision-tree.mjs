import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-8-1-decision-tree',
  doc('Where the blade stops|Mốc dừng của lưỡi cắt',
    'A paper mill checks rolls by thickness in mm. The tree sends values at most 2.5 left. Each leaf stores labels, with 1 for a torn roll. The score is the share of ones and the tree predicts 1 above 0.5.|Xưởng giấy kiểm cuộn theo độ dày tính bằng mm. Cây đưa số đo tối đa 2,5 mm sang trái. Mỗi lá lưu nhãn, trong đó 1 là cuộn bị rách. Điểm bằng tỷ lệ nhãn 1 và cây chọn nhãn 1 khi điểm vượt 0,5.',
    `left = [0,0,1]
right = [0,0,0,1]
def risk(mm):
    leaf = left if mm <= 2.5 else right
    return sum(leaf)/len(leaf)`,
    ['round(risk(2.5),3)','risk(3)','risk(2)>0.5'],['0.333','0.25','False'],
    [['Include equality on the left.|Bạn đưa cả mốc chia sang trái.',0,'0.25'],['Use the leaf size.|Bạn chia theo kích thước lá.',1,'0.143']],
    'Trace the branch before counting torn rolls.|Bạn lần theo nhánh rồi mới đếm cuộn rách.',
    'Both leaves predict 0 even though the first has higher risk. The mill needs more rolls before using this rule. Check the error rate around the cut on a new batch.|Cả hai lá cùng đoán 0 dù lá đầu có rủi ro cao hơn. Xưởng cần thêm cuộn giấy trước khi dùng quy tắc này. Thợ nên kiểm tỷ lệ sai quanh mốc chia trên lô mới.'),
  viet('A cleaner split|Chọn cách chia ít lẫn hơn',
    'A nut packer separates sacks by weight. A tempting cut isolates one flawless sack but leaves a large mixed pile.|Trại đóng hạt chia bao theo cân nặng. Có mốc tách riêng được 1 bao đẹp nhưng để lại cả chồng lớn lẫn bao lỗi.',
    'Rows list (kg, defect flag 0 or 1). Try midpoints between distinct sorted weights, sending values at most the cut left. For each pile with defect fraction p, Gini is 2·p·(1−p). Minimise the mean of the two Ginis weighted by pile sizes, taking the smaller cut on ties. Return (cut in kg, parent Gini minus weighted Gini) as floats, or None if no cut exists.|rows gồm cặp kg và cờ lỗi 0 hoặc 1. Thử trung điểm giữa các mức cân khác nhau đã xếp tăng, đưa giá trị tối đa bằng mốc sang trái. Với tỷ lệ lỗi p trong một chồng, Gini bằng 2·p·(1−p). Chọn trung bình Gini của hai chồng có trọng số theo số bao thấp nhất, hoà lấy mốc nhỏ hơn. Trả tuple mốc kg và Gini ban đầu trừ Gini có trọng số, đều là float. Không có mốc thì trả None.',
    'cut(rows)', `def gini(labels):
    return 2*labels.count(0)*labels.count(1)/len(labels)**2
weights = sorted({x for x,y in rows})
costs = []
for a,b in zip(weights,weights[1:]):
    t = (a+b)/2
    left = [y for x,y in rows if x<=t]
    right = [y for x,y in rows if x>t]
    loss = (len(left)*gini(left)+len(right)*gini(right))/len(rows)
    costs.append((loss,t))
if not costs:
    return None
loss,t = min(costs)
return t,round(gini([y for x,y in rows])-loss,3)`,
    [['[(5,1),(1,0),(2,0),(3,1),(4,0)]','(2.5, 0.213)'],['[(1,1),(2,0),(3,1)]','(1.5, 0.111)'],['[(1,0),(1,1),(4,1),(4,1)]','(2.5, 0.125)'],['[(2,1)]','None'],['[]','None']],
    [['Weight the piles by size.|Bạn tính theo số bao từng chồng.','(len(left)*gini(left)+len(right)*gini(right))/len(rows)','(gini(left)+gini(right))/2'],['Subtract the remaining mixture.|Bạn trừ độ lẫn còn lại.','-loss','+loss']],
    `def mixed(ys):
    return 2*ys.count(0)*ys.count(1)/len(ys)
ordered = sorted(rows)
choices = []
for i in range(1,len(rows)):
    a,b = ordered[i-1][0],ordered[i][0]
    if a!=b:
        labels = [r[1] for r in ordered]
        choices.append((mixed(labels[:i])+mixed(labels[i:]),(a+b)/2))
if choices:
    total,t = min(choices)
    return t,round((mixed(labels)-total)/len(rows),3)
return None`,
    'Compare the remaining mixture across all sacks.|Bạn so độ lẫn còn lại trên toàn bộ số bao.',
    'Two pure sacks leave three sacks with two defects, giving a weighted Gini of 0.267. The split alone cannot justify automatic sorting. Check the defect rate on another harvest.|Có 2 bao sạch ở bên trái, còn bên phải có 2 bao lỗi trong 3 bao nên Gini có trọng số là 0,267. Xưởng chưa nên tự động phân loại chỉ dựa vào mốc này. Đội cần kiểm tỷ lệ lỗi trên vụ khác.',tron),
  viet('A leaf with one sample|Lá chỉ có 1 mẫu',
    'A dye shop predicts whether a roll needs a second bath. A single unusual roll has its own leaf, so the technician tries a minimum leaf size.|Xưởng nhuộm dự đoán cuộn vải có cần nhuộm lại không. Một cuộn khác thường chiếm riêng 1 lá nên thợ thử đặt số mẫu tối thiểu cho mỗi lá.',
    'Train lists (minutes in the bath, repeat flag 0 or 1) with both classes when nonempty. Probe lists minutes. Fit DecisionTreeClassifier with random_state=42, max_depth=2 and min_samples_leaf=size, a positive int. Return (depth, leaf count, list of class 1 probabilities for probe) with two ints and floats. Empty train gives None, empty probe gives an empty list in the tuple.|train gồm cặp phút ngâm và cờ nhuộm lại 0 hoặc 1, đủ hai lớp nếu có dữ liệu. probe liệt kê số phút. Học DecisionTreeClassifier với random_state=42, max_depth=2 và min_samples_leaf=size là số nguyên dương. Trả tuple độ sâu, số lá kiểu int và danh sách xác suất lớp 1 kiểu float theo probe. train rỗng trả None, probe rỗng thì danh sách trong tuple rỗng.',
    'dye(train, probe, size)', `from sklearn.tree import DecisionTreeClassifier
if not train:
    return None
tree = DecisionTreeClassifier(max_depth=2,min_samples_leaf=size,random_state=42)
tree.fit([[x] for x,y in train],[y for x,y in train])
p = tree.predict_proba([[x] for x in probe])[:,1].tolist() if probe else []
return tree.get_depth(),int(tree.get_n_leaves()),p`,
    [['[(1,0),(2,0),(3,1),(4,0)], [1,4], 2','(1, 2, [0.0, 0.5])'],['[(1,0),(2,0),(3,1),(4,0)], [3,4], 1','(2, 3, [1.0, 0.0])'],['[(1,1),(2,0)], [2], 2','(0, 1, [0.5])'],['[(1,0),(2,1)], [], 1','(1, 2, [])'],['[], [], 1','None']],
    [['Limit the size of each leaf.|Bạn kiểm số mẫu ở từng lá.','min_samples_leaf=size','min_samples_split=max(2,size)'],['Read the repeat column.|Bạn xem cột nhuộm lại.','[:,1]','[:,0]']],
    `from sklearn.tree import DecisionTreeClassifier
if not train:
    return None
x,y = zip(*train)
m = DecisionTreeClassifier(random_state=42,min_samples_leaf=size,max_depth=2).fit(list(zip(x)),y)
return m.tree_.max_depth,int(m.tree_.n_leaves),[float(m.predict_proba([[v]])[0,1]) for v in probe]`,
    'Even a leaf that predicts 0 can have a positive repeat rate.|Lá đoán 0 vẫn có thể chứa cuộn cần nhuộm lại.',
    'The last pair shares a leaf with one repeat in two rolls. The shop needs a separate batch before using this estimate. Compare the error at different leaf sizes and check whether the cut moves.|Cặp cuối chung một lá với 1 cuộn cần nhuộm lại trong 2 cuộn. Xưởng cần lô riêng để kiểm trước khi dùng ước lượng này. Thợ nên so lỗi theo kích thước lá và xem mốc chia có dịch chuyển không.',sk)
);
