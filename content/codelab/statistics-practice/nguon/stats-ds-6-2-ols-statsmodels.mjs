import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-6-2-ols-statsmodels',
  doc("A seat on the shuttle|Một ghế trên xe đưa đón",
    "A shuttle operator fits travel time in minutes as 8 plus 2 per stop and 3 for rain. The dispatcher compares two routes in the same weather. The fit uses ordinary least squares, which minimizes the sum of squared residuals.|Đội xe đưa đón khớp thời gian đi theo phút với hệ số chặn 8, mỗi điểm dừng thêm 2 và trời mưa thêm 3. Điều phối viên so hai tuyến trong cùng điều kiện thời tiết. Phép khớp bình phương tối thiểu OLS chọn hệ số để tổng bình phương phần dư nhỏ nhất.",
    `def fitted(stops, rain):
    return 8 + 2*stops + 3*rain`,
    ["fitted(4, 1)","fitted(6, 1) - fitted(4, 1)","fitted(4, 1) - fitted(4, 0)"],
    ["19","4","3"],
    [["The intercept still counts.|Vẫn cần tính hệ số chặn.",0,"11"],["The rain term cancels.|Thành phần mưa triệt tiêu khi lấy hiệu.",1,"7"]],
    "Change just one input at a time.|Mỗi lần bạn chỉ đổi một đầu vào.",
    "Two extra stops add four fitted minutes. The dispatcher can allow for that difference on rainy days. Individual trips can still vary around the fitted times.|Thêm 2 điểm dừng làm thời gian khớp tăng 4 phút. Điều phối viên có thể tính đến chênh lệch này khi trời mưa. Thời gian từng chuyến vẫn có thể dao động quanh mức khớp."),
  viet("A row of coefficients|Một dòng hệ số",
    "A packaging plant models mass in grams against machine speed in turns per minute. The analyst checks a coefficient row against the reported standard error.|Xưởng đóng gói hồi quy khối lượng theo gam trên tốc độ máy tính bằng vòng mỗi phút. Người phân tích đối chiếu dòng hệ số với sai số chuẩn trong báo cáo.",
    "The row is (slope b, positive standard error s, positive critical t for a two-sided 95% interval). Return (t for zero slope, lower, upper, reject at 5%) as three floats and a bool. Use t = b/s and b ± critical·s in grams per extra turn per minute. Reject when abs(t) ≥ critical. Empty gives None.|row gồm hệ số dốc b, sai số chuẩn dương s và mốc t dương cho khoảng hai phía 95 %. Trả tuple t khi kiểm hệ số bằng 0, cận dưới, cận trên và cờ bác bỏ ở mức 5 %, gồm 3 float và 1 bool. Dùng t = b/s và b ± mốc·s theo gam ứng với mỗi vòng/phút tăng thêm. Bác bỏ khi abs(t) ≥ mốc. Rỗng trả None.",
    "coefficient(row)",
    `if not row:
    return None
b, s, critical = row
t = b / s
width = critical * s
return t, float(b - width), float(b + width), abs(t) >= critical`,
    [["[-3, 1, 2]","(-3.0, -5.0, -1.0, True)"],["[0.5, 0.25, 2]","(2.0, 0.0, 1.0, True)"],["[0, 0.5, 2]","(0.0, -1.0, 1.0, False)"],["[]","None"]],
    [["Negative slopes can be significant.|Hệ số âm vẫn có thể có ý nghĩa.","abs(t)","t"],["The critical value multiplies the SE.|Mốc tới hạn nhân với SE.","critical * s","s"]],
    `if not row:
    return None
value, error, cutoff = row
bounds = [float(value + sign*error*cutoff) for sign in (-1, 1)]
return value/error, *bounds, abs(value) >= cutoff*error`,
    "The sign matters for the estimate but the test uses magnitude.|Bạn giữ dấu khi ước lượng, còn phép kiểm dùng độ lớn.",
    "The first interval runs from −5 to −1 grams per extra turn per minute. The plant can flag a negative association at this level. The interval describes a slope and cannot set a tolerance for individual packs.|Khoảng đầu trải từ −5 đến −1 g ứng với mỗi vòng/phút tăng thêm. Xưởng có thể báo mối liên hệ âm ở mức này. Khoảng mô tả hệ số dốc nên chưa đủ để đặt dung sai cho từng gói."),
  viet("One extra column|Thêm một cột dữ liệu",
    "A music studio models mixing time. An assistant added a predictor and claimed an improvement because the residual sum of squares fell.|Phòng thu dự tính thời gian phối âm. Trợ lý thêm một biến rồi cho rằng mô hình tốt hơn vì tổng bình phương phần dư giảm.",
    "For the same n sessions and positive total sum of squares total, models lists (number k of predictors excluding the intercept, residual sum of squares s). Assume 0 ≤ k < n−1 and 0 ≤ s ≤ total, both sums in hours squared. Return a list of float pairs (R², adjusted R²) in order. Use R² = 1−s/total and adjusted R² = 1−(s/total)·(n−1)/(n−k−1). Empty models gives [].|Trên cùng n buổi với tổng bình phương toàn phần total dương, models liệt kê các cặp số biến k chưa tính hệ số chặn và tổng bình phương phần dư s. Biết 0 ≤ k < n−1 và 0 ≤ s ≤ total, hai tổng tính theo giờ bình phương. Trả danh sách cặp float R² và R² hiệu chỉnh theo thứ tự. Dùng R² = 1−s/total và R² hiệu chỉnh = 1−(s/total)·(n−1)/(n−k−1). models rỗng trả [].",
    "fit(n, total, models)",
    `out = []
for k, s in models:
    r = 1 - s/total
    adj = 1 - (s/total)*(n-1)/(n-k-1)
    out.append((round(r, 3), round(adj, 3)))
return out`,
    [["10, 100, [(1, 40), (2, 39)]","[(0.6, 0.55), (0.61, 0.499)]"],["5, 20, [(0, 20), (2, 15)]","[(0.0, 0.0), (0.25, -0.5)]"],["5, 1, []","[]"]],
    [["Count the intercept in the residual degrees of freedom.|Bạn tính cả hệ số chặn khi tìm bậc tự do phần dư.","n-k-1","n-k"],["Adjusted fit can fall below zero.|R² hiệu chỉnh có thể âm.","round(adj, 3)","max(0, round(adj, 3))"]],
    `base = total/(n-1)
return [(round((total-s)/total, 3), round(1-(s/(n-1-k))/base, 3)) for k, s in models]`,
    "Compare the residual and total mean squares.|Bạn so bình phương trung bình phần dư với bình phương trung bình toàn phần.",
    "Raw fit rises from 0.60 to 0.61 while adjusted fit falls. The studio has little reason to add the predictor on this criterion. Forecast quality needs a separate check on new sessions.|R² tăng từ 0,60 lên 0,61 trong khi R² hiệu chỉnh giảm. Theo tiêu chí này, phòng thu có ít lý do để thêm biến. Chất lượng dự báo cần được kiểm tra riêng trên các buổi mới.",
    {round:'Round both scores at the end with round(x, 3).|Bạn làm tròn cả hai chỉ số ở cuối bằng round(x, 3).'})
);
