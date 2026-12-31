import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-10-2-tu-tuong-quan',
  doc("A repeating hum|Tiếng ù lặp lại",
    "A pump alternates between two speeds. For this ACF, divide the sum of paired deviations at lag k by the sum of all squared deviations from the full mean. For lag 2 the partial autocorrelation (PACF) removes lag 1 using (ACF(2) − ACF(1)²)/(1 − ACF(1)²).|Máy bơm chạy luân phiên ở hai tốc độ. Để tính ACF ở độ trễ k, bạn cộng tích các độ lệch từng cặp rồi chia cho tổng bình phương mọi độ lệch so với trung bình cả dãy. Ở độ trễ 2, tự tương quan riêng phần PACF loại ảnh hưởng của độ trễ 1 theo công thức (ACF(2) − ACF(1)²)/(1 − ACF(1)²).",
    "rpm = [80, 120, 80, 120]\nd = [x-100 for x in rpm]\ndef acf(k):\n    return sum(a*b for a,b in zip(d,d[k:])) / sum(a*a for a in d)",
    ["acf(0)","acf(1)","(acf(2)-acf(1)**2)/(1-acf(1)**2)"],
    ["1.0","-0.75","-0.14285714285714285"],
    [["A shorter overlap keeps the full denominator.|Phần trùng ngắn hơn vẫn dùng mẫu số toàn dãy.",1,"-1.0"],["The raw lag-two correlation still includes lag one.|Tương quan thô ở độ trễ 2 còn chứa ảnh hưởng của độ trễ 1.",2,"0.5"]],
    "Count the overlapping pairs and check the sign of each product.|Bạn đếm số cặp trùng rồi xét dấu từng tích.",
    "The raw lag-two ACF is 0.5, but the partial value is about −0.14. The mechanic can check the controller schedule first. Four readings give little evidence about a longer cycle.|ACF ở độ trễ 2 là 0,5 nhưng PACF chỉ khoảng −0,14. Thợ máy có thể kiểm lịch bộ điều khiển trước khi dùng thêm độ trễ 2 để dự báo. Với 4 số đo, anh còn ít căn cứ để nhận ra chu kỳ dài hơn."),
  viet("The old timetable|Lịch chạy cũ",
    "A cable car adds seats every season. An analyst checks whether subtracting the same slot last season removes the rise in the typical count.|Tuyến cáp treo thêm ghế mỗi mùa. Bạn phân tích thử trừ số khách cùng khung giờ mùa trước để xem mức tăng điển hình còn lại bao nhiêu.",
    "Counts is a list of daily integers, period a positive number of days. Return (seasonal differences in order, reject unit root) where the second item is a bool. The supplied ADF p-value tests the unit root null on the differences at level 0.05. Reject for p below 0.05. For fewer than two differences return None as the second item and still return all available differences.|`counts` là danh sách số khách nguyên theo ngày, `period` là số ngày nguyên dương. Trả tuple gồm danh sách hiệu số khách hôm nay trừ số cách `period` ngày theo thứ tự và cờ bool bác bỏ giả thuyết gốc có nghiệm đơn vị. Giá trị `p` của ADF trên dãy hiệu cho phép bác bỏ nếu p < 0,05. Nếu có dưới 2 hiệu, kể cả khi rỗng, vẫn trả danh sách hiệu nhưng thay cờ bằng None.",
    "check(counts, period, p)",
    `diff = [counts[i] - counts[i-period] for i in range(period, len(counts))]
return diff, p < 0.05 if len(diff) >= 2 else None`,
    [["[5, 9, 7, 11, 9], 2, 0.01","([2, 2, 2], True)"],["[8, 1, 2, 6], 1, 0.3","([-7, 1, 4], False)"],["[2, 9, 3], 2, None","([1], None)"],["[], 7, None","([], None)"]],
    [["Adjacent differences may retain the cycle.|Hiệu liền ngày có thể giữ lại nhịp mùa vụ.","i-period","i-1"],["A large p-value gives weak evidence against the null.|Giá trị p lớn cho ít bằng chứng chống giả thuyết gốc.","p < 0.05","p > 0.05"]],
    `from operator import sub
changes = list(map(sub, counts[period:], counts))
if len(changes) < 2:
    return changes, None
return changes, 20 * p < 1`,
    "Pair entries one full cycle apart and read the test decision separately.|Bạn ghép số cách nhau một chu kỳ rồi xét riêng quyết định kiểm định.",
    "The first series gains 2 riders per cycle. The planner can use that rise to review capacity. A small p-value alone cannot establish stable variance or a stable mean.|Dãy đầu tăng 2 khách mỗi chu kỳ nên người xếp lịch có thể xem lại sức chứa. Chỉ riêng p nhỏ chưa đủ để khẳng định trung bình và phương sai ổn định."),
  viet("A delayed count|Số đếm đến trễ",
    "An orchard forecasts tomorrow’s harvest at the end of today. An intern shuffled the rows and used weights that the scale operator only confirmed later.|Vườn cây dự báo sản lượng ngày mai vào cuối ngày hôm nay. Bạn thực tập đã xáo dòng rồi dùng số cân mà nhân viên chỉ xác nhận sau đó.",
    "Kg lists daily integer weights from day 0. A weight for day i arrives at the end of day i+delay, with delay a nonnegative integer. For every target day t from 1 onward, form (t, weight at t−lag, weight at t). Lag is positive. Skip rows if the lag falls before day 0 or is unavailable by the end of t−1. Return two lists in a tuple, training targets before cut and test targets from cut onward, in order. Empty input gives ([], []).|`kg` ghi khối lượng nguyên theo ngày từ ngày 0. Số cân ngày i đến cuối ngày i + `delay`, với `delay` nguyên không âm. Với mỗi ngày đích t từ 1, lập bộ (t, kg ngày t − `lag`, kg ngày t), trong đó `lag` nguyên dương. Bỏ dòng nếu mốc trễ trước ngày 0 hoặc chưa có số cân vào cuối ngày t − 1. Trả tuple hai danh sách theo thứ tự ngày, tập học có đích trước `cut` và tập kiểm từ `cut` trở đi. Rỗng cho ([], []).",
    "split(kg, lag, delay, cut)",
    `train, test = [], []
for t in range(lag, len(kg)):
    if t - lag + delay <= t - 1:
        group = train if t < cut else test
        group.append((t, kg[t-lag], kg[t]))
return train, test`,
    [["[4, 8, 1, 6, 9], 2, 1, 3","([(2, 4, 1)], [(3, 8, 6), (4, 1, 9)])"],["[4, 5, 8], 1, 1, 2","([], [])"],["[], 1, 0, 1","([], [])"]],
    [["Availability is checked at issue time.|Cần kiểm lúc phát hành dự báo.","<= t - 1","<= t"],["Alternating dates mixes future targets into training.|Chia xen kẽ đưa ngày sau vào tập học.","t < cut","t % 2 == 0"]],
    `if lag <= delay:
    return [], []
rows = [(i+lag, x, y) for i, (x, y) in enumerate(zip(kg, kg[lag:]))]
return [r for r in rows if r[0] < cut], [r for r in rows if r[0] >= cut]`,
    "Check the arrival day against the forecast day before assigning the target.|Bạn so ngày nhận số cân với ngày dự báo trước khi chia theo ngày đích.",
    "The first test target is day 3, using day 1. The grower can reproduce that forecast at the end of day 2. With a one-day delay, yesterday’s weight for tomorrow is too recent.|Đích kiểm đầu tiên là ngày 3, dùng số cân ngày 1 nên chủ vườn có thể dựng lại dự báo vào cuối ngày 2. Khi số cân đến trễ 1 ngày, chị chưa thể dùng số hôm nay để đoán ngày mai.")
);
