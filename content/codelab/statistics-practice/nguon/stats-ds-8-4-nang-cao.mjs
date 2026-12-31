import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-8-4-nang-cao',
  doc("Three review dates|Ba ngày xét kết quả",
    "A news app sets three review dates for its paywall. The team splits a 5% false alarm budget across two-sided tests of equal conversion rates and stops at the first crossing. A separate sequential design tracks an e-process with a stop threshold of 20 at any time.|Ứng dụng đọc tin đặt 3 ngày xét kết quả cho trang thu phí. Nhóm chia ngân sách báo động giả 5 % cho các phép kiểm hai phía về tỷ lệ mua bằng nhau và dừng ở lần đầu chạm ngưỡng. Một thiết kế tuần tự riêng theo dõi quá trình e, cho phép dừng bất cứ khi nào chỉ số đạt 20.",
    `limits = [0.005, 0.015, 0.03]
p = [0.04, 0.014, 0.02]
e = [3, 12, 21, 9]`,
    ["max(e) >= 20","p[0] <= limits[0]","next(i for i, (v, a) in enumerate(zip(p, limits), 1) if v <= a)"],
    ["True","False","2"],
    [["An earlier crossing still counts.|Lần chạm ngưỡng trước đó vẫn được tính.",0,"False"],["The first look gets only part of the budget.|Lần xem đầu chỉ nhận một phần ngân sách.",1,"True"],["Dates start at one.|Các ngày xét được đánh số từ 1.",2,"1"]],
    "Use each date’s own cutoff and check the whole e-process path.|Bạn dùng ngưỡng riêng của từng ngày xét và kiểm cả chuỗi giá trị e.",
    "The e-process reaches 21 before falling back. The second planned look crosses its own cutoff. The team can stop there under this plan. The first p-value would have triggered a premature decision under the full 5% cutoff.|Quá trình e đạt 21 rồi giảm trở lại. Lần xem thứ 2 theo lịch vượt ngưỡng được cấp. Nhóm có thể dừng ở đó theo kế hoạch. Nếu dùng cả mức 5 % ngay lần đầu, nhóm sẽ quyết định quá sớm."),
  viet("Use last month’s cooking time|Dùng thời gian nấu tháng trước",
    "A recipe app measures minutes spent cooking with its guide. The analyst uses each cook’s pre-test time to reduce noise in the outcome.|Ứng dụng công thức đo số phút nấu ăn theo hướng dẫn. Người phân tích dùng thời gian trước thử nghiệm của từng người để giảm nhiễu trong kết quả.",
    "Rows are pairs (pre-test minutes x, post-test minutes y). Return (theta as float, list of adjusted minutes as floats in input order). With pooled means X and Y use theta = Σ((x−X)·(y−Y))/Σ((x−X)²) and adjusted y = y−theta·(x−X). If all x coincide use theta = 0. Empty gives None.|Mỗi dòng rows là cặp số phút x trước thử nghiệm và y sau thử nghiệm. Trả tuple theta kiểu float và danh sách số phút đã hiệu chỉnh kiểu float theo thứ tự gốc. Dùng trung bình gộp X, Y để tính theta = Σ((x−X)·(y−Y))/Σ((x−X)²) và y hiệu chỉnh = y−theta·(x−X). Nếu mọi x bằng nhau dùng theta = 0. Rỗng trả None.",
    "cuped(rows)",
    `if not rows:
    return None
X = sum(x for x, y in rows)/len(rows)
Y = sum(y for x, y in rows)/len(rows)
ss = sum((x-X)**2 for x, y in rows)
theta = sum((x-X)*(y-Y) for x, y in rows)/ss if ss else 0.0
return theta, [y-theta*(x-X) for x, y in rows]`,
    [["[(1, 3), (3, 7)]","(2.0, [5.0, 5.0])"],["[(4, 1), (4, 3)]","(0.0, [1.0, 3.0])"],["[(0, 2), (1, 6), (2, 4)]","(1.0, [3.0, 6.0, 3.0])"],["[]","None"]],
    [["Center the pre-test values.|Bạn đưa giá trị trước thử nghiệm về quanh tâm.","y-theta*(x-X)","y-theta*x"],["Use pre-test variance in the denominator.|Mẫu số dùng phương sai trước thử nghiệm.","(x-X)**2","(y-Y)**2"]],
    `from statistics import fmean, covariance, variance
if not rows:
    return None
x, y = zip(*rows)
slope = covariance(x, y)/variance(x) if min(x) != max(x) else 0.0
base = fmean(x)
return slope, [v + (base-u)*slope for u, v in rows]`,
    "The adjustment should preserve the pooled mean.|Hiệu chỉnh cần giữ nguyên trung bình gộp.",
    "Both adjusted values are five minutes in the first sample. The analyst can see how pre-test history explains the original spread. A feature measured after assignment could remove part of the effect itself.|Hai giá trị hiệu chỉnh ở mẫu đầu đều bằng 5 phút. Người phân tích thấy lịch sử trước thử nghiệm giải thích độ phân tán ban đầu thế nào. Dùng biến đo sau khi chia nhóm có thể loại mất một phần hiệu ứng."),
  viet("Exploration at the kiosk|Thử phương án tại máy bán hàng",
    "A snack kiosk wants more sales today and uses a bandit to favour the best offer so far. The manager wants to know how often each offer will appear.|Máy bán đồ ăn nhẹ muốn tăng doanh số trong ngày nên dùng bandit ưu tiên ưu đãi đang dẫn đầu. Quản lý muốn biết mỗi ưu đãi sẽ xuất hiện thường xuyên đến đâu.",
    "Scores is a list of estimated sales rates, epsilon a probability from 0 to 1. Return a list of float selection probabilities in order. With probability epsilon explore uniformly among all offers, including the leader. Otherwise choose the first maximum. Empty gives [].|scores là danh sách tỷ lệ bán ước tính, epsilon là xác suất từ 0 đến 1. Trả danh sách xác suất chọn kiểu float theo thứ tự. Với xác suất epsilon, khám phá bằng cách chọn đều trong mọi ưu đãi, kể cả phương án dẫn đầu. Trường hợp còn lại chọn vị trí đầu tiên đạt mức cao nhất. Rỗng trả [].",
    "allocation(scores, epsilon)",
    `if not scores:
    return []
leader = scores.index(max(scores))
share = epsilon / len(scores)
return [round(share + (1-epsilon if i == leader else 0), 4) for i in range(len(scores))]`,
    [["[0.1, 0.4, 0.3], 0.3","[0.1, 0.8, 0.1]"],["[0.5, 0.5], 0.5","[0.75, 0.25]"],["[0.5], 0.5","[1.0]"],["[], 0.2","[]"]],
    [["The leader also gets exploration traffic.|Phương án dẫn đầu cũng nhận lượt khám phá.","share + (1-epsilon if i == leader else 0)","1-epsilon if i == leader else share"],["Ties go to the first maximum.|Đồng hạng chọn vị trí đầu tiên.","i == leader","scores[i] == max(scores)"]],
    `if not scores:
    return []
result = [epsilon/len(scores)] * len(scores)
leader = max(range(len(scores)), key=scores.__getitem__)
result[leader] += 1-epsilon
return [round(p, 4) for p in result]`,
    "Check that the probabilities sum to one.|Bạn kiểm tổng xác suất bằng 1.",
    "The leader gets 80% of traffic in the first case. The kiosk can favour a promising offer while still learning about others. A fixed randomized split would simplify estimating a long-term effect.|Ở ca đầu, phương án dẫn đầu nhận 80 % lượt khách. Máy có thể ưu tiên ưu đãi triển vọng mà vẫn tìm hiểu các phương án khác. Chia ngẫu nhiên theo tỷ lệ cố định sẽ giúp ước lượng hiệu ứng dài hạn dễ hơn.",
    {round:'Round final probabilities with round(x, 4).|Bạn làm tròn xác suất cuối bằng round(x, 4).'})
);
