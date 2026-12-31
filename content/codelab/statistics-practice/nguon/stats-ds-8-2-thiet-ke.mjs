import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-8-2-thiet-ke',
  doc("Clicks and completions|Lượt nhấp và lượt hoàn tất",
    "A cinema tests two seat maps. Each row is one assigned customer with click count and a completion flag. The team cares about customers who finish buying seats.|Rạp phim thử hai sơ đồ ghế. Mỗi dòng là một khách đã được chia nhóm, có số lượt nhấp và cờ hoàn tất. Nhóm quan tâm tỷ lệ khách mua vé xong.",
    `old = [(1, 1), (1, 1), (0, 0)]
new = [(3, 0), (2, 1), (2, 0)]`,
    ["sum(x for x, y in new) - sum(x for x, y in old)","sum(y for x, y in new) / len(new)","sum(y for x, y in new) - sum(y for x, y in old)"],
    ["5","0.3333333333333333","-1"],
    [["Clicks are not distinct customers.|Lượt nhấp có thể đến từ cùng một khách.",1,"0.14285714285714285"],["Compare completions rather than clicks.|Bạn so số lượt hoàn tất.",2,"5"]],
    "Read the second field for each customer.|Bạn đọc trường thứ hai của từng khách.",
    "Clicks rise by five while completions fall by one. The cinema should judge the map by its agreed outcome. More clicks may signal trouble choosing seats.|Lượt nhấp tăng 5 trong khi số lượt hoàn tất giảm 1. Rạp nên đánh giá sơ đồ theo kết quả đã thống nhất. Khách nhấp nhiều hơn có thể vì khó chọn ghế."),
  viet("How small a gain?|Phát hiện được mức tăng nhỏ đến đâu?",
    "A language app plans to measure study minutes per account. The team has a fixed number of accounts and needs the minimum detectable effect before it starts.|Ứng dụng học ngoại ngữ dự định đo số phút học mỗi tài khoản. Nhóm có số tài khoản cố định và cần biết hiệu ứng tối thiểu có thể phát hiện trước khi bắt đầu.",
    "For n accounts per arm and common SD in minutes, use a normal approximation with two-sided level 0.05 and about 80% power. Return float MDE in minutes as 2.8·SD·√(2/n) and a bool for whether it is at most the positive goal in minutes. SD is positive, n a nonnegative int. Return None at n = 0.|Với n tài khoản mỗi nhóm và độ lệch chuẩn chung sd theo phút, dùng xấp xỉ chuẩn hai phía mức 0,05 và lực khoảng 80 %. Trả tuple MDE kiểu float theo phút bằng 2,8·sd·√(2/n) và cờ bool cho biết MDE có nhỏ hơn hoặc bằng mục tiêu goal dương theo phút không. sd dương, n nguyên không âm. Khi n = 0 trả None.",
    "detect(n, sd, goal)",
    `if not n:
    return None
mde = 2.8 * (2*sd**2/n)**0.5
return round(mde, 3), mde <= goal`,
    [["200, 10, 3","(2.8, True)"],["200, 10, 2.85","(2.8, True)"],["50, 10, 3","(5.6, False)"],["201, 10, 2.793","(2.793, False)"],["0, 10, 1","None"]],
    [["Both groups contribute variance.|Cả hai nhóm đều góp phương sai.","2*sd**2/n","sd**2/n"],["Check the target before rounding.|Bạn kiểm mục tiêu trước khi làm tròn.","mde <= goal","round(mde, 3) <= goal"]],
    `from math import sqrt
if n == 0:
    return None
effect = 2.8 * sqrt(2*sd**2/n)
return round(effect, 3), effect <= goal`,
    "The input count belongs to one arm.|Cỡ mẫu đầu vào tính cho một nhóm.",
    "With 200 accounts per arm the MDE is 2.8 minutes. The team can plan for a three-minute gain. A goal below the unrounded MDE would call for more accounts.|Với 200 tài khoản mỗi nhóm, MDE là 2,8 phút. Nhóm có thể lập kế hoạch cho mức tăng 3 phút. Mục tiêu dưới MDE chưa làm tròn sẽ cần thêm tài khoản.",
    {round:'Use round(mde, 3) for display only.|Bạn chỉ dùng round(mde, 3) khi hiển thị.'}),
  viet("A faster checkout with more failures|Thanh toán nhanh hơn nhưng lỗi nhiều hơn",
    "A bike rental app tests a shorter form. The product lead wants to ship after seeing more rentals, while support points to an increase in failed attempts.|Ứng dụng thuê xe đạp thử mẫu đăng ký ngắn hơn. Trưởng nhóm sản phẩm muốn triển khai vì lượt thuê tăng, còn đội hỗ trợ thấy nhiều lần thử thất bại hơn.",
    "Each arm is a list of (rental completed, error) flags 0 or 1 per assigned account in its full seven-day window. Return (gain in completion rate, rise in error rate, passes policy) as two floats in percentage points and a bool, new minus old. Require gain ≥ 5 and error rise ≤ 1. Return None for either empty arm.|Mỗi nhóm old, new là danh sách cặp cờ 0 hoặc 1 cho hoàn tất thuê và gặp lỗi trên mỗi tài khoản đã chia nhóm trong đủ 7 ngày. Trả tuple mức tăng tỷ lệ hoàn tất, mức tăng tỷ lệ gặp lỗi theo điểm phần trăm kiểu float và cờ bool đạt quy tắc, tính mới trừ cũ. Yêu cầu mức tăng hoàn tất ≥ 5 và mức tăng lỗi ≤ 1. Thiếu một nhóm trả None.",
    "gate(old, new)",
    `if not old or not new:
    return None
def change(i):
    a = sum(row[i] for row in old)
    b = sum(row[i] for row in new)
    return 100*(b*len(old)-a*len(new))/(len(old)*len(new))
gain, errors = change(0), change(1)
return gain, errors, gain >= 5 and errors <= 1`,
    [["[(0,0),(1,0)], [(1,0),(1,1)]","(50.0, 50.0, False)"],["[(0,0)]*20, [(1,0)]+[(0,0)]*19","(5.0, 0.0, True)"],["[(1,0)], [(1,0)]","(0.0, 0.0, False)"],["[], [(1,0)]","None"]],
    [["The guardrail must pass too.|Chỉ số hàng rào cũng cần đạt.","and errors <= 1","or errors <= 1"],["The gain threshold includes equality.|Ngưỡng tăng tính cả trường hợp bằng nhau.","gain >= 5","gain > 5"]],
    `from fractions import Fraction
if not old or not new:
    return None
def rates(rows):
    return [Fraction(100*sum(col), len(rows)) for col in zip(*rows)]
d, e = [b-a for a, b in zip(rates(old), rates(new))]
return float(d), float(e), d >= 5 and e <= 1`,
    "Use all assigned accounts for both rates.|Bạn dùng mọi tài khoản đã chia cho cả hai tỷ lệ.",
    "The first gain is 50 points but errors also rise by 50 points. The lead should hold the release under this policy. Support can inspect failed attempts before another trial.|Mức tăng đầu là 50 điểm phần trăm nhưng tỷ lệ lỗi cũng tăng 50 điểm. Theo quy tắc đã đặt, trưởng nhóm nên hoãn triển khai. Đội hỗ trợ có thể xem lại các lần thất bại trước lượt thử mới.")
);
