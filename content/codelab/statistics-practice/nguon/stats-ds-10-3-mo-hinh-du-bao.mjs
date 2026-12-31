import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-10-3-mo-hinh-du-bao',
  doc("A festival on the calendar|Lễ hội đã có lịch",
    "A tram operator adds a known festival effect to a forecast. The level starts at 40 rides and keeps a quarter of the surprise in the first observation. The next day has a trend gain of 2 and a seasonal drop of 6. A separate ARIMA model predicts the weekly change as half yesterday’s weekly change, then adds it to last week’s count for that day.|Tuyến xe điện cộng thêm tác động dự kiến của lễ hội vào dự báo. Mức nền ban đầu là 40 lượt, sau lần quan sát đầu thì giữ lại 1/4 phần bất ngờ. Ngày sau có xu hướng tăng 2 lượt và mùa vụ làm giảm 6 lượt. Một mô hình ARIMA riêng dự báo mức thay đổi so với tuần trước bằng 1/2 mức thay đổi cùng kiểu của hôm qua, rồi cộng vào số lượt cùng thứ tuần trước.",
    "level = 40\nactual = 52\nupdated = level + 0.25*(actual-level)\nnormal = updated + 2 - 6\nfestival = 15\nweek_ago = 38\nchange = 6",
    ["updated","week_ago + 0.5*change","normal + festival"],
    ["43.0","41.0","54.0"],
    [["Keep only a share of the surprise.|Chỉ giữ một phần chênh lệch bất ngờ.",0,"52"],["The calendar adjustment adds to the usual forecast.|Điều chỉnh theo lịch được cộng vào dự báo thường lệ.",2,"58"]],
    "Start with the error against the old level.|Bạn tính sai số so với mức nền cũ trước.",
    "The usual forecast is 39 rides, while ARIMA adds 3 to 38. The operator can plan for 54 on festival day if the extra 15 is credible. With only one past festival, she should also try a lower estimate.|Dự báo thường là 39 lượt, còn ARIMA cho 38 + 3 = 41 lượt. Với cách đầu tiên, điều độ viên có thể chuẩn bị cho 54 lượt nếu tin mức tăng 15. Khi chỉ có dữ liệu một kỳ lễ hội, chị nên thử thêm kịch bản thấp hơn."),
  viet("Two weeks at once|Chốt lịch hai tuần một lượt",
    "A pool orders towels for the next block before any new swimmers arrive. The manager wants two simple benchmarks and a score for a proposed forecast.|Bể bơi đặt khăn cho cả đợt tới trước khi có khách mới. Quản lý muốn so dự báo đề xuất với hai mốc đơn giản.",
    "History and actual are lists of daily towel counts in time order. Candidate has one prediction per actual day. For positive integer period, return three float MAEs in towels for repeating the last count, cycling through the last period counts from oldest to newest, and using candidate. Each MAE is the mean of absolute errors. Return None if history is shorter than period or actual is empty.|`history` và `actual` ghi số khăn từng ngày theo thứ tự, `candidate` có một dự báo cho mỗi ngày trong `actual`. Với chu kỳ `period` nguyên dương, trả tuple 3 MAE kiểu float tính theo chiếc khăn. Lần lượt dùng số cuối cho mọi ngày, lặp lại `period` số cuối từ cũ đến mới và dùng `candidate`. MAE là trung bình các sai số tuyệt đối. Trả None nếu lịch sử ngắn hơn chu kỳ hoặc `actual` rỗng.",
    "scores(history, actual, candidate, period)",
    `if len(history) < period or not actual:
    return None
def mae(pred):
    return sum(abs(y-x) for y,x in zip(actual,pred)) / len(actual)
cycle = [history[i % period - period] for i in range(len(actual))]
return mae([history[-1]] * len(actual)), mae(cycle), mae(candidate)`,
    [["[1, 8, 2], [9, 2, 6, 1], [8, 4, 8, 2], 2","(3.0, 1.0, 1.5)"],["[1], [2], [4], 2","None"],["[1], [], [], 1","None"],["[7], [3], [3], 1","(4.0, 4.0, 0.0)"]],
    [["Later observations were unavailable at issue time.|Lúc chốt lịch chưa có số thực tế về sau.","history[i % period - period]","(history + actual)[len(history) + i - period]"],["The most recent count is the plain baseline.|Mốc thường dùng số mới nhất.","history[-1]","history[0]"]],
    `from itertools import cycle, repeat
from statistics import fmean
if not actual or period > len(history):
    return None
return tuple(fmean(abs(x-y) for x,y in zip(pred,actual))
             for pred in (repeat(history[-1]), cycle(history[-period:]), candidate))`,
    "Check the first day of the second cycle against the frozen history.|Bạn so ngày đầu chu kỳ thứ hai với lịch sử đã chốt.",
    "The candidate beats the last count but loses to the cycle by half a towel per day. The manager can keep the simpler seasonal rule for this block. A fresh block can test whether that advantage lasts.|Dự báo đề xuất thắng cách chép số cuối nhưng lệch hơn mốc mùa vụ 0,5 khăn mỗi ngày. Quản lý có thể giữ quy tắc mùa vụ cho đợt này rồi kiểm lại lợi thế ấy ở đợt mới."),
  viet("Room for a busy day|Chỗ dự phòng ngày đông khách",
    "A climbing hall reviews daily prediction intervals for a model of weekly differences. A coach wants to know when the upper end would exceed the staffed capacity.|Nhà tập leo núi xem lại khoảng dự báo từng ngày của mô hình dùng hiệu cách nhau một tuần. Huấn luyện viên muốn biết khi nào cận trên vượt sức chứa theo ca trực.",
    "Rows are (actual, lower, upper) in visitors with ordered bounds. Return (fraction inside inclusive intervals as float, mean width in visitors as float, list of zero-based days with upper above capacity). Empty gives (None, None, []).|`rows` gồm các bộ (số khách thực, cận dưới, cận trên) với cận đã xếp đúng. Trả tuple gồm tỷ lệ ngày nằm trong khoảng kể cả hai đầu kiểu float từ 0 đến 1, độ rộng trung bình tính theo khách kiểu float và danh sách chỉ số ngày từ 0 có cận trên vượt `capacity` khách. Rỗng cho (None, None, []).",
    "review(rows, capacity)",
    `if not rows:
    return None, None, []
hits = sum(lo <= y <= hi for y, lo, hi in rows)
width = sum(hi - lo for y, lo, hi in rows)
risk = [i for i, (_, _, hi) in enumerate(rows) if hi > capacity]
return hits / len(rows), width / len(rows), risk`,
    [["[(9, 3, 8), (5, 4, 10), (4, 2, 6)], 7","(0.6666666666666666, 5.0, [0, 1])"],["[(7, 7, 8)], 8","(1.0, 1.0, [])"],["[], 5","(None, None, [])"]],
    [["The lower endpoint counts as covered.|Cận dưới vẫn thuộc khoảng.","lo <= y","lo < y"],["Staffing depends on the upper end.|Xếp ca cần xét cận trên.","hi > capacity","hi - lo > capacity"]],
    `from statistics import mean
if not rows:
    return None, None, []
inside, widths, days = [], [], []
for i, (y, left, right) in enumerate(rows):
    inside.append(not (y < left or y > right))
    widths.append(right-left)
    if capacity < right:
        days.append(i)
return float(mean(inside)), float(mean(widths)), days`,
    "Count coverage separately from days needing a staffing check.|Bạn đếm riêng số ngày được khoảng bao phủ và ngày cần xem lại ca trực.",
    "Two of three days were covered. The coach can review staffing on days 0 and 1. Daily coverage does not guarantee coverage for the whole block.|Khoảng bao phủ 2 trong 3 ngày nên huấn luyện viên có thể xem lại ca trực ngày 0 và 1 theo cận trên. Tỷ lệ bao phủ từng ngày chưa đảm bảo cả đợt đều nằm trong các khoảng đó.")
);
