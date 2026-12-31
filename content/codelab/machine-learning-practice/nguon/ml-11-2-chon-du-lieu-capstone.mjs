import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-11-2-chon-du-lieu-capstone',
  doc('Errors that cancel out|Sai số tự bù nhau',
    'A plum jam maker always guesses 20 jars. The boss saw an average error of zero in the report and wanted to stop looking for a better model.|Xưởng mứt mận lúc nào cũng đoán 20 hũ. Sếp thấy báo cáo ghi sai số trung bình bằng 0 nên định ngừng tìm mô hình tốt hơn.',
    `jars = [10, 20, 30]
guess = 20
signed = [guess - j for j in jars]
inputs = ["plums", "sugar", "jars"]
target = "jars"`,
    ['sum(signed)/len(signed)','round(sum(abs(e) for e in signed)/len(signed), 3)','target in inputs'],['0.0','6.667','True'],
    [['Drop the signs before the second average.|Bạn bỏ dấu trước khi lấy trung bình lần hai.',1,'0.0'],['The answer column sits among the inputs.|Cột đáp án đang nằm giữa các cột đầu vào.',2,'False']],
    'List the three signed errors first.|Bạn ghi ra ba sai số có dấu trước.',
    'The signed average is 0.0 because +10 and -10 cancel, while a typical day is wrong by about 6.7 jars. The last line is worse: the answer is an input, so any model would look perfect. Fix both before showing a score to the boss.|Trung bình có dấu bằng 0,0 vì +10 và -10 bù nhau, trong khi trung bình mỗi ngày lệch khoảng 6,7 hũ. Dòng cuối còn tệ hơn: đáp án nằm trong đầu vào nên mô hình nào trông cũng hoàn hảo. Bạn hãy sửa cả hai rồi mới đưa điểm cho sếp.'),
  viet('Is this table fit for a project?|Bảng này có làm dự án được không?',
    'Learners at a ski school bring tables for their final project. The teacher checks five dangers by hand every year and wants the check to be the same for everyone.|Học viên trường trượt tuyết mang bảng dữ liệu tới làm dự án cuối khoá. Năm nào thầy cũng dò tay năm mối nguy và muốn ai cũng được kiểm như nhau.',
    `rows is a nonempty list of dicts that all have the same keys. target and unit are keys of the rows. inputs is a list of keys. after is a list of keys whose values are known only after the prediction moment.
Return a list with the names of the problems found, always in this order:
'target used' when target is in inputs.
'late input' when an input other than target is in after.
'missing target' when at least one row has None as target.
'repeated unit' when two rows have the same value in unit.
'one answer' when the target values that are not None contain fewer than two different values.
Return [] when nothing is wrong.|rows là danh sách không rỗng gồm các dict có cùng bộ khoá. target và unit là khoá của các dòng. inputs là danh sách khoá. after là danh sách khoá mà giá trị chỉ được biết sau thời điểm dự đoán.
Trả danh sách tên các vấn đề tìm thấy, luôn theo thứ tự sau:
'target used' khi target nằm trong inputs.
'late input' khi có một cột đầu vào khác target nằm trong after.
'missing target' khi có ít nhất 1 dòng mang None ở cột target.
'repeated unit' khi có 2 dòng cùng giá trị ở cột unit.
'one answer' khi các giá trị target khác None có ít hơn 2 giá trị khác nhau.
Chẳng có vấn đề nào thì trả [].`,
    'table_problems(rows, target, unit, inputs, after)', `answers = [r[target] for r in rows]
known = {a for a in answers if a is not None}
units = [r[unit] for r in rows]
checks = [
    ('target used', target in inputs),
    ('late input', any(c in after for c in inputs if c != target)),
    ('missing target', None in answers),
    ('repeated unit', len(set(units)) < len(units)),
    ('one answer', len(known) < 2),
]
return [name for name, bad in checks if bad]`,
    [["[{'id':1,'age':9,'hurt':0,'came':1},{'id':2,'age':12,'hurt':1,'came':0}], 'came', 'id', ['age'], ['hurt','came']",'[]'],["[{'id':1,'age':9,'hurt':0,'came':1},{'id':1,'age':12,'hurt':1,'came':None}], 'came', 'id', ['age','hurt'], ['hurt','came']","['late input', 'missing target', 'repeated unit', 'one answer']"],["[{'id':1,'age':9,'came':1},{'id':2,'age':12,'came':0}], 'came', 'id', ['came','age'], ['came']","['target used']"],["[{'id':1,'came':0},{'id':2,'came':0}], 'came', 'id', [], []","['one answer']"],["[{'id':1,'came':0},{'id':2,'came':1},{'id':3,'came':None}], 'came', 'id', [], []","['missing target']"]],
    [['An empty answer is not a second class.|Đáp án trống không phải là lớp thứ hai.','if a is not None}','}'],['The target alone does not count as a late input.|Riêng cột target thì không tính là cột tới muộn.','if c != target','if True'],['The same unit twice needs a warning.|Một đơn vị xuất hiện hai lần thì cần cảnh báo.','len(set(units)) < len(units)','False']],
    `import pandas as pd
df = pd.DataFrame(rows)
found = []
if target in inputs:
    found.append('target used')
if (set(inputs)-{target}) & set(after):
    found.append('late input')
if df[target].isna().any():
    found.append('missing target')
if df[unit].duplicated().any():
    found.append('repeated unit')
if df[target].nunique() < 2:
    found.append('one answer')
return found`,
    'Write one yes-or-no test for each name in the list.|Bạn viết một phép thử đúng hay sai cho mỗi tên trong danh sách.',
    'The second table has four problems at once, and the injury column is the most dangerous because it is filled in after the lesson. A clean list only means that these five dangers are absent. The learner must still explain who will use the prediction and when.|Bảng thứ hai dính bốn vấn đề cùng lúc, và cột chấn thương nguy hiểm nhất vì được điền sau buổi học. Danh sách trống chỉ nói rằng 5 mối nguy này vắng mặt. Học viên vẫn phải giải thích ai sẽ dùng dự đoán và dùng lúc nào.'),
  viet('Firewood for next week|Củi cho tuần sau',
    'A lake sauna predicts how much wood it burns from the outside temperature. The first report mixed old and new days, so the boss asks for a test on the latest days with a simple guess beside it.|Nhà xông hơi bên hồ đoán lượng củi cần đốt từ nhiệt độ ngoài trời. Bản báo cáo đầu trộn lẫn ngày cũ với ngày mới, nên sếp yêu cầu thử trên những ngày gần nhất và đặt cạnh một cách đoán đơn giản.',
    `rows is a list of (day, temperature, wood) in any order, all days are different. The last days rows with the largest day numbers are the test part and every other row is train. days is a positive int, train has at least two different temperatures.
Fit LinearRegression on train with temperature as the only column. The simple guess is the mean wood of train.
Return (MAE of the simple guess, MAE of the model, mean of (model prediction - real wood)), all measured on the test part. MAE is the mean absolute error.|rows là danh sách bộ ba (ngày, nhiệt độ, lượng củi) theo thứ tự bất kỳ, các ngày đều khác nhau. Phần thử gồm days dòng có số ngày lớn nhất, mọi dòng còn lại là phần học. days là số nguyên dương, phần học có ít nhất 2 mức nhiệt độ khác nhau.
Bạn cho LinearRegression học trên phần học với nhiệt độ là cột duy nhất. Cách đoán đơn giản là lượng củi trung bình của phần học.
Trả tuple (MAE của cách đơn giản, MAE của mô hình, trung bình của (dự đoán của mô hình - củi thật)), đều đo trên phần thử. MAE là trung bình trị tuyệt đối của sai số.`,
    'sauna_report(rows, days)', `from sklearn.linear_model import LinearRegression
rows = sorted(rows)
train, test = rows[:-days], rows[-days:]
model = LinearRegression().fit([[t] for _, t, _ in train], [w for _, _, w in train])
pred = model.predict([[t] for _, t, _ in test]).tolist()
real = [w for _, _, w in test]
base = sum(w for _, _, w in train)/len(train)
def mean(v):
    return sum(v)/len(v)
return (round(mean([abs(base-w) for w in real]), 3),
        round(mean([abs(p-w) for p, w in zip(pred, real)]), 3),
        round(mean([p-w for p, w in zip(pred, real)]), 3))`,
    [['[(6,-4,52),(1,10,20),(3,0,40),(2,5,30),(5,-2,45),(4,8,24)], 2','(20.0, 2.5, -2.5)'],['[(1,0,10),(2,10,0),(3,5,9),(4,2,5)], 2','(2.0, 3.5, -0.5)'],['[(9,1,4),(8,3,8),(7,1,4)], 1','(2.0, 0.0, 0.0)']],
    [['The newest days belong to the test part.|Những ngày mới nhất thuộc phần thử.','rows = sorted(rows)','rows = list(rows)'],['The simple guess may only use train.|Cách đơn giản chỉ được dùng phần học.','sum(w for _, _, w in train)/len(train)','sum(w for _, _, w in rows)/len(rows)'],['Prediction minus real shows the direction.|Lấy dự đoán trừ số thật mới thấy hướng lệch.','[p-w for p, w in zip(pred, real)]','[abs(p-w) for p, w in zip(pred, real)]']],
    `import numpy as np
A = np.array(sorted(rows), float)
a, b = A[:len(A)-days], A[len(A)-days:]
slope = ((a[:, 1]-a[:, 1].mean())*(a[:, 2]-a[:, 2].mean())).sum()/((a[:, 1]-a[:, 1].mean())**2).sum()
pred = a[:, 2].mean()+slope*(b[:, 1]-a[:, 1].mean())
e = pred-b[:, 2]
return tuple(round(float(x), 3) for x in (np.abs(a[:, 2].mean()-b[:, 2]).mean(), np.abs(e).mean(), e.mean()))`,
    'Sort by day, cut once, and only then fit anything.|Bạn xếp theo ngày, cắt một lần rồi mới học.',
    'The model is far closer than the simple guess, but both errors point the same way: it guesses too little on cold days. Those days are colder than anything in train. The sauna should keep a wood reserve and test again after a full winter.|Mô hình sát hơn hẳn cách đơn giản, nhưng cả hai lần đều lệch cùng một phía: đoán thiếu củi vào ngày lạnh. Những ngày đó lạnh hơn mọi ngày đã học. Nhà xông hơi nên giữ củi dự phòng và thử lại sau trọn một mùa đông.',{...sk,round:'Round the three numbers with round(x, 3) at the very end. Return plain Python values.|Bạn làm tròn ba số bằng round(x, 3) ở bước cuối rồi trả giá trị Python thông thường.'})
);
