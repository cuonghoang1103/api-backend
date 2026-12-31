import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-5-3-cac-kiem-dinh',
  doc("Paired readings|Số đo ghép cặp",
    "A camera shop checks focus error in mm before and after adjusting the same lenses. The technician wants a paired t statistic for zero mean change. In a separate check of two lens types, 14 and 6 pass out of 20 each, so under equal pass rates the four pass and fail cells each expect 10.|Cửa hàng máy ảnh đo sai lệch tiêu cự theo mm trước và sau khi chỉnh cùng các ống kính. Kỹ thuật viên cần thống kê t ghép cặp để kiểm tra mức đổi trung bình bằng 0. Ở phép kiểm riêng cho hai loại ống kính, số đạt là 14 và 6 trên 20 chiếc mỗi loại. Nếu tỷ lệ đạt bằng nhau, cả 4 ô đạt và trượt đều có số đếm kỳ vọng 10.",
    `from statistics import mean, stdev
before = [4, 8, 12, 16]
after = [3, 5, 11, 13]
d = [b - a for a, b in zip(before, after)]
counts = [14, 6, 6, 14]`,
    ["mean(d)","sum((n-10)**2 / 10 for n in counts)","round(mean(d) * 2 / stdev(d), 3)"],
    ["-2","6.4","-3.464"],
    [["Reverse subtraction changes the sign.|Đảo thứ tự trừ làm đổi dấu.",0,"2"],["The chi-square statistic uses all four cells.|Thống kê chi bình phương dùng đủ 4 ô.",1,"3.2"]],
    "Use the paired SE for t and sum all four squared deviations divided by 10 for chi-square.|Bạn dùng SE ghép cặp cho t. Với chi bình phương, cộng 4 bình phương sai lệch đã chia cho 10.",
    "The four changes average −2 mm with a standard error near 0.577. The technician can report a reduction on these lenses and a separate chi-square statistic of 6.4 without continuity correction. A wider claim needs a sample that represents other lenses.|Bốn mức đổi có trung bình −2 mm và sai số chuẩn gần 0,577 mm. Kỹ thuật viên có thể báo mức giảm trên các ống kính này và thống kê chi bình phương riêng bằng 6,4 khi bỏ hiệu chỉnh liên tục. Muốn nói rộng hơn, cửa hàng cần mẫu đại diện cho các ống kính khác."),
  viet("Two kilns|Hai lò nung",
    "A pottery studio compares independent batches from two kilns. The spread differs, so the analyst uses Welch’s test for equal mean drying times.|Xưởng gốm so các mẻ độc lập từ hai lò. Độ phân tán khác nhau nên người phân tích dùng phép kiểm Welch cho giả thuyết thời gian khô trung bình bằng nhau.",
    "Each triple is (mean hours, positive sample variance in hours squared, integer size ≥ 2). Return (difference a minus b in hours, Welch t, degrees of freedom) as floats. With u and v the variances divided by their own sizes n and m, use t = difference/√(u+v) and df = (u+v)²/(u²/(n−1)+v²/(m−1)). Missing triple gives None.|Mỗi bộ a, b gồm trung bình theo giờ, phương sai mẫu dương theo giờ bình phương và cỡ mẫu nguyên từ 2. Trả tuple float gồm hiệu a trừ b theo giờ, t Welch và bậc tự do. Đặt u, v là phương sai chia cho cỡ mẫu tương ứng n, m. Dùng t = hiệu/√(u+v) và df = (u+v)²/(u²/(n−1)+v²/(m−1)). Thiếu một bộ trả None.",
    "welch(a, b)",
    `if not a or not b:
    return None
x, s, n = a
y, r, m = b
u, v = s/n, r/m
t = (x-y) / (u+v)**0.5
df = (u+v)**2 / (u*u/(n-1) + v*v/(m-1))
return float(x-y), round(t, 3), round(df, 3)`,
    [["(8, 4, 4), (6, 9, 3)","(2.0, 1.0, 3.31)"],["(2, 2, 2), (4, 2, 2)","(-2.0, -1.414, 2.0)"],["(), (4, 1, 3)","None"]],
    [["Pooling degrees of freedom assumes equal variances.|Gộp bậc tự do giả định phương sai bằng nhau.","round(df, 3)","float(n+m-2)"],["The denominator uses variances of means.|Mẫu số dùng phương sai của trung bình.","s/n, r/m","s, r"]],
    `from math import sqrt
if not a or not b:
    return None
d = float(a[0] - b[0])
terms = [g[1] / g[2] for g in (a, b)]
weights = [t / sum(terms) for t in terms]
df = 1 / sum(w*w / (g[2]-1) for w, g in zip(weights, (a, b)))
return d, round(d / sqrt(sum(terms)), 3), round(df, 3)`,
    "Calculate each mean’s variance separately.|Bạn tính riêng phương sai của từng trung bình.",
    "The gap is two hours, just one standard error. The studio should compare t with a reference using about 3.31 degrees of freedom. The small samples leave much uncertainty for scheduling.|Hiệu 2 giờ chỉ bằng 1 sai số chuẩn. Xưởng cần so t với phân phối tham chiếu có khoảng 3,31 bậc tự do. Mẫu nhỏ khiến lịch sấy còn khó dự tính.",
    {round:'Round t and df with round(x, 3) at the end.|Bạn làm tròn t và df bằng round(x, 3) ở bước cuối.' }),
  viet("Which test fits the ticket?|Chọn phép kiểm cho từng yêu cầu",
    "A theatre receives requests about seat sales and audience ratings. The analyst needs a routing rule before looking at results.|Nhà hát nhận yêu cầu phân tích vé bán và điểm đánh giá của khán giả. Người phân tích cần quy tắc chọn phép kiểm trước khi xem kết quả.",
    "Each request is (design, target, k), with design 'paired' or 'independent', target 'mean', 'rank' or 'binary' and k ≥ 2 groups. Return a list of strings in order. Paired requests always have two groups and use 'paired_t' for means or 'wilcoxon' for ranks. Independent binary tables have adequate expected counts and use 'chi2'. Independent means use 'welch' for two groups or 'anova' for more with equal variances. Independent ranks use 'mann_whitney' for two or 'kruskal' for more. No paired binary cases. Empty gives [].|Mỗi yêu cầu trong jobs gồm thiết kế 'paired' (ghép cặp) hoặc 'independent' (độc lập), mục tiêu 'mean' (trung bình), 'rank' (hạng) hoặc 'binary' (nhị phân) và số nhóm k ≥ 2. Trả danh sách chuỗi theo thứ tự. Ghép cặp luôn có 2 nhóm, dùng 'paired_t' cho trung bình hoặc 'wilcoxon' cho hạng. Bảng nhị phân độc lập có số đếm kỳ vọng đủ lớn, dùng 'chi2'. Với trung bình độc lập, dùng 'welch' cho 2 nhóm hoặc 'anova' cho nhiều nhóm hơn có phương sai bằng nhau. Với hạng độc lập, dùng 'mann_whitney' cho 2 nhóm hoặc 'kruskal' cho nhiều nhóm hơn. Dữ liệu không có ca nhị phân ghép cặp. Rỗng trả [].",
    "route(jobs)",
    `out = []
for design, target, k in jobs:
    if design == 'paired':
        out.append('paired_t' if target == 'mean' else 'wilcoxon')
    elif target == 'binary':
        out.append('chi2')
    elif target == 'mean':
        out.append('welch' if k == 2 else 'anova')
    else:
        out.append('mann_whitney' if k == 2 else 'kruskal')
return out`,
    [["[('paired','mean',2), ('independent','binary',3), ('independent','rank',4)]","['paired_t', 'chi2', 'kruskal']"],["[('independent','mean',2), ('independent','mean',3), ('paired','rank',2), ('independent','rank',2)]","['welch', 'anova', 'wilcoxon', 'mann_whitney']"],["[]","[]"]],
    [["Pairing changes the test.|Ghép cặp làm đổi phép kiểm.","'paired_t'","'welch'"],["More groups need a joint test.|Nhiều nhóm cần phép kiểm chung.","'kruskal'","'mann_whitney'"]],
    `table = {
    'paired': {'mean': ['paired_t'], 'rank': ['wilcoxon']},
    'independent': {'mean': ['welch', 'anova'], 'binary': ['chi2', 'chi2'],
                    'rank': ['mann_whitney', 'kruskal']}
}
return [table[d][t][int(k > 2)] for d, t, k in jobs]`,
    "Start with the unit that was measured twice.|Bạn xem trước đơn vị nào được đo 2 lần.",
    "The first request keeps each pair together. The theatre can compare sales categories with a chi-square test. For three independent means, ANOVA compares variation between groups with variation within groups. A rank test across four groups can flag a difference for follow-up without naming the group responsible.|Yêu cầu đầu giữ nguyên từng cặp. Nhà hát có thể so các loại vé bằng phép kiểm chi bình phương. Với 3 trung bình độc lập, ANOVA so biến thiên giữa các nhóm với biến thiên trong nhóm. Kiểm định hạng trên 4 nhóm giúp phát hiện khác biệt để xem tiếp, còn nhóm nào tạo ra khác biệt cần phân tích riêng.")
);
