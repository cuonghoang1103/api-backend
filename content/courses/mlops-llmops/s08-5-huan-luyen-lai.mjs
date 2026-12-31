import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["LabFlow now lets people reserve a room thirty days ahead. The monitoring job flags the new booking pattern immediately, but attendance for many of those reservations is still unknown. You’ll write a rule that distinguishes an investigation from a training request and decide what evidence a reviewer needs before changing production.", "LabFlow đã cho phép đặt phòng trước ba mươi ngày. Công việc giám sát báo ngay kiểu đặt mới nhưng nhiều lượt chưa có kết quả điểm danh. Bạn sẽ viết luật phân biệt yêu cầu điều tra với yêu cầu huấn luyện rồi chọn bằng chứng người duyệt cần trước khi đổi bản production."],
  noiDung: [
    h("Three ways to start a training job",
      "Ba cách khởi động công việc huấn luyện"),
    p("A retraining trigger is a rule that requests a fresh candidate from a training pipeline. The rule can run on a schedule, react to changes in inputs or respond to measured quality. Each method answers a different question about whether the next training run is likely to be useful.",
      "Điều kiện kích hoạt huấn luyện lại (retraining trigger) là luật yêu cầu pipeline tạo ứng viên mới. Luật có thể chạy theo lịch, phản ứng với thay đổi đầu vào hoặc dựa vào chất lượng đo được. Mỗi cách trả lời một câu hỏi khác về khả năng lượt huấn luyện tới có ích."),
    p("A schedule is easy to operate when labels arrive regularly. A team might check every Monday whether enough new outcomes are available to justify training. Without a freshness check, the job can repeatedly fit the same data and produce another version for somebody to review.",
      "Lịch dễ vận hành khi nhãn tới đều. Đội có thể kiểm mỗi thứ Hai xem đã có đủ kết quả mới để huấn luyện chưa. Nếu bỏ phép kiểm độ mới, công việc có thể liên tục học từ cùng dữ liệu rồi sinh thêm phiên bản cho người khác duyệt."),
    p("A drift trigger asks whether the bookings reaching the service have changed. Lesson 8.2 compared two windows using distribution measures, but the policy change gives LabFlow a particularly useful boundary. Count the fraction of bookings beyond seven days and the team can see immediately how much traffic lies outside the old training range.",
      "Điều kiện theo trôi dạt (drift trigger) theo dõi thay đổi trong tập lượt đặt mà dịch vụ nhận. Bài 8.2 so hai cửa sổ bằng các thước đo phân phối, còn quy định mới cho LabFlow một ranh giới dễ hiểu. Đếm tỷ lệ lượt đặt trước hơn bảy ngày là đội thấy ngay bao nhiêu lưu lượng nằm ngoài phạm vi huấn luyện cũ."),

    p("A performance trigger waits for outcomes and checks the model against an agreed quality requirement. It offers direct evidence of a problem, but the delay described in lesson 8.3 can leave the service exposed for weeks. During that wait, the team can restrict automatic actions for the new group and investigate the inputs.",
      "Điều kiện theo hiệu năng (performance trigger) chờ kết quả rồi kiểm model theo yêu cầu chất lượng đã thống nhất. Nó cho bằng chứng trực tiếp về vấn đề nhưng độ trễ ở bài 8.3 có thể khiến dịch vụ chịu rủi ro nhiều tuần. Trong lúc chờ, đội có thể hạn chế hành động tự động cho nhóm mới rồi điều tra đầu vào."),
    bang([["Trigger", "Điều kiện"], ["When it helps", "Khi hữu ích"], ["What can go wrong", "Điều có thể sai"]],
      [["Schedule", "Theo lịch"], ["New labels arrive predictably", "Nhãn mới tới đều"], ["Repeated work on unchanged data", "Lặp việc trên dữ liệu giữ nguyên"]],
      [["Drift", "Trôi dạt"], ["Inputs change before labels arrive", "Đầu vào đổi trước khi có nhãn"], ["A harmless change starts expensive jobs", "Thay đổi vô hại khởi động việc tốn tài nguyên"]],
      [["Performance", "Hiệu năng"], ["Outcomes are mature and comparable", "Kết quả đủ chín và so được"], ["Detection comes too late for immediate action", "Phát hiện quá muộn để hành động ngay"]]),
    h("What is worth investigating?",
      "Điều gì đáng điều tra?"),
    p("The October change creates a group that the earlier model never saw. A warning should send the operator to the booking rules and feature pipeline first. A unit conversion error can also produce extreme lead times, and training on those corrupted values would make the problem harder to undo.",
      "Thay đổi tháng 10 tạo nhóm mà model trước đây chưa từng gặp. Cảnh báo nên dẫn người trực tới quy định đặt phòng và pipeline đặc trưng trước. Lỗi đổi đơn vị cũng có thể sinh thời gian đặt trước cực lớn, huấn luyện trên giá trị hỏng ấy sẽ khiến vấn đề khó sửa hơn."),
    p("A quality check should include both ranking and the size of the predicted risk. ROC AUC measures how often an absent booking ranks above an attended one, with ties counting as half. The absolute gap between mean prediction and observed absence rate measures whether the model is estimating the overall workload reasonably.",
      "Phép kiểm chất lượng cần xét cả khả năng xếp hạng và độ lớn rủi ro dự đoán. ROC AUC đo xác suất lượt vắng xếp cao hơn lượt có mặt, bằng điểm thì tính nửa. Chênh lệch tuyệt đối giữa dự đoán trung bình và tỷ lệ vắng quan sát được cho biết model ước lượng tổng công việc có hợp lý không."),
    p("For this exercise, investigate when more than ten percent of bookings exceed seven days. Request training after labels mature when AUC drops below 0.75 or the absolute gap exceeds ten percentage points. These are illustrative rules for LabFlow, and a production team should choose its thresholds using historical variation and the cost of wrong decisions.",
      "Trong bài này ta điều tra khi hơn mười phần trăm lượt vượt bảy ngày. Khi nhãn đã đủ chín, ta yêu cầu huấn luyện nếu AUC dưới 0,75 hoặc chênh lệch tuyệt đối vượt mười điểm phần trăm. Đây là luật minh hoạ cho LabFlow, đội vận hành cần chọn ngưỡng theo dao động lịch sử và hậu quả của quyết định sai."),
    soDo("A[Check inputs] --> B[Wait for mature outcomes] --> C[Train candidate] --> D[Compare on later data] --> E[Human approval]", "A[Kiểm đầu vào] --> B[Chờ kết quả đủ chín] --> C[Huấn luyện ứng viên] --> D[So trên dữ liệu sau đó] --> E[Người duyệt]"),
    h("Keep a trigger from becoming a loop",
      "Ngăn điều kiện kích hoạt thành vòng lặp"),
    p("A training request should name the data snapshot, the reason and the model that raised the alert. If another check sees the same event while the job is running, reuse the existing request. A waiting period after each run can prevent repeated alerts from launching overlapping jobs, provided a serious incident can still reach a human.",
      "Yêu cầu huấn luyện cần ghi bản chụp dữ liệu, lý do và model đã phát cảnh báo. Nếu lần kiểm khác gặp cùng sự kiện trong lúc công việc đang chạy, bạn dùng lại yêu cầu hiện có. Khoảng nghỉ sau từng lượt có thể ngăn cảnh báo lặp khởi động công việc chồng nhau, miễn là sự cố nghiêm trọng vẫn đến được người trực."),
    p("Which rows should the next run learn from? An expanding window keeps the full history, which can let old booking rules dominate after a policy change. A sliding window drops older rows, but a very short one may contain too few mature outcomes. Replay both choices at earlier cutoffs and compare them on the next untouched period.",
      "Lần sau nên học từ những dòng nào? Cửa sổ mở rộng giữ toàn bộ lịch sử nên sau khi đổi quy định, dữ liệu cũ có thể lấn át. Cửa sổ trượt bỏ dần dòng cũ nhưng nếu quá ngắn thì có thể còn quá ít nhãn đã chốt. Bạn thử lại cả hai cách ở những mốc trước đây rồi so trên giai đoạn kế tiếp chưa dùng."),
    p("The candidate needs a later evaluation window that training never touched. Compare it with the deployed version on both old and new booking types, and keep a final check for the decision threshold and contact budget. A reviewer should see the results, the limitations and the proposed recovery plan before authorizing a rollout.",
      "Ứng viên cần cửa sổ đánh giá muộn hơn mà quá trình huấn luyện chưa đụng tới. Bạn so với bản đang chạy trên cả kiểu đặt cũ và mới rồi kiểm lần cuối ngưỡng quyết định cùng giới hạn liên hệ. Người duyệt cần thấy kết quả, giới hạn và kế hoạch phục hồi trước khi cho phép phát hành."),
    p("Some teams automate both training and deployment. Google describes continuous training, or CT, with checks on the data and candidate before release. LabFlow adds a human decision because the new booking group can change how many people receive reminders, and the team wants someone accountable for that choice.",
      "Nhiều đội tự động hoá cả huấn luyện lẫn triển khai. Google mô tả huấn luyện liên tục (CT) với các bước kiểm dữ liệu và ứng viên trước khi phát hành. LabFlow chọn thêm người duyệt vì nhóm đặt mới có thể làm thay đổi số người nhận lời nhắc và đội muốn có người chịu trách nhiệm cho quyết định ấy."),
    p("A feedback loop occurs when a prediction changes the world that supplies the next training labels. A high score can cause a reminder, which may help the person attend. If the next training job uses the resulting attendance without recording the action, it can learn that the bookings needing reminders were safe all along.",
      "Vòng phản hồi (feedback loop) xảy ra khi dự đoán làm thay đổi thế giới cung cấp nhãn huấn luyện tiếp theo. Điểm cao có thể kích hoạt lời nhắc khiến người dùng tới phòng. Nếu lần huấn luyện sau dùng kết quả có mặt mà bỏ qua hành động đã thực hiện, model có thể học rằng lượt cần nhắc vốn đã an toàn."),
    p("Record the prediction, the action actually taken and the eventual outcome together. For an approved experiment, a comparison group can help estimate the effect of the action. The training and serving consistency discussion in <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-1-3-skew-no-ky-thuat\">1.3 — Training–serving skew and ML-specific technical debt</a> also matters here because features must reflect what was known at the moment of prediction.",
      "Bạn ghi cùng nhau dự đoán, hành động thực tế và kết quả cuối. Trong thí nghiệm đã được duyệt, nhóm đối chiếu có thể giúp ước lượng tác động của hành động. Phần nhất quán lúc huấn luyện và phục vụ ở <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-1-3-skew-no-ky-thuat\">1.3 — Lệch giữa lúc huấn luyện và lúc phục vụ, và nợ kỹ thuật riêng của ML</a> cũng liên quan vì đặc trưng phải phản ánh thứ đã biết vào lúc dự đoán."),
    loi("A team connects every drift alarm to an automatic production update because it wants the fastest possible recovery. A broken feature job then feeds bad data into training and the new release amplifies the error. Automate the request and evaluation, then require a person to approve the exact candidate.",
      "Có đội nối mọi báo động trôi dạt với cập nhật production tự động vì muốn phục hồi nhanh nhất. Công việc tạo đặc trưng hỏng đưa dữ liệu sai vào huấn luyện rồi bản mới khuếch đại lỗi. Bạn tự động hoá yêu cầu và đánh giá rồi để người duyệt đúng ứng viên."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> and save the solution as triggers.py. Run python triggers.py and identify the three measurements reported after the row count.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> rồi lưu lời giải thành triggers.py. Chạy python triggers.py rồi xác định ba số đo sau số lượng dòng."],
    ["Compare the decisions before and after labels mature for September and for all bookings from October onward. Explain why the later window contains more rows than October alone.", "So quyết định trước và sau khi nhãn đủ chín cho tháng 9 và mọi lượt từ tháng 10 trở đi. Giải thích vì sao cửa sổ sau nhiều dòng hơn riêng tháng 10."],
    ["Raise the drift threshold to 0.80 and rerun. Decide whether the performance rule can still request training and write the evidence you would require before promotion.", "Nâng ngưỡng trôi dạt lên 0,80 rồi chạy lại. Xác định luật hiệu năng còn yêu cầu huấn luyện được không rồi viết bằng chứng bạn cần trước khi thăng cấp."],
  ],
  giai: [
    chay(`from lab import fit, data, month, features
from sklearn.metrics import roc_auc_score

model = fit()[1]
for label, frame in [("Sep", data[month == 9]), ("Oct+", data[month >= 10])]:
    score = model.predict_proba(frame[features])[:, 1]
    outside = (frame.lead_hours > 168).mean()
    auc = roc_auc_score(frame.no_show, score)
    gap = abs(frame.no_show.mean() - score.mean())
    print(label, len(frame), f"{outside:.3f}", f"{auc:.3f}", f"{gap:.3f}")
    for mature in [False, True]:
        investigate = outside > .10
        retrain = mature and (auc < .75 or gap > .10)
        print("mature", mature, "review", investigate, "train", retrain)`,
      `Sep 2880 0.000 0.774 0.005
mature False review False train False
mature True review False train False
Oct+ 3169 0.760 0.724 0.217
mature False review True train False
mature True review True train True`, 'python'),
    p("The script selects the tree model and compares September with all bookings from October onward. That second window includes 193 November bookings, which explains the count of 3169. In each window the script scores the rows, counts the fraction above 168 hours and calculates AUC and the absolute difference between observed and predicted rates.",
      "Script chọn model cây rồi so tháng 9 với mọi lượt đặt từ tháng 10 trở đi. Cửa sổ thứ hai có thêm 193 lượt tháng 11 nên tổng cộng là 3169. Trong mỗi cửa sổ, script chấm từng dòng, tính tỷ lệ vượt 168 giờ rồi tính AUC và chênh lệch tuyệt đối giữa tỷ lệ quan sát và dự đoán."),

    p("Notice that the script prints all three measurements before entering the loop. We can do that because the synthetic file already contains the eventual outcomes. The loop then replays both decisions, using mature to prevent a training request based on unavailable labels. A live job would leave AUC and the gap blank until that evidence arrived.",
      "Bạn để ý script in cả ba số đo trước khi vào vòng lặp vì tệp giả lập đã có sẵn kết quả cuối. Vòng lặp phát lại quyết định ở hai thời điểm, dùng cờ mature để chặn yêu cầu huấn luyện dựa trên nhãn chưa có. Công việc thật sẽ để trống AUC và chênh lệch cho tới khi có bằng chứng ấy."),

    p("September passes both checks. From October onward, about 76 percent of bookings exceed the former limit, the AUC is 0.724 and the mean gap is 0.217. Both quality conditions justify a training request after the labels arrive, even if the higher drift threshold suppresses the input warning.",
      "Tháng 9 qua cả hai phép kiểm. Từ tháng 10 trở đi, khoảng 76 phần trăm lượt vượt giới hạn cũ, AUC là 0,724 và chênh lệch trung bình là 0,217. Cả hai điều kiện chất lượng đều đủ để yêu cầu huấn luyện sau khi có nhãn, kể cả khi ngưỡng trôi dạt cao hơn làm mất cảnh báo đầu vào."),
    p("The request still needs a clean snapshot and an evaluation on later bookings before it can produce an approved release. In lesson 8.6 the setting changes to LabFlow sensors, where you can practice detecting a change in readings before deciding how to respond.",
      "Yêu cầu vẫn cần bản chụp sạch và đánh giá trên lượt đặt muộn hơn trước khi có bản phát hành được duyệt. Sang bài 8.6, bạn chuyển sang cảm biến LabFlow để luyện phát hiện thay đổi trong số đo trước khi quyết định cách ứng phó."),
  ],
  tuKiem: [
    [["Why check the data pipeline before training?", "Sao kiểm pipeline dữ liệu trước khi huấn luyện?"], ["A broken feature job can look like a population change. Correcting the source first prevents the candidate from learning an accidental transformation.", "Công việc tạo đặc trưng hỏng có thể trông giống thay đổi tổng thể. Sửa nguồn trước giúp ứng viên khỏi học phép biến đổi vô tình."]],
    [["Can a drift alert justify immediate action without labels?", "Cảnh báo trôi dạt có cho phép hành động ngay khi chưa có nhãn không?"], ["It can justify investigating a new population or restricting a risky action. It cannot establish how many predictions were wrong without reliable outcomes.", "Nó có thể là căn cứ điều tra nhóm mới hoặc hạn chế hành động rủi ro. Muốn biết bao nhiêu dự đoán sai vẫn cần kết quả đáng tin."]],
    [["Why keep a later window for the candidate?", "Sao giữ cửa sổ sau cho ứng viên?"], ["Training on the period that revealed the problem can improve performance on those same rows. A later untouched window gives a more credible test of generalization.", "Huấn luyện trên giai đoạn làm lộ vấn đề có thể cải thiện điểm trên chính những dòng ấy. Cửa sổ muộn hơn chưa dùng cho phép thử khả năng tổng quát đáng tin hơn."]],
    [["How can reminders distort future training data?", "Lời nhắc làm lệch dữ liệu huấn luyện sau thế nào?"], ["A reminder may prevent the very absence the model predicted. Recording the intervention helps distinguish observed attendance under the policy from what might have happened without it.", "Lời nhắc có thể ngăn đúng lần vắng mà model dự đoán. Ghi lại can thiệp giúp phân biệt việc có mặt quan sát được dưới chính sách với khả năng xảy ra nếu thiếu can thiệp."]],
  ],
  phongVan: [
    [["Would you retrain every time a metric crosses its threshold?", "Bạn huấn luyện lại mỗi lần chỉ số qua ngưỡng chứ?"], ["“I’d first check sample size, label coverage and whether the pipeline changed. If the evidence holds up, I’d submit one training request for that snapshot and compare the candidate with the current release.”", "“Em kiểm cỡ mẫu, phạm vi có nhãn và pipeline có đổi không trước. Nếu bằng chứng vẫn đủ, em gửi một yêu cầu huấn luyện cho bản chụp ấy rồi so ứng viên với bản đang chạy.”"]],
    [["Who decides whether the new model goes live?", "Ai quyết định khi nào model mới lên production?"], ["“I’d automate the evaluation and attach the results to the exact version. The service owner would review the new group, the reminder budget and the rollback plan before approving a limited rollout.”", "“Em tự động hoá đánh giá rồi gắn kết quả vào đúng phiên bản. Người phụ trách dịch vụ xem nhóm mới, giới hạn nhắc và kế hoạch quay lui trước khi duyệt phát hành giới hạn.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-8-6-lab", "8.6 — 🧪 Lab 8: A drift report and alert decision for LabFlow sensor data", "8.6 — 🧪 Lab chương 8: Báo cáo drift và quyết định cảnh báo cho dữ liệu cảm biến LabFlow"),
  lien: [link("mlops-llmops", "mlops-1-3-skew-no-ky-thuat", "1.3 — Training–serving skew and ML-specific technical debt", "1.3 — Lệch giữa lúc huấn luyện và lúc phục vụ, và nợ kỹ thuật riêng của ML"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
