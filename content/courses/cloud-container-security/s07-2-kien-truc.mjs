import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["A developer wants to see why the LabFlow worker failed and suggests opening a dashboard to the internet for the afternoon. Before approving the change, you draw a map of the cluster’s management interfaces. By the end you can tell which connections belong on that map and which ones would give a stranger a way into the cluster.","Một lập trình viên muốn biết vì sao worker của LabFlow hỏng nên đề nghị mở bảng điều khiển ra Internet trong buổi chiều. Trước khi duyệt, bạn vẽ lại các đường quản trị cụm. Đọc xong bài này, bạn sẽ biết đường nào cần giữ và đường nào có thể đưa người lạ vào tận bên trong cụm."],
  noiDung: [
    h("Four doors at the bank",
      "Bốn cửa của ngân hàng"),
    p("Imagine a bank with a central counter, a manager on each floor, a vault and a touchscreen for customers. The API server is the counter that receives management requests. The kubelet on each node manages the local Pods, while the key-value database etcd holds the cluster state. The dashboard is an optional web interface somebody had to install.",
      "Bạn hình dung một ngân hàng có quầy giao dịch, người quản lý từng tầng, hầm két và màn hình cảm ứng cho khách. API server là quầy nhận yêu cầu quản trị. Kubelet trên từng node trông coi các Pod tại đó, còn cơ sở dữ liệu khoá và giá trị etcd giữ trạng thái cụm. Bảng điều khiển web là phần có người cài thêm."),
    p("Together these entry points form the attack surface. Start with the paths that actually reach each listener, because a service listening on all local interfaces may still be behind a firewall. Conversely, a private service may become reachable through a public load balancer that nobody remembered to include in the review.",
      "Tập hợp các điểm vào ấy tạo thành bề mặt tấn công (attack surface). Bạn bắt đầu từ những đường thật sự tới được nơi nhận kết nối, vì dịch vụ nghe trên mọi giao diện vẫn có thể nằm sau tường lửa. Ngược lại, dịch vụ nội bộ có thể lộ ra qua bộ cân bằng tải công khai mà cả đội quên đưa vào đợt rà soát."),
    soDo("A[Operator via private network] --> B[API server]; B --> C[Kubelet on node]; B --> D[etcd]; E[Optional dashboard] --> B",
      "A[Người vận hành qua mạng riêng] --> B[API server]; B --> C[Kubelet trên node]; B --> D[etcd]; E[Bảng điều khiển tuỳ chọn] --> B"),
    h("Read the port map from both ends",
      "Đọc bản đồ cổng từ hai đầu"),
    p("The usual HTTPS port for the API server is 6443. Authentication helps identify callers, but a public endpoint still gives outsiders a chance to reach the service and probe for flaws. Limit access to a private network, a VPN or approved administrative sources, while preserving the paths that nodes and controllers need.",
      "Cổng HTTPS thường dùng của API server là 6443. Xác thực giúp nhận diện người gọi, nhưng điểm vào công khai vẫn cho người ngoài cơ hội tiếp cận dịch vụ và dò lỗi. Bạn giới hạn nguồn tới mạng riêng, VPN hoặc các máy quản trị được duyệt, đồng thời giữ đường cần thiết cho node và bộ điều khiển."),
    p("If an old firewall checklist still mentions port 8080, look at the server version. Since Kubernetes 1.20 the API server can no longer serve requests on that insecure port, and old flags such as <code>--insecure-port</code> disappeared in 1.24. The ports that still need protection include 2379 for etcd clients and 2380 for communication between etcd members. Keep the controller manager and scheduler interfaces, commonly on 10257 and 10259 respectively, inside the control plane.",
      "Nếu danh sách kiểm tường lửa cũ còn nhắc cổng 8080, bạn xem phiên bản máy chủ. Từ Kubernetes 1.20, API server không còn phục vụ được ở cổng thiếu bảo vệ ấy, còn các tham số cũ như <code>--insecure-port</code> bị gỡ hẳn ở 1.24. Những cổng vẫn cần bảo vệ gồm 2379 cho khách của etcd và 2380 cho các thành viên etcd trao đổi với nhau. Bạn giữ giao diện của controller manager và scheduler, thường lần lượt ở 10257 và 10259, bên trong tầng điều khiển."),
    p("Two other numbers matter on every worker. Port 10250 serves the authenticated kubelet API, while the older read-only listener on 10255 can expose details about Pods without the same checks. Treat these numbers as a starting point for comparing your own inventory with approved firewall rules, especially on managed clusters.",
      "Hai con số khác đáng nhớ trên từng worker. Cổng 10250 phục vụ API có xác thực của kubelet, còn cổng chỉ đọc đời cũ 10255 có thể để lộ thông tin Pod mà thiếu các phép kiểm tương ứng. Bạn dùng các số này làm điểm xuất phát để đối chiếu danh mục thực tế với luật tường lửa đã duyệt, nhất là ở cụm được quản lý hộ."),
    h("The door behind the API server",
      "Cửa sau API server"),
    p("Anonymous authentication means the kubelet can treat a request with no credentials as coming from an anonymous identity. If authorization also says AlwaysAllow, that combination can expose Pod information, logs and operations inside containers to someone who can reach the node. Even a read-only interface can reveal sensitive values written directly into a Pod specification.",
      "Xác thực ẩn danh (anonymous authentication) cho phép kubelet coi yêu cầu thiếu giấy tờ là yêu cầu của một danh tính ẩn danh. Nếu khâu xét quyền lại đặt AlwaysAllow, người tới được node có thể xem thông tin Pod, nhật ký và thực hiện thao tác trong container. Ngay cả giao diện chỉ đọc cũng có thể lộ dữ liệu nhạy cảm ghi thẳng vào khai báo Pod."),
    p("Why close the network path to 10250 even when authentication works? A request sent straight to the kubelet bypasses Kubernetes admission and leaves no entry in the Kubernetes audit log. The LabFlow team could search the API records all afternoon and still miss that request.",
      "Vì sao phải chặn đường mạng tới 10250 ngay cả khi xác thực hoạt động tốt? Yêu cầu gửi thẳng tới kubelet bỏ qua khâu kiểm duyệt và không có mặt trong nhật ký kiểm toán Kubernetes. Đội LabFlow có thể tra hồ sơ API cả buổi chiều mà vẫn bỏ sót yêu cầu ấy."),
    mau("yaml", `authentication:
  anonymous:
    enabled: false
  x509:
    clientCAFile: /etc/kubernetes/pki/ca.crt
authorization:
  mode: Webhook
readOnlyPort: 0`),
    p("Read the authentication block first. Setting anonymous.enabled to false rejects anonymous requests, and clientCAFile tells the kubelet which certificate authority to trust for client certificates. Under authorization, Webhook asks the API server whether the identified caller has permission. The final zero turns off the separate read-only listener on 10255.",
      "Bạn đọc khối authentication trước. Đặt anonymous.enabled thành false để từ chối yêu cầu ẩn danh, còn clientCAFile chỉ cho kubelet biết nên tin nơi cấp chứng chỉ khách nào. Dưới authorization, Webhook nhờ API server xét người vừa được nhận diện có quyền làm việc ấy không. Số không cuối cùng tắt cổng chỉ đọc riêng ở 10255."),
    p("On a kubeadm node you may find the configuration under <code>/var/lib/kubelet/config.yaml</code>. Check the actual service arguments and the distribution’s way of managing that file before changing anything. Roll out a restart on one test node first and confirm that legitimate log collection still works, since a broken trust chain can lock out the operators too.",
      "Trên node dựng bằng kubeadm, bạn có thể gặp cấu hình ở <code>/var/lib/kubelet/config.yaml</code>. Trước khi sửa, bạn kiểm tham số dịch vụ đang dùng và cách bản phân phối quản lý tệp ấy. Thử khởi động lại trên một node thử nghiệm rồi xác nhận việc thu log hợp lệ vẫn chạy, vì chuỗi tin cậy sai có thể khoá cả người vận hành."),
    loi("An operator sees an unauthorized response and concludes that the node is invisible from outside. The response proves that a request reached a service, which is precisely what the firewall review was meant to prevent. Record network reachability and authentication as separate findings.",
      "Người vận hành thấy phản hồi từ chối xác thực nên tưởng node đã kín với bên ngoài. Chính phản hồi đó chứng tỏ yêu cầu đã tới được dịch vụ, điều mà đợt rà soát tường lửa muốn ngăn. Bạn ghi khả năng tiếp cận qua mạng và kết quả xác thực thành hai phát hiện riêng."),
    h("Three protections for the vault",
      "Ba lớp bảo vệ hầm két"),
    p("The cluster stores objects such as Deployments, ConfigMaps and Secrets in etcd. Base64 is a reversible representation for bytes in the API, so anyone who can read a Secret can recover its contents. Without encryption at rest, access to stored data may expose the underlying values even when the service is offline.",
      "Cụm lưu các đối tượng như Deployment, ConfigMap và Secret trong etcd. Base64 là cách biểu diễn byte có thể đảo ngược ở API, nên ai đọc được Secret đều lấy lại được nội dung. Thiếu mã hoá lúc lưu (encryption at rest), người có quyền xem dữ liệu trên đĩa có thể đọc giá trị gốc ngay cả khi dịch vụ đã dừng."),
    p("First restrict network access to the intended clients and peers. Then require mutual TLS, or mTLS, so both sides verify certificates and only approved clients such as the API server can connect. Finally configure storage encryption, preferably with a separate key management service for a production system, and protect snapshots with independent access controls.",
      "Trước hết, bạn chỉ cho khách và thành viên cụm đã định đi qua mạng. Tiếp đó dùng TLS hai chiều (mTLS) để hai bên kiểm chứng chỉ và chỉ khách được duyệt như API server mới nối được. Cuối cùng bạn cấu hình mã hoá dữ liệu lưu, ưu tiên dịch vụ quản lý khoá riêng cho hệ thống thật, rồi bảo vệ bản chụp bằng quyền truy cập độc lập."),
    p("The API server reads an EncryptionConfiguration through its encryption provider configuration flag. Changing the provider affects new writes, so the team must plan a controlled rewrite of existing Secrets and verify the result. Lesson 7.5 follows that transition through a restore test.",
      "API server đọc EncryptionConfiguration qua tham số cấu hình bộ mã hoá. Đổi bộ mã hoá tác động tới lần ghi mới, nên đội cần lên kế hoạch ghi lại Secret cũ có kiểm soát và xác minh kết quả. Bài 7.5 sẽ theo dõi quá trình ấy tới lúc thử phục hồi."),
    h("An afternoon of convenience",
      "Một buổi chiều muốn làm cho tiện"),
    p("Opening a NodePort can make the dashboard reachable on eligible node addresses. If it skips login and uses a service account with cluster-admin, a visitor could see sensitive data or control workloads. Kubernetes Dashboard has been archived and is no longer maintained, and the Kubernetes documentation suggests Headlamp for new installations.",
      "Mở NodePort có thể khiến người ngoài tới được bảng điều khiển qua các địa chỉ node được phép nhận kết nối. Nếu giao diện bỏ qua đăng nhập và dùng tài khoản máy có cluster-admin, người ghé qua có thể xem dữ liệu nhạy cảm hoặc điều khiển workload. Kubernetes Dashboard đã được lưu trữ và không còn được bảo trì, còn tài liệu Kubernetes gợi ý Headlamp cho bản cài mới."),
    p("In 2018 RedLock reported an unprotected Tesla dashboard. Access to a Pod exposed credentials associated with Amazon S3, and the intruders used cluster resources for unauthorized cryptocurrency mining, known as cryptojacking. That combination explains why the team should monitor unusual outbound traffic and keep unnecessary cloud credentials out of Pods.",
      "Năm 2018, RedLock báo cáo bảng điều khiển Tesla thiếu bảo vệ. Việc vào được Pod làm lộ thông tin xác thực liên quan đến Amazon S3, còn tài nguyên cụm bị dùng để đào tiền mã hoá trái phép (cryptojacking). Câu chuyện cho thấy vì sao đội cần theo dõi lưu lượng ra bất thường và bỏ thông tin xác thực cloud dư thừa khỏi Pod."),
    p("For the LabFlow developer, start with read access to the relevant logs through the private management path. If a web interface is necessary, use an authenticated session and a temporary local tunnel called port forwarding. Limit what that identity can do even inside the tunnel, and close it when the investigation ends.",
      "Với lập trình viên LabFlow, bạn bắt đầu bằng quyền đọc đúng log cần thiết qua đường quản trị riêng. Nếu cần giao diện web, bạn dùng phiên có xác thực và đường hầm cục bộ tạm thời gọi là port forwarding. Ngay trong đường hầm, bạn vẫn giới hạn quyền của danh tính đó rồi đóng đường hầm khi điều tra xong."),
    p("The same reasoning applies when a small application uses Docker Compose on a single server. A database port that only local services need belongs behind the host’s network controls. A request for temporary access should name the person, purpose and expiry, since a forgotten exception may outlive the original debugging session by months.",
      "Nguyên tắc ấy cũng áp dụng khi ứng dụng nhỏ dùng Docker Compose trên một máy. Cổng cơ sở dữ liệu chỉ phục vụ dịch vụ nội bộ cần nằm sau lớp kiểm soát mạng của máy chủ. Yêu cầu truy cập tạm nên ghi người dùng, mục đích và hạn hết hiệu lực vì ngoại lệ bị quên có thể kéo dài hàng tháng sau phiên gỡ lỗi."),
  ],
  may: true, phut: 30,
  viec: [
    ["Copy the inventory into a local Node script and mark each finding by owner. Distinguish a public route from a risky setting on a private node.","Bạn chép danh mục vào script Node cục bộ rồi ghi đội phụ trách từng phát hiện. Phân biệt đường công khai với cấu hình nguy hiểm trên node riêng."],
    ["Run the script and explain why the sample text is visible. Change the inventory so that the dashboard is private and the node uses the configuration above.","Chạy script rồi giải thích vì sao đọc được chữ mẫu. Bạn sửa danh mục để bảng điều khiển nằm trong mạng riêng và node dùng cấu hình vừa học."],
    ["Add a second worker with a private listener but anonymous access enabled. Explain what the firewall protects and which risk remains inside the cluster.","Thêm worker thứ hai có cổng nghe nội bộ nhưng bật truy cập ẩn danh. Bạn giải thích tường lửa bảo vệ phần nào và rủi ro nào còn trong cụm."],
  ],
  giai: [
    chay(`const inventory = JSON.parse(\`{
  "routes": [
    {"name":"api","port":6443,"public":false},
    {"name":"etcd","port":2379,"public":true},
    {"name":"dashboard","port":31000,"public":true}
  ],
  "workers": [{"name":"worker-a","anonymous":true,"mode":"AlwaysAllow","readOnlyPort":10255}],
  "dashboardRole":"cluster-admin", "sample":"ZGVtbw=="
}\`);
for (const route of inventory.routes) {
  if (route.public) console.log("public", route.name, route.port);
}
for (const worker of inventory.workers) {
  if (worker.anonymous) console.log(worker.name, "anonymous");
  if (worker.mode !== "Webhook") console.log(worker.name, "review authorization");
  if (worker.readOnlyPort) console.log(worker.name, "read-only", worker.readOnlyPort);
}
if (inventory.dashboardRole === "cluster-admin") console.log("dashboard: broad grant");
console.log("sample:", Buffer.from(inventory.sample, "base64").toString());`,
`public etcd 2379
public dashboard 31000
worker-a anonymous
worker-a review authorization
worker-a read-only 10255
dashboard: broad grant
sample: demo`),
    p("In the inventory, the public flag on etcd means the network team needs to investigate port 2379 even if clients must present certificates. The worker’s anonymous setting and authorization mode belong to the node team, while the dashboard owner needs to address both the public route and the cluster-admin grant. The script reads the sample locally, so the findings describe the supplied inventory.",
      "Trong danh mục, cờ công khai của etcd cho biết đội mạng cần xem lại cổng 2379 ngay cả khi khách phải trình chứng chỉ. Đội quản lý node xử lý thiết lập ẩn danh và chế độ xét quyền của worker, còn người phụ trách bảng điều khiển cần sửa cả đường công khai lẫn quyền cluster-admin. Script chỉ đọc dữ liệu mẫu trên máy nên kết quả phản ánh danh mục bạn đưa vào."),
    p("The harmless word in the last line comes back because Base64 needs no key. After fixing the worker, adding a second one with anonymous access should bring back that warning even if all network checks pass. A private route still admits callers inside the approved network.",
      "Chữ vô hại ở dòng cuối hiện ra vì Base64 chẳng cần khoá. Sau khi sửa worker, thêm máy thứ hai bật ẩn danh sẽ làm cảnh báo ấy trở lại dù mọi phép kiểm mạng đều đạt. Đường riêng vẫn cho người gọi trong mạng được duyệt đi qua."),
  ],
  tuKiem: [
    [["Are Secrets encrypted in etcd by default?","Secret có mặc định được mã hoá trong etcd không?"],["Ask how the cluster was provisioned. A self-managed Kubernetes installation stores Secrets in plaintext by default, whereas Amazon EKS on Kubernetes 1.28 and later encrypts all API data by default with KMS v2. Base64 in the API response tells you nothing about which storage arrangement is in use.","Bạn hỏi trước cụm được dựng bằng cách nào. Kubernetes tự dựng mặc định lưu Secret dạng chữ thường, còn Amazon EKS từ Kubernetes 1.28 mã hoá sẵn mọi dữ liệu API bằng KMS v2. Chuỗi Base64 trong phản hồi API chẳng cho biết cụm đang dùng cách lưu nào."]],
    [["Which two kubelet settings address anonymous access and unrestricted authorization?","Hai thiết lập nào xử lý truy cập ẩn danh và quyền mở hết trên kubelet?"],["Disable anonymous authentication and choose Webhook authorization. Also disable the old read-only port because it is a separate listener.","Bạn tắt xác thực ẩn danh và chọn xét quyền Webhook. Cổng chỉ đọc cũ cũng cần tắt vì nó nhận kết nối riêng."]],
    [["What started the Tesla incident?","Sự cố Tesla bắt đầu từ đâu?"],["An exposed dashboard lacked password protection. Access to the cluster then exposed cloud credentials and enabled unauthorized use of computing resources.","Bảng điều khiển phơi ra ngoài mà thiếu bảo vệ bằng mật khẩu. Việc vào được cụm sau đó làm lộ thông tin xác thực cloud và cho phép dùng trộm tài nguyên tính toán."]],
    [["Why protect backups separately?","Vì sao bảo vệ bản sao lưu riêng?"],["A snapshot can contain sensitive historical state. Closing the live network route leaves an exposed copy accessible through its storage system.","Bản chụp có thể chứa trạng thái cũ nhạy cảm. Đóng đường mạng tới cụm vẫn để hở bản sao nếu kho lưu trữ cho phép truy cập."]],
  ],
  phongVan: [
    [["Which interfaces would you review first?","Bạn rà giao diện nào trước?"],["“I start with the API server, kubelet, etcd and any installed dashboard. I compare reachable paths with the intended clients, then review authentication and permissions at each destination.”","“Em bắt đầu với API server, kubelet, etcd và bảng điều khiển nếu có. Em so đường tới được với danh sách khách cần dùng rồi xem xác thực và quyền ở từng đích.”"]],
    [["How would you let a developer read logs safely?","Bạn cho lập trình viên xem log an toàn thế nào?"],["“I would use the private API route and grant log access in the relevant namespace. I would check that the same identity cannot open a shell or read Secrets, then remove temporary access when the ticket closes.”","“Em dùng đường API riêng và cấp quyền xem log trong namespace liên quan. Em kiểm tài khoản ấy không mở được shell hay đọc Secret rồi thu quyền tạm khi đóng phiếu.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-7-3-rbac-sau", "7.3 — RBAC in depth: auditing who can do what", "7.3 — RBAC đi sâu: kiểm ai làm được gì"),
  lien: [
    link("kubernetes", "k8s-3-1-service", "Services and NodePort", "Service và NodePort"),
    link("kubernetes-admin-cka", "cka-1-3-etcd", "How etcd stores cluster state", "Cách etcd lưu trạng thái cụm"),
  ],
});
