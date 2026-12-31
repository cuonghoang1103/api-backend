import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-9-4-tua-thi-nghiem',
  doc('A new ferry timetable|Lịch phà mới',
    'A ferry changes its timetable on one route. The planner compares delays in minutes with a second route. A common storm affects both, so the planner checks earlier trends before using difference-in-differences.|Bến phà đổi lịch trên một tuyến. Người lập lịch so độ trễ tính bằng phút với tuyến thứ hai. Cả hai cùng chịu ảnh hưởng của bão nên chị kiểm xu hướng trước đó rồi mới dùng sai khác kép.',
    `treated = [12, 10, 5]
control = [9, 7, 6]
def change(series,i):
    return series[i]-series[i-1]`,
    ['change(treated,1)-change(control,1)', 'treated[-1]-control[-1]', 'change(treated,2)-change(control,2)'],
    ['0','-1','-4'],
    [['Both routes changed before the new timetable.|Cả hai tuyến đều thay đổi trước khi đổi lịch.',0,'-2'],['Subtract the control change from the treated change.|Bạn lấy thay đổi ở tuyến đổi lịch trừ thay đổi ở tuyến đối chứng.',2,'-5']],
    'The middle entry is the last reading before the change.|Số ở giữa là lần đo cuối trước khi đổi lịch.',
    'The earlier changes match and the later difference-in-differences is −4 minutes. The planner can attribute that reduction to the timetable if untreated trends would have stayed parallel. Matching one earlier change gives limited evidence for this assumption.|Hai mức thay đổi trước đó giống nhau, còn sai khác kép sau đổi lịch là −4 phút. Người lập lịch có thể quy mức giảm này cho lịch mới nếu xu hướng khi giữ lịch cũ vẫn song song. Một lần thay đổi giống nhau chỉ cho ít bằng chứng về giả định ấy.'),
  viet('A jump at the threshold|Bước nhảy tại ngưỡng',
    'A recycling center gives a bonus above a weight threshold. The analyst fits separate straight lines on nearby observations and checks for a pile-up just above the cutoff.|Trạm tái chế thưởng khi khối lượng đạt ngưỡng. Người phân tích khớp đường thẳng riêng trên dữ liệu lân cận ở mỗi phía và kiểm xem có dồn nhiều lượt ngay trên ngưỡng hay không.',
    'Left and right each list two (distance x from threshold in kg, payout y in units) points with distinct x on that side. Left x < 0 and right x ≥ 0. An empty side gives None. For each side use intercept y1−x1·(y2−y1)/(x2−x1). Counts is a pair of nonnegative integer visit counts for equally wide bins just left and right. Return (right intercept minus left intercept as float, warning as bool). Warn if right count exceeds twice left count.|left và right mỗi bên gồm hai điểm với khoảng cách có dấu x tới ngưỡng tính bằng kg và tiền nhận y tính theo đơn vị tiền. Hai x mỗi bên khác nhau. Bên trái x < 0, bên phải x ≥ 0. Thiếu một bên trả None. Mỗi bên dùng tung độ gốc y1−x1·(y2−y1)/(x2−x1). counts là cặp số lượt nguyên không âm trong hai khoảng rộng bằng nhau sát ngưỡng bên trái rồi bên phải. Trả tuple tung độ gốc bên phải trừ bên trái kiểu float và cờ cảnh báo bool. Cảnh báo nếu số lượt bên phải lớn hơn 2 lần bên trái.',
    'jump(left, right, counts)', `if not left or not right:
    return None
def intercept(points):
    (x1,y1),(x2,y2) = points
    return y1-x1*(y2-y1)/(x2-x1)
return intercept(right)-intercept(left), counts[1]>2*counts[0]`,
    [['[(-2,6),(-1,8)], [(1,15),(2,18)], (10,25)','(2.0, True)'],['[(-1,5),(-2,3)], [(0,7),(1,9)], (12,10)','(0.0, False)'],['[], [(1,3),(2,4)], (0,3)','None']],
    [['Compare at the cutoff, not the nearest readings.|Bạn so tại ngưỡng thay vì lấy hai số đo gần nhất.','return y1-x1*(y2-y1)/(x2-x1)','return min(points,key=lambda p: abs(p[0]))[1]'],['Check the right bin against twice the left.|Bạn so ô phải với 2 lần ô trái.','counts[1]>2*counts[0]','counts[0]>2*counts[1]']],
    `if not (left and right):
    return None
def at_zero(side):
    (a,b),(c,d) = side
    return (b*c-a*d)/(c-a)
lo,hi = counts
return at_zero(right)-at_zero(left), hi-lo > lo`,
    'Extrapolate each line to x = 0 before subtracting.|Bạn kéo mỗi đường tới x = 0 rồi mới lấy hiệu.',
    'The lines meet the cutoff at 10 and 12 units. The analyst should investigate possible sorting before interpreting the local jump as causal. That reading needs continuity without the bonus and no other change at the threshold.|Hai đường chạm ngưỡng ở mức 10 và 12 đơn vị tiền. Người phân tích nên kiểm khả năng khách chủ động vượt ngưỡng trước khi diễn giải bước nhảy tại chỗ theo nghĩa nhân quả. Cách đọc ấy cần xu hướng liên tục nếu bỏ thưởng và không có thay đổi khác tại ngưỡng.'),
  viet('A voucher by lottery|Phiếu hỗ trợ qua bốc thăm',
    'A cooperative randomly offers transport vouchers to growers. The offer changes delivery service use. The manager wants a local effect on sales if the offer acts only through service use and nobody is discouraged by it.|Hợp tác xã bốc thăm tặng phiếu hỗ trợ vận chuyển cho người trồng rau. Lời mời làm thay đổi việc dùng dịch vụ giao hàng. Quản lý muốn biết hiệu ứng lên doanh số ở nhóm đổi lựa chọn nếu lời mời chỉ tác động qua dịch vụ và không khiến ai bỏ dùng.',
    'Offered and plain each contain (grower count n, service users k, total sales in kg s) with integer 0 ≤ k ≤ n and s ≥ 0. Return None if either group is empty. Otherwise compute first stage as offered minus plain use rate and reduced form as the same difference in mean kg per grower. Return (first stage, reduced form, Wald ratio) as floats. Use None for the ratio if first stage ≤ 0. Otherwise divide reduced form by first stage.|offered và plain mỗi bên gồm số người trồng n, số người dùng dịch vụ k và tổng lượng bán s tính bằng kg, đều nguyên với 0 ≤ k ≤ n và s ≥ 0. Thiếu một nhóm trả None. Nếu đủ, tính bước đầu bằng tỷ lệ dùng ở nhóm được mời trừ nhóm còn lại, rồi lấy hiệu tương tự cho lượng bán trung bình mỗi người. Trả tuple bước đầu, hiệu lượng bán và tỷ số Wald kiểu float. Dùng None cho tỷ số nếu bước đầu ≤ 0. Nếu dương, chia hiệu lượng bán cho bước đầu.',
    'voucher(offered, plain)', `n,k,s = offered
m,j,t = plain
if not n or not m:
    return None
stage = (k*m-j*n)/(n*m)
gap = (s*m-t*n)/(n*m)
return stage, gap, gap/stage if stage > 0 else None`,
    [['(10,7,150), (10,2,120)','(0.5, 3.0, 6.0)'],['(8,4,80), (4,2,32)','(0.0, 2.0, None)'],['(5,1,10), (10,6,30)','(-0.4, -1.0, None)'],['(0,0,0), (2,1,6)','None']],
    [['The offer effect needs scaling by uptake.|Cần chia hiệu ứng lời mời cho thay đổi tỷ lệ dùng.','gap/stage','gap'],['Compare sales per grower.|Bạn so lượng bán mỗi người.','(s*m-t*n)/(n*m)','s-t']],
    `a,b,c = offered
x,y,z = plain
if a*x == 0:
    return None
from fractions import Fraction
d = Fraction(b,a)-Fraction(y,x)
g = Fraction(c,a)-Fraction(z,x)
return float(d),float(g),float(g/d) if d>0 else None`,
    'The numerator uses all growers in each assigned group.|Tử số dùng mọi người trong từng nhóm được chia.',
    'The offer increases uptake by 50 points and average sales by 3 kg. Under the stated assumptions the manager can estimate a 6 kg gain for growers induced to use the service. A direct price discount would undermine that interpretation.|Lời mời tăng tỷ lệ dùng dịch vụ 50 điểm phần trăm và lượng bán trung bình 3 kg. Theo giả định đã nêu, quản lý có thể ước lượng mức tăng 6 kg cho người dùng dịch vụ nhờ lời mời. Nếu phiếu còn giảm giá bán trực tiếp thì cách diễn giải ấy mất cơ sở.')
);
