import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-10-4-danh-gia-bat-thuong',
  doc("A closed counter|Quầy nghỉ bán",
    "A theatre checks ticket sales. MAE averages absolute errors. WAPE divides their sum by total sales and multiplies by 100. MAPE needs positive sales every day.|Rạp hát kiểm dự báo số vé bán. MAE lấy trung bình sai số tuyệt đối, còn WAPE chia tổng sai số tuyệt đối cho tổng vé bán rồi nhân 100. MAPE cần số vé bán mỗi ngày lớn hơn 0.",
    "sold = [0, 5, 15]\nplan = [2, 4, 16]\nerrors = [abs(y-x) for x,y in zip(plan, sold)]",
    ["sum(errors)/len(sold)","100*sum(errors)/sum(sold)","all(sold)"],
    ["1.3333333333333333","20.0","False"],
    [["Signed errors can cancel.|Sai số có dấu có thể triệt tiêu nhau.",0,"0.6666666666666666"],["A positive total can hide a zero.|Tổng dương vẫn có thể chứa ngày bán 0 vé.",2,"True"]],
    "Check each denominator.|Bạn kiểm mẫu số riêng cho từng chỉ số.",
    "The total error is 4 tickets. The manager can report WAPE of 20% across the block. She should leave MAPE out because of the closure.|Tổng độ lệch là 4 vé nên quản lý có thể báo WAPE 20 % cho cả đợt. Chị cần bỏ MAPE vì có ngày quầy đóng."),
  viet("A rolling rehearsal|Diễn tập theo cửa sổ trượt",
    "A dairy replays daily orders. Each evening the planner predicts one day ahead using the mean so far.|Trạm sữa diễn lại đơn hàng từng ngày. Mỗi tối người lập kế hoạch lấy trung bình lịch sử để dự báo ngày sau.",
    "Orders lists daily bottle counts. For positive integer w, start at index w. Use the mean of the previous w days and separately of all earlier days. Return the two float MAEs in this order, averaging absolute errors in bottles. No targets gives None.|`orders` ghi số chai từng ngày. Với `w` nguyên dương, bắt đầu chấm ở chỉ số `w`. Mỗi ngày đích, lấy trung bình `w` ngày liền trước rồi tính riêng trung bình mọi ngày trước đó. Trả tuple 2 MAE kiểu float tính bằng chai theo thứ tự trên, mỗi MAE là trung bình độ lệch tuyệt đối so với các đích. Trả None nếu thiếu ngày đích, kể cả khi rỗng.",
    "replay(orders, w)",
    `if len(orders) <= w:
    return None
short = full = 0
for i in range(w, len(orders)):
    short += abs(orders[i] - sum(orders[i-w:i])/w)
    full += abs(orders[i] - sum(orders[:i])/i)
n = len(orders) - w
return short/n, full/n`,
    [["[0, 6, 6, 9], 2","(3.0, 4.0)"],["[2, 4, 1], 1","(2.5, 2.0)"],["[1], 1","None"],["[], 3","None"]],
    [["Including the target leaks its value.|Đưa ngày đích vào cửa sổ làm lộ đáp án.","i-w:i","i-w+1:i+1"],["A growing window keeps the oldest day.|Cửa sổ mở rộng giữ cả ngày đầu.","orders[:i]","orders[i-w:i]"]],
    `from statistics import fmean
if w >= len(orders):
    return None
def score(start):
    return fmean(abs(y-fmean(orders[start(t):t])) for t,y in enumerate(orders[w:],w))
return score(lambda t:t-w), score(lambda t:0)`,
    "Write down the history before the final target.|Bạn ghi lại lịch sử ngay trước ngày đích cuối.",
    "The last forecasts are 6 and 4 bottles. The planner can try the shorter window after its lower MAE here. A separate block should check the choice.|Hai dự báo cuối là 6 và 4 chai. Người lập kế hoạch có thể thử cửa sổ ngắn hơn vì MAE thấp hơn ở đây rồi kiểm lựa chọn trên đợt riêng trước khi dùng thường xuyên."),
  viet("A moving limit|Ngưỡng cảnh báo thay đổi",
    "A cold store tracks power. A technician suspects the dashboard includes each spike in its own limit.|Kho lạnh theo dõi công suất. Kỹ thuật viên nghi bảng theo dõi đã đưa chính đỉnh đang xét vào ngưỡng cảnh báo.",
    "Rows are daily pairs (actual, forecast) in kW. For positive integer w, alert from index w when the absolute error exceeds twice the mean absolute error of the previous w days. Return a list of (index from 0, signed actual minus forecast in kW) in order. Empty or short input gives [].|`rows` gồm cặp (thực tế, dự báo) theo ngày tính bằng kW. Với `w` nguyên dương, từ chỉ số `w` báo động khi độ lệch tuyệt đối vượt 2 lần trung bình độ lệch tuyệt đối của `w` ngày liền trước. Trả danh sách cặp (chỉ số từ 0, thực tế − dự báo có dấu tính bằng kW) theo thứ tự cảnh báo. Rỗng hoặc thiếu ngày thì trả [].",
    "alarms(rows, w)",
    `errors = [y-x for y,x in rows]
out = []
for i in range(w, len(errors)):
    limit = 2 * sum(abs(e) for e in errors[i-w:i]) / w
    if abs(errors[i]) > limit:
        out.append((i, errors[i]))
return out`,
    [["[(8, 7), (5, 7), (1, 7), (17, 7)], 2","[(2, -6), (3, 10)]"],["[(2, 2), (2, 2), (3, 2)], 2","[(2, 1)]"],["[(5, 4), (6, 4)], 1","[]"],["[], 1","[]"]],
    [["Keep the spike outside the window.|Đỉnh đang xét phải nằm ngoài cửa sổ tính ngưỡng.","i-w:i","i-w+1:i+1"],["A sudden drop also needs review.|Cú giảm mạnh cũng cần kiểm tra.","abs(errors[i]) > limit","errors[i] > limit"]],
    `from collections import deque
recent = deque(maxlen=w)
alerts = []
for day, (actual, expected) in enumerate(rows):
    gap = actual-expected
    if len(recent) == w and w*abs(gap) > 2*sum(recent):
        alerts.append((day,gap))
    recent.append(abs(gap))
return alerts`,
    "Compare each gap before updating the window.|Bạn so độ lệch với các ngày trước rồi mới cập nhật cửa sổ.",
    "The first alert is a drop of 6 kW. The technician can check for a missing reading before assuming a shutdown. The rise needs a look at the load log.|Cảnh báo đầu là mức giảm 6 kW nên kỹ thuật viên có thể kiểm tra bản ghi thiếu trước khi kết luận máy đã dừng. Với lần tăng sau, anh cần xem riêng nhật ký tải."),
  viet("The last delivery round|Chuyến giao cuối kỳ",
    "A florist sends a van on a repeating route. Before hiring a vehicle, the owner wants to test two forecasts and find unusual stops. She seals the final round during selection.|Tiệm hoa giao hàng theo tuyến lặp lại. Trước khi thuê thêm xe, chủ tiệm muốn so hai dự báo và tìm các điểm dừng bất thường. Chị giữ kín vòng cuối khi chọn quy tắc.",
    "Counts lists nonnegative integer boxes per stop in order, with positive integer p stops per round. Return None unless there are at least four whole rounds and no partial round. From round three through the penultimate, forecast all stops at once by copying the previous round or averaging the two previous rounds by stop. Choose the smaller total absolute error over those rounds, using \"last\" on ties and \"mean\" for the average. Apply the winner to the final round. Return (rule string, final mean absolute error in boxes as float, final WAPE as float or None if total actual is 0, list of positions from 0 within the final round with absolute error above limit boxes). WAPE is 100 times total absolute error divided by total actual.|`counts` ghi số thùng nguyên không âm theo điểm dừng, mỗi vòng có `p` điểm với `p` nguyên dương. Trả None nếu thiếu 4 vòng đủ hoặc có vòng dở, kể cả khi rỗng. Từ vòng thứ 3 đến áp chót, dự báo cả vòng một lượt bằng cách chép vòng trước hoặc lấy trung bình 2 vòng trước theo từng điểm. Chọn cách có tổng sai số tuyệt đối nhỏ hơn trên các vòng này, dùng chuỗi \"last\" khi chép hoặc hoà và \"mean\" khi chọn trung bình. Áp dụng cách đã chọn cho vòng cuối. Trả tuple gồm tên cách, MAE vòng cuối kiểu float tính bằng thùng, WAPE vòng cuối kiểu float tính theo % hoặc None nếu tổng thực tế bằng 0, và danh sách vị trí từ 0 trong vòng cuối có sai số tuyệt đối vượt `limit` thùng. MAE là trung bình sai số tuyệt đối, WAPE = 100 · tổng sai số tuyệt đối / tổng thực tế.",
    "dispatch(counts, p, limit)",
    `n = len(counts)
if n < 4*p or n % p:
    return None
def errors(i, rule):
    prev = counts[i-p]
    forecast = prev if rule == "last" else (prev + counts[i-2*p])/2
    return abs(counts[i] - forecast)
def loss(rule):
    return sum(errors(i, rule) for i in range(2*p, n-p))
rule = "last" if loss("last") <= loss("mean") else "mean"
gaps = [errors(i, rule) for i in range(n-p, n)]
total = sum(counts[-p:])
wape = 100 * sum(gaps) / total if total else None
return rule, sum(gaps)/p, wape, [j for j, gap in enumerate(gaps) if gap > limit]`,
    [["[2, 8, 6, 4, 4, 6, 10, 5], 2, 3","('mean', 2.5, 33.333333333333336, [0])"],["[2, 6, 5, 10], 1, 2","('last', 5.0, 50.0, [0])"],["[2, 4, 4, 0], 1, 3","('last', 4.0, None, [0])"],["[4, 4, 4, 6], 1, 3","('last', 2.0, 33.333333333333336, [])"],["[1, 2, 3, 4, 5], 1, 2","('last', 1.0, 20.0, [])"],["[1, 2, 3, 4, 5], 2, 2","None"],["[], 1, 2","None"]],
    [["Keep the final round out of selection.|Vòng cuối phải nằm ngoài bước chọn cách.","range(2*p, n-p)","range(2*p, n)"],["Use the actual load as denominator.|Mẫu số là tổng hàng thực tế.","sum(counts[-p:])","sum(counts[-2*p:-p])"]],
    `from statistics import fmean
if len(counts) % p or len(counts)//p < 4:
    return None
rounds = [counts[t:t+p] for t in range(0,len(counts),p)]
def compare(a,b,c):
    return [[abs(y-x) for x,y in zip(pred,c)] for pred in
            (b, [fmean(pair) for pair in zip(a,b)])]
scores = [compare(*rounds[i-2:i+1]) for i in range(2,len(rounds))]
last, mean = map(lambda col:sum(map(sum,col)), zip(*scores[:-1]))
chosen = int(mean < last)
gaps = scores[-1][chosen]
actual = sum(rounds[-1])
return ("last","mean")[chosen], fmean(gaps), (sum(gaps)/actual*100 if actual else None), [i for i,x in enumerate(gaps) if limit < x]`,
    "Keep the selection totals separate from the final gaps.|Bạn tách tổng dùng để chọn cách khỏi các độ lệch dùng cho báo cáo cuối.",
    "The mean rule predicts 5 boxes at both stops. The owner can check the extra 5 boxes at stop 0 before hiring a van. The 33.3% error rate alone cannot identify that stop.|Cách lấy trung bình dự báo 5 thùng ở mỗi điểm trong vòng cuối. Chủ tiệm có thể kiểm tra 5 thùng phát sinh ở điểm 0 trước khi thuê xe. Chỉ nhìn tỷ lệ sai số khoảng 33,3 % thì chị chưa biết cần hỏi điểm nào.",
    {"long":true})
);
