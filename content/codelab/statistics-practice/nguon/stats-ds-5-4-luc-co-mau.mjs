import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-5-4-luc-co-mau',
  doc("What the winners show|Nhìn riêng các lần thắng",
    "A greenhouse simulates five trials with a true yield gain of 2 kg. A two-sided test flags gains or losses with p ≤ 0.05, but the grower sees only flagged trials.|Nhà kính mô phỏng 5 lần thử với mức tăng năng suất thật 2 kg. Phép kiểm hai phía đánh dấu mức tăng hoặc giảm khi p ≤ 0,05, nhưng người trồng chỉ thấy các lần được đánh dấu.",
    `gains = [-1, 0, 2, 4, 5]
p = [0.6, 1, 0.2, 0.05, 0.01]
wins = [x for x, q in zip(gains, p) if q <= 0.05]`,
    ["len(wins) / len(p)","sum(wins) / len(wins)","sum(gains) / len(gains)"],
    ["0.4","4.5","2.0"],
    [["Power counts all trials in the denominator.|Ước tính lực dùng mọi lần thử ở mẫu số.",0,"1.0"],["Selection changes the mean.|Chọn lọc làm đổi trung bình.",1,"2.0"]],
    "Compare the two sets of trials.|Bạn so hai tập lần thử.",
    "The selected mean is 4.5 kg and the simulated detection rate is 40%. The grower risks overestimating yield by using only winners. A larger study could detect the target more often.|Trung bình chọn lọc là 4,5 kg và tỷ lệ phát hiện mô phỏng là 40 %. Người trồng dễ ước quá cao nếu chỉ xem lần thắng. Nghiên cứu lớn hơn có thể phát hiện mức tăng mục tiêu thường xuyên hơn."),
  viet("Recruiting for two shifts|Tuyển người cho hai ca",
    "A laundry tests a faster folding method. The supervisor wants to detect the smallest time saving that would free a worker for another task.|Xưởng giặt thử cách gấp đồ nhanh hơn. Quản đốc muốn phát hiện mức tiết kiệm thời gian nhỏ nhất đủ để chuyển một nhân viên sang việc khác.",
    "For two equal independent groups use a normal approximation, two-sided level 0.05 and target power about 80%. Given positive SD and minimum saving delta in seconds and retention r in (0,1], return (usable per group, total invites) as ints. Use n = ceil(2·(2.8·SD/delta)²), then invite ceil(n/r) per group. Treat decimal inputs as exact. If delta is zero return None.|Với 2 nhóm độc lập bằng nhau, dùng xấp xỉ chuẩn hai phía mức 0,05 và lực mục tiêu khoảng 80 %. Cho SD dương và mức tiết kiệm tối thiểu delta theo giây, tỷ lệ giữ lại r trong (0,1]. Trả tuple int gồm số người cần có dữ liệu mỗi nhóm và tổng số người cần mời. Dùng n = ceil(2·(2,8·SD/delta)²), rồi mời ceil(n/r) mỗi nhóm. Bạn coi số thập phân đầu vào là chính xác. Nếu delta = 0 trả None.",
    "plan(sd, delta, r)",
    `from fractions import Fraction
from math import ceil
if delta == 0:
    return None
target = Fraction(str(delta))
spread = Fraction(str(sd))
n = ceil(2 * (Fraction(28, 10) * spread / target)**2)
return n, 2 * ceil(n / Fraction(str(r)))`,
    [["10, 2, 0.9","(392, 872)"],["1, 1, 0.8","(16, 40)"],["2, 0, 1","None"],["6, 2, 1","(142, 284)"]],
    [["Each group adds uncertainty.|Mỗi nhóm góp thêm độ bất định.","ceil(2 *","ceil(1 *"],["Losses require more invites.|Có người bỏ cuộc nên cần mời thêm.","ceil(n / Fraction(str(r)))","ceil(n * Fraction(str(r)))"]],
    `from fractions import Fraction
from math import ceil
if not delta:
    return None
ratio = Fraction(str(sd)) / Fraction(str(delta))
needed = ceil(392 * ratio**2 / 25)
return needed, 2 * ceil(needed / Fraction(str(r)))`,
    "Round up within each group before adding them.|Bạn làm tròn lên từng nhóm trước khi cộng.",
    "The first plan needs 392 usable records per group. The supervisor can budget for 872 invitations. A smaller target would require a larger crew.|Kế hoạch đầu cần 392 hồ sơ dùng được mỗi nhóm. Quản đốc có thể dự trù 872 lời mời. Nếu muốn phát hiện mức tiết kiệm nhỏ hơn, xưởng cần thêm người."),
  viet("The missed signal|Tín hiệu bị bỏ sót",
    "A robotics team tests a sensor against known simulated states. A manager called every quiet run a success, including runs with a real shift.|Đội chế tạo robot thử cảm biến với các trạng thái mô phỏng đã biết. Quản lý coi mọi lần im lặng là thành công, kể cả khi tín hiệu thật sự đổi.",
    "Two lists contain two-sided p-values under no shift and under a fixed 3 mm shift respectively. At p ≤ 0.05 reject no shift. Return float rates (false alarms under no shift, misses under shift, power under shift). Return None if either list is empty.|Hai danh sách quiet và shifted chứa p hai phía lần lượt khi tín hiệu giữ nguyên và khi đổi 3 mm. Bác bỏ giả thuyết giữ nguyên khi p ≤ 0,05. Trả tuple tỷ lệ float gồm báo nhầm khi giữ nguyên, bỏ sót khi có đổi và lực kiểm định khi có đổi. Thiếu một danh sách trả None.",
    "rates(quiet, shifted)",
    `if not quiet or not shifted:
    return None
alpha = sum(x <= 0.05 for x in quiet) / len(quiet)
beta = sum(x > 0.05 for x in shifted) / len(shifted)
return alpha, beta, 1 - beta`,
    [["[0.05, 0.9], [0.01, 0.1, 0.2, 0.3]","(0.5, 0.75, 0.25)"],["[0.8], [0.05]","(0.0, 0.0, 1.0)"],["[], [0.1]","None"]],
    [["Power uses shifted trials.|Lực tính trên các lần có thay đổi.","1 - beta","1 - alpha"],["Misses belong to the shifted group.|Bỏ sót thuộc nhóm có thay đổi.","len(shifted)","len(quiet)"]],
    `if not quiet or not shifted:
    return None
def detected(values):
    return len([p for p in values if p <= 0.05]) / len(values)
power = detected(shifted)
return detected(quiet), 1 - power, power`,
    "Use the state to choose the denominator.|Bạn chọn mẫu số theo trạng thái thật.",
    "Only one of four shifts was detected. The team should investigate missed signals before relying on this setup. More runs would give a steadier estimate of power.|Chỉ 1 trong 4 lần đổi được phát hiện. Đội cần xem lại các lần bỏ sót trước khi dựa vào hệ thống này. Thêm lượt thử sẽ giúp ước lượng lực ổn định hơn.")
);
