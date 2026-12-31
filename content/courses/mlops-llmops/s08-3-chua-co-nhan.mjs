import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The October dashboard shows a sudden rise in high-risk bookings. The room manager wants to know whether the predictor has become less accurate, but many of those appointments are still weeks away. You’ll use the evidence available today, plan a small audit and decide which conclusions must wait for outcomes.", "Bảng tháng 10 cho thấy số lượt đặt rủi ro cao tăng mạnh. Người quản lý phòng muốn biết bộ dự đoán có kém chính xác đi không, nhưng nhiều buổi hẹn còn cách vài tuần. Bạn sẽ dùng bằng chứng đang có, lên kế hoạch kiểm mẫu nhỏ và xác định kết luận nào phải chờ kết quả."],
  noiDung: [
    h("When does a label exist?",
      "Khi nào có nhãn?"),
    p("A label is the outcome used to check a prediction. For LabFlow, no_show can be settled only after the appointment and the attendance recording period have ended. A booking for next month can have a score today and still lack a usable label for weeks.",
      "Nhãn (label) là kết quả dùng để kiểm dự đoán. Với LabFlow, no_show chỉ chốt được sau buổi hẹn và thời hạn ghi nhận có mặt. Lượt đặt cho tháng sau có điểm ngay hôm nay nhưng có thể vài tuần nữa mới có nhãn dùng được."),
    p("The example dataset contains the eventual outcome on every row because the generator creates the whole story at once. In a live system, keep the prediction time, scheduled start and time the outcome became available. Join predictions to outcomes by booking and revision so an edited appointment does not inherit the label of an earlier plan.",
      "Bộ dữ liệu ví dụ có kết quả cuối trên mọi dòng vì chương trình sinh cả câu chuyện một lần. Trong hệ thống thật, bạn lưu thời điểm dự đoán, giờ bắt đầu dự kiến và lúc có kết quả. Bạn ghép dự đoán với kết quả theo lượt đặt và lần sửa để buổi hẹn đã đổi không nhận nhãn của kế hoạch cũ."),
    soDo("A[Score at booking] --> B[Wait for appointment] --> C[Confirm attendance] --> D[Join by revision] --> E[Evaluate]", "A[Chấm lúc đặt] --> B[Chờ buổi hẹn] --> C[Xác nhận có mặt] --> D[Ghép theo lần sửa] --> E[Đánh giá]"),
    p("A cohort is a group defined by a common event, here the month of booking. A cohort is mature when enough time has passed for its outcomes to be observed under a stated rule. Compare cohorts at similar ages, or report exactly which bookings have become eligible for evaluation.",
      "Nhóm cùng kỳ (cohort) gồm các trường hợp có chung một sự kiện, ở đây là tháng đặt. Nhóm đủ chín (mature) khi đã qua đủ thời gian để quan sát kết quả theo quy tắc công bố trước. Bạn so các nhóm cùng độ tuổi hoặc báo rõ lượt nào đã đủ điều kiện đánh giá."),
    p("From October, customers can book up to thirty days ahead. If you look only at appointments that have already happened, you will see mostly short lead times. Those bookings can have a different absence rate from the ones still waiting, so early results can paint a misleading picture of the whole month.",
      "Từ tháng 10, khách được đặt trước tới ba mươi ngày. Nếu chỉ nhìn buổi đã diễn ra, bạn sẽ thấy chủ yếu lượt đặt gần. Nhóm ấy có thể có tỷ lệ vắng khác nhóm còn chờ nên kết quả sớm dễ làm ta hiểu sai cả tháng."),
    h("Signals available before the outcome",
      "Tín hiệu có trước kết quả"),
    p("A proxy is an observable quantity used as an indirect clue about something harder to measure. The share of bookings above the reminder threshold is a useful proxy for workload. It tells the team how many follow-ups to expect, while accuracy still depends on the outcomes.",
      "Chỉ số thay thế (proxy) là thứ quan sát được dùng làm manh mối gián tiếp về điều khó đo hơn. Tỷ lệ lượt vượt ngưỡng nhắc là chỉ số thay thế hữu ích cho khối lượng việc. Nó cho đội biết cần chuẩn bị bao nhiêu lần liên hệ, còn độ chính xác vẫn phụ thuộc kết quả thật."),
    p("The distribution of scores tells a richer story than the mean. Two months could have the same average even if one has many more very high and very low scores. Use fixed intervals across both months, as in the reference and current windows of lesson 8.2, so that a change in counts reflects a change in the data.",
      "Phân phối điểm kể được nhiều hơn số trung bình. Hai tháng có thể cùng trung bình dù một tháng có nhiều điểm rất cao và rất thấp hơn hẳn. Bạn giữ các khoảng cố định qua hai tháng như cửa sổ tham chiếu và hiện tại ở bài 8.2 để số lượng đổi phản ánh dữ liệu đổi."),
    bang([["Signal", "Tín hiệu"], ["Question it answers", "Câu hỏi trả lời được"]],
      [["Mean score", "Điểm trung bình"], ["How much absence risk does the model assign overall?", "Model ước lượng rủi ro vắng chung bao nhiêu?"]],
      [["Share above threshold", "Tỷ lệ trên ngưỡng"], ["How many bookings might trigger follow-up?", "Bao nhiêu lượt có thể cần liên hệ?"]],
      [["Missing history", "Thiếu lịch sử"], ["Did an input source stop supplying data?", "Nguồn đầu vào có ngừng cấp dữ liệu không?"]],
      [["Attendance coverage", "Phạm vi có nhãn"], ["Which predictions can we evaluate now?", "Dự đoán nào đã đánh giá được?"]]),
    p("In lesson 8.1 we distinguished changes in inputs from changes in the relationship between inputs and outcomes. A score shift can follow an input change even if the predictor is still useful. Check the new booking window and feature availability before deciding that a new training run is necessary.",
      "Bài 8.1 phân biệt thay đổi đầu vào với thay đổi mối quan hệ giữa đầu vào và kết quả. Điểm có thể dịch theo đầu vào dù bộ dự đoán vẫn hữu ích. Bạn kiểm thời hạn đặt mới và tình trạng đặc trưng trước khi quyết định cần huấn luyện lại."),
    p("NannyML’s CBPE estimates measures such as accuracy or AUC from the predicted probabilities before labels arrive. It relies on calibration, meaning that bookings scored near 0.12 should be absent about 12 percent of the time. In October the tree model assigns about 0.12 to bookings scoring below 0.2 but the observed rate is about 0.32, so this approach cannot reliably reveal a change in the relationship between inputs and outcomes.",
      "CBPE của NannyML ước lượng độ chính xác hoặc AUC từ xác suất dự đoán trước khi có nhãn. Cách này dựa vào việc model còn hiệu chuẩn tốt, nghĩa là nhóm được chấm quanh 0,12 sẽ vắng khoảng 12% số lần. Tháng 10 model cây đoán khoảng 0,12 cho nhóm điểm thấp nhưng tỷ lệ thật khoảng 0,32, nên cách này không phát hiện được khi quan hệ giữa đầu vào và kết quả đổi (concept drift)."),
    h("Getting a small amount of reliable evidence",
      "Lấy một ít bằng chứng đáng tin"),
    p("If automatic attendance records are delayed, ask a reviewer to check a sample of completed appointments against an independent source. Define what counts as an absence and what to do with a cancellation before sampling. Record unresolved cases separately so a missing record never becomes an absence by default.",
      "Nếu bản ghi tự động về việc có mặt tới muộn, bạn nhờ người duyệt kiểm một mẫu buổi đã xong với nguồn độc lập. Trước khi lấy mẫu, đội thống nhất thế nào là vắng và xử lý lượt huỷ ra sao. Bạn ghi riêng trường hợp chưa giải quyết để thiếu bản ghi không bị mặc định thành vắng."),
    p("Stratified sampling divides the population into groups and samples within each one. Here we take up to fifty bookings from each lead-time group to make sure the new group is visible. For a population estimate, weight each group by its actual share of bookings rather than giving both groups equal influence.",
      "Lấy mẫu phân tầng (stratified sampling) chia tổng thể thành các nhóm rồi lấy mẫu trong từng nhóm. Ở đây ta lấy tối đa năm mươi lượt mỗi nhóm thời gian đặt trước để chắc chắn nhìn thấy nhóm mới. Muốn ước lượng cho tổng thể, bạn dùng tỷ trọng thật của từng nhóm thay vì cho hai nhóm ảnh hưởng ngang nhau."),
    p("The sample can be noisy even when the selection is random. The resampling technique in <a href=\"/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap\">4.3 — The bootstrap: confidence intervals without formulas</a> can help estimate uncertainty once you have enough observations. A small audit is especially useful for finding a failure worth investigating, such as a large difference between predicted and observed rates in one group.",
      "Mẫu vẫn có thể nhiễu dù chọn ngẫu nhiên. Kỹ thuật lấy mẫu lại ở <a href=\"/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap\">4.3 — Bootstrap: khoảng tin cậy không cần công thức</a> giúp ước lượng mức bất định khi có đủ quan sát. Đợt kiểm nhỏ đặc biệt hữu ích để tìm lỗi đáng điều tra, chẳng hạn tỷ lệ dự đoán và tỷ lệ quan sát lệch xa trong một nhóm."),
    p("Implicit feedback is a user action that may tell us something about the prediction without directly supplying a label. A person who clicks a reminder may be more engaged, but clicking does not prove attendance. Record the action separately and check whether the people who respond differ from those who stay silent.",
      "Phản hồi ngầm (implicit feedback) là hành động người dùng có thể gợi ý điều gì đó về dự đoán mà chưa trực tiếp cung cấp nhãn. Người bấm lời nhắc có thể quan tâm hơn nhưng thao tác ấy chưa chứng minh họ có mặt. Bạn ghi riêng hành động rồi kiểm người phản hồi có khác nhóm im lặng không."),
    loi("A team treats every unconfirmed appointment as a no-show because it needs a daily accuracy chart. The chart then deteriorates whenever more people book far in advance. Keep pending outcomes distinct and show the eligible count beside every quality metric.",
      "Có đội coi mọi buổi chưa xác nhận là vắng vì cần biểu đồ độ chính xác hằng ngày. Biểu đồ xấu đi mỗi khi có thêm người đặt xa. Bạn giữ riêng kết quả đang chờ rồi hiện số lượt đủ điều kiện cạnh từng chỉ số chất lượng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> and save the solution as audit.py. Run python audit.py and read the first two lines for each month before looking at any sampled outcomes.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> rồi lưu lời giải thành audit.py. Chạy python audit.py và đọc hai dòng đầu từng tháng trước khi xem kết quả lấy mẫu."],
    ["Calculate the fraction above 0.5 and explain what the shift means for reminder capacity. Decide what you can report to the room manager at this point.", "Tính tỷ lệ từ 0,5 rồi giải thích thay đổi ấy có ý nghĩa gì với công suất nhắc lịch. Quyết định lúc này bạn báo được gì cho người quản lý phòng."],
    ["Treat the sample as a retrospective audit of completed bookings. Compare mean scores with observed rates by group, then explain why averaging the two October sample rates would give the wrong population weighting.", "Coi mẫu là đợt kiểm lại các lượt đã hoàn thành. So điểm trung bình với tỷ lệ quan sát theo nhóm rồi giải thích vì sao lấy trung bình hai tỷ lệ mẫu tháng 10 sẽ cho trọng số tổng thể sai."],
  ],
  giai: [
    chay(`from lab import fit, sep, oct_data, features
import numpy as np

model = fit()[1]
for name, frame in [("Sep", sep), ("Oct", oct_data)]:
    score = model.predict_proba(frame[features])[:, 1]
    print(name, len(score), f"{score.mean():.3f}", (score >= .5).sum())
    counts = np.histogram(score, bins=[0, .2, .5, 1])[0]
    print("bins", counts.tolist())
    rng = np.random.default_rng(42)
    for group in [frame.lead_hours <= 168, frame.lead_hours > 168]:
        ids = np.flatnonzero(group)
        if not len(ids):
            continue
        picked = rng.choice(ids, size=50, replace=False)
        labels = frame.no_show.iloc[picked]
        print("group", len(ids), "sample", len(picked),
              "risk", f"{score[picked].mean():.3f}",
              "observed", f"{labels.mean():.3f}")`,
      `Sep 2880 0.174 238
bins [2077, 565, 238]
group 2880 sample 50 risk 0.201 observed 0.320
Oct 2976 0.299 510
bins [1158, 1308, 510]
group 724 sample 50 risk 0.197 observed 0.160
group 2252 sample 50 risk 0.348 observed 0.580`, 'python'),
    p("The first block scores the tree model and reports the count, mean and number at or above 0.5. The histogram counts scores below 0.2, from 0.2 up to 0.5 and from 0.5 through one. The high group grows from 238 of 2880 to 510 of 2976, so the team should plan for more follow-ups.",
      "Khối đầu chấm model cây rồi báo số lượng, trung bình và số lượt từ 0,5. Biểu đồ tần số đếm điểm dưới 0,2, từ 0,2 tới dưới 0,5 và từ 0,5 tới một. Nhóm cao tăng từ 238 trên 2880 lên 510 trên 2976 nên đội cần chuẩn bị liên hệ nhiều hơn."),
    p("The script resets the random generator for each month so the audit can be repeated. It finds row positions on either side of 168 hours, skips an empty group and draws 50 positions without replacement. Only then does it read the simulated outcomes, revealing a rate of 0.580 against a mean prediction of 0.348 for the new October group.",
      "Script đặt lại bộ sinh ngẫu nhiên mỗi tháng để lần sau kiểm lại được. Nó tìm vị trí dòng ở hai phía mốc 168 giờ, bỏ qua nhóm rỗng rồi rút 50 vị trí không lặp. Mãi tới đây mã mới đọc kết quả giả lập, cho thấy tỷ lệ 0,580 so với dự đoán trung bình 0,348 của nhóm mới tháng 10."),

    p("The long group accounts for 2252 of 2976 October bookings, so it deserves much more weight than the short group. September illustrates a rarer problem. The sample found 16 absences in 50 bookings against a full-month rate of 0.169, and a binomial calculation puts the chance of drawing at least 16 at about 0.7 percent.",
      "Nhóm đặt xa chiếm 2252 trong 2976 lượt tháng 10 nên cần trọng số lớn hơn nhiều so với nhóm gần. Tháng 9 minh hoạ một chuyện hiếm hơn. Mẫu có 16 lượt vắng trong 50 lượt trong khi tỷ lệ cả tháng là 0,169, theo phép tính nhị thức thì xác suất rút được ít nhất 16 lượt vắng chỉ khoảng 0,7%."),

    p("At that September rate, roughly 95 percent of samples of 50 would land between 8 and 28 percent. To express uncertainty about the underlying rate instead, use a 95 percent Wilson confidence interval. It runs from 0.21 to 0.46 for the September estimate of 0.320 and from 0.44 to 0.71 for the October estimate of 0.580, still above the predicted 0.348 in the long group.",
      "Với tỷ lệ tháng 9 ấy, khoảng 95% mẫu cỡ 50 cho kết quả từ 8% tới 28%. Còn muốn diễn tả mức bất định của tỷ lệ thật từ mẫu đã rút, bạn dùng khoảng tin cậy Wilson 95%. Khoảng này là 0,21–0,46 cho ước lượng 0,320 tháng 9 và 0,44–0,71 cho ước lượng 0,580 tháng 10, vẫn cao hơn mức dự đoán 0,348 ở nhóm đặt xa."),
  ],
  tuKiem: [
    [["Can an increase in high scores establish that accuracy fell?", "Điểm cao tăng có chứng minh độ chính xác giảm không?"], ["The increase describes what the model predicts. You need comparable outcomes to learn whether those predictions became less accurate.", "Mức tăng mô tả dự đoán của model. Bạn cần kết quả so sánh được để biết các dự đoán ấy có kém chính xác đi không."]],
    [["Why group by booking month instead of arrival date of labels?", "Sao nhóm theo tháng đặt thay vì ngày nhãn tới?"], ["It keeps the original prediction population together. Grouping by label arrival can mix model versions and favor cases whose outcomes appear quickly.", "Cách này giữ chung tập lượt dự đoán ban đầu. Nhóm theo ngày nhãn tới có thể trộn phiên bản model và thiên về trường hợp có kết quả nhanh."]],
    [["Why avoid using reminder clicks as attendance labels?", "Sao tránh dùng lần bấm lời nhắc làm nhãn có mặt?"], ["A click measures engagement with the message. Someone can click and still miss the appointment, and a person who never clicks may attend.", "Lần bấm đo mức tương tác với tin nhắn. Người bấm vẫn có thể vắng còn người chưa từng bấm vẫn có thể tới."]],
    [["Why weight the sampled groups?", "Sao phải gán trọng số cho nhóm lấy mẫu?"], ["Equal sample sizes give equal influence to groups of different sizes. Population weights restore the contribution of each group to the overall estimate.", "Cỡ mẫu bằng nhau cho các nhóm lớn nhỏ khác nhau ảnh hưởng ngang nhau. Trọng số tổng thể khôi phục phần đóng góp của mỗi nhóm vào ước lượng chung."]],
  ],
  phongVan: [
    [["What would you tell the manager on the first day of October?", "Ngày đầu tháng 10 bạn báo gì cho quản lý?"], ["“I’d show the change in lead times and the expected workload, then check whether the new inputs are within our tested range. I’d give a date for the first eligible audit and keep the accuracy claim open until then.”", "“Em cho xem thời gian đặt trước đã đổi ra sao và lượng việc dự kiến rồi kiểm đầu vào mới có nằm trong phạm vi đã thử không. Em hẹn ngày kiểm mẫu đầu tiên đủ điều kiện rồi chờ tới đó mới kết luận về độ chính xác.”"]],
    [["What if labels never arrive?", "Nếu nhãn không bao giờ tới thì sao?"], ["“I’d look for an independent review process for a small representative sample. If that’s impossible, I’d report input and behavior signals with their limits and reconsider whether this decision can safely depend on the model.”", "“Em tìm quy trình duyệt độc lập cho mẫu nhỏ đại diện. Nếu không làm được, em báo tín hiệu đầu vào và hành vi kèm giới hạn rồi xem lại quyết định này có nên phụ thuộc vào model không.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-8-4-metric-he-thong", "8.4 — Model service metrics in Prometheus and Grafana", "8.4 — Chỉ số dịch vụ model trên Prometheus và Grafana"),
  lien: [link("statistics-data-science", "stats-ds-4-3-bootstrap", "4.3 — The bootstrap: confidence intervals without formulas", "4.3 — Bootstrap: khoảng tin cậy không cần công thức"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
