import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-9-3-matching',
  doc('A rare choice|Một lựa chọn hiếm gặp',
    'A bike rental service estimates the chance of choosing a helmet from information available before checkout. A logistic model converts each score z to p = 1/(1+exp(−z)). The analyst looks for unusually large inverse probability weights.|Điểm thuê xe đạp ước lượng xác suất chọn mũ bảo hiểm từ thông tin có trước khi trả tiền. Mô hình logistic đổi điểm z thành p = 1/(1+exp(−z)). Người phân tích tìm các trọng số nghịch đảo xác suất lớn bất thường.',
    `from math import exp, log
scores = [(1,log(0.25)),(0,log(0.25)),(0,log(19))]
rows = [(used,1/(1+exp(-z))) for used,z in scores]
weights = [1/(p if used else 1-p) for used,p in rows]`,
    ['round(weights[0],2)', 'round(weights[1],2)', 'round(max(weights),2)'],
    ['5.0','1.25','20.0'],
    [['A non-user has probability 1−p.|Xác suất không dùng mũ là 1−p.',1,'5.0'],['A rare observed choice gets a large weight.|Lựa chọn hiếm gặp nhận trọng số lớn.',2,'5.0']],
    'Use the probability of the choice that actually occurred.|Bạn dùng xác suất của lựa chọn thực tế.',
    'The first two riders have the same propensity of 0.2. The last rider gets weight 20 because only 5% would skip the helmet. The analyst should check whether one rider dominates the comparison. Accurate prediction alone gives little assurance of overlap.|Hai khách đầu có cùng điểm xu hướng 0,2. Người cuối nhận trọng số 20 vì chỉ 5 % khách cùng hoàn cảnh bỏ qua mũ. Người phân tích cần kiểm xem một khách có chi phối phép so hay không. Dự báo chính xác vẫn có thể đi kèm vùng chồng lấn hẹp.'),
  viet('A match within reach|Tìm cặp đủ gần',
    'A language club compares members who use a speaking coach with members who skip it. The club has propensity scores from background data and wants matches for current users.|Câu lạc bộ ngoại ngữ so thành viên có luyện cùng người hướng dẫn với người tự tập. Nhóm đã tính điểm xu hướng từ dữ liệu nền và muốn tìm cặp cho người đang dùng dịch vụ.',
    'Users and controls are lists of (unique integer ID, propensity score in [0,1]). For each user in order, require a score inside the inclusive range of control scores. Choose the control with the smallest absolute score gap, breaking ties by smaller ID. Allow reuse. Keep only gaps ≤ limit, a nonnegative float. Return a list of (user ID, control ID) int pairs. Either list empty gives [].|users và controls là danh sách cặp mã int riêng biệt và điểm xu hướng trong [0,1]. Xét từng người dùng theo thứ tự, chỉ lấy điểm nằm trong khoảng từ nhỏ nhất đến lớn nhất của đối chứng, tính cả hai đầu. Chọn đối chứng có chênh lệch điểm tuyệt đối nhỏ nhất, nếu bằng nhau chọn mã nhỏ hơn. Cho phép dùng lại. Chỉ giữ cặp có chênh lệch ≤ limit kiểu float không âm. Trả danh sách cặp mã nguyên người dùng và đối chứng. Một danh sách rỗng trả [].',
    'matches(users, controls, limit)', `if not controls:
    return []
scores = [p for i,p in controls]
pairs = []
for user,p in users:
    if min(scores) <= p <= max(scores):
        gap,ref = min((abs(p-q),i) for i,q in controls)
        if gap <= limit:
            pairs.append((user,ref))
return pairs`,
    [['[(7,0.5),(8,0.375),(9,0.125)], [(4,0.25),(2,0.75)], 0.3','[(7, 2), (8, 4)]'],['[(1,0.5),(3,0.375)], [(4,0.25),(5,0.75)], 0.2','[(3, 4)]'],['[(1,0.5)], [], 0.2','[]'],['[], [(2,0.4)], 0.1','[]'],['[(1,0.4),(2,0.4)], [(3,0.3),(4,0.7)], 0.2','[(1, 3), (2, 3)]']],
    [['Do not extrapolate beyond the control range.|Ngoài khoảng điểm đối chứng thì bỏ qua.','min(scores) <= p <= max(scores)','True'],['A distant match fails the caliper.|Cặp quá xa vượt ngưỡng ghép.','gap <= limit','True']],
    `if not controls:
    return []
refs = sorted(controls,key=lambda row: row[1])
result = []
for uid,score in users:
    if refs[0][1] <= score <= refs[-1][1]:
        eligible = [(i,q) for i,q in refs if abs(score-q) <= limit]
        if eligible:
            best = min(eligible,key=lambda row: (abs(score-row[1]),row[0]))
            result.append((uid,best[0]))
return result`,
    'Check the score range before checking the nearest gap.|Bạn kiểm khoảng điểm trước khi xét chênh lệch gần nhất.',
    'User 9 falls outside the control range. The club can report a comparison for the two matched users. Extending that result to everyone would require more support.|Người dùng số 9 nằm ngoài khoảng điểm đối chứng. Câu lạc bộ có thể báo kết quả so sánh cho 2 người đã ghép. Muốn mở rộng kết luận cho mọi người, nhóm cần thêm dữ liệu phù hợp.'),
  viet('Balance after weighting|Cân bằng sau khi gán trọng số',
    'A courier service studies a routing aid. The analyst checks whether weighting balances prior experience before reporting the effect on delivery time.|Dịch vụ chuyển phát nghiên cứu công cụ chọn đường. Người phân tích kiểm xem trọng số có cân bằng kinh nghiệm trước đó hay không rồi mới báo hiệu ứng lên thời gian giao hàng.',
    'Rows lists (use flag 0/1, propensity p strictly between 0 and 1, prior months x, minutes y). Use IPW weights 1/p for users and 1/(1−p) for others. Within each group divide the weighted sum by its own weight sum. Return four floats (raw mean gap in months, weighted mean gap in months, weighted mean gap in minutes, largest weight), all gaps users minus others. Empty group gives None.|rows gồm cờ dùng 0/1, điểm xu hướng p nằm giữa 0 và 1, số tháng kinh nghiệm x và số phút giao hàng y. Dùng trọng số IPW 1/p cho người dùng và 1/(1−p) cho người còn lại. Trong mỗi nhóm chia tổng có trọng số cho tổng trọng số riêng. Trả tuple 4 số float gồm chênh lệch trung bình thô theo tháng, chênh lệch có trọng số theo tháng, chênh lệch có trọng số theo phút và trọng số lớn nhất. Mọi hiệu đều lấy người dùng trừ nhóm còn lại. Thiếu nhóm trả None.',
    'balance(rows)', `groups = [[],[]]
for used,p,x,y in rows:
    w = 1/(p if used else 1-p)
    groups[used].append((w,x,y))
if not all(groups):
    return None
def mean(group,i):
    return sum(r[0]*r[i] for r in group)/sum(r[0] for r in group)
a,b = groups
raw = sum(r[1] for r in b)/len(b)-sum(r[1] for r in a)/len(a)
return raw, mean(b,1)-mean(a,1), mean(b,2)-mean(a,2), max(r[0] for r in a+b)`,
    [['[(1,0.75,6,8),(1,0.25,2,12),(0,0.25,2,14),(0,0.25,6,10)]','(0.0, -1.0, -1.0, 4.0)'],['[(1,0.5,2,8),(0,0.75,3,9)]','(-1.0, -1.0, -1.0, 4.0)'],['[(1,0.2,1,1)]','None'],['[]','None']],
    [['Use the probability of the observed choice.|Dùng xác suất của lựa chọn đã xảy ra.','p if used else 1-p','p'],['Normalize by total weight within the group.|Chuẩn hoá theo tổng trọng số trong nhóm.','sum(r[0] for r in group)','len(group)']],
    `from statistics import fmean
if len({r[0] for r in rows}) < 2:
    return None
def stats(flag):
    data = [r for r in rows if r[0]==flag]
    weights = [1/abs(1-flag-r[1]) for r in data]
    return [fmean(r[2] for r in data),fmean([r[2] for r in data],weights),fmean([r[3] for r in data],weights),max(weights)]
u,v = stats(1),stats(0)
return u[0]-v[0],u[1]-v[1],u[2]-v[2],max(u[3],v[3])`,
    'Compare experience before and after weighting.|Bạn so kinh nghiệm trước và sau khi gán trọng số.',
    'Weighting creates a one-month gap where the raw means agreed. The analyst should revisit the propensity model before claiming a one-minute saving. Even perfect balance on recorded months leaves unmeasured causes open.|Trọng số làm xuất hiện chênh lệch 1 tháng dù trung bình thô bằng nhau. Người phân tích nên xem lại mô hình điểm xu hướng trước khi kết luận tiết kiệm 1 phút. Ngay cả khi cân bằng số tháng đã ghi, vẫn có thể còn nguyên nhân chưa đo.')
);
