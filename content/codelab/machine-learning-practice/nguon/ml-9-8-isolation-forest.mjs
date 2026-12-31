import { modun, doc, viet, sk, dai } from './_ml.mjs';

export default modun('ml-9-8-isolation-forest',
  doc('How strange is this rattle?|Tiếng rung này lạ tới đâu?',
    'An escalator normally vibrates at levels 10 to 12. The technician turns each new reading into a z-score with the mean and spread of normal days, and checks readings whose size is above 3.|Thang cuốn thường rung ở mức 10 tới 12. Thợ đổi mỗi số đo mới thành điểm z bằng trung bình và độ trải của những ngày bình thường, rồi kiểm các số đo có độ lớn vượt 3.',
    `normal = [10, 10, 12, 12]
mean = sum(normal)/len(normal)
spread = (sum((x - mean)**2 for x in normal)/len(normal))**0.5
def z(x):
    return (x - mean)/spread`,
    ['z(15)','z(8)','[abs(z(x)) > 3 for x in (15, 8, 7)]'],['4.0','-3.0','[True, False, True]'],
    [['A quiet escalator has a negative z-score.|Thang rung ít hơn thường lệ có điểm z âm.',1,'3.0'],['A size of exactly 3 is not above 3.|Độ lớn đúng bằng 3 thì chưa vượt 3.',2,'[True, True, True]']],
    'Find the mean and the spread before scoring anything.|Bạn tìm trung bình và độ trải trước khi chấm số nào.',
    'Readings 15 and 7 are checked and 8 just escapes. The limit of 3 is a habit, not a law of machines. Four normal readings are far too few, and an escalator stuck at 11 for hours would never be flagged by this rule.|Số đo 15 và 7 được kiểm, còn 8 vừa đủ thoát. Mốc 3 là thói quen chứ không phải quy luật của máy móc. Bốn số đo bình thường là quá ít, và một chiếc thang bị treo ở mức 11 suốt nhiều giờ cũng chẳng bao giờ bị luật này gọi tên.'),
  viet('Six alarms, one broken door|Sáu chuông báo, một cánh cửa hỏng',
    'A cold truck sends an alarm every few minutes while its door is open. The night guard can check only a few cases, and one door has already filled the whole list.|Xe đông lạnh cứ vài phút lại báo động khi cửa còn hở. Người trực đêm chỉ kiểm được vài vụ, mà một cánh cửa đã chiếm hết cả danh sách.',
    `alarms is a list of (truck, minute) in any order, minute is an int. quiet is a positive int.
Two alarms of the same truck that follow each other in time belong to one case when the later minute minus the earlier minute is at most quiet. Otherwise a new case starts. Different trucks never share a case. Repeated identical alarms count separately.
Return a list of (truck, first minute, last minute, number of alarms), sorted by first minute, then by truck name.|alarms là danh sách cặp (xe, phút) theo thứ tự bất kỳ, phút là int. quiet là số nguyên dương.
Hai lần báo liền nhau theo thời gian của cùng một xe thuộc một vụ khi phút sau trừ phút trước không quá quiet. Ngược lại thì bắt đầu vụ mới. Xe khác nhau không bao giờ chung vụ. Các lần báo trùng hệt nhau được đếm riêng.
Trả danh sách bộ bốn (xe, phút đầu, phút cuối, số lần báo), xếp theo phút đầu rồi tới tên xe.`,
    'cases(alarms, quiet)', `found = []
last = None
for truck, minute in sorted(alarms):
    if last and last[0] == truck and minute-last[2] <= quiet:
        last[2] = minute
        last[3] += 1
    else:
        last = [truck, minute, minute, 1]
        found.append(last)
return sorted((tuple(c) for c in found), key=lambda c: (c[1], c[0]))`,
    [["[('T2',30),('T1',5),('T1',9),('T1',40),('T1',14),('T2',31)], 5","[('T1', 5, 14, 3), ('T2', 30, 31, 2), ('T1', 40, 40, 1)]"],["[('b',1),('a',1),('b',4)], 2","[('a', 1, 1, 1), ('b', 1, 1, 1), ('b', 4, 4, 1)]"],["[('x',7),('x',7),('x',17)], 10","[('x', 7, 17, 3)]"],['[], 3','[]'],["[('x',0),('x',6),('x',12),('x',18)], 6","[('x', 0, 18, 4)]"]],
    [['Compare with the previous alarm, not the first one.|Bạn so với lần báo ngay trước, không so với lần đầu.','minute-last[2] <= quiet','minute-last[1] <= quiet'],['A gap equal to quiet stays in the same case.|Khoảng cách đúng bằng quiet vẫn thuộc cùng một vụ.','minute-last[2] <= quiet','minute-last[2] < quiet'],['Two trucks are two cases.|Hai xe là hai vụ.','last[0] == truck and ','']],
    `by_truck = {}
for truck, minute in alarms:
    by_truck.setdefault(truck, []).append(minute)
result = []
for truck, minutes in by_truck.items():
    minutes.sort()
    group = [minutes[0]]
    for m in minutes[1:]:
        if m-group[-1] > quiet:
            result.append((truck, group[0], group[-1], len(group)))
            group = []
        group.append(m)
    result.append((truck, group[0], group[-1], len(group)))
result.sort(key=lambda c: c[0])
result.sort(key=lambda c: c[1])
return result`,
    'Sort by truck and time before you group.|Bạn xếp theo xe và thời gian trước khi gom.',
    'Six alarms become three cases, so the guard has room for the other truck. Precision should be counted per case, because repeats would make the detector look better or worse than it is. The company must agree on the quiet time with the drivers.|Sáu lần báo còn lại 3 vụ nên người trực có chỗ cho chiếc xe kia. Tỷ lệ báo đúng nên tính theo vụ, vì các lần lặp khiến máy trông giỏi hơn hoặc dở hơn thực tế. Công ty cần thống nhất khoảng quiet với các tài xế.'),
  viet('400 degrees, same score as 260|400 độ mà điểm y như 260 độ',
    'A pizza oven is watched by an isolation forest trained on normal heat. The boss sees the same score for a slightly hot oven and for an oven on fire, and asks for a plain limit beside the model.|Lò pizza được theo dõi bằng Isolation Forest học từ nhiệt độ bình thường. Sếp thấy lò hơi nóng và lò đang cháy nhận cùng một điểm, nên yêu cầu thêm một giới hạn rõ ràng cạnh mô hình.',
    `train is a list of at least 20 normal temperatures, not all equal. a and b are two new temperatures. low <= high are the limits written in the oven manual.
Fit IsolationForest(n_estimators=25, random_state=0) on train only, with the temperature as the single column. Compare score_samples for a and b.
Return (same score, a outside, b outside) as three bools. same score is True when the two scores differ by less than 1e-9. A temperature is outside when it is below low or above high.
The test data is chosen so that the first answer does not depend on random_state.|train là danh sách ít nhất 20 nhiệt độ bình thường, có ít nhất 2 giá trị khác nhau. a và b là hai nhiệt độ mới. low <= high là giới hạn ghi trong sổ tay của lò.
Bạn cho IsolationForest(n_estimators=25, random_state=0) học chỉ trên train, với nhiệt độ là cột duy nhất. So score_samples của a và b.
Trả tuple (cùng điểm, a vượt giới hạn, b vượt giới hạn) gồm 3 bool. Cờ cùng điểm là True khi hai điểm lệch nhau dưới 1e-9. Nhiệt độ vượt giới hạn khi thấp hơn low hoặc cao hơn high.
Dữ liệu chấm được chọn sao cho câu trả lời đầu không phụ thuộc random_state.`,
    'oven_check(train, a, b, low, high)', `from sklearn.ensemble import IsolationForest
forest = IsolationForest(n_estimators=25, random_state=0).fit([[t] for t in train])
first, second = forest.score_samples([[a], [b]]).tolist()
def outside(t):
    return t < low or t > high
return abs(first-second) < 1e-9, outside(a), outside(b)`,
    [['list(range(220,250)), 260, 400, 200, 280','(True, False, True)'],['list(range(220,250)), 235, 400, 200, 280','(False, False, True)'],['list(range(220,250)), 20, 150, 200, 280','(True, True, True)'],['list(range(180,200))*2, 280, 280, 200, 280','(True, False, False)'],['list(range(220,250)), 250, 199, 200, 249','(False, True, True)']],
    [['The two new readings must stay out of training.|Hai số đo mới phải nằm ngoài phần học.','fit([[t] for t in train])','fit([[t] for t in train]+[[a], [b]])'],['A temperature equal to a limit is allowed.|Nhiệt độ đúng bằng giới hạn vẫn được phép.','t < low or t > high','t <= low or t >= high'],['Use the manual’s limits, not the hottest training day.|Bạn dùng giới hạn trong sổ tay, không dùng ngày nóng nhất đã học.','t < low or t > high','t < min(train) or t > max(train)']],
    `import numpy as np
from sklearn.ensemble import IsolationForest
X = np.array(train, float).reshape(-1, 1)
model = IsolationForest(random_state=0, n_estimators=25)
model.fit(X)
s = model.score_samples(np.array([a, b], float).reshape(-1, 1))
flags = [not (low <= t <= high) for t in (a, b)]
return bool(np.isclose(s[0], s[1], rtol=0, atol=1e-9)), *flags`,
    'Beyond the hottest training day, every tree sends the reading down the same path.|Vượt quá ngày nóng nhất đã học, cây nào cũng đưa số đo theo cùng một đường.',
    'The forest has never seen anything above 249, so 260 and 400 look the same to it. The plain limit catches the dangerous one. Keep both checks, review old alarms with the cooks, and retrain when the oven or the season changes.|Rừng cây chưa từng thấy số nào trên 249 nên với nó 260 và 400 y như nhau. Giới hạn đơn giản bắt được ca nguy hiểm. Bạn nên giữ cả hai phép kiểm, xem lại các lần báo cũ cùng đầu bếp và dạy lại khi đổi lò hay đổi mùa.',sk),
  viet('Normal speed, normal heat, wrong pair|Tốc độ ổn, nhiệt ổn, ghép lại thì sai',
    'A cable factory watches motors whose heat rises with speed. A failing motor can be hot at low speed while both numbers stay inside the usual range. The team compares two detectors on checked cases, then reports once on the final batch.|Nhà máy cáp theo dõi các động cơ có nhiệt tăng theo tốc độ. Động cơ sắp hỏng có thể nóng ở tốc độ thấp trong khi cả hai con số vẫn nằm trong khoảng quen thuộc. Đội so hai cách phát hiện trên các ca đã kiểm rồi báo cáo đúng một lần trên đợt cuối.',
    `train is a list of (speed, heat) from normal motors. valid and test are lists of (speed, heat, faulty), faulty is 0 or 1. k is at least 1 and not larger than the length of valid or test.
Fit StandardScaler on train and scale every row with it. Detector 'range' scores a row with the larger absolute value of its two scaled numbers. Detector 'lof' is LocalOutlierFactor(n_neighbors=5, novelty=True) fitted on the scaled train rows, and its score for a row is minus score_samples.
For each detector, inspect the k rows of valid with the highest scores, equal scores keep the order of the list. Choose the detector that finds more faulty motors, and 'range' on a tie. Do not refit.
Inspect k rows of test with the chosen detector in the same way.
Return (chosen name, faulty found in valid, faulty found in test, share of the k test inspections that were faulty, faulty motors missed in test) with ints for the counts and a float for the share.|train là danh sách cặp (tốc độ, nhiệt) của động cơ bình thường. valid và test là danh sách bộ ba (tốc độ, nhiệt, hỏng), hỏng là 0 hoặc 1. k ít nhất là 1 và không vượt quá độ dài của valid hay test.
Bạn cho StandardScaler học trên train rồi chuẩn hoá mọi dòng bằng bộ đó. Cách 'range' chấm mỗi dòng bằng trị tuyệt đối lớn hơn trong hai số đã chuẩn hoá. Cách 'lof' là LocalOutlierFactor(n_neighbors=5, novelty=True) học trên các dòng train đã chuẩn hoá, điểm của một dòng là số đối của score_samples.
Với mỗi cách, kiểm k dòng của valid có điểm cao nhất, bằng điểm thì giữ thứ tự trong danh sách. Chọn cách tìm được nhiều động cơ hỏng hơn, hoà thì chọn 'range'. Chọn xong không học lại.
Kiểm k dòng của test bằng cách đã chọn theo đúng quy tắc đó.
Trả tuple (tên cách đã chọn, số hỏng tìm được trong valid, số hỏng tìm được trong test, tỷ lệ hỏng trong k lượt kiểm của test, số động cơ hỏng bị bỏ sót trong test), các số đếm kiểu int, tỷ lệ kiểu float.`,
    'motor_watch(train, valid, test, k)', `from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler().fit(train)
lof = LocalOutlierFactor(n_neighbors=5, novelty=True).fit(scaler.transform(train))
def found(name, rows):
    Z = scaler.transform([r[:2] for r in rows])
    if name == 'range':
        score = abs(Z).max(axis=1).tolist()
    else:
        score = (-lof.score_samples(Z)).tolist()
    top = sorted(range(len(rows)), key=lambda i: -score[i])[:k]
    return sum(rows[i][2] for i in top)
hits = {name: found(name, valid) for name in ('range', 'lof')}
chosen = 'lof' if hits['lof'] > hits['range'] else 'range'
caught = found(chosen, test)
return chosen, hits[chosen], caught, caught/k, sum(r[2] for r in test)-caught`,
    [['[(i, 2*i+i%3) for i in range(30)], [(5,40,1),(25,12,1),(28,57,0),(1,3,0),(15,31,0)], [(3,30,1),(29,58,0),(26,20,1),(10,21,0),(0,1,0),(12,25,1)], 2',"('lof', 2, 2, 1.0, 1)"],['[(i, 2*i+i%3) for i in range(30)], [(60,120,1),(14,29,0),(2,5,0)], [(80,161,1),(5,30,1),(7,15,0)], 1',"('range', 1, 1, 1.0, 1)"],['[(i, 2*i+i%3) for i in range(30)], [(4,38,1),(29,59,0),(0,0,0)], [(6,13,0),(20,8,0),(9,19,0)], 1',"('lof', 1, 0, 0.0, 0)"]],
    [['Choose the detector on the checked cases, not on the final batch.|Bạn chọn cách phát hiện trên ca đã kiểm, không chọn trên đợt cuối.','found(name, valid) for name','found(name, test) for name'],['A tie keeps the simpler detector.|Hoà thì giữ cách đơn giản hơn.',"hits['lof'] > hits['range']","hits['lof'] >= hits['range']"],['Inspect the strangest motors first.|Bạn kiểm động cơ lạ nhất trước.','key=lambda i: -score[i]','key=lambda i: score[i]']],
    `import numpy as np
from sklearn.neighbors import LocalOutlierFactor
A = np.array(train, float)
mean, std = A.mean(axis=0), A.std(axis=0)
model = LocalOutlierFactor(novelty=True, n_neighbors=5)
model.fit((A-mean)/std)
V, T = np.array(valid, float), np.array(test, float)
detectors = [('range', lambda Z: np.abs(Z).max(axis=1)), ('lof', lambda Z: -model.score_samples(Z))]
def hits(f, D):
    order = np.argsort(-f((D[:, :2]-mean)/std), kind='stable')[:k]
    return int(D[order, 2].sum())
name, f = max(detectors, key=lambda d: hits(d[1], V))
caught = hits(f, T)
return name, hits(f, V), caught, caught/k, int(T[:, 2].sum())-caught`,
    'Plot speed against heat and find the two faulty motors by eye.|Bạn vẽ nhiệt theo tốc độ rồi tìm hai động cơ hỏng bằng mắt.',
    'The range rule inspects fast healthy motors, while the neighbour method finds both odd pairs. Its two test inspections are right, yet one faulty motor with ordinary numbers is missed. Before relying on it, the factory needs more confirmed faults and a small random check of motors that raised no alarm.|Luật theo khoảng lại đi kiểm động cơ khoẻ chạy nhanh, còn cách so hàng xóm tìm ra cả hai cặp số lạ. Hai lượt kiểm ở đợt cuối đều trúng, vậy mà vẫn sót 1 động cơ hỏng có số đo bình thường. Trước khi dựa vào cách này, nhà máy cần thêm ca hỏng đã xác nhận và nên kiểm ngẫu nhiên vài động cơ chưa bị báo.',dai)
);
