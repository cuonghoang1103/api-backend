import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-10-1-overfit-underfit',
  doc('A gap at the fish market|Khoảng cách điểm ở chợ cá',
    'A fish market predicts which lots will sell before noon. Each pair gives training and validation accuracy on the same split. The team suspects underfitting when both scores stay low and overfitting when training pulls far ahead of validation.|Chợ cá dự đoán lô nào bán hết trước trưa. Mỗi cặp ghi độ chính xác khi học và khi xác nhận trên cùng cách chia. Đội nghi mô hình học chưa tới khi cả hai điểm đều thấp và nghi học thuộc khi điểm học bỏ xa điểm xác nhận.',
    `shallow = (0.55,0.54)
deep = (1.0,0.6)
middle = (0.81,0.79)`,
    ['round(deep[0]-deep[1],2)','shallow[1]>middle[1]','max(shallow[1],deep[1],middle[1])'],['0.4','False','0.79'],
    [['Compare training with validation.|Bạn so điểm học với điểm xác nhận.',0,'0.0'],['Use only validation to choose.|Bạn dùng điểm xác nhận để chọn.',2,'1.0']],
    'Check both the gap and the level of the scores.|Bạn xem cả khoảng cách lẫn mức điểm.',
    'The middle tree leads on validation while the deep tree has the largest gap. The market needs a final sample before using the winner. Check whether the same pattern holds on busy weekends.|Cây vừa dẫn đầu trên tập xác nhận, còn cây sâu có khoảng cách lớn nhất. Chợ cần mẫu kiểm cuối trước khi dùng cây thắng. Đội nên xem kết quả có lặp lại vào cuối tuần đông khách không.'),
  viet('A fixed exam for growing samples|Giữ đề thi khi tăng số mẫu',
    'A parcel locker predicts whether a compartment will stay occupied overnight. The engineer wants a learning curve as more records arrive, with the same validation cases at every step.|Tủ nhận hàng dự đoán ngăn nào còn đồ qua đêm. Kỹ sư muốn đọc đường học tập khi có thêm bản ghi và giữ nguyên các ca xác nhận ở mọi bước.',
    'Train and valid list (hours since delivery, overnight flag 0 or 1). Sizes lists positive integers up to len(train). For each size fit a fresh DecisionTreeClassifier with max_depth=2, random_state=42 on the first size training rows. Return a list of (training accuracy, validation accuracy, training minus validation) as floats in sizes order. Any empty list gives [].|train và valid gồm cặp số giờ từ khi giao và cờ còn đồ qua đêm 0 hoặc 1. sizes gồm số nguyên dương tối đa len(train). Với mỗi cỡ, học DecisionTreeClassifier mới có max_depth=2, random_state=42 trên đúng số dòng đầu train. Trả danh sách tuple độ chính xác học, độ chính xác xác nhận và điểm học trừ điểm xác nhận kiểu float theo thứ tự sizes. Có danh sách rỗng thì trả [].',
    'curve(train, valid, sizes)', `from sklearn.tree import DecisionTreeClassifier
if not train or not valid:
    return []
def score(m,rows):
    return float(m.score([[x] for x,y in rows],[y for x,y in rows]))
out = []
for n in sizes:
    part = train[:n]
    m = DecisionTreeClassifier(max_depth=2,random_state=42)
    m.fit([[x] for x,y in part],[y for x,y in part])
    a,b = score(m,part),score(m,valid)
    out.append((a,b,a-b))
return out`,
    [['[(1,0),(2,0),(5,1),(6,1)], [(1,0),(5,1)], [2,4]','[(1.0, 0.5, 0.5), (1.0, 1.0, 0.0)]'],['[(1,0),(1,1)], [(1,0)], [2]','[(0.5, 1.0, -0.5)]'],['[(1,1),(2,0)], [(1,1)], [2,1]','[(1.0, 1.0, 0.0), (1.0, 1.0, 0.0)]'],['[], [], []','[]']],
    [['Fit only the current prefix.|Bạn chỉ học trên phần đầu đang xét.','part = train[:n]','part = train'],['Keep the validation cases separate.|Bạn giữ riêng các ca xác nhận.','score(m,valid)','score(m,part)']],
    `from sklearn.tree import DecisionTreeClassifier
if not (train and valid):
    return []
def accuracy(tree,items):
    preds = tree.predict([[r[0]] for r in items])
    return sum(int(p==r[1]) for p,r in zip(preds,items))/len(items)
result = []
for size in sizes:
    x,y = zip(*train[:size])
    tree = DecisionTreeClassifier(random_state=42,max_depth=2).fit(list(zip(x)),y)
    t = accuracy(tree,train[:size])
    v = accuracy(tree,valid)
    result.append((t,v,t-v))
return result`,
    'A single-class prefix can still train a tree.|Cây vẫn học được khi phần đầu chỉ có 1 lớp.',
    'The first two rows teach only class 0, so the validation score improves once class 1 appears. The locker needs a separate final check before release. Compare windows of equal size to see whether the time period matters.|2 dòng đầu chỉ có lớp 0 nên điểm xác nhận tăng khi cây gặp thêm lớp 1. Đội cần đợt kiểm cuối riêng trước khi đưa mô hình vào tủ. Bạn nên so các khoảng có cùng số mẫu để xem thời điểm thu thập có ảnh hưởng không.',sk),
  viet('A smaller tree for the seed bank|Cây nhỏ hơn cho kho hạt giống',
    'A seed bank predicts germination from shelf time. An analyst sends several tree scores and asks which tree to test next. The lab accepts a small loss in validation score for a shallower tree.|Kho hạt giống dự báo khả năng nảy mầm từ thời gian lưu kho. Kỹ sư gửi điểm của nhiều cây và hỏi nên thử tiếp cây nào. Phòng thí nghiệm chấp nhận giảm nhẹ điểm xác nhận để chọn cây nông hơn.',
    'Rows list (unique positive integer depth, training accuracy, validation accuracy) with scores from 0 to 1. Pick the smallest depth whose validation score is at least the best validation score minus tolerance, a nonnegative number. Return (depth int, chosen validation score, signed training minus validation gap) with float scores. Empty gives None.|rows gồm độ sâu nguyên dương duy nhất, độ chính xác học và độ chính xác xác nhận từ 0 đến 1. Chọn độ sâu nhỏ nhất có điểm xác nhận ít nhất bằng điểm xác nhận cao nhất trừ tolerance ≥ 0. Trả tuple độ sâu kiểu int, điểm xác nhận của cây đã chọn và chênh lệch có dấu giữa điểm học và điểm xác nhận kiểu float. Rỗng trả None.',
    'choose(rows, tolerance)', `if not rows:
    return None
best = max(v for d,t,v in rows)
d,t,v = min(r for r in rows if r[2]>=best-tolerance)
return d,round(float(v),3),round(t-v,3)`,
    [['[(6,1.0,0.7),(2,0.8,0.78),(4,0.9,0.8)], 0.03','(2, 0.78, 0.02)'],['[(1,0.6,0.5),(3,0.8,0.9)], 0.1','(3, 0.9, -0.1)'],['[(4,0.9,0.8),(2,0.8,0.8)], 0','(2, 0.8, 0.0)'],['[(1,0.98,0.55),(2,0.8,0.79)], 0.05','(2, 0.79, 0.01)'],['[], 0','None']],
    [['Compare validation scores.|Bạn so điểm xác nhận.','r[2]>=best','r[1]>=best'],['Report the gap of the selected tree.|Bạn báo khoảng cách của cây được chọn.','t-v','t-best']],
    `if not rows:
    return None
limit = max(row[-1] for row in rows)-tolerance
for depth,training,validation in sorted(rows):
    if validation>=limit:
        return depth,round(float(validation),3),round(training-validation,3)`,
    'Find the allowed score range before choosing a depth.|Bạn tìm khoảng điểm chấp nhận được rồi mới chọn độ sâu.',
    'Depth 2 trails the best validation score by 0.02, within the allowed loss. The lab still needs a final trial before using the tree. Check a new seed lot and record the cost of rejecting viable seeds.|Cây sâu 2 kém điểm xác nhận tốt nhất 0,02, nằm trong mức cho phép. Phòng thí nghiệm vẫn cần đợt thử cuối trước khi dùng cây. Đội nên kiểm lô hạt mới và ghi chi phí loại nhầm hạt còn tốt.',tron)
);
