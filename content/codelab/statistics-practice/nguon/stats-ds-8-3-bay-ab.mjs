import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-8-3-bay-ab',
  doc("The first week|Tuần đầu tiên",
    "A puzzle app tracks extra minutes per player for three weeks after assignment. The team suspects the new layout feels exciting only at first.|Ứng dụng đố vui theo dõi số phút chơi tăng thêm mỗi người trong 3 tuần kể từ lúc chia nhóm. Nhóm nghi giao diện mới chỉ gây hào hứng lúc đầu.",
    "lift = [9, 3, 0]",
    ["lift[0]","sum(lift)/len(lift)","lift[-1]-lift[0]"],
    ["9","4.0","-9"],
    [["The average includes later weeks.|Trung bình tính cả các tuần sau.",1,"9.0"],["The last week comes first in this subtraction.|Phép trừ này lấy tuần cuối trừ tuần đầu.",2,"9"]],
    "Read the weeks relative to each player’s assignment.|Bạn đọc tuần theo thời điểm từng người được chia nhóm.",
    "The average gain is four minutes but the last week has zero gain. The team can investigate whether novelty wore off. A launch forecast based only on week one would miss the decline.|Mức tăng trung bình là 4 phút nhưng tuần cuối tăng 0 phút. Nhóm có thể xem liệu cảm giác mới lạ đã phai đi chưa. Dự báo triển khai chỉ dựa vào tuần đầu sẽ bỏ qua đà giảm."),
  viet("A missing batch of records|Một lô bản ghi bị thiếu",
    "A map service planned a 50:50 account split. The engineer suspects that one version lost records during logging and checks for sample ratio mismatch.|Dịch vụ bản đồ dự kiến chia tài khoản theo tỷ lệ 50:50. Kỹ sư nghi một phiên bản mất bản ghi khi ghi nhật ký nên kiểm tra lệch tỷ lệ mẫu.",
    "Counts a and b are nonnegative integers for unique assigned accounts. Return None if their sum is below 10. Otherwise return (chi-square statistic, upper-tail p, flag at p ≤ 0.01) as two floats and a bool. Use expected E = (a+b)/2, statistic X = ((a−E)²+(b−E)²)/E and p = math.erfc(√(X/2)) for one degree of freedom.|Hai số nguyên không âm a, b đếm tài khoản riêng biệt đã chia nhóm. Tổng dưới 10 trả None. Nếu đủ, trả tuple thống kê chi bình phương, p đuôi trên và cờ bool khi p ≤ 0,01, hai số đầu kiểu float. Dùng kỳ vọng E = (a+b)/2, thống kê X = ((a−E)²+(b−E)²)/E và p = math.erfc(√(X/2)) với 1 bậc tự do.",
    "srm(a, b)",
    `from math import erfc, sqrt
if a+b < 10:
    return None
expected = (a+b)/2
x = ((a-expected)**2+(b-expected)**2)/expected
p = erfc(sqrt(x/2))
return round(x, 4), round(p, 4), p <= 0.01`,
    [["65, 35","(9.0, 0.0027, True)"],["50, 50","(0.0, 1.0, False)"],["40, 60","(4.0, 0.0455, False)"],["0, 0","None"]],
    [["Both arms contribute to the statistic.|Cả hai nhóm đều góp vào thống kê.","+(b-expected)**2",""],["The audit uses a 1% cutoff.|Phép kiểm dùng ngưỡng 1 %.","p <= 0.01","p <= 0.05"]],
    `from math import erf, sqrt
n = a+b
if n < 10:
    return None
z = abs(a-b)/sqrt(n)
tail = 1-erf(z/sqrt(2))
return round(z*z, 4), round(tail, 4), tail <= 0.01`,
    "Use the total observed count to find each expectation.|Bạn dùng tổng số quan sát để tính kỳ vọng mỗi nhóm.",
    "The first split gives p near 0.0027. The engineer should reconcile the assignment log before interpreting outcomes. A balanced count alone cannot prove the logging is complete.|Cách chia đầu cho p gần 0,0027. Kỹ sư cần đối chiếu nhật ký chia nhóm trước khi diễn giải kết quả. Riêng số đếm cân bằng chưa chứng minh nhật ký đầy đủ.",
    {round:'Round X and p with round(x, 4) after deciding.|Bạn làm tròn X và p bằng round(x, 4) sau khi quyết định.'}),
  viet("The green dashboard|Bảng theo dõi chuyển xanh",
    "A grocery app agreed to test once on day seven. An analyst saved the first green result and wants to stop, so the reviewer checks the planned decision.|Ứng dụng đi chợ thống nhất chỉ kiểm định vào ngày thứ 7. Người phân tích lưu lần đầu bảng chuyển xanh và muốn dừng nên người duyệt kiểm tra quyết định theo kế hoạch.",
    "The list daily holds up to seven cumulative two-sided p-values for no difference, starting on day 1. Return (first day with p ≤ 0.05 or None, status string). Status is 'wait' before day seven, then 'reject' if the final p ≤ 0.05 and 'retain' otherwise. Empty gives (None, 'wait').|Danh sách daily có tối đa 7 p hai phía tích luỹ cho giả thuyết hai nhóm bằng nhau, bắt đầu từ ngày 1. Trả tuple gồm ngày đầu có p ≤ 0,05 kiểu int hoặc None và chuỗi trạng thái. Trước ngày 7 dùng 'wait', đến ngày 7 dùng 'reject' nếu p cuối ≤ 0,05 và 'retain' trong trường hợp còn lại. Rỗng trả (None, 'wait').",
    "decision(daily)",
    `first = next((i for i, p in enumerate(daily, 1) if p <= 0.05), None)
if len(daily) < 7:
    return first, 'wait'
return first, 'reject' if daily[-1] <= 0.05 else 'retain'`,
    [["[0.3,0.01,0.2,0.3,0.4,0.1,0.2]","(2, 'retain')"],["[0.01]","(1, 'wait')"],["[0.2]*6+[0.05]","(7, 'reject')"],["[]","(None, 'wait')"]],
    [["The earliest signal cannot replace the planned check.|Tín hiệu đầu không thay thế phép kiểm đã hẹn.","daily[-1]","min(daily)"],["The calendar matters even for a small p.|Dù p nhỏ vẫn phải theo lịch.","len(daily) < 7","len(daily) < 7 and first is None"]],
    `days = [i+1 for i in range(len(daily)) if daily[i] <= 0.05]
status = 'wait'
if len(daily) == 7:
    status = 'reject' if 7 in days else 'retain'
return min(days, default=None), status`,
    "Separate the first crossing from the planned decision.|Bạn tách lần đầu chạm ngưỡng khỏi quyết định đã định trước.",
    "Day two crosses the line but day seven does not. The reviewer should keep the planned decision. Stopping on the first crossing would give the team extra chances for a false alarm.|Ngày 2 chạm ngưỡng nhưng ngày 7 thì không. Người duyệt nên giữ quyết định theo kế hoạch. Dừng ở lần chạm đầu tiên sẽ tạo thêm cơ hội báo động giả.")
);
