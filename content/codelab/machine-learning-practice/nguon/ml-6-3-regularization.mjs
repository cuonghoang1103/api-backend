import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-6-3-regularization',
  doc('Two scales for one crate|Hai cân cho cùng một kiện',
    'A freight team gets the same prediction from two sets of weights on identical readings. L1 sums absolute weights and L2 sums squared weights.|Đội vận tải nhận cùng dự báo từ hai bộ hệ số khi hai cân chỉ cùng số. L1 cộng độ lớn hệ số, còn L2 cộng bình phương hệ số.',
    `w = [7,-5]
v = [1,1]
def l2(a):
    return sum(x*x for x in a)`,
    ['sum(w)==sum(v)','sum(map(abs,w))','l2(w)-l2(v)'],['True','12','72'],
    [['The signs matter for predictions.|Dấu có vai trò khi dự đoán.',0,'False'],['The penalty uses magnitudes.|Khoản phạt dùng độ lớn.',1,'2']],
    'A cancellation in the forecast can still be expensive.|Hai hệ số bù trừ vẫn có thể chịu phạt lớn.',
    'Both predict 2 on unit readings, but the first pays 72 more under L2. The team needs validation errors to choose a model. It should also test what happens when the scales disagree.|Cả hai dự báo 2 khi mỗi cân chỉ 1, nhưng bộ đầu chịu phạt L2 cao hơn 72. Đội cần lỗi trên tập xác nhận để chọn mô hình. Thợ cũng nên thử khi hai cân lệch nhau.'),
  viet('Two penalty bills|Hai cách tính khoản phạt',
    'A kiln predicts firing time in hours. The analyst wants to reproduce two training objectives before comparing the models on a separate batch.|Lò nung dự báo thời gian theo giờ. Người phân tích muốn tính lại hai hàm mục tiêu khi học trước khi so mô hình trên đợt riêng.',
    'Errors lists residuals in hours and weights lists coefficients excluding the intercept. With n errors, RSS is the sum of their squares. Return two floats for Ridge RSS + alpha·sum(w²) and Lasso RSS/(2n) + alpha·sum(abs(w)), with alpha nonnegative. Empty errors gives None and empty weights gives zero penalties.|errors liệt kê phần dư theo giờ, weights gồm các hệ số trừ hệ số chặn. Với n phần dư, RSS là tổng bình phương của chúng. Trả cặp float mục tiêu Ridge RSS + alpha·sum(w²) và Lasso RSS/(2n) + alpha·sum(abs(w)), với alpha không âm. errors rỗng trả None, weights rỗng thì cả hai khoản phạt bằng 0.',
    'losses(errors, weights, alpha)', `if not errors:
    return None
rss = sum(e*e for e in errors)
ridge = rss + alpha*sum(w*w for w in weights)
lasso = rss/(2*len(errors)) + alpha*sum(abs(w) for w in weights)
return float(ridge), lasso`,
    [['[2,-2], [3,-1], 2','(28.0, 10.0)'],['[2], [], 3','(4.0, 2.0)'],['[1,1,1], [-2], 0.5','(5.0, 1.5)'],['[], [2], 3','None']],
    [['Divide the Lasso error term by twice the count.|Bạn chia phần lỗi Lasso cho 2 lần số mẫu.','rss/(2*len(errors))','rss/len(errors)'],['Square Ridge weights.|Bạn bình phương hệ số Ridge.','w*w','abs(w)']],
    `from statistics import fmean
if not errors:
    return None
mse = fmean(v**2 for v in errors)
return len(errors)*mse+alpha*sum(float(v)**2 for v in weights), mse/2+alpha*sum(map(abs,weights))`,
    'Keep the two error scales separate.|Bạn giữ riêng hai thang tính lỗi.',
    'The objectives are 28 and 10 on different scales. The kiln cannot choose by comparing those numbers. It needs the same metric on a separate batch for each alpha.|Hai mục tiêu cho 28 và 10 trên hai thang khác nhau. Lò chưa thể chọn mô hình từ các số ấy. Đội cần dùng cùng một chỉ số trên đợt riêng cho từng mức alpha.'),
  viet('Changing the unit|Đổi đơn vị đo',
    'A vineyard records irrigation in either litres or millilitres. The team wants to see whether regularisation changes the forecast when the unit changes.|Vườn nho ghi lượng tưới bằng lít hoặc ml. Đội muốn biết khoản phạt có làm dự báo thay đổi khi đổi đơn vị hay không.',
    'Rows lists (water volume in one unit, harvest in kg) with at least two volumes if nonempty. Fit StandardScaler then Ridge and Lasso separately on the single input column, each with intercept and the given positive alpha. Return two strings in Ridge, Lasso order. Use "drop" for absolute fitted slope below 0.001, "keep" otherwise. Empty gives None. Use default solver settings.|rows gồm cặp lượng nước theo cùng đơn vị và sản lượng kg, có ít nhất 2 mức nước nếu có dữ liệu. Bạn dùng StandardScaler rồi học riêng Ridge và Lasso trên bảng 1 cột, cả hai có hệ số chặn và dùng alpha dương đã cho. Trả cặp chuỗi theo thứ tự Ridge, Lasso. Dùng "drop" nếu độ lớn hệ số dốc đã học dưới 0,001, còn lại dùng "keep". Rỗng trả None. Giữ cấu hình bộ giải mặc định.',
    'shrink(rows, alpha)', `from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge, Lasso
if not rows:
    return None
x = StandardScaler().fit_transform([[r[0]] for r in rows])
y = [r[1] for r in rows]
def label(model):
    slope = model.fit(x,y).coef_[0]
    return 'drop' if abs(slope)<0.001 else 'keep'
return label(Ridge(alpha=alpha)), label(Lasso(alpha=alpha))`,
    [['[(1000,3),(3000,5)], 2',"('keep', 'drop')"],['[(1,3),(3,5)], 0.25',"('keep', 'keep')"],['[(1,8),(3,2)], 1',"('keep', 'keep')"],['[(1,4),(3,4)], 2',"('drop', 'drop')"],['[], 1','None']],
    [['Scale the volumes before penalising.|Bạn chuẩn hoá lượng nước trước khi phạt.','StandardScaler().fit_transform([[r[0]] for r in rows])','[[r[0]] for r in rows]'],['Check magnitude even for a negative slope.|Bạn xét độ lớn cả khi hệ số âm.','abs(slope)','slope']],
    `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge,Lasso
if not rows:
    return None
x,y = zip(*rows)
labels = []
for cls in (Ridge,Lasso):
    pipe = make_pipeline(StandardScaler(),cls(alpha=alpha))
    pipe.fit(list(zip(x)),y)
    labels.append('keep' if abs(pipe[-1].coef_[0])>=0.001 else 'drop')
return tuple(labels)`,
    'Look at the slope on the standardised scale.|Bạn xem hệ số trên thang đã chuẩn hoá.',
    'With a standardised slope of 1 before penalising, Lasso drops the feature at alpha 2, while Ridge shrinks it to 0.5. The vineyard should compare yield errors before using either fit. Check stability across harvests before discarding a sensor.|Với hệ số chuẩn hoá ban đầu là 1, Lasso bỏ cột khi alpha bằng 2, còn Ridge co hệ số về 0,5. Vườn cần so sai số sản lượng trước khi dùng mô hình. Đội nên kiểm độ ổn định qua nhiều vụ trước khi bỏ cảm biến.',sk)
);
