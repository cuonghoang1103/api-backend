import { bai, h, p, loi, soDo, chay, link } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["A pull request changes the booking window from seven to thirty days. The application tests pass, but the classifier is still being checked against seven-day bookings. You will build a quality gate that stops the release and work out how to let a new policy through safely.","Một đề xuất sửa mã mở cửa sổ đặt phòng từ bảy lên ba mươi ngày. Các phép kiểm ứng dụng đều qua nhưng bộ phân loại vẫn chỉ được kiểm với lượt đặt trong bảy ngày. Bạn sẽ dựng cổng chất lượng để chặn bản phát hành và tìm cách đưa quy định mới qua cổng an toàn."],
  noiDung: [
    h("Three kinds of work start at different times", "Ba loại việc bắt đầu vào những thời điểm khác nhau"),
    p("When a developer changes the feature calculation, the team wants to know whether the code still handles a booking at midnight. Continuous integration, or CI, runs checks on proposed changes so that an error can be found while the author still remembers what they edited.", "Khi lập trình viên đổi cách tính đặc trưng, đội muốn biết mã còn xử lý được lượt đặt lúc nửa đêm không. Tích hợp liên tục (CI) chạy các phép kiểm trên thay đổi được đề xuất để tìm lỗi lúc tác giả còn nhớ mình sửa gì."),
    p("Once a change is approved, the team needs a tested package that can be released again in exactly the same form. Continuous delivery, or CD, automates that preparation and the route to the target environment. Some teams also automate the final switch to live traffic and call that continuous deployment.", "Khi thay đổi được duyệt, đội cần gói đã kiểm mà lần phát hành lại vẫn giữ nguyên hình dạng. Chuyển giao liên tục (CD) tự động hoá việc chuẩn bị và đường tới môi trường đích. Có đội tự động cả bước chuyển lưu lượng thật và gọi đó là triển khai liên tục (continuous deployment)."),
    p("New attendance records can arrive even when there is no change to the code. Continuous training, or CT, starts a new training run when enough suitable data arrives or a schedule says it is time. That run produces a candidate, which still has to earn approval.", "Dữ liệu điểm danh mới có thể tới dù mã chẳng đổi. Huấn luyện liên tục (CT) mở lượt học mới khi có đủ dữ liệu đã có nhãn hoặc tới lịch. Lượt này tạo ứng viên, vẫn phải qua xét duyệt."),
    soDo("A[Code checks] --> B[Build package] --> C[Train candidate] --> D[Evaluate] --> E[Approve release]", "A[Kiểm mã] --> B[Dựng gói] --> C[Huấn luyện ứng viên] --> D[Đánh giá] --> E[Duyệt bản phát hành]"),
    h("What can stop a release?", "Điều gì có thể chặn phát hành?"),
    p("A quality gate is a rule that blocks the next step when a required check fails. Think of a booking whose identifier appears twice. A join with attendance may now count that absence twice, so a data check should stop the run before the model sees either copy.", "Cổng chất lượng (quality gate) là quy tắc chặn bước kế tiếp khi phép kiểm bắt buộc trượt. Hãy hình dung mã lượt đặt xuất hiện hai lần. Ghép với điểm danh có thể đếm lượt vắng ấy hai lần, nên phép kiểm dữ liệu cần chặn lượt chạy trước khi model thấy hai bản đó."),
    p("A model check asks whether a candidate performs well enough on a frozen sample. Compare it with the live version under the same policy and look separately at important groups, such as morning bookings. A rule based only on the average can hide a large loss in a small group.", "Phép kiểm model hỏi ứng viên có đủ tốt trên mẫu cố định không. Bạn so với bản đang chạy theo cùng chính sách rồi xem riêng các nhóm quan trọng như lượt đặt buổi sáng. Quy tắc chỉ dựa vào trung bình có thể che mức giảm lớn ở nhóm nhỏ."),
    p("How much evidence is a gain of 0.01? September has 487 absences. If you repeatedly draw bookings with replacement and compare both models on the same draws, you get a bootstrap interval for the difference. Here the approximate 95% interval for tree AUC minus logistic AUC runs from zero to 0.022, so a gate that requires a clear improvement should consider the lower bound or specify how much degradation the desk can tolerate.", "Tăng 0,01 thì đã đủ bằng chứng chưa? Tháng 9 có 487 lượt vắng. Nếu nhiều lần lấy mẫu lượt đặt có hoàn lại rồi so hai model trên cùng mẫu, bạn có khoảng bootstrap cho hiệu số. Ở đây khoảng 95% xấp xỉ cho AUC cây trừ AUC logistic chạy từ không đến 0,022, nên cổng đòi cải thiện rõ cần xét cận dưới hoặc ghi rõ quầy chịu được mức giảm bao nhiêu."),
    p("The infrastructure check asks whether the service can load the exact package and answer a real request in a test environment. A smoke test is a small end-to-end check of that basic path. Follow it with a load test if the team expects many simultaneous requests, since one success tells you little about a busy morning.", "Phép kiểm hạ tầng hỏi dịch vụ có nạp đúng gói và trả lời được yêu cầu thật trong môi trường thử không. Smoke test là phép kiểm nhỏ đi trọn đường cơ bản đó. Nếu dự kiến nhiều yêu cầu cùng lúc, bạn chạy thêm kiểm tải vì một lần thành công chẳng nói được mấy về buổi sáng bận rộn."),
    h("A gate for the old policy", "Cổng cho quy định cũ"),
    p("What happens if one booking occurs twice? The first assertion in gate catches that before the duplicated outcome can influence the metric. The next checks every feature for missing values. An out-of-range wait returns False immediately, so the classifier only sees samples within the old contract. Once the probabilities have passed the zero-to-one check, the function compares AUC with the example minimum of 0.76. The last loop applies that same gate to both periods.", "Nếu một lượt đặt xuất hiện hai lần thì sao? Lệnh assert đầu trong gate bắt lỗi trước khi kết quả lặp làm lệch chỉ số. Dòng tiếp kiểm mọi đặc trưng xem có thiếu không. Thời gian chờ vượt khoảng khiến hàm trả False ngay nên bộ phân loại chỉ nhận mẫu theo thoả thuận cũ. Khi xác suất đã qua phép kiểm từ không tới một, hàm so AUC với ngưỡng minh hoạ 0,76. Vòng cuối áp cùng cổng cho hai giai đoạn."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`from train import *
def gate(sample, model):
    assert sample.booking_id.is_unique
    assert sample[cols].notna().all().all()
    if not sample.lead_hours.between(1, 168).all():
        return False
    scores = model.predict_proba(sample[cols])[:, 1]
    assert ((scores >= 0) & (scores <= 1)).all()
    return roc_auc_score(sample.no_show, scores) >= .76

model = fit(LogisticRegression(max_iter=1000))
for batch in (sep, later):
    print(gate(batch, model))`, `True
False`, 'python'),
    p("The first sample passes. The later sample stops at the range check, before any prediction is made. That is useful information because the model could achieve a high ranking score on the later sample and still be operating under an obsolete contract.", "Mẫu đầu qua. Mẫu sau dừng ở phép kiểm khoảng trước khi có dự đoán nào. Thông tin này hữu ích vì model có thể đạt điểm xếp hạng cao trên mẫu sau mà vẫn chạy theo thoả thuận đã lỗi thời."),
    p("The assertions make the example short and visible. Python can disable assertions in optimized mode, so production gates should explicitly raise errors or return a failure status that stops the workflow. Give each failure a reason that the operator can act on.", "Các lệnh assert giúp ví dụ ngắn và dễ nhìn. Python có thể tắt assert ở chế độ tối ưu, nên cổng thật cần chủ động ném lỗi hoặc trả trạng thái thất bại để dừng quy trình. Mỗi lần trượt cần có lý do để người vận hành xử lý được."),
    loi("The team raises the limit to 720 hours because that makes the new data pass. The service can now accept long bookings without anyone checking whether the model assigns useful probabilities to them.", "Đội nâng giới hạn lên 720 giờ vì làm vậy dữ liệu mới qua được. Dịch vụ giờ nhận lượt đặt dài ngày mà chẳng ai kiểm model có gán xác suất hữu ích cho chúng không."),
    h("Release the policy with its evidence", "Phát hành chính sách kèm bằng chứng"),
    p("First agree on the new data contract with the booking team. Keep a small fixture for the former upper boundary and another for the new one. Test that the old version rejects the new case and that the proposed version handles it consistently in training and serving.", "Trước hết bạn thống nhất thoả thuận dữ liệu mới với đội đặt phòng. Giữ một mẫu kiểm nhỏ cho giới hạn trên cũ và mẫu khác cho giới hạn mới. Kiểm bản cũ từ chối ca mới và bản đề xuất xử lý nhất quán lúc học lẫn phục vụ."),
    p("Next, collect mature labels from long bookings and measure performance on those records. If the desk cannot wait for labels, a temporary manual policy for that group gives the team time to gather evidence. Keep the earlier release available for ordinary short bookings.", "Tiếp theo bạn gom nhãn đã đủ thời gian xác nhận của lượt đặt dài ngày rồi đo chất lượng trên các bản ghi ấy. Nếu quầy không thể đợi nhãn, quy tắc thủ công tạm cho nhóm này giúp đội có thời gian lấy bằng chứng. Giữ bản trước cho lượt đặt ngắn thông thường."),
    p("In GitHub Actions the team can run the small tests on every proposed code change and reserve full training for a scheduled workflow. The workflow should send an approved package forward by its recorded identity. Rebuilding it during deployment would leave the team testing one set of weights and shipping another.", "Trong GitHub Actions, đội có thể chạy phép kiểm nhỏ với mỗi đề xuất sửa mã và dành huấn luyện đầy đủ cho luồng theo lịch. Luồng cần chuyển tiếp gói đã duyệt theo mã đã ghi. Dựng lại khi triển khai có thể khiến đội kiểm một bộ trọng số mà phát hành bộ khác."),
    h("A failure halfway through the run", "Khi lỗi xảy ra giữa lượt chạy"),
    p("Imagine that the candidate passes all its tests but the process dies while copying the package to the server. The operator presses retry. If the service reads a file as soon as it appears, a request might reach an incomplete package. This is why a successful test in the training job needs a second check at the point of delivery.", "Giả sử ứng viên qua mọi phép kiểm nhưng tiến trình chết lúc đang chép gói tới máy chủ. Người vận hành bấm thử lại. Nếu dịch vụ đọc tệp ngay khi nó xuất hiện, yêu cầu có thể gặp gói chép dở. Vì thế phép kiểm đã qua ở bước huấn luyện cần thêm một lần kiểm tại nơi giao nhận."),
    p("Give the package a unique name and upload it to a temporary location. Verify that the completed file matches the recorded content fingerprint, then load it in a separate process. Only after that process answers the smoke request should the team switch the live route. If the copy fails, the old process continues serving requests.", "Bạn đặt tên riêng cho gói rồi tải tới vị trí tạm. Kiểm tệp hoàn chỉnh khớp dấu nhận dạng nội dung đã ghi, sau đó nạp trong tiến trình riêng. Chỉ khi tiến trình ấy trả lời được yêu cầu kiểm nhanh, đội mới chuyển đường phục vụ thật. Nếu chép lỗi, tiến trình cũ tiếp tục nhận yêu cầu."),
    p("There is a similar problem when two scheduled runs finish in the opposite order from the one in which they began. An older candidate might overwrite a newer decision. Have the promotion step check which release is currently active and require a fresh review when that release has changed since evaluation.", "Có vấn đề tương tự khi hai lượt theo lịch kết thúc ngược thứ tự khởi động. Ứng viên cũ có thể ghi đè quyết định mới. Bạn cho bước duyệt kiểm bản nào đang hoạt động và yêu cầu xét lại nếu bản ấy đã đổi kể từ lúc đánh giá."),
    p("For the exercise, treat the range check as a decision about the whole batch. A live endpoint would reject or redirect the individual request that violates the rule. That distinction keeps one unexpected booking from preventing the desk from serving everyone else.", "Trong bài tập, phép kiểm khoảng quyết định cho cả lô. Khi chạy thật, địa chỉ API sẽ từ chối hoặc chuyển hướng riêng yêu cầu vi phạm. Phân biệt hai trường hợp ấy giúp một lượt đặt bất ngờ khỏi làm quầy ngừng phục vụ mọi người khác.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Make a copy of the September sample and change only one lead time to 169 hours. Run the gate on both samples with the same model and explain why the results differ.","Sao chép mẫu tháng 9 rồi sửa đúng một thời gian đặt trước thành 169 giờ. Chạy cổng trên cả hai mẫu với cùng model và giải thích vì sao kết quả khác nhau."],
    ["Write a release note stating who should review the exception and what evidence would allow the new range. Include a way to keep existing users served during review.","Viết ghi chú phát hành nêu ai cần xem ngoại lệ và bằng chứng nào cho phép khoảng mới. Nêu cách tiếp tục phục vụ người dùng hiện tại trong lúc xét duyệt."]
  ],
  giai: [
    chay(`from train import *
def gate(sample, model):
    assert sample.booking_id.is_unique
    assert sample[cols].notna().all().all()
    if not sample.lead_hours.between(1, 168).all():
        return False
    scores = model.predict_proba(sample[cols])[:, 1]
    assert ((scores >= 0) & (scores <= 1)).all()
    return roc_auc_score(sample.no_show, scores) >= .76

bad = sep.copy()
bad.loc[bad.index[0], "lead_hours"] = 169
model = fit(LogisticRegression(max_iter=1000))
for sample in (sep, bad):
    print(gate(sample, model))`, `True
False`, 'python'),
    p("The original sample passes and the altered one fails. A single invalid row is enough because the contract applies to every request. The booking owner can confirm the new limit, and the model owner can review the long-booking results while the desk handles those bookings separately.", "Mẫu gốc qua, mẫu sửa trượt. Một dòng sai đã đủ vì thoả thuận áp dụng cho từng yêu cầu. Người phụ trách đặt phòng xác nhận giới hạn mới, người phụ trách model xem kết quả nhóm đặt dài ngày trong lúc quầy xử lý riêng nhóm này.")
  ],
  tuKiem: [
    [["Can training start without a code change?","Có thể bắt đầu huấn luyện khi mã không đổi không?"],["Yes. A new labeled batch can trigger CT because it supplies fresh evidence for fitting the model.","Có. Một lô mới đủ nhãn có thể kích hoạt CT vì cung cấp bằng chứng mới để khớp model."]],
    [["Why run a smoke test after the model check?","Vì sao chạy smoke test sau phép kiểm model?"],["The model can score well in Python while its packaged service fails to load. The smoke test exercises the path users actually call.","Model có thể đạt điểm cao trong Python trong khi dịch vụ đóng gói không nạp được. Smoke test đi qua đường người dùng thật gọi."]],
    [["What does a range failure tell you?","Trượt phép kiểm khoảng cho biết gì?"],["The inputs violate the current contract. Investigate a policy change or a unit error before deciding whether to amend it.","Đầu vào vi phạm thoả thuận hiện hành. Bạn điều tra thay đổi quy định hoặc lỗi đơn vị trước khi quyết định sửa thoả thuận."]],
    [["Why compare candidates on the same sample?","Vì sao so ứng viên trên cùng mẫu?"],["Different samples may have different levels of difficulty. Holding the sample fixed gives a fairer comparison of the models.","Các mẫu có thể khó dễ khác nhau. Giữ mẫu cố định giúp so model công bằng hơn."]]
  ],
  phongVan: [
    [["Would you automatically deploy every retrained model?","Bạn tự động triển khai mọi model vừa học lại chứ?"],["“I would automate the run and the checks first. For a new booking policy I would require evidence from long bookings and an explicit decision from the owner before switching traffic.”","“Em tự động hoá lượt chạy và phép kiểm trước. Với quy định đặt phòng mới, em cần bằng chứng từ nhóm đặt dài ngày và quyết định của người phụ trách trước khi chuyển lưu lượng.”"]],
    [["How would you keep CI fast?","Bạn giữ CI nhanh thế nào?"],["“I would test the feature contract and a tiny training fixture on each change. Full evaluation can run on a schedule, with its result required before release.”","“Em kiểm thoả thuận đặc trưng và mẫu huấn luyện nhỏ mỗi khi sửa mã. Đánh giá đầy đủ chạy theo lịch và phải có kết quả trước khi phát hành.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-2-1-phien-ban-du-lieu", "2.1 — Versioning data with DVC or lakeFS", "2.1 — Quản lý phiên bản dữ liệu với DVC hoặc lakeFS"),
  lien: [
    link("github-actions", "ga-1-1-la-yaml", "1.1 — It is YAML, and that is where the traps live", "1.1 — Nó là YAML, và bẫy nằm ở đó"),
    link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ")
  ],
});
