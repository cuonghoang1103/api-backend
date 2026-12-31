import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-6-2-metric-hoi-quy',
  doc('A late train|Chuyến tàu muộn',
    'The station compares two forecasts of delay in minutes. MAE averages absolute misses, while RMSE takes the square root of the mean squared miss.|Nhà ga so hai dự báo độ trễ theo phút. MAE lấy trung bình độ lệch tuyệt đối, còn RMSE lấy căn bậc hai của trung bình bình phương độ lệch.',
    `a = [0,0,0,8]
b = [2,-2,2,-2]
def mae(e):
    return sum(map(abs,e))/len(e)
def rmse(e):
    return (sum(v*v for v in e)/len(e))**0.5`,
    ['mae(a)==mae(b)','rmse(a)','rmse(b)'],['True','4.0','2.0'],
    [['Compare absolute misses.|Bạn so độ lệch tuyệt đối.',0,'False'],['Square before averaging.|Bạn bình phương trước khi lấy trung bình.',1,'2.0']],
    'One large miss has more weight after squaring.|Một lần lệch lớn có trọng lượng cao hơn sau khi bình phương.',
    'Both forecasts miss by two minutes on average in absolute terms. The station needs more trips before choosing B for its smaller RMSE. Check the cost of missed connections too.|Cả hai dự báo lệch trung bình 2 phút theo trị tuyệt đối. Ga cần thêm chuyến để quyết định chọn B vì RMSE thấp hơn. Đội vận hành cũng cần tính chi phí lỡ chuyến nối.'),
  viet('Below the mean|Kém hơn cách lấy trung bình',
    'A water utility checks daily consumption forecasts. A report cut off negative scores, hiding days when the model did worse than a constant forecast.|Đội cấp nước kiểm tra dự báo lượng dùng từng ngày. Báo cáo đã cắt phần điểm âm, che mất những đợt máy làm kém hơn cách đoán bằng một số cố định.',
    'Rows lists (actual, forecast) in litres. Return (MAE in litres, MSE in squared litres, RMSE in litres, R² without units) as floats. Average absolute and squared errors for MAE and MSE, then take the square root of MSE for RMSE. R²=1−S/T where S sums squared errors and T sums squared deviations from the actual mean. Use None for R² when T=0. Empty gives None.|rows gồm cặp thực tế và dự báo theo lít. Trả tuple MAE theo lít, MSE theo lít bình phương, RMSE theo lít và R² không đơn vị, kiểu float. MAE và MSE lấy trung bình lỗi tuyệt đối và lỗi bình phương, RMSE lấy căn bậc hai của MSE. R²=1−S/T với S là tổng lỗi bình phương và T là tổng bình phương độ lệch so với trung bình thực tế. Khi T=0 trả None cho R². Rỗng trả None.',
    'metrics(rows)', `if not rows:
    return None
n = len(rows)
mean = sum(a for a,p in rows)/n
s = sum((a-p)**2 for a,p in rows)
t = sum((a-mean)**2 for a,p in rows)
return sum(abs(a-p) for a,p in rows)/n, s/n, (s/n)**0.5, 1-s/t if t else None`,
    [['[(8,14),(12,14)]','(4.0, 20.0, 4.47213595499958, -4.0)'],['[(2,2),(6,6)]','(0.0, 0.0, 0.0, 1.0)'],['[(5,3)]','(2.0, 4.0, 2.0, None)'],['[]','None']],
    [['Keep negative scores.|Bạn giữ điểm âm.','1-s/t','max(0,1-s/t)'],['Use the actual mean.|Bạn lấy trung bình số thực tế.','sum(a for a,p','sum(p for a,p']],
    `from statistics import fmean, pvariance
from math import sqrt
if not rows:
    return None
y, pred = zip(*rows)
diff = [u-v for u,v in zip(y,pred)]
mse = fmean(d*d for d in diff)
variance = pvariance(y)
return fmean(map(abs,diff)), mse, sqrt(mse), 1-mse/variance if variance else None`,
    'Compare the two sums on the same days.|Bạn so hai tổng trên cùng các ngày.',
    'The squared error is 40 against a reference of 8, so R² is −4. The utility should reject this forecast for now. Check it against a baseline available before each day starts.|Tổng lỗi bình phương là 40 so với mốc 8 nên R² bằng −4. Đội cấp nước nên tạm gác dự báo này. Cần so thêm với cách đoán có thể dùng trước khi ngày mới bắt đầu.'),
  viet('How close is close enough?|Gần đến mức nào thì đạt?',
    'A carpenter uses a forecast of board length. The supervisor read R² as the fraction of usable boards, but the workshop accepts only errors within a stated tolerance.|Thợ mộc dự báo chiều dài ván. Quản lý đọc R² thành tỷ lệ ván dùng được, trong khi xưởng chỉ nhận sai số trong mức dung sai đã định.',
    'Rows lists (actual, predicted) in cm with at least two distinct actual lengths unless empty. Use sklearn.metrics.r2_score and root_mean_squared_error. Return (R², RMSE in cm, fraction within tolerance) as floats. Count absolute misses at most limit cm, where limit is nonnegative. Empty gives None.|rows gồm cặp chiều dài thật và dự báo theo cm, có ít nhất 2 chiều dài thật khác nhau nếu có dữ liệu. Bạn dùng r2_score và root_mean_squared_error trong sklearn.metrics. Trả tuple R², RMSE theo cm và tỷ lệ đạt kiểu float. Đếm các độ lệch tuyệt đối không vượt limit cm, với limit không âm. Rỗng trả None.',
    'boards(rows, limit)', `from sklearn.metrics import r2_score, root_mean_squared_error
if not rows:
    return None
y,p = zip(*rows)
fraction = sum(abs(a-b)<=limit for a,b in rows)/len(rows)
return tuple(round(float(v),3) for v in (r2_score(y,p),root_mean_squared_error(y,p),fraction))`,
    [['[(10,12),(30,32)], 1','(0.96, 2.0, 0.0)'],['[(2,6),(6,6)], 4','(-1.0, 2.828, 1.0)'],['[(1,1),(3,5)], 1','(-1.0, 1.414, 0.5)'],['[], 1','None']],
    [['Check each board against tolerance.|Bạn so từng tấm với dung sai.','fraction))','r2_score(y,p)))'],['Use the actual lengths as reference.|Bạn lấy chiều dài thật làm mốc.','r2_score(y,p)','r2_score(p,y)']],
    `from sklearn.metrics import r2_score, root_mean_squared_error
if not rows:
    return None
actual,pred = zip(*rows)
bad = [a for a,b in rows if b<a-limit or b>a+limit]
return round(float(r2_score(actual,pred)),3),round(float(root_mean_squared_error(actual,pred)),3),round(1-len(bad)/len(rows),3)`,
    'R² compares sums, while acceptance counts boards.|R² so hai tổng, còn tỷ lệ đạt đếm từng tấm.',
    'R² reaches 0.96 yet both lengths miss by 2 cm. The workshop should hold the model back under a 1 cm limit. It needs more boards near the required sizes.|R² đạt 0,96 nhưng cả hai tấm đều lệch 2 cm. Với dung sai 1 cm, xưởng nên hoãn dùng mô hình. Thợ cần thử thêm ván gần kích thước đặt hàng.',{...sk,...tron})
);
