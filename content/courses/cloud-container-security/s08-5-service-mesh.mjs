import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["LabFlow’s API and billing worker can both reach the payment service. A reviewer asks how that service knows the caller is really the API and why the worker can request a refund. You will separate network reachability from identity and application permissions, then decide whether a service mesh earns its place in this cluster.","API và worker tính phí của LabFlow đều tới được dịch vụ thanh toán. Người duyệt hỏi dịch vụ ấy biết bên gọi thật sự là API bằng cách nào và vì sao worker lại xin hoàn tiền được. Bạn sẽ tách khả năng kết nối khỏi danh tính và quyền ứng dụng rồi quyết định cụm này có cần lưới dịch vụ không."],
  noiDung: [
    h("A connection has more than one question",
      "Một kết nối đặt ra nhiều câu hỏi"),
    p("The network team has already allowed traffic to the payment service on one port. That rule answers a question about the path. It cannot tell the payment service which customer owns an order, and the application still needs to decide whether a particular operation is permitted.",
      "Đội mạng đã cho lưu lượng tới dịch vụ thanh toán trên một cổng. Luật ấy trả lời câu hỏi về đường đi. Nó không cho dịch vụ biết khách nào sở hữu đơn hàng, còn ứng dụng vẫn phải quyết định thao tác cụ thể có được phép hay không."),
    p("In a typical HTTPS connection, the client verifies the server’s certificate and establishes an encrypted channel. With mutual TLS, or mTLS, the server also verifies a certificate presented by the client. Each side checks the certificate against a trusted issuer and the identity it expects, so a certificate from an unrelated environment should fail the check.",
      "Trong kết nối HTTPS thường gặp, khách kiểm chứng chỉ máy chủ rồi thiết lập kênh mã hoá. Với TLS hai chiều (mTLS), máy chủ còn kiểm chứng chỉ do khách trình ra. Mỗi bên đối chiếu chứng chỉ với nơi cấp được tin cậy và danh tính mong đợi, nên chứng chỉ từ môi trường không liên quan phải trượt."),
    soDo("A[API identity] --> B[Mutual certificate check]; B --> C[Payment service]; C --> D[Check operation and order owner]",
      "A[Danh tính API] --> B[Hai bên kiểm chứng chỉ]; B --> C[Dịch vụ thanh toán]; C --> D[Kiểm thao tác và chủ đơn]"),
    p("Imagine a worker presenting a valid certificate issued for its own service account. The payment service now knows it is talking to the worker, which is a useful improvement. It must still deny the refund if the worker has permission to read payment status only.",
      "Bạn hình dung worker trình chứng chỉ hợp lệ cấp cho tài khoản máy của nó. Dịch vụ thanh toán giờ biết đang nói chuyện với worker, một cải thiện đáng kể. Nó vẫn phải từ chối hoàn tiền nếu worker chỉ có quyền đọc trạng thái thanh toán."),
    h("Where a mesh helps",
      "Lưới dịch vụ giúp ở đâu?"),
    p("A service mesh is an infrastructure layer that manages communication between services. Depending on the design, a proxy beside each application or a shared network component handles connections, while a control plane distributes identity and traffic policy. This lets teams apply common rules without implementing certificate management in every application.",
      "Lưới dịch vụ (service mesh) là tầng hạ tầng quản lý giao tiếp giữa các dịch vụ. Tuỳ thiết kế, proxy cạnh từng ứng dụng hoặc thành phần mạng dùng chung xử lý kết nối, còn tầng điều khiển phân phối danh tính và chính sách lưu lượng. Nhờ vậy các đội áp luật chung mà không phải tự quản lý chứng chỉ trong từng ứng dụng."),
    p("Linkerd and Istio offer service mesh approaches, and Cilium has networking and service mesh capabilities that depend on the installed features. Ask which traffic is actually covered, where certificates are issued and where encryption begins and ends. A product name in the inventory cannot answer those questions for a particular connection.",
      "Linkerd và Istio cung cấp các cách triển khai lưới dịch vụ, còn Cilium có khả năng về mạng và lưới tuỳ tính năng được cài. Bạn hỏi lưu lượng nào thực sự được bao phủ, chứng chỉ cấp ở đâu và mã hoá bắt đầu, kết thúc chỗ nào. Tên sản phẩm trong danh mục chẳng trả lời được các câu ấy cho một kết nối cụ thể."),
    p("An application may send local traffic to a proxy that establishes mTLS to a peer proxy. The network segment between proxies is protected, but the local segments need their own assessment. Draw the actual path, including gateways, background jobs and clients that have not yet joined the mesh.",
      "Ứng dụng có thể gửi lưu lượng cục bộ tới proxy rồi proxy thiết lập mTLS với proxy bên kia. Đoạn mạng giữa hai proxy được bảo vệ, còn các đoạn cục bộ cần đánh giá riêng. Bạn vẽ đường thực tế, kể cả cổng vào, tác vụ nền và máy khách chưa tham gia lưới."),
    h("Read an identity rule alongside the transport rule",
      "Đọc luật danh tính cùng luật truyền tải"),
    p("Consider a deployment using Istio with the default trust domain and a payment workload labelled app equals payment. The following examples illustrate two separate decisions. Check the installed API versions and the actual workload identity before adopting them.",
      "Xét một triển khai dùng Istio với miền tin cậy mặc định và workload thanh toán có nhãn app mang giá trị payment. Hai ví dụ sau minh hoạ hai quyết định riêng. Bạn kiểm phiên bản API đã cài và danh tính workload thực tế trước khi áp dụng."),
    mau("yaml", `apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: {name: payment-peers, namespace: labflow}
spec:
  selector: {matchLabels: {app: payment}}
  mtls: {mode: STRICT}
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: {name: payment-api, namespace: labflow}
spec:
  selector: {matchLabels: {app: payment}}
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/labflow/sa/api"]
      to:
        - operation:
            methods: ["POST"]
            paths: ["/refunds"]`),
    p("The first object selects payment workloads in labflow and requires mutual TLS for incoming connections in the illustrated setup. The second selects the same workloads and specifies a permitted source identity. The principal names the trust domain, namespace and service account, so another namespace using an account called api does not automatically qualify.",
      "Đối tượng đầu chọn workload thanh toán trong labflow và yêu cầu TLS hai chiều cho kết nối vào trong mô hình này. Đối tượng thứ hai chọn cùng workload rồi chỉ danh tính nguồn được phép. Principal nêu miền tin cậy, namespace và tài khoản máy nên namespace khác có tài khoản cùng tên api chưa tự động đạt."),
    p("The operation narrows the rule to a POST request on the refund path. That check uses application-layer information, often called layer seven, so the enforcement point must understand the traffic as HTTP. Review other applicable policies and add legitimate status or health requests to the design before testing the whole service.",
      "Phần thao tác thu hẹp luật còn yêu cầu POST trên đường dẫn hoàn tiền. Phép kiểm dùng thông tin tầng ứng dụng, thường gọi là tầng bảy, nên nơi thực thi phải hiểu lưu lượng là HTTP. Bạn rà các chính sách khác cùng áp dụng rồi tính thêm yêu cầu xem trạng thái hoặc kiểm sức khoẻ hợp lệ trước khi thử cả dịch vụ."),
    loi("The team turns on strict transport protection and assumes that every authenticated caller is entitled to every operation. A worker with a valid identity can still be asking for the wrong action. Restrict the operation by service identity and keep the customer and order checks in the application.",
      "Đội bật bảo vệ truyền tải nghiêm ngặt rồi tưởng mọi bên đã xác thực đều được làm mọi thao tác. Worker có danh tính hợp lệ vẫn có thể xin thao tác ngoài quyền. Bạn giới hạn thao tác theo danh tính dịch vụ rồi giữ phép kiểm khách hàng và đơn hàng trong ứng dụng."),
    h("What does the team have to operate?",
      "Đội phải vận hành thêm những gì?"),
    p("Certificates expire and need renewal. The team needs to monitor issuance, renewal and trust changes, then rehearse what happens when a workload cannot obtain a new identity. A quiet day with established connections may hide a problem that appears only when new replicas start.",
      "Chứng chỉ hết hạn và cần gia hạn. Đội phải theo dõi cấp phát, gia hạn và thay đổi miền tin cậy rồi diễn tập khi workload không lấy được danh tính mới. Một ngày yên ắng với kết nối đã mở có thể che lỗi chỉ lộ ra lúc bản sao mới khởi động."),
    p("Proxies also consume CPU and memory and can add latency. Measure the same request mix with and without the proposed path in a test environment, including tail latency, the slow end of the distribution. Compare failures, resource use and on-call work before estimating the cost for production.",
      "Proxy cũng dùng CPU, bộ nhớ và có thể tăng độ trễ. Bạn đo cùng hỗn hợp yêu cầu khi có và khi thiếu đường đề xuất trong môi trường thử, kể cả độ trễ ở nhóm yêu cầu chậm nhất. So lỗi, tài nguyên và việc của người trực trước khi ước tính chi phí cho môi trường thật."),
    p("For a small deployment with two services and a team already managing application TLS well, a network policy and a library may cover the requirement. With many teams and inconsistent identity handling, a common mesh can justify its upkeep. That decision follows the Zero Trust principle of checking each request against its actual identity and purpose.",
      "Với hệ thống nhỏ có hai dịch vụ và đội đang quản lý TLS ứng dụng tốt, chính sách mạng cùng thư viện có thể đủ. Khi nhiều đội xử lý danh tính thiếu nhất quán, lưới chung có thể đáng công duy trì. Quyết định ấy theo nguyên tắc Zero Trust, tức xét từng yêu cầu theo danh tính và mục đích thực tế."),
    p("One useful trial for the LabFlow team starts with a single pair of services and two callers. Record a successful request from the API, a denied refund from the worker and a successful status check from that same worker. Repeat after rotating the identity material so that the team has evidence for both the policy and its renewal process.",
      "Một đợt thử hữu ích bắt đầu với một cặp dịch vụ và hai bên gọi. Bạn ghi lượt thành công từ API, lượt hoàn tiền bị từ chối từ worker và lượt xem trạng thái thành công từ chính worker ấy. Thử lại sau khi xoay thông tin định danh để đội có bằng chứng cho cả chính sách lẫn quy trình gia hạn."),
    p("When you review the results, look for the component that made each decision. A transport failure may leave no application log at all, while an order rejection should appear in the application’s own records.",
      "Khi rà kết quả, bạn tìm thành phần đã ra từng quyết định. Lỗi truyền tải có thể chẳng để lại log ứng dụng, còn việc từ chối vì đơn hàng phải hiện trong hồ sơ của chính ứng dụng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the script and classify each failure as a transport, identity or application decision. Explain why the last caller passes the service rule but still receives a refusal.","Bạn chạy script rồi phân loại từng lỗi theo truyền tải, danh tính hoặc quyết định ứng dụng. Giải thích vì sao bên gọi cuối qua luật dịch vụ nhưng vẫn bị từ chối."],
    ["Add a legitimate status request from the worker and decide what a separate allowance should contain. Keep the refund operation restricted to the API.","Thêm yêu cầu xem trạng thái hợp lệ từ worker rồi xác định luật mở riêng cần chứa gì. Bạn giữ thao tác hoàn tiền chỉ dành cho API."],
    ["Estimate extra memory for twenty replicas if a measurement shows 35 MB per proxy. Write down what else you need to measure before approving a rollout.","Bạn ước tính bộ nhớ tăng thêm cho hai mươi bản sao nếu đo được 35 MB mỗi proxy. Ghi thêm những gì cần đo trước khi duyệt triển khai."],
  ],
  giai: [
    chay(`const calls = JSON.parse(\`[
  {"caller":"api","mtls":true,"method":"POST","path":"/refunds","owner":true},
  {"caller":"worker","mtls":true,"method":"POST","path":"/refunds","owner":true},
  {"caller":"api","mtls":false,"method":"POST","path":"/refunds","owner":true},
  {"caller":"api","mtls":true,"method":"POST","path":"/refunds","owner":false}
]\`);
for (const call of calls) {
  let decision = "allowed";
  if (!call.mtls) decision = "transport denied";
  else if (call.caller !== "api" || call.method !== "POST" || call.path !== "/refunds") {
    decision = "service rule denied";
  } else if (!call.owner) decision = "order check denied";
  console.log(call.caller, decision);
}`,
`api allowed
worker service rule denied
api transport denied
api order check denied`),
    p("The model treats the certificate result as an input and never opens a connection. The worker fails the service rule despite authenticated transport, and the final API request fails the ownership check. Add a separate rule for the worker’s exact status method and path instead of broadening the refund rule.",
      "Mô hình nhận kết quả kiểm chứng chỉ làm đầu vào và không mở kết nối. Worker trượt luật dịch vụ dù truyền tải đã xác thực, còn yêu cầu API cuối trượt phép kiểm chủ đơn. Bạn thêm luật riêng cho đúng phương thức và đường xem trạng thái của worker thay vì nới luật hoàn tiền."),
    p("Twenty proxies at the measured size add 700 MB in this scenario. Check resource use during peak traffic, certificate renewal and proxy restarts, and compare the slowest requests with the service’s latency target.",
      "Hai mươi proxy ở mức đo mẫu tăng thêm 700 MB trong tình huống này. Bạn kiểm tài nguyên lúc cao điểm, gia hạn chứng chỉ và khởi động lại proxy rồi so nhóm yêu cầu chậm nhất với mục tiêu độ trễ."),
  ],
  tuKiem: [
    [["What does mutual TLS add?","TLS hai chiều bổ sung gì?"],["The server verifies the client certificate as well as the client verifying the server. Both parties can then associate the protected connection with an authenticated peer.","Máy chủ kiểm chứng chỉ khách bên cạnh việc khách kiểm máy chủ. Hai bên nhờ đó gắn được kết nối bảo vệ với danh tính đối tác đã xác thực."]],
    [["Does mTLS authorize a refund?","mTLS có cấp quyền hoàn tiền không?"],["It establishes peer identity and protects the channel. A policy and application checks must still decide whether the operation is allowed.","Nó xác lập danh tính hai bên và bảo vệ kênh. Chính sách cùng phép kiểm ứng dụng vẫn phải quyết định thao tác có được phép không."]],
    [["Why inspect local traffic?","Vì sao kiểm lưu lượng cục bộ?"],["Encryption may begin and end at proxies. You need the actual path to identify any segments outside that protection.","Mã hoá có thể bắt đầu và kết thúc ở proxy. Bạn cần đường đi thật để tìm đoạn nằm ngoài vùng bảo vệ ấy."]],
    [["Can the same service account name identify two workloads?","Cùng tên tài khoản máy có thể chỉ hai workload không?"],["Different namespaces may reuse the same name. Compare the full principal including the namespace and trust domain.","Các namespace có thể dùng lại cùng tên. Bạn so danh tính đầy đủ gồm namespace và miền tin cậy."]],
  ],
  phongVan: [
    [["Would you introduce a mesh for two services?","Bạn có đưa lưới vào hệ thống hai dịch vụ không?"],["“I would start with the required guarantees and the team’s existing TLS support. If those services already meet the requirements, I would keep the simpler setup and revisit it when identity management becomes difficult.”","“Em bắt đầu từ yêu cầu bảo vệ và khả năng TLS hiện có. Nếu hai dịch vụ đã đáp ứng thì em giữ cấu hình đơn giản rồi xem lại khi việc quản lý danh tính trở nên khó.”"]],
    [["How would you diagnose an outage after enabling strict mode?","Bạn chẩn đoán gián đoạn sau khi bật chế độ nghiêm ngặt thế nào?"],["“I would check whether each caller has joined the mesh and can present a trusted identity. Then I would test the exact operation and compare the proxy decision with the application log.”","“Em kiểm từng bên gọi đã tham gia lưới và trình được danh tính tin cậy chưa. Sau đó em thử đúng thao tác rồi so quyết định của proxy với log ứng dụng.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-9-1-falco", "9.1 — Falco: detecting suspicious behaviour from syscalls", "9.1 — Falco: phát hiện hành vi đáng ngờ từ syscall"),
  lien: [
    link("kubernetes", "k8s-12-4-mesh-hay-khong", "Do you need a mesh?", "Có cần mesh không?"),
    link("network-security", "netsec-6-1-beyondcorp", "Zero Trust principles", "Nguyên tắc Zero Trust"),
  ],
});
