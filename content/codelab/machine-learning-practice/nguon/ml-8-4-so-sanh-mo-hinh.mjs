import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-8-4-so-sanh-mo-hinh',
  doc('A short list for the dock|Danh sách ngắn ở cầu cảng',
    'A diver can inspect only one buoy. Scores are listed from highest to lowest, and 1 means the chain is loose. AUC counts the fraction of loose and sound pairs with the loose chain first. There are no ties.|Thợ lặn chỉ kiểm được 1 phao. Nhãn đã xếp theo điểm giảm dần, trong đó 1 là xích lỏng. AUC tính tỷ lệ cặp xích lỏng và xích chắc mà xích lỏng đứng trước. Các điểm đều khác nhau.',
    `a = [0,1,1,0,0]
b = [1,0,0,0,1]
def auc(labels):
    return sum(1 for i,y in enumerate(labels) if y for z in labels[i+1:] if not z)/6`,
    ['round(auc(a),3)','auc(b)','b[0]-a[0]'],['0.667','0.5','1'],
    [['Compare all pairs.|Bạn so tất cả các cặp.',0,'0.4'],['Read the first rank for the diver.|Bạn xem vị trí đầu cho thợ lặn.',2,'0']],
    'The diver sees only the first entry.|Thợ lặn chỉ xem phao đứng đầu.',
    'The better overall ranking misses the first inspection. The harbour needs results from more buoys before choosing. Measure how often the top pick really needs repair.|Bảng xếp hạng tốt hơn xét toàn cục lại hụt ngay lượt kiểm đầu. Cảng cần thêm kết quả từ các phao khác trước khi chọn. Đội nên đo tỷ lệ phao đứng đầu thực sự cần sửa.'),
  viet('The same inspection budget|Cùng sức kiểm tra',
    'A fruit stall checks its top crates for bruising. Two suppliers send scores in the same order as the crates. The owner wants the number of hits and the expected count for a random draw.|Quầy trái cây kiểm các thùng dễ bị dập nhất. Hai nhà cung cấp gửi điểm theo cùng thứ tự thùng. Chủ quầy muốn biết số thùng dập tìm được và số kỳ vọng khi chọn ngẫu nhiên.',
    'Labels lists flags 0 or 1. Each list in scores has one risk score per crate. For integer k from 1 to len(labels), take the k highest scores per list, ties by earlier index. Return (list of integer hit counts, expected random hits as float k·sum(labels)/len(labels)). Return None for empty labels, empty scores or invalid k.|labels gồm cờ dập 0 hoặc 1. Mỗi danh sách trong scores có 1 điểm rủi ro cho mỗi thùng. Với k nguyên từ 1 đến len(labels), lấy k điểm cao nhất mỗi bảng, hoà lấy chỉ số sớm hơn. Trả tuple danh sách số thùng dập kiểu int và số kỳ vọng khi chọn ngẫu nhiên kiểu float bằng k·sum(labels)/len(labels). labels hoặc scores rỗng hay k sai thì trả None.',
    'crates(labels, scores, k)', `if not scores or not 1<=k<=len(labels):
    return None
hits = []
for row in scores:
    order = sorted(range(len(row)),key=lambda i:-row[i])
    hits.append(sum(labels[i] for i in order[:k]))
return hits,k*sum(labels)/len(labels)`,
    [['[1,0,1,0], [[4,4,2,1],[1,3,4,2]], 1','([1, 1], 0.5)'],['[0,1,1], [[0,2,3],[3,2,1]], 2','([2, 1], 1.3333333333333333)'],['[0,1], [[1,1]], 1','([0], 0.5)'],['[1], [], 1','None'],['[], [], 0','None']],
    [['Keep the original order for ties.|Bạn giữ thứ tự gốc khi hoà.','key=lambda i:-row[i]','key=lambda i:(-row[i],-i)'],['Scale the random expectation by the budget.|Bạn tính kỳ vọng theo số lượt kiểm.','k*sum(labels)','sum(labels)']],
    `if not (labels and scores) or k<1 or k>len(labels):
    return None
def count(values):
    ranked = sorted(zip(values,labels),key=lambda item:item[0],reverse=True)
    return sum(flag for value,flag in ranked[:k])
return [count(s) for s in scores],k*labels.count(1)/len(labels)`,
    'Keep each score attached to its own crate.|Bạn giữ từng điểm đi cùng thùng gốc.',
    'Both lists find a bruised crate against half a crate in expectation. The stall needs more shipments before choosing a supplier. Track how many bruised fruits the inspection actually saves.|Cả hai bảng tìm được 1 thùng dập so với kỳ vọng 0,5 thùng. Quầy cần thêm chuyến hàng trước khi chọn nhà cung cấp. Chủ quầy nên theo dõi số quả thực sự cứu được nhờ kiểm tra.'),
  viet('A small lead in the trial|Chênh lệch nhỏ trong đợt thử',
    'A bicycle rental shop ranks bikes for a brake check. A manager wants the biggest gain in one week, but the mechanic needs to know how often the new list beats the old one on the same bikes.|Điểm thuê xe đạp xếp xe để kiểm phanh. Quản lý muốn nêu mức tăng cao nhất trong 1 tuần, còn thợ cần biết bảng mới thắng bao nhiêu lần khi cả hai bảng cùng chấm một nhóm xe.',
    'Weeks lists pairs (old hits, new hits) of integer counts under the same budget. Return (mean new minus old as float, smallest and largest weekly gains as ints, number of weeks with a strict gain as int). Empty gives None.|weeks gồm cặp số xe lỗi tìm được theo bảng cũ và mới, đều là int với cùng số lượt kiểm. Trả tuple trung bình chênh lệch mới trừ cũ kiểu float, chênh lệch nhỏ nhất và lớn nhất từng tuần kiểu int, số tuần tăng thực sự kiểu int. Rỗng trả None.',
    'gains(weeks)', `if not weeks:
    return None
diff = [new-old for old,new in weeks]
return sum(diff)/len(diff),min(diff),max(diff),sum(d>0 for d in diff)`,
    [['[(3,5),(4,3),(2,2)]','(0.3333333333333333, -1, 2, 1)'],['[(1,1)]','(0.0, 0, 0, 0)'],['[(3,1),(4,1)]','(-2.5, -3, -2, 0)'],['[]','None']],
    [['Keep losses in the average.|Bạn tính cả tuần thua.','new-old','abs(new-old)'],['Separate ties from improvements.|Bạn tách tuần hoà khỏi tuần thắng.','d>0','d>=0']],
    `from statistics import fmean
if not weeks:
    return None
old,new = zip(*weeks)
d = sorted(b-a for a,b in weeks)
return fmean(d),d[0],d[-1],sum(b>a for a,b in weeks)`,
    'Subtract within each week before summarising.|Bạn trừ trong từng tuần rồi mới tổng hợp.',
    'The new list wins once, loses once and ties once. The shop needs a longer trial before replacing the old list. Check whether the gain covers the cost of running the new model.|Bảng mới thắng 1 tuần, thua 1 tuần và hoà 1 tuần. Tiệm cần thử lâu hơn trước khi thay bảng cũ. Chủ tiệm nên xem phần tăng có đủ bù chi phí chạy mô hình mới không.'),
  viet('Three models for a repair crew|Ba mô hình cho đội sửa đường',
    'A road crew can inspect only k sections per shift. The crew will compare three models on the same survey, pick a shortlist by actual cracks found and check the winner on a later survey.|Đội sửa đường chỉ kiểm được k đoạn mỗi ca. Đội so 3 mô hình trên cùng đợt khảo sát, chọn theo số đoạn nứt tìm được rồi kiểm mô hình thắng trên đợt sau.',
    'Each list holds (vibration in mm, crack flag 0 or 1). Nonempty train has both classes. Return None for any empty list or k outside 1 to the smaller of the valid and test sizes. Fit three models on train with random_state=42. In order use StandardScaler then LogisticRegression in a pipeline, RandomForestClassifier with 11 trees and max_depth=2, then GradientBoostingClassifier with 7 trees, max_depth=1 and learning_rate=0.2. Use other defaults. Rank by class 1 probability, ties by earlier row. Count cracks among the top k. Choose the largest valid count, ties by model order. Return (list of three valid counts, zero-based winner, test count, test count for the first k rows without sorting), all ints.|Mỗi danh sách gồm cặp độ rung mm và cờ nứt 0 hoặc 1. train có đủ hai lớp nếu có dữ liệu. Trả None nếu có danh sách rỗng hoặc k ngoài khoảng từ 1 đến kích thước nhỏ hơn của valid và test. Học 3 mô hình trên train với random_state=42. Theo thứ tự dùng pipeline StandardScaler rồi LogisticRegression, RandomForestClassifier với n_estimators=11 và max_depth=2, cuối cùng GradientBoostingClassifier với `n_estimators=7, max_depth=1, learning_rate=0.2`. Giữ các mặc định khác. Xếp theo xác suất lớp 1 giảm dần, hoà lấy dòng sớm hơn. Đếm số đoạn nứt trong k dòng đầu. Chọn số đếm valid cao nhất, hoà lấy mô hình đứng trước. Trả tuple danh sách 3 số đếm valid, chỉ số thắng từ 0, số đếm test của mô hình thắng và số đếm trên k dòng đầu test khi chưa xếp, đều là int.',
    'roads(train, valid, test, k)', `from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
if not train or not 1<=k<=min(len(valid),len(test)):
    return None
models = [make_pipeline(StandardScaler(),LogisticRegression(random_state=42)),
          RandomForestClassifier(n_estimators=11,max_depth=2,random_state=42),
          GradientBoostingClassifier(n_estimators=7,max_depth=1,learning_rate=0.2,random_state=42)]
for m in models:
    m.fit([[x] for x,y in train],[y for x,y in train])
def hits(m,rows):
    p = m.predict_proba([[x] for x,y in rows])[:,1]
    order = sorted(range(len(rows)),key=lambda i:-p[i])
    return sum(rows[i][1] for i in order[:k])
counts = [hits(m,valid) for m in models]
winner = counts.index(max(counts))
return counts,winner,hits(models[winner],test),sum(y for x,y in test[:k])`,
    [['[(1,0)]*5+[(9,1)]*5, [(1,0),(9,1)], [(1,0),(9,1)], 1','([1, 1, 1], 0, 1, 0)'],['[(1,0)]*5+[(9,1)]*5, [(9,0),(1,1)], [(9,1),(1,0)], 1','([0, 0, 0], 0, 1, 1)'],['[(1,1)]*5+[(9,0)]*5, [(9,0),(1,1)], [(1,0),(1,1),(9,0)], 1','([1, 1, 1], 0, 0, 0)'],['[(1,0)]*4+[(5,1)]*8+[(9,0)]*6, [(1,0),(5,1),(9,0)], [(9,1),(5,0)], 1','([0, 1, 1], 1, 0, 1)'],['[], [], [], 1','None']],
    [['Pick before opening the last survey.|Bạn chọn trước khi xem khảo sát cuối.','hits(m,valid)','hits(m,test)'],['Use the crack probability.|Bạn dùng xác suất nứt.','[:,1]','[:,0]']],
    `from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
if not train or k<1 or k>len(valid) or k>len(test):
    return None
x,y = zip(*train)
def evaluate(model, data):
    u,v = zip(*data)
    probs = model.predict_proba(list(zip(u))).tolist()
    ranked = sorted(zip(probs,v),key=lambda pair:pair[0][1],reverse=True)
    return sum(flag for p,flag in ranked[:k])
candidates = [Pipeline([('scale',StandardScaler()),('model',LogisticRegression(random_state=42))]),
              RandomForestClassifier(random_state=42,max_depth=2,n_estimators=11),
              GradientBoostingClassifier(random_state=42,max_depth=1,n_estimators=7,learning_rate=0.2)]
fits = [c.fit(list(zip(x)),y) for c in candidates]
scores = [evaluate(f,valid) for f in fits]
i = max(range(3),key=scores.__getitem__)
return scores,i,evaluate(fits[i],test),sum(row[-1] for row in test[:k])`,
    'Use the same inspection limit for every model.|Bạn giữ cùng số lượt kiểm cho mọi mô hình.',
    'All three find the crack in the first survey, so the first model wins the tie. One later hit cannot justify deployment. The crew needs more shifts and a record of the cost of missed cracks.|Cả 3 mô hình đều tìm được vết nứt trong đợt đầu nên mô hình đứng trước thắng khi hoà. Chỉ 1 lần tìm đúng ở đợt sau chưa đủ để triển khai. Đội cần thêm ca làm và số liệu về chi phí bỏ sót vết nứt.',dai)
);
