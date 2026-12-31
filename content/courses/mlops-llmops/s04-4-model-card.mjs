import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The September report says the tree model ranks bookings well. A month later the reminder team asks whether it was ever tested on bookings made three weeks in advance. You’ll build a model card that answers that question and a dataset record that explains why the original evaluation could not cover those bookings.", "Báo cáo tháng 9 cho thấy model cây xếp hạng lượt đặt khá tốt. Một tháng sau, đội nhắc lịch hỏi liệu bản này từng được thử với lượt đặt trước ba tuần chưa. Bạn sẽ viết thẻ model trả lời câu hỏi đó và hồ sơ dữ liệu giải thích vì sao lần đánh giá đầu chưa thể bao phủ nhóm này."],
  noiDung: [
    h("Two documents for two readers",
      "Hai tài liệu cho hai người đọc"),
    p("A model card is a short report for someone deciding whether to use a particular model. The approach described by Mitchell and colleagues in 2019 puts intended use, evaluation conditions and limitations alongside performance. A service owner should be able to read the card and tell when to ask for another evaluation.",
      "Thẻ model (model card) là báo cáo ngắn cho người đang quyết định có dùng một model cụ thể hay không. Cách làm của Mitchell và cộng sự năm 2019 đặt mục đích sử dụng, điều kiện đánh giá và giới hạn cạnh kết quả. Người quản lý dịch vụ đọc xong cần biết lúc nào phải yêu cầu đánh giá lại."),
    p("Suppose another team wants to reuse the booking data for a different predictor. The datasheet proposed by Gebru and colleagues in 2018 helps them ask why the data exists, what it contains, how it was collected, preprocessed and labeled, and how it may be used, distributed and maintained. Record that history once for each snapshot and let the model cards link to it.",
      "Giả sử đội khác muốn dùng dữ liệu đặt phòng để huấn luyện bộ dự đoán mới. Hồ sơ dữ liệu (datasheet) do Gebru và cộng sự đề xuất năm 2018 giúp họ tìm hiểu động cơ tạo bộ dữ liệu, thành phần, cách thu thập, tiền xử lý và gán nhãn, mục đích dùng, cách phân phối và bảo trì. Bạn ghi lịch sử ấy một lần cho từng bản chụp rồi để các thẻ model trỏ về đó."),

    soDo("A[Dataset snapshot] --> B[Datasheet] --> C[Training run] --> D[Model card] --> E[Release review]", "A[Bản chụp dữ liệu] --> B[Hồ sơ dữ liệu] --> C[Lượt huấn luyện] --> D[Thẻ model] --> E[Duyệt phát hành]"),
    p("In LabFlow the data is synthetic, which means a program generated the rows instead of collecting them from people. That makes the lab reproducible and lets us change the booking rules deliberately. It also means our evaluation provides no evidence that users in a real building would behave the same way.",
      "Dữ liệu LabFlow là dữ liệu giả lập, nghĩa là chương trình sinh các dòng thay vì thu thập từ người thật. Nhờ thế ta lặp lại được bài tập và chủ động thay đổi quy định đặt phòng. Kết quả đánh giá vì vậy chưa cho biết người dùng ở một toà nhà thật có hành xử như vậy hay không."),
    h("A datasheet for the booking generator",
      "Hồ sơ bộ sinh lượt đặt"),
    bang([["Field", "Mục"], ["Entry for this exercise", "Nội dung trong bài"]],
      [["Purpose", "Mục đích"], ["Practice ranking bookings for reminders", "Tập xếp hạng lượt đặt để nhắc lịch"]],
      [["Origin", "Nguồn"], ["Generator from lesson 0.1 with fixed seed 2027", "Bộ sinh ở bài 0.1 với hạt giống 2027"]],
      [["Population", "Phạm vi"], ["12000 bookings from July into November 2026", "12000 lượt đặt từ tháng 7 sang tháng 11 năm 2026"]],
      [["Outcome", "Kết quả"], ["Generated absence flag for each booking", "Cờ vắng được sinh cho từng lượt"]],
      [["History", "Lịch sử"], ["Counts and rates before the current row", "Số lượt và tỷ lệ trước dòng hiện tại"]],
      [["Maintenance", "Bảo trì"], ["Regenerate from the recorded script and compare counts", "Sinh lại từ mã đã lưu rồi đối chiếu số dòng"]]),
    p("The generator updates the user history after each row. In a real booking system the previous booking may still be in the future, so its outcome might be unknown when a new prediction is made. A production datasheet should describe when each outcome becomes available and how the feature job avoids using it early.",
      "Bộ sinh cập nhật lịch sử người dùng sau mỗi dòng. Trong hệ thống đặt phòng thật, buổi đã đặt trước đó có thể còn chưa diễn ra nên lúc dự đoán lượt mới ta chưa biết kết quả. Hồ sơ dùng trên production cần ghi khi nào có từng kết quả và cách bộ tính đặc trưng tránh lấy dữ liệu quá sớm."),
    p("The reminder flag is simulated as an existing condition, and the generator uses it when deciding absence. That makes it appropriate for this exercise only when the reminder status is already known. A system deciding whether to send the first reminder needs a different input contract and a careful evaluation of the action.",
      "Cờ đã nhắc là điều kiện có sẵn trong mô phỏng, bộ sinh dùng nó khi quyết định vắng hay có mặt. Vì thế ta chỉ dùng bộ dự đoán này khi đã biết trạng thái nhắc lịch. Hệ thống quyết định có gửi lời nhắc đầu tiên hay không cần quy ước đầu vào khác và phải đánh giá kỹ tác động của hành động ấy."),
    h("A model card for the tree candidate",
      "Thẻ model cho ứng viên dùng cây"),
    bang([["Field", "Mục"], ["Entry for LabFlow", "Nội dung ở LabFlow"]],
      [["Identity", "Danh tính"], ["Version two in the example registry, depth three", "Phiên bản hai trong kho mẫu, độ sâu ba"]],
      [["Training", "Huấn luyện"], ["Bookings made in July and August, seven features", "Lượt đặt tháng 7 và 8, bảy đặc trưng"]],
      [["Intended use", "Mục đích"], ["Prioritize follow-up on existing bookings", "Ưu tiên theo dõi các lượt đã đặt"]],
      [["Excluded use", "Ngoài phạm vi"], ["Automatic cancellation or denial of access", "Tự huỷ lượt hoặc từ chối quyền vào phòng"]],
      [["Evaluation", "Đánh giá"], ["September holdout, October follow-up", "Giữ lại tháng 9, theo dõi tháng 10"]],
      [["Owner", "Phụ trách"], ["Reminder service team, review after policy changes", "Đội nhắc lịch, xem lại khi quy định đổi"]]),
    p("The card should link to the exact run, file digest and data snapshot when you publish it. Attach the threshold policy separately so the team can tell whether a change in reminders came from a new model or a new decision rule. Record the date of each evaluation and keep the original results available.",
      "Khi công bố, bạn gắn vào thẻ đúng run, mã băm tệp và bản chụp dữ liệu. Bạn đính kèm riêng chính sách ngưỡng để đội biết số lời nhắc đổi do model mới hay do luật quyết định mới. Mỗi lần đánh giá cần có ngày và giữ lại kết quả ban đầu cho người đọc đối chiếu."),
    p("On Hugging Face the card is a README.md with a YAML block at the top. Fields such as license, datasets, metrics and base_model make it searchable, while the prose explains why September tells us nothing about bookings three weeks ahead.",
      "Trên Hugging Face, thẻ là tệp README.md có khối YAML ở đầu. Các trường như license, datasets, metrics và base_model giúp máy tìm kiếm, còn phần văn bản giải thích vì sao tháng 9 chưa cho biết gì về lượt đặt trước ba tuần."),
    p("A slice is a group of rows selected by a rule that matters to the user of the model. Here a booking made more than seven days in advance belongs to a group that did not exist during training. That makes lead time a useful slice even before anyone knows whether the model performs badly there.",
      "Nhóm con (slice) gồm những dòng chọn theo một quy tắc có ý nghĩa với người dùng model. Ở đây lượt đặt trước hơn bảy ngày thuộc nhóm chưa có lúc huấn luyện. Vì vậy thời gian đặt trước là cách chia nhóm đáng xem ngay cả khi chưa biết model có làm tệ ở đó hay không."),
    p("The overall ranking score is ROC AUC, the probability of ordering an absent booking above an attended one with ties counting as half. Recall measures the share of actual absences caught by the rule, here a score of at least 0.5. The mean predicted risk and actual absence rate give us a quick check on whether the total number of absences is plausible.",
      "Điểm xếp hạng chung là ROC AUC, xác suất xếp lượt vắng cao hơn lượt có mặt, bằng điểm thì tính nửa. Độ bao phủ (recall) đo tỷ lệ lượt vắng thật được luật bắt trúng, ở đây là điểm từ 0,5. Rủi ro dự đoán trung bình và tỷ lệ vắng thật giúp ta kiểm nhanh tổng số lượt vắng dự kiến có hợp lý hay không."),
    p("A release reviewer might also ask about users with no prior bookings. Their historical rate defaults to zero, which looks like a perfect attendance record unless the reader also sees the count. Record the number of first-time bookings and compare their scores with those of returning users before making a claim about either group.",
      "Người duyệt còn có thể hỏi về người chưa từng đặt phòng. Tỷ lệ vắng mặc định bằng không trông giống lịch sử đi đủ nếu người đọc không thấy số lượt. Bạn ghi số lượt đặt lần đầu rồi so điểm với nhóm quay lại trước khi kết luận về nhóm nào."),
    loi("A reviewer lists only the September AUC because the whole month was held out. A later reader may assume that every booking type was represented. Include the population and the count for each slice, even when no score can be calculated.",
      "Người duyệt chỉ ghi AUC tháng 9 vì đã giữ lại cả tháng để kiểm. Người đọc sau có thể tưởng mọi kiểu đặt phòng đều có mặt trong đó. Bạn ghi phạm vi và số dòng cho từng nhóm, kể cả khi không tính được điểm."),
    p("For a small slice, a few extra absences can move the reported rate considerably. The interval estimates in <a href=\"/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay\">4.4 — Confidence intervals: what \"95%\" really means</a> help communicate that uncertainty. In the card, give the reader counts as well as rates and explain how you handle groups with too little data.",
      "Với nhóm nhỏ, thêm vài lượt vắng cũng có thể làm tỷ lệ thay đổi đáng kể. Ước lượng khoảng ở <a href=\"/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay\">4.4 — Khoảng tin cậy: \"95%\" thật ra nghĩa là gì</a> giúp bạn trình bày mức bất định ấy. Trong thẻ, bạn cho người đọc cả số lượng lẫn tỷ lệ rồi giải thích cách xử lý nhóm quá ít dữ liệu."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> to produce an evaluation table for the tree model. Predict which September row will have no score and explain why.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> và <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> để lập bảng đánh giá model cây. Đoán dòng nào tháng 9 sẽ thiếu điểm và giải thích lý do."],
    ["Save the solution as card.py and run python card.py. Label the four decimals after each count, then compare the two October groups and write one limitation for the card.", "Lưu lời giải thành card.py rồi chạy python card.py. Ghi tên bốn số thập phân sau số lượng, so hai nhóm tháng 10 rồi viết một giới hạn vào thẻ."],
    ["Change the decision threshold to 0.3 and rerun. Identify the metric affected by this change and say which part of the card would need a new revision.", "Đổi ngưỡng quyết định thành 0,3 rồi chạy lại. Chỉ ra chỉ số chịu ảnh hưởng và phần nào của thẻ cần cập nhật."],
  ],
  giai: [
    chay(`from lab import fit, sep, oct_data, features
from sklearn.metrics import roc_auc_score
import numpy as np

model = fit()[1]
for name, frame in [("Sep", sep), ("Oct", oct_data)]:
    score = model.predict_proba(frame[features])[:, 1]
    for label, mask in [("all", frame.lead_hours > 0),
                        ("up to 7d", frame.lead_hours <= 168),
                        ("over 7d", frame.lead_hours > 168)]:
        y, s = frame.no_show[mask], score[mask]
        if y.nunique() < 2:
            print(name, label, len(y), "AUC unavailable")
            continue
        recalled = (s[y == 1] >= .5).mean()
        print(name, label, len(y), f"{y.mean():.3f}", f"{s.mean():.3f}",
              f"{roc_auc_score(y, s):.3f}", f"{recalled:.3f}")`,
      `Sep all 2880 0.169 0.174 0.774 0.277
Sep up to 7d 2880 0.169 0.174 0.774 0.277
Sep over 7d 0 AUC unavailable
Oct all 2976 0.517 0.299 0.726 0.275
Oct up to 7d 724 0.163 0.184 0.797 0.263
Oct over 7d 2252 0.631 0.336 0.650 0.276`, 'python'),
    p("The script chooses the tree candidate from the two fitted models and scores each month once. Three selection rules then give us the whole month, bookings up to 168 hours ahead and bookings beyond that limit. September has no examples in the last group, so the check for two distinct outcomes prevents a meaningless AUC calculation.",
      "Script chọn ứng viên dùng cây trong hai model đã huấn luyện rồi chấm mỗi tháng một lần. Ba điều kiện lọc lần lượt lấy cả tháng, lượt đặt trước tối đa 168 giờ và lượt vượt giới hạn ấy. Tháng 9 không có ví dụ nào ở nhóm cuối nên phép kiểm có đủ hai kết quả giúp ta tránh tính AUC vô nghĩa."),

    p("In October the group above seven days has 2252 rows and an actual rate of 0.631 against a mean score of 0.336. The model underestimates absences there by almost thirty percentage points. For the short bookings both averages are much closer, so the overall figure hides the size of the problem for long bookings.",
      "Tháng 10, nhóm trên bảy ngày có 2252 dòng với tỷ lệ vắng thật 0,631 trong khi điểm trung bình là 0,336. Model ước lượng thiếu gần ba mươi điểm phần trăm ở nhóm này. Với lượt đặt gần, hai số sát nhau hơn nhiều nên số chung che mất mức độ nghiêm trọng ở nhóm đặt xa."),
    p("Lowering the threshold changes recall by including more rows in the selection, while the scores and their ordering stay fixed. Update the decision rule and its measured consequences in the card. A sensible restriction for this release is to review long bookings separately until a candidate passes an evaluation covering them.",
      "Hạ ngưỡng làm recall đổi vì nhiều dòng được chọn hơn, còn điểm và thứ tự giữ nguyên. Bạn cập nhật luật quyết định và kết quả đo được vào thẻ. Với bản này, đội nên xem riêng lượt đặt xa cho tới khi có ứng viên qua được đánh giá trên nhóm ấy."),
  ],
  tuKiem: [
    [["Why document the generator seed?", "Vì sao ghi hạt giống bộ sinh?"], ["It helps another engineer reproduce the synthetic rows with the same script. Keep the script revision too because a different generator can produce different data from the same seed.", "Nó giúp kỹ sư khác tái tạo các dòng giả lập bằng cùng script. Bạn giữ cả phiên bản script vì đổi bộ sinh thì cùng hạt giống vẫn có thể cho dữ liệu khác."]],
    [["Is an empty slice evidence of good performance?", "Nhóm trống có chứng minh model làm tốt không?"], ["The model has no observed examples in that group. Mark the result unavailable and make the missing coverage explicit in the intended use.", "Ta chưa quan sát được ví dụ nào trong nhóm đó. Bạn ghi kết quả chưa có và nêu rõ phạm vi còn thiếu trong phần mục đích sử dụng."]],
    [["Why include the contact threshold?", "Vì sao ghi ngưỡng liên hệ?"], ["Recall depends on which scores trigger action. Two services using the same model can reach different numbers of people because their thresholds differ.", "Recall phụ thuộc vào điểm nào kích hoạt hành động. Hai dịch vụ dùng cùng model có thể liên hệ số người khác nhau vì đặt ngưỡng khác nhau."]],
    [["Does a match between the two averages establish calibration?", "Hai số trung bình khớp nhau đã chứng minh xác suất chuẩn chưa?"], ["Errors in different groups can cancel out in the average. Compare predicted and observed rates in several score ranges before drawing that conclusion.", "Sai số ở các nhóm có thể triệt tiêu nhau khi tính trung bình. Bạn so tỷ lệ dự đoán và quan sát ở nhiều khoảng điểm trước khi kết luận."]],
  ],
  phongVan: [
    [["What would you put on the first page of a model card?", "Bạn đưa gì lên trang đầu của thẻ model?"], ["“I’d give the version, the decision it supports and the cases where we have evidence. Here I’d flag bookings beyond seven days immediately because the September evaluation contained none.”", "“Em ghi phiên bản, quyết định mà model hỗ trợ và các trường hợp đã có bằng chứng. Ở đây em đánh dấu ngay nhóm đặt trước hơn bảy ngày vì tháng 9 chưa có lượt nào như vậy.”"]],
    [["How do you keep the card useful after release?", "Làm sao giữ thẻ hữu ích sau phát hành?"], ["“I’d tie it to the release and keep a dated evaluation history. When the booking policy changes, I’d ask the owner to review coverage and publish results for the new group before expanding use.”", "“Em gắn thẻ với bản phát hành và giữ lịch sử đánh giá có ngày. Khi quy định đặt phòng đổi, em đề nghị người phụ trách kiểm lại phạm vi rồi công bố kết quả nhóm mới trước khi mở rộng sử dụng.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-4-5-anh-phuc-vu", "4.5 — Building lean serving images for models", "4.5 — Dựng ảnh phục vụ model gọn nhẹ"),
  lien: [link("statistics-data-science", "stats-ds-4-4-khoang-tin-cay", "4.4 — Confidence intervals: what \"95%\" really means", "4.4 — Khoảng tin cậy: \"95%\" thật ra nghĩa là gì"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
