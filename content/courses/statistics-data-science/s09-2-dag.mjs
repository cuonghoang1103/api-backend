import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo, thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The safety team offers you a spreadsheet with twenty columns and asks you to adjust for all of them. One column records whether an instructor reviewed the visitor’s work after the briefing. You suspect that adding it could make the result worse. You will draw the proposed causes, choose a defensible adjustment set and see how much the answer changes.","Đội an toàn đưa bạn bảng tính hai mươi cột và đề nghị điều chỉnh theo tất cả. Một cột ghi việc người hướng dẫn có xem lại thao tác của khách sau buổi hướng dẫn không. Bạn nghi rằng thêm cột ấy có thể khiến kết quả tệ đi. Bạn sẽ vẽ các nguyên nhân giả định, chọn tập điều chỉnh có căn cứ rồi xem đáp án thay đổi bao nhiêu."],
  noiDung: [
    h("Which arrows belong on the page?",
      "Nên vẽ những mũi tên nào?"),
    p("Imagine a visitor who has spent five semesters in the lab. That experience makes the visitor more likely to sign up for safety training and can also reduce mistakes directly. In a diagram you can draw one arrow from experience to attendance and another from experience to errors.",
      "Bạn hình dung một khách đã dùng phòng năm học kỳ. Kinh nghiệm ấy khiến khách dễ đăng ký hướng dẫn an toàn hơn và cũng có thể trực tiếp giảm lỗi. Trên sơ đồ bạn vẽ một mũi tên từ kinh nghiệm tới tham dự và một mũi tên từ kinh nghiệm tới lỗi."),
    p("A <strong>directed acyclic graph</strong> (DAG) represents assumptions about which variables can cause others. Directed means the arrows have a direction, and acyclic means you cannot follow arrows forward and return to the starting point. If errors later encourage another briefing, draw a new attendance variable for the later date.",
      "<strong>Đồ thị có hướng không chu trình</strong> (directed acyclic graph, DAG) biểu diễn giả định về biến nào có thể gây ra biến nào. Có hướng nghĩa là mũi tên chỉ chiều, còn không chu trình nghĩa là bạn không thể đi xuôi theo mũi tên rồi quay lại điểm xuất phát. Nếu lỗi về sau thúc đẩy tham dự lần nữa, bạn vẽ biến tham dự mới cho thời điểm sau."),
    p("Judea Pearl’s work on causal diagrams, discussed in The Book of Why in 2018, gives us a way to reason about such paths. The diagram is a proposal about how the process works. A table of correlations alone cannot tell you which way the arrows should point.",
      "Nghiên cứu của Judea Pearl về sơ đồ nhân quả, được bàn trong The Book of Why năm 2018, cho ta cách suy luận về các đường đi như vậy. Sơ đồ là đề xuất về cách quá trình diễn ra. Riêng bảng tương quan chưa cho biết nên hướng mũi tên về đâu."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains training.csv. The experience column is semesters and the risky_work flag describes the task chosen before training. The team believes both influence registration and later errors, and it wants to measure the total effect of trained on error_score.","có tệp training.csv. Cột kinh nghiệm là semesters và cờ risky_work mô tả công việc được chọn trước hướng dẫn. Đội cho rằng cả hai ảnh hưởng đến đăng ký và lỗi về sau, đồng thời muốn đo hiệu ứng toàn phần của trained lên error_score."][i])),
    soDo(`S[Experience] --> T[Training]
  S --> Y[Errors]
  R[Risky task] --> T
  R --> Y
  T --> Y`,
      `S[Kinh nghiệm] --> T[Hướng dẫn]
  S --> Y[Lỗi]
  R[Việc rủi ro] --> T
  R --> Y
  T --> Y`),
    h("A path that enters through the back",
      "Đường đi vào từ cửa sau"),
    p("Trace the route from training back to experience and then forward to errors. The first arrow points into training, so this is a <strong>back-door path</strong>. It can connect attendance to errors even in a world where the briefing itself does nothing.",
      "Bạn lần theo đường từ hướng dẫn ngược về kinh nghiệm rồi đi xuôi tới lỗi. Mũi tên đầu hướng vào hướng dẫn nên đây là <strong>đường cửa sau</strong> (back-door path). Nó có thể nối việc tham dự với lỗi ngay cả trong thế giới mà buổi hướng dẫn chẳng có tác dụng."),
    p("Experience is a <strong>confounder</strong>, a common cause of the intervention and the outcome. Risky work opens another path of the same kind. Comparing people who share both characteristics blocks these two routes in the proposed diagram.",
      "Kinh nghiệm là <strong>biến gây nhiễu</strong> (confounder), tức nguyên nhân chung của can thiệp và kết quả. Công việc rủi ro mở một đường khác cùng loại. So những người có chung cả hai đặc điểm sẽ chặn hai đường ấy trong sơ đồ đề xuất."),
    p("The <strong>back-door criterion</strong> gives a practical rule for this graph. Choose variables that block every path entering the treatment through an incoming arrow, with none of the chosen variables caused by the treatment. If the diagram is accurate and the groups overlap, you can compare outcomes within those background conditions.",
      "<strong>Tiêu chuẩn cửa sau</strong> (back-door criterion) cho một quy tắc thực tế với đồ thị này. Bạn chọn biến chặn mọi đường đi vào can thiệp qua mũi tên hướng vào, trong đó không biến được chọn nào do can thiệp gây ra. Nếu sơ đồ đúng và hai nhóm có phần chồng lấp, bạn có thể so kết quả trong từng điều kiện nền ấy."),
    p("Suppose training causes visitors to use a checklist, which prevents errors. The checklist would lie on the path you want to measure, so holding it fixed would remove some of the benefit. A variable carrying an effect along such a path is called a <strong>mediator</strong>.",
      "Giả sử hướng dẫn khiến khách dùng danh sách kiểm tra, từ đó ngăn lỗi. Danh sách ấy nằm trên đường bạn muốn đo, nên giữ nó cố định sẽ loại một phần lợi ích. Biến truyền hiệu ứng dọc đường như vậy gọi là <strong>biến trung gian</strong> (mediator)."),
    h("When a shared consequence creates an association",
      "Khi hậu quả chung tạo ra liên hệ"),
    p("Imagine four visitors representing every combination of training and a serious mistake. There is one visitor in each combination, so half of the trained and half of the untrained visitors make a mistake. The instructor reviews everyone who trained or made a serious mistake.",
      "Bạn hình dung bốn khách đại diện cho mọi tổ hợp giữa được hướng dẫn và phạm lỗi nghiêm trọng. Mỗi tổ hợp có một khách, nên một nửa nhóm được hướng dẫn và một nửa nhóm kia mắc lỗi. Người hướng dẫn xem lại thao tác của mọi người đã tham dự hoặc đã phạm lỗi nghiêm trọng."),
    p("Among reviewed visitors, both trained people appear but only the untrained person with a mistake appears. Now half the trained visitors and all the untrained visitors have mistakes. The review rule has created an apparent benefit from nothing.",
      "Trong nhóm được xem lại, cả hai người đã tham dự đều có mặt nhưng nhóm kia chỉ còn người mắc lỗi. Giờ một nửa nhóm được hướng dẫn và toàn bộ nhóm chưa được hướng dẫn mắc lỗi. Quy tắc xem lại đã tạo ra lợi ích tưởng như có thật từ con số không."),
    p('Compare the bars with the original 50% line.', 'So hai cột với vạch 50% ban đầu.'),
    hinh(cotSo(['Mistakes among reviewed visitors (%)', 'Tỷ lệ mắc lỗi trong nhóm được xem lại (%)'], [[['Trained', 'Đã học'], 50], [['Untrained', 'Chưa học'], 100]], 50),
      'Illustration of selection through review.', 'Minh hoạ cách chọn người qua bước xem lại.'),
    p('Which absent visitor would restore equal rates?', 'Thêm lại khách nào thì hai tỷ lệ bằng nhau?'),
    p("Review is a <strong>collider</strong>, a variable where two arrows meet head-on. The path from training through review to errors is blocked until you select on review or adjust for it. That selection can open the path and introduce a misleading association.",
      "Việc xem lại là <strong>biến va chạm</strong> (collider), nơi hai mũi tên cùng chĩa vào. Đường từ hướng dẫn qua xem lại tới lỗi bị chặn cho đến khi bạn chọn mẫu theo việc xem lại hoặc điều chỉnh theo nó. Lựa chọn ấy có thể mở đường và đưa vào một liên hệ gây hiểu lầm."),
    loi("A team analyzes only reviewed cases because the instructor has checked their records carefully. That choice favors a group in which untrained users are included mainly because they made mistakes. Keep the eligible population intact and examine the review process separately.",
      "Có đội chỉ phân tích hồ sơ đã được xem lại vì người hướng dẫn đã kiểm kỹ. Lựa chọn ấy tạo nhóm trong đó người chưa được hướng dẫn chủ yếu có mặt vì đã mắc lỗi. Bạn cần giữ nguyên tổng thể đủ điều kiện rồi xem riêng quá trình kiểm tra."),
    h("Can we compare similar people?",
      "Có thể so những người tương tự không?"),
    chay(`import pandas as pd
d = pd.read_csv("training.csv")
print(d.groupby(["semesters", "risky_work", "trained"]).size().unstack().to_string())
print(d.groupby("trained").error_score.mean().round(3).to_list())`,
      `trained                 0    1
semesters risky_work\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
0         0           307   51
          1           115   42
1         0           264   96
          1            88   49
2         0           246  134
          1            73   57
3         0           182  162
          1            61   75
4         0           146  193
          1            35  113
5         0           115  253
          1            29  114
[7.513, 5.318]`, 'python'),
    p("The first two lines import the reader and load the file. The next line counts every combination of experience, task risk and attendance, then moves attendance into columns. The final line prints the unadjusted means for the two groups.",
      "Hai dòng đầu nạp công cụ đọc và mở tệp. Dòng tiếp theo đếm mọi tổ hợp kinh nghiệm, rủi ro và tham dự rồi chuyển tham dự thành các cột. Dòng cuối in trung bình chưa điều chỉnh của hai nhóm."),
    p("Even among people with no experience doing ordinary work, we have 307 untrained and 51 trained visitors. At the other end, among experienced people doing risky work, the counts are 29 and 114. Every combination has both groups, which gives us a starting point for comparison.",
      "Ngay cả trong nhóm chưa có kinh nghiệm làm việc thường, ta có 307 người chưa được hướng dẫn và 51 người đã được hướng dẫn. Ở đầu kia, nhóm nhiều kinh nghiệm làm việc rủi ro có số đếm 29 và 114. Mọi tổ hợp đều có cả hai nhóm, cho ta điểm xuất phát để so sánh."),
    p("The requirement that both options be possible in each relevant background group is called <strong>positivity</strong>. If all experienced visitors with risky tasks attended, the missing comparison for that group would depend on extrapolation. A regression can still produce a number in that case, so inspect the counts first.",
      "Yêu cầu cả hai lựa chọn đều có thể xảy ra trong mỗi nhóm nền liên quan gọi là <strong>tính dương</strong> (positivity). Nếu mọi khách nhiều kinh nghiệm làm việc rủi ro đều tham dự, phép so bị thiếu ở nhóm ấy sẽ phụ thuộc vào ngoại suy. Hồi quy vẫn có thể cho một con số khi đó, vì vậy bạn cần xem số đếm trước."),
    h("Checking the drawing with DAGitty",
      "Kiểm tra hình vẽ bằng DAGitty"),
    p("Timing alone cannot tell you what to adjust for. A cautious visitor might both register and ask for help, while difficult equipment might prompt questions and cause mistakes. Restricting the comparison to people who asked for help connects two unmeasured causes through a collider, creating M-bias. Even a variable that predicts attendance alone can widen the interval.",
      "Được ghi trước can thiệp vẫn chưa đủ, bạn cần xem biến ấy làm gì trên sơ đồ. Chẳng hạn, tính cẩn thận khiến khách hay đăng ký và hay hỏi trợ giúp, còn máy khó dùng cũng khiến khách hỏi trợ giúp và mắc lỗi. Nếu chỉ so những người đã hỏi, bạn vô tình nối hai nguyên nhân chưa đo qua biến va chạm, tạo thiên lệch hình chữ M (M-bias). Một biến chỉ dự báo tham dự mà không ảnh hưởng điểm lỗi cũng có thể làm khoảng ước lượng rộng thêm."),
    p("To try DAGitty, enter LabFlow’s five arrows and choose training as the exposure and errors as the outcome. The version 2.0 guide points to Adjustment (total effect) under Causal effect identification, where you can look for experience and risk. These steps are for reading only and were not tested here, so consult the original DAGitty guide for the current interface.",
      "Muốn thử trên DAGitty, bạn nhập năm mũi tên của LabFlow rồi chọn hướng dẫn làm can thiệp và lỗi làm kết quả. Tài liệu bản 2.0 chỉ tới mục Adjustment (total effect) trong Causal effect identification, nơi bạn có thể tìm tập gồm kinh nghiệm và rủi ro. Đây là phần đọc hiểu, chưa chạy, nên khi thực hành hãy mở hướng dẫn gốc trên DAGitty để đối chiếu giao diện hiện tại.")
  ],
  may: true,
  phut: 30,
  viec: [
    ["Keep the table d and fit three linear regressions for error points. Start with attendance alone, then add experience and finally add task risk. Predict which change will move the estimate closer to zero.","Giữ bảng d và khớp ba hồi quy tuyến tính cho điểm lỗi. Bắt đầu với riêng việc tham dự, thêm kinh nghiệm rồi cuối cùng thêm rủi ro công việc. Dự đoán thay đổi nào sẽ đưa ước lượng gần số không hơn."],
    ["Print the attendance coefficient and its 95 percent interval for each model. Use a variance estimate that allows different amounts of noise for different visitors.","In hệ số tham dự và khoảng 95% của từng mô hình. Dùng ước lượng phương sai cho phép mức nhiễu khác nhau giữa các khách."],
    ["Compare the three results with the generator’s one-point reduction. Write a sentence about the assumptions behind the final model and explain why you would omit the review column.","So ba kết quả với mức giảm một điểm của bộ sinh. Viết một câu về giả định đằng sau mô hình cuối và giải thích vì sao bạn bỏ cột xem lại."]
  ],
  giai: [
    chay(`import statsmodels.formula.api as smf
for terms in ["trained", "trained + semesters", "trained + semesters + risky_work"]:
    fit = smf.ols("error_score ~ " + terms, data=d).fit(cov_type="HC3")
    print(terms, round(float(fit.params["trained"]), 3),
          fit.conf_int().loc["trained"].round(3).to_list())`,
      `trained -2.195 [-2.379, -2.01]
trained + semesters -0.73 [-0.877, -0.584]
trained + semesters + risky_work -1.005 [-1.124, -0.887]`, 'python'),
    p("The import provides the formula interface. Each pass builds a formula with error_score on the left and the selected predictors on the right. The HC3 option estimates uncertainty with a correction for unequal residual variance and influential observations.",
      "Dòng nạp cung cấp giao diện công thức. Mỗi lượt tạo công thức với error_score ở bên trái và các biến giải thích đã chọn ở bên phải. Tuỳ chọn HC3 ước lượng độ bất định có hiệu chỉnh cho phương sai phần dư không đều và quan sát có ảnh hưởng lớn."),
    p("The print extracts the attendance coefficient and the corresponding interval. Experience alone moves the estimate from minus 2.195 to minus 0.730, since participants tend to have more practice. Adding risk brings it to minus 1.005 because risk is also more common among participants and increases mistakes.",
      "Dòng in lấy hệ số tham dự cùng khoảng tương ứng. Riêng kinh nghiệm đưa ước lượng từ âm 2,195 về âm 0,730 vì người tham dự thường có nhiều thực hành hơn. Thêm rủi ro đưa kết quả về âm 1,005 vì công việc rủi ro cũng phổ biến hơn trong nhóm tham dự và làm tăng lỗi."),
    p('Track the dots as controls enter.', 'Dò các chấm khi thêm biến điều chỉnh.'),
    hinh(thuoc([-2.6, 0], ['Error score', 'Điểm lỗi'], [[['Raw', 'Thô'], -2.195, -2.379, -2.01], [['Experience', 'Kinh nghiệm'], -.73, -.877, -.584], [['Both', 'Cả hai'], -1.005, -1.124, -.887]], -1),
      'Attendance coefficients and 95% intervals versus the simulated −1.', 'Hệ số tham dự và khoảng tin cậy 95% so với mốc mô phỏng −1.'),
    p('Only the last interval contains the reference.', 'Chỉ khoảng cuối chứa mốc tham chiếu.'),
    p("The final interval from minus 1.124 to minus 0.887 contains the simulated effect. I would report an estimated one-point reduction assuming the two background variables suffice, the linear mean model fits and people’s outcomes are independent. Review comes after the decision and could select visitors based on both attendance and errors.",
      "Khoảng cuối từ âm 1,124 đến âm 0,887 chứa hiệu ứng mô phỏng. Tôi sẽ báo mức giảm ước lượng một điểm với giả định hai biến nền là đủ, mô hình trung bình tuyến tính phù hợp và kết quả giữa người dùng độc lập. Việc xem lại diễn ra sau quyết định và có thể chọn khách dựa trên cả tham dự lẫn lỗi.")
  ],
  tuKiem: [
    [["Why can experience distort the comparison?","Vì sao kinh nghiệm có thể làm lệch phép so?"],["It affects registration and also helps visitors avoid mistakes. The raw gap can therefore credit training for skills acquired earlier.","Nó tác động đến đăng ký và còn giúp khách tránh lỗi. Chênh lệch thô vì thế có thể tính công của kỹ năng đã học trước cho buổi hướng dẫn."]],
    [["What does the graph say about risky tasks?","Sơ đồ nói gì về công việc rủi ro?"],["They open a second path from attendance to errors through a common cause. Adjusting for experience alone leaves that path open.","Nó mở đường thứ hai từ tham dự tới lỗi qua nguyên nhân chung. Chỉ điều chỉnh theo kinh nghiệm sẽ để đường này mở."]],
    [["Why avoid adjusting for a checklist?","Vì sao tránh điều chỉnh theo danh sách kiểm tra?"],["If the briefing encourages checklist use, that use carries part of its effect. Holding it fixed changes the question from the total effect to a more restricted one.","Nếu hướng dẫn khuyến khích dùng danh sách, việc sử dụng truyền một phần hiệu ứng. Giữ nó cố định đổi câu hỏi từ hiệu ứng toàn phần sang câu hỏi hạn chế hơn."]],
    [["Can a diagram verify that motivation is irrelevant?","Sơ đồ có xác minh được động lực là yếu tố không liên quan không?"],["The drawing can omit motivation only as an assumption about the process. You need domain knowledge or additional evidence to defend that omission.","Bỏ động lực khỏi hình vẽ chỉ là giả định về quá trình. Bạn cần hiểu biết nghiệp vụ hoặc bằng chứng bổ sung để bảo vệ việc bỏ qua ấy."]]
  ],
  phongVan: [
    [["How do you choose adjustment variables?","Bạn chọn biến điều chỉnh thế nào?"],["“I start with the decision and the timing of each field. I draw plausible common causes, look for open back-door paths and check whether the resulting groups have enough comparable people.”","“Em bắt đầu từ quyết định và thời điểm của từng trường. Em vẽ các nguyên nhân chung hợp lý, tìm đường cửa sau còn mở rồi kiểm xem các nhóm thu được có đủ người tương tự để so không.”"]],
    [["Would you keep a variable that improves prediction?","Bạn có giữ biến giúp dự đoán tốt hơn không?"],["“I would ask why it predicts the outcome. A later review might predict mistakes extremely well because mistakes trigger the review, and conditioning on it could distort the training comparison.”","“Em sẽ hỏi vì sao nó dự đoán được kết quả. Việc xem lại về sau có thể dự báo lỗi rất tốt vì chính lỗi kích hoạt việc xem lại, và điều chỉnh theo nó có thể làm lệch phép so hướng dẫn.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-9-3-matching', "9.3 — Matching and propensity scores", "9.3 — Ghép cặp và điểm xu hướng (propensity score)"),
  lien: [
    ["<a href=\"https://www.dagitty.net/\">DAGitty</a>", "<a href=\"https://www.dagitty.net/\">DAGitty</a>"],
    link("machine-learning", "ml-2-3-tuong-quan", "Correlation and causation", "Tương quan và nhân quả"),
    link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")
  ],
});
