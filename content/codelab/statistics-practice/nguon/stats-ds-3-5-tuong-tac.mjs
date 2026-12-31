import { modun, doc, viet, dai } from './_tk.mjs';

export default modun('stats-ds-3-5-tuong-tac',
doc('Zoom or filter?|Phóng to hay lọc?',
    'A café dashboard shows daily orders and a title with the total. Zooming changes the visible days but leaves the title fixed. Filtering recalculates the title.|Bảng theo dõi quán cà phê hiện số đơn theo ngày và tổng đơn trên tiêu đề. Phóng to chỉ đổi các ngày nhìn thấy, còn lọc sẽ tính lại tiêu đề.',
    'days = [4, 9, 7]\nview = days[1:]\ntitle = sum(days)',
    ['len(view)','title','sum(view)'],['2','20','16'],
    [['Zoom leaves the title unchanged.|Phóng to giữ nguyên tiêu đề.',1,'16'],['The filtered total uses only the view.|Tổng sau lọc chỉ dùng phần đang xem.',2,'20']],
    'Follow the source of the title.|Bạn xem tiêu đề lấy số từ đâu.',
    'The zoom shows two days totaling 16 orders. The owner can keep 20 in the title if it says all days. A filtered view needs a new total.|Phần phóng to có 2 ngày với tổng 16 đơn. Chủ quán có thể giữ 20 trên tiêu đề nếu ghi rõ tính mọi ngày. Khi lọc, tiêu đề cần tổng mới.'),
  viet('A label on demand|Nhãn khi trỏ vào điểm',
    'A fish farm shows water levels by day. On a small screen the operator wants a compact table with the same details as each hover label.|Trại cá hiện mực nước theo ngày. Trên màn hình nhỏ, người vận hành cần bảng gọn có đủ thông tin như nhãn khi trỏ vào điểm.',
    'Rows are (unique integer day, integer depth in cm) pairs in any order. Return a list of strings sorted by day in the format `Day 2, 7 cm`. Skip missing dates and retain zero depths. Empty gives [].|`rows` gồm cặp ngày nguyên duy nhất và độ sâu nguyên theo cm, thứ tự bất kỳ. Trả danh sách chuỗi xếp theo ngày tăng dần với mẫu `Day 2, 7 cm`. Bỏ qua ngày vắng và giữ độ sâu 0. Rỗng cho [].',
    'labels(rows)', 'return [f"Day {d}, {x} cm" for d, x in sorted(rows)]',
    [['[(4, 0), (2, 7)]',"['Day 2, 7 cm', 'Day 4, 0 cm']"],['[(10, 2), (3, 8)]',"['Day 3, 8 cm', 'Day 10, 2 cm']"],['[]','[]']],
    [['Input order can scramble dates.|Giữ thứ tự đầu vào có thể đảo ngày.','sorted(rows)','rows'],['Dropping zero removes a real reading.|Bỏ 0 sẽ mất một số đo thật.','in sorted(rows)]','in sorted(rows) if x]']],
    'values = dict(rows)\nreturn ["Day {}, {} cm".format(d, values[d]) for d in sorted(values)]',
    'Sort the numbers before making strings.|Bạn xếp số ngày trước khi tạo chuỗi.',
    'Day 4 has zero depth, while day 3 has no reading. The operator can check the pond on day 4. The table should leave the gap visible.|Ngày 4 có độ sâu 0 cm, còn ngày 3 thiếu số đo. Người vận hành có thể kiểm ao vào ngày 4. Bảng cần để người đọc nhận ra khoảng trống ngày 3.'),
  viet('The number beside the filter|Con số cạnh bộ lọc',
    'A sports hall filters its dashboard by court. The manager wants the count of overcrowded sessions beside the number of sessions actually shown.|Nhà thi đấu lọc bảng theo sân. Quản lý muốn đặt số buổi quá đông cạnh số buổi thực sự hiện trên bảng.',
    'Each tuple is (text court, integer attendance). Court is a string and limit is an integer capacity. Return (sessions shown, sessions above limit) as ints. Only the chosen court counts. An empty selection gives (0, 0).|Mỗi bộ trong `rows` gồm tên sân dạng chuỗi và số người nguyên. `court` là tên sân cần lọc, `limit` là sức chứa nguyên. Trả tuple số buổi hiện ra và số buổi vượt sức chứa, đều là int. Nếu lọc ra nhóm rỗng, trả (0, 0).',
    'badge(rows, court, limit)', 'seen = [n for k, n in rows if k == court]\nreturn len(seen), sum(n > limit for n in seen)',
    [["[('A', 4), ('B', 9), ('A', 5)], 'A', 4",'(2, 1)'],["[('B', 2)], 'A', 1",'(0, 0)'],["[], 'B', 0",'(0, 0)']],
    [['The full denominator ignores the filter.|Mẫu số toàn bảng bỏ qua bộ lọc.','len(seen)','len(rows)'],['At capacity is not over capacity.|Buổi vừa đủ chỗ chưa vượt sức chứa.','n > limit','n >= limit']],
    'count = over = 0\nfor key, total in rows:\n    if key == court:\n        count += 1\n        over += total > limit\nreturn count, over',
    'Apply the court filter to both counts.|Bạn lọc theo sân cho cả hai số đếm.',
    'One of two sessions on A is crowded. The manager can review reservations for that court. Showing both counts makes the small sample clear.|Sân A có 1/2 buổi vượt sức chứa. Quản lý có thể rà lại việc đặt sân A. Hiện cả hai số giúp người đọc thấy mẫu còn nhỏ.'),
  viet('A dashboard for delivery times|Bảng theo dõi thời gian giao',
    'A courier team is planning an interactive chart. A dispatcher picks a date range and needs a time series, an accessible signal for delays and a summary that agrees with the table.|Đội giao hàng chuẩn bị biểu đồ tương tác. Điều độ viên chọn một khoảng ngày và cần chuỗi thời gian, ký hiệu dễ đọc cho chuyến chậm cùng số tổng hợp khớp với bảng.',
    'Rows are (integer day, integer minutes) for individual trips. Start and end are inclusive integer days. Limit is an integer in minutes. Return (points, trip count, late count). Points is a list sorted by day of (day, mean minutes as float, marker) for days with data. Use `+` above limit, `=` at limit and `-` below. Count individual trips strictly above limit as late. Empty selection gives ([], 0, 0).|`rows` gồm cặp ngày nguyên và phút nguyên cho từng chuyến. `start` và `end` là hai ngày nguyên, tính cả hai đầu. `limit` là ngưỡng phút nguyên. Trả tuple danh sách điểm, số chuyến và số chuyến trễ, hai số đếm là int. Danh sách xếp tăng theo ngày có dữ liệu, mỗi điểm là (ngày, trung bình phút kiểu float, ký hiệu). Dùng `+` khi trung bình vượt ngưỡng, `=` khi bằng và `-` khi thấp hơn. Chuyến trễ là chuyến riêng lẻ vượt ngưỡng. Nhóm rỗng cho ([], 0, 0).',
    'board(rows, start, end, limit)', `days = {}
n = late = 0
for day, minutes in rows:
    if start <= day <= end:
        days.setdefault(day, []).append(minutes)
        n += 1
        late += minutes > limit
points = []
for day, times in sorted(days.items()):
    mean = sum(times) / len(times)
    mark = "+" if mean > limit else "=" if mean == limit else "-"
    points.append((day, mean, mark))
return points, n, late`,
    [['[(4, 8), (2, 4), (2, 8), (1, 12)], 2, 4, 6',"([(2, 6.0, '='), (4, 8.0, '+')], 3, 2)"],['[(1, 2)], 1, 1, 5',"([(1, 2.0, '-')], 1, 0)"],['[], 1, 2, 4','([], 0, 0)'],['[(1, 3)], 2, 4, 2','([], 0, 0)']],
    [['Counting late days loses late trips within a day.|Đếm ngày trễ sẽ mất chuyến trễ trong ngày.','return points, n, late','return points, n, sum(p[2] == "+" for p in points)'],['Excluding the end date loses its trips.|Loại ngày cuối sẽ mất các chuyến hôm đó.','day <= end','day < end']],
    `from statistics import fmean
selected = [(d, t) for d, t in rows if d in range(start, end + 1)]
points = []
for day in sorted({d for d, t in selected}):
    avg = fmean(t for d, t in selected if d == day)
    points.append((day, avg, "-=+"[(avg > limit) - (avg < limit) + 1]))
return points, len(selected), sum(t > limit for d, t in selected)`,
    'Use the same selected trips for both views, but count delays before averaging.|Bạn dùng cùng các chuyến đã lọc cho hai phần, rồi đếm chuyến trễ trước khi lấy trung bình.',
    'Day 2 meets the target on average but one trip is late. The dispatcher can inspect both late trips in the selected period. The gap on day 3 should stay visible on the chart.|Ngày 2 đạt mục tiêu trung bình nhưng có một chuyến trễ. Điều độ viên có thể xem lại cả hai chuyến trễ trong khoảng đã chọn. Biểu đồ cần thể hiện khoảng trống ở ngày 3.', dai)
);
