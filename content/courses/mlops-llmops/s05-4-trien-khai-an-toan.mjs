import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The new model passed its September review. Before switching all reminders, the team wants to know how many decisions would change and whether it can stop the rollout in under a minute. You’ll replay the same bookings through two predictors, route a small group to the candidate and rehearse a rollback.", "Model mới đã qua vòng duyệt tháng 9. Trước khi chuyển toàn bộ lời nhắc, đội muốn biết bao nhiêu quyết định sẽ đổi và liệu có dừng phát hành trong một phút được không. Bạn sẽ phát lại cùng các lượt đặt qua hai bộ dự đoán, chuyển một nhóm nhỏ sang ứng viên rồi diễn tập quay lui."],
  noiDung: [
    h("Three ways to learn from traffic",
      "Ba cách học từ lưu lượng"),
    p("A shadow deployment copies eligible requests to the new model while the old one continues to answer the caller. The candidate can record scores and errors for comparison, but it cannot send reminders or modify bookings. Keep the copy path separate from the response path so a slow candidate does not delay the original request.",
      "Triển khai song song (shadow) chép yêu cầu đủ điều kiện sang model mới trong khi bản cũ vẫn trả lời bên gọi. Ứng viên được ghi điểm và lỗi để so nhưng không được gửi lời nhắc hay sửa lượt đặt. Bạn tách đường sao chép khỏi đường phản hồi để ứng viên chậm không kéo dài yêu cầu gốc."),
    p("A canary deployment lets a small share of real traffic receive the candidate’s result. This exposes integration problems that shadow traffic can miss, such as a caller rejecting a new response field. Decide ahead of time which signals will halt the trial and how much traffic you are willing to expose.",
      "Triển khai thăm dò (canary) cho một phần nhỏ lưu lượng thật nhận kết quả của ứng viên. Cách này phát hiện lỗi tích hợp mà chạy song song dễ bỏ sót, chẳng hạn bên gọi từ chối trường mới trong phản hồi. Bạn quyết định trước tín hiệu nào sẽ dừng thử và bao nhiêu lưu lượng được phép tiếp xúc với bản mới."),
    p("An A/B experiment assigns people to alternatives to estimate the impact of a change. For LabFlow the question might be whether the new reminder policy reduces missed appointments without sending more messages. That requires a comparison group, a defined outcome and enough time for appointments to occur.",
      "Thí nghiệm A/B chia người dùng vào các phương án để ước lượng tác động của thay đổi. Với LabFlow, câu hỏi có thể là chính sách mới có giảm số lượt vắng mà không tăng số tin nhắn không. Việc này cần nhóm đối chiếu, kết quả được định nghĩa rõ và đủ thời gian để các buổi đặt phòng diễn ra."),
    bang([["Method", "Cách thử"], ["Who sees the candidate?", "Ai thấy ứng viên?"], ["Question", "Câu hỏi"]],
      [["Shadow", "Shadow"], ["Only the comparison job", "Chỉ công việc đối chiếu"], ["How often would the decision change?", "Bao nhiêu quyết định sẽ đổi?"]],
      [["Canary", "Canary"], ["A small routed group", "Nhóm nhỏ được chuyển hướng"], ["Can the service handle real use?", "Dịch vụ chịu được sử dụng thật không?"]],
      [["A/B", "A/B"], ["The assigned treatment group", "Nhóm được chọn để thử"], ["Does the change improve the outcome?", "Thay đổi có cải thiện kết quả không?"]]),
    h("Who stays in the trial?",
      "Ai ở lại trong nhóm thử?"),
    p("If a user gets the old model on Monday and the candidate on Tuesday, a change in their experience may come from routing alone. Our exercise hashes only the user identifier, so the same 39 people will always fall in the first ten buckets. To draw a fresh group next time, include the experiment identifier in the string before hashing it, since storing it beside the assignment alone changes nothing.",
      "Nếu thứ Hai một người gặp bản cũ còn thứ Ba lại gặp ứng viên, trải nghiệm có thể đổi chỉ vì cách định tuyến. Bài tập chỉ băm mã người dùng nên cùng 39 người sẽ luôn rơi vào mười nhóm đầu. Muốn chia lại ở thí nghiệm sau, bạn ghép mã thí nghiệm vào chuỗi trước khi băm, vì chỉ lưu mã ấy cạnh kết quả chia nhóm thì chẳng có gì thay đổi."),

    p("A hash maps an identifier to a repeatable number. Divide the space into one hundred buckets and send the first ten to the candidate. This gives an expected share of about ten percent of users, while the fraction of requests depends on how often those users visit.",
      "Hàm băm (hash) biến mã định danh thành số lặp lại được. Chia miền số thành một trăm nhóm rồi gửi mười nhóm đầu tới ứng viên. Ta kỳ vọng khoảng mười phần trăm người dùng, còn tỷ lệ yêu cầu tuỳ những người đó ghé thường xuyên tới đâu."),
    p("KServe splits requests by weight using canaryTrafficPercent in Knative mode or, from 0.20 in Standard mode, trafficPercent under spec.canary. That split gives no guarantee that a person stays with one model, so LabFlow assigns users in the application. This configuration is for reading only and has not been run.",
      "KServe chia yêu cầu theo trọng số bằng canaryTrafficPercent ở chế độ Knative, còn Standard từ bản 0.20 dùng trafficPercent trong spec.canary. Cách chia ấy không đảm bảo một người luôn gặp cùng model nên LabFlow chia nhóm trong ứng dụng. Cấu hình này là phần đọc hiểu, chưa chạy."),
    soDo("A[Booking] --> B[Stable user bucket] --> C[Select version] --> D[Apply reminder rule] --> E[Record decision]", "A[Lượt đặt] --> B[Nhóm người dùng ổn định] --> C[Chọn phiên bản] --> D[Áp luật nhắc] --> E[Ghi quyết định]"),
    p("Compare the actual traffic split with the planned split and check for systematic differences in booking types. A small group can look unusually good or bad by chance. The experiment design material in <a href=\"/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke\">8.2 — Designing an experiment: hypothesis, unit of randomization, metrics and guardrails</a> covers the group sizes and stopping rules needed to interpret a business outcome.",
      "Bạn so tỷ lệ lưu lượng thật với dự kiến và kiểm khác biệt có hệ thống giữa các kiểu đặt. Nhóm nhỏ có thể trông tốt hoặc tệ bất thường do ngẫu nhiên. Phần thiết kế ở <a href=\"/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke\">8.2 — Thiết kế thí nghiệm: giả thuyết, đơn vị ngẫu nhiên hoá, chỉ số và chỉ số hàng rào</a> giải thích cỡ nhóm và quy tắc dừng cần để diễn giải kết quả kinh doanh."),
    p("Even if all 294 requests succeed, the rule of three gives an approximate upper error bound of 3 divided by 294, about one percent for independent requests. Detecting an increase from one to two percent with a two-sided five percent test and 80 percent power takes roughly 2300 requests per arm. Power is the chance of detecting that increase when it occurs, and repeated visits by the same users can require a larger sample.",
      "Dù cả 294 yêu cầu đều thành công, quy tắc ba vẫn cho cận trên tỷ lệ lỗi xấp xỉ 3 chia 294, khoảng một phần trăm nếu các yêu cầu độc lập. Muốn phát hiện lỗi tăng từ một lên hai phần trăm với kiểm định hai phía mức ý nghĩa 5% và lực kiểm định 80%, ta cần khoảng 2300 yêu cầu mỗi bên. Lực kiểm định là khả năng phát hiện mức tăng khi nó thực sự xảy ra, còn người dùng gọi lặp lại có thể khiến ta cần mẫu lớn hơn."),
    h("Rollback in sixty seconds",
      "Quay lui trong sáu mươi giây"),
    p("Before opening the canary, keep the old version warm and check that it can handle all incoming traffic. Record the exact model, feature code and decision policy for both versions. A rollback that restores only the model can still fail if the input schema has changed.",
      "Trước khi mở canary, bạn giữ bản cũ sẵn sàng và kiểm nó chịu được toàn bộ lưu lượng. Bạn ghi chính xác model, mã đặc trưng và chính sách quyết định của cả hai bản. Chỉ khôi phục model vẫn có thể thất bại nếu lược đồ đầu vào đã đổi."),
    p("Allocate a minute for a drill. Spend the first ten seconds confirming the trigger, the next twenty switching traffic, and the last thirty checking live responses and error counts. These are rehearsal targets, so measure each stage under load before promising that recovery time.",
      "Bạn phân một phút cho diễn tập. Mười giây đầu xác nhận tín hiệu, hai mươi giây tiếp chuyển lưu lượng, ba mươi giây cuối kiểm phản hồi thật và số lỗi. Đây là mục tiêu diễn tập nên bạn đo từng bước khi đang có tải trước khi hứa thời gian phục hồi."),
    p("An operator can stop new candidate requests by setting the routing share to zero. Requests already running may still finish, so decide how to handle their results before the trial starts. Sent messages cannot be recalled, and the sender should reject duplicate actions during retries.",
      "Người vận hành có thể chặn yêu cầu mới tới ứng viên bằng cách đặt tỷ lệ định tuyến về không. Yêu cầu đang chạy vẫn có thể hoàn thành nên cần quyết định cách xử lý kết quả trước khi thử. Tin đã gửi không thu hồi được và bên gửi cần chặn hành động trùng khi thử lại."),
    p("Suppose the old service normally handles a thousand requests per minute and the candidate takes one hundred of them. If the team reduces the old pool to handle only nine hundred, a sudden rollback can overload it. Leave enough headroom to absorb the returning traffic and verify that the routing change reaches every entry point.",
      "Giả sử dịch vụ cũ thường xử lý một nghìn yêu cầu mỗi phút và ứng viên nhận một trăm trong số ấy. Nếu đội thu nhỏ nhóm cũ cho vừa chín trăm thì quay lui đột ngột có thể gây quá tải. Bạn chừa đủ công suất để nhận lưu lượng quay về rồi kiểm thay đổi định tuyến tới được mọi điểm nhận khách."),
    p("The trial log should distinguish the assigned group from the version that actually answered. A timeout can cause a fallback to the original predictor even for a user assigned to the candidate. Keeping both fields lets you measure how often that happened and understand which results the user actually received.",
      "Nhật ký thử nghiệm cần phân biệt nhóm được chỉ định với phiên bản thực sự trả lời. Hết hạn chờ có thể khiến yêu cầu quay về bộ dự đoán gốc dù người dùng thuộc nhóm ứng viên. Giữ cả hai trường giúp bạn đo số lần xảy ra và biết người dùng thực sự nhận kết quả nào."),
    loi("A team moves the registry alias back and assumes the incident is over. The running workers still have the candidate in memory and continue serving it. Verify the version on the response path and confirm the candidate’s request count has stopped increasing.",
      "Đội đổi bí danh trong kho về bản cũ rồi tưởng sự cố đã xong. Tiến trình đang chạy vẫn giữ ứng viên trong bộ nhớ và tiếp tục phục vụ. Bạn kiểm phiên bản trên đường phản hồi rồi xác nhận số yêu cầu tới ứng viên đã ngừng tăng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> to replay September through both models. Save the solution as rollout.py and run python rollout.py.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> để phát lại tháng 9 qua cả hai model. Lưu lời giải thành rollout.py rồi chạy python rollout.py."],
    ["Count the decisions that would change in shadow mode and the changes that actually reach the canary group. Explain why the observed request fraction differs from exactly ten percent.", "Đếm quyết định sẽ đổi khi chạy song song và số thay đổi thực sự tới nhóm canary. Giải thích vì sao tỷ lệ yêu cầu quan sát được khác đúng mười phần trăm."],
    ["Set the candidate share to zero and check that the old model handles every row. Then try twenty buckets and describe which users remain in the trial.", "Đặt tỷ lệ ứng viên về không rồi kiểm bản cũ xử lý mọi dòng. Sau đó thử hai mươi nhóm và mô tả người nào vẫn ở lại trong đợt thử."],
  ],
  giai: [
    chay(`from hashlib import sha256
from lab import fit, sep, features

old, new = [m.predict_proba(sep[features])[:, 1] for m in fit()]
changes = (old >= .5) != (new >= .5)
print("shadow", len(old), "changed", changes.sum())

def bucket(user):
    return int.from_bytes(sha256(str(user).encode()).digest()[:4], "big") % 100

assigned = sep.user_id.map(bucket) < 10
print("canary users", sep.user_id[assigned].nunique(), "requests", assigned.sum())
print("changed", changes[assigned].sum())
for limit in [10, 0]:
    trial = sep.user_id.map(bucket) < limit
    served = old.copy()
    served[trial] = new[trial]
    print("limit", limit, "new", trial.sum(), "old", (~trial).sum(),
          "decisions", (served >= .5).sum())`,
      `shadow 2880 changed 195
canary users 39 requests 294
changed 25
limit 10 new 294 old 2586 decisions 70
limit 0 new 0 old 2880 decisions 45`, 'python'),
    p("The first line scores every September row with both models in the same order. When the next line compares each score with 0.5, we can ask a question the two averages would hide. On which bookings would one model send a reminder while the other stays silent? The shadow replay finds 195 such decisions out of 2880 without sending a message.",
      "Dòng đầu cho cả hai model chấm từng lượt tháng 9 theo cùng thứ tự. Khi dòng tiếp so từng điểm với 0,5, ta trả lời được câu hỏi mà hai số trung bình sẽ che mất. Lượt nào được bản này nhắc nhưng bản kia lại bỏ qua? Lần chạy shadow tìm thấy 195 quyết định như vậy trong 2880 lượt mà không gửi tin nào."),

    p("The bucket function converts four bytes of a stable hash into an integer and takes the remainder after division by one hundred. The first ten buckets contain 39 users and 294 requests, of which 25 change decisions. The replay counts requests for each booking, so frequent users contribute more than one row.",
      "Hàm bucket đổi bốn byte của mã băm ổn định thành số nguyên rồi lấy phần dư khi chia cho một trăm. Mười nhóm đầu có 39 người và 294 yêu cầu, trong đó 25 quyết định đổi. Ta đếm từng lượt đặt nên người dùng thường xuyên đóng góp nhiều dòng."),
    p("The routing loop starts with a copy of the old scores and replaces only selected entries. At ten buckets it produces 70 positive decisions, and at zero it returns to 45 with every request on the original model. Widening the range keeps the first ten buckets and adds the next ten.",
      "Vòng định tuyến bắt đầu với bản chép điểm cũ rồi thay đúng các phần đã chọn. Với mười nhóm có 70 quyết định dương, về không thì còn 45 và mọi yêu cầu đi qua model gốc. Mở rộng phạm vi giữ mười nhóm đầu rồi thêm mười nhóm tiếp."),
  ],
  tuKiem: [
    [["Why run shadow before exposing users?", "Sao chạy shadow trước khi cho người dùng thấy?"], ["It lets you compare scores and check compatibility without changing the user’s outcome. You can investigate large disagreements before the candidate controls any action.", "Bạn so điểm và kiểm tương thích mà chưa đổi kết quả cho người dùng. Nhờ vậy bạn điều tra được bất đồng lớn trước khi ứng viên điều khiển hành động."]],
    [["Why keep a stable assignment?", "Vì sao giữ cách chia ổn định?"], ["Repeated requests from one user should follow the same policy. Otherwise the person can experience both alternatives and the measured effect becomes hard to interpret.", "Yêu cầu lặp lại của một người cần đi theo cùng chính sách. Nếu không, họ có thể trải nghiệm cả hai phương án khiến tác động đo được khó diễn giải."]],
    [["Does a healthy canary prove the new policy works?", "Canary khoẻ chứng minh chính sách mới hiệu quả chưa?"], ["It shows that the observed requests were handled within the operational limits. Judging the policy requires outcome data and an experiment designed to isolate its effect.", "Nó cho biết các yêu cầu quan sát được nằm trong giới hạn vận hành. Đánh giá chính sách cần dữ liệu kết quả và thí nghiệm thiết kế để tách tác động của nó."]],
    [["What should you verify after rollback?", "Sau quay lui cần kiểm gì?"], ["Check the version that actually answered and confirm the old service handles the restored load. Also check for remaining candidate work and duplicate actions.", "Bạn kiểm bản thực sự trả lời và xác nhận dịch vụ cũ chịu được tải vừa chuyển về. Bạn còn kiểm công việc của ứng viên còn sót và hành động trùng."]],
  ],
  phongVan: [
    [["How would you choose a canary stop condition?", "Bạn chọn điều kiện dừng canary thế nào?"], ["“I’d agree on an error and latency budget before routing anyone to the candidate. I’d also watch the number of reminders per booking, because a healthy HTTP response can still trigger the wrong action.”", "“Em thống nhất giới hạn lỗi và độ trễ trước khi chuyển ai sang ứng viên. Em còn theo dõi số lời nhắc mỗi lượt đặt vì phản hồi HTTP thành công vẫn có thể kích hoạt sai hành động.”"]],
    [["How would you demonstrate a one-minute rollback?", "Bạn chứng minh quay lui trong một phút thế nào?"], ["“I’d keep the old deployment ready, inject a controlled failure during a rehearsal and time the switch. I’d stop the clock only when live responses show the old version and the service is back within its limits.”", "“Em giữ bản cũ sẵn sàng, tạo lỗi có kiểm soát trong diễn tập rồi đo thời gian chuyển. Em chỉ dừng đồng hồ khi phản hồi thật cho thấy bản cũ đang trả lời và dịch vụ đã về trong giới hạn.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-5-5-hieu-nang", "5.5 — Latency budgets, load testing and CPU optimizations for inference", "5.5 — Ngân sách độ trễ, kiểm tải và tối ưu CPU cho suy luận"),
  lien: [link("statistics-data-science", "stats-ds-8-2-thiet-ke", "8.2 — Designing an experiment: hypothesis, unit of randomization, metrics and guardrails", "8.2 — Thiết kế thí nghiệm: giả thuyết, đơn vị ngẫu nhiên hoá, chỉ số và chỉ số hàng rào"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
