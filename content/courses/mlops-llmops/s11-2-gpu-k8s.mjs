import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export const bai112 = bai({
  lead: ["The LabFlow assistant is waiting for a GPU even though the cluster dashboard shows idle devices. The nightly predictor also borrows the same machines. You’ll read the request the scheduler sees, distinguish two ways of sharing a GPU and calculate how many workers a daily batch would need.", "Trợ lý LabFlow đang chờ GPU dù bảng giám sát cụm báo có thiết bị rảnh. Tác vụ dự đoán vắng mặt ban đêm cũng mượn các máy ấy. Bạn sẽ đọc yêu cầu mà bộ lập lịch thấy, phân biệt hai cách chia GPU và tính số tiến trình cần cho một lô dự đoán mỗi ngày."],
  noiDung: [
    h("How a GPU becomes schedulable",
      "Làm sao để bộ lập lịch thấy GPU?"),
    p("A node is a machine available to the Kubernetes cluster. A pod is the unit the scheduler places on a node. The Kubernetes course covers the general resource rules. For this lesson, follow the path from a physical accelerator to a number that the scheduler can allocate to a pod.",
      "Node là máy sẵn sàng cho cụm Kubernetes. Pod là đơn vị bộ lập lịch đặt lên node. Khoá Kubernetes hướng dẫn quy tắc tài nguyên chung. Trong bài này, bạn lần theo đường từ bộ tăng tốc vật lý tới con số mà bộ lập lịch có thể cấp cho pod."),
    p("The GPU setup is for reading only, untested here. A device plugin runs on a node and reports devices and their health to the local Kubernetes agent. That agent advertises an extended resource, an additional kind of capacity alongside CPU and memory. The scheduler can then match a request for a GPU to a node with an available allocation.",
      "Phần thiết lập GPU chỉ để đọc hiểu, chưa chạy ở đây. Trình bổ sung thiết bị (device plugin) chạy trên node và báo các thiết bị cùng tình trạng của chúng cho tác nhân Kubernetes trên máy. Tác nhân công bố tài nguyên mở rộng (extended resource), tức loại năng lực bổ sung bên cạnh CPU và bộ nhớ. Bộ lập lịch nhờ đó ghép yêu cầu GPU với node còn chỗ cấp."),
    soDo("A[Physical GPU] --> B[Device plugin]; B --> C[Node advertises capacity]; C --> D[Scheduler places pod]; D --> E[Runtime grants device access]",
      "A[GPU vật lý] --> B[Device plugin]; B --> C[Node báo sức chứa]; C --> D[Bộ lập lịch đặt pod]; D --> E[Chương trình chạy cấp quyền thiết bị]"),
    p("Who installs the driver and keeps it working after an upgrade? NVIDIA GPU Operator 26.7.3 can manage the driver, container toolkit and device plugin. It compares the installed components with the declared configuration and brings them into line. Check what the node image already provides, since two competing driver installations can leave a healthy machine unable to advertise its GPU.",
      "Ai cài trình điều khiển và giữ cho nó hoạt động sau khi nâng cấp? NVIDIA GPU Operator 26.7.3 có thể quản lý trình điều khiển, bộ công cụ container và device plugin. Nó so các thành phần đã cài với cấu hình khai báo rồi điều chỉnh cho khớp. Bạn xem ảnh node đã có gì vì hai bộ cài trình điều khiển tranh nhau có thể khiến máy vẫn khoẻ mà không báo được GPU."),
    h("Read the pod request",
      "Đọc yêu cầu của pod"),
    p("The manifest below is for reading only, untested. It uses a fictional image and a sample node label. Most teams will still encounter device plugins, but Kubernetes also offers Dynamic Resource Allocation, stable from v1.35, with an NVIDIA driver available. A pod can use a ResourceClaim to describe the device it needs instead of just counting GPUs.",
      "Manifest dưới đây chỉ để đọc hiểu, chưa chạy. Ảnh và nhãn node đều là ví dụ. Bạn vẫn thường gặp device plugin, nhưng Kubernetes còn có cơ chế cấp tài nguyên động (Dynamic Resource Allocation) ổn định từ v1.35 và NVIDIA đã có trình điều khiển. Pod có thể dùng ResourceClaim mô tả thiết bị cần dùng thay vì chỉ đếm GPU."),
    mau('yaml', `apiVersion: v1
kind: Pod
metadata:
  name: labflow-assistant
spec:
  nodeSelector:
    labflow.example/gpu-class: serving
  containers:
    - name: worker
      image: registry.example/labflow/worker:approved
      resources:
        limits:
          nvidia.com/gpu: 1`),
    p("The first lines identify a pod and name it. The selector asks for a node labelled for serving, while the container entry names the worker image. The final limit requests one unit of the GPU resource. For this kind of resource, a limit alone supplies the matching request. If you explicitly set both values, they must agree.",
      "Các dòng đầu xác định loại pod và đặt tên. Bộ chọn yêu cầu node có nhãn phục vụ, còn mục container nêu ảnh tiến trình. Giới hạn cuối yêu cầu một đơn vị tài nguyên GPU. Với loại tài nguyên này, chỉ khai báo giới hạn đã tạo yêu cầu tương ứng. Nếu ghi cả hai giá trị, chúng phải bằng nhau."),
    p("Suppose the idle device belongs to a node labelled for training. The selector rules it out even when the device is free. Another possibility is that an idle process already holds the allocation. Compare the pod’s scheduling events, node labels and allocated resources with actual device activity before asking for more machines.",
      "Giả sử thiết bị rảnh thuộc node gắn nhãn huấn luyện. Bộ chọn loại nó dù thiết bị đang trống. Khả năng khác là tiến trình đang rảnh vẫn giữ quyền dùng GPU. So sự kiện lập lịch của pod, nhãn node và tài nguyên đã cấp với hoạt động thiết bị thật trước khi xin thêm máy."),
    h("Two ways to share one physical device",
      "Hai cách chia một thiết bị vật lý"),
    p("Multi-Instance GPU (MIG) partitions supported hardware into instances with dedicated compute and memory resources. A pod can request an advertised instance profile that fits the model. Check available profiles and the actual resource name on the cluster. A model that fits the whole device may exceed the memory in a smaller instance.",
      "Multi-Instance GPU (MIG) chia phần cứng hỗ trợ thành các phiên bản có phần tính toán và bộ nhớ riêng. Pod có thể yêu cầu cấu hình phân vùng đã được công bố đủ chứa model. Kiểm tra cấu hình sẵn có và tên tài nguyên thật trên cụm. Model vừa cả thiết bị có thể vượt bộ nhớ của phân vùng nhỏ."),
    p("With time-slicing, several workloads take turns on the same GPU. They share memory and can be affected by the same device failure. Asking for two shares gives no guarantee of more computing power, so set <code>failRequestsGreaterThanOne: true</code> to reject that request. If a training job fills the memory, the assistant can still run out of space.",
      "Với cách chia thời gian (time-slicing), nhiều tác vụ luân phiên dùng cùng GPU. Chúng dùng chung bộ nhớ và có thể cùng chịu lỗi của thiết bị. Xin hai suất không đảm bảo thêm sức tính toán nên bạn bật <code>failRequestsGreaterThanOne: true</code> để từ chối yêu cầu ấy. Nếu lượt huấn luyện chiếm hết bộ nhớ, trợ lý vẫn có thể hết chỗ."),
    bang([["Workload", "Tác vụ"], ["Candidate", "Phương án thử"], ["Check", "Điều cần kiểm"]],
      [["Interactive assistant", "Trợ lý tương tác"], ["Dedicated GPU or MIG", "GPU riêng hoặc MIG"], ["Peak memory and slow replies", "Bộ nhớ đỉnh và lượt chậm"]],
      [["Small experiments", "Thử nghiệm nhỏ"], ["Time-slicing", "Chia thời gian"], ["Contention under simultaneous load", "Tranh tài nguyên khi chạy cùng lúc"]],
      [["Large training run", "Huấn luyện lớn"], ["Whole GPU", "GPU nguyên"], ["Scheduling and checkpoint time", "Thời gian xếp lịch và lưu điểm kiểm"]]),
    p("For the assistant, decide how much of the workload can tolerate interference. A booking visitor expects an immediate reply, whereas a nightly job might be able to wait twenty minutes. If the cluster has a single device, you can schedule the batch in a quiet window and stop admitting new batch work when visitor traffic rises. The batch still needs a checkpoint if it cannot finish in one window.",
      "Với trợ lý, xác định mức tranh tài nguyên chấp nhận được. Khách đặt phòng mong được trả lời ngay, còn việc ban đêm có thể chờ hai mươi phút. Nếu cụm chỉ có một thiết bị, bạn có thể xếp lô vào giờ vắng và ngừng nhận thêm việc theo lô khi khách tăng. Lượt chạy vẫn cần điểm kiểm nếu không xong trong một khung giờ."),
    p("The label in the manifest guides the assistant to a serving node, but another pod can still land there. To reserve the node, add a taint that tells the scheduler to keep ordinary workloads away. Give only serving pods the matching toleration, which lets them pass that restriction. Keep the selector so the assistant still chooses the right kind of GPU.",
      "Nhãn trong manifest dẫn trợ lý tới node phục vụ nhưng pod khác vẫn có thể được đặt vào đó. Muốn dành riêng node, bạn đặt taint để bộ lập lịch tránh đưa việc thông thường lên máy. Chỉ cấp cho pod phục vụ toleration tương ứng để được phép qua giới hạn ấy. Giữ bộ chọn để trợ lý vẫn tìm đúng loại GPU."),
    p("What happens during an update when just one GPU is available? The old pod holds it while the new one waits in Pending. Set <code>maxSurge: 0</code> on the Deployment and allow one pod to be unavailable so the old one can stop first. That means accepting a short interruption, so schedule the update outside the booking rush.",
      "Khi cập nhật mà chỉ có một GPU thì sao? Pod cũ đang giữ thiết bị trong khi pod mới mắc ở trạng thái Pending. Đặt <code>maxSurge: 0</code> trên Deployment và cho phép một pod tạm vắng để pod cũ được dừng trước. Như vậy phải chấp nhận ngắt ngắn nên bạn chọn lúc ngoài giờ cao điểm đặt phòng."),
    h("When should another node start?",
      "Khi nào cần bật thêm node?"),
    p("If a pod is waiting, a node autoscaler can add a machine when a configured group offers the requested label and still has room to grow. If no group has that label, the pod will keep waiting. Even with the right group, a new node must start, register its devices and load the model, so allow time for those steps before a predictable rush.",
      "Khi pod đang đợi, bộ tự co giãn có thể thêm máy nếu một nhóm node đã cấu hình có nhãn cần thiết và còn được mở rộng. Nếu chẳng nhóm nào có nhãn ấy thì pod cứ đợi mãi. Ngay cả khi có đúng nhóm, node mới còn phải khởi động, đăng ký thiết bị rồi nạp model nên bạn cần tính cả quãng đó trước giờ cao điểm dự báo được."),
    p("Use the synthetic booking data from lesson 0.1 to estimate a nightly workload. Here the predictor is a small CPU task. We use its row counts to practise scheduling arithmetic for a hypothetical accelerator job, with no claim that this predictor needs a GPU.",
      "Dùng dữ liệu đặt phòng giả lập ở bài 0.1 để ước lượng việc ban đêm. Model dự đoán ở đây là tác vụ CPU nhỏ. Ta dùng số dòng để tập tính lịch cho công việc giả định cần bộ tăng tốc, không giả định model này cần GPU."),
    chay(`import csv
from collections import Counter

with open("noshow.csv", encoding="utf-8") as source:
    counts = Counter(r["booked_at"][:10] for r in csv.DictReader(source))
print("days", len(counts))
print("largest day", max(counts.values()))
print("above 90", sum(n > 90 for n in counts.values()))`, `days 126
largest day 96
above 90 125`, 'python'),
    p("The first ten characters of <code>booked_at</code> give the date. The script counts bookings per date and reports the maximum along with the number of days above ninety. The dataset covers parts of two boundary dates, which explains why the number of calendar dates exceeds the number of full days represented.",
      "Mười ký tự đầu của <code>booked_at</code> cho biết ngày. Script đếm lượt đặt từng ngày rồi báo mức cao nhất cùng số ngày vượt chín mươi. Bộ dữ liệu có hai ngày ở hai đầu chỉ đủ một phần nên số ngày trên lịch vượt số ngày trọn vẹn mà dữ liệu bao phủ."),
    p("To investigate the pending pod on a real cluster, read the events in the following command’s output. This command is for reading only, untested. The first two words ask Kubernetes for a detailed description, and the next two identify the pod in the manifest. Look for a message about an unmatched selector or insufficient GPU capacity before changing the deployment.",
      "Để tìm nguyên nhân pod đang đợi trên cụm thật, bạn đọc phần sự kiện trong kết quả lệnh dưới đây. Lệnh chỉ để đọc hiểu, chưa chạy. Hai từ đầu yêu cầu Kubernetes mô tả chi tiết, hai từ sau chỉ đúng pod trong manifest. Tìm thông báo về bộ chọn không khớp hoặc thiếu GPU trước khi sửa bản triển khai."),

    mau('bash', `kubectl describe pod labflow-assistant`),
    loi("The team asks for two GPU shares because it expects twice as much memory. Both shares can refer to the same device. Check the sharing mode and verify actual memory headroom under concurrent work.",
      "Nhóm xin hai suất GPU vì nghĩ sẽ có gấp đôi bộ nhớ. Cả hai suất có thể cùng trỏ tới một thiết bị. Kiểm tra chế độ chia sẻ và xác nhận phần bộ nhớ còn dư khi các việc chạy đồng thời."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Place the dataset from lesson 0.1 beside your script. Suppose a worker can process 48, 64 or 96 bookings before a nightly deadline. These are synthetic limits for an arithmetic exercise.", "Đặt bộ dữ liệu bài 0.1 cạnh script. Giả sử một tiến trình xử lý được 48, 64 hoặc 96 lượt đặt trước hạn ban đêm. Đây là giới hạn giả lập để tập tính."],
    ["For each limit, round the daily worker requirement up to a whole number. Print the peak number of workers, the sum of daily allocations and the number of dates needing more than one worker.", "Với từng giới hạn, làm tròn lên số tiến trình cần mỗi ngày. In số tiến trình cao nhất, tổng số lượt cấp theo ngày và số ngày cần hơn một tiến trình."],
    ["Explain whether a second worker would still help if the two workers must share one device and the limit describes the whole device.", "Giải thích tiến trình thứ hai còn giúp ích không nếu cả hai phải dùng chung một thiết bị và giới hạn tính cho cả thiết bị."],
  ],
  giai: [
    chay(`from math import ceil
import csv
from collections import Counter

with open("noshow.csv", encoding="utf-8") as source:
    counts = Counter(r["booked_at"][:10] for r in csv.DictReader(source))
for limit in (48, 64, 96):
    need = [ceil(n / limit) for n in counts.values()]
    print(limit, max(need), sum(need), sum(x > 1 for x in need))`, `48 2 251 125
64 2 251 125
96 1 126 0`, 'python'),
    p("The ceiling function rounds a partial allocation up. Both 48 and 64 require two workers on the busiest dates. The total is 251 allocations because one date needs only one worker and 125 need two. The 96 limit covers every date with a single worker.",
      "Hàm làm tròn lên biến phần cấp phát lẻ thành một lượt trọn vẹn. Cả 48 và 64 đều cần hai tiến trình vào những ngày đông nhất. Tổng là 251 lượt vì một ngày chỉ cần một tiến trình và 125 ngày cần hai. Giới hạn 96 bao phủ mọi ngày với một tiến trình."),
    p("The calculation assumes each worker contributes its own capacity. If they share a device whose total limit is 64 bookings, adding another worker cannot turn that limit into 128. I would measure the combined completion rate before requesting extra shares.",
      "Phép tính giả định mỗi tiến trình có năng lực riêng. Nếu chúng dùng chung thiết bị có giới hạn tổng là 64 lượt, thêm tiến trình không thể biến giới hạn đó thành 128. Tôi sẽ đo tốc độ hoàn tất chung trước khi xin thêm suất."),
  ],
  tuKiem: [
    [["What does a device plugin report?", "Device plugin báo gì?"], ["It reports available devices and their health to the node agent. That information lets Kubernetes advertise capacity to the scheduler.", "Nó báo thiết bị sẵn có và tình trạng cho tác nhân trên node. Thông tin đó giúp Kubernetes công bố sức chứa cho bộ lập lịch."]],
    [["Why can an idle GPU be unavailable?", "Vì sao GPU rảnh vẫn không cấp được?"], ["A pod may already hold its allocation. The node may also lack a required label even though its device is idle.", "Pod khác có thể đã giữ quyền dùng. Node cũng có thể thiếu nhãn bắt buộc dù thiết bị rảnh."]],
    [["What does MIG change?", "MIG thay đổi điều gì?"], ["It partitions supported hardware into instances with dedicated resources. The model has to fit the instance assigned to its pod.", "Nó chia phần cứng hỗ trợ thành các phân vùng có tài nguyên riêng. Model phải vừa phân vùng được cấp cho pod."]],
    [["Can autoscaling repair an impossible selector?", "Tự co giãn có sửa được bộ chọn bất khả thi không?"], ["A new node must satisfy the selector. If no configured group provides that label, adding more of the same nodes cannot help.", "Node mới phải thoả bộ chọn. Nếu không nhóm nào cấp nhãn đó thì thêm node cùng loại cũng vô ích."]],
  ],
  phongVan: [
    [["How would you investigate a pending GPU pod?", "Bạn điều tra pod GPU đang đợi thế nào?"], ["“I’d inspect the scheduling events first. Then I’d compare the requested resource and labels with what each node advertises and check whether existing pods already hold those allocations.”", "“Em xem sự kiện lập lịch trước. Sau đó em đối chiếu tài nguyên và nhãn cần với thông tin từng node báo rồi kiểm tra pod đang chạy có giữ các suất ấy không.”"]],
    [["Would you share a GPU between training and chat?", "Bạn có dùng chung GPU cho huấn luyện và trò chuyện không?"], ["“I’d test the assistant’s response times while training is at peak memory. If that breaks the target, I’d try a supported partition or move training to a separate device.”", "“Em đo thời gian trả lời của trợ lý khi huấn luyện dùng bộ nhớ cao nhất. Nếu không đạt mục tiêu, em thử phân vùng được hỗ trợ hoặc chuyển huấn luyện sang thiết bị riêng.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-11-3-finops-ml", "11.3 — FinOps for ML: spot instances, right-sizing, batching and turning things off", "11.3 — FinOps cho ML: máy spot, chọn đúng cỡ, gom lô và tắt khi không dùng"),
  lien: [
    ["<a href=\"https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/\">Kubernetes · Taints</a>", "<a href=\"https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/\">Kubernetes · Taints</a>"],
    ["<a href=\"https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/\">Kubernetes · ResourceClaim</a>", "<a href=\"https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/\">Kubernetes · ResourceClaim</a>"],
    ["<a href=\"https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-sharing.html\">NVIDIA · GPU sharing</a>", "<a href=\"https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-sharing.html\">NVIDIA · GPU sharing</a>"],

    link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có"),
    link("kubernetes", "k8s-6-2-tai-nguyen", "6.2 — Requests, limits and OOMKilled", "6.2 — Request, limit và OOMKilled"),
    link("kubernetes", "k8s-6-3-hpa", "6.3 — Horizontal Pod Autoscaler", "6.3 — Horizontal Pod Autoscaler"),
  ],
});
