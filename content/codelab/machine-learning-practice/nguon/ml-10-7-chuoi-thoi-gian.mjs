import { modun, doc, viet, sk, dai, tron } from './_ml.mjs';

export default modun('ml-10-7-chuoi-thoi-gian',
  doc('Tomorrow’s water level|Mực nước ngày mai',
    'A river station forecasts the next day’s level in cm. The sensor history is complete. The analyst compares a three-day mean ending yesterday with one that accidentally includes the target day.|Trạm sông dự báo mực nước ngày mai theo cm. Lịch sử cảm biến đủ ngày. Kỹ sư so trung bình 3 ngày kết thúc hôm qua với cách tính vô tình đưa cả ngày cần dự báo vào.',
    `levels = [10,13,16,25]
target = 3`,
    ['levels[target-1]','sum(levels[target-3:target])/3','sum(levels[target-2:target+1])/3'],['16','13.0','18.0'],
    [['Use the previous day for lag one.|Bạn dùng ngày liền trước cho độ trễ 1 ngày.',0,'25'],['Stop the window before the target.|Bạn dừng cửa sổ trước ngày cần dự báo.',1,'18.0']],
    'The last reading is available only after the forecast.|Số đo cuối chỉ có sau lúc dự báo.',
    'The leaked window raises the mean from 13 to 18 cm. The station needs a clean replay before using the forecast. Check when each sensor reading actually arrived.|Cửa sổ bị rò rỉ nâng trung bình từ 13 lên 18 cm. Trạm cần chạy lại trên dữ liệu đúng thời điểm trước khi dùng dự báo. Đội nên kiểm lúc từng số đo thực sự về trạm.'),
  viet('A missing day in the log|Ngày bị thiếu trong sổ',
    'A campsite forecasts daily water use. A missing meter reading can make Monday look like the day before Wednesday. The keeper wants features only when the previous two calendar days are known.|Khu cắm trại dự báo lượng nước dùng mỗi ngày. Thiếu số đo có thể khiến thứ Hai trông như ngày liền trước thứ Tư. Người trông trại chỉ muốn tạo đặc trưng khi có số liệu của đủ 2 ngày lịch liền trước.',
    'Rows list (unique integer day, litres used) in any order. For each recorded day d with both d−1 and d−2 present, return (day int, previous day litres as float, mean litres over those two prior days as float, actual litres on d as float). Return a list in increasing day order, or [] if no day qualifies. A recorded zero is valid.|rows gồm ngày nguyên duy nhất và số lít đã dùng, thứ tự bất kỳ. Với mỗi ngày d có đủ bản ghi d−1 và d−2, trả tuple ngày kiểu int, số lít hôm trước, trung bình số lít của 2 ngày trước và số lít thật ngày d kiểu float. Trả danh sách theo ngày tăng dần, thiếu ngày đủ điều kiện thì trả []. Số đo 0 vẫn hợp lệ.',
    'history(rows)', `data = dict(rows)
out = []
for d in sorted(data):
    if d-1 in data and d-2 in data:
        out.append((d,float(data[d-1]),(data[d-1]+data[d-2])/2,float(data[d])))
return out`,
    [['[(5,8),(1,4),(2,0),(3,6),(4,2)]','[(3, 0.0, 2.0, 6.0), (4, 6.0, 3.0, 2.0), (5, 2.0, 4.0, 8.0)]'],['[(1,2),(3,4),(4,5)]','[]'],['[(0,1),(1,2),(2,10)]','[(2, 2.0, 1.5, 10.0)]'],['[]','[]']],
    [['Skip gaps in the calendar.|Bạn kiểm ngày bị khuyết trong lịch.','d-1 in data and d-2 in data','d-1 in data and d-1 in data'],['Exclude today from the average.|Bạn bỏ hôm nay khỏi trung bình.','data[d-1]+data[d-2]','data[d]+data[d-1]']],
    `from statistics import fmean
ordered = sorted(rows)
result = []
for (a,x),(b,y),(c,z) in zip(ordered,ordered[1:],ordered[2:]):
    if c-a==2:
        result.append((c,float(y),fmean([x,y]),float(z)))
return result`,
    'Check dates before treating adjacent rows as adjacent days.|Bạn kiểm ngày trước khi coi hai dòng sát nhau là hai ngày liền nhau.',
    'Day 3 uses the recorded zero and the earlier four litres. The campsite needs a later test before planning supplies. Check whether missing dates indicate an outage or a closure.|Ngày 3 dùng số đo 0 và 4 lít của ngày trước đó nữa. Trại cần kiểm trên các ngày sau trước khi lên kế hoạch cấp nước. Đội nên xác minh ngày thiếu do lỗi đồng hồ hay do trại đóng cửa.'),
  viet('A label that arrives late|Nhãn về muộn',
    'A courier depot predicts daily returns. A return can be confirmed several days after the parcel leaves. The planner wants to audit exactly which labels were available before each validation window.|Bưu cục dự báo số kiện hoàn mỗi ngày. Kiện có thể được xác nhận hoàn sau ngày gửi vài hôm. Người lập kế hoạch muốn kiểm chính xác nhãn nào đã có trước mỗi khoảng xác nhận.',
    'Confirmed lists the integer confirmation day for each consecutive dispatch day starting at day 1. Confirmation never precedes dispatch. Use TimeSeriesSplit(n_splits=2, test_size=2, gap=1) in row order. Return a list of (first validation day int, list of training days whose confirmation day is strictly earlier than that first day), with all days numbered from 1. Fewer than six rows give [].|confirmed liệt kê ngày xác nhận kiểu int cho các ngày gửi liên tiếp từ ngày 1. Ngày xác nhận luôn từ ngày gửi trở đi. Dùng TimeSeriesSplit(n_splits=2, test_size=2, gap=1) theo thứ tự dòng. Trả danh sách tuple ngày đầu phần kiểm kiểu int và danh sách ngày học có ngày xác nhận sớm hơn hẳn ngày đầu phần kiểm, mọi ngày đếm từ 1. Dưới 6 dòng trả [].',
    'available(confirmed)', `from sklearn.model_selection import TimeSeriesSplit
if len(confirmed)<6:
    return []
out = []
for train,valid in TimeSeriesSplit(n_splits=2,test_size=2,gap=1).split(confirmed):
    start = int(valid[0])+1
    days = [int(i)+1 for i in train if confirmed[i]<start]
    out.append((start,days))
return out`,
    [['[3,2,6,4,5,6,7,8]','[(5, [1, 2]), (7, [1, 2, 3, 4, 5])]'],['[6,2,3,4,5,6]','[(3, []), (5, [2, 3])]'],['[1,2,3,4,5,6]','[(3, [1]), (5, [1, 2, 3])]'],['[]','[]']],
    [['Leave the requested gap.|Bạn chừa khoảng trống đã yêu cầu.','gap=1','gap=0'],['Check confirmation rather than dispatch.|Bạn kiểm ngày xác nhận.','confirmed[i]<start','i+1<start']],
    `if len(confirmed)<6:
    return []
result = []
for day in (len(confirmed)-3,len(confirmed)-1):
    known = [i for i,c in enumerate(confirmed[:day-2],1) if c<day]
    result.append((day,known))
return result`,
    'Convert zero-based row indices to calendar days before comparing dates.|Bạn đổi chỉ số dòng từ 0 sang ngày lịch trước khi so mốc.',
    'The third dispatch is still unconfirmed at the first cutoff. The depot needs a replay of actual label delays before deployment. Check whether a longer gap would leave enough training cases.|Ngày gửi thứ 3 vẫn chưa được xác nhận tại mốc đầu tiên. Bưu cục cần chạy lại theo độ trễ nhãn thật trước khi triển khai. Đội nên xem nếu tăng khoảng trống thì còn đủ ca học không.',sk),
  viet('A daily forecast for the ice stall|Dự báo từng ngày cho quầy nước đá',
    'An ice stall predicts daily sales in kg. The owner wants to compare a regression model with yesterday’s sales and the training mean. The stall records every day and knows the previous day’s sales by opening time.|Quầy nước đá dự báo số kg bán mỗi ngày. Chủ quầy muốn so hồi quy với cách lấy số bán hôm qua và trung bình tập học. Quầy ghi đủ ngày và biết lượng bán hôm trước khi mở cửa.',
    'Sales lists kg in chronological order. For each day starting at day 3 use yesterday’s sales and the mean of the two previous days as inputs, with today’s sales as target. Hold out the last n days for daily one-step forecasts, using actual past sales even within the holdout. Skip the day immediately before the holdout as a training target. Return None if integer n is below 1 or fewer than two training rows remain. Fit LinearRegression with intercept on the remaining earlier rows. Return (last training day numbered from 1 as int, model MAE, yesterday baseline MAE, training target mean baseline MAE) as floats in kg. MAE is mean absolute error on the holdout.|sales liệt kê số kg theo thời gian. Từ ngày 3, dùng lượng bán hôm qua và trung bình 2 ngày trước làm đầu vào, lượng bán hôm nay làm đích. Giữ n ngày cuối để dự báo từng ngày kế tiếp, dùng số bán thật đã biết kể cả trong phần giữ riêng. Bỏ ngày ngay trước phần này khỏi các đích học. Trả None nếu n nguyên nhỏ hơn 1 hoặc còn dưới 2 dòng học. Học LinearRegression có hệ số chặn trên các dòng trước còn lại. Trả tuple ngày học cuối đếm từ 1 kiểu int, MAE mô hình, MAE khi lấy số hôm qua và MAE khi lấy trung bình đích học, đều kiểu float theo kg. MAE là trung bình lỗi tuyệt đối trên phần giữ riêng.',
    'ice(sales, n)', `from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
if n<1 or len(sales)-n<5:
    return None
x = [[sales[i-1],(sales[i-1]+sales[i-2])/2] for i in range(2,len(sales))]
y = sales[2:]
train = x[:-n-1]
targets = y[:-n-1]
test = x[-n:]
actual = y[-n:]
model = LinearRegression().fit(train,targets)
base = sum(targets)/len(targets)
def mae(pred):
    return round(float(mean_absolute_error(actual,pred)),3)
return len(targets)+2,mae(model.predict(test)),mae([r[0] for r in test]),mae([base]*n)`,
    [['[1,2,3,4,5,6,7], 2','(4, 0.0, 1.0, 3.0)'],['[2,2,2,2,9,8,10], 2','(4, 7.0, 1.5, 7.0)'],['[1,2,3,4,10,11], 1','(4, 1.25, 1.0, 7.5)'],['[1,2,3,4,5], 1','None'],['[], 0','None']],
    [['Keep the gap outside the fit.|Bạn bỏ ngày đệm khỏi tập học.','x[:-n-1]\ntargets = y[:-n-1]','x[:-n]\ntargets = y[:-n]'],['Use the training target mean.|Bạn lấy trung bình đích học.','sum(targets)/len(targets)','sum(actual)/len(actual)']],
    `from sklearn.linear_model import LinearRegression
from statistics import fmean
end = len(sales)-n-1
if n<=0 or end<4:
    return None
def row(i):
    return [sales[i-1],fmean(sales[i-2:i])]
m = LinearRegression().fit([row(i) for i in range(2,end)],sales[2:end])
days = range(end+1,len(sales))
def error(pred):
    return round(fmean(abs(sales[i]-p) for i,p in zip(days,pred)),3)
return end,error(m.predict([row(i) for i in days])),error(sales[end:-1]),error([fmean(sales[2:end])]*n)`,
    'The gap removes a training target but its sales are known at forecast time.|Ngày đệm bị bỏ khỏi đích học nhưng số bán ngày ấy đã biết lúc dự báo.',
    'A steady rise makes the first forecast exact while yesterday’s sales lag by 1 kg. The stall needs more weeks before using the model for orders. Test hot weekends separately and confirm that daily sales are available on time.|Lượng bán tăng đều giúp mô hình dự báo đúng ở ca đầu, còn cách lấy hôm qua hụt 1 kg. Quầy cần thêm nhiều tuần trước khi dùng mô hình để đặt hàng. Chủ quầy nên kiểm riêng cuối tuần nóng và xác nhận số bán mỗi ngày về đúng giờ.',{...dai,...tron})
);
