import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-10-5-giai-thich-mo-hinh',
  doc('One alarm explained|Giải thích một lần báo động',
    'A greenhouse estimates the risk of a broken vent. A local SHAP explanation gives signed contributions on the probability scale for one vent. Add them to the baseline to recover its prediction.|Nhà kính ước lượng nguy cơ hỏng cửa thông gió. Bảng SHAP cho riêng một cửa ghi các phần đóng góp có dấu trên thang xác suất. Bạn cộng chúng vào mức nền để khôi phục dự báo.',
    `base = 0.25
wind,age,service = 0.125,0.25,-0.125`,
    ['base+wind+age+service','wind+age+service','service<0'],['0.5','0.25','True'],
    [['Keep the baseline in the prediction.|Bạn tính cả mức nền trong dự báo.',0,'0.25'],['Preserve the sign of each contribution.|Bạn giữ dấu từng phần đóng góp.',1,'0.5']],
    'The sum of contributions measures a change from the baseline.|Tổng đóng góp đo mức lệch so với nền.',
    'The service term lowers this score by 0.125. This explanation alone cannot approve the alarm. Check other vents and test whether maintenance actually changes failure rates.|Phần bảo dưỡng kéo điểm này xuống 0,125. Lời giải thích riêng lẻ chưa đủ để duyệt báo động. Đội cần kiểm các cửa khác và thử xem bảo dưỡng có thật sự đổi tỷ lệ hỏng không.'),
  viet('Shuffle a column after training|Tráo một cột sau khi học',
    'A cinema predicts whether a screening will sell out. The engineer compares the tree’s training split credit with the loss of accuracy after rearranging one column on new screenings.|Rạp phim dự đoán suất chiếu có bán hết vé không. Kỹ sư so tỷ trọng giảm độ lẫn khi cây học với mức giảm độ chính xác sau khi tráo một cột ở các suất mới.',
    'Train and valid list (advance sales in tickets, running time in minutes, sellout flag 0 or 1). Fit DecisionTreeClassifier(max_depth=2, random_state=42) on train. For each column separately reverse its valid values, keeping the other column and labels unchanged. Return (original validation accuracy, list of two original minus shuffled accuracies, list of two feature_importances_ values) as floats in input column order. Either list empty gives None.|train và valid gồm số vé bán trước, thời lượng phút và cờ hết vé 0 hoặc 1. Học DecisionTreeClassifier(max_depth=2, random_state=42) trên train. Với từng cột riêng, đảo thứ tự giá trị cột ấy trên valid, giữ cột còn lại và nhãn theo thứ tự gốc. Trả tuple độ chính xác xác nhận gốc, danh sách 2 mức giảm bằng điểm gốc trừ điểm sau đảo và danh sách 2 giá trị feature_importances_, đều kiểu float theo thứ tự cột đầu vào. Một bên rỗng trả None.',
    'cinema(train, valid)', `from sklearn.tree import DecisionTreeClassifier
if not train or not valid:
    return None
m = DecisionTreeClassifier(max_depth=2,random_state=42)
m.fit([r[:2] for r in train],[r[2] for r in train])
x = [r[:2] for r in valid]
y = [r[2] for r in valid]
base = float(m.score(x,y))
losses = []
for j in (0,1):
    changed = [list(r) for r in x]
    for a,b in zip(changed,reversed(x)):
        a[j] = b[j]
    losses.append(base-float(m.score(changed,y)))
return base,losses,m.feature_importances_.tolist()`,
    [['[(1,90,0),(9,90,1)], [(1,80,0),(9,110,1)]','(1.0, [1.0, 0.0], [1.0, 0.0])'],['[(1,90,0),(1,110,1)], [(1,110,0),(2,90,1)]','(0.0, [0.0, -1.0], [0.0, 1.0])'],['[(1,90,1),(9,80,1)], [(1,80,0),(9,110,1)]','(0.5, [0.0, 0.0], [0.0, 0.0])'],['[], []','None']],
    [['Keep negative losses.|Bạn giữ cả mức giảm âm.','base-float(m.score(changed,y))','abs(base-float(m.score(changed,y)))'],['Keep the fitted tree fixed.|Bạn giữ nguyên cây đã học.','m.score(changed,y)','m.fit(changed,y).score(changed,y)']],
    `from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score
if not (train and valid):
    return None
a,b,t = zip(*train)
u,v,y = zip(*valid)
tree = DecisionTreeClassifier(random_state=42,max_depth=2).fit(list(zip(a,b)),t)
def acc(a,b):
    return float(accuracy_score(y,tree.predict(list(zip(a,b)))))
original = acc(u,v)
return original,[original-acc(u[::-1],v),original-acc(u,v[::-1])],list(map(float,tree.feature_importances_))`,
    'Start each shuffle from the original table.|Bạn bắt đầu mỗi lần tráo từ bảng gốc.',
    'Reversing advance sales costs a full point in the first trial. The cinema needs more screenings before using this tree. Check several shuffles and investigate correlated columns before interpreting the ranking.|Đảo số vé bán trước làm mất 1 điểm trọn vẹn ở lần thử đầu. Rạp cần thêm suất chiếu trước khi dùng cây. Đội nên thử nhiều cách tráo và xem các cột tương quan trước khi diễn giải thứ hạng.',sk),
  viet('A change across the whole table|Đổi một giá trị trên cả bảng',
    'A marina predicts whether a boat needs towing from wind speed and load. The owner wants a partial dependence check for two wind settings. The engineer also counts how often each setting appears in the reference table.|Bến du thuyền dự báo thuyền có cần kéo không dựa vào tốc độ gió và tải. Chủ bến muốn xem phụ thuộc từng phần ở 2 mức gió. Kỹ sư cũng đếm số lượt thực sự có từng mức gió trong bảng tham chiếu.',
    'Train lists (wind in km/h, load in kg, tow flag 0 or 1) with both classes when nonempty. Ref lists (wind, load) in those units. Fit DecisionTreeClassifier(max_depth=2, random_state=42) on train. For each wind value in grid, replace wind in every ref row with that value, keeping loads fixed. Return a list of (mean class 1 probability as float, number of original ref rows with that wind as int) in grid order. Any empty list gives [].|train gồm tốc độ gió km/h, tải kg và cờ kéo 0 hoặc 1, đủ hai lớp nếu có dữ liệu. ref gồm cặp gió và tải cùng đơn vị. Học DecisionTreeClassifier(max_depth=2, random_state=42) trên train. Với mỗi mức gió trong grid, thay gió ở mọi dòng ref bằng mức ấy, giữ nguyên tải. Trả danh sách tuple xác suất lớp 1 trung bình kiểu float và số dòng ref gốc có mức gió ấy kiểu int theo thứ tự grid. Có danh sách rỗng thì trả [].',
    'marina(train, ref, grid)', `from sklearn.tree import DecisionTreeClassifier
if not train or not ref:
    return []
tree = DecisionTreeClassifier(max_depth=2,random_state=42)
tree.fit([r[:2] for r in train],[r[2] for r in train])
out = []
for w in grid:
    probes = [[w,load] for wind,load in ref]
    p = tree.predict_proba(probes)[:,1]
    out.append((round(float(p.mean()),3),sum(wind==w for wind,load in ref)))
return out`,
    [['[(1,1,0),(1,9,0),(9,1,0),(9,9,1)], [(1,9),(1,1)], [9,1]','[(0.5, 0), (0.0, 2)]'],['[(1,1,1),(9,1,0)], [(9,1)], [1,9]','[(1.0, 0), (0.0, 1)]'],['[(1,1,0),(1,9,1)], [(1,1),(1,9),(1,9)], [1]','[(0.667, 3)]'],['[], [], []','[]']],
    [['Change wind in every row.|Bạn đổi gió ở mọi dòng.','[[w,load]','[[wind,load]'],['Count support in the original table.|Bạn đếm trên bảng gốc.','sum(wind==w for wind,load in ref)','len(probes)']],
    `from sklearn.tree import DecisionTreeClassifier
from statistics import fmean
if not (train and ref):
    return []
wind,load,y = zip(*train)
m = DecisionTreeClassifier(random_state=42,max_depth=2).fit(list(zip(wind,load)),y)
winds,loads = zip(*ref)
def average(w):
    return fmean(m.predict_proba([[w,v]])[0,1] for v in loads)
return [(round(average(w),3),winds.count(w)) for w in grid]`,
    'Average over the same loads at every wind speed.|Bạn lấy trung bình trên cùng các mức tải ở mọi tốc độ gió.',
    'At 9 km/h the mean rises to 0.5 even though that wind is absent from the reference rows. The marina needs more observations before acting. Check whether these wind and load combinations occur and avoid reading the change as a causal effect.|Ở 9 km/h, trung bình tăng lên 0,5 dù bảng tham chiếu thiếu mức gió ấy. Bến cần thêm quan sát trước khi hành động. Đội nên kiểm các tổ hợp gió và tải có xuất hiện thật không, vì mức thay đổi này chưa chứng minh quan hệ nhân quả.',{...sk,...tron})
);
