import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-12-1-cau-hoi-thong-ke',
  doc("A smaller target|Mức thay đổi nhỏ hơn",
    "An interviewer halves the target gain for a ticket scanner test. With fixed noise, sample size scales as the inverse squared gain. The standard error of an independent mean is the standard deviation divided by the square root of sample size.|Người phỏng vấn giảm một nửa mức cải thiện cần phát hiện khi thử máy quét vé. Với độ nhiễu cố định, cỡ mẫu tỷ lệ nghịch với bình phương mức cải thiện. Sai số chuẩn của trung bình trên mẫu độc lập bằng độ lệch chuẩn chia căn bậc hai của cỡ mẫu.",
    "n = 100\nsd = 20\nlarger = n * (4/2)**2",
    ["larger","sd/n**0.5","sd/larger**0.5"],
    ["400.0","2.0","1.0"],
    [["The gain enters squared.|Mức cải thiện được bình phương.",0,"200"],["The square root controls the change.|Mức thay đổi phụ thuộc căn bậc hai.",2,"0.5"]],
    "Compare the two sample sizes before taking roots.|Bạn so hai cỡ mẫu trước khi lấy căn.",
    "Four times as many scans halve the standard error. The interviewer can budget for 400 independent scans. Repeated scans of one ticket would weaken that calculation.|Tăng số lượt quét gấp 4 lần giúp giảm sai số chuẩn còn một nửa. Người phỏng vấn có thể dự trù 400 lượt độc lập, còn việc quét lặp cùng một vé sẽ làm yếu giả định này."),
  viet("Both tails|Hai phía của phép kiểm",
    "A recruiter gives you simulated differences in waiting time under a null of no effect. You need to explain how often an equally extreme gap appears.|Người tuyển dụng đưa các chênh lệch thời gian chờ mô phỏng dưới giả thuyết gốc không có tác động. Bạn cần giải thích tần suất gặp mức chênh ít nhất cực đoan như quan sát.",
    "Null lists integer gaps in seconds. For observed seconds use a two-sided empirical p-value, the fraction of gaps with absolute value at least abs(observed), without correction. Return (p as float, reject as bool) at level 0.05, rejecting for p below 0.05. Empty gives None.|`null` ghi chênh lệch nguyên tính bằng giây. Với số giây quan sát `observed`, tính p thực nghiệm hai phía bằng tỷ lệ chênh lệch có độ lớn ít nhất bằng độ lớn của `observed`, không hiệu chỉnh. Trả tuple p kiểu float và cờ bool bác bỏ khi p < 0,05. Rỗng cho None.",
    "test(null, observed)",
    `if not null:
    return None
p = sum(abs(x) >= abs(observed) for x in null)/len(null)
return p, p < 0.05`,
    [["[-4, -1, 2, 3, 5], 3","(0.6, False)"],["[0, 1, -1], -5","(0.0, True)"],["[2, 0], 0","(1.0, False)"],["[], 2","None"]],
    [["Both tails matter.|Bạn cần xét cả hai phía.","abs(x) >= abs(observed)","x >= observed"],["Equal magnitudes count too.|Độ lớn bằng nhau cũng được tính.",">= abs(observed)","> abs(observed)"]],
    `if len(null) == 0:
    return None
inside = sum(-abs(observed) < v < abs(observed) for v in null)
return 1-inside/len(null), 20*(len(null)-inside) < len(null)`,
    "Count ties and extreme negative gaps as well.|Bạn tính cả trường hợp bằng ngưỡng và chênh lệch âm lớn.",
    "Three of five gaps qualify. The recruiter can see why the evidence is weak at 5%. This fraction describes the simulation under the null and gives no probability for the null itself.|Có 3 trong 5 chênh lệch đạt điều kiện nên người tuyển dụng thấy vì sao bằng chứng yếu ở mức 5 %. Tỷ lệ này mô tả mô phỏng dưới giả thuyết gốc, còn xác suất của chính giả thuyết cần thêm giả định."),
  viet("The pooled ranking|Thứ hạng khi gộp",
    "A call centre compares two scripts across easy and hard calls. An interviewer asks whether the pooled ranking reverses both comparisons.|Tổng đài so hai kịch bản trên cuộc gọi dễ và khó. Người phỏng vấn hỏi thứ hạng gộp có đảo chiều cả hai phép so hay không.",
    "Each row is (A successes, A calls, B successes, B calls) for a difficulty group, with positive call counts. Return True if A wins strictly in every group but loses overall by pooled success rate, or the reverse. Ties and empty input give False.|Mỗi dòng trong `rows` là (số thành công A, số cuộc A, số thành công B, số cuộc B) theo độ khó, số cuộc dương. Trả True nếu tỷ lệ A cao hơn hẳn ở mọi nhóm nhưng thấp hơn khi gộp, hoặc ngược lại. Có hoà hay rỗng thì trả False.",
    "reversal(rows)",
    `if not rows:
    return False
signs = [a*m-b*n for a,n,b,m in rows]
a,n,b,m = map(sum,zip(*rows))
overall = a*m-b*n
return all(x*overall < 0 for x in signs)`,
    [["[(9, 10, 80, 100), (20, 100, 1, 10)]","True"],["[(4, 5, 3, 5), (1, 5, 3, 5)]","False"],["[(9, 10, 10, 20)]","False"],["[(1, 2, 1, 2)]","False"],["[]","False"]],
    [["A reversal must hold in every group.|Đảo chiều phải xảy ra ở mọi nhóm.","all(x*overall","any(x*overall"],["Pooling uses totals for both denominators.|Khi gộp phải dùng tổng cho cả hai mẫu số.","overall = a*m-b*n","overall = a-b"]],
    `from fractions import Fraction
if not rows:
    return False
def gap(row):
    a,n,b,m = row
    return Fraction(a,n)-Fraction(b,m)
total = gap([sum(col) for col in zip(*rows)])
return (total < 0 and min(map(gap,rows)) > 0) or (total > 0 and max(map(gap,rows)) < 0)`,
    "Compare success rates rather than success counts.|Bạn so tỷ lệ thành công thay vì số cuộc thành công.",
    "A wins both groups but scores 29 out of 110 against 81 out of 110. The manager should check how scripts were assigned. A difference in call difficulty can distort the pooled comparison.|A thắng cả hai nhóm nhưng khi gộp chỉ đạt 29/110 so với 81/110. Quản lý cần kiểm cách phân kịch bản vì cơ cấu độ khó có thể làm lệch phép so chung.")
);
