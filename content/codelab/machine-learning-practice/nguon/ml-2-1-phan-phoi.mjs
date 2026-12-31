import { modun, doc, viet, np, pd } from './_ml.mjs';

export default modun('ml-2-1-phan-phoi',
  doc('One jam at the cash machine|Một lần kẹt ở máy rút tiền',
    'A bank branch records how long five customers waited. One machine jam made a customer wait 30 minutes. The team needs a constant guess that a future model must beat.|Chi nhánh ngân hàng ghi thời gian chờ của 5 khách. Một lần kẹt máy làm 1 khách chờ tới 30 phút. Đội cần một con số đoán cố định để mô hình sau này phải vượt qua.',
    `minutes = [4, 5, 5, 6, 30]
mean = sum(minutes)/len(minutes)
median = sorted(minutes)[2]
def total_error(guess):
    return sum(abs(x - guess) for x in minutes)`,
    ['(mean, median)','total_error(median)','total_error(mean) > total_error(median)'],['(10.0, 5)','27','True'],
    [['The jam pulls the mean up, not the median.|Lần kẹt kéo trung bình lên, còn trung vị đứng yên.',0,'(5.0, 5)'],['Add all five distances.|Bạn cộng đủ 5 khoảng lệch.',1,'2']],
    'Sort the waits and look at the middle one.|Bạn xếp các lượt chờ rồi nhìn số ở giữa.',
    'Guessing 5 is wrong by 27 minutes in total, guessing 10 by 40. For absolute error, the median is the harder constant to beat. A model must be compared with it on new customers, and the jam deserves its own investigation.|Đoán 5 thì lệch tổng cộng 27 phút, đoán 10 thì lệch 40. Với sai số tuyệt đối, trung vị là mốc cố định khó vượt hơn. Mô hình phải thắng mốc này trên khách mới, còn lần kẹt máy cần được tìm nguyên nhân riêng.'),
  viet('Two rulers in the salt field|Hai cây thước trên ruộng muối',
    'Two engineers scale the same brine reading and get different numbers. One used numpy with its default setting, the other used pandas. The salt field wants to see both before choosing one.|Hai kỹ sư chuẩn hoá cùng một số đo nước chạt mà ra hai kết quả. Một người dùng numpy với thiết lập mặc định, người kia dùng pandas. Chủ ruộng muối muốn xem cả hai trước khi chọn.',
    `train is a list of numbers. The scaled value is (reading - mean of train) / standard deviation of train.
The standard deviation is the square root of S/d, where S is the sum of squared distances to the mean. The numpy default uses d = n. The pandas default uses d = n - 1. n is the number of values in train.
Return (scaled value with d = n, scaled value with d = n - 1) as two floats. Return None when train has fewer than two values or all its values are equal.|train là danh sách số. Giá trị đã chuẩn hoá bằng (reading - trung bình của train) / độ lệch chuẩn của train.
Độ lệch chuẩn là căn bậc hai của S/d, S là tổng bình phương khoảng lệch so với trung bình. Mặc định của numpy dùng d = n. Mặc định của pandas dùng d = n - 1. n là số giá trị trong train.
Trả tuple (giá trị chuẩn hoá với d = n, giá trị chuẩn hoá với d = n - 1) gồm 2 float. train có ít hơn 2 giá trị hoặc mọi giá trị bằng nhau thì trả None.`,
    'two_rulers(train, reading)', `import numpy as np
if len(set(train)) < 2:
    return None
a = np.array(train, float)
gap = reading-a.mean()
return float(gap/a.std()), float(gap/a.std(ddof=1))`,
    [['[2,4,4,4,5,5,7,9], 9','(2.0, 1.8708286933869707)'],['[1,3], 5','(3.0, 2.1213203435596424)'],['[10,20,30], 20','(0.0, 0.0)'],['[6,8], 3','(-4.0, -2.82842712474619)'],['[7,7,7], 9','None'],['[5], 5','None']],
    [['The second engineer divides by n - 1.|Kỹ sư thứ hai chia cho n - 1.','a.std(ddof=1)','a.std()'],['The mean comes from train only.|Trung bình chỉ lấy từ train.','reading-a.mean()','reading-np.append(a, reading).mean()']],
    `from math import sqrt
n = len(train)
if n < 2 or max(train) == min(train):
    return None
mean = sum(train)/n
total = sum((x-mean)**2 for x in train)
return tuple((reading-mean)/sqrt(total/d) for d in (n, n-1))`,
    'Compute the sum of squared distances once and divide it twice.|Bạn tính tổng bình phương một lần rồi chia theo 2 cách.',
    'With eight readings the two scales differ by about 6 percent. Neither is a disaster, but a model trained with one and served with the other sees shifted inputs. Save the fitted scaler and use that same object in the field.|Với 8 số đo, hai thang lệch nhau khoảng 6 phần trăm. Cách nào cũng dùng được, nhưng học bằng thang này rồi chạy bằng thang kia thì đầu vào bị lệch. Bạn nên lưu bộ chuẩn hoá đã học và dùng đúng nó ngoài ruộng.',np),
  viet('The climber who does not exist|Người leo núi không có thật',
    'A climbing gym plans staff around the average visit. Children stay briefly and club members stay for hours, so the manager suspects that almost nobody makes an average visit.|Phòng leo núi xếp nhân viên theo thời gian chơi trung bình. Trẻ em chơi rất ngắn, còn hội viên ở lại hàng giờ, nên quản lý ngờ rằng gần như chẳng ai chơi đúng mức trung bình.',
    `rows is a nonempty list of (group name, minutes). near is a positive number.
Return (overall mean, group means, share near). group means is a dict from group name to the mean minutes of that group. share near is the fraction of rows whose minutes differ from the overall mean by at most near.
All means and the share are floats.|rows là danh sách không rỗng gồm các cặp (tên nhóm, số phút). near là số dương.
Trả tuple (trung bình chung, trung bình từng nhóm, tỷ lệ ở gần). Trung bình từng nhóm là dict từ tên nhóm sang số phút trung bình của nhóm đó. Tỷ lệ ở gần là phần số dòng có số phút lệch trung bình chung không quá near.
Mọi trung bình và tỷ lệ đều là float.`,
    'visits(rows, near)', `import pandas as pd
df = pd.DataFrame(rows, columns=['group', 'minutes'])
mean = df['minutes'].mean()
groups = df.groupby('group')['minutes'].mean().to_dict()
close = (df['minutes']-mean).abs() <= near
return float(mean), groups, float(close.mean())`,
    [["[('kid',20),('kid',30),('club',150),('club',160)], 40","(90.0, {'club': 155.0, 'kid': 25.0}, 0.0)"],["[('a',10),('b',20),('b',30)], 10","(20.0, {'a': 10.0, 'b': 25.0}, 1.0)"],["[('kid',10),('kid',10),('kid',10),('club',90)], 20","(30.0, {'club': 90.0, 'kid': 10.0}, 0.75)"],["[('x',5)], 1","(5.0, {'x': 5.0}, 1.0)"]],
    [['A distance exactly equal to near counts.|Lệch đúng bằng near vẫn được tính.','.abs() <= near','.abs() < near'],['Weigh every visit once, not every group.|Mỗi lượt chơi được tính một lần, không tính mỗi nhóm một lần.',"mean = df['minutes'].mean()","mean = df.groupby('group')['minutes'].mean().mean()"]],
    `total = sum(m for _, m in rows)
mean = total/len(rows)
box = {}
for name, m in rows:
    box.setdefault(name, []).append(m)
close = [m for _, m in rows if mean-near <= m <= mean+near]
return mean, {name: sum(v)/len(v) for name, v in box.items()}, len(close)/len(rows)`,
    'Compare each visit with the overall mean, not with its group.|Bạn so từng lượt với trung bình chung, không so với nhóm của nó.',
    'The mean is 90 minutes and nobody stays close to it. One single number hides two kinds of visitors. Before training a model, the gym should add the group as a column and check errors for each group.|Trung bình là 90 phút mà không ai ở gần mức đó. Chỉ nhìn một con số thì không thấy có hai kiểu khách. Trước khi dạy mô hình, phòng tập nên thêm cột nhóm và xem sai số riêng của từng nhóm.',pd)
);
