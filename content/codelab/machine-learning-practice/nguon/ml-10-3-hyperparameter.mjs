import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-10-3-hyperparameter',
  doc('A training budget|Ngân sách cho các lượt học',
    'A vineyard tunes a tree to flag damaged vines. Depth and minimum leaf size are set before training, while each split point is learned. The team compares the full grid with a random sample of five distinct settings over the same four folds. Each search refits its winner once.|Vườn nho chỉnh cây để phát hiện gốc bị hỏng. Độ sâu và số mẫu tối thiểu mỗi lá được đặt trước, còn mốc chia do cây học. Đội so lưới đầy đủ với mẫu ngẫu nhiên gồm 5 cấu hình khác nhau trên cùng 4 phần kiểm. Mỗi cách tìm học lại cấu hình thắng 1 lần.',
    `depths = [1,2,4]
sizes = [2,5,10,20]
folds = 4
grid = len(depths)*len(sizes)`,
    ['grid','grid*folds+1','5*folds+1'],['12','49','21'],
    [['Combine each depth with each size.|Bạn ghép từng độ sâu với từng mức lá.',0,'7'],['Include the final refit.|Bạn tính cả lượt học lại cuối.',1,'48']],
    'Count settings before multiplying by folds.|Bạn đếm cấu hình rồi mới nhân số phần.',
    'The sampled search saves 28 fits but visits fewer settings. Neither search score is ready for deployment. Reserve new vines for a final check after tuning.|Cách lấy mẫu tiết kiệm 28 lượt học nhưng xét ít cấu hình hơn. Điểm tìm kiếm chưa đủ để triển khai. Đội cần giữ riêng các gốc nho mới để kiểm sau khi chỉnh xong.'),
  viet('Search on a shared split|Tìm cấu hình trên cùng cách chia',
    'A bicycle track estimates whether riders will finish a lap within a minute. The coach wants to tune a tree on practice laps and save the final race for a separate check.|Sân xe đạp dự đoán tay đua có hoàn thành vòng trong 1 phút không. Huấn luyện viên muốn chỉnh cây trên các vòng tập và giữ cuộc đua cuối để kiểm riêng.',
    'Dev and test list (speed in km/h, success flag 0 or 1). Dev has at least two rows per class when nonempty. Return None if either list is empty. Use GridSearchCV on DecisionTreeClassifier(random_state=42) with max_depth in [1,2], min_samples_leaf in [1,2], accuracy, StratifiedKFold(2, shuffle=False) and refit=True. Break ties by smaller depth then smaller leaf size. Return (chosen depth int, chosen leaf size int, mean validation accuracy, final test accuracy) with two floats.|dev và test gồm cặp tốc độ km/h và cờ hoàn thành 0 hoặc 1. dev có ít nhất 2 dòng mỗi lớp nếu có dữ liệu. Một bên rỗng trả None. Dùng GridSearchCV với DecisionTreeClassifier(random_state=42), max_depth trong [1,2], min_samples_leaf trong [1,2], accuracy, StratifiedKFold(2, shuffle=False) và refit=True. Hoà lấy độ sâu nhỏ hơn rồi kích thước lá nhỏ hơn. Trả tuple độ sâu và kích thước lá đã chọn kiểu int, độ chính xác xác nhận trung bình và độ chính xác test cuối kiểu float.',
    'laps(dev, test)', `from sklearn.model_selection import GridSearchCV,StratifiedKFold
from sklearn.tree import DecisionTreeClassifier
if not dev or not test:
    return None
grid = {'max_depth':[1,2],'min_samples_leaf':[1,2]}
search = GridSearchCV(DecisionTreeClassifier(random_state=42),grid,cv=StratifiedKFold(2),scoring='accuracy',refit=True)
search.fit([[x] for x,y in dev],[y for x,y in dev])
params = search.best_params_
score = search.score([[x] for x,y in test],[y for x,y in test])
return params['max_depth'],params['min_samples_leaf'],float(search.best_score_),float(score)`,
    [['[(1,0),(9,1)]*4, [(1,1),(9,1)]','(1, 1, 1.0, 0.5)'],['[(1,0),(5,1),(9,0)]*2, [(5,1),(9,0)]','(2, 1, 1.0, 1.0)'],['[(1,1),(9,0)]*2, [(1,0)]','(1, 1, 1.0, 0.0)'],['[], []','None']],
    [['Keep the race outside the search.|Bạn giữ cuộc đua ngoài bước tìm.','float(search.best_score_)','float(score)'],['Include deeper candidates.|Bạn thử cả cây sâu hơn.','max_depth\':[1,2]',"max_depth':[1]"]],
    `from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import StratifiedKFold,cross_val_score
if not (dev and test):
    return None
x,y = zip(*dev)
data = list(zip(x))
def tree(d,l):
    return DecisionTreeClassifier(max_depth=d,min_samples_leaf=l,random_state=42)
def metric(d,l):
    scores = cross_val_score(tree(d,l),data,y,cv=StratifiedKFold(2),scoring='accuracy')
    return float(scores.mean())
d,l = max(((d,l) for d in (1,2) for l in (1,2)),key=lambda pair:metric(*pair))
m = tree(d,l).fit(data,y)
return d,l,metric(d,l),sum(int(m.predict([[x]])[0]==y) for x,y in test)/len(test)`,
    'The winner learns again on the full development set.|Cấu hình thắng học lại trên toàn bộ tập phát triển.',
    'The simplest tree wins the tie and gets only half the race cases right. The coach needs a larger race sample before using it. Check speed ranges and keep the race out of later tuning.|Cây đơn giản nhất thắng khi hoà và chỉ đoán đúng nửa số ca đua. Huấn luyện viên cần thêm lượt đua trước khi dùng cây. Đội nên kiểm khoảng tốc độ và giữ cuộc đua ngoài các lần chỉnh sau.',sk),
  viet('A tie without the test set|Phá thế hoà trước khi mở tập test',
    'A search tool ranks manual pages for technicians. The team tunes the number of pages to retrieve and prefers consistent results across workshops when mean scores tie.|Công cụ tìm kiếm xếp trang hướng dẫn cho thợ. Đội chỉnh số trang cần lấy và ưu tiên kết quả ổn định giữa các xưởng khi điểm trung bình bằng nhau.',
    'Each entry is (unique positive integer page limit, nonempty list of workshop scores from 0 to 1) with the same workshops in order. Choose the highest mean, then the smallest range (max minus min), then the lowest limit. Compare before rounding. Return (limit int, mean float, range float). Empty entries give None.|Mỗi mục gồm giới hạn số trang nguyên dương duy nhất và danh sách điểm từ 0 đến 1 của các xưởng, có dữ liệu và cùng thứ tự xưởng. Chọn trung bình cao nhất, rồi khoảng dao động nhỏ nhất bằng max trừ min, rồi giới hạn thấp nhất. So trước khi làm tròn. Trả tuple giới hạn kiểu int, trung bình và khoảng dao động kiểu float. entries rỗng trả None.',
    'pages(entries)', `from statistics import fmean
if not entries:
    return None
choices = [(-fmean(s),max(s)-min(s),k) for k,s in entries]
loss,spread,limit = min(choices)
return limit,round(-loss,3),round(float(spread),3)`,
    [['[(2,[0.5,1]),(4,[0.75,0.75])]', '(4, 0.75, 0.0)'],['[(6,[1,0]),(3,[0,1])]', '(3, 0.5, 1.0)'],['[(1,[0.5,0.5]),(8,[1,0.5])]', '(8, 0.75, 0.5)'],['[]','None']],
    [['Check variation after the mean.|Bạn kiểm độ dao động sau trung bình.','max(s)-min(s)','min(s)-max(s)'],['Give the mean first priority.|Bạn ưu tiên trung bình trước.','-fmean(s)','fmean(s)']],
    `from statistics import fmean
if not entries:
    return None
def priority(e):
    k,s = e
    return fmean(s),min(s)-max(s),-k
k,s = max(entries,key=priority)
return k,round(fmean(s),3),round(float(max(s)-min(s)),3)`,
    'Keep test scores out of the tie rule.|Bạn giữ điểm test ngoài quy tắc phá hoà.',
    'Four pages tie on mean and avoid the drop in one workshop. The team needs fresh queries before releasing the setting. Measure response time and check whether the retrieved pages actually help the repair.|Giới hạn 4 trang cho cùng điểm trung bình và tránh được lần tụt điểm ở 1 xưởng. Đội cần câu hỏi mới trước khi phát hành cấu hình. Bạn nên đo thời gian phản hồi và kiểm xem trang lấy về có giúp sửa máy không.',tron)
);
