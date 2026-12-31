import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-5-5-kiem-dinh-boi',
  doc("A wall of warning lights|Dãy đèn cảnh báo",
    "A radio station checks 20 independent channels. Under normal operation each has a 5% chance of a false alert. The engineer wants the chance of at least one alert and a Bonferroni cutoff for a 5% family limit.|Đài phát thanh kiểm 20 kênh độc lập. Khi hoạt động bình thường, mỗi kênh có xác suất báo nhầm 5 %. Kỹ sư muốn biết xác suất có ít nhất một cảnh báo và ngưỡng Bonferroni để giới hạn rủi ro cả họ ở 5 %.",
    "m, alpha = 20, 0.05",
    ["round((1-alpha)**m, 4)","round(1-(1-alpha)**m, 4)","alpha / m"],
    ["0.3585","0.6415","0.0025"],
    [["The complement is the chance of silence.|Biến cố bù là mọi kênh đều im lặng.",1,"0.3585"],["The family budget is shared.|Cả họ dùng chung mức cho phép.",2,"0.05"]],
    "Start with the chance of all channels staying quiet.|Bạn bắt đầu với xác suất mọi kênh cùng im lặng.",
    "The chance of at least one false alert is about 64%. A technician can reduce unnecessary callouts with a shared error budget. The station should expect fewer weak signals to pass the stricter rule.|Xác suất có ít nhất một cảnh báo nhầm khoảng 64 %. Kỹ sư có thể giảm số lần gọi đội trực bằng cách chia mức sai số cho cả họ. Đài cần tính đến việc ít tín hiệu yếu vượt qua ngưỡng chặt hơn."),
  viet("Release checks|Các phép kiểm trước phát hành",
    "A speech editor can delay a release if any of its checks detects a change. The reviewer compares Bonferroni and Holm on the same family.|Trình biên tập giọng nói có thể bị hoãn phát hành nếu bất kỳ phép kiểm nào phát hiện thay đổi. Người duyệt so Bonferroni và Holm trên cùng một họ.",
    "Given a list of two-sided p-values for no change, return two lists of bools in input order for Bonferroni and Holm at family level 0.05. For m tests Bonferroni rejects at p ≤ 0.05/m. Holm sorts ascending and checks rank i starting at 1 against 0.05/(m−i+1), stopping at the first failure. Empty gives ([], []).|Danh sách ps chứa p hai phía cho giả thuyết giữ nguyên. Trả tuple gồm 2 danh sách bool theo thứ tự đầu vào cho Bonferroni và Holm ở mức 0,05 cả họ. Với m phép kiểm, Bonferroni bác bỏ khi p ≤ 0,05/m. Holm xếp tăng dần rồi so hạng i từ 1 với 0,05/(m−i+1), dừng ngay khi trượt. Rỗng trả ([], []).",
    "checks(ps)",
    `m = len(ps)
bon = [p <= 0.05 / m for p in ps]
holm = [False] * m
for i, j in enumerate(sorted(range(m), key=ps.__getitem__)):
    if ps[j] > 0.05 / (m-i):
        break
    holm[j] = True
return bon, holm`,
    [["[0.04, 0.01, 0.02]","([False, True, False], [True, True, True])"],["[0.03, 0.04]","([False, False], [False, False])"],["[]","([], [])"]],
    [["Raw thresholds ignore family size.|Ngưỡng gốc bỏ qua cỡ họ.","0.05 / m","0.05"],["Holm cannot restart after a failure.|Holm dừng hẳn khi trượt.","break","continue"]],
    `m = len(ps)
order = sorted(enumerate(ps), key=lambda pair: pair[1])
passed = 0
while passed < m and order[passed][1] <= 0.05 / (m-passed):
    passed += 1
chosen = {j for j, p in order[:passed]}
return [m*p <= 0.05 for p in ps], [j in chosen for j in range(m)]`,
    "Keep the original position beside each sorted p.|Bạn giữ vị trí gốc cạnh mỗi p đã xếp.",
    "Holm clears all three cutoffs in the first family. The reviewer can flag all three changes under Holm. A team using Bonferroni would investigate only the second check.|Ở họ đầu, cả 3 phép kiểm đều qua ngưỡng Holm. Người duyệt có thể đánh dấu cả 3 thay đổi theo Holm. Nếu chọn Bonferroni, nhóm chỉ xem lại phép kiểm thứ 2."),
  viet("A shortlist for the lab|Danh sách xét nghiệm tiếp",
    "A soil lab screens independent markers for contamination. A colleague dropped weak candidates before applying Benjamini–Hochberg, so the lead asks for the full ranking.|Phòng xét nghiệm đất sàng lọc các dấu hiệu ô nhiễm độc lập. Một đồng nghiệp bỏ các ứng viên yếu trước khi áp dụng Benjamini–Hochberg nên trưởng nhóm yêu cầu xếp hạng đủ.",
    "For a list of two-sided p-values under no association, return the zero-based indices of discoveries in original order as a list of ints. At target FDR 0.05 find the largest one-based rank i with sorted p ≤ 0.05·i/m for m tests. Keep all ranks through i. Return [] if none pass or the list is empty.|Với danh sách ps gồm p hai phía dưới giả thuyết không có liên hệ, trả danh sách chỉ số nguyên từ 0 của các phát hiện theo thứ tự ban đầu. Ở FDR mục tiêu 0,05, tìm hạng lớn nhất i tính từ 1 sao cho p đã xếp ≤ 0,05·i/m với m phép kiểm. Giữ mọi hạng đến i. Rỗng hoặc không có hạng đạt trả [].",
    "discover(ps)",
    `m = len(ps)
order = sorted(range(m), key=ps.__getitem__)
last = 0
for i, j in enumerate(order, 1):
    if ps[j] <= 0.05 * i / m:
        last = i
return sorted(order[:last])`,
    [["[0.9, 0.024, 0.02, 0.8]","[1, 2]"],["[0.03, 0.8]","[]"],["[0.04, 0.001]","[0, 1]"],["[]","[]"]],
    [["The largest passing rank sets the prefix.|Hạng đạt lớn nhất xác định cả đoạn đầu.","last = i","last = last or i"],["The full family belongs in the denominator.|Mẫu số phải tính đủ cả họ.","0.05 * i / m","0.05"]],
    `ranked = sorted(ps)
for i in range(len(ps), 0, -1):
    cutoff = ranked[i-1]
    if cutoff <= 0.05 * i / len(ps):
        return [j for j, p in enumerate(ps) if p <= cutoff]
return []`,
    "An early failure can still belong to a passing prefix.|Một hạng đầu trượt riêng vẫn có thể thuộc đoạn được chọn.",
    "Rank two passes even though rank one misses its own cutoff. The lab can follow up both markers. The FDR target concerns the average false share across repetitions, so this list still needs verification.|Hạng 2 đạt dù hạng 1 trượt ngưỡng riêng. Phòng xét nghiệm có thể kiểm tra tiếp cả 2 dấu hiệu. Mục tiêu FDR nói về tỷ lệ sai trung bình qua nhiều lần lặp nên danh sách này vẫn cần xác minh.")
);
