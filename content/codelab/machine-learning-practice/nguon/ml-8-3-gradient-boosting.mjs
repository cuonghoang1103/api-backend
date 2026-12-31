import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-8-3-gradient-boosting',
  doc('The next correction|Lần sửa tiếp theo',
    'A laundromat estimates drying time in minutes. For half squared error the negative gradient is actual minus prediction. A tree predicts the mean of these residuals in its leaf, then the service adds a quarter of that correction.|Tiệm giặt ước lượng số phút sấy. Với hàm mất mát bằng nửa bình phương sai số, gradient âm là số phút thật trừ dự báo. Cây dự đoán trung bình phần dư trong lá rồi dịch vụ cộng 1/4 mức sửa ấy.',
    `actual = [12,20]
old = 10
residual = [y-old for y in actual]
new = old + 0.25*sum(residual)/len(actual)`,
    ['residual','new','actual[0]-new'],['[2, 10]','11.5','0.5'],
    [['Check the sign of the correction.|Bạn xem lại dấu của phần sửa.',0,'[-2, -10]'],['Apply the learning rate.|Bạn áp dụng tốc độ học.',1,'16.0']],
    'Use the current prediction for the next residual.|Bạn lấy dự báo mới để tính phần dư tiếp theo.',
    'The mean residual is 6 minutes, so the first step adds 1.5 minutes. The shop needs a check on unseen loads before promising pickup times. Compare several stages against a constant forecast.|Phần dư trung bình là 6 phút nên bước đầu cộng 1,5 phút. Tiệm cần thử với mẻ mới trước khi hẹn giờ lấy đồ. Thợ nên so vài vòng học với dự báo cố định.'),
  viet('Two passes over the same rows|Hai lượt sửa trên cùng bảng',
    'A ferry estimates fuel use in litres. The first tree groups trips by tide and the next by wind. Even a trip with zero error still counts when averaging its group.|Bến phà dự báo lượng dầu theo lít. Cây đầu gom chuyến theo thuỷ triều, cây sau gom theo gió. Chuyến có sai số bằng 0 vẫn được tính khi lấy trung bình nhóm.',
    'Rows list (tide code, wind code, actual litres) with integer codes. Start all predictions at the mean actual value. For each grouping in order, compute actual minus current prediction for every row and add rate times the group mean residual to each prediction. Rate is in (0,1]. Return the final list of floats in input order, or [] for empty rows.|rows gồm mã triều, mã gió kiểu int và số lít thực tế. Khởi đầu mọi dự báo bằng trung bình số lít thật. Lần lượt nhóm theo triều rồi gió, mỗi lượt tính phần dư bằng số thật trừ dự báo hiện tại cho mọi dòng rồi cộng rate nhân phần dư trung bình của nhóm vào từng dự báo. rate thuộc (0,1]. Trả danh sách float cuối theo thứ tự đầu vào, rỗng trả [].',
    'fuel(rows, rate)', `if not rows:
    return []
y = [r[2] for r in rows]
p = [sum(y)/len(y)]*len(y)
for col in (0,1):
    errors = [a-b for a,b in zip(y,p)]
    for group in {r[col] for r in rows}:
        ids = [i for i,r in enumerate(rows) if r[col]==group]
        change = rate*sum(errors[i] for i in ids)/len(ids)
        for i in ids:
            p[i] += change
return p`,
    [['[(1,1,2),(1,2,6),(2,2,10)], 0.5','[3.5, 5.75, 8.75]'],['[(0,0,4),(0,0,8)], 1','[6.0, 6.0]'],['[(0,1,4),(1,1,8)], 0.5','[5.0, 7.0]'],['[], 1','[]']],
    [['Refresh the residuals after each tree.|Bạn cập nhật phần dư sau từng cây.','a-b for a,b in zip(y,p)','a-sum(y)/len(y) for a in y'],['Apply the rate at both stages.|Bạn dùng tốc độ học ở cả hai lượt.','rate*sum','sum']],
    `from statistics import fmean
if not rows:
    return []
pred = [fmean(r[2] for r in rows)]*len(rows)
for key in (0,1):
    def update(i):
        group = [r[2]-v for r,v in zip(rows,pred) if r[key]==rows[i][key]]
        return pred[i]+rate*fmean(group)
    pred = [update(i) for i in range(len(rows))]
return pred`,
    'Freeze all residuals during a single pass.|Bạn giữ nguyên phần dư trong suốt một lượt sửa.',
    'The first pass gives 5, 5 and 8 litres. Those fitted values cannot establish fuel savings. Test on later trips and compare errors with the mean forecast.|Lượt đầu cho 5, 5 và 8 lít. Đội chưa thể dùng số khớp trên tập học để kết luận tiết kiệm dầu. Bạn cần thử trên chuyến sau và so sai số với cách lấy trung bình.',tron),
  viet('Stop at the best stage|Dừng ở vòng tốt nhất',
    'A weather station estimates rainfall in mm from cloud cover. The analyst wants to stop adding trees when the validation error starts to rise, using the whole sequence to find the best stage.|Đài khí tượng dự báo lượng mưa theo mm từ độ che phủ mây. Kỹ sư muốn xem đủ các vòng để tìm điểm dừng khi sai số xác nhận bắt đầu tăng.',
    'Train and valid list (cloud cover in %, rain in mm). A missing measurement is None. Return None if either list is empty or any measurement is missing. Fit GradientBoostingRegressor on train with n_estimators=5, max_depth=1, learning_rate=0.5, loss="squared_error", random_state=42. Use staged_predict on valid. Choose the lowest mean absolute error, breaking ties by earliest stage starting at 1. Return (stage int, validation error in mm as float).|train và valid gồm cặp độ che phủ mây theo % và lượng mưa mm. Ô thiếu ghi None. Một bên rỗng hoặc có ô thiếu thì trả None. Học GradientBoostingRegressor trên train với `n_estimators=5, max_depth=1, learning_rate=0.5, loss="squared_error", random_state=42`. Dùng staged_predict trên valid. Chọn trung bình lỗi tuyệt đối thấp nhất, hoà lấy vòng sớm nhất, đếm từ 1. Trả tuple số vòng kiểu int và lỗi xác nhận theo mm kiểu float.',
    'rain(train, valid)', `from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
if not train or not valid or any(None in row for row in train+valid):
    return None
m = GradientBoostingRegressor(n_estimators=5,max_depth=1,learning_rate=0.5,loss='squared_error',random_state=42)
m.fit([[x] for x,y in train],[y for x,y in train])
scores = [mean_absolute_error([y for x,y in valid],p) for p in m.staged_predict([[x] for x,y in valid])]
return scores.index(min(scores))+1,round(float(min(scores)),3)`,
    [['[(0,0),(100,8)], [(0,2.2),(100,5.8)]','(1, 0.2)'],['[(0,0),(100,8)], [(100,7.1)]','(2, 0.1)'],['[(0,0),(100,8)], [(100,8)]','(5, 0.125)'],['[(0,3)], [(5,1)]','(1, 2.0)'],['[(0,3)], [(None,1)]','None'],['[(0,None)], [(0,2)]','None'],['[], []','None']],
    [['Choose on validation data.|Bạn chọn theo tập xác nhận.','in valid],p) for p in m.staged_predict([[x] for x,y in valid]','in train],p) for p in m.staged_predict([[x] for x,y in train]'],['Count the first update as stage one.|Bạn tính lần cập nhật đầu là vòng 1.','+1,round','+0,round']],
    `from sklearn.ensemble import GradientBoostingRegressor
from statistics import fmean
if not (train and valid) or any(v is None for pair in train+valid for v in pair):
    return None
x,y = zip(*train)
u,v = zip(*valid)
model = GradientBoostingRegressor(random_state=42,learning_rate=0.5,max_depth=1,n_estimators=5)
model.fit(list(zip(x)),y)
error,i = min((fmean(abs(a-b) for a,b in zip(v,values)),i)
              for i,values in enumerate(model.staged_predict(list(zip(u))),1))
return i,round(error,3)`,
    'Each stage includes all the earlier corrections.|Mỗi vòng đã tính cả các lần sửa trước.',
    'The first stage predicts 2 and 6 mm, closer to the observations than later stages. The station needs a final period before using the forecast. Check heavy rain separately and compare a histogram model that can handle missing inputs, such as HistGradientBoostingRegressor.|Vòng đầu dự báo 2 và 6 mm, gần số đo hơn các vòng sau. Đài cần một giai đoạn kiểm cuối trước khi dùng dự báo. Đội nên kiểm riêng ngày mưa lớn và so với biến thể chia khoảng nhận được đầu vào thiếu như HistGradientBoostingRegressor.',{...sk,...tron})
);
