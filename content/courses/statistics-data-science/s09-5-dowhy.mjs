import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The safety manager is ready to send a report saying the briefing prevents about one error point per visitor. A reviewer asks how you chose the adjustment variables and whether the same analysis would discover an effect from a meaningless label. You will use DoWhy to make the assumptions visible, run two challenges to the estimate and write a report the reviewer can reproduce.","Quản lý an toàn sắp gửi báo cáo nói rằng buổi hướng dẫn giúp giảm khoảng một điểm lỗi trên mỗi khách. Người duyệt hỏi bạn chọn biến điều chỉnh thế nào và liệu cùng phép phân tích có tìm ra hiệu ứng từ một nhãn vô nghĩa không. Bạn sẽ dùng DoWhy để trình bày giả định, thử thách ước lượng bằng hai phép kiểm rồi viết báo cáo có thể chạy lại."],
  noiDung: [
    h("Turn the question into a model",
      "Biến câu hỏi thành mô hình"),
    p("Imagine two visitors with the same experience and task risk. One attended a briefing and the other skipped it. If their remaining differences are unrelated to attendance and the mistakes they would make, the second visitor can help estimate what would have happened to the first without training.",
      "Bạn hình dung hai khách có cùng kinh nghiệm và mức rủi ro công việc. Một người dự buổi hướng dẫn và người kia bỏ qua. Nếu những khác biệt còn lại không liên quan tới tham dự và số lỗi họ sẽ mắc, người thứ hai có thể giúp ước lượng điều sẽ xảy ra với người đầu nếu thiếu hướng dẫn."),
    p("Voluntary registration makes that comparison harder to defend. Careful visitors may be more likely to sign up and less likely to make mistakes, so we need to say which common causes we measured. To run the example use DoWhy 0.14 with Python 3.9 through 3.13, since this release requires a version below 3.14.",
      "Đăng ký tự nguyện khiến phép so ấy khó bảo vệ. Khách cẩn thận có thể vừa hay đăng ký vừa ít mắc lỗi, nên bạn cần ghi rõ mình đã đo những nguyên nhân chung nào. Để chạy ví dụ, bạn dùng DoWhy 0.14 với Python từ 3.9 đến 3.13, vì bản này chưa hỗ trợ Python 3.14."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains training.csv with three thousand visitors. We want the average change in error_score if everyone attended compared with nobody attending. The trained flag records attendance, semesters records prior experience and risky_work identifies the risk of the task chosen before attendance.","có tệp training.csv với ba nghìn khách. Ta muốn biết thay đổi trung bình của error_score nếu mọi người đều tham dự so với khi không ai tham dự. Cờ trained ghi việc tham dự, semesters ghi kinh nghiệm trước đó và risky_work xác định rủi ro công việc được chọn trước khi tham dự."][i])),
    soDo(`A[Model the causes] --> B[Identify the comparison]
  B --> C[Estimate the effect]
  C --> D[Challenge the result]`,
      `A[Mô hình hoá nguyên nhân] --> B[Nhận dạng phép so]
  B --> C[Ước lượng hiệu ứng]
  C --> D[Thử bác bỏ kết quả]`),
    h("Four steps that answer different questions",
      "Bốn bước trả lời bốn câu hỏi khác nhau"),
    p("<strong>Modeling</strong> means writing down the proposed causes before looking for a numerical answer. We draw arrows from experience and risk to both training and errors. We also allow training to affect errors because that is the relationship we want to investigate.",
      "<strong>Mô hình hoá</strong> (modeling) nghĩa là ghi các nguyên nhân giả định trước khi tìm đáp án bằng số. Ta vẽ mũi tên từ kinh nghiệm và rủi ro đến cả hướng dẫn lẫn lỗi. Ta cũng cho phép hướng dẫn tác động đến lỗi vì đó là quan hệ cần điều tra."),
    p("<strong>Identification</strong> asks whether the effect can be expressed using observations available under that model. Imagine putting the visitors into twelve boxes by experience and task type. If each box has both treatment choices and the background variables suffice, we can compare outcomes within boxes and average across the population.",
      "<strong>Nhận dạng</strong> (identification) hỏi liệu có thể diễn tả hiệu ứng bằng quan sát sẵn có theo mô hình ấy không. Bạn hình dung chia khách vào mười hai hộp theo kinh nghiệm và loại công việc. Nếu hộp nào cũng có cả hai lựa chọn và biến nền đã đủ, ta có thể so kết quả trong từng hộp rồi lấy trung bình trên tổng thể."),
    p("That description is an <strong>estimand</strong>, a precise statement of what we want to calculate. It comes before choosing a numerical method. If the graph had an unmeasured common cause with no way to block its influence, the same comparison would lose its causal justification.",
      "Mô tả ấy là <strong>đại lượng cần ước lượng</strong> (estimand), phát biểu chính xác điều ta muốn tính. Nó có trước việc chọn phương pháp tính số. Nếu đồ thị có nguyên nhân chung chưa đo và không có cách chặn ảnh hưởng, cùng phép so ấy sẽ mất căn cứ nhân quả."),
    p("<strong>Estimation</strong> uses the actual observations to get a number. Here we will fit a linear regression that allows risk and experience to shift the average score and assumes a common additive effect of attendance. A different model could allow that effect to vary across tasks.",
      "<strong>Ước lượng</strong> (estimation) dùng quan sát thực để lấy một con số. Ở đây ta khớp hồi quy tuyến tính cho phép rủi ro và kinh nghiệm dịch chuyển điểm trung bình, đồng thời giả định tham dự cộng cùng một hiệu ứng cho mọi người. Mô hình khác có thể cho hiệu ứng thay đổi theo công việc."),
    p("<strong>Refutation</strong> challenges the estimate by changing something that should have a predictable consequence. Imagine replacing everyone’s attendance label with a coin toss. If the same analysis still reports a large benefit, you have a reason to inspect the procedure.",
      "<strong>Bác bỏ</strong> (refutation) thử thách ước lượng bằng cách thay đổi một thứ có hệ quả dự đoán được. Bạn hình dung thay nhãn tham dự của mọi người bằng kết quả tung đồng xu. Nếu cùng phân tích vẫn báo lợi ích lớn, bạn có lý do để kiểm tra quy trình."),
    h("The graph and the estimate in Python",
      "Đồ thị và ước lượng trong Python"),
    chay(`import pandas as pd
from dowhy import CausalModel
d = pd.read_csv("training.csv")
graph = """digraph {
    semesters -> trained; semesters -> error_score;
    risky_work -> trained; risky_work -> error_score;
    trained -> error_score;
}"""
model = CausalModel(data=d, treatment="trained", outcome="error_score", graph=graph)
target = model.identify_effect()
print(sorted(target.get_backdoor_variables()))
effect = model.estimate_effect(target, method_name="backdoor.linear_regression")
print(round(float(effect.value), 3))`,
      `['risky_work', 'semesters']
-1.005`, 'python'),
    p("The first two lines import pandas and the causal model class. Then we read the table and describe a directed graph in text. Every arrow gives a proposed direction of influence, and the punctuation inside the string separates the individual statements of the graph language.",
      "Hai dòng đầu nạp pandas và lớp mô hình nhân quả. Sau đó ta đọc bảng rồi mô tả đồ thị có hướng bằng văn bản. Mỗi mũi tên cho một hướng tác động giả định, còn dấu câu trong chuỗi phân tách các phát biểu của ngôn ngữ đồ thị."),
    p("The model call attaches the table to the graph and names the treatment and outcome. The next line asks DoWhy to identify an effect under those assumptions. Sorting the returned back-door variables makes their order stable for the print.",
      "Lời gọi tạo mô hình gắn bảng với đồ thị rồi đặt tên can thiệp và kết quả. Dòng tiếp theo yêu cầu DoWhy nhận dạng hiệu ứng dưới các giả định ấy. Sắp xếp các biến cửa sau trả về giúp thứ tự in ổn định."),
    p("The two names are exactly the background variables in the drawing. They block the paths from attendance back through experience or risk and then forward to errors. If a reviewer asks why we omitted user_id, we can explain that the identifier distinguishes people and the proposed graph gives it no causal role.",
      "Hai tên đúng là các biến nền trên hình. Chúng chặn đường đi từ tham dự ngược qua kinh nghiệm hoặc rủi ro rồi xuôi đến lỗi. Nếu người duyệt hỏi vì sao bỏ user_id, ta có thể giải thích rằng mã định danh phân biệt người dùng và đồ thị đề xuất không gán cho nó vai trò nhân quả."),
    p("The estimation line passes the identified target to the linear regression method for back-door adjustment. Its value is the estimated difference in points between attendance and absence. The print rounds it to three decimals, giving minus 1.005.",
      "Dòng ước lượng truyền mục tiêu đã nhận dạng vào phương pháp hồi quy tuyến tính điều chỉnh cửa sau. Giá trị trả về là chênh lệch điểm ước lượng giữa tham dự và vắng mặt. Dòng in làm tròn ba chữ số thập phân, cho âm 1,005."),
    p("Compare that result with the unadjusted gap of minus 2.195 from the earlier analysis. Much of that gap came from who signed up. The generator removes one point before rounding and clipping, which lets us see how closely the adjusted estimate recovers the intended change.",
      "Bạn so kết quả ấy với chênh lệch chưa điều chỉnh âm 2,195 trong phân tích trước. Phần lớn khoảng cách ấy đến từ việc ai đăng ký. Bộ sinh trừ một điểm trước khi làm tròn và chặn điểm, giúp ta xem ước lượng đã điều chỉnh khôi phục thay đổi dự kiến gần đến đâu."),
    p('Compare distances from zero.', 'So khoảng cách đến số không.'),
    hinh(thuoc([-2.5, .5], ['Error score', 'Điểm lỗi'], [[['Raw', 'Thô'], -2.195], ['DoWhy', -1.005]], 0),
      'Adjustment for experience and risk reduces the apparent benefit.', 'Điều chỉnh kinh nghiệm và rủi ro làm lợi ích biểu kiến nhỏ đi.'),
    p('How much of the raw gap remains?', 'Còn lại bao nhiêu phần chênh lệch thô?'),
    loi("A team reports the adjusted value as proof that its graph is correct because it matches a result from another regression package. Both calculations can depend on the same missing variable. Inspect the causal assumptions and the sampling uncertainty separately from agreement between implementations.",
      "Có đội báo giá trị điều chỉnh là bằng chứng đồ thị đúng vì nó khớp kết quả từ gói hồi quy khác. Cả hai phép tính có thể cùng bỏ sót một biến. Bạn cần xem giả định nhân quả và độ bất định do lấy mẫu riêng với việc hai cách triển khai có khớp nhau không."),
    h("What should happen when we shake the model?",
      "Khi làm xáo trộn mô hình, điều gì nên xảy ra?"),
    p("Imagine adding a column of random numbers and treating it as another possible common cause. On average it carries no information about the real causes of errors or attendance. A stable analysis should usually give a similar estimate after including it.",
      "Bạn hình dung thêm một cột số ngẫu nhiên rồi coi nó như nguyên nhân chung có thể có. Tính trung bình, nó không mang thông tin về nguyên nhân thật của lỗi hay tham dự. Phân tích ổn định thường cho ước lượng tương tự sau khi thêm cột ấy."),
    p("The <strong>random common cause</strong> refuter performs that check. It probes the sensitivity of the computation to an irrelevant measured variable. A large shift could suggest an unstable fit or a problem with the way the analysis handles the extra column.",
      "Phép bác bỏ bằng <strong>nguyên nhân chung ngẫu nhiên</strong> (random common cause) thực hiện kiểm tra ấy. Nó thăm dò độ nhạy của phép tính với biến đo được nhưng không liên quan. Thay đổi lớn có thể gợi ý mô hình khớp thiếu ổn định hoặc có vấn đề khi phân tích xử lý cột thêm vào."),
    p("A <strong>placebo treatment</strong> check replaces the treatment with a label that should carry no causal effect. In the simple comparison here we expect an estimate near zero. Random fluctuations can move it slightly in either direction, so a single trial is less informative than a series of repetitions.",
      "Phép kiểm <strong>can thiệp giả</strong> (placebo treatment) thay can thiệp bằng nhãn dự kiến không có hiệu ứng nhân quả. Trong phép so đơn giản ở đây ta kỳ vọng ước lượng gần không. Dao động ngẫu nhiên có thể đẩy nó lệch nhẹ về hai phía nên một lần thử cho ít thông tin hơn cả chuỗi lặp."),
    p("Suppose the manager needs a half-point reduction to expand the program. A bias of about half a point could change the decision. DoWhy’s <code>add_unobserved_common_cause</code> method lets you explore how strong an omitted factor such as motivation would need to be. For a linear model, partial R² measures how much remaining variation in attendance and errors that factor could explain after accounting for observed variables. This extension is for reading only and was not run here.",
      "Nếu nhà quản lý chỉ mở rộng chương trình khi giảm được nửa điểm, thiên lệch khoảng nửa điểm đã đủ làm đổi quyết định. Muốn biết một yếu tố chưa đo như động lực phải mạnh đến đâu mới gây ra mức lệch ấy, bạn có thể tra phương pháp <code>add_unobserved_common_cause</code> của DoWhy. Với mô hình tuyến tính, cách dùng R² riêng phần hỏi động lực giải thích được bao nhiêu phần biến thiên còn lại trong tham dự và điểm lỗi sau khi tính đến các biến đã đo. Phần này chỉ để đọc hiểu, chưa chạy.")
  ],
  may: true,
  phut: 35,
  viec: [
    ["Run the model and keep target and effect. Before running the challenges, write down the value you expect for each one and why. Use a fixed seed and twenty simulations for each method.","Chạy mô hình và giữ target cùng effect. Trước khi chạy các phép thử thách, ghi giá trị dự kiến cho mỗi phép và lý do. Dùng hạt giống cố định cùng hai mươi lần mô phỏng cho mỗi phương pháp."],
    ["Compare the new estimates with the original and with zero. Run the whole script again and check the rounded results. Explain what a large placebo effect would make you inspect.","So các ước lượng mới với kết quả ban đầu và số không. Chạy lại toàn bộ mã rồi kiểm kết quả làm tròn. Giải thích bạn sẽ kiểm gì nếu hiệu ứng giả lớn."],
    ["Write a short report for the safety manager with the population, comparison, estimate, assumptions and limits of the checks. Include a next step that would make the claim more credible.","Viết báo cáo ngắn cho quản lý an toàn có tổng thể, phép so, ước lượng, giả định và giới hạn của các phép kiểm. Nêu một bước tiếp theo giúp kết luận đáng tin hơn."]
  ],
  giai: [
    chay(`for method in ["random_common_cause", "placebo_treatment_refuter"]:
    result = model.refute_estimate(
        target, effect, method_name=method, num_simulations=20,
        random_seed=95, n_jobs=1, show_progress_bar=False)
    print(method, round(float(result.new_effect), 3))`,
      `random_common_cause -1.006
placebo_treatment_refuter -0.023`, 'python'),
    p("The loop names the two DoWhy methods and passes the same target and estimate to each. The simulation count controls the number of repetitions, the seed fixes the random sequence and one worker runs the repetitions in order. The last option suppresses progress bars.",
      "Vòng lặp gọi tên hai phương pháp DoWhy rồi truyền cùng mục tiêu và ước lượng cho mỗi phương pháp. Số mô phỏng điều khiển số lần lặp, hạt giống cố định chuỗi ngẫu nhiên và một tiến trình thực hiện lần lượt. Tuỳ chọn cuối tắt thanh tiến độ."),
    p("The print takes the new effect from each result and rounds it. Adding a random common cause gives minus 1.006, close to the original minus 1.005. The placebo gives minus 0.023, close to zero as expected. A large placebo estimate would make me inspect the treatment column and check for information leaking into the analysis.",
      "Dòng in lấy hiệu ứng mới từ mỗi kết quả rồi làm tròn. Thêm nguyên nhân chung ngẫu nhiên cho âm 1,006, gần giá trị ban đầu âm 1,005. Can thiệp giả cho âm 0,023, gần không như dự kiến. Ước lượng giả lớn sẽ khiến tôi xem cột can thiệp và kiểm xem thông tin có bị rò vào phân tích không."),
    p('Find the point closest to zero.', 'Tìm chấm gần số không nhất.'),
    hinh(thuoc([-1.3, .3], ['Effect', 'Hiệu ứng'], [[['Original', 'Gốc'], -1.005], [['Random cause', 'Nguyên nhân giả'], -1.006], [['Placebo', 'Can thiệp giả'], -.023]], 0),
      'Estimates after two DoWhy refutations.', 'Ước lượng sau hai phép bác bỏ của DoWhy.'),
    p('Only the placebo estimate falls near zero.', 'Chỉ ước lượng với can thiệp giả về gần không.'),
    p("For the three thousand visitors, we estimate that attendance reduces error points by about one on average compared with absence. This interpretation assumes that experience and task risk account for common causes, both options are available in each background group, the briefing is consistent and visitors do not affect each other’s outcomes.",
      "Với ba nghìn khách, ta ước lượng tham dự giúp giảm khoảng một điểm lỗi trung bình so với vắng mặt. Cách diễn giải ấy giả định kinh nghiệm và rủi ro công việc đã bao quát nguyên nhân chung, cả hai lựa chọn đều có thể xảy ra ở mỗi nhóm nền, buổi hướng dẫn thống nhất và khách không ảnh hưởng kết quả của nhau."),
    p("The estimate uses a linear model with a shared effect. Two simulation checks behaved as expected, and the earlier regression gave a 95 percent interval from minus 1.124 to minus 0.887 under its uncertainty assumptions. I would investigate whether supervision and motivation influence both registration and errors before using the result to justify a wider program.",
      "Ước lượng dùng mô hình tuyến tính với hiệu ứng chung. Hai phép kiểm mô phỏng cho kết quả như dự kiến, còn hồi quy ở bài trước cho khoảng 95% từ âm 1,124 đến âm 0,887 theo giả định về độ bất định của phép tính ấy. Tôi sẽ điều tra liệu giám sát và động lực có tác động đến cả đăng ký lẫn lỗi trước khi dùng kết quả để biện minh cho chương trình rộng hơn.")
  ],
  tuKiem: [
    [["What does identification produce?","Nhận dạng tạo ra điều gì?"],["It gives a way to express the desired causal comparison through observable quantities under the graph. Estimation then uses data to calculate those quantities.","Nó cho cách diễn tả phép so nhân quả mong muốn qua các đại lượng quan sát được theo đồ thị. Bước ước lượng sau đó dùng dữ liệu để tính các đại lượng ấy."]],
    [["Why should the random common cause leave the result similar?","Vì sao nguyên nhân chung ngẫu nhiên nên cho kết quả tương tự?"],["It contains no systematic information about the outcome or the treatment. A large shift would raise questions about the stability of the calculation.","Nó không chứa thông tin có hệ thống về kết quả hay can thiệp. Thay đổi lớn sẽ đặt câu hỏi về tính ổn định của phép tính."]],
    [["Why expect a placebo estimate close to zero?","Vì sao kỳ vọng ước lượng giả gần không?"],["A randomized substitute for attendance has no connection to the actual briefing. Small differences can still occur because the sample is finite.","Nhãn ngẫu nhiên thay việc tham dự không liên hệ với buổi hướng dẫn thật. Chênh lệch nhỏ vẫn có thể xuất hiện vì mẫu hữu hạn."]],
    [["What remains uncertain after both checks?","Điều gì còn chưa chắc sau cả hai phép kiểm?"],["An omitted common cause could still bias the original comparison. The checks also leave the assumptions about consistent treatment and interference open to investigation.","Nguyên nhân chung bỏ sót vẫn có thể làm lệch phép so ban đầu. Các giả định về can thiệp thống nhất và ảnh hưởng giữa người dùng cũng cần được điều tra."]]
  ],
  phongVan: [
    [["What would you say if the manager asked for proof?","Bạn sẽ nói gì nếu quản lý yêu cầu bằng chứng chắc chắn?"],["“I would show the graph, the adjusted comparison and the two checks. I would explain that the causal interpretation depends on how people signed up, and I would ask for evidence about supervision and motivation before making a stronger claim.”","“Em sẽ trình bày đồ thị, phép so đã điều chỉnh và hai phép kiểm. Em giải thích rằng cách diễn giải nhân quả phụ thuộc vào cách mọi người đăng ký rồi xin thêm bằng chứng về giám sát và động lực trước khi đưa ra kết luận mạnh hơn.”"]],
    [["How would you respond if another analyst got a different answer?","Bạn phản ứng thế nào nếu người phân tích khác ra đáp án khác?"],["“I would compare the target populations and the graphs first. Then I would check the treatment coding, the rows included, the adjustment method and the random seed so we can locate the source of the difference.”","“Em sẽ so tổng thể mục tiêu và đồ thị trước. Sau đó em kiểm cách mã hoá can thiệp, các hàng được dùng, cách điều chỉnh và hạt giống ngẫu nhiên để tìm nguồn chênh lệch.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-10-1-thanh-phan', "10.1 — Components of a time series: trend, seasonality, noise; resampling in pandas", "10.1 — Thành phần của chuỗi thời gian: xu hướng, mùa vụ, nhiễu; lấy mẫu lại trong pandas"),
  lien: [
    ["<a href=\"https://www.pywhy.org/dowhy/v0.14/user_guide/refuting_causal_estimates/index.html\">Sensitivity analysis</a>", "<a href=\"https://www.pywhy.org/dowhy/v0.14/user_guide/refuting_causal_estimates/index.html\">Phân tích độ nhạy</a>"],
    link("machine-learning", "ml-2-3-tuong-quan", "Correlation and causation", "Tương quan và nhân quả"),
    link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")
  ],
});
