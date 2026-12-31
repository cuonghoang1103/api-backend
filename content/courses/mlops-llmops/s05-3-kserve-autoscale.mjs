import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export default bai({
  lead: ["LabFlow receives almost no booking requests overnight. The platform team wants to release idle capacity, but the first morning user still expects a quick answer. You’ll read a KServe deployment description and simulate how the minimum replica count changes the wait during a burst.", "Ban đêm LabFlow hầu như không có yêu cầu đặt phòng. Đội nền tảng muốn trả lại tài nguyên lúc rảnh nhưng người đầu tiên buổi sáng vẫn mong có kết quả nhanh. Bạn sẽ đọc mô tả triển khai KServe rồi mô phỏng số bản sao tối thiểu ảnh hưởng tới thời gian chờ khi khách tới dồn dập."],
  noiDung: [
    h("Who starts a predictor?",
      "Ai khởi động bộ dự đoán?"),
    p("On Kubernetes a controller watches a description of the desired state and works to make the cluster match it. KServe adds a resource called InferenceService that describes a serving workload. You supply the model format and location, and the platform selects a compatible serving runtime according to its configuration.",
      "Trên Kubernetes, bộ điều khiển (controller) theo dõi mô tả trạng thái mong muốn rồi đưa cụm về đúng trạng thái ấy. KServe thêm tài nguyên InferenceService mô tả công việc phục vụ model. Bạn cung cấp định dạng và vị trí model, nền tảng chọn bộ thực thi tương thích theo cấu hình."),
    p("A replica is one running copy of the service. Several copies can share the traffic when one process cannot keep up. For a predictor with a large model, every additional replica may need substantial memory and time to load its own copy.",
      "Bản sao (replica) là một bản dịch vụ đang chạy. Nhiều bản có thể chia nhau lưu lượng khi một tiến trình xử lý không kịp. Với model lớn, mỗi bản thêm có thể cần nhiều bộ nhớ và thời gian nạp riêng."),
    soDo("A[Request] --> B[Traffic manager] --> C[Ready predictor] --> D[Inference runtime] --> E[Response]", "A[Yêu cầu] --> B[Điều phối lưu lượng] --> C[Bộ dự đoán sẵn sàng] --> D[Bộ thực thi] --> E[Phản hồi]"),
    p("Suppose four requests are in progress on each LabFlow replica. Knative calls this concurrency and uses it as a scaling signal. A target of four is soft, and at the default utilization of 70 percent the autoscaler aims for about 2.8 requests per replica, while containerConcurrency sets a separate hard limit.",
      "Giả sử mỗi bản sao LabFlow đang xử lý bốn yêu cầu. Knative gọi số việc đang làm cùng lúc ấy là mức đồng thời (concurrency) và dùng nó để quyết định có cần thêm bản sao không. Mục tiêu bốn là mức mềm, với tỷ lệ sử dụng mặc định 70% thì hệ thống nhắm khoảng 2,8 yêu cầu mỗi bản, còn containerConcurrency đặt giới hạn cứng riêng."),

    p("The controller observes traffic over time and starts new replicas when the available capacity is insufficient. A new replica has to be scheduled, pull its image, obtain the model, initialize the runtime and pass readiness checks. The arrival of more requests can therefore be much faster than the arrival of more capacity.",
      "Bộ điều khiển quan sát lưu lượng theo thời gian rồi khởi động thêm bản sao khi công suất thiếu. Bản mới phải được xếp vào máy, kéo ảnh, lấy model, khởi tạo bộ thực thi rồi qua phép kiểm sẵn sàng. Vì vậy yêu cầu mới có thể tới nhanh hơn nhiều so với công suất mới."),
    h("Reading a manifest",
      "Đọc bản kê triển khai"),
    p("A manifest is a file describing the resource we want the cluster to create. The following is a reading example, not run here. It assumes a KServe installation with a compatible ONNX runtime, Knative scaling and access to the example storage location.",
      "Bản kê (manifest) là tệp mô tả tài nguyên ta muốn cụm tạo ra. Ví dụ sau dành cho đọc hiểu, chưa chạy. Ta giả sử có KServe với bộ thực thi ONNX tương thích, co giãn bằng Knative và quyền đọc vị trí lưu trữ minh hoạ."),
    mau("yaml", "apiVersion: serving.kserve.io/v1beta1\nkind: InferenceService\nmetadata:\n  name: labflow-noshow\nspec:\n  predictor:\n    minReplicas: 0\n    maxReplicas: 3\n    scaleTarget: 4\n    scaleMetric: concurrency\n    model:\n      protocolVersion: v2\n      modelFormat:\n        name: onnx\n      storageUri: s3://labflow-models/noshow/"),
    p("The first two lines identify the API and resource type, then metadata gives the service its name. Under spec, predictor describes the part that answers requests. The next two fields allow zero to three copies, and scaleTarget followed by scaleMetric tells Knative to use the soft concurrency target we just calculated.",
      "Hai dòng đầu chọn API và loại tài nguyên, rồi metadata đặt tên dịch vụ. Trong spec, predictor mô tả phần trả lời yêu cầu. Hai trường tiếp cho phép từ không đến ba bản sao, còn scaleTarget rồi scaleMetric cho Knative biết cần dùng mục tiêu đồng thời mềm vừa tính."),

    p("Inside model, protocolVersion selects v2 so the default installation can match this ONNX predictor to Triton. Without it you can get “no runtime found”. The format tells the runtime what to load, and storageUri points to the root of the model repository, which the service must have permission to read.",
      "Trong model, protocolVersion chọn v2 để bản cài mặc định ghép bộ dự đoán ONNX với Triton. Thiếu trường ấy bạn có thể gặp lỗi “no runtime found”. Định dạng cho biết cần nạp gì, còn storageUri trỏ đến gốc kho model mà dịch vụ phải có quyền đọc."),

    p("Triton expects a model name followed by a numeric version directory, as in s3://labflow-models/noshow/labflow-noshow/1/model.onnx. A directory named v1 would be skipped. This layout follows the Triton documentation and has not been tested on a cluster here.",
      "Triton cần thư mục mang tên model rồi đến thư mục phiên bản bằng số, chẳng hạn s3://labflow-models/noshow/labflow-noshow/1/model.onnx. Thư mục tên v1 sẽ bị bỏ qua. Bố cục này suy ra từ tài liệu Triton, chưa thử trên cụm thật."),

    p("This example needs Knative mode, formerly Serverless. KServe also offers Standard mode, formerly RawDeployment, but the concurrency and rps scaling metrics require Knative. Check the mode first if your predictor starts but never scales as expected.",
      "Ví dụ này cần chế độ Knative, tên cũ Serverless. KServe còn có Standard, trước đây gọi là RawDeployment, nhưng chỉ số co giãn concurrency và rps cần Knative. Nếu bộ dự đoán khởi động được mà không co giãn như dự kiến, bạn kiểm chế độ trước."),
    h("What happens at zero?",
      "Chuyện gì xảy ra khi đã tắt bản sao cuối cùng?"),
    p("Scale-to-zero lets the system remove the last replica after an idle period. A new request then has to trigger activation and wait for a replica, a delay known as a cold start. The traffic path needs enough time to hold that request, or the caller may time out while the model is still loading.",
      "Co về không (scale-to-zero) cho hệ thống bỏ bản cuối sau một khoảng rảnh. Yêu cầu mới phải kích hoạt rồi chờ bản sao xuất hiện, độ trễ ấy gọi là khởi động lạnh (cold start). Đường nhận lưu lượng cần giữ được yêu cầu đủ lâu, nếu không bên gọi có thể hết hạn khi model vẫn đang nạp."),
    bang([["Stage", "Giai đoạn"], ["What to measure", "Thứ cần đo"]],
      [["Scheduling", "Xếp lịch"], ["Time until a machine is assigned", "Thời gian tới khi được cấp máy"]],
      [["Image pull", "Kéo ảnh"], ["Transfer time on an empty machine", "Thời gian truyền trên máy trống"]],
      [["Model load", "Nạp model"], ["Download, verification and initialization", "Tải, xác minh và khởi tạo"]],
      [["Readiness", "Sẵn sàng"], ["Time until a known request succeeds", "Thời gian tới khi yêu cầu mẫu thành công"]]),
    p("A minimum of one keeps a copy available during quiet periods under normal conditions. It costs resources overnight but can absorb the first requests while additional replicas start. If the first burst exceeds what one copy can serve, measure how long the remaining requests wait before deciding on a higher minimum.",
      "Mức tối thiểu một giữ một bản hoạt động lúc vắng khách trong điều kiện bình thường. Đội tốn tài nguyên qua đêm nhưng có thể phục vụ các yêu cầu đầu khi bản khác đang khởi động. Nếu đợt đầu vượt sức một bản, bạn đo thời gian chờ của các yêu cầu còn lại trước khi quyết định tăng mức tối thiểu."),
    p("Without Knative, a background worker can use KEDA or HPA with minReplicas set to zero, a beta feature enabled by default from Kubernetes 1.37. Use an object or external metric such as queue depth because no pods remain to supply CPU or memory readings. HPA cannot hold an incoming HTTP request while the service wakes up.",
      "Nếu thiếu Knative, công việc nền có thể dùng KEDA hoặc HPA với minReplicas bằng không, tính năng beta bật mặc định từ Kubernetes 1.37. Bạn dùng chỉ số đối tượng hoặc bên ngoài như độ dài hàng đợi vì chẳng còn pod để đo CPU hay bộ nhớ. HPA không giữ hộ yêu cầu HTTP trong lúc chờ dịch vụ thức dậy."),
    p("Check capacity at the cluster level as well as the service level. A request for three replicas does not reserve space on three machines. If the scheduler cannot place the second copy because the cluster is full, a graph of desired replicas will look healthy while the waiting queue grows.",
      "Bạn kiểm công suất ở cấp cụm lẫn cấp dịch vụ. Yêu cầu ba bản sao chưa đặt trước chỗ trên ba máy. Nếu bộ lập lịch không xếp được bản thứ hai vì cụm đã đầy, biểu đồ số bản mong muốn vẫn đẹp trong khi hàng đợi dài ra."),
    p("For a rollout, compare the desired count with the ready count and inspect the time spent in each startup stage. A long gap before scheduling calls for a different investigation from a long gap between loading the model and passing the first inference check.",
      "Khi phát hành, bạn so số bản mong muốn với số sẵn sàng rồi xem thời gian từng giai đoạn khởi động. Chờ lâu trước khi được xếp máy cần cách điều tra khác với chờ lâu từ lúc nạp model tới khi qua phép thử suy luận đầu tiên."),
    loi("A team sets the minimum to zero because the model executes in milliseconds. Their first caller still waits for a large file to download and the request expires. Measure the whole activation path and include the timeout seen by the caller.",
      "Có đội đặt mức tối thiểu bằng không vì model chỉ tính vài mili giây. Người gọi đầu vẫn phải chờ tệp lớn tải về rồi yêu cầu hết hạn. Bạn đo cả đường kích hoạt và tính tới thời hạn bên gọi thấy."),
    p("The basic Kubernetes scaling mechanism in <a href=\"/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa\">6.3 — Horizontal Pod Autoscaler</a> explains how a workload can grow with a metric. Here the workload also needs a route that can activate a stopped predictor, so check the serving mode before relying on zero replicas.",
      "Cơ chế co giãn cơ bản ở <a href=\"/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa\">6.3 — Horizontal Pod Autoscaler</a> giải thích cách tăng số bản theo chỉ số. Ở đây dịch vụ còn cần đường nhận yêu cầu có thể kích hoạt bộ dự đoán đã dừng, nên bạn kiểm chế độ phục vụ trước khi dựa vào khả năng co về không."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> to simulate eighteen arrivals in three waves. Save the solution as capacity.py and run python capacity.py.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> để mô phỏng mười tám yêu cầu tới trong ba đợt. Lưu lời giải thành capacity.py rồi chạy python capacity.py."],
    ["Read the columns as time step, ready copies, warming copies and requests still waiting. Find the first step with a response for each minimum and compare the longest waits.", "Đọc các cột theo thứ tự bước thời gian, bản sẵn sàng, bản đang khởi động và yêu cầu còn chờ. Tìm bước đầu có phản hồi với từng mức tối thiểu rồi so thời gian chờ dài nhất."],
    ["Change the startup delay from two steps to three and rerun. Explain why the maximum replica count alone cannot guarantee a response before a fixed deadline.", "Đổi độ trễ khởi động từ hai bước sang ba rồi chạy lại. Giải thích vì sao số bản tối đa chưa đủ để đảm bảo trả lời trước hạn cố định."],
  ],
  giai: [
    chay(`from lab import sep
from math import ceil

def simulate(minimum):
    ready, warming, queue = minimum, [], []
    delays = []
    for tick in range(8):
        ready += warming.count(tick)
        warming = [t for t in warming if t > tick]
        if tick < 3:
            queue.extend([tick] * len(sep.iloc[tick * 6:tick * 6 + 6]))
        desired = min(3, max(minimum, ceil(len(queue) / 4)))
        new = max(0, desired - ready - len(warming))
        warming.extend([tick + 2] * new)
        served = queue[:ready * 4]
        delays.extend(tick - arrival for arrival in served)
        del queue[:len(served)]
        print(tick, ready, len(warming), len(queue))
    assert not queue
    print("served", len(delays), "max wait", max(delays))

for floor in [0, 1]:
    print("minimum", floor)
    simulate(floor)`,
      `minimum 0
0 0 2 6
1 0 3 12
2 2 1 10
3 3 0 0
4 3 0 0
5 3 0 0
6 3 0 0
7 3 0 0
served 18 max wait 2
minimum 1
0 1 1 2
1 1 1 4
2 2 1 2
3 2 1 0
4 3 0 0
5 3 0 0
6 3 0 0
7 3 0 0
served 18 max wait 1`, 'python'),
    p("The exercise uses a simpler rule than Knative. It starts with the chosen minimum and an empty queue, then admits six September bookings at each of the first three steps. Here four means the number a ready copy can finish per step, so the simulation does not apply the 70 percent utilization setting.",
      "Bài tập dùng quy tắc đơn giản hơn Knative. Ta bắt đầu với số bản tối thiểu đã chọn và hàng trống rồi nhận sáu lượt tháng 9 ở mỗi bước trong ba bước đầu. Số bốn ở đây là lượng việc một bản sẵn sàng làm xong mỗi bước, nên mô phỏng không áp tỷ lệ sử dụng 70%."),

    p("At each step, copies whose startup time has elapsed become ready before new bookings join the queue. The script rounds the queue up to groups of four, applies the minimum and maximum and subtracts both ready and warming copies to avoid ordering the same capacity twice. It then serves the oldest requests first and records how many steps each waited.",
      "Mỗi bước, bản nào đã hết thời gian khởi động thì vào phục vụ trước khi lượt mới nhập hàng. Script làm tròn số đang đợi lên theo nhóm bốn, áp mức tối thiểu và tối đa rồi trừ cả bản sẵn sàng lẫn bản đang khởi động để khỏi yêu cầu thêm hai lần. Sau đó nó phục vụ lượt cũ nhất trước và ghi từng lượt đã đợi bao nhiêu bước."),

    p("Starting at zero leaves twelve requests waiting after the second wave, and the longest wait is two steps. Starting with one cuts the longest wait to one step in this example. The simulation keeps all started copies until the end, so it illustrates activation without modeling later scale-down.",
      "Bắt đầu từ không thì sau đợt hai còn mười hai yêu cầu chờ, lâu nhất hai bước. Bắt đầu với một bản thì thời gian chờ dài nhất giảm còn một bước trong ví dụ này. Mô phỏng giữ mọi bản đã khởi động tới cuối nên chỉ minh hoạ kích hoạt, chưa tính lần giảm sau đó."),
  ],
  tuKiem: [
    [["What makes a cold start expensive?", "Vì sao khởi động lạnh tốn thời gian?"], ["The runtime may need to download files and allocate memory before answering. A fast prediction once loaded says little about that initial delay.", "Bộ thực thi có thể phải tải tệp và cấp bộ nhớ trước khi trả lời. Dự đoán nhanh khi đã nạp xong cho biết rất ít về độ trễ ban đầu."]],
    [["Is the target concurrency a guarantee of throughput?", "Mục tiêu đồng thời có đảm bảo lượng việc xử lý được không?"], ["It guides scaling based on requests in progress. Throughput also depends on how long each request occupies the replica and how quickly new copies start.", "Nó hướng dẫn co giãn theo số yêu cầu đang xử lý. Lượng việc còn tuỳ thời gian mỗi yêu cầu chiếm bản sao và tốc độ khởi động bản mới."]],
    [["What happens when the maximum is reached?", "Chạm số bản tối đa thì sao?"], ["Additional work may wait or be rejected depending on the traffic path. The service needs a bounded queue and a defined overload response.", "Việc mới có thể phải chờ hoặc bị từ chối tuỳ đường nhận lưu lượng. Dịch vụ cần giới hạn hàng đợi và quy định phản hồi lúc quá tải."]],
    [["Why pin the storage directory to a version?", "Vì sao cố định thư mục lưu theo phiên bản?"], ["Every replica should load the same approved release. A mutable path could give a newly started copy different weights from its neighbors.", "Mọi bản sao cần nạp cùng bản đã duyệt. Đường dẫn thay đổi được có thể khiến bản mới khởi động lấy trọng số khác các bản bên cạnh."]],
  ],
  phongVan: [
    [["When would you allow a model to scale to zero?", "Khi nào bạn cho model co về không?"], ["“I’d first measure the cold start on an empty host and compare it with the caller’s deadline. If the work is asynchronous and can wait, I’d consider zero and monitor the oldest queued request.”", "“Em đo khởi động lạnh trên máy trống trước rồi so với hạn bên gọi. Nếu công việc chạy nền và chờ được, em cân nhắc mức không rồi theo dõi yêu cầu chờ lâu nhất.”"]],
    [["How would you tune the concurrency target?", "Bạn chỉnh mục tiêu đồng thời thế nào?"], ["“I’d test one replica under increasing load and find where response times start rising sharply. I’d choose a target below that point, then replay a burst to check whether new replicas arrive in time.”", "“Em thử một bản sao với tải tăng dần rồi tìm điểm thời gian phản hồi bắt đầu tăng mạnh. Em chọn mục tiêu dưới điểm ấy rồi phát lại một đợt dồn dập để kiểm bản mới có tới kịp không.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-5-4-trien-khai-an-toan", "5.4 — Safe rollouts for models: shadow, canary, A/B and rollback", "5.4 — Triển khai model an toàn: shadow, canary, A/B và quay lui"),
  lien: [link("kubernetes", "k8s-6-3-hpa", "6.3 — Horizontal Pod Autoscaler", "6.3 — Horizontal Pod Autoscaler"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
