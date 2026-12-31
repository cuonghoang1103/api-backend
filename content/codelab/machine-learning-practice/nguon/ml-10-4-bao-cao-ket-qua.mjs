import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-10-4-bao-cao-ket-qua',
  doc('Two averages at the pool|Hai điểm trung bình ở hồ bơi',
    'A pool predicts crowded sessions. The manager sees two equal mean accuracies and asks what happened on the worst day. Both models faced the same days in the same order.|Hồ bơi dự báo các buổi đông khách. Quản lý thấy 2 điểm chính xác trung bình bằng nhau và muốn biết ngày tệ nhất ra sao. Hai mô hình gặp cùng các ngày theo cùng thứ tự.',
    `a = [0.75,0.75]
b = [0.5,1.0]`,
    ['sum(a)/len(a)==sum(b)/len(b)','min(b)','max(b)-min(b)'],['True','0.5','0.5'],
    [['Use both days for each mean.|Bạn tính cả hai ngày cho mỗi trung bình.',0,'False'],['Read the lowest observed score.|Bạn xem điểm thấp nhất đã đo.',1,'0.75']],
    'A range describes observed variation only.|Khoảng dao động mô tả những lần đã đo.',
    'The second model ranges from 0.5 to 1.0. The pool needs more days before choosing a model. Check busy holidays separately because these endpoints cannot bound future scores.|Điểm mô hình thứ 2 dao động từ 0,5 đến 1,0. Hồ bơi cần thêm ngày trước khi chọn mô hình. Đội nên kiểm riêng ngày lễ đông khách vì hai đầu mút ấy chưa cho biết giới hạn điểm tương lai.'),
  viet('Report the spread|Báo cả độ phân tán',
    'A language lab tests a speech recogniser across recording sessions. The reviewer needs a summary of the observed scores. Training sets share recordings, so the spread is descriptive and cannot serve as a confidence interval.|Phòng thu tiếng thử bộ nhận dạng giọng nói qua nhiều buổi. Người duyệt cần tóm tắt các điểm đã đo. Các tập học dùng chung bản thu nên độ phân tán chỉ để mô tả, chưa thể dùng làm khoảng tin cậy.',
    'Rows list (noise in dB, recognition success flag 0 or 1) in time order. Use cross_val_score with accuracy, DecisionTreeClassifier(max_depth=1, random_state=42) and TimeSeriesSplit(n_splits=3, test_size=2, gap=1). Return (list of three accuracies in order, mean, population standard deviation, minimum, maximum) as floats. Divide the sum of squared deviations by 3 before taking the square root. Fewer than eight rows give None.|rows gồm độ ồn dB và cờ nhận dạng đúng 0 hoặc 1 theo thời gian. Dùng cross_val_score với accuracy, DecisionTreeClassifier(max_depth=1, random_state=42) và TimeSeriesSplit(n_splits=3, test_size=2, gap=1). Trả tuple danh sách 3 điểm theo thứ tự, trung bình, độ lệch chuẩn tổng thể, nhỏ nhất và lớn nhất kiểu float. Chia tổng bình phương độ lệch cho 3 rồi lấy căn bậc 2. Dưới 8 dòng trả None.',
    'report(rows)', `from sklearn.model_selection import TimeSeriesSplit,cross_val_score
from sklearn.tree import DecisionTreeClassifier
from statistics import fmean,pstdev
if len(rows)<8:
    return None
cv = TimeSeriesSplit(n_splits=3,test_size=2,gap=1)
tree = DecisionTreeClassifier(max_depth=1,random_state=42)
scores = cross_val_score(tree,[[x] for x,y in rows],[y for x,y in rows],cv=cv,scoring='accuracy').tolist()
return scores,round(fmean(scores),3),round(pstdev(scores),3),min(scores),max(scores)`,
    [['[(1,0),(9,1)]*4','([0.5, 1.0, 1.0], 0.833, 0.236, 0.5, 1.0)'],['[(1,0),(9,1)]*5','([1.0, 1.0, 1.0], 1.0, 0.0, 1.0, 1.0)'],['[(1,1)]*8','([1.0, 1.0, 1.0], 1.0, 0.0, 1.0, 1.0)'],['[]','None']],
    [['Use the population spread.|Bạn tính độ phân tán tổng thể.','from statistics import fmean,pstdev','from statistics import fmean,stdev as pstdev'],['Keep the gap before every test.|Bạn giữ khoảng trống trước mỗi lượt kiểm.','gap=1','gap=0']],
    `from sklearn.model_selection import TimeSeriesSplit
from sklearn.tree import DecisionTreeClassifier
if len(rows)<8:
    return None
scores = []
for a,b in TimeSeriesSplit(n_splits=3,test_size=2,gap=1).split(rows):
    m = DecisionTreeClassifier(random_state=42,max_depth=1)
    m.fit([[rows[i][0]] for i in a],[rows[i][1] for i in a])
    preds = m.predict([[rows[i][0]] for i in b]).tolist()
    scores.append(sum(p==rows[i][1] for i,p in zip(b,preds))/len(b))
mean = sum(scores)/3
sd = (sum((v-mean)**2 for v in scores)/3)**0.5
return scores,round(mean,3),round(sd,3),min(scores),max(scores)`,
    'The first training window can contain just one row.|Cửa sổ học đầu tiên có thể chỉ chứa 1 dòng.',
    'The first three sessions average 0.833 with a standard deviation of 0.236. The lab needs more recordings before release. Report the split dates, model version and errors for each accent.|3 lượt đầu đạt trung bình 0,833 với độ lệch chuẩn 0,236. Phòng thu cần thêm bản ghi trước khi phát hành. Đội nên báo ngày chia dữ liệu, phiên bản mô hình và lỗi theo từng giọng vùng miền.',{...sk,...tron}),
  viet('The difference behind rounded scores|Chênh lệch sau các điểm làm tròn',
    'A radio station tests two systems for detecting silence. A report subtracts rounded scores and hides a small gain. The editor wants each period’s difference and the number of periods with an improvement.|Đài phát thanh thử hai hệ thống phát hiện khoảng lặng. Báo cáo trừ các điểm đã làm tròn nên che mất một mức tăng nhỏ. Biên tập viên muốn biết chênh lệch từng kỳ và số kỳ có cải thiện.',
    'Periods lists (old accuracy, new accuracy) as fractions in time order. Return (list of new minus old differences, mean difference, number of strict improvements) with floats and an int. Use original scores for all calculations and comparisons. Empty gives None.|periods gồm cặp tỷ lệ đúng cũ và mới theo thứ tự thời gian. Trả tuple danh sách chênh lệch mới trừ cũ, trung bình chênh lệch kiểu float và số kỳ tăng thực sự kiểu int. Dùng số gốc cho mọi phép tính và so sánh. Rỗng trả None.',
    'broadcast(periods)', `if not periods:
    return None
diff = [new-old for old,new in periods]
return [round(float(d),3) for d in diff],round(sum(diff)/len(diff),3),sum(d>0 for d in diff)`,
    [['[(0.7124,0.7126),(0.8,0.79)]','([0.0, -0.01], -0.005, 1)'],['[(0.8,0.8),(0.5,0.7)]','([0.0, 0.2], 0.1, 1)'],['[(0.1234,0.1246)]','([0.001], 0.001, 1)'],['[]','None']],
    [['Subtract before rounding.|Bạn trừ trước khi làm tròn.','new-old','round(new,3)-round(old,3)'],['Count gains before rounding.|Bạn đếm kỳ tăng trước khi làm tròn.','d>0','round(d,3)>0']],
    `from statistics import fmean
if not periods:
    return None
delta = [b-a for a,b in periods]
wins = sum(b>a for a,b in periods)
return list(map(lambda x:round(float(x),3),delta)),round(fmean(delta),3),wins`,
    'Keep the unrounded differences until the final display.|Bạn giữ chênh lệch gốc đến bước hiển thị cuối.',
    'The first period improves by 0.0002 even though the display shows zero. The station needs a longer trial before switching systems. Check missed interruptions and false alarms during quiet music.|Kỳ đầu tăng 0,0002 dù bảng hiện 0. Đài cần thử lâu hơn trước khi đổi hệ thống. Đội nên kiểm số lần mất tiếng bị bỏ sót và báo nhầm khi nhạc nhỏ.',tron)
);
