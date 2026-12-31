import { modun, doc, viet, dai } from './_tk.mjs';

export default modun('stats-ds-5-6-phi-tham-so',
  doc("A late delivery|Chuyến giao hàng trễ",
    "Two independent routes have delivery times in hours. To compare route A with B, each longer A time scores one win and each tie scores half.|Hai tuyến độc lập có thời gian giao hàng tính bằng giờ. Khi so tuyến A với B, mỗi lần A lâu hơn được 1 điểm, còn bằng nhau được 0,5 điểm.",
    `a, b = [2, 3, 30], [2, 4]
scores = [int(x > y) + 0.5 * (x == y) for x in a for y in b]`,
    ["sum(scores)","round(sum(scores) / len(scores), 3)","sum(x > y for x in [2, 3, 300] for y in b)"],
    ["3.5","0.583","3"],
    [["Ties earn half a point.|Đồng hạng được nửa điểm.",0,"3"],["Use all cross-route pairs.|Bạn tính mọi cặp giữa hai tuyến.",1,"0.5"]],
    "Count wins before changing the longest time.|Bạn đếm số lần thắng trước khi đổi thời gian dài nhất.",
    "The Mann–Whitney U score is 3.5 out of 6. The dispatcher can report that A tends to take longer in this sample. A larger delay on the last trip changes the mean while leaving the ranks intact.|Thống kê U Mann–Whitney là 3,5 trên 6. Điều phối viên có thể báo tuyến A có xu hướng lâu hơn trong mẫu này. Chuyến cuối trễ thêm sẽ đổi trung bình mà vẫn giữ nguyên thứ hạng."),
  viet("Signed ranks|Hạng có dấu",
    "A typing tutor measures each learner’s change in words per minute. She wants a Wilcoxon signed-rank summary before testing symmetry around zero.|Gia sư đánh máy đo mức đổi số từ mỗi phút của từng học viên. Chị cần tóm tắt hạng có dấu Wilcoxon trước khi kiểm định tính đối xứng quanh 0.",
    "Given a list of signed changes, drop zeros and rank absolute values from 1 upwards, averaging occupied ranks for ties. Return (positive rank sum, negative rank sum as a positive magnitude, smaller sum) as floats. Empty or all zeros gives three 0.0 values.|Danh sách changes chứa các mức đổi có dấu. Bỏ số 0 rồi xếp trị tuyệt đối tăng dần từ hạng 1, lấy trung bình các hạng bị chiếm khi bằng nhau. Trả tuple float gồm tổng hạng dương, độ lớn tổng hạng âm và tổng nhỏ hơn. Rỗng hoặc toàn 0 trả 3 giá trị 0,0.",
    "signed(changes)",
    `sizes = sorted(abs(x) for x in changes if x)
pos = neg = 0.0
for x in changes:
    if x == 0:
        continue
    size = abs(x)
    rank = sizes.index(size) + (sizes.count(size) + 1) / 2
    if x > 0:
        pos += rank
    else:
        neg += rank
return pos, neg, min(pos, neg)`,
    [["[0, -2, 2, 5]","(4.5, 1.5, 1.5)"],["[-1, -3]","(0.0, 3.0, 0.0)"],["[]","(0.0, 0.0, 0.0)"]],
    [["Zeros must leave before ranking.|Cần bỏ số 0 trước khi xếp hạng.","for x in changes if x","for x in changes"],["Ties share their ranks.|Các giá trị bằng nhau chia đều hạng.","sizes.count(size)","1"]],
    `x = [d for d in changes if d]
def rank(d):
    return 0.5 + sum(1 if abs(t) < abs(d) else 0.5 if abs(t) == abs(d) else 0 for t in x)
p = sum((rank(d) for d in x if d > 0), 0.0)
q = len(x) * (len(x)+1) / 2 - p
return p, q, min(p, q)`,
    "The two changes of size 2 share ranks 1 and 2.|Hai mức đổi có độ lớn 2 cùng chia hạng 1 và 2.",
    "The positive ranks total 4.5 against 1.5. The tutor can see which direction dominates the sample. She needs a reference distribution before claiming a systematic change.|Tổng hạng dương là 4,5 so với 1,5. Gia sư thấy chiều nào nổi trội trong mẫu. Chị cần phân phối tham chiếu trước khi kết luận có thay đổi hệ thống."),
  viet("Three repair teams|Ba đội bảo trì",
    "An elevator firm compares independent teams by repair duration. A report ranks each team separately, hiding differences across teams.|Đơn vị bảo trì thang máy so thời gian sửa của các đội độc lập. Báo cáo xếp hạng riêng từng đội nên che mất khác biệt giữa các đội.",
    "Groups is a list of lists of distinct times in minutes across all teams. Return None if fewer than two groups or any group is empty. Rank all N times together from 1, shortest first. Return (list of integer rank sums, Kruskal–Wallis H as float), with H = 12·Σ(R²/n)/(N·(N+1)) − 3·(N+1), using each group’s rank sum R and size n.|groups là danh sách các danh sách thời gian theo phút, mọi giá trị đều khác nhau. Dưới 2 nhóm hoặc có nhóm rỗng trả None. Xếp chung N thời gian từ hạng 1, ngắn nhất trước. Trả tuple gồm danh sách tổng hạng nguyên theo thứ tự nhóm và H Kruskal–Wallis kiểu float. Dùng H = 12·Σ(R²/n)/(N·(N+1)) − 3·(N+1) với tổng hạng R và cỡ n từng nhóm.",
    "ranks(groups)",
    `if len(groups) < 2 or any(not g for g in groups):
    return None
times = sorted(t for g in groups for t in g)
N = len(times)
sums = [sum(times.index(t)+1 for t in g) for g in groups]
total = sum(r*r/len(g) for r, g in zip(sums, groups))
return sums, (12*total - 3*N*(N+1)**2)/(N*(N+1))`,
    [["[[1, 2], [3, 4], [5, 6]]","([3, 7, 11], 4.571428571428571)"],["[[1, 4], [2, 3]]","([5, 5], 0.0)"],["[[1], []]","None"],["[]","None"]],
    [["Ranks must be pooled.|Cần xếp hạng chung.","times.index(t)","sorted(g).index(t)"],["Use each group size.|Dùng cỡ từng nhóm.","r*r/len(g)","r*r/N"]],
    `if len(groups) < 2 or not all(groups):
    return None
order = sorted((v, i) for i, g in enumerate(groups) for v in g)
sums = [0] * len(groups)
for rank, (_, i) in enumerate(order, 1):
    sums[i] += rank
n = len(order)
spread = sum((r-len(g)*(n+1)/2)**2/len(g) for r, g in zip(sums, groups))
return sums, 12*spread/(n*(n+1))`,
    "Check that the ranks sum to N·(N+1)/2.|Bạn kiểm tổng hạng có bằng N·(N+1)/2.",
    "The teams occupy separate parts of the ranking, giving H near 4.57. The firm can check whether the teams handle jobs of similar difficulty. The statistic alone gives no estimate of minutes saved.|Các đội chiếm những đoạn riêng trong bảng hạng nên H gần 4,57. Đơn vị bảo trì có thể kiểm tra độ khó công việc giữa các đội. Riêng thống kê này chưa cho biết số phút tiết kiệm."),
  viet("A trial at the recycling yard|Thử nghiệm tại bãi tái chế",
    "A recycling yard randomly assigns small batches to two sorting methods. One batch took unusually long, so the supervisor wants both a mean comparison and a rank summary before changing the schedule.|Bãi tái chế chia ngẫu nhiên các lô nhỏ cho hai cách phân loại. Một lô mất nhiều thời gian bất thường nên quản đốc muốn xem cả hiệu trung bình lẫn tóm tắt hạng trước khi đổi lịch.",
    "Lists a and b contain integer minutes, at most 12 batches in total. Return None if either group is empty. Return (mean A minus B in minutes, A win fraction, exact two-sided permutation p, reject, meets target) as three floats and two bools. Count A taking longer as a win and ties as half over all cross-group pairs. Under no effect on any batch enumerate all choices of len(a) positions for A, including the observed one. Use the fraction of absolute mean gaps at least as large as observed. The yard also checks a second outcome. Use Bonferroni for the two planned tests at family level 0.05, rejecting here at p ≤ 0.025. The target is A saving at least 2 minutes on average.|Hai danh sách a, b chứa số phút nguyên, tổng cộng tối đa 12 lô. Thiếu một nhóm trả None. Trả tuple gồm hiệu trung bình A trừ B theo phút, tỷ lệ thắng của A, p hoán vị chính xác hai phía, cờ bác bỏ và cờ đạt mục tiêu, lần lượt là 3 float và 2 bool. Tính A lâu hơn là thắng, bằng nhau được nửa điểm trên mọi cặp khác nhóm. Dưới giả thuyết cách phân loại giữ nguyên thời gian từng lô, liệt kê mọi cách chọn len(a) vị trí cho A, kể cả cách quan sát. Tính tỷ lệ hiệu trung bình có trị tuyệt đối từ mức quan sát trở lên. Bãi còn kiểm thêm một kết quả khác. Dùng Bonferroni cho 2 phép kiểm đã định trước ở mức 0,05 cả họ, bác bỏ ở đây khi p ≤ 0,025. Mục tiêu là A tiết kiệm trung bình ít nhất 2 phút.",
    "trial(a, b)",
    `from itertools import combinations
if not a or not b:
    return None
n, m = len(a), len(b)
all_times = a + b
total = sum(all_times)
def score(s):
    return s*m - (total-s)*n
observed = score(sum(a))
scores = [score(sum(group)) for group in combinations(all_times, n)]
p = sum(abs(x) >= abs(observed) for x in scores) / len(scores)
wins = sum((x > y) + 0.5*(x == y) for x in a for y in b)
return observed/(n*m), wins/(n*m), p, p <= 0.025, observed <= -2*n*m`,
    [["[1, 1, 1, 1], [4, 4, 4, 4]","(-3.0, 0.0, 0.02857142857142857, False, True)"],["[1, 3], [3, 5]","(-2.0, 0.125, 0.6666666666666666, False, True)"],["[8], [1, 2]","(6.5, 1.0, 0.3333333333333333, False, False)"],["[], [1]","None"]],
    [["The family has two tests.|Cả họ có 2 phép kiểm.","p <= 0.025","p <= 0.05"],["One tail misses changes in the opposite direction.|Một phía bỏ sót thay đổi ngược chiều.","abs(x) >= abs(observed)","x <= observed"],["Ties affect the win rate.|Đồng hạng ảnh hưởng tỷ lệ thắng.","0.5*(x == y)","0"]],
    `from fractions import Fraction
from itertools import combinations
if not a or not b:
    return None
values = a + b
n = len(a)
def gap(indices):
    left = sum(values[i] for i in indices)
    return Fraction(left, n) - Fraction(sum(values)-left, len(b))
d = gap(range(n))
gaps = [gap(sel) for sel in combinations(range(len(values)), n)]
p = 1 - sum(-abs(d) < x < abs(d) for x in gaps) / len(gaps)
loss = sum(2*(x < y) + (x == y) for x in a for y in b)
return float(d), 1 - loss/(2*n*len(b)), p, p <= 0.025, d <= -2`,
    "Multiply the gap by both group sizes to compare integers without rounding.|Bạn nhân hiệu với tích hai cỡ nhóm để so số nguyên mà không cần làm tròn.",
    "Two of 70 assignments reach the first gap in magnitude. The supervisor sees a three-minute saving but p exceeds 0.025. The yard needs more evidence before changing the schedule.|Có 2 trong 70 cách chia đạt độ lớn của hiệu đầu. Quản đốc thấy mức tiết kiệm 3 phút nhưng p vượt 0,025. Bãi cần thêm bằng chứng trước khi đổi lịch.",
    dai)
);
