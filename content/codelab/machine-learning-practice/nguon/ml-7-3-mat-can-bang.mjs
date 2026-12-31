import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-7-3-mat-can-bang',
  doc('A rare cancellation|Một chuyến huỷ hiếm gặp',
    'A tour desk sees one cancelled trip among 100. The first system never warns, while the second warns on 10 trips including the cancellation. For training, a copy of the rare example adds no new trip and removing normal trips loses information. Keep the original mix for evaluation.|Quầy du lịch có 1 chuyến huỷ trong 100 chuyến. Máy đầu im lặng suốt đợt, còn máy thứ 2 báo 10 chuyến, trong đó có chuyến bị huỷ. Khi học, chép thêm phiếu hiếm không tạo ra chuyến mới, còn bớt chuyến bình thường thì mất thông tin. Bạn giữ tỷ lệ gốc khi chấm.',
    `n = 100
cancelled = 1
alerts = 10
caught = 1`,
    ['(n-cancelled)/n','caught/alerts','caught/cancelled'],['0.99','0.1','1.0'],
    [['The quiet system misses all cancellations.|Máy im lặng bỏ sót mọi chuyến huỷ.',0,'1.0'],['Use the alert count for precision.|Bạn dùng số lượt báo để tính precision.',1,'0.01']],
    'Use the first system only for the first expression.|Chỉ biểu thức đầu dùng máy thứ nhất.',
    'A 99% accuracy report hides the only cancellation. The desk needs more cancellations before choosing a system. It also needs a budget for nine false alerts per hit.|Báo cáo đúng 99 % che khuất chuyến huỷ duy nhất. Quầy cần thêm ca huỷ để chọn hệ thống. Quản lý cũng cần tính sức xử lý 9 lần báo nhầm cho mỗi lần báo đúng.'),
  viet('Weighting the rare class|Tăng trọng lượng cho lớp hiếm',
    'A battery plant has identical readings for a run of cells, some of which fail later. The analyst wants to isolate the effect of class weighting on this deliberately uninformative input.|Xưởng pin có một lô với số đo giống hệt nhau, nhưng sau đó vài viên bị lỗi. Người phân tích muốn tách riêng tác dụng của trọng số lớp trên đầu vào cố ý không phân biệt được các viên pin.',
    'Labels lists 0 for good and 1 for faulty, with both classes present if nonempty. Use a single constant feature equal to 1 for every cell. Fit default LogisticRegression twice, first unweighted then with class_weight="balanced". Return (plain risk below 0.35, balanced risk between 0.4 and 0.6, balanced risk exceeds plain risk by more than 0.05) as bools, using predict_proba for class 1 on [[1]]. Empty gives None.|labels liệt kê 0 cho pin tốt và 1 cho pin lỗi. Nếu có dữ liệu thì đủ hai lớp. Bạn dùng 1 cột hằng bằng 1 cho mọi viên, học LogisticRegression mặc định rồi học lại với class_weight="balanced". Trả tuple 3 bool báo xác suất thường dưới 0,35, xác suất cân lớp nằm giữa 0,4 và 0,6, xác suất cân lớp cao hơn xác suất thường trên 0,05. Dùng predict_proba lớp 1 trên [[1]]. Rỗng trả None.',
    'weight(labels)', `from sklearn.linear_model import LogisticRegression
if not labels:
    return None
x = [[1] for _ in labels]
def risk(w):
    m = LogisticRegression(class_weight=w).fit(x,labels)
    return float(m.predict_proba([[1]])[0,1])
p,q = risk(None),risk('balanced')
return p<0.35, 0.4<q<0.6, q>p+0.05`,
    [['[0]*9+[1]','(True, True, True)'],['[1,0,0,0]','(True, True, True)'],['[1]*2+[0]*18','(True, True, True)'],['[0,1]*4','(False, True, False)'],['[1]*8+[0]*2','(False, True, False)'],['[]','None']],
    [['Balance only the second fit.|Bạn chỉ cân lớp ở lần học thứ 2.','risk(\'balanced\')','risk(None)'],['Read the rare class column.|Bạn đọc cột của lớp hiếm.','[0,1]','[0,0]']],
    `from sklearn.linear_model import LogisticRegression
if not labels:
    return None
data = [[1]]*len(labels)
a = LogisticRegression().fit(data,labels)
b = LogisticRegression(class_weight='balanced').fit(data,labels)
p = a.predict_proba(data).tolist()[0][-1]
q = b.predict_proba(data).tolist()[0][-1]
return p<0.35,abs(q-0.5)<0.1,q-p>0.05`,
    'Balanced weights give each class equal total weight here.|Trong ví dụ này, cân lớp cho mỗi lớp cùng tổng trọng lượng.',
    'With no useful feature, weighting moves the fitted probability towards one half. The plant cannot use that as a failure rate. Check calibration on an untouched batch with the original class mix.|Với cột hằng, cân lớp đẩy xác suất dự báo về gần 0,5. Xưởng chưa thể dùng số ấy làm tỷ lệ hỏng. Đội cần kiểm độ chuẩn xác của xác suất trên lô riêng giữ nguyên tỷ lệ lớp.',sk),
  viet('A limit on inspections|Giới hạn số lượt kiểm',
    'A seed warehouse checks bags for pests. Staff can inspect only a fixed number in the rehearsal batch, and a missed case costs more than a false alarm.|Kho hạt giống kiểm sâu mọt. Trong đợt diễn tập, nhân viên chỉ kiểm được một số bao nhất định, còn bỏ sót thì tốn hơn báo nhầm.',
    'Valid and test list (pest flag 0 or 1, risk from 0 to 1). Thresholds lists candidate cutoffs. Flag scores at least the cutoff. Cost is FP + 4·FN, counting false alarms and misses. Choose the lowest validation cost among cutoffs flagging at most cap bags on valid, breaking ties by higher cutoff. Return (cutoff as float, validation cost, test cost, number of test alerts) with three ints after the cutoff. Do not adjust for test workload. Empty input list or no feasible cutoff gives None.|valid và test gồm cặp cờ có sâu 0 hoặc 1 và điểm rủi ro từ 0 đến 1. thresholds liệt kê ngưỡng thử. Báo khi điểm từ ngưỡng trở lên. Chi phí bằng FP + 4·FN với FP là số báo nhầm, FN là số bỏ sót. Chọn chi phí thấp nhất trên valid trong các ngưỡng báo tối đa cap bao ở valid, hoà thì lấy ngưỡng cao hơn. Trả tuple ngưỡng kiểu float, chi phí valid, chi phí test và số cảnh báo test kiểu int. Giữ ngưỡng dù số cảnh báo test thay đổi. Có danh sách rỗng hoặc thiếu ngưỡng phù hợp thì trả None.',
    'budget(valid, test, thresholds, cap)', `if not valid or not test:
    return None
def tally(rows,t):
    fp = sum(y==0 and p>=t for y,p in rows)
    fn = sum(y==1 and p<t for y,p in rows)
    return fp+4*fn, sum(p>=t for y,p in rows)
candidates = [(tally(valid,t)[0],-t) for t in thresholds if tally(valid,t)[1]<=cap]
if not candidates:
    return None
loss,neg = min(candidates)
return float(-neg),loss,*tally(test,-neg)`,
    [['[(1,0.4),(0,0.8),(0,0.1)], [(1,0.9),(0,0.4)], [0.3,0.7], 2','(0.3, 1, 1, 2)'],['[(1,0.4),(0,0.8)], [(1,0.5)], [0.3,0.7], 1','(0.7, 5, 4, 0)'],['[(1,0.9)], [(0,0.4)], [0.3,0.7], 1','(0.7, 0, 0, 0)'],['[(0,0.9)], [(0,0.1)], [0.3], 0','None'],['[], [], [], 1','None']],
    [['Choose on validation data.|Bạn chọn trên tập xác nhận.','tally(valid,t)[0]','tally(test,t)[0]'],['Check staff capacity.|Bạn kiểm sức xử lý của nhân viên.','<=cap','<=len(valid)']],
    `if not valid or not test:
    return None
def cost(rows,t):
    flagged = [y for y,p in rows if p>=t]
    return flagged.count(0)+4*(sum(y for y,p in rows)-sum(flagged)),len(flagged)
possible = [t for t in thresholds if cost(valid,t)[1]<=cap]
if not possible:
    return None
best = min(possible,key=lambda t:(cost(valid,t)[0],-t))
return float(best),cost(valid,best)[0],*cost(test,best)`,
    'Count every alert against the cap, including correct ones.|Bạn tính cả báo đúng vào giới hạn xử lý.',
    'The lower cutoff saves a missed bag during rehearsal. The warehouse needs more batches before adopting it. Check whether the inspection team can handle the peak load.|Ngưỡng thấp giúp tránh bỏ sót 1 bao khi diễn tập. Kho cần thử thêm nhiều đợt trước khi áp dụng. Quản lý phải kiểm xem nhân viên có xử lý kịp lúc cao điểm không.')
);
