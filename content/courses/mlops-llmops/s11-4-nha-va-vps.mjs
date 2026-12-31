import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export const bai114 = bai({
  lead: ["The LabFlow assistant runs on a GPU at home while a virtual private server keeps the booking API online. One morning the home machine is off and visitors still need help. You’ll design the connection, decide what can safely fall back to a rented API and test the outage with a local replay.", "Trợ lý LabFlow chạy trên GPU ở nhà trong khi máy chủ riêng ảo giữ API đặt phòng hoạt động. Một buổi sáng máy nhà tắt mà khách vẫn cần trợ giúp. Bạn sẽ thiết kế đường kết nối, quyết định việc nào được chuyển sang API thuê và thử tình huống mất máy bằng lượt phát lại cục bộ."],
  noiDung: [
    h("Where should each job live?",
      "Mỗi việc nên chạy ở đâu?"),
    p("A virtual private server (VPS) is a rented machine that can stay online independently of the home network. It can accept requests, check access and run a gateway that chooses a destination. The home machine can train models and serve a larger assistant when its GPU is available. This arrangement is called hybrid because the two locations cooperate.",
      "Máy chủ riêng ảo (VPS) là máy thuê có thể duy trì kết nối độc lập với mạng nhà. Nó nhận yêu cầu, kiểm quyền và chạy gateway chọn đích đến. Máy nhà có thể huấn luyện model và phục vụ trợ lý lớn khi GPU sẵn sàng. Cách bố trí này gọi là kiến trúc lai (hybrid) vì hai nơi phối hợp với nhau."),
    p("Keep the booking database and the decision to create a reservation on the service side. The assistant can explain the rules or ask for a missing room, while the booking API confirms the actual reservation. That separation means a broken connection to the GPU need only interrupt the conversation. Visitors can still use the booking form.",
      "Giữ cơ sở dữ liệu đặt phòng và quyết định tạo lượt đặt ở phía dịch vụ. Trợ lý có thể giải thích quy định hay hỏi phòng còn thiếu, còn API đặt phòng xác nhận lượt đặt thật. Nhờ tách như vậy, mất kết nối GPU chỉ cần làm gián đoạn hội thoại. Khách vẫn dùng được biểu mẫu đặt phòng."),
    soDo("A[Visitor] --> B[VPS API and gateway]; B --> C[Booking service]; B --> D[Private tunnel to home GPU]; B --> E[Approved public fallback]",
      "A[Khách] --> B[API và gateway trên VPS]; B --> C[Dịch vụ đặt phòng]; B --> D[Đường hầm riêng tới GPU ở nhà]; B --> E[Tuyến dự phòng công khai đã duyệt]"),
    h("A private path between the two machines",
      "Đường riêng giữa hai máy"),
    p("How can the VPS reach a machine behind a home router? With reverse SSH forwarding the home machine opens an authenticated, encrypted connection out to the VPS. That creates a tunnel for requests travelling back to the model without opening a router port. The command below is for reading only, untested.",
      "VPS gọi được máy sau router nhà bằng cách nào? Với chuyển tiếp ngược qua SSH, máy nhà mở kết nối đã xác thực và mã hoá ra VPS. Nhờ đó yêu cầu đi ngược về model qua đường hầm mà không cần mở cổng router. Lệnh dưới đây chỉ để đọc hiểu, chưa chạy."),
    mau('bash', `# Run at home under systemd with Restart=always
ssh -N -R 127.0.0.1:8000:127.0.0.1:8000 \\
  -o ServerAliveInterval=30 -o ServerAliveCountMax=3 \\
  -o ExitOnForwardFailure=yes tunnel@vps`),
    p("The home machine runs SSH with <code>-N</code> because it needs no remote shell. The first address after <code>-R</code> listens on the VPS loopback and the second points to the home model. The next line checks the connection every thirty seconds and gives up after three unanswered checks. The last line names the account and host and makes SSH exit if forwarding fails, so systemd can restart it.",
      "Máy nhà chạy SSH với <code>-N</code> vì không cần mở phiên lệnh từ xa. Địa chỉ đầu sau <code>-R</code> lắng nghe trên loopback của VPS, địa chỉ sau trỏ tới model ở nhà. Dòng tiếp kiểm kết nối mỗi ba mươi giây và bỏ cuộc sau ba lần không có phản hồi. Dòng cuối nêu tài khoản, máy đích và yêu cầu SSH thoát khi chuyển tiếp thất bại để systemd có thể bật lại."),
    p("Keep the forwarded port on loopback. Enabling <code>GatewayPorts</code> can expose the model to the internet, while a gateway inside a container sees its own loopback at 127.0.0.1. Check where the gateway actually runs before changing the binding. Tailscale offers another way to connect the machines privately, with access restricted to the required service.",
      "Giữ cổng chuyển tiếp trên loopback. Bật <code>GatewayPorts</code> có thể đưa model ra internet, còn gateway trong container thấy 127.0.0.1 là chính container. Kiểm tra gateway chạy ở đâu trước khi đổi địa chỉ lắng nghe. Tailscale là cách khác để nối riêng hai máy và giới hạn quyền tới dịch vụ cần dùng."),
    p("A connection can remain open while the model process is loading weights or has run out of memory. A readiness check asks whether the service can handle a request now. Use a small synthetic question with a deadline and verify the expected model revision. Record the time of the last success so a stale result cannot keep the route open indefinitely.",
      "Kết nối có thể vẫn mở khi tiến trình model đang nạp trọng số hoặc đã hết bộ nhớ. Phép kiểm sẵn sàng (readiness check) hỏi liệu dịch vụ có xử lý được yêu cầu ngay lúc này không. Dùng câu hỏi giả lập nhỏ có hạn chờ rồi xác nhận đúng phiên bản model. Ghi giờ thành công gần nhất để kết quả cũ không giữ tuyến mở mãi."),
    h("What still fits on the VPS?",
      "Việc gì vẫn chạy vừa trên VPS?"),
    p("The absence predictor illustrates why placement should follow the workload. Use the synthetic booking dataset from lesson 0.1. The following Python example trains a small model on July and August and checks it against September and the period from October onward. This local run uses scikit-learn on the CPU.",
      "Model đoán vắng minh hoạ vì sao vị trí chạy cần theo đặc điểm công việc. Dùng bộ dữ liệu đặt phòng giả lập ở bài 0.1. Ví dụ Python sau huấn luyện model nhỏ trên tháng bảy và tám rồi kiểm trên tháng chín và giai đoạn từ tháng mười. Lượt chạy cục bộ này dùng scikit-learn trên CPU."),
    chay(`import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

data = pd.read_csv("noshow.csv", parse_dates=["booked_at"])
features = ["lead_hours", "start_hour", "weekday", "minutes", "reminded",
            "past_bookings", "past_no_show_rate"]
month = data["booked_at"].dt.month
train = data[month.isin([7, 8])]
model = make_pipeline(StandardScaler(), LogisticRegression(random_state=0))
model.fit(train[features], train["no_show"])
for name, part in [("Sep", data[month == 9]), ("Oct onward", data[month >= 10])]:
    score = model.predict_proba(part[features])[:, 1]
    print(name, len(part), round(roc_auc_score(part["no_show"], score), 3))`, `Sep 2880 0.764
Oct onward 3169 0.857`, 'python'),
    p("The script reads booking dates and selects seven features available at booking time. It fits the scaler and logistic regression on July and August only. The last loop takes the probability of class one and computes AUC. This measures how often a randomly chosen absence ranks above a randomly chosen attendance, with half credit for ties.",
      "Script đọc ngày đặt rồi chọn bảy đặc trưng có lúc đặt phòng. Nó chỉ học cách chuẩn hoá và khớp hồi quy logistic trên tháng bảy và tám. Vòng lặp cuối lấy xác suất lớp một để tính AUC. Chỉ số này đo mức thường xuyên một lượt vắng chọn ngẫu nhiên xếp trên lượt có mặt chọn ngẫu nhiên, tính nửa điểm khi hoà."),
    p("The ranking score changes after the booking window expands in October. That score alone cannot tell us whether the probabilities are accurate or whether reminders help. For placement, the key observation is that this small pipeline ran locally without the home GPU. Test the exported package on the VPS before moving the live predictor there.",
      "Điểm xếp hạng đổi sau khi cửa sổ đặt phòng mở rộng vào tháng mười. Chỉ nhìn điểm này chưa biết xác suất có chính xác hay lời nhắc có ích không. Về vị trí chạy, quan sát chính là pipeline nhỏ đã chạy cục bộ mà không cần GPU ở nhà. Kiểm gói đã xuất trên VPS trước khi chuyển model dự đoán thật sang đó."),
    p("When a new predictor is ready, send the approved package to the VPS along with the feature order and a synthetic test row. Compare the prediction on both machines before changing the live route. A column order mismatch can produce a plausible number for the wrong input, so a successful file transfer by itself gives little assurance. Keep the previous package available for a quick return.",
      "Khi model dự đoán mới sẵn sàng, gửi gói đã duyệt tới VPS cùng thứ tự đặc trưng và một dòng kiểm giả lập. So dự đoán trên hai máy trước khi đổi tuyến thật. Sai thứ tự cột có thể cho một con số có vẻ hợp lý từ đầu vào sai nên chỉ chuyển tệp thành công chưa đảm bảo được nhiều. Giữ gói trước để quay lại nhanh."),
    p("The training process can run separately from the live service, with its own schedule and recovery plan.",
      "Tiến trình huấn luyện có thể chạy riêng với dịch vụ thật, theo lịch và kế hoạch khôi phục riêng."),
    h("When the home machine disappears",
      "Khi máy nhà mất kết nối"),
    p("A fallback is an alternative destination for a failed request. The gateway can send an eligible public question to a rented API when the home service is unavailable. Check the complete prompt for private information first. If the conversation includes a private booking note, send it to staff through the approved internal workflow instead.",
      "Tuyến dự phòng (fallback) là đích thay thế cho lời gọi thất bại. Gateway có thể gửi câu hỏi công khai đủ điều kiện sang API thuê khi dịch vụ ở nhà mất kết nối. Trước hết kiểm tra toàn bộ prompt xem có thông tin riêng không. Nếu hội thoại chứa ghi chú đặt phòng riêng, chuyển cho người trực theo quy trình nội bộ đã duyệt."),
    bang([["Situation", "Tình huống"], ["Action", "Cách xử lý"], ["What the visitor sees", "Khách thấy gì"]],
      [["Home ready", "Máy nhà sẵn sàng"], ["Use local assistant", "Dùng trợ lý nội bộ"], ["Normal answer", "Câu trả lời bình thường"]],
      [["Home unavailable, public question", "Máy nhà mất, câu công khai"], ["Check budget and use backup", "Kiểm ngân sách rồi dùng dự phòng"], ["Answer from approved route", "Câu trả lời từ tuyến đã duyệt"]],
      [["Home unavailable, private question", "Máy nhà mất, câu riêng"], ["Offer staff support", "Chuyển người trực"], ["Clear handoff", "Thông báo chuyển rõ ràng"]]),
    p("After repeated failures, temporarily stop sending traffic to the home machine. This pattern is called a circuit breaker. Probe it with a small request after a waiting period, then restore traffic gradually after successful checks. Otherwise every visitor pays the timeout cost before reaching a working backup.",
      "Sau nhiều lần thất bại, tạm ngừng gửi khách tới máy nhà. Cách này gọi là bộ ngắt mạch (circuit breaker). Sau một quãng chờ, thử lại bằng lời gọi nhỏ rồi khôi phục lưu lượng dần khi kiểm tra thành công. Nếu không, khách nào cũng phải đợi hết thời gian chờ trước khi tới tuyến dự phòng hoạt động được."),
    p("There is a second outage to consider. If the VPS is down, a healthy home GPU cannot receive traffic through the usual gateway. A second path would need its own access checks and an independent way to reach the booking service. Record that dependency in the recovery plan so the team tests the failure it actually claims to tolerate.",
      "Còn một kiểu sự cố cần xét. Nếu VPS ngừng hoạt động, GPU ở nhà vẫn khoẻ nhưng không nhận được khách qua gateway thường dùng. Đường thứ hai cần kiểm quyền riêng và cách độc lập để tới dịch vụ đặt phòng. Ghi phụ thuộc này vào kế hoạch khôi phục để nhóm thử đúng kiểu lỗi mà mình tuyên bố chịu được."),
    loi("The team retries a booking action after the tunnel drops because it assumes the request failed. The booking may already exist. Check the operation identifier with the authoritative booking service before attempting the action again.",
      "Nhóm thử đặt phòng lần nữa sau khi đứt đường hầm vì tưởng lời gọi thất bại. Lượt đặt có thể đã tồn tại. Kiểm mã thao tác với dịch vụ quản lý đặt phòng trước khi thử lại."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use the booking rows from lesson 0.1 as a sequence of synthetic assistant requests. Treat the hour starting at nine each day as an outage. Mark every third booking identifier as private for this exercise only.", "Dùng các dòng đặt phòng bài 0.1 làm chuỗi lời gọi trợ lý giả lập. Coi giờ bắt đầu lúc chín mỗi ngày là lúc mất máy. Riêng bài tập này, đánh dấu mỗi mã lượt đặt chia hết cho ba là riêng tư."],
    ["Allow ten public backup calls across the entire replay. Route private requests during outages to staff and queue public requests after the budget runs out. Count the four outcomes and check that no private request uses the API.", "Cho phép mười lượt dự phòng công khai trong cả lượt phát lại. Chuyển lời gọi riêng tư cho người trực khi mất máy và xếp hàng câu công khai sau khi hết ngân sách. Đếm bốn kết quả rồi kiểm không lượt riêng nào dùng API."],
    ["Explain how you would verify recovery without sending any real booking notes to an external service.", "Giải thích cách xác nhận khôi phục mà không gửi ghi chú đặt phòng thật tới dịch vụ ngoài."],
  ],
  giai: [
    chay(`import csv
from collections import Counter

def route(private, ready, budget):
    if ready:
        return "home"
    if private:
        return "staff"
    return "api" if budget else "queue"

counts = Counter()
budget = 10
with open("noshow.csv", encoding="utf-8") as source:
    for row in csv.DictReader(source):
        hour = int(row["booked_at"][11:13])
        private = int(row["booking_id"]) % 3 == 0
        result = route(private, hour != 9, budget)
        assert not (private and result == "api")
        budget -= result == "api"
        counts[result] += 1
print(sorted(counts.items()))
print("remaining", budget)`, `[('api', 10), ('home', 11500), ('queue', 240), ('staff', 250)]
remaining 0`, 'python'),
    p("The hour comes from the booking timestamp and the privacy flag is an invented testing rule. The routing function checks readiness first, then privacy, then the remaining budget. The assertion tests the restriction for every row. A backup decision consumes one unit from the shared allowance.",
      "Giờ lấy từ mốc đặt phòng, cờ riêng tư là quy tắc giả lập để kiểm thử. Hàm định tuyến xét trạng thái sẵn sàng trước, tiếp theo là quyền riêng tư rồi ngân sách còn lại. Lệnh khẳng định kiểm điều kiện cho mọi dòng. Mỗi quyết định dùng dự phòng trừ một đơn vị trong hạn mức chung."),
    p("Five hundred requests arrive during simulated outages. The backup serves ten and staff receive 250, leaving 240 public requests queued. I would send a synthetic question to the home service and check the answer and revision before allowing new traffic. Each queued request would need a fresh deadline and permission check before replay.",
      "Năm trăm lượt đến trong lúc mất máy giả lập. Tuyến dự phòng phục vụ mười, người trực nhận 250, còn 240 lượt công khai xếp hàng. Tôi sẽ gửi câu giả lập tới dịch vụ ở nhà rồi kiểm câu trả lời và phiên bản trước khi nhận khách mới. Mỗi lượt đang đợi cần kiểm lại hạn chờ và quyền trước khi phát lại."),
  ],
  tuKiem: [
    [["Why keep the booking API on the VPS?", "Vì sao giữ API đặt phòng trên VPS?"], ["It can continue serving the form when the home machine is offline. The assistant is only one path to the booking service.", "API vẫn phục vụ biểu mẫu khi máy nhà mất kết nối. Trợ lý chỉ là một đường tới dịch vụ đặt phòng."]],
    [["Does an open tunnel prove readiness?", "Đường hầm mở có chứng minh dịch vụ sẵn sàng không?"], ["It shows that a network path exists. The model may still be loading or failing requests, so check a real service response.", "Nó cho thấy đường mạng tồn tại. Model có thể vẫn đang nạp hoặc xử lý lỗi nên cần kiểm phản hồi của chính dịch vụ."]],
    [["Why check the entire prompt before fallback?", "Vì sao kiểm cả prompt trước khi chuyển dự phòng?"], ["The application may have attached private context to an innocent question. The destination would receive that context too.", "Ứng dụng có thể đã đính kèm ngữ cảnh riêng vào câu hỏi vô hại. Đích nhận sẽ nhận cả phần ngữ cảnh đó."]],
    [["What does a circuit breaker save?", "Bộ ngắt mạch giúp tiết kiệm gì?"], ["It avoids repeated waits on a destination known to be failing. Periodic probes let the service detect recovery.", "Nó tránh phải chờ lặp lại ở đích đang lỗi. Các lần thử định kỳ giúp dịch vụ phát hiện lúc khôi phục."]],
  ],
  phongVan: [
    [["How would you test a power outage?", "Bạn thử tình huống mất điện thế nào?"], ["“I’d disable the home route in a test environment and send synthetic public and private questions. I’d check the booking form, fallback budget and privacy decisions, then restore the route and watch the first few requests.”", "“Em sẽ tắt tuyến máy nhà trong môi trường thử rồi gửi câu giả lập công khai và riêng tư. Em kiểm biểu mẫu đặt phòng, ngân sách dự phòng và quyết định riêng tư, sau đó khôi phục tuyến rồi theo dõi vài lượt đầu.”"]],
    [["What belongs on the home machine?", "Việc gì nên đặt trên máy nhà?"], ["“I’d put the heavy training work and the larger assistant there if we can tolerate interruptions. I’d keep the gateway and the small predictor on the VPS after checking its capacity, so a home outage has a limited effect.”", "“Em đặt việc huấn luyện nặng và trợ lý lớn ở nhà nếu chịu được gián đoạn. Em giữ gateway và model dự đoán nhỏ trên VPS sau khi kiểm sức tải để sự cố máy nhà chỉ ảnh hưởng một phần dịch vụ.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-12-1-ml-system-design", "12.1 — ML system design interviews: recommendation, search ranking, fraud detection, an LLM assistant", "12.1 — Phỏng vấn thiết kế hệ thống ML: gợi ý, xếp hạng tìm kiếm, phát hiện gian lận, trợ lý LLM"),
  lien: [
    ["<a href=\"https://man.openbsd.org/ssh\">OpenSSH · ssh</a>", "<a href=\"https://man.openbsd.org/ssh\">OpenSSH · ssh</a>"],
    ["<a href=\"https://man.openbsd.org/sshd_config\">OpenSSH · sshd_config</a>", "<a href=\"https://man.openbsd.org/sshd_config\">OpenSSH · sshd_config</a>"],

    link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có"),
    link("cloud-architecture", "cloudarch-6-1-mien-loi", "6.1 — Failure domains: instances, AZs, regions, and your own dependencies", "6.1 — Miền lỗi: máy, AZ, vùng, và chính các phụ thuộc của bạn"),
    link("observability-monitoring", "obs-8-1-bon-luot-tham-do", "8.1 — Four probes, four different questions", "8.1 — Bốn lượt thăm dò, bốn câu hỏi khác nhau"),
  ],
});
