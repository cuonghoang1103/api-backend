import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The LabFlow release passes admission, but the API stops answering requests after a network change. The database is healthy and the team has already allowed its port. You will reconstruct the path from a service name to a database connection and find out whether the same rules also stop a worker from reaching cloud metadata.","Bản phát hành LabFlow qua kiểm duyệt nhưng API ngừng trả lời sau khi đổi cấu hình mạng. Cơ sở dữ liệu vẫn khoẻ và đội đã mở cổng của nó. Bạn sẽ dựng lại đường đi từ tên dịch vụ tới kết nối cơ sở dữ liệu rồi kiểm xem các luật ấy có ngăn worker tới dịch vụ metadata cloud hay không."],
  noiDung: [
    h("Write the traffic plan before the policy",
      "Vẽ đường lưu lượng trước khi viết luật"),
    p("Start with the people who operate each service. The gateway sends requests to the API, the API queries PostgreSQL and both need name resolution. The thumbnail worker only receives jobs from its queue. If the worker suddenly needs to contact the database, someone should be able to explain the change before it becomes a permanent network allowance.",
      "Bạn bắt đầu với người vận hành từng dịch vụ. Cổng vào gửi yêu cầu tới API, API truy vấn PostgreSQL và cả hai cần phân giải tên. Worker ảnh thu nhỏ chỉ nhận việc từ hàng đợi. Nếu worker bỗng cần gọi cơ sở dữ liệu, phải có người giải thích thay đổi trước khi đường ấy được mở lâu dài."),
    soDo("A[Gateway] --> B[API]; B --> C[DNS resolver]; B --> D[PostgreSQL]; E[Thumbnail worker] --> F[Queue]",
      "A[Cổng vào] --> B[API]; B --> C[Bộ phân giải DNS]; B --> D[PostgreSQL]; E[Worker ảnh] --> F[Hàng đợi]"),
    p("For each arrow record the source labels, destination labels, namespace, protocol and destination port. The useful detail is the connection initiator, because reply traffic for an allowed connection is normally permitted automatically. A database response therefore needs no separate rule allowing the database to initiate new connections back to the API.",
      "Với mỗi mũi tên, bạn ghi nhãn nguồn, nhãn đích, namespace, giao thức và cổng đích. Chi tiết quan trọng là bên khởi tạo kết nối, vì lưu lượng trả lời cho kết nối đã được phép thường tự đi qua. Phản hồi từ cơ sở dữ liệu vì vậy chẳng cần luật riêng cho phép nó khởi tạo kết nối mới ngược về API."),
    h("Where enforcement actually happens",
      "Chỗ thực sự thi hành luật"),
    p("The API server stores a NetworkPolicy object and the networking implementation must enforce it. A plugin using the Container Network Interface, or CNI, handles Pod connectivity, but support for policy depends on the implementation and configuration. Calico and Cilium are examples worth checking against the actual cluster installation.",
      "API server lưu đối tượng NetworkPolicy còn hệ thống mạng phải thi hành. Trình bổ trợ dùng giao diện mạng container (CNI) lo kết nối Pod, nhưng khả năng áp chính sách tuỳ cách triển khai và cấu hình. Calico và Cilium là hai ví dụ bạn có thể đối chiếu với bản đang cài trên cụm."),
    p("Use a disposable namespace with two clients and a known healthy destination. Verify that both clients can connect before applying a restriction, then verify that only the intended one can start a fresh connection. This comparison catches an unsupported policy implementation as well as a test that was broken from the start.",
      "Bạn dùng namespace thử có hai máy khách và một đích đã biết đang hoạt động tốt. Kiểm cả hai kết nối được trước khi hạn chế, rồi xác nhận chỉ khách đã định mới mở được kết nối mới. So sánh như vậy giúp phát hiện cả hệ thống thiếu hỗ trợ lẫn phép thử đã hỏng từ đầu."),
    h("Close the two directions separately",
      "Đóng riêng hai chiều"),
    p("Ingress means traffic entering a selected Pod and egress means traffic leaving it. A Pod becomes isolated in a direction when a policy selects it for that direction. If both ends are isolated, the source must allow the outgoing connection and the destination must allow the incoming one.",
      "Ingress là lưu lượng đi vào Pod được chọn, còn egress là lưu lượng đi ra. Pod bị cô lập theo một chiều khi có chính sách chọn nó cho chiều ấy. Nếu hai đầu đều bị cô lập, nguồn phải cho phép kết nối đi ra và đích phải nhận kết nối đi vào."),
    mau("yaml", `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: default-deny, namespace: labflow}
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]`),
    p("The first lines name the default-deny policy in labflow. An empty podSelector selects every Pod there, and policyTypes lists both directions. Since neither direction has an allowance, even the API’s normal database connection needs a second policy before it can work.",
      "Những dòng đầu đặt tên chính sách default-deny trong labflow. PodSelector rỗng chọn mọi Pod ở đó, còn policyTypes liệt kê cả hai chiều. Vì chưa có đường nào được phép ở cả hai chiều, ngay cả kết nối thường ngày từ API tới cơ sở dữ liệu cũng cần chính sách thứ hai mới chạy được."),
    p("A second policy can grant an exception because allowances from matching policies are combined. Roll out the necessary allowances in a test namespace before selecting every production Pod. An earlier policy may already isolate a subset, so check the effective result after each change.",
      "Chính sách thứ hai có thể mở ngoại lệ vì các quyền từ chính sách cùng khớp được cộng lại. Bạn triển khai các đường cần thiết ở namespace thử trước khi chọn mọi Pod ở môi trường thật. Chính sách cũ có thể đã cô lập một nhóm, nên bạn kiểm kết quả thực tế sau mỗi lần đổi."),
    mau("yaml", `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: api-out, namespace: labflow}
spec:
  podSelector: {matchLabels: {app: api}}
  policyTypes: [Egress]
  egress:
    - to:
        - podSelector: {matchLabels: {app: db}}
      ports:
        - {protocol: TCP, port: 5432}
    - to:
        - namespaceSelector:
            matchLabels: {kubernetes.io/metadata.name: kube-system}
          podSelector: {matchLabels: {k8s-app: kube-dns}}
      ports:
        - {protocol: UDP, port: 53}
        - {protocol: TCP, port: 53}`),
    p("Read api-out from the top and notice how the selector changes from all Pods to just those labelled app: api. The policy now covers egress alone, and the first destination under to is a database Pod in the same namespace. The port line lets the API initiate a TCP connection on 5432, but the database still needs a matching ingress rule to accept it.",
      "Bạn đọc api-out từ đầu và để ý bộ chọn đã thu từ mọi Pod xuống nhóm có nhãn app: api. Chính sách giờ chỉ xét chiều ra, còn đích đầu tiên dưới to là Pod cơ sở dữ liệu trong cùng namespace. Dòng cổng cho API mở kết nối TCP tới 5432, nhưng cơ sở dữ liệu vẫn cần luật chiều vào tương ứng để nhận kết nối."),
    p("The second destination combines two selectors in a single item. The resolver must have the expected label and live in the named namespace. Putting the selectors in separate list items would allow either match, opening a wider path than intended. Check the actual labels rather than assuming every distribution uses this example.",
      "Đích thứ hai ghép hai bộ chọn trong cùng một mục. Bộ phân giải phải có nhãn dự kiến và nằm trong namespace đã nêu. Tách bộ chọn thành hai mục danh sách sẽ cho phép khớp một trong hai, mở đường rộng hơn dự kiến. Bạn kiểm nhãn thật vì mỗi bản phân phối có thể đặt tên khác ví dụ."),
    p("Notice that the two port entries sit under the resolver rule, not under the database rule. If you move them into the first rule by mistake, you have allowed DNS traffic to the database Pods and the resolver still cannot answer the API. The indentation tells you which destination each port belongs to.",
      "Bạn để ý hai mục cổng nằm dưới luật dành cho bộ phân giải. Nếu chuyển nhầm chúng vào luật đầu, bạn đã mở đường DNS tới Pod cơ sở dữ liệu mà bộ phân giải vẫn không trả lời được API. Nhìn độ thụt dòng, bạn biết mỗi cổng thuộc về đích nào."),
    loi("The team allows TCP 5432 and assumes a database connection can now succeed. The application first asks DNS for the service address, and the missing resolver path makes that lookup fail. Allow the required DNS traffic, which commonly involves UDP and TCP on port 53, then repeat the test by service name.",
      "Đội mở TCP 5432 rồi tưởng kết nối cơ sở dữ liệu sẽ thành công. Ứng dụng hỏi DNS địa chỉ dịch vụ trước, và đường tới bộ phân giải bị thiếu khiến bước tra tên hỏng. Bạn mở lưu lượng DNS cần thiết, thường gồm UDP và TCP cổng 53, rồi thử lại bằng tên dịch vụ."),
    p("Some clusters use a local resolver on each node. The configured destination and the point at which the network plugin sees the packet can differ from this simple example. Check the resolver configuration and test both a normal lookup and a response that requires TCP before blaming the database.",
      "Một số cụm dùng bộ phân giải cục bộ trên từng node. Đích được cấu hình và nơi trình mạng nhìn thấy gói tin có thể khác ví dụ đơn giản này. Bạn kiểm cấu hình phân giải rồi thử cả lượt tra thường lẫn phản hồi cần TCP trước khi quy lỗi cho cơ sở dữ liệu."),
    h("Keep metadata outside the application path",
      "Giữ metadata ngoài đường đi của ứng dụng"),
    p("Cloud metadata services can supply information about a machine and sometimes credentials for its identity. An application that only needs its queue has no reason to reach that service. Start with narrow outgoing allowances and check whether another policy admits broad address ranges that include the metadata destination.",
      "Dịch vụ metadata cloud có thể cung cấp thông tin máy và đôi khi cả thông tin xác thực cho danh tính của máy. Ứng dụng chỉ cần hàng đợi chẳng có lý do gì để tới dịch vụ ấy. Bạn bắt đầu với các đường ra hẹp rồi xem chính sách khác có mở dải địa chỉ rộng chứa đích metadata không."),
    p("There are two limits worth remembering before you promise that the metadata path is closed. Standard NetworkPolicy always permits traffic between a Pod and the node it runs on. For a Pod using <code>hostNetwork</code>, the behaviour is undefined and the plugin often treats its traffic as coming from the node. Check the cloud provider’s metadata controls as well as the node identity’s permissions.",
      "Có hai giới hạn bạn cần nhớ trước khi khẳng định đã đóng đường tới metadata. NetworkPolicy chuẩn luôn cho phép lưu lượng giữa Pod và chính node nó chạy trên đó. Với Pod dùng <code>hostNetwork</code>, hành vi không được định nghĩa và trình mạng thường coi đó là lưu lượng của node. Bạn kiểm cả biện pháp bảo vệ metadata của nhà cung cấp và quyền của danh tính node."),
    p("If a service genuinely needs a broad outbound range, read the following ipBlock as an excerpt from an egress destination. The first line selects all IPv4 addresses and except removes the single metadata address from that allowance. This is for reading only and was not run here. A different rule that includes the address can still reopen the path, so prefer the narrow queue rule for the thumbnail worker.",
      "Nếu dịch vụ thực sự cần dải địa chỉ ra rộng, bạn đọc ipBlock dưới đây như đoạn trích từ một đích chiều ra. Dòng đầu chọn mọi địa chỉ IPv4, còn except loại riêng địa chỉ metadata khỏi đường được phép ấy. Đây là mẫu đọc hiểu, chưa chạy. Luật khác chứa địa chỉ đó vẫn mở lại được đường đi, nên với worker ảnh thu nhỏ bạn ưu tiên chỉ mở đường tới hàng đợi."),
    mau("yaml", `ipBlock:
  cidr: 0.0.0.0/0
  except: [169.254.169.254/32]`),
    p("If the worker can still reach the database, the standard API offers neither an explicit deny rule nor a log of blocked connections to help you investigate. For those features, check the specific Calico or Cilium installation. The cluster-level ClusterNetworkPolicy API is still experimental, so keep the worker’s failed connection test in the release checklist.",
      "Nếu worker vẫn tới được cơ sở dữ liệu, API chuẩn không có luật cấm rõ ràng và cũng chẳng ghi log kết nối bị chặn để bạn điều tra. Muốn dùng hai tính năng ấy, bạn kiểm bản Calico hoặc Cilium đang cài. API ClusterNetworkPolicy cấp cụm vẫn ở mức thử nghiệm, nên bạn giữ phép thử worker phải bị từ chối trong danh sách kiểm khi phát hành."),
    p("Also record who owns the labels. If a team can freely assign the label used to recognize an approved client, the network rule relies on that team’s deployment controls. A review of who can change workload templates belongs alongside the traffic plan.",
      "Bạn còn cần ghi ai quản lý nhãn. Nếu đội nào cũng tự gán được nhãn dùng để nhận diện khách đã duyệt, luật mạng sẽ phụ thuộc vào cách đội ấy kiểm soát triển khai. Việc rà ai sửa được mẫu workload nên đi cùng kế hoạch lưu lượng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the script and explain why the API cannot use the database service name even though its TCP path is open. Identify the source and destination checks for each row.","Bạn chạy script rồi giải thích vì sao API không dùng được tên dịch vụ cơ sở dữ liệu dù đường TCP đã mở. Chỉ ra phép kiểm nguồn và đích trên từng dòng."],
    ["Add both resolver allowances to the outgoing list and remove the incoming database rule. Predict which symptom changes and which test should still fail.","Thêm cả hai đường tới bộ phân giải vào danh sách chiều ra rồi bỏ luật chiều vào cơ sở dữ liệu. Bạn dự đoán triệu chứng nào đổi và phép thử nào vẫn phải trượt."],
    ["Add a new outgoing allowance for the worker to reach the queue. Check that the database and metadata remain outside the worker’s approved paths.","Bạn thêm đường ra cho worker tới hàng đợi. Kiểm cơ sở dữ liệu và metadata vẫn nằm ngoài các đường đã duyệt của worker."],
  ],
  giai: [
    chay(`const plan = JSON.parse(\`{
  "out":["api db tcp/5432"],
  "in":["api db tcp/5432","api dns udp/53","api dns tcp/53"],
  "tests":["api db tcp/5432","api dns udp/53","api dns tcp/53",
           "worker db tcp/5432","worker metadata tcp/80","worker queue tcp/5672"]
}\`);
for (const path of plan.tests) {
  const missing = [];
  if (!plan.out.includes(path)) missing.push("egress");
  if (!plan.in.includes(path)) missing.push("ingress");
  console.log(path, missing.length ? "missing " + missing.join("+") : "allowed");
}`,
`api db tcp/5432 allowed
api dns udp/53 missing egress
api dns tcp/53 missing egress
worker db tcp/5432 missing egress+ingress
worker metadata tcp/80 missing egress+ingress
worker queue tcp/5672 missing egress+ingress`),
    p("The sample uses exact names to stand for selectors and assumes every endpoint is isolated. The database connection passes both checks, but DNS fails at the source. Adding resolver paths repairs name resolution, while deleting the database allowance makes the destination reject the connection.",
      "Mẫu dùng tên cụ thể thay bộ chọn và giả định mọi đầu đều bị cô lập. Kết nối cơ sở dữ liệu qua cả hai phép kiểm nhưng DNS trượt ở nguồn. Thêm đường phân giải sửa được lỗi tra tên, còn xoá luật cơ sở dữ liệu khiến đích từ chối kết nối."),
    p("Add the worker and queue pair to both lists because this model isolates both ends. A blocked metadata row describes the intended policy only. Confirm actual enforcement with the network and cloud teams before treating it as evidence.",
      "Bạn thêm cặp worker và hàng đợi vào cả hai danh sách vì mô hình cô lập hai đầu. Dòng metadata bị chặn chỉ mô tả ý định chính sách. Bạn xác nhận thực thi với đội mạng và cloud trước khi coi đó là bằng chứng."),
  ],
  tuKiem: [
    [["Does a namespace isolate traffic by itself?","Riêng namespace có cô lập lưu lượng không?"],["A Pod in another namespace can usually reach the database until a policy selects the database for ingress isolation. Even then, the network plugin must enforce the policy for that connection to fail.","Pod ở namespace khác thường vẫn tới được cơ sở dữ liệu cho tới khi chính sách chọn cơ sở dữ liệu để cô lập chiều vào. Ngay cả lúc ấy, trình mạng phải thi hành luật thì kết nối mới bị chặn."]],
    [["Why test a new connection?","Vì sao thử kết nối mới?"],["Existing connections may behave differently after a policy change. A fresh connection gives clearer evidence about the new decision.","Kết nối đang mở có thể hoạt động khác sau khi đổi luật. Kết nối mới cho bằng chứng rõ hơn về quyết định mới."]],
    [["Can default deny cancel an existing allowance?","Mặc định chặn có huỷ được đường đã mở không?"],["The default-deny policy selects the Pod but contributes no allowances of its own. If another rule admits the metadata address, even an except entry in a different rule cannot close that path. Find and narrow the rule that grants access.","Chính sách mặc định chặn chọn Pod nhưng tự nó không mở đường nào. Nếu luật khác cho tới địa chỉ metadata thì ngay cả mục except ở một luật khác cũng chẳng đóng được đường ấy. Bạn tìm đúng luật cấp quyền rồi thu hẹp nó."]],
    [["Why put two selectors in the same item?","Vì sao đặt hai bộ chọn trong cùng mục?"],["One item requires both the namespace and Pod labels to match. Separate items allow either match and may admit unintended clients.","Một mục đòi cả nhãn namespace lẫn Pod khớp. Hai mục riêng cho phép khớp một trong hai nên có thể nhận nhầm khách."]],
  ],
  phongVan: [
    [["What would you check after a database timeout?","Bạn kiểm gì khi kết nối cơ sở dữ liệu hết thời gian chờ?"],["“I would check DNS first, then the API’s outgoing rule and the database’s incoming rule. I would also try a known good client so I can rule out a database outage.”","“Em kiểm DNS trước rồi tới luật chiều ra của API và chiều vào của cơ sở dữ liệu. Em còn thử từ máy khách đã biết hoạt động tốt để loại trừ trường hợp cơ sở dữ liệu hỏng.”"]],
    [["How would you verify metadata isolation?","Bạn xác minh cách ly metadata thế nào?"],["“I would check the effective egress rules and the provider’s node controls together. I want evidence for the actual network path and a narrowly scoped machine identity in case that path changes.”","“Em kiểm luật chiều ra thực tế cùng biện pháp bảo vệ node của nhà cung cấp. Em cần bằng chứng về đường mạng thật và danh tính máy ít quyền phòng khi đường ấy thay đổi.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-8-3-kyverno", "8.3 — Admission control with Kyverno", "8.3 — Kiểm soát admission bằng Kyverno"),
  lien: [
    link("kubernetes", "k8s-8-2-network-policy", "NetworkPolicy fundamentals", "Nền tảng NetworkPolicy"),
    link("kubernetes-admin-cka", "cka-6-2-calico-cilium", "Choosing a CNI", "Chọn trình mạng cho cụm"),
  ],
});
