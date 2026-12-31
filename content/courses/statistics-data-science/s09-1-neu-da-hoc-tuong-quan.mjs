import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The lab manager wants to offer a safety briefing to everyone after seeing that participants make fewer mistakes. An instructor points out that experienced users are also the ones who sign up most often. You will define the effect the manager wants, distinguish it from the observed gap and simulate what random assignment could have changed.","Quản lý phòng muốn mời mọi người dự buổi hướng dẫn an toàn sau khi thấy người tham dự mắc ít lỗi hơn. Người hướng dẫn lưu ý rằng khách nhiều kinh nghiệm cũng hay đăng ký nhất. Bạn sẽ xác định hiệu ứng quản lý muốn biết, phân biệt nó với chênh lệch quan sát và mô phỏng điều có thể thay đổi nếu chia ngẫu nhiên."],
  noiDung: [
    h("Two versions of one afternoon",
      "Hai phiên bản của cùng một buổi chiều"),
    p("Imagine that a visitor completes a difficult experiment after attending a briefing. The instructor records five error points. To know what the briefing did for this person, you would need to replay the same afternoon with the same equipment and visitor, changing only whether the visitor attended.",
      "Bạn hình dung một khách hoàn tất thí nghiệm khó sau khi dự buổi hướng dẫn. Người hướng dẫn ghi năm điểm lỗi. Muốn biết buổi hướng dẫn đã tác động gì tới người này, bạn phải diễn lại cùng buổi chiều với đúng thiết bị và người ấy, chỉ thay đổi việc họ có tham dự không."),
    p("The Neyman–Rubin framework of <strong>potential outcomes</strong> gives us a way to describe those two afternoons. Our visitor scored five after attending and might have scored six without the briefing. We write Y(1) for the score with attendance and Y(0) for the score without it, with Y denoting error points and the number in parentheses identifying the condition.",
      "Cách kể hai phiên bản của cùng một buổi chiều là khung <strong>kết cục tiềm năng</strong> (potential outcomes) Neyman–Rubin. Chẳng hạn, người vừa dự hướng dẫn được năm điểm, còn nếu vắng thì có thể đã nhận sáu điểm. Ta viết Y(1) cho điểm khi tham dự và Y(0) cho điểm khi vắng, trong đó Y là điểm lỗi và số trong ngoặc đánh dấu điều kiện."),
    p("If the replay really gave six points, training would have changed this visitor’s score by five minus six, or minus one. A second attempt tomorrow would also reflect what the visitor learned today. How could we recover the score from that first afternoon once the visitor had chosen to attend?",
      "Nếu lần diễn lại thật sự cho sáu điểm thì hiệu ứng của buổi hướng dẫn với người này là năm trừ sáu, tức âm một điểm. Nhưng lần sau làm lại, khách đã biết cách dùng thiết bị, nên điểm mới còn phản ánh kinh nghiệm vừa có. Làm sao tìm được điểm của buổi chiều đầu tiên nếu người ấy đã chọn tham dự?"),
    p("The missing score is the counterfactual. In 1986 Paul Holland called this missing half of the comparison the <strong>fundamental problem of causal inference</strong>. Other visitors can help estimate the missing average if we can explain why they make a credible comparison group.",
      "Điểm không thấy được ấy gọi là kết cục phản thực (counterfactual). Năm 1986, Paul Holland gọi việc thiếu mất một nửa phép so là <strong>vấn đề nền tảng của suy luận nhân quả</strong> (fundamental problem of causal inference). Bạn chỉ có thể dùng kết quả của người khác để ước lượng trung bình bị thiếu khi giải thích được vì sao họ là nhóm so sánh đáng tin."),
    soDo(`A[One visitor] --> B[Attend and observe five]
  A --> C[Skip and imagine six]
  B --> D[Difference in scores]
  C --> D`,
      `A[Một khách] --> B[Tham dự và thấy năm điểm]
  A --> C[Vắng và hình dung sáu điểm]
  B --> D[Chênh lệch điểm]
  C --> D`),
    h("Which people does the manager mean?",
      "Quản lý muốn biết về những ai?"),
    p("Imagine three visitors whose briefings would reduce scores by zero, one and two points respectively. The average change across all three is minus one point. If only the last visitor attended, the average effect among participants would be minus two points.",
      "Bạn thử hình dung ba khách được hướng dẫn sẽ giảm lần lượt không, một và hai điểm. Thay đổi trung bình trên cả ba là âm một điểm. Nếu chỉ khách cuối tham dự, hiệu ứng trung bình trong số người tham dự là âm hai điểm."),
    p("The <strong>average treatment effect</strong> (ATE) averages Y(1) minus Y(0) across the target population. It answers the question of what would happen if everyone received the briefing compared with nobody receiving it. The population must be named, since a different mix of visitors can change the answer.",
      "<strong>Hiệu ứng điều trị trung bình</strong> (average treatment effect, ATE) lấy trung bình Y(1) trừ Y(0) trên tổng thể mục tiêu. Nó trả lời chuyện gì xảy ra nếu mọi người đều được hướng dẫn so với khi không ai được hướng dẫn. Bạn phải nêu rõ tổng thể vì thành phần khách khác đi có thể làm đáp án thay đổi."),
    p("The <strong>average treatment effect on the treated</strong> (ATT) averages that same difference only among those who actually attended. It is useful for evaluating an existing voluntary program. Extending the program to people who currently skip it would require information about those people too.",
      "<strong>Hiệu ứng trung bình trên người đã nhận can thiệp</strong> (average treatment effect on the treated, ATT) lấy trung bình cùng chênh lệch ấy chỉ trên người thực sự tham dự. Nó hữu ích khi đánh giá chương trình tự nguyện hiện tại. Muốn mở rộng chương trình tới người đang bỏ qua, bạn còn cần thông tin về những người ấy."),
    p('Find the only attendee on the bottom row.', 'Tìm người duy nhất tham dự ở hàng cuối.'),
    hinh(thuoc([-3, 1], ['Score change', 'Thay đổi điểm'], [[['Guest 1', 'Khách 1'], 0], [['Guest 2', 'Khách 2'], -1], [['Guest 3', 'Khách 3'], -2]], -1),
      'Illustrative individual effects with the population mean dashed.', 'Minh hoạ hiệu ứng từng người, vạch đứt ở trung bình cả nhóm.'),
    p('The attendee improves twice as much as the average.', 'Người tham dự cải thiện gấp đôi trung bình chung.'),
    p("In this example the manager may want to offer the briefing rather than require attendance. An offer can have a smaller effect than attendance if many people decline it. Define exactly what action the team could take before choosing an effect to estimate.",
      "Trong ví dụ này, quản lý có thể muốn mời tham dự thay vì bắt buộc. Lời mời có thể tác động ít hơn việc tham dự nếu nhiều người từ chối. Bạn cần xác định hành động đội có thể thực hiện trước khi chọn hiệu ứng để ước lượng."),
    h("What the records reveal",
      "Bản ghi cho biết gì?"),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["includes training.csv. The trained flag records attendance after voluntary registration, semesters measures previous lab experience and risky_work indicates a high-risk task. The outcome error_score records points after the decision.","có tệp training.csv. Cờ trained ghi việc tham dự sau khi tự đăng ký, semesters đo kinh nghiệm trước đây và risky_work đánh dấu công việc rủi ro cao. Kết quả error_score ghi điểm lỗi sau quyết định."][i])),
    chay(`import pandas as pd
d = pd.read_csv("training.csv")
g = d.groupby("trained")[["semesters", "risky_work", "error_score"]]
print(g.mean().round(3).to_string())
print(round(float(g.mean()["error_score"].diff().iloc[1]), 3))`,
      `         semesters  risky_work  error_score
trained\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
0            1.904       0.241        7.513
1            3.209       0.336        5.318
-2.195`, 'python'),
    p("The first two lines import pandas and open the file. The grouping line selects the two background characteristics and the outcome for each attendance group. The first print gives their means, and the last line subtracts the mean for group zero from the mean for group one.",
      "Hai dòng đầu nạp pandas và mở tệp. Dòng nhóm chọn hai đặc điểm nền và kết quả cho từng nhóm tham dự. Dòng in đầu cho trung bình của chúng, còn dòng cuối lấy trung bình nhóm một trừ trung bình nhóm không."),
    p("Participants score 5.318 on average compared with 7.513 for others. They also have about 1.3 more semesters of experience and a higher share of risky tasks. Both differences could matter for mistakes, and their influences may point in opposite directions.",
      "Người tham dự đạt trung bình 5,318 so với 7,513 ở những người khác. Họ cũng có kinh nghiệm nhiều hơn khoảng 1,3 học kỳ và tỷ lệ làm việc rủi ro cao lớn hơn. Cả hai khác biệt đều có thể ảnh hưởng đến lỗi và tác động của chúng có thể ngược chiều nhau."),
    p("A useful question is what the participants would have scored without training. The other group’s average of 7.513 would be a good substitute only if the groups were comparable for that outcome. The experience gap makes that claim difficult to defend.",
      "Câu hỏi hữu ích là người tham dự sẽ đạt bao nhiêu điểm nếu thiếu hướng dẫn. Trung bình 7,513 của nhóm kia chỉ thay thế tốt khi hai nhóm tương đương về kết quả ấy. Chênh lệch kinh nghiệm khiến nhận định đó khó bảo vệ."),
    p("For a review of association and causation, follow the Machine Learning lesson 2.3 below. Here the missing score gives us a precise way to say what the association leaves unresolved. We can now design a comparison that targets the missing average.",
      "Để ôn quan hệ giữa tương quan và nhân quả, bạn xem bài 2.3 của khoá Machine Learning ở cuối bài. Ở đây điểm bị thiếu cho ta cách diễn đạt chính xác phần mà tương quan còn bỏ ngỏ. Giờ ta có thể thiết kế phép so nhắm đến trung bình bị thiếu ấy."),
    h("What a random deal changes",
      "Chia ngẫu nhiên thay đổi điều gì?"),
    p("Imagine shuffling the attendance cards among the same three thousand visitors. Every person now has the same chance of being assigned training, regardless of experience or task. Across repeated shuffles the two groups would have similar distributions of both measured and unmeasured background factors on average.",
      "Bạn hình dung xáo các thẻ tham dự giữa cùng ba nghìn khách. Giờ mỗi người có cơ hội được hướng dẫn như nhau bất kể kinh nghiệm hay công việc. Qua nhiều lần xáo, hai nhóm sẽ có phân bố trung bình tương tự về cả yếu tố nền đã đo và chưa đo."),
    p("That property is called <strong>exchangeability</strong>. Under a fair assignment, the average outcome of the control group can stand in for the missing average without treatment in the other group. Random variation can still leave a gap in one particular trial, which is why we report uncertainty.",
      "Tính chất ấy gọi là <strong>khả năng hoán đổi</strong> (exchangeability). Khi chia công bằng, kết quả trung bình của nhóm đối chứng có thể thay cho trung bình bị thiếu nếu nhóm kia không nhận can thiệp. Dao động ngẫu nhiên vẫn có thể tạo chênh lệch trong một đợt cụ thể, vì vậy ta cần báo cáo độ bất định."),
    p("A five-minute briefing at one desk and an hour-long session at another could hide two different interventions under the same trained flag. Consistency requires the recorded outcome to correspond to the intervention actually specified and received. If attendees share notes, others may benefit too, violating no interference. The requirements about treatment versions and spillovers are commonly grouped under the name SUTVA.",
      "Nếu một quầy hướng dẫn năm phút còn quầy kia hướng dẫn một giờ, nhãn trained bằng một có thể che hai can thiệp khác nhau. Giả định nhất quán (consistency) đòi hỏi điểm quan sát tương ứng với đúng can thiệp đã mô tả. Nếu khách truyền ghi chú cho nhau, người vắng cũng có thể được lợi, vi phạm giả định không ảnh hưởng lan (no interference). Hai yêu cầu về phiên bản can thiệp và ảnh hưởng giữa người dùng thường được gói trong tên SUTVA."),
    loi("A manager treats the raw difference as the effect because the file has thousands of rows. More observations can make the average gap very precise while leaving the experience imbalance intact. Check how people entered each group before describing a change as causal.",
      "Có quản lý coi chênh lệch thô là hiệu ứng vì tệp có hàng nghìn dòng. Thêm quan sát có thể khiến chênh lệch trung bình rất chính xác mà vẫn giữ nguyên mức lệch kinh nghiệm. Bạn cần kiểm cách người dùng vào mỗi nhóm trước khi mô tả thay đổi bằng lời nhân quả.")
  ],
  may: true,
  phut: 25,
  viec: [
    ["Keep the table d from the example. Build a toy replay in which training lowers each score by exactly one point, using the observed score plus the attendance flag as the baseline.","Giữ bảng d từ ví dụ. Dựng lần diễn lại đơn giản trong đó hướng dẫn giảm đúng một điểm cho mỗi người, dùng điểm quan sát cộng cờ tham dự làm mốc nền."],
    ["Calculate the observed group difference in that replay and then shuffle the attendance flags while preserving the group sizes. Recompute the scores and compare the new gap with the average individual effect.","Tính chênh lệch nhóm quan sát trong lần diễn lại rồi xáo cờ tham dự mà vẫn giữ cỡ nhóm. Tính lại điểm và so chênh lệch mới với hiệu ứng cá nhân trung bình."],
    ["Explain why the replay is a demonstration rather than a way to discover the missing scores. Write down what you would need to learn before recommending a universal program.","Giải thích vì sao lần diễn lại chỉ minh hoạ cơ chế chứ không tìm ra được các điểm bị thiếu. Ghi những điều bạn cần tìm hiểu trước khi đề xuất chương trình cho mọi người."]
  ],
  giai: [
    chay(`import numpy as np
rng = np.random.default_rng(91)
base = d.error_score + d.trained
for t in [d.trained, rng.permutation(d.trained)]:
    y = base - t
    print(round(float(y[t == 1].mean() - y[t == 0].mean()), 3))
print(round(float((base - 1 - base).mean()), 3))`,
      `-2.195
-1.078
-1.0`, 'python'),
    p("The first two lines load NumPy and start a repeatable shuffle. Adding the flag to the score creates a hypothetical untreated baseline. The loop first uses the original assignments and then a permutation of those same flags.",
      "Hai dòng đầu nạp NumPy và khởi tạo phép xáo lặp lại được. Cộng cờ vào điểm tạo mốc giả định khi chưa được hướng dẫn. Vòng lặp dùng cách chia ban đầu rồi dùng một hoán vị của chính các cờ ấy."),
    p("Subtracting the current flag produces the outcome in each scenario. The print compares the two group means, and the final line averages the differences between the two potential scores for all visitors. That last calculation gives minus one because we built the effect into the replay.",
      "Trừ cờ hiện tại cho kết quả từng tình huống. Dòng in so hai trung bình nhóm, còn dòng cuối lấy trung bình chênh lệch giữa hai điểm tiềm năng của mọi khách. Phép tính cuối cho âm một vì ta đã cài hiệu ứng vào lần diễn lại."),
    p("The original gap is minus 2.195 and the shuffled gap is minus 1.078. A single shuffle still leaves some chance imbalance. The generator subtracts one point before rounding and clipping, so the replay simplifies the original mechanism by imposing exactly one point on every row.",
      "Chênh lệch ban đầu là âm 2,195 và chênh lệch sau xáo là âm 1,078. Một lần xáo vẫn có thể lệch do may rủi. Bộ sinh trừ một điểm trước khi làm tròn và chặn điểm, nên lần diễn lại đơn giản hoá cơ chế gốc bằng cách áp đúng một điểm cho mỗi hàng."),
    p('Compare distances to the imposed effect.', 'So khoảng cách tới hiệu ứng đã đặt.'),
    hinh(thuoc([-2.5, 0], ['Error gap', 'Chênh điểm lỗi'], [[['Original', 'Ban đầu'], -2.195], [['Shuffled', 'Đã xáo'], -1.078]], -1),
      'Two group gaps in the replay with a fixed effect of −1.', 'Hai chênh lệch nhóm khi diễn lại với hiệu ứng cố định −1.'),
    p('Shuffling brings the comparison closer this time.', 'Lần này xáo thẻ đưa phép so tới gần đáp án hơn.'),
    p("I would ask whether experience and task type explain who signs up, and whether motivation or supervision also affects attendance and mistakes. The replay assumes the effect we want to learn. It helps us understand the comparison but supplies no independent evidence about its size.",
      "Tôi sẽ hỏi liệu kinh nghiệm và loại công việc có giải thích ai đăng ký không, và liệu động lực hay giám sát cũng ảnh hưởng tới tham dự và lỗi không. Lần diễn lại giả định chính hiệu ứng ta muốn tìm hiểu. Nó giúp ta hiểu phép so nhưng chưa cung cấp bằng chứng độc lập về độ lớn.")
  ],
  tuKiem: [
    [["Which score is missing for someone who attended?","Điểm nào bị thiếu với người đã tham dự?"],["The score they would have received without attending is missing. Their recorded score supplies the other half of the comparison.","Điểm họ sẽ nhận nếu không tham dự bị thiếu. Điểm đã ghi cung cấp nửa kia của phép so."]],
    [["Can ATE and ATT differ?","ATE và ATT có thể khác nhau không?"],["People who choose training may benefit more or less than other people. The two averages then give different weights to those benefits.","Người chọn tham dự có thể hưởng lợi nhiều hơn hoặc ít hơn người khác. Hai trung bình khi ấy đặt trọng lượng khác nhau lên các lợi ích đó."]],
    [["Why does randomization help?","Vì sao chia ngẫu nhiên giúp ích?"],["It breaks systematic links between assignment and background characteristics in expectation. That makes the other group a credible source of information about missing average outcomes.","Về kỳ vọng, nó phá liên hệ có hệ thống giữa cách chia và đặc điểm nền. Nhờ vậy nhóm kia trở thành nguồn thông tin đáng tin về kết quả trung bình bị thiếu."]],
    [["Why might an invitation have a smaller effect?","Vì sao lời mời có thể tác động ít hơn?"],["Some invited visitors may skip the briefing. Comparing invitations measures the impact of offering the program under that pattern of attendance.","Một số người được mời có thể bỏ qua buổi hướng dẫn. So theo lời mời đo ảnh hưởng của việc đề nghị chương trình với mức tham dự như vậy."]]
  ],
  phongVan: [
    [["What is wrong with reporting a two-point reduction here?","Báo cáo giảm hai điểm ở đây có vấn đề gì?"],["“I can report that participants scored about two points lower. To call that a reduction caused by training I would need to explain how we accounted for the differences in experience and task risk.”","“Em có thể báo người tham dự đạt điểm thấp hơn khoảng hai điểm. Muốn gọi đó là mức giảm do hướng dẫn, em cần giải thích cách xử lý khác biệt về kinh nghiệm và rủi ro công việc.”"]],
    [["How would you design a follow-up study?","Bạn thiết kế nghiên cứu tiếp theo thế nào?"],["“I would define a consistent briefing and randomly offer it among eligible visitors if that is acceptable. I would report the effect of the offer first and track attendance so we can understand what people actually received.”","“Em sẽ xác định buổi hướng dẫn thống nhất rồi mời ngẫu nhiên trong số khách đủ điều kiện nếu cách ấy được chấp nhận. Em báo hiệu ứng của lời mời trước và theo dõi việc tham dự để hiểu người dùng thực sự nhận được gì.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-9-2-dag', "9.2 — Causal diagrams (DAGs): confounders, colliders and what to control for", "9.2 — Sơ đồ nhân quả (DAG): biến gây nhiễu, biến va chạm và nên kiểm soát gì"),
  lien: [
    link("machine-learning", "ml-2-3-tuong-quan", "Correlation and causation", "Tương quan và nhân quả"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas")
  ],
});
