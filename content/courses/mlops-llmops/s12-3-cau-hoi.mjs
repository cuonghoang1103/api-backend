import { bai, h, p, loi, soDo, chay, link } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["The interviewer asks how you choose a threshold. You have a definition ready, but the next question is how many actual cases your choice would miss. This lesson gives you forty practice questions and a working example you can use to make your answer specific.","Người phỏng vấn hỏi bạn chọn ngưỡng thế nào. Bạn đã có định nghĩa sẵn nhưng câu tiếp theo là lựa chọn ấy bỏ sót bao nhiêu ca thật. Bài này có bốn mươi câu luyện cùng ví dụ chạy được để bạn trả lời cụ thể."],
  noiDung: [
    h("Practice the second question", "Tập trả lời câu hỏi thứ hai"),
    p("Keep the first answer short. State the decision, give a reason and offer a piece of evidence. If you have only simulated a technique, name the simulation. For a service you have never operated, describe what you would measure before changing it.", "Bạn trả lời ngắn trước. Bạn nêu quyết định, đưa lý do rồi dẫn một bằng chứng. Nếu chỉ mô phỏng kỹ thuật, bạn nói rõ mô phỏng nào. Với dịch vụ chưa từng vận hành, mô tả thứ bạn sẽ đo trước khi thay đổi."),
    soDo("A[Question] --> B[Decision] --> C[Evidence] --> D[Follow-up]", "A[Câu hỏi] --> B[Quyết định] --> C[Bằng chứng] --> D[Câu hỏi tiếp]"),
    h("Training and reproducibility", "Huấn luyện và tái lập"),
    p("The first ten questions follow an experiment from its input snapshot to its saved state. Try explaining why each record matters to the next person who has to run the job. Open the answer after giving your own version aloud.", "Mười câu đầu theo một thí nghiệm từ ảnh chụp đầu vào tới trạng thái đã lưu. Bạn thử giải thích vì sao mỗi bản ghi quan trọng với người kế tiếp phải chạy công việc. Mở đáp án sau khi nói thành tiếng phiên bản của mình."),
    ...[
    [["1. What belongs in a training run?","1. Một lượt học cần ghi gì?"],["I record the dataset, code, settings and evaluation window. With those I can explain what produced a score.","Ghi dữ liệu, mã, cấu hình và khoảng kiểm để giải thích điểm số."]],
    [["2. How would you identify a dataset?","2. Bạn nhận diện bộ dữ liệu thế nào?"],["I saved a fingerprint of the CSV and checked a restored copy. For a table I would keep its snapshot identifier and the query.","Em so mã băm CSV. Với bảng, em giữ mã ảnh chụp và truy vấn."]],
    [["3. What separates a parameter from a metric?","3. Tham số khác chỉ số ở đâu?"],["I choose the depth before fitting. I measure AUC afterward on a specified sample.","Em chọn độ sâu trước lúc học rồi đo AUC trên mẫu kiểm."]],
    [["4. What is an artifact?","4. Artifact là gì?"],["It is a file produced or retained by the run. My feature list is an example because the order matters to the caller.","Đó là tệp lưu cùng lượt chạy, chẳng hạn danh sách đặc trưng."]],
    [["5. What does a seed buy you?","5. Seed giúp gì?"],["It controls a random sequence. I still compare the actual outputs because libraries and hardware can change the calculation.","Seed điều khiển chuỗi ngẫu nhiên. Em vẫn so đầu ra vì thư viện và phần cứng có thể làm đổi phép tính."]],
    [["6. How do you detect leakage?","6. Bạn phát hiện rò rỉ thế nào?"],["I check when each value became available. The full-history rate leaked future outcomes and the current answer.","Em kiểm thời điểm có dữ liệu. Tỷ lệ toàn lịch sử làm lộ cả kết quả về sau lẫn đáp án hiện tại."]],
    [["7. What makes a join time-correct?","7. Điều gì khiến phép ghép đúng thời điểm?"],["The lookup uses the same entity and only records available by the decision. A late arrival needs its own availability time.","Ghép đúng người và chỉ dùng bản ghi đã có lúc quyết định."]],
    [["8. When do you need a feature store?","8. Khi nào cần kho đặc trưng?"],["I would consider one when several models share definitions or need fast lookups. My small lab used a Parquet table and a dictionary.","Khi nhiều model cần chung định nghĩa hoặc phải tra nhanh."]],
    [["9. What invalidates a cached fit?","9. Điều gì làm bản khớp đã lưu đệm hết hiệu lực?"],["A different training table, configuration or implementation can change the estimator. I put those versions in the cache key.","Khi đổi bảng học, mã hoặc cấu hình. Em đưa chúng vào khoá."]],
    [["10. How would you resume training?","10. Bạn tiếp tục huấn luyện thế nào?"],["I would restore a complete checkpoint with weights, optimizer and data position. Then I would verify which batch comes next.","Em nạp trọng số, trạng thái tối ưu và vị trí đọc rồi kiểm lô kế."]]
  ].map(([question, answer]) => question.map((text, i) =>
    `<details><summary>${text}</summary><p>${answer[i]}</p></details>`)),
    h("Registry and release decisions", "Kho đăng ký và quyết định phát hành"),
    p("For these questions, imagine somebody is about to replace the model behind the desk's API. The registry keeps approved versions available and the release process decides which version receives requests. The examples describe deployment choices for discussion, with live services untested here.", "Với các câu này, bạn hình dung có người sắp thay model sau API của quầy. Kho đăng ký giữ các bản đã duyệt, quy trình phát hành quyết định bản nào nhận yêu cầu. Ví dụ mô tả lựa chọn triển khai để thảo luận, dịch vụ thật chưa chạy ở đây."),
    ...[
    [["11. What is a model registry?","11. Kho đăng ký model là gì?"],["It is a catalog of model versions with links to their artifacts and approval evidence. It tells the team what can be released.","Kho này liệt kê phiên bản model kèm tệp và bằng chứng duyệt để đội biết bản nào được phép phát hành."]],
    [["12. How does an alias help?","12. Bí danh giúp gì?"],["A name such as champion can point to the approved version. I also record the resolved version because the name can move.","Tên champion trỏ bản đã duyệt. Em ghi cả bản thật vì đích có thể đổi."]],
    [["13. What would you check before promotion?","13. Trước khi duyệt lên bạn kiểm gì?"],["I would compare the candidate and the current model on the same recent sample. I would also check the packaged service under load.","Em so ứng viên với bản hiện hành trên cùng mẫu mới rồi kiểm dịch vụ đã đóng gói dưới tải."]],
    [["14. How do you roll back?","14. Bạn quay lui thế nào?"],["I would route requests to the last working release and verify the actual version serving them. A changed pointer alone might leave old processes running.","Em chuyển yêu cầu về bản tốt gần nhất rồi xác minh bản đang phục vụ. Chỉ đổi con trỏ có thể khiến tiến trình cũ vẫn chạy."]],
    [["15. What is a canary release?","15. Phát hành canary là gì?"],["I send a small fraction of real traffic to the candidate and compare it with the current release. I define a stop condition before starting.","Em gửi một phần nhỏ lưu lượng thật tới ứng viên để so với bản hiện hành. Trước khi bắt đầu, em đặt điều kiện dừng."]],
    [["16. How does shadow traffic work?","16. Lưu lượng chạy bóng hoạt động thế nào?"],["I copy requests to a candidate and keep its answers out of user decisions. I can then compare outputs without sending duplicate reminders.","Sao yêu cầu tới ứng viên nhưng giữ kết quả ngoài quyết định thật."]],
    [["17. Why retain the fitted scaler?","17. Vì sao giữ bộ chuẩn hoá đã học?"],["The classifier expects the scale it saw in training. A new scaler would change the meaning of its inputs.","Model chờ đúng thang đo khi học. Chuẩn hoá lại sẽ đổi nghĩa đầu vào."]],
    [["18. What is the difference between CI and CT?","18. CI và CT khác gì?"],["CI checks source changes. CT starts a new fit when data or a schedule calls for it, even with unchanged code.","CI kiểm mã đổi. CT huấn luyện theo dữ liệu mới hoặc lịch."]],
    [["19. What is training–serving skew?","19. Lệch huấn luyện và phục vụ là gì?"],["Two paths calculate incompatible inputs for the same case. I reproduced it by sending days where the model expected hours.","Cùng ca mà hai đường tính khác nhau, chẳng hạn ngày thay cho giờ."]],
    [["20. What should a smoke test prove?","20. Smoke test nên chứng minh gì?"],["The intended release can load and answer a representative request. I would check the response shape and the resolved model version.","Em kiểm bản định phát hành có nạp được và trả lời yêu cầu mẫu không, rồi đối chiếu cấu trúc phản hồi cùng phiên bản thật."]]
  ].map(([question, answer]) => question.map((text, i) =>
    `<details><summary>${text}</summary><p>${answer[i]}</p></details>`)),
    h("Quality after deployment", "Chất lượng sau triển khai"),
    p("For the next ten, distinguish evidence available immediately from evidence that needs attendance labels. When you hear a percentage, ask what the denominator is. A fraction of flagged cases answers a different question from a fraction of all absences.", "Với mười câu tiếp, bạn phân biệt bằng chứng có ngay với bằng chứng phải đợi nhãn điểm danh. Khi nghe phần trăm, hỏi mẫu số là gì. Tỷ lệ trên ca bị đánh dấu trả lời câu hỏi khác tỷ lệ trên toàn bộ lượt vắng."),
    p("The later logistic model has an AUC of 0.857. That measures ranking. To check calibration, group bookings by predicted probability and compare each group with actual attendance. Even a good ranking can put the right bookings first while assigning the wrong probabilities.", "Model logistic ở giai đoạn sau có AUC 0,857. Điểm ấy đo thứ tự. Để kiểm hiệu chuẩn, bạn nhóm lượt đặt theo xác suất dự đoán rồi so từng nhóm với điểm danh thật. Model có thể đưa đúng lượt lên đầu mà vẫn gán sai xác suất."),
    ...[
    [["21. What is data drift?","21. Trôi dữ liệu là gì?"],["The input population changes over time. LabFlow's longer booking window introduced waits outside the original training range.","Phân bố đầu vào đổi. LabFlow có thêm lượt đặt dài ngày."]],
    [["22. What is concept drift?","22. Trôi khái niệm là gì?"],["The relationship between inputs and outcomes changes. The same kind of booking might become less risky after a new reminder policy.","Quan hệ đầu vào và kết quả đổi, chẳng hạn sau chính sách nhắc mới."]],
    [["23. Can you detect a quality drop without labels?","23. Thiếu nhãn có phát hiện giảm chất lượng được không?"],["I can detect suspicious input or score changes. To confirm a drop in accuracy I need outcomes or another trustworthy evaluation.","Em thấy dấu hiệu qua đầu vào và điểm. Xác nhận cần kết quả thật."]],
    [["24. What does AUC measure?","24. AUC đo gì?"],["It measures how often a positive case ranks ahead of a negative one, with half credit for ties. It leaves the choice of cutoff open.","AUC đo mức thường xuyên ca dương xếp trên ca âm, tính nửa điểm khi hoà. Chỉ số ấy chưa cho biết nên chọn ngưỡng nào."]],
    [["25. What is calibration?","25. Hiệu chuẩn xác suất là gì?"],["A high AUC can coexist with poor calibration. Among many bookings scored near 0.7, I would expect about seventy percent to be absent. I check that agreement across score bands.","Trong nhóm điểm gần 0,7, em kỳ vọng khoảng 70% vắng. Em kiểm theo từng dải vì AUC cao vẫn có thể đi cùng hiệu chuẩn kém."]],
    [["26. Why inspect subgroups?","26. Vì sao xem riêng từng nhóm?"],["The average can hide a concentrated failure. Long bookings accounted for most of my forecast error.","Trung bình có thể che lỗi tập trung. Nhóm đặt dài ngày tạo phần lớn sai số trong lab."]],
    [["27. How do you choose a cutoff?","27. Bạn chọn ngưỡng thế nào?"],["I compare the number of reviews and missed cases at several thresholds. Then I ask how many cases the desk can actually handle.","Em so khối lượng duyệt và ca bỏ sót theo năng lực quầy."]],
    [["28. What is a feedback loop?","28. Vòng phản hồi là gì?"],["Model decisions affect later training data. Reminders may prevent absences, changing the labels that the next model sees.","Quyết định hôm nay đổi dữ liệu ngày mai. Lời nhắc có thể ngăn lượt vắng."]],
    [["29. When would you retrain?","29. Khi nào huấn luyện lại?"],["I would first confirm that data is complete and the problem is worth addressing. Then I would compare the new candidate on a separate period.","Em kiểm dữ liệu đã đủ và vấn đề đáng xử lý chưa. Sau đó em so ứng viên mới trên giai đoạn riêng."]],
    [["30. How do you investigate a sudden score shift?","30. Bạn điều tra điểm đổi đột ngột thế nào?"],["I compare release identifiers, input units and the mix of bookings. A recent change in any of those can explain the symptom.","Em kiểm bản phát hành, đơn vị đầu vào và thành phần lượt đặt."]]
  ].map(([question, answer]) => question.map((text, i) =>
    `<details><summary>${text}</summary><p>${answer[i]}</p></details>`)),
    h("Serving and evaluating an assistant", "Phục vụ và đánh giá trợ lý"),
    p("The last group concerns a simulated LabFlow assistant. A token is a unit the model processes, and attention uses keys and values to relate tokens to earlier context. The GPU and live service scenarios are for reading and have not been run here.", "Nhóm cuối xoay quanh trợ lý LabFlow giả lập. Token là đơn vị model xử lý, cơ chế chú ý dùng khoá và giá trị để liên hệ token với ngữ cảnh trước. Tình huống GPU và dịch vụ thật để đọc hiểu, chưa chạy ở đây."),
    ...[
    [["31. What is a KV cache?","31. KV cache là gì?"],["It retains attention keys and values for earlier tokens. That lets the model reuse intermediate work as it generates the next token.","Nó giữ khoá và giá trị attention để dùng lại khi sinh token tiếp."]],
    [["32. Why can long conversations exhaust memory?","32. Vì sao hội thoại dài có thể hết bộ nhớ?"],["Each active sequence needs space for its cached tokens. Longer sequences and more simultaneous users increase the total.","Mỗi chuỗi cần chỗ lưu token cũ. Chuỗi dài và nhiều phiên đều tốn thêm."]],
    [["33. What is continuous batching?","33. Gom lô liên tục là gì?"],["The server can admit new requests as other sequences finish. That keeps capacity useful without waiting for an entire fixed batch to end.","Máy chủ nhận yêu cầu mới khi chuỗi khác xong, khỏi đợi cả lô."]],
    [["34. What is time to first token?","34. Thời gian tới token đầu là gì?"],["It measures the wait from the request to the first generated token. Queueing and processing the prompt can both contribute.","Thời gian từ yêu cầu đến token đầu, gồm chờ và xử lý prompt."]],
    [["35. What does quantization change?","35. Lượng tử hoá thay đổi gì?"],["Representing values with fewer bits can reduce memory use. I would compare answer quality and speed on the target hardware.","Ít bit hơn có thể tiết kiệm bộ nhớ. Em sẽ kiểm chất lượng trả lời và tốc độ trên phần cứng đích."]],
    [["36. How do you evaluate a prompt change?","36. Bạn đánh giá sửa prompt thế nào?"],["I replay the same questions with the same model and documents. I compare failures by category and keep examples that expose regressions.","Em phát lại cùng câu hỏi với cùng model và tài liệu, so lỗi theo loại rồi giữ các ví dụ phát hiện lỗi tái diễn."]],
    [["37. What is online evaluation?","37. Đánh giá trực tuyến là gì?"],["It measures outcomes from actual usage. I would sample requests under a privacy policy and look for cases missing from the offline set.","Đo kết quả sử dụng thật để tìm ca còn thiếu trong bộ kiểm ngoại tuyến."]],
    [["38. What would you put in an LLM trace?","38. Bạn ghi gì vào trace LLM?"],["I would link the request to the model, prompt version, timing and token counts. I would exclude sensitive text unless an approved process requires it.","Em ghi bản model, prompt, thời gian và số token, lọc dữ liệu nhạy cảm."]],
    [["39. How do you compare cost across features?","39. Bạn so chi phí giữa tính năng thế nào?"],["I group calls by feature and total the usage they incur. Dividing by successful tasks shows where retries or long answers become expensive.","Em cộng mức sử dụng theo tính năng rồi chia cho số tác vụ thành công."]],
    [["40. When is a fallback useful?","40. Khi nào phương án dự phòng hữu ích?"],["A second provider or a manual path can keep a feature available during failure. I would test whether it honors the same access rules and quality limits.","Nhà cung cấp thứ hai hoặc cách xử lý thủ công giúp duy trì tính năng khi lỗi. Em kiểm đường dự phòng có giữ cùng quy tắc truy cập và giới hạn chất lượng không."]]
  ].map(([question, answer]) => question.map((text, i) =>
    `<details><summary>${text}</summary><p>${answer[i]}</p></details>`)),
    h("Take a number into the interview", "Mang một con số vào phỏng vấn"),
    p("For the threshold question, fit the same logistic pipeline on July and August. The September probability array stays fixed while the loop changes the cutoff. The mask selects bookings to review, and hits counts the absences among them. Dividing by all actual absences gives recall, the fraction of absences captured.", "Với câu hỏi ngưỡng, bạn khớp cùng pipeline logistic trên tháng 7–8. Mảng xác suất tháng 9 giữ nguyên khi vòng lặp đổi ngưỡng. Mặt nạ chọn lượt cần duyệt, hits đếm lượt vắng trong đó. Chia cho tổng lượt vắng thật cho recall, tức tỷ lệ lượt vắng bắt được."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`from train import *
model = fit(make_pipeline(StandardScaler(), LogisticRegression()))
scores = model.predict_proba(sep[cols])[:, 1]
for threshold in (.2, .4, .6):
    mask = scores >= threshold
    hits = sep.no_show[mask].sum()
    print(threshold, mask.sum(), hits, f"{hits / sep.no_show.sum():.1%}")`, `0.2 829 284 58.3%
0.4 115 79 16.2%
0.6 13 11 2.3%`, 'python'),
    p("At 0.4 the desk would review 115 bookings and catch 79 of the 487 absences. At 0.2 it would catch many more, but the review list would grow to 829. The interviewer now has enough information to ask whether a fixed queue length would fit the desk better.", "Ở ngưỡng 0,4 quầy sẽ duyệt 115 lượt và bắt 79 trong 487 lượt vắng. Ở 0,2 quầy bắt nhiều hơn hẳn nhưng danh sách duyệt tăng tới 829. Người phỏng vấn giờ có đủ thông tin để hỏi liệu độ dài hàng cố định có hợp quầy hơn không."),
    loi("A candidate says a threshold of 0.4 is optimal because it looks reasonable on September data. Without the price of a missed case or the desk's capacity, that claim has no decision rule behind it.", "Ứng viên nói ngưỡng 0,4 tối ưu vì trông hợp lý trên dữ liệu tháng 9. Thiếu hậu quả khi bỏ sót hoặc năng lực quầy, khẳng định ấy chẳng có quy tắc quyết định làm căn cứ.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Keep the cutoff at 0.4 and compare September with the later sample. Print the total number flagged, actual absences flagged and flagged bookings that ended in attendance.","Giữ ngưỡng 0,4 rồi so tháng 9 với mẫu sau. In tổng số lượt bị đánh dấu, số lượt vắng được đánh dấu và lượt bị đánh dấu nhưng vẫn có mặt."],
    ["Answer question 27 aloud with the numbers in front of you. Ask your partner to challenge the use of the same cutoff after the policy change.","Trả lời thành tiếng câu 27 khi có số liệu trước mặt. Nhờ bạn học phản biện việc dùng cùng ngưỡng sau khi quy định đổi."]
  ],
  giai: [
    chay(`from train import *
model = fit(make_pipeline(StandardScaler(), LogisticRegression()))
for sample in (sep, later):
    score = model.predict_proba(sample[cols])[:, 1]
    sent = sample[score >= .4]
    print(len(sent), sent.no_show.sum(), len(sent) - sent.no_show.sum())`, `115 79 36
2036 1454 582`, 'python'),
    p("The same cutoff produces 115 reviews in September and 2,036 later. The number of flagged attendances climbs from 36 to 582. I would ask the desk for a realistic capacity before promising to review all of those cases.", "Cùng ngưỡng tạo 115 lượt duyệt tháng 9 và 2.036 lượt về sau. Số lượt bị đánh dấu mà có mặt tăng từ 36 lên 582. Tôi sẽ hỏi quầy năng lực thực tế trước khi hứa duyệt hết số ca đó.")
  ],
  tuKiem: [
    [["What evidence supports your choice of threshold?","Bằng chứng nào hỗ trợ chọn ngưỡng?"],["Use the workload and the number of absences caught at each setting. The decision depends on how the desk values both outcomes.","Dùng khối lượng việc và số lượt vắng bắt được ở mỗi thiết lập. Quyết định tuỳ quầy coi trọng hai kết quả ấy thế nào."]],
    [["Why does the same threshold generate more work later?","Vì sao cùng ngưỡng lại tạo nhiều việc hơn về sau?"],["The distribution of scores changes with the new mix of bookings. More reservations now exceed the fixed cutoff.","Phân bố điểm đổi theo thành phần lượt đặt mới. Nhiều lượt hơn giờ vượt ngưỡng cố định."]],
    [["Does a flagged attendance prove that the reminder was wasted?","Đánh dấu lượt có mặt có chứng minh nhắc lịch vô ích không?"],["The historical label only records attendance. A reminder might have influenced that outcome, so estimating its effect requires a separate comparison.","Nhãn lịch sử chỉ ghi có mặt. Lời nhắc có thể ảnh hưởng kết quả nên ước lượng tác động cần phép so riêng."]],
    [["What would you measure after a rollback?","Quay lui xong cần đo gì?"],["Verify the active release and replay the failing request. Then check whether the original symptom has disappeared for real users.","Xác minh bản đang chạy rồi phát lại yêu cầu lỗi. Sau đó kiểm triệu chứng ban đầu đã hết với người dùng thật chưa."]]
  ],
  phongVan: [
    [["How would you pick a threshold for this desk?","Bạn chọn ngưỡng cho quầy này thế nào?"],["“I would ask how many reviews the desk can handle. In September, a cutoff of 0.4 produced 115 reviews and caught 79 absences, but the same rule would overwhelm a small desk later.”","“Em hỏi quầy duyệt được bao nhiêu lượt. Tháng 9 ngưỡng 0,4 tạo 115 lượt duyệt và bắt 79 lượt vắng, nhưng về sau cùng quy tắc sẽ làm quầy nhỏ quá tải.”"]],
    [["Which part of the assistant design have you tested?","Bạn đã thử phần nào của thiết kế trợ lý?"],["“I have practiced measuring workload and comparing versions on a local classifier. For an assistant I would apply that discipline to a fixed question set and then test concurrency on the serving hardware.”","“Em đã luyện đo khối lượng việc và so phiên bản trên bộ phân loại cục bộ. Với trợ lý em sẽ áp dụng cùng cách làm trên bộ câu hỏi cố định rồi kiểm tải đồng thời trên phần cứng phục vụ.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-12-4-chung-chi", "12.4 — Real certifications for MLOps and AI engineers", "12.4 — Chứng chỉ có thật cho MLOps và AI engineer"),
  lien: [
    link("observability-monitoring", "obs-6-1-span-la-gi", "6.1 — A span is an interval with a parent", "6.1 — Một span là một khoảng thời gian có cha"),
    link("mlops-llmops", "mlops-4-1-registry", "4.1 — MLflow Model Registry: versions, aliases and promotion", "4.1 — MLflow Model Registry: phiên bản, alias và thăng cấp")
  ],
});
