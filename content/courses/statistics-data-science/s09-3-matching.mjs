import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo, thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The instructor wants to know whether the briefing helped those who attended. She can name an experienced visitor who attended and another who skipped it, but the two worked on very different tasks. You will build a comparison for every participant, check the quality of the matches and use weighting to answer a second question about the whole lab.","Người hướng dẫn muốn biết buổi học có giúp những người đã tham dự không. Cô có thể kể tên một khách nhiều kinh nghiệm đã tham dự và một người khác bỏ qua, nhưng hai người làm những việc rất khác nhau. Bạn sẽ tìm người so sánh cho từng người tham dự, kiểm chất lượng ghép và dùng trọng số để trả lời câu hỏi thứ hai về cả phòng."],
  noiDung: [
    h("What makes a useful partner?",
      "Nên ghép với ai?"),
    p("Suppose a visitor with four semesters of experience and a risky task signs up. You find three people who skipped the briefing. One has four semesters and a routine task, one has no experience and a risky task, and the third shares both characteristics with the participant.",
      "Giả sử một khách có bốn học kỳ kinh nghiệm và làm việc rủi ro đăng ký. Bạn tìm được ba người bỏ qua buổi hướng dẫn. Một người có bốn học kỳ và làm việc thường, một người chưa có kinh nghiệm và làm việc rủi ro, còn người thứ ba có cả hai đặc điểm giống người tham dự."),
    p("The third person looks like the best comparison. This is <strong>matching</strong>, a way of finding untreated people who resemble the treated people on relevant characteristics recorded before the decision. You can compare the scores within each pair and average the differences.",
      "Người thứ ba giống người tham dự cả về kinh nghiệm lẫn rủi ro công việc. Đây là <strong>ghép cặp</strong> (matching), cách tìm người chưa nhận can thiệp giống người đã nhận về những đặc điểm liên quan ghi trước quyết định. Bạn có thể so điểm trong mỗi cặp rồi lấy trung bình chênh lệch."),
    p("Now imagine that the instructor has recorded twenty characteristics. Exact copies may be rare, so you could try to summarize how likely each person was to attend given their background. Two people with different histories can have similar chances of signing up.",
      "Giờ bạn hình dung người hướng dẫn đã ghi hai mươi đặc điểm. Người giống hệt nhau có thể rất hiếm, nên bạn có thể thử tóm tắt khả năng đăng ký của mỗi người dựa trên hoàn cảnh của họ. Hai người có lịch sử khác nhau vẫn có thể có cơ hội đăng ký tương tự."),
    p("The <strong>propensity score</strong> is the probability of receiving treatment given the measured background variables. Rosenbaum and Rubin showed in 1983 that the true score balances those variables in the population. Within a given score, the distribution of measured characteristics should be similar across treatment groups.",
      "<strong>Điểm xu hướng</strong> (propensity score) là xác suất nhận can thiệp khi biết các biến nền đã đo. Rosenbaum và Rubin chỉ ra năm 1983 rằng điểm thật cân bằng các biến ấy trong tổng thể. Trong cùng một mức điểm, phân bố các đặc điểm đã đo sẽ tương tự giữa hai nhóm can thiệp."),
    soDo(`A[Experience and task risk] --> B[Estimate attendance probability]
  B --> C[Build pairs]
  B --> D[Weight the groups]
  C --> E[Check balance]
  D --> E`,
      `A[Kinh nghiệm và rủi ro] --> B[Ước lượng xác suất tham dự]
  B --> C[Ghép cặp]
  B --> D[Gán trọng số]
  C --> E[Kiểm cân bằng]
  D --> E`),
    h("Estimate the chance of attending",
      "Ước lượng khả năng tham dự"),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains training.csv with six possible experience levels and two task types. We will use those two variables because the proposed causal diagram makes them common causes of attendance and errors. Keep the outcome out of the matching rule so the results cannot influence the choice of partners.","có tệp training.csv với sáu mức kinh nghiệm và hai loại công việc. Ta dùng hai biến ấy vì sơ đồ nhân quả đề xuất coi chúng là nguyên nhân chung của tham dự và lỗi. Bạn để kết quả ngoài quy tắc ghép để điểm lỗi không ảnh hưởng tới việc chọn người ghép."][i])),
    p("Imagine ten visitors with the same background and three who attend. Their observed attendance rate is thirty percent, but another ten might give a different rate. A model can borrow information across backgrounds to estimate the underlying probability more smoothly.",
      "Bạn hình dung mười khách có hoàn cảnh giống nhau, trong đó ba người tham dự. Tỷ lệ quan sát là ba mươi phần trăm, nhưng mười người khác có thể cho tỷ lệ khác. Mô hình có thể mượn thông tin giữa các nhóm nền để ước lượng xác suất thật ổn định hơn."),
    p("Here a logistic regression estimates the probability from semesters and risky_work. It combines the two characteristics into a score and maps that score to a probability between zero and one. The linked Machine Learning lesson covers how the prediction model works, while our immediate concern is whether the resulting groups are comparable.",
      "Ở đây hồi quy logistic ước lượng xác suất từ semesters và risky_work. Nó kết hợp hai đặc điểm thành một điểm rồi chuyển điểm ấy thành xác suất giữa không và một. Bài Machine Learning ở cuối trang giải thích cách mô hình dự đoán hoạt động, còn điều ta quan tâm ngay là hai nhóm thu được có so sánh được không."),
    chay(`import pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("training.csv")
fit = smf.logit("trained ~ semesters + risky_work", data=d).fit(disp=False)
d["p"] = fit.predict()
print(d.groupby("trained").p.agg(["min", "max"]).round(3).to_string())
a, b = d.query("trained == 1"), d.query("trained == 0")
pairs = a.copy()
pool = b.groupby("p").apply(lambda g: g.index.to_list(), include_groups=False)
pairs["match"] = [pool[p][j % len(pool[p])]
                  for p, j in zip(a.p, a.groupby("p").cumcount())]
controls = b.loc[pairs["match"]]
print(len(pairs), pairs["match"].nunique())
print(round(float(a.error_score.mean() - controls.error_score.mean()), 3))`,
      `           min    max
trained\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
0        0.165  0.797
1        0.165  0.797
1339 977
-0.96`, 'python'),
    p("The first two lines import the table and formula tools. After reading the file, the model uses trained as its response and fits quietly. The next line stores the fitted probability for each person, and the print shows the lowest and highest scores in both groups.",
      "Hai dòng đầu nạp công cụ đọc bảng và công thức. Sau khi đọc tệp, mô hình dùng trained làm biến cần giải thích rồi khớp ở chế độ ít thông báo. Dòng tiếp theo lưu xác suất ước lượng cho từng người, còn dòng in cho điểm thấp nhất và cao nhất trong hai nhóm."),
    p("The two ranges run from 0.165 to 0.797. This gives us <strong>overlap</strong>, meaning we can find both attendees and nonattendees across the observed score range. In this small example every one of the twelve background combinations also has representatives in both groups.",
      "Hai khoảng đều từ 0,165 đến 0,797. Ta có <strong>phần chồng lấp</strong> (overlap), nghĩa là có thể tìm người tham dự và người vắng trên miền điểm quan sát. Trong ví dụ nhỏ này, cả mười hai tổ hợp đặc điểm nền đều có người đại diện ở hai nhóm."),
    p("The split gives us attendees in a and controls in b. We copy a into pairs to record the matches, then build a pool of control row indices for each score p. Exact lookup works here because the twelve backgrounds give distinct scores. With a continuous variable such as age, many scores would be missing from the pool and the lookup could raise a KeyError.",
      "Đọc từ dòng tách bảng, bạn có a là người tham dự, b là đối chứng và pairs là bản sao của a để ghi người ghép. Dòng pool gom chỉ số hàng của b theo từng điểm p. Cách tra đúng bằng p chạy được vì ở đây chỉ có mười hai tổ hợp và điểm bằng nhau ứng với cùng đặc điểm. Thêm tuổi liên tục thì nhiều điểm sẽ thiếu trong pool, khiến phép tra báo KeyError."),
    p("The matching line numbers attendees within each score from zero using cumcount. With three controls, the fourth attendee gets index three, whose remainder on division by three is zero, returning us to the first control. The loc lookup retrieves those rows in attendee order. The prints show 1,339 pairs using 977 distinct controls and a difference of minus 0.96 error points.",
      "Dòng ghép dùng cumcount đánh số từng người trong cùng mức điểm từ không. Nếu có ba đối chứng, người thứ tư mang số ba, chia ba dư không nên quay lại đối chứng đầu tiên. Dòng loc lấy các hàng ấy theo thứ tự người tham dự, vì thế hai dòng in cho biết 1.339 cặp dùng 977 đối chứng riêng biệt và chênh lệch điểm lỗi là âm 0,96."),
    p("Because every participant has a comparison, this estimates the effect among participants under the causal assumptions. The estimate is minus 0.96 points. We could also subtract scores pair by pair and average those differences to obtain the same value.",
      "Vì mọi người tham dự đều có người so sánh, phép tính ước lượng hiệu ứng trên người tham dự theo các giả định nhân quả. Ước lượng là âm 0,96 điểm. Bạn cũng có thể trừ điểm từng cặp rồi lấy trung bình để thu được cùng giá trị."),
    h("What if there were no close partners?",
      "Nếu thiếu người gần giống thì sao?"),
    p("With age in the model, search for the nearest score and set a caliper, the largest acceptable distance. If nobody is close enough, report who was excluded and how they differ from the remaining visitors. King and Nielsen showed in 2019 that propensity score matching can worsen imbalance, so check each characteristic after matching.",
      "Với tuổi, bạn cần tìm người có điểm gần nhất rồi đặt ngưỡng ghép (caliper), tức khoảng cách lớn nhất chấp nhận được. Nếu không ai đủ gần, bạn phải báo số người bị loại và họ khác những người còn lại thế nào. King và Nielsen năm 2019 chỉ ra rằng ghép theo điểm xu hướng đôi khi làm hai nhóm lệch hơn, nên sau khi ghép vẫn phải xem riêng từng biến."),
    p("Reusing a control makes pairs dependent, so treating every pair as independent overstates precision. Abadie and Imbens showed in 2008 that ordinary bootstrap resampling can also fail for nearest-neighbor matching. Here we can compare means in each of the twelve cells and weight those differences by the share of attendees in each cell. That separate calculation gives minus 0.98 with a 95% interval from minus 1.10 to minus 0.85.",
      "Một đối chứng có thể góp điểm cho nhiều cặp, nên tính sai số như thể mỗi cặp độc lập sẽ khiến bạn quá tự tin. Với ghép người gần nhất, ngay cả cách lấy mẫu lại thông thường (bootstrap) cũng có thể sai, như Abadie và Imbens chỉ ra năm 2008. Riêng LabFlow có mười hai ô nên ta có thể so trung bình trong từng ô rồi gộp theo tỷ lệ người tham dự, được âm 0,98 với khoảng 95% từ âm 1,10 đến âm 0,85. Đây là phép tính riêng, dùng cả ô thay vì chọn từng người ghép."),
    loi("A researcher reports a high prediction accuracy for attendance and assumes the match must be good. A model that separates the groups perfectly may leave no comparable partners at all. Check the overlap and the balance of actual background variables after matching.",
      "Có người báo mô hình dự đoán tham dự rất chính xác rồi cho rằng ghép chắc chắn tốt. Mô hình tách hai nhóm hoàn hảo có thể khiến bạn chẳng còn người tương tự để ghép. Bạn cần kiểm phần chồng lấp và mức cân bằng của các biến nền thực tế sau ghép."),
    h("Give rare observations more weight",
      "Cho quan sát hiếm trọng lượng lớn hơn"),
    p("Imagine a background shared by ten visitors, eight of whom attend. Each of the two controls can stand in for five people with that background, while each attendee represents ten divided by eight people. Both weighted groups then represent ten visitors.",
      "Bạn hình dung mười người có chung hoàn cảnh, trong đó tám người tham dự. Mỗi người trong hai đối chứng có thể đại diện cho năm người có hoàn cảnh ấy, còn mỗi người tham dự đại diện cho mười chia tám người. Cả hai nhóm sau khi gán trọng số đều đại diện cho mười người."),
    p('Compare one person from each group.', 'So một người ở mỗi nhóm.'),
    hinh(cotSo(['Weight per person', 'Trọng số mỗi người'], [[['Attendee', 'Tham dự'], 1.25], [['Control', 'Đối chứng'], 5]]),
      'Illustrative inverse weights for eight attendees and two controls.', 'Minh hoạ trọng số nghịch đảo cho tám người học và hai đối chứng.'),
    p('Multiply each height by its group size. Both give ten.', 'Nhân chiều cao với cỡ nhóm tương ứng. Cả hai đều bằng mười.'),
    p("This is <strong>inverse probability weighting</strong> (IPW). For a participant use one divided by the probability of attending, and for a control use one divided by the probability of skipping. Comparing the weighted groups targets the whole population if the measured variables suffice and the probability model is adequate.",
      "Đây là <strong>trọng số nghịch đảo xác suất</strong> (inverse probability weighting, IPW). Với người tham dự, bạn dùng một chia xác suất tham dự, còn với đối chứng dùng một chia xác suất bỏ qua. So hai nhóm có trọng số nhắm đến toàn bộ tổng thể nếu biến đã đo đủ và mô hình xác suất phù hợp."),
    p("If the probability of attendance is almost zero, a single rare attendee could receive a huge weight. Inspect the largest weights and consider whether the data support the question. Changing or trimming weights can change the comparison and needs a stated rationale.",
      "Nếu xác suất tham dự gần không, một người tham dự hiếm hoi có thể nhận trọng số rất lớn. Bạn cần xem các trọng số lớn nhất và cân nhắc liệu dữ liệu có đủ cho câu hỏi không. Đổi hoặc cắt trọng số có thể thay đổi phép so nên cần nêu lý do.")
  ],
  may: true,
  phut: 35,
  viec: [
    ["Keep the fitted probabilities and matched tables. Calculate the raw, matched and weighted differences in mean experience and the share doing risky work, always subtracting controls from participants.","Giữ xác suất đã khớp cùng bảng ghép. Tính chênh lệch thô, sau ghép và có trọng số của kinh nghiệm trung bình và tỷ lệ làm việc rủi ro, luôn lấy người tham dự trừ đối chứng."],
    ["Repeat the comparison for error points and inspect the largest weight. Explain why you should check the background variables before interpreting the outcome.","Lặp phép so cho điểm lỗi rồi xem trọng số lớn nhất. Giải thích vì sao bạn cần kiểm biến nền trước khi diễn giải kết quả."],
    ["Write a recommendation comparing the matched estimate for attendees with the weighted estimate for everyone. Use the simulated one-point effect as a check and identify a possible unmeasured cause.","Viết khuyến nghị so ước lượng ghép cho người tham dự với ước lượng có trọng số cho mọi người. Dùng hiệu ứng mô phỏng một điểm để kiểm rồi xác định một nguyên nhân có thể chưa đo được."]
  ],
  giai: [
    chay(`import numpy as np
w = np.where(d.trained == 1, 1 / d.p, 1 / (1 - d.p))
for col in ["semesters", "risky_work", "error_score"]:
    def mean(group):
        return np.average(group[col], weights=w[group.index])
    print(col, *(round(float(v), 3) for v in [
        a[col].mean() - b[col].mean(),
        a[col].mean() - controls[col].mean(),
        mean(a) - mean(b)]))
print(round(float(w.max()), 2))`,
      `semesters 1.305 0.0 0.014
risky_work 0.095 0.0 0.004
error_score -2.195 -0.96 -1.013
6.08`, 'python'),
    p("NumPy chooses the inverse probability for the observed condition in each row. The loop defines a weighted average using the original row indices to locate the weights. It prints the raw difference, the matched difference and the difference between separately normalized weighted means.",
      "NumPy chọn nghịch đảo xác suất của điều kiện quan sát ở từng hàng. Vòng lặp định nghĩa trung bình có trọng số bằng chỉ số hàng ban đầu để tìm trọng số. Nó in chênh lệch thô, chênh lệch sau ghép và chênh lệch giữa hai trung bình có trọng số đã chuẩn hoá riêng."),
    p("The raw gaps are 1.305 semesters and 0.095 in the risky share. To compare scales, divide each gap by a reference standard deviation to get a standardized mean difference. A gap of 0.2 semesters with a spread of two semesters gives 0.1, a common benchmark for the absolute value. Matching brings both raw gaps to zero, while weighting leaves 0.014 semesters and 0.004 in the share.",
      "Trước khi ghép, hai nhóm lệch 1,305 học kỳ và 0,095 về tỷ lệ làm việc rủi ro. Hai số này khó so trực tiếp, nên trong báo cáo người ta chia chênh lệch cho độ lệch chuẩn tham chiếu để có chênh lệch trung bình chuẩn hoá (standardized mean difference). Ví dụ lệch 0,2 học kỳ với độ lệch chuẩn hai học kỳ cho 0,1, đúng mốc mà nhiều đội muốn trị tuyệt đối nằm dưới. Sau ghép, cả hai chênh lệch thô về không, còn gán trọng số để lại 0,014 học kỳ và 0,004 về tỷ lệ."),
    p("The matched result is minus 0.96 and the weighted result is minus 1.013, both close to the generator’s reduction of one point. The two questions happen to have similar answers because the generator applies the same change before rounding. In real records, motivation could still affect both registration and mistakes even after the measured characteristics balance.",
      "Kết quả ghép là âm 0,96 và kết quả có trọng số là âm 1,013, đều gần mức giảm một điểm của bộ sinh. Hai câu hỏi tình cờ có đáp án tương tự vì bộ sinh áp cùng thay đổi trước khi làm tròn. Trong hồ sơ thật, động lực vẫn có thể tác động đến cả đăng ký và lỗi dù các đặc điểm đã đo cân bằng."),
    p('Locate the adjusted estimates around −1.', 'Tìm hai ước lượng đã chỉnh quanh −1.'),
    hinh(thuoc([-2.5, 0], ['Error gap', 'Chênh điểm lỗi'], [[['Raw', 'Thô'], -2.195], [['Matched', 'Ghép cặp'], -.96], [['Weighted', 'Có trọng số'], -1.013]], -1),
      'Raw, matched and weighted differences in error scores.', 'Chênh điểm lỗi thô, sau ghép và sau gán trọng số.'),
    p('Close estimates can still refer to different populations.', 'Hai số gần nhau vẫn có thể nói về hai tổng thể khác nhau.'),
  ],
  tuKiem: [
    [["What does the propensity score predict?","Điểm xu hướng dự đoán điều gì?"],["It predicts attendance given the measured background. The outcome of interest remains the later error score.","Nó dự đoán việc tham dự khi biết đặc điểm nền đã đo. Kết quả quan tâm vẫn là điểm lỗi về sau."]],
    [["Why keep all participants in this match?","Vì sao giữ mọi người tham dự trong lần ghép này?"],["The question concerns the people who attended. Dropping unmatched participants would change which people the estimate describes.","Câu hỏi nhắm đến những người đã tham dự. Bỏ người thiếu đối tác ghép sẽ thay đổi nhóm người mà ước lượng mô tả."]],
    [["Why inspect the largest weight?","Vì sao xem trọng số lớn nhất?"],["A large weight can give one observation disproportionate influence. It can signal that the data contain very few examples of a particular treatment choice.","Trọng số lớn có thể trao ảnh hưởng quá mức cho một quan sát. Nó có thể báo hiệu dữ liệu có rất ít ví dụ về một lựa chọn can thiệp cụ thể."]],
    [["Does balance remove every source of bias?","Cân bằng có loại được mọi nguồn thiên lệch không?"],["It checks the variables we actually measured. Unrecorded differences can still affect both the decision and the outcome.","Nó kiểm những biến ta thực sự đo được. Khác biệt chưa ghi nhận vẫn có thể tác động đến cả quyết định và kết quả."]]
  ],
  phongVan: [
    [["How would you explain the two estimates?","Bạn giải thích hai ước lượng thế nào?"],["“I would use the matched result for the people who signed up. For a question about everyone I would weight both groups toward the original population and check whether the comparison is supported across backgrounds.”","“Em dùng kết quả ghép cho người đã đăng ký. Với câu hỏi về mọi người, em gán trọng số để cả hai nhóm gần tổng thể ban đầu rồi kiểm xem có đủ căn cứ so sánh ở các hoàn cảnh khác nhau không.”"]],
    [["What would you do with a poor match?","Bạn xử lý lần ghép kém thế nào?"],["“I would inspect the individual background variables and see where the groups fail to overlap. If I had to restrict the comparison, I would describe the narrower population explicitly and avoid extending the result to excluded visitors.”","“Em sẽ xem từng biến nền để tìm chỗ hai nhóm thiếu phần chồng lấp. Nếu phải giới hạn phép so, em mô tả rõ tổng thể hẹp hơn và tránh mở rộng kết quả sang người bị loại.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-9-4-tua-thi-nghiem', "9.4 — Quasi-experiments: difference-in-differences, regression discontinuity, instrumental variables", "9.4 — Bán thí nghiệm: sai khác kép (DiD), hồi quy gián đoạn (RD), biến công cụ (IV)"),
  lien: [
    link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic"),
    link("machine-learning", "ml-2-3-tuong-quan", "Correlation and causation", "Tương quan và nhân quả")
  ],
});
