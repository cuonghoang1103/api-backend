import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export const lesson = bai({
  lead: ["The safety team cannot assign briefings at random, but it has three ideas. It could introduce the program in one group first, use a qualification cutoff or send invitations when seats become available. You will examine what each rule lets you learn and build a small rehearsal that exposes the assumptions behind all three.","Đội an toàn không thể chia ngẫu nhiên buổi hướng dẫn nhưng có ba ý tưởng. Họ có thể triển khai trước ở một nhóm, dùng ngưỡng đủ điều kiện hoặc gửi lời mời khi còn chỗ. Bạn sẽ xem mỗi quy tắc cho phép học được gì rồi dựng lần tập nhỏ để thấy các giả định đằng sau cả ba."],
  noiDung: [
    h("Look for a comparison created by the policy",
      "Tìm phép so do chính sách tạo ra"),
    p("A <strong>quasi-experiment</strong> uses a change in policy or circumstances to create a comparison that resembles part of a randomized experiment. The useful question is why some people received a different opportunity. The answer determines which people you can compare and which effect you can estimate.",
      "<strong>Bán thí nghiệm</strong> (quasi-experiment) dùng thay đổi chính sách hoặc hoàn cảnh để tạo phép so giống một phần thí nghiệm ngẫu nhiên. Câu hỏi hữu ích là vì sao một số người nhận cơ hội khác đi. Đáp án quyết định bạn có thể so những ai và ước lượng hiệu ứng nào."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains training.csv with voluntary attendance and one score per visitor. It lacks a second measurement, a qualifying score and an invitation record. We will add hypothetical rules to the existing rows and label the resulting outcomes as simulations.","có tệp training.csv với việc tham dự tự nguyện và một điểm cho mỗi khách. Tệp thiếu phép đo thứ hai, điểm xét điều kiện và bản ghi lời mời. Ta sẽ thêm quy tắc giả định vào các hàng hiện có rồi ghi rõ kết quả là mô phỏng."][i])),
    p("The original generator reduces error points by one before rounding and clipping. To give the policy examples a common starting point, we will add the attendance flag back to the observed score and impose an exact one-point reduction in the new scenarios. This is a convenient baseline for practice, with no claim that it recovers the missing historical outcome.",
      "Bộ sinh gốc giảm một điểm lỗi trước khi làm tròn và chặn điểm. Để các ví dụ chính sách có cùng điểm xuất phát, ta cộng cờ tham dự vào điểm quan sát rồi áp mức giảm đúng một điểm trong tình huống mới. Đây là mốc thuận tiện để tập, chưa thể khôi phục kết quả lịch sử bị thiếu."),
    soDo(`A[Policy rule] --> B[Different start dates]
  A --> C[Qualification cutoff]
  A --> D[Invitation]
  B --> E[Compare changes]
  C --> F[Compare near cutoff]
  D --> G[Compare response to offer]`,
      `A[Quy tắc chính sách] --> B[Khác ngày bắt đầu]
  A --> C[Ngưỡng đủ điều kiện]
  A --> D[Lời mời]
  B --> E[So mức thay đổi]
  C --> F[So gần ngưỡng]
  D --> G[So phản ứng với lời mời]`),
    h("When one group starts first",
      "Khi một nhóm bắt đầu trước"),
    p("Imagine two rooms averaging eight and six error points. A general equipment upgrade reduces errors by half a point in both rooms, and a new briefing reduces errors by one more point in the first room. Afterward the scores are 6.5 and 5.5, leaving a gap of one point even though the first room benefited.",
      "Bạn hình dung hai phòng có trung bình tám và sáu điểm lỗi. Nâng cấp thiết bị chung giảm nửa điểm ở cả hai phòng, còn hướng dẫn mới giảm thêm một điểm ở phòng đầu. Sau đó điểm là 6,5 và 5,5, vẫn lệch một điểm dù phòng đầu đã hưởng lợi."),
    p("<strong>Difference-in-differences</strong> (DiD) subtracts the comparison group’s change from the treated group’s change. The first room changed by minus 1.5 and the second by minus 0.5, so the difference in changes is minus one. The original gap drops out because each room is compared with its own earlier score.",
      "<strong>Sai khác kép</strong> (difference-in-differences, DiD) lấy thay đổi của nhóm nhận can thiệp trừ thay đổi của nhóm so sánh. Phòng đầu thay đổi âm 1,5 và phòng sau âm 0,5, nên chênh lệch giữa các thay đổi là âm một. Khoảng cách ban đầu mất đi vì mỗi phòng được so với điểm trước đây của chính mình."),
    p("The key assumption is <strong>parallel trends</strong>. Without the briefing, average changes would have been the same across groups. Earlier measurements can reveal different trends before launch, but agreement in the past cannot guarantee that a later shock affects both groups equally.",
      "Giả định quan trọng là <strong>xu hướng song song</strong> (parallel trends). Nếu thiếu buổi hướng dẫn, thay đổi trung bình sẽ giống nhau giữa các nhóm. Phép đo trước đây có thể phát hiện xu hướng khác nhau trước khi triển khai, nhưng quá khứ giống nhau chưa bảo đảm biến cố sau đó ảnh hưởng đều lên hai nhóm."),
    p("Card and Krueger’s 1994 minimum wage study compared changes in fast-food employment in New Jersey and neighboring Pennsylvania after a policy change in New Jersey. The comparison relied on what the neighboring state could tell us about employment without the increase. That is the same role the second room plays here.",
      "Nghiên cứu lương tối thiểu của Card và Krueger năm 1994 so thay đổi việc làm ở các cửa hàng thức ăn nhanh tại New Jersey và bang lân cận Pennsylvania sau thay đổi chính sách tại New Jersey. Phép so dựa vào điều bang bên cạnh có thể cho biết về việc làm nếu thiếu lần tăng lương. Đó cũng là vai trò của phòng thứ hai ở đây."),
    chay(`import pandas as pd
d = pd.read_csv("training.csv")
base = d.error_score + d.trained
group = d.semesters >= 3
print(d.groupby(group).error_score.mean().round(3).to_list())
before = base + .4
after = base - group.astype(int)
for y in [before, after, after - before]:
    print(y.groupby(group).mean().round(3).to_list())
print(round(float((after - before).groupby(group).mean().diff().iloc[1]), 3))`,
      `[8.313, 4.7]
[8.995, 5.716]
[8.595, 4.316]
[-0.4, -1.4]
-1.0`, 'python'),
    p("The first lines load the table and construct the baseline. The group flag selects people with at least three semesters, and the first print shows the original scores for less and more experienced visitors. The gap is already large before we introduce our hypothetical policy.",
      "Các dòng đầu đọc bảng và dựng mốc nền. Cờ nhóm chọn người có ít nhất ba học kỳ, còn dòng in đầu cho điểm gốc của khách ít và nhiều kinh nghiệm. Khoảng cách đã lớn trước khi ta đưa chính sách giả định vào."),
    p("The next lines create a before score and an after score with a shared decline of 0.4 and an extra point of improvement for the experienced group. The loop prints before, after and change in that order. The final line subtracts the first group’s average change from the second’s, recovering minus one.",
      "Các dòng tiếp theo tạo điểm trước và sau với mức giảm chung 0,4 cùng một điểm cải thiện thêm cho nhóm có kinh nghiệm. Vòng lặp in trước, sau và thay đổi theo thứ tự đó. Dòng cuối lấy thay đổi trung bình nhóm sau trừ nhóm đầu, thu lại âm một."),
    loi("A team compares the two groups only after the rollout because the earlier records take work to retrieve. It would credit the briefing with a gap of more than four points in this rehearsal. Retrieve the earlier outcomes and investigate changes in staffing or equipment that affected only one group.",
      "Có đội chỉ so hai nhóm sau khi triển khai vì tìm hồ sơ cũ tốn công. Trong lần tập này họ sẽ tính cả chênh lệch hơn bốn điểm cho buổi hướng dẫn. Bạn cần lấy kết quả trước đó và điều tra thay đổi nhân sự hay thiết bị chỉ ảnh hưởng một nhóm."),
    h("When a score determines access",
      "Khi điểm thi quyết định quyền tham dự"),
    p("Suppose an exam score of seventy qualifies a visitor for extra instruction. Someone scoring 69.9 may resemble someone scoring 70.1 much more closely than a visitor scoring ninety. A sudden difference in outcomes right at seventy could reveal the effect of the rule.",
      "Giả sử điểm thi bảy mươi cho phép khách được hướng dẫn thêm. Người đạt 69,9 có thể giống người đạt 70,1 hơn nhiều so với người đạt chín mươi. Kết quả thay đổi đột ngột ngay tại bảy mươi có thể bộc lộ tác động của quy tắc."),
    p("<strong>Regression discontinuity</strong> (RD) estimates the jump at a threshold by comparing the trends on either side. If every qualifying visitor attends and nobody else does, the jump can estimate the local effect of attendance. The result concerns visitors near the threshold, where the comparison is most credible.",
      "<strong>Hồi quy gián đoạn</strong> (regression discontinuity, RD) ước lượng bước nhảy tại ngưỡng bằng cách so xu hướng hai bên. Nếu mọi khách đủ điều kiện đều tham dự và không ai khác tham dự, bước nhảy có thể ước lượng hiệu ứng cục bộ của việc tham dự. Kết quả nói về khách gần ngưỡng, nơi phép so đáng tin nhất."),
    p("The underlying outcome without training must change smoothly through the cutoff. Check for people manipulating scores, other benefits starting at the same point and abrupt changes in background characteristics. Try several widths around the threshold, since distant observations can pull a fitted line away from the local pattern.",
      "Kết quả nền khi thiếu hướng dẫn phải thay đổi trơn tru qua ngưỡng. Bạn cần kiểm xem có ai điều chỉnh điểm để vượt ngưỡng, có quyền lợi khác bắt đầu cùng mốc hay đặc điểm nền thay đổi đột ngột không. Thử vài độ rộng quanh ngưỡng vì quan sát xa có thể kéo đường khớp lệch khỏi xu hướng cục bộ."),
    h("When an invitation changes attendance",
      "Khi lời mời thay đổi việc tham dự"),
    p("Imagine that a reminder leads four extra people out of ten to attend. If the average score among everyone offered the reminder drops by 0.4 points relative to those without it, dividing that change by the extra attendance share gives minus one point per additional attendee.",
      "Bạn hình dung lời nhắc khiến thêm bốn trong mười người tham dự. Nếu điểm trung bình của mọi người được nhắc giảm 0,4 điểm so với nhóm không được nhắc, chia thay đổi ấy cho phần tham dự tăng thêm sẽ cho âm một điểm trên mỗi người tham dự thêm."),
    p("An <strong>instrumental variable</strong> (IV) is a source of variation that changes the chance of treatment while offering a credible comparison across its values. The invitation needs to affect attendance and be independent of the potential outcomes, possibly after accounting for background conditions. The <strong>exclusion restriction</strong> says that it affects errors only through attendance.",
      "<strong>Biến công cụ</strong> (instrumental variable, IV) là nguồn dao động làm thay đổi cơ hội nhận can thiệp đồng thời tạo phép so đáng tin giữa các giá trị của nó. Lời mời cần ảnh hưởng tới tham dự và độc lập với kết cục tiềm năng, có thể sau khi tính đến điều kiện nền. <strong>Giả định loại trừ</strong> (exclusion restriction) yêu cầu lời mời chỉ ảnh hưởng đến lỗi thông qua tham dự."),
    p("A reminder containing safety advice could itself reduce errors and break that restriction. If nobody is discouraged from attending by the invitation, the ratio can estimate the average effect for people who attend because of it. These people are called <strong>compliers</strong>.",
      "Lời nhắc chứa lời khuyên an toàn có thể tự giảm lỗi và phá vỡ điều kiện ấy. Nếu lời mời không khiến ai từ bỏ tham dự, tỷ số có thể ước lượng hiệu ứng trung bình cho những người tham dự nhờ lời mời. Những người này gọi là nhóm tuân theo lời mời (compliers)."),
    p("The 2021 Nobel Memorial Prize in Economic Sciences recognized Card for empirical contributions to labor economics and Angrist and Imbens for methodological contributions to causal analysis. One practical lesson is to identify whose behavior a policy changes before applying an estimate to everyone.",
      "Giải Nobel Kinh tế năm 2021 ghi nhận Card về đóng góp thực nghiệm cho kinh tế lao động và Angrist cùng Imbens về đóng góp phương pháp cho phân tích nhân quả. Bài học thực tế là xác định chính sách thay đổi hành vi của ai trước khi áp ước lượng cho mọi người.")
  ],
  may: true,
  phut: 40,
  viec: [
    ["Keep d and base from the first example. Simulate a qualifying score centered at zero and fit a straight line to the outcome on each side. Read the two predicted scores at zero and calculate the jump.","Giữ d và base từ ví dụ đầu. Mô phỏng điểm xét điều kiện có tâm ở số không rồi khớp đường thẳng cho kết quả ở mỗi bên. Đọc hai điểm dự đoán tại không và tính bước nhảy."],
    ["Use even account numbers as a hypothetical invitation rule. Let invited people with at least two semesters attend and compare attendance and errors across invitation groups. Divide the outcome gap by the attendance gap.","Dùng mã tài khoản chẵn làm quy tắc mời giả định. Cho người được mời có ít nhất hai học kỳ tham dự rồi so việc tham dự và lỗi giữa hai nhóm lời mời. Chia chênh lệch kết quả cho chênh lệch tham dự."],
    ["Compare all three estimates with the one-point change you imposed. Explain why account parity and a smooth simulated exam score need further investigation in a real study.","So cả ba ước lượng với thay đổi một điểm bạn đã đặt. Giải thích vì sao tính chẵn lẻ của mã tài khoản và điểm thi mô phỏng trơn tru cần được điều tra thêm trong nghiên cứu thật."]
  ],
  giai: [
    chay(`import numpy as np
score = np.linspace(-1, 1, len(d))
eligible = score >= 0
y = 7 - score - eligible.astype(int)
for side in [~eligible, eligible]:
    print(np.polyfit(score[side], y[side], 1).round(3))
offer = d.user_id % 2 == 0
take = offer & (d.semesters >= 2)
outcome = base - take.astype(int)
def gap(v):
    return v[offer].mean() - v[~offer].mean()
print(round(float(gap(take)), 3), round(float(gap(outcome)), 3))
print(round(float(gap(outcome) / gap(take)), 3))`,
      `[-1.  7.]
[-1.  6.]
0.659 -0.636
-0.965`, 'python'),
    p("The first lines import NumPy and spread scores evenly from minus one to one. Eligibility begins at zero, and the outcome falls smoothly with score plus an extra point for eligibility. The loop fits a line on each side and prints its slope followed by its intercept.",
      "Các dòng đầu nạp NumPy và trải điểm đều từ âm một đến một. Điều kiện bắt đầu ở không, kết quả giảm đều theo điểm và giảm thêm một điểm khi đủ điều kiện. Vòng lặp khớp đường thẳng mỗi bên rồi in độ dốc và tung độ gốc."),
    p("Both slopes are minus one, and the intercepts at zero are seven and six. The jump is therefore minus one. The simulation builds in smoothness, while real exam data would require checks near the threshold and an uncertainty estimate.",
      "Cả hai độ dốc đều âm một, còn tung độ tại không là bảy và sáu. Bước nhảy vì thế là âm một. Mô phỏng đã cài tính trơn tru, còn dữ liệu thi thật cần phép kiểm gần ngưỡng và ước lượng độ bất định."),
    p("The offer flag tests account parity and the take flag requires both an offer and sufficient experience. The function subtracts the uninvited mean from the invited mean. The prints give the attendance gap of 0.659, the error gap of minus 0.636 and their ratio of minus 0.965.",
      "Cờ offer kiểm tính chẵn lẻ của tài khoản, còn take yêu cầu cả lời mời và đủ kinh nghiệm. Hàm lấy trung bình người được mời trừ trung bình người không được mời. Các dòng in cho chênh lệch tham dự 0,659, chênh lệch lỗi âm 0,636 và tỷ số âm 0,965."),
    p("The ratio differs slightly from minus one because the invitation groups differ by chance in their baseline scores. In practice I would investigate how account numbers were issued and whether the invitation contained advice. A very small attendance gap would also make the ratio unstable.",
      "Tỷ số hơi khác âm một vì hai nhóm lời mời tình cờ khác nhau về điểm nền. Trong thực tế tôi sẽ điều tra cách cấp mã tài khoản và liệu lời mời có chứa lời khuyên không. Chênh lệch tham dự rất nhỏ cũng khiến tỷ số thiếu ổn định.")
  ],
  tuKiem: [
    [["What does parallel trends mean?","Xu hướng song song nghĩa là gì?"],["It concerns changes the groups would have experienced without the intervention. Their initial levels can be quite different.","Nó nói về thay đổi mà hai nhóm sẽ trải qua nếu thiếu can thiệp. Mức ban đầu của họ có thể rất khác nhau."]],
    [["Which visitors does the cutoff comparison describe?","Phép so theo ngưỡng mô tả khách nào?"],["It describes people near the qualification boundary. Extending the result to people far away requires additional assumptions.","Nó mô tả người gần ranh giới đủ điều kiện. Mở rộng kết quả cho người ở xa cần thêm giả định."]],
    [["Why can an informative invitation break the IV design?","Vì sao lời mời có thông tin có thể phá thiết kế IV?"],["The message could prevent mistakes even among people who skip training. That creates a route from the invitation to errors outside attendance.","Thông điệp có thể ngăn lỗi ngay cả ở người bỏ qua hướng dẫn. Điều ấy tạo đường đi từ lời mời tới lỗi ngoài việc tham dự."]],
    [["Why divide by the attendance gap?","Vì sao chia cho chênh lệch tham dự?"],["It measures how much the invitation changed treatment uptake. Scaling the outcome difference by that change isolates the effect per induced attendee under the stated assumptions.","Chênh lệch ấy đo mức lời mời thay đổi việc nhận can thiệp. Chia chênh lệch kết quả cho thay đổi đó cho hiệu ứng trên mỗi người tham dự thêm theo các giả định đã nêu."]]
  ],
  phongVan: [
    [["Which design would you choose for a gradual rollout?","Bạn chọn thiết kế nào khi triển khai dần?"],["“I would start with changes across early and late groups and check their earlier trends. I would also ask whether another change reached the early group at the same time, because that could explain the difference.”","“Em sẽ bắt đầu bằng thay đổi giữa nhóm sớm và muộn rồi kiểm xu hướng trước đó. Em còn hỏi liệu có thay đổi khác đến với nhóm sớm cùng lúc không vì điều ấy có thể giải thích chênh lệch.”"]],
    [["How would you defend an instrument?","Bạn bảo vệ một biến công cụ thế nào?"],["“I would explain how the offer was assigned, show that it changed attendance and investigate every plausible route from the offer to errors. Then I would limit the conclusion to the people whose attendance changed because of it.”","“Em sẽ giải thích cách chia lời mời, cho thấy nó làm thay đổi tham dự rồi điều tra mọi đường hợp lý từ lời mời đến lỗi. Sau đó em giới hạn kết luận vào người thay đổi việc tham dự vì lời mời ấy.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-9-5-dowhy', "9.5 — Doing it in Python with DoWhy, and running refutation tests", "9.5 — Làm bằng Python với DoWhy, và chạy các phép bác bỏ"),
  lien: [
    link("machine-learning", "ml-2-3-tuong-quan", "Correlation and causation", "Tương quan và nhân quả"),
    link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")
  ],
});
