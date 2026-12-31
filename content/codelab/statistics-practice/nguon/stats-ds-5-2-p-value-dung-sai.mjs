import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-5-2-p-value-dung-sai',
  doc("A tiny saving|Khoản tiết kiệm nhỏ",
    "A dye house measures water saved per roll in litres. Its two-sided p under zero saving is 0.000063, but a change must save at least 2 litres per roll to pay for itself.|Xưởng nhuộm đo lượng nước tiết kiệm trên mỗi cuộn vải theo lít. P hai phía dưới giả thuyết mức tiết kiệm bằng 0 là 0,000063, nhưng xưởng cần tiết kiệm ít nhất 2 lít mỗi cuộn mới bù được chi phí.",
    `p = 0.000063
saving, se = 0.4, 0.1`,
    ["p <= 0.05","round(saving + 1.96 * se, 3)","saving >= 2"],
    ["True","0.596","False"],
    [["The upper limit adds the margin.|Cận trên cộng thêm biên sai số.",1,"0.204"],["A small p says little about size.|P nhỏ chưa nói lên độ lớn.",2,"True"]],
    "Compare the estimate with the cost threshold in litres.|Bạn so ước lượng với ngưỡng bù chi phí tính bằng lít.",
    "The approximate 95% upper limit is 0.596 litres. The owner has evidence against zero saving at 5%. Even the upper limit falls short of the target.|Cận trên xấp xỉ của khoảng 95 % là 0,596 lít. Chủ xưởng có bằng chứng bác bỏ mức tiết kiệm 0 lít ở ngưỡng 5 %. Ngay cả cận trên vẫn thấp hơn mục tiêu."),
  viet("Keep the full report|Giữ đủ các dòng báo cáo",
    "A podcast team planned one test of listening time. After seeing it, an editor tried other time windows and kept only the best result.|Nhóm sản xuất podcast đã định trước một phép kiểm thời lượng nghe. Sau khi xem kết quả, biên tập viên thử thêm vài cửa sổ thời gian rồi chỉ giữ dòng đẹp nhất.",
    "Rows are triples (change in seconds, positive SE in seconds, two-sided p under zero change). Keep all rows in order. Return a list of tuples (planned as bool, change, lower, upper, p, reject as bool). Only the first is planned. Use change ± 1.96·SE for an approximate 95% interval and p ≤ 0.05 for each unadjusted decision. Empty gives [].|Mỗi dòng rows gồm mức đổi theo giây, sai số chuẩn SE dương theo giây và p hai phía dưới giả thuyết mức đổi bằng 0. Giữ đủ dòng theo thứ tự, trả danh sách tuple gồm cờ bool đã định trước, mức đổi, cận dưới, cận trên, p và cờ bool bác bỏ. Chỉ dòng đầu đã định trước. Dùng mức đổi ± 1,96·SE cho khoảng xấp xỉ 95 % và p ≤ 0,05 cho từng quyết định chưa hiệu chỉnh. Rỗng trả [].",
    "report(rows)",
    `out = []
for i, (d, se, p) in enumerate(rows):
    width = 1.96 * se
    out.append((i == 0, d, round(d - width, 2), round(d + width, 2), p, p <= 0.05))
return out`,
    [["[(1, 1, 0.32), (3, 1, 0.0027)]","[(True, 1, -0.96, 2.96, 0.32, False), (False, 3, 1.04, 4.96, 0.0027, True)]"],["[(-2, 1, 0.0455)]","[(True, -2, -3.96, -0.04, 0.0455, True)]"],["[]","[]"]],
    [["Choosing after seeing p changes the plan.|Chọn sau khi xem p làm đổi kế hoạch.","i == 0","p <= 0.05"],["A two-sided interval needs both tails.|Khoảng hai phía cần tính cả hai đuôi.","1.96","1.645"]],
    `def line(d, se, p, planned):
    bounds = tuple(round(d + k * se, 2) for k in (-1.96, 1.96))
    return (planned, d, *bounds, p, p <= 0.05)
return [line(*row, i == 0) for i, row in enumerate(rows)]`,
    "Mark the plan before looking at the p column.|Bạn đánh dấu kế hoạch trước khi nhìn cột p.",
    "The planned interval includes zero. The editor can use the longer window as a lead for a fresh trial. The team needs all windows to judge how much selection took place.|Khoảng đã định trước chứa 0. Biên tập viên có thể lấy cửa sổ dài hơn làm đầu mối cho lần thử mới. Cả nhóm cần thấy đủ các cửa sổ để đánh giá mức độ chọn lọc.",
    {round:'Use round(x, 2) on the bounds only.|Bạn chỉ làm tròn hai cận bằng round(x, 2).' }),
  viet("Do the districts differ?|Hai quận có khác nhau?",
    "A courier sees a significant time saving in one district and a weaker result in another. The dispatcher asks whether the savings themselves differ.|Đội chuyển phát thấy thời gian tiết kiệm có ý nghĩa thống kê ở một quận, còn quận kia cho bằng chứng yếu hơn. Điều phối viên hỏi liệu mức tiết kiệm giữa hai quận có khác nhau.",
    "Each district is a pair (saving, positive SE) in minutes. For independent estimates return (first minus second in minutes, two-sided normal p for equal savings, reject at p ≤ 0.05) as two floats and a bool. Use z = difference/√(SE₁²+SE₂²) and p = math.erfc(abs(z)/√2). Return None if either pair is empty.|Mỗi quận a, b là cặp mức tiết kiệm và SE dương theo phút. Với hai ước lượng độc lập, trả tuple hiệu quận đầu trừ quận sau theo phút, p chuẩn hai phía cho giả thuyết hai mức bằng nhau và cờ bool bác bỏ khi p ≤ 0,05. Hai số đầu kiểu float. Dùng z = hiệu/√(SE₁²+SE₂²) và p = math.erfc(abs(z)/√2). Thiếu một cặp trả None.",
    "contrast(a, b)",
    `from math import erfc
if not a or not b:
    return None
gap = a[0] - b[0]
z = gap / (a[1]**2 + b[1]**2)**0.5
p = erfc(abs(z) / 2**0.5)
return float(gap), round(p, 4), p <= 0.05`,
    [["(3, 1), (1, 1)","(2.0, 0.1573, False)"],["(0, 3), (10, 4)","(-10.0, 0.0455, True)"],["(2, 1), (2, 2)","(0.0, 1.0, False)"],["(), (1, 2)","None"]],
    [["Adding standard errors inflates uncertainty.|Cộng trực tiếp sai số chuẩn làm tăng độ bất định.","(a[1]**2 + b[1]**2)**0.5","(a[1] + b[1])"],["One tail ignores the other direction.|Một phía bỏ qua chiều còn lại.","p = erfc","p = 0.5 * erfc"]],
    `from math import hypot, erf, sqrt
if not a or not b:
    return None
d = float(a[0] - b[0])
area = erf(abs(d) / hypot(a[1], b[1]) / sqrt(2))
return d, round(1 - area, 4), area >= 0.95`,
    "Test the difference of estimates directly.|Bạn kiểm định trực tiếp hiệu hai ước lượng.",
    "The first contrast is two minutes with p near 0.1573. The dispatcher lacks strong evidence of a district difference. A fresh sample could narrow the uncertainty around that gap.|Hiệu đầu là 2 phút với p xấp xỉ 0,1573. Điều phối viên chưa có bằng chứng mạnh về khác biệt giữa hai quận. Mẫu mới có thể giúp ước lượng hiệu này chính xác hơn.",
    {round:'Round only the reported p with round(p, 4).|Bạn chỉ làm tròn p khi báo cáo bằng round(p, 4).' })
);
