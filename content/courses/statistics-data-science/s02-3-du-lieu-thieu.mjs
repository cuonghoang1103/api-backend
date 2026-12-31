import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["A LabFlow export arrives with blank error scores. The average drops after a colleague runs dropna, and the safety lead wants to announce an improvement. You’ll simulate three ways a score can go missing and decide how much of that apparent improvement might come from the blanks.", "Bản xuất LabFlow đến với điểm lỗi để trống. Trung bình giảm sau khi đồng nghiệp chạy dropna và trưởng nhóm muốn công bố cải thiện. Bạn sẽ mô phỏng ba cách điểm có thể bị thiếu rồi xem bao nhiêu phần cải thiện có thể do ô trống."],
  noiDung: [
    h("What stopped the measurement?", "Điều gì ngăn phép đo?"),
    p("Imagine taking a class photograph. A camera fault hides a random patch of the picture, or the photographer arrives after the afternoon class has left. In a third case, the students who dislike their photographs choose to step out of the frame.", "Bạn hình dung chụp ảnh lớp. Máy hỏng che một vùng ngẫu nhiên, hoặc thợ ảnh đến sau khi lớp chiều đã về. Trường hợp thứ ba, người không thích ảnh của mình chọn bước ra ngoài khung."),
    p("Each photograph has missing faces, but you would ask different questions about each one. A blank in a table also needs a story about how it came to be blank. Start by asking what information you still have about the missing cases.", "Mỗi ảnh đều thiếu mặt nhưng bạn sẽ đặt câu hỏi khác nhau cho từng tấm. Ô trống trong bảng cũng cần câu chuyện vì sao trống. Bạn bắt đầu bằng cách hỏi còn thông tin gì về ca thiếu."),
    soDo("A[Count missing cases] --> B[Investigate the recording process]\n  B --> C[Test alternative assumptions]", "A[Đếm ca thiếu] --> B[Tìm hiểu cách ghi]\n  B --> C[Thử giả định khác]"),
    h("Three mechanisms you can simulate", "Ba cơ chế có thể mô phỏng"),
    p("The training file from lesson 0.1 gives us a complete reference. Imagine losing a score whenever an independent coin lands a certain way. In this simulation the chance of loss has nothing to do with any user characteristic or the score itself, which is missing completely at random, or MCAR.", "Tệp training ở bài 0.1 cho ta mốc đầy đủ. Bạn hình dung mất điểm khi đồng xu độc lập rơi vào mặt nào đó. Trong mô phỏng này khả năng mất không liên quan đặc điểm người dùng hay điểm, gọi là thiếu hoàn toàn ngẫu nhiên (MCAR)."),
    p("Now suppose the recording device often fails during risky work. You still know which work was risky, and within each risk group the loss is independent of the score. This is missing at random, or MAR, because the observed information explains the dependence of missingness on the outcome.", "Giả sử thiết bị ghi hay hỏng khi làm việc rủi ro. Bạn vẫn biết công việc nào rủi ro và trong mỗi nhóm, việc mất độc lập với điểm. Đây là thiếu ngẫu nhiên (MAR) vì thông tin quan sát giải thích sự phụ thuộc giữa việc thiếu và kết quả."),
    p("Suppose two users score four and ten, but the second hides the result to avoid questions. Dropping the blank leaves an average of four instead of seven. If a device failure caused the same blank, we could investigate other users of that device. The reason for the loss determines what the remaining information can tell us.", "Giả sử hai người có điểm 4 và 10, nhưng người thứ hai giấu kết quả vì ngại bị hỏi. Bỏ ô trống, bạn chỉ thấy trung bình 4 thay vì 7. Nếu cùng ô trống ấy xuất hiện vì máy hỏng, ta còn có thể hỏi những người dùng cùng thiết bị xem họ gặp lỗi gì. Chính lý do thiếu quyết định liệu thông tin còn lại có giúp ta sửa sai được hay không."),
    p("Finally, imagine that people with high error scores hide their results even when you compare people with the same experience and risk. The missing value itself still affects whether you see it. This is missing not at random, or MNAR, and the observed values alone cannot generally settle how severe the distortion is.", "Cuối cùng, người có điểm lỗi cao giấu kết quả ngay cả khi bạn so người cùng kinh nghiệm và rủi ro. Chính giá trị thiếu vẫn tác động đến việc bạn thấy nó hay không. Đây là thiếu không ngẫu nhiên (MNAR), riêng giá trị quan sát thường không đủ xác định méo nặng đến đâu."),
    chay(`import numpy as np
import pandas as pd

d = pd.read_csv("training.csv")
y = d.error_score
u = np.random.default_rng(7).random(len(d))
print("complete", round(y.mean(), 3))
for name, chance in [("MCAR", .3), ("MAR", np.where(d.risky_work, .7, .1)),
                     ("MNAR", np.where(y >= 8, .7, .1))]:
    observed = y.mask(u < chance)
    print(name, observed.isna().sum(), round(observed.isna().mean(), 3),
          round(observed.dropna().mean(), 3))
    print(observed.isna().groupby(d.risky_work).mean().round(3).to_dict())`,
      `complete 6.533
MCAR 899 0.3 6.513
{0: 0.298, 1: 0.304}
MAR 803 0.268 6.12
{0: 0.097, 1: 0.698}
MNAR 884 0.295 5.658
{0: 0.239, 1: 0.436}`, "python"),
    p("The random numbers are reused so you can change the loss rule while keeping the underlying draws fixed. Each rule supplies a probability of hiding the score, and the mask replaces selected values with missing entries. The printouts give the count, overall fraction and observed mean, followed by missing fractions for ordinary and risky work. Compare routine dots with high-risk crosses.", "Dãy ngẫu nhiên dùng lại để bạn đổi luật mất mà giữ lượt rút nền. Mỗi luật cho xác suất giấu điểm, mặt nạ thay giá trị được chọn bằng ô thiếu. Kết quả in số đếm, phần thiếu chung và trung bình quan sát rồi phần thiếu ở việc thường và rủi ro. So chấm việc thường với dấu nhân việc rủi ro."),
    hinh({ x: [0, 80], y: [0, 4], truc: ["Missing (%)", "Thiếu (%)", "", ""], ve: [
      { doan: [[29.8, 3], [30.4, 3]], mau: "xam" },
      { diem: [[29.8, 3]], mau: "xanh", r: 6 },
      { diem: [[30.4, 3]], mau: "cam", kieu: "x" },
      { tai: [30.1, 3.38], chu: "MCAR", mau: "den" },
      { doan: [[9.7, 2], [69.8, 2]], mau: "xam" },
      { diem: [[9.7, 2]], mau: "xanh", r: 6 },
      { diem: [[69.8, 2]], mau: "cam", kieu: "x" },
      { tai: [39.75, 2.38], chu: "MAR", mau: "den" },
      { doan: [[23.9, 1], [43.6, 1]], mau: "xam" },
      { diem: [[23.9, 1]], mau: "xanh", r: 6 },
      { diem: [[43.6, 1]], mau: "cam", kieu: "x" },
      { tai: [33.75, 1.38], chu: "MNAR", mau: "den" }
    ] },
      "Missing scores under three simulated rules.", "Điểm thiếu theo ba luật mô phỏng."),
    p("Which rule separates the groups most?", "Luật nào tách hai nhóm xa nhất?"),
    p("A difference between risk groups can challenge the idea of completely random loss. It cannot prove that the remaining loss is independent of the unseen score. Talk to the people who maintain the recording system and look for a second source of measurements.", "Khác biệt giữa nhóm rủi ro có thể thách thức ý tưởng mất hoàn toàn ngẫu nhiên. Nó không chứng minh phần mất còn lại độc lập với điểm chưa thấy. Bạn trao đổi với người quản lý hệ thống ghi và tìm nguồn đo thứ hai."),
    h("What can you put in the blank?", "Có thể điền gì vào ô trống?"),
    p("For a daily status report you might fill missing scores with the observed group average. That keeps the group mean unchanged, but all the invented scores sit at the center and make the spread look smaller. Filling every blank with the overall mean can also erase genuine differences between groups.", "Với báo cáo trạng thái, bạn có thể điền điểm thiếu bằng trung bình nhóm quan sát. Trung bình nhóm giữ nguyên nhưng mọi điểm dựng đều nằm ở tâm khiến độ phân tán trông nhỏ hơn. Điền mọi ô bằng trung bình chung còn có thể xoá khác biệt thật giữa nhóm."),
    p("Multiple imputation builds several plausible completed datasets. Think of asking several informed colleagues to propose different missing scores, then running the same analysis on each proposal. The variation across answers tells you how much the unknown values matter.", "Điền nhiều lần (multiple imputation) dựng vài bộ dữ liệu hoàn chỉnh hợp lý. Bạn hình dung nhờ vài đồng nghiệp có thông tin đề xuất điểm thiếu khác nhau rồi chạy cùng phân tích trên từng đề xuất. Biến động giữa đáp án cho biết giá trị chưa biết quan trọng ra sao."),
    p("For multiple imputation, <code>statsmodels.imputation.mice</code> lets you build completed datasets and pool estimates using Rubin’s rules. Suppose five datasets give an average within-dataset variance of four and a between-estimate variance of one. Total variance is four plus one times one plus one fifth, giving 5.2. The extra fifth accounts for using a finite number of imputations.", "Khi điền nhiều lần, bạn có thể dùng <code>statsmodels.imputation.mice</code> để dựng các bộ dữ liệu rồi gộp ước lượng theo quy tắc Rubin. Giả sử có 5 bộ, độ bất định đo bằng phương sai trong mỗi bộ trung bình là 4, còn phương sai giữa năm ước lượng là 1. Phương sai chung khi ấy là 4 cộng 1 nhân với một cộng một phần năm, tức 5,2. Phần cộng thêm phản ánh việc ta chỉ tạo hữu hạn bộ dữ liệu."),
    loi("An analyst runs dropna on the whole table because only complete rows seem safe. A missing optional comment then removes a perfectly good score. Restrict any exclusion to fields the question actually needs and report the denominator before and after.", "Nhà phân tích chạy dropna cả bảng vì nghĩ chỉ dòng đầy đủ mới an toàn. Một bình luận tuỳ chọn bị thiếu làm mất điểm hoàn toàn hợp lệ. Bạn chỉ loại theo trường câu hỏi thực sự cần và báo mẫu số trước lẫn sau."),
    p("Imagine that the safety lead has set a threshold of 6.5 points for an extra inspection. The complete-case average would keep the team below it, and the group-based estimate comes close enough that rounding to a single decimal place could change the apparent decision. The one-point shift moves the estimate comfortably across the threshold.", "Bạn hình dung trưởng nhóm đặt ngưỡng 6,5 điểm để kiểm tra thêm. Trung bình ca đầy đủ giữ đội dưới ngưỡng, còn ước lượng theo nhóm gần đến mức làm tròn một chữ số thập phân có thể đổi quyết định nhìn thấy. Dịch một điểm đưa ước lượng hẳn qua ngưỡng."),
    p("The risk-dependent rule hides 803 of 3,000 scores, over a quarter of the table. Reporting only the mean of 6.12 for the remaining 2,197 users would leave the lead unaware that most risky-work scores are missing. Include missing counts by group and explain how observed scores supplied the replacements.", "Với 3.000 người đủ điều kiện, luật mô phỏng theo rủi ro làm mất 803 điểm, tức hơn một phần tư bảng. Nếu chỉ báo trung bình 6,12 điểm của 2.197 người còn lại, trưởng nhóm sẽ không biết mình đang bỏ sót phần lớn điểm ở nhóm làm việc rủi ro. Vì vậy báo cáo cần ghi cả số điểm thiếu theo nhóm và cách dùng điểm quan sát để điền."),
    p("In a live system, the best investment may be to recover the missing measurements rather than refine the filling method. A second log might reveal that a particular device failed to upload its results. If recovery is impossible, you can still use what you know about the equipment to choose a defensible range of scenarios.", "Trong hệ thống thật, đầu tư tốt nhất có thể là khôi phục phép đo thiếu thay vì tinh chỉnh cách điền. Log thứ hai có thể cho thấy thiết bị cụ thể không tải được kết quả. Nếu không thể khôi phục, bạn vẫn dùng hiểu biết về thiết bị để chọn khoảng kịch bản có căn cứ."),
    p("An interviewer might ask whether complete-case analysis always biases a regression coefficient, the expected change in score for a unit change in a predictor. If missingness depends only on work type already included in a correctly specified model, complete cases can still estimate that coefficient correctly. The overall mean can nevertheless shift because risky work loses more observations.", "Trong bài phỏng vấn, bạn có thể gặp câu hỏi liệu bỏ ca thiếu có luôn làm sai hệ số hồi quy, tức mức thay đổi dự kiến của điểm lỗi khi một yếu tố tăng một đơn vị. Nếu điểm chỉ thiếu theo loại công việc đã đưa vào mô hình và mô hình mô tả đúng quan hệ, phân tích ca đầy đủ vẫn có thể ước lượng đúng hệ số. Thế nhưng trung bình chung vẫn dễ lệch vì nhóm rủi ro mất nhiều người hơn."),
    p("Keep a separate flag for each formerly missing score so the next analyst can distinguish observed measurements from filled values. A count of three thousand completed rows can otherwise look like three thousand actual measurements.", "Khi điền điểm, bạn giữ thêm một cột đánh dấu ô nào từng bị thiếu để người làm báo cáo sau này có thể tách điểm quan sát khỏi điểm đã điền. Ba nghìn dòng đầy đủ nếu không có cờ dễ trông như ba nghìn phép đo thật."),
    p("In the simulated report, that distinction is especially important for risky work. Almost seven in ten scores in that group disappear, so the apparent completeness depends heavily on the filling rule.", "Trong báo cáo mô phỏng, phân biệt ấy đặc biệt quan trọng với công việc rủi ro. Gần bảy trên mười điểm nhóm ấy biến mất nên độ đầy đủ nhìn thấy phụ thuộc mạnh vào luật điền."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use the MAR rule above and compare complete cases, group means and repeated random fills within risk groups.", "Dùng luật MAR bên trên rồi so ca đầy đủ, trung bình nhóm và điền ngẫu nhiên lặp trong nhóm rủi ro."],
    ["Check how much the overall mean would rise if every missing score were one point higher than the group estimate.", "Kiểm trung bình chung tăng bao nhiêu nếu mọi điểm thiếu cao hơn ước lượng nhóm một điểm."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

d = pd.read_csv("training.csv")
rng = np.random.default_rng(7)
risk = d.risky_work
y = d.error_score.mask(rng.random(len(d)) < np.where(risk, .7, .1))
filled = y.fillna(y.groupby(risk).transform("mean"))
for values in [d.error_score, y, filled]:
    print(values.count(), round(values.mean(), 3), round(values.std(), 3))
means = []
for _ in range(30):
    draw = y.copy()
    for _, group in y.groupby(risk):
        missing = group[group.isna()].index
        draw.loc[missing] = rng.choice(group.dropna(), len(missing), replace=True)
    means.append(draw.mean())
print("draws", round(np.mean(means), 3), round(np.std(means, ddof=1), 3))
print("sensitivity", round((filled + y.isna()).mean(), 3))`,
      `3000 6.533 2.796
2197 6.12 2.691
3000 6.498 2.441
draws 6.495 0.023
sensitivity 6.766`, "python"),
    p("The first lines recreate the risk-dependent loss. The group calculation supplies one observed mean for each missing entry, and the loop prints the number of known values, mean and standard deviation for three versions. Compare the last two spreads with the complete reference.", "Dòng đầu tạo lại việc mất phụ thuộc rủi ro. Phép tính nhóm cấp trung bình quan sát cho mỗi ô thiếu, vòng lặp in số giá trị biết, trung bình và độ lệch chuẩn cho ba phiên bản. Bạn so hai độ phân tán cuối với mốc đầy đủ."),
    p("Each repetition starts from the incomplete scores and samples observed donors from the same risk group with replacement. The printed spread describes variation across these thirty fills only. This teaching exercise holds the donor pool fixed and does not supply a formal interval for the population mean.", "Mỗi lần bắt đầu từ điểm thiếu rồi rút giá trị quan sát cùng nhóm rủi ro có hoàn lại. Độ phân tán in ra chỉ mô tả biến động qua ba mươi lần điền. Bài minh hoạ giữ nguồn giá trị cố định và chưa cung cấp khoảng suy luận chính thức cho trung bình tổng thể."),
    p("The last line adds one only where the original score was missing. This sensitivity check asks what happens if the missing cases systematically differ from the observed ones. A decision that changes under a small shift deserves more investigation. Check each dot against 6.5.", "Dòng cuối cộng một chỉ ở nơi điểm gốc thiếu. Phép kiểm độ nhạy hỏi chuyện gì xảy ra nếu ca thiếu khác ca quan sát có hệ thống. Quyết định đổi theo dịch chuyển nhỏ đáng điều tra thêm. Đối chiếu từng chấm với 6,5."),
    hinh({ x: [5.9, 7], y: [0, 4], truc: ["Mean score", "Điểm trung bình", "", ""], ve: [
      { doan: [[6.5, 0], [6.5, 4]], mau: "xam", net: "dut" },
      { diem: [[6.12, 3]], chu: ["Observed", "Quan sát"], mau: "xanh" },
      { diem: [[6.498, 2]], chu: ["Filled 6.498", "Đã điền 6,498"], mau: "xanh" },
      { diem: [[6.766, 1]], chu: "+1", mau: "cam" }
    ] },
      "Sensitivity of the mean to imputation.", "Độ nhạy của trung bình khi điền điểm."),
    p("The middle dot is just below 6.5 before rounding.", "Trước khi làm tròn, chấm giữa vẫn dưới 6,5."),
  ],
  tuKiem: [
    [["Can MCAR still reduce precision?", "MCAR vẫn có thể làm giảm độ chính xác không?"], ["Yes, fewer observations remain. Even unbiased sampling can leave you with a noisier estimate.", "Có, còn ít quan sát hơn. Dù lấy mẫu không lệch bạn vẫn có ước lượng nhiễu hơn."]],
    [["Why does MAR depend on what you recorded?", "Vì sao MAR phụ thuộc thứ đã ghi?"], ["The risk label explains loss in the example. Losing that label removes information needed to account for the pattern.", "Nhãn rủi ro giải thích mất điểm trong ví dụ. Mất nhãn ấy làm mất thông tin cần để xử lý mẫu hình."]],
    [["Does filling the mean restore the original spread?", "Điền trung bình có khôi phục độ phân tán gốc không?"], ["It places every filled value at the center. That usually understates variation.", "Nó đặt mọi giá trị điền ở tâm. Cách ấy thường đánh giá thấp biến động."]],
    [["Can a missingness table prove MAR?", "Bảng tỷ lệ thiếu có chứng minh MAR không?"], ["It shows patterns among observed fields. The relationship with unseen values needs additional assumptions or data.", "Nó cho mẫu hình giữa trường quan sát. Quan hệ với giá trị chưa thấy cần giả định hay dữ liệu thêm."]],
  ],
  phongVan: [
    [["What do you do first with missing data?", "Bạn làm gì đầu tiên khi gặp dữ liệu thiếu?"], ["“I’d count missing values by field and by relevant group. Then I’d trace how the measurement was supposed to reach the table.”", "“Em đếm giá trị thiếu theo trường và nhóm liên quan. Sau đó em lần theo đường phép đo phải đi tới bảng.”"]],
    [["How would you explain an imputed result?", "Bạn giải thích kết quả đã điền thế nào?"], ["“I’d report how much was missing and what assumptions supplied the values. I’d show whether a plausible change to those assumptions would alter the decision.”", "“Em báo thiếu bao nhiêu và giả định nào cung cấp giá trị. Em cho thấy đổi giả định hợp lý có làm quyết định khác đi không.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-2-4-hai-bien", "2.4 — Relationships between two variables, and Simpson’s paradox", "2.4 — Quan hệ giữa hai biến, và nghịch lý Simpson"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "8.2 — Events, conditional probability and independence", "8.2 — Biến cố, xác suất có điều kiện và độc lập"),
  ],
});
