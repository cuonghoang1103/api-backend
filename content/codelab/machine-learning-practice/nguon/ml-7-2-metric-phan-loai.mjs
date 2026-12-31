import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-7-2-metric-phan-loai',
  doc('A quiet alarm|Báo động im lặng',
    'A freezer alarm flags spoiled batches. The positive class is spoilage. The counts are true negatives, false positives, false negatives and true positives in that order.|Còi kho đông báo các mẻ hỏng. Mẻ hỏng là lớp dương. Các ô lần lượt đếm âm đúng, dương nhầm, âm nhầm và dương đúng.',
    `tn, fp, fn, tp = 92, 2, 5, 1`,
    ['(tn+tp)/100','round(tp/(tp+fp),3)','round(tp/(tp+fn),3)'],['0.93','0.333','0.167'],
    [['Precision counts alerts.|Precision tính trên số lần báo.',1,'0.167'],['Recall counts actual cases.|Recall tính trên số ca thật.',2,'0.333']],
    'Compare the number of alerts with the number of spoiled batches.|Bạn đối chiếu số lần báo với số mẻ hỏng.',
    'Accuracy is 93% but the alarm catches only one of six spoiled batches. The warehouse should hold off on automation. It needs a recall target and a cost for false alarms.|Tỷ lệ đúng đạt 93 % nhưng còi chỉ phát hiện 1 trong 6 mẻ hỏng. Kho nên hoãn tự động hoá. Quản lý cần đặt mục tiêu recall và tính chi phí báo nhầm.'),
  viet('Four cells on the repair sheet|Bốn ô trên phiếu bảo trì',
    'An elevator team checks predictions of a stuck door. A report must distinguish an empty alert list from a list of alerts that all missed.|Đội thang máy kiểm dự báo cửa kẹt. Báo cáo cần phân biệt lúc máy chưa báo lần nào với lúc mọi lần báo đều nhầm.',
    'Rows lists pairs (actual, predicted) with 1 for stuck and 0 otherwise. Return (TN,FP,FN,TP,precision,recall,F1) with four int counts and three floats. TN and TP are correct negatives and positives. FP counts false alerts and FN counts missed positives. Use TP/(TP+FP), TP/(TP+FN) and 2TP/(2TP+FP+FN). Use None for a zero denominator, including on empty input.|rows gồm cặp nhãn thật và nhãn đoán, 1 là kẹt, 0 là bình thường. Trả tuple TN, FP, FN, TP kiểu int rồi precision, recall và F1 kiểu float. TN và TP đếm âm đúng và dương đúng. FP đếm báo nhầm, FN đếm bỏ sót. Dùng TP/(TP+FP), TP/(TP+FN) và 2TP/(2TP+FP+FN). Mẫu số bằng 0 thì trả None cho chỉ số đó, kể cả khi rỗng.',
    'door(rows)', `tn = rows.count((0,0))
fp = rows.count((0,1))
fn = rows.count((1,0))
tp = rows.count((1,1))
def ratio(a,b):
    return a/b if b else None
return tn,fp,fn,tp,ratio(tp,tp+fp),ratio(tp,tp+fn),ratio(2*tp,2*tp+fp+fn)`,
    [['[(0,0),(0,1),(1,0),(1,0),(1,1)]','(1, 1, 2, 1, 0.5, 0.3333333333333333, 0.4)'],['[(1,0)]','(0, 0, 1, 0, None, 0.0, 0.0)'],['[(0,1)]','(0, 1, 0, 0, 0.0, None, 0.0)'],['[]','(0, 0, 0, 0, None, None, None)']],
    [['Use the predicted positives for precision.|Bạn lấy số báo động làm mẫu số precision.','ratio(tp,tp+fp)','ratio(tp,tp+fn)'],['Keep undefined ratios distinct.|Bạn phân biệt tỷ lệ chưa xác định.','if b else None','if b else 0.0']],
    `from collections import Counter
counts = Counter(rows)
a,b,c,d = [counts[k] for k in ((0,0),(0,1),(1,0),(1,1))]
return a,b,c,d,d/(b+d) if b+d else None,d/(c+d) if c+d else None,2*d/(b+c+2*d) if b+c+2*d else None`,
    'Check which totals are zero before dividing.|Bạn kiểm tổng nào bằng 0 trước khi chia.',
    'One of two alerts is correct and only one of three faults is found. The team should keep manual inspection. It needs a larger fault sample and a limit on missed doors.|Trong 2 lần báo có 1 lần đúng, còn 3 ca kẹt chỉ phát hiện được 1. Đội nên tiếp tục kiểm thủ công. Họ cần thêm mẫu cửa kẹt và đặt giới hạn số ca bỏ sót.'),
  viet('A queue of cracked tiles|Hàng chờ kiểm gạch nứt',
    'A tile plant ranks tiles for inspection. The report used hard decisions for AUC, hiding how well the raw scores sort cracked tiles ahead of intact ones.|Xưởng gạch xếp hàng kiểm tra. Báo cáo dùng nhãn sau khi cắt ngưỡng để tính AUC nên che mất khả năng xếp gạch nứt lên trước gạch nguyên của điểm gốc.',
    'Rows lists (crack flag 0 or 1, risk score from 0 to 1). Use roc_auc_score and average_precision_score on raw scores. AUC is the fraction of positive-negative pairs ranked correctly, with half credit for ties. Average precision sums precision times the increase in recall as the cutoff moves down over distinct scores. Return (AUC, average precision, false positive rate, true positive rate) as floats. For the rates, flag scores at least cutoff and divide the false and true alerts by the respective actual class sizes. Return None if either class is missing.|rows gồm cặp cờ nứt 0 hoặc 1 và điểm rủi ro từ 0 đến 1. Bạn dùng roc_auc_score và average_precision_score trên điểm gốc. AUC là tỷ lệ cặp khác lớp xếp đúng, cặp hoà tính nửa điểm. Precision trung bình cộng các tích precision với phần recall tăng thêm khi hạ ngưỡng qua từng mức điểm khác nhau. Trả tuple AUC, precision trung bình, tỷ lệ dương nhầm và tỷ lệ dương đúng kiểu float. Khi tính hai tỷ lệ, báo nếu điểm từ cutoff trở lên rồi chia số báo nhầm và báo đúng cho số viên thật của lớp tương ứng. Thiếu một lớp trả None.',
    'queue(rows, cutoff)', `from sklearn.metrics import roc_auc_score, average_precision_score
if len({y for y,s in rows})<2:
    return None
truth,scores = zip(*rows)
def rate(label):
    return sum(y==label and s>=cutoff for y,s in rows)/truth.count(label)
return tuple(round(float(v),3) for v in (roc_auc_score(truth,scores),average_precision_score(truth,scores),rate(0),rate(1)))`,
    [['[(1,0.9),(0,0.8),(1,0.6),(0,0.2)], 0.7','(0.75, 0.833, 0.5, 0.5)'],['[(0,0.4),(1,0.4)], 0.6','(0.5, 0.5, 0.0, 0.0)'],['[(1,0.8),(0,0.2)], 0.9','(1.0, 1.0, 0.0, 0.0)'],['[(0,0.5)], 0.4','None'],['[], 0.5','None']],
    [['Keep the score ranking.|Bạn giữ thứ tự điểm gốc.','roc_auc_score(truth,scores)','roc_auc_score(truth,[s>=cutoff for s in scores])'],['Divide by each actual class size.|Bạn chia theo số viên thật của từng lớp.','truth.count(label)','len(rows)']],
    `from sklearn.metrics import roc_auc_score, average_precision_score, confusion_matrix
if not rows or len(set(r[0] for r in rows))<2:
    return None
y,s = zip(*rows)
tn,fp,fn,tp = confusion_matrix(y,[v>=cutoff for v in s],labels=[0,1]).ravel()
values = [roc_auc_score(y,s),average_precision_score(y,s),fp/(tn+fp),tp/(tp+fn)]
return tuple(round(float(v),3) for v in values)`,
    'Only the last two numbers depend on the cutoff.|Chỉ 2 số cuối phụ thuộc vào ngưỡng.',
    'The ranking wins three of four pairs, while the cutoff catches half the cracks. The plant needs more batches before choosing a cutoff. Check precision at the number of tiles staff can inspect.|Máy xếp đúng 3 trong 4 cặp, còn ngưỡng hiện tại phát hiện được nửa số viên nứt. Xưởng cần thêm nhiều đợt để chọn ngưỡng. Quản lý nên tính precision tại số viên mà thợ kiểm kịp.',{...sk,...tron})
);
