import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-6-5-glm',
  doc("Odds at two starting rates|Số chênh ở hai mức ban đầu",
    "A gallery models the chance of a visitor joining a tour. The new sign doubles the fitted odds for both morning and evening visitors.|Phòng tranh ước lượng khả năng khách tham gia chuyến tham quan. Biển chỉ dẫn mới làm số chênh theo mô hình tăng gấp đôi cho cả khách sáng lẫn khách tối.",
    `def updated(p):
    odds = 2 * p / (1-p)
    return odds / (1+odds)`,
    ["round(updated(0.2), 3)","round(updated(0.5), 3)","round(100*(updated(0.5)-0.5), 1)"],
    ["0.333","0.667","16.7"],
    [["Doubling odds does not double probability.|Gấp đôi số chênh không làm xác suất tăng gấp đôi.",0,"0.4"],["The change is in percentage points.|Mức đổi tính theo điểm phần trăm.",2,"33.3"]],
    "Convert odds back to probability before taking differences.|Bạn đổi số chênh về xác suất trước khi lấy hiệu.",
    "The fitted rates rise from 20% to about 33% and from 50% to about 67%. The gallery can plan for different gains by time of day. A shared odds ratio gives different changes in visitor counts.|Tỷ lệ khớp tăng từ 20 % lên khoảng 33 % và từ 50 % lên khoảng 67 %. Phòng tranh có thể dự trù mức tăng riêng theo buổi. Cùng tỷ số chênh vẫn cho mức tăng số khách khác nhau."),
  viet("From log odds to a rate|Từ log số chênh đến tỷ lệ",
    "A pet shelter models adoption with a logistic regression. A volunteer read the coefficient for a profile photo as a probability change.|Trạm cứu hộ vật nuôi dùng hồi quy logistic để ước lượng khả năng được nhận nuôi. Tình nguyện viên đọc hệ số ảnh hồ sơ thành mức đổi xác suất.",
    "Input is (baseline probability p strictly between 0 and 1, logit coefficient b between −20 and 20) for adding a photo, other inputs fixed. Return floats (odds ratio exp(b), new probability, change in percentage points). Multiply baseline odds p/(1−p) by the ratio, then convert odds o to o/(1+o). Empty gives None.|Bộ row gồm xác suất gốc p nằm giữa 0 và 1, không kể hai đầu, và hệ số logit b từ −20 đến 20 khi thêm ảnh, giữ nguyên các biến khác. Trả tuple float gồm tỷ số chênh exp(b), xác suất mới và mức đổi theo điểm phần trăm. Nhân số chênh gốc p/(1−p) với tỷ số rồi đổi số chênh o về o/(1+o). Rỗng trả None.",
    "photo(row)",
    `from math import exp
if not row:
    return None
p, b = row
ratio = exp(b)
odds = p/(1-p)*ratio
new = odds/(1+odds)
return round(ratio, 4), round(new, 4), round(100*(new-p), 4)`,
    [["(0.25, 0.6931471805599453)","(2.0, 0.4, 15.0)"],["(0.5, 0)","(1.0, 0.5, 0.0)"],["(0.5, -0.6931471805599453)","(0.5, 0.3333, -16.6667)"],["()","None"]],
    [["Exponentiate the logit coefficient.|Bạn lấy hàm mũ của hệ số logit.","exp(b)","b"],["Scale the odds rather than the probability.|Bạn nhân hệ số với số chênh.","p/(1-p)*ratio","p*ratio"]],
    `from math import exp, log
if not row:
    return None
p, b = row
eta = log(p) - log(1-p) + b
q = 1/(1+exp(-eta))
return tuple(round(x, 4) for x in (exp(b), q, (q-p)*100))`,
    "The inverse logit turns the linear predictor into a probability.|Hàm logit ngược đổi dự báo tuyến tính thành xác suất.",
    "Doubling the odds takes a baseline of 25% to 40%. The shelter can describe a fitted gain of 15 points. A trial would help establish whether a photo causes that gain.|Gấp đôi số chênh đưa tỷ lệ gốc 25 % lên 40 %. Trạm cứu hộ có thể báo mức tăng theo mô hình là 15 điểm phần trăm. Thử nghiệm sẽ giúp xác định ảnh có tạo ra mức tăng đó hay không.",
    {round:'Round all outputs with round(x, 4) at the end.|Bạn làm tròn mọi kết quả bằng round(x, 4) ở cuối.'}),
  viet("Calls per open hour|Cuộc gọi mỗi giờ mở cửa",
    "A roadside help desk models call counts with a Poisson regression. A supervisor compared raw counts across shifts of different length.|Tổng đài cứu hộ đường bộ mô hình hoá số cuộc gọi bằng hồi quy Poisson. Quản lý so số cuộc gọi thô giữa các ca dài ngắn khác nhau.",
    "Rows contain (hours open positive, flag 0 or 1 for a holiday). Given log hourly rate a and holiday coefficient b in [−10,10], return (rate ratio, list of expected counts) as a float and a list of floats. Use exp(b) and mean = hours·exp(a+b·flag), equivalent to adding log(hours) as an offset. Empty rows gives None.|Mỗi dòng rows gồm số giờ mở cửa dương và cờ ngày nghỉ 0 hoặc 1. Với log tốc độ mỗi giờ a và hệ số ngày nghỉ b trong [−10,10], trả tuple tỷ số tốc độ kiểu float và danh sách số cuộc gọi kỳ vọng kiểu float. Dùng exp(b) và trung bình = giờ·exp(a+b·cờ), tương đương cộng log(giờ) làm offset. rows rỗng trả None.",
    "calls(a, b, rows)",
    `from math import exp
if not rows:
    return None
means = [round(hours*exp(a+b*flag), 3) for hours, flag in rows]
return round(exp(b), 3), means`,
    [["0, 0.6931471805599453, [(4, 0), (2, 1)]","(2.0, [4.0, 4.0])"],["0.6931471805599453, 0, [(3, 1)]","(1.0, [6.0])"],["0, 0, []","None"]],
    [["Exposure scales expected counts.|Thời gian tiếp xúc điều chỉnh số đếm kỳ vọng.","hours*exp","exp"],["The coefficient is on the log scale.|Hệ số nằm trên thang log.","round(exp(b), 3)","round(b, 3)"]],
    `from math import log, exp
if not rows:
    return None
return round(exp(b), 3), [round(exp(log(h)+a+b*f), 3) for h, f in rows]`,
    "Compare hourly rates before multiplying by hours.|Bạn so tốc độ mỗi giờ trước khi nhân với số giờ.",
    "Both shifts expect four calls, with twice the hourly rate on the holiday. The supervisor can staff the shorter shift for a busier hour. Equal totals conceal the different pace.|Cả hai ca đều kỳ vọng 4 cuộc gọi, nhưng tốc độ mỗi giờ trong ngày nghỉ cao gấp đôi. Quản lý có thể bố trí người cho giờ cao điểm ở ca ngắn. Tổng bằng nhau che mất khác biệt về nhịp gọi.",
    {round:'Round final results with round(x, 3).|Bạn làm tròn các kết quả cuối bằng round(x, 3).'}),
  viet("An inspection report|Báo cáo kiểm tra",
    "A port models whether a cargo inspection finds damage and how many items need repair. The analyst also checks an OLS estimate of inspection time in minutes before comparing the logistic and count models.|Cảng mô hình hoá khả năng phát hiện hư hỏng khi kiểm hàng và số món cần sửa. Người phân tích kiểm tra ước lượng thời gian kiểm hàng theo phút từ OLS rồi so mô hình logistic và mô hình số đếm.",
    "Coefficients (a, b, c, d, f) are in [−10,10]. For a shipment with size x in tonnes between 0 and 10 and night flag g of 0 or 1, log odds of damage are a+b·g and log expected repairs are c+d·x+f·x·g. The fitted OLS time in minutes is 5+2·x+3·g. Rows are independent triples (x, g, actual nonnegative integer count). Return None for empty coefficients or at most three rows. Otherwise return (night odds ratio, night count ratio at x=1, list of triples of fitted minutes, damage probability and fitted count, Pearson dispersion, flag). Use exp for ratios and counts, logistic 1/(1+exp(−log odds)) for probability. Dispersion is Σ(actual−fitted)²/fitted divided by n−3 for the three count coefficients. Flag if above 1 before rounding.|Bộ coef gồm a, b, c, d, f trong [−10,10]. Với lô hàng khối lượng x từ 0 đến 10 tấn và cờ ca đêm g bằng 0 hoặc 1, log số chênh phát hiện hư hỏng là a+b·g và log số món cần sửa kỳ vọng là c+d·x+f·x·g. Thời gian khớp OLS là 5+2·x+3·g phút. Mỗi dòng độc lập trong rows gồm x, g và số món thực tế nguyên không âm. Nếu coef rỗng hoặc có tối đa 3 dòng thì trả None. Nếu nhiều hơn, trả tuple gồm tỷ số chênh đêm so với ngày, tỷ số số đếm đêm so với ngày tại x = 1, danh sách bộ 3 gồm số phút khớp, xác suất hư hỏng và số đếm khớp, độ phân tán Pearson và cờ bool. Dùng exp cho tỷ số và số đếm, dùng 1/(1+exp(−log số chênh)) cho xác suất. Độ phân tán là tổng (thực tế − khớp)²/khớp chia n−3 vì mô hình số đếm có 3 hệ số. Bật cờ nếu lớn hơn 1 trước khi làm tròn.",
    "inspect(coef, rows)",
    `from math import exp
if not coef or len(rows) <= 3:
    return None
a, b, c, d, f = coef
predictions = []
total = 0
for x, g, count in rows:
    p = 1/(1+exp(-(a+b*g)))
    mu = exp(c+d*x+f*x*g)
    total += (count-mu)**2/mu
    minutes = 5+2*x+3*g
    predictions.append((round(float(minutes), 4), round(p, 4), round(mu, 4)))
scale = total/(len(rows)-3)
return round(exp(b), 4), round(exp(f), 4), predictions, round(scale, 4), scale > 1`,
    [["(0, 0, 0, 0, 0), [(1,0,0),(1,1,2),(2,0,1),(2,1,1)]","(1.0, 1.0, [(7.0, 0.5, 1.0), (10.0, 0.5, 1.0), (9.0, 0.5, 1.0), (12.0, 0.5, 1.0)], 2.0, True)"],["(0, 0.6931471805599453, 0, 0, 0.6931471805599453), [(1,1,2),(2,1,4),(0,0,1),(1,0,1)]","(2.0, 2.0, [(10.0, 0.6667, 2.0), (12.0, 0.6667, 4.0), (5.0, 0.5, 1.0), (7.0, 0.5, 1.0)], 0.0, False)"],["(0,0,0,0,0), []","None"],["(), [(1,0,1)]*4","None"]],
    [["Use residual degrees of freedom.|Bạn dùng bậc tự do phần dư.","len(rows)-3","len(rows)"],["The interaction depends on cargo size.|Tương tác phụ thuộc khối lượng.","f*x*g","f*g"]],
    `from math import exp
if not coef or len(rows) < 4:
    return None
a, b, c, d, f = coef
odds = [exp(a), exp(a+b)]
rates = [d, d+f]
means = [exp(c+rates[g]*x) for x, g, y in rows]
base = [5, 8]
triples = [(round(float(base[g]+2*x), 4), round(odds[g]/(1+odds[g]), 4), round(m, 4))
           for (x, g, _), m in zip(rows, means)]
chi = sum((y/m-1)**2*m for (_, _, y), m in zip(rows, means))
df = len(rows)-3
return round(odds[1]/odds[0], 4), round(exp(rates[1]-rates[0]), 4), triples, round(chi/df, 4), chi > df`,
    "Use unrounded fitted counts for the residual sum.|Bạn dùng số đếm khớp chưa làm tròn để tính tổng phần dư.",
    "At one tonne the fitted inspection time rises from 7 to 10 minutes at night. Two unit count residuals give dispersion 2 in the first sample. The port can check for missing predictors before relying on Poisson errors. Persistent excess variation could justify exploring a negative binomial model.|Với lô 1 tấn, thời gian kiểm hàng theo mô hình tăng từ 7 lên 10 phút vào ban đêm. Hai phần dư số đếm có độ lớn 1 cho độ phân tán 2 ở mẫu đầu. Cảng có thể kiểm tra biến bị bỏ sót trước khi dựa vào sai số Poisson. Nếu độ phân tán dư kéo dài, nhóm có thể xem xét mô hình nhị thức âm.",
    {long:true, round:'Round only final floats with round(x, 4).|Bạn chỉ làm tròn các số float cuối bằng round(x, 4).'})
);
