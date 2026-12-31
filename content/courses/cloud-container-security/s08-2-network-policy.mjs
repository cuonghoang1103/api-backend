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
    p("The header identifies the policy and its namespace. The empty Pod selector matches every Pod there, and both directions are listed without any rules granting traffic. This is default deny, a starting point where the team has to describe the connections it wants to keep.",
      "Phần đầu xác định chính sách và namespace. Bộ chọn Pod rỗng khớp mọi Pod ở đó, còn hai chiều đều được liệt kê mà thiếu luật mở đường. Đó là mặc định chặn (default deny), điểm xuất phát để đội mô tả các kết nối muốn giữ."),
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
    p("The outer selector limits this policy to API Pods. The first destination is a database Pod in the same namespace, and the port restricts that exception to PostgreSQL over TCP. The database needs its own incoming allowance for API Pods on that port, and the gateway needs a corresponding path into the API.",
      "Bộ chọn ngoài giới hạn chính sách ở Pod API. Đích đầu tiên là Pod cơ sở dữ liệu trong cùng namespace, còn cổng giới hạn ngoại lệ ở PostgreSQL qua TCP. Cơ sở dữ liệu cần luật chiều vào riêng cho Pod API trên cổng ấy, còn cổng vào hệ thống cần đường tương ứng tới API."),
    p("The second destination combines two selectors in a single item. The resolver must have the expected label and live in the named namespace. Putting the selectors in separate list items would allow either match, opening a wider path than intended. Check the actual labels rather than assuming every distribution uses this example.",
      "Đích thứ hai ghép hai bộ chọn trong cùng một mục. Bộ phân giải phải có nhãn dự kiến và nằm trong namespace đã nêu. Tách bộ chọn thành hai mục danh sách sẽ cho phép khớp một trong hai, mở đường rộng hơn dự kiến. Bạn kiểm nhãn thật vì mỗi bản phân phối có thể đặt tên khác ví dụ."),
    loi("The team allows TCP 5432 and assumes a database connection can now succeed. The application first asks DNS for the service address, and the missing resolver path makes that lookup fail. Allow the required DNS traffic, which commonly involves UDP and TCP on port 53, then repeat the test by service name.",
      "Đội mở TCP 5432 rồi tưởng kết nối cơ sở dữ liệu sẽ thành công. Ứng dụng hỏi DNS địa chỉ dịch vụ trước, và đường tới bộ phân giải bị thiếu khiến bước tra tên hỏng. Bạn mở lưu lượng DNS cần thiết, thường gồm UDP và TCP cổng 53, rồi thử lại bằng tên dịch vụ."),
    p("Some clusters use a local resolver on each node. The configured destination and the point at which the network plugin sees the packet can differ from this simple example. Check the resolver configuration and test both a normal lookup and a response that requires TCP before blaming the database.",
      "Một số cụm dùng bộ phân giải cục bộ trên từng node. Đích được cấu hình và nơi trình mạng nhìn thấy gói tin có thể khác ví dụ đơn giản này. Bạn kiểm cấu hình phân giải rồi thử cả lượt tra thường lẫn phản hồi cần TCP trước khi quy lỗi cho cơ sở dữ liệu."),
    h("Keep metadata outside the application path",
      "Giữ metadata ngoài đường đi của ứng dụng"),
    p("Cloud metadata services can supply information about a machine and sometimes credentials for its identity. An application that only needs its queue has no reason to reach that service. Start with narrow outgoing allowances and check whether another policy admits broad address ranges that include the metadata destination.",
      "Dịch vụ metadata cloud có thể cung cấp thông tin máy và đôi khi cả thông tin xác thực cho danh tính của máy. Ứng dụng chỉ cần hàng đợi chẳng có lý do gì để tới dịch vụ ấy. Bạn bắt đầu với các đường ra hẹp rồi xem chính sách khác có mở dải địa chỉ rộng chứa đích metadata không."),
    p("Standard NetworkPolicy does not provide a universal guarantee for node-local traffic or workloads sharing the host network. Verify the provider’s metadata controls and the networking implementation’s behaviour, and restrict the node identity itself. Use approved connectivity evidence that contains no credential values when documenting the result.",
      "NetworkPolicy chuẩn không bảo đảm chặn giống nhau với lưu lượng cục bộ trên node hoặc workload dùng chung mạng máy chủ. Bạn kiểm biện pháp bảo vệ metadata của nhà cung cấp và hành vi trình mạng, đồng thời thu hẹp quyền của chính danh tính node. Khi ghi kết quả, bạn dùng bằng chứng kết nối đã duyệt không chứa giá trị xác thực."),
    p("When you hand the plan to the next shift, include one expected failure for every sensitive destination. For the database, the worker is a useful negative control because its job never needs SQL. Keep the test in the release checklist so a later change to labels or a newly installed chart cannot silently reopen that path.",
      "Khi bàn giao cho ca sau, bạn ghi một phép thử dự kiến thất bại cho mỗi đích nhạy cảm. Với cơ sở dữ liệu, worker là mẫu đối chứng âm hữu ích vì công việc của nó chẳng cần SQL. Bạn giữ phép thử trong danh sách kiểm khi phát hành để thay nhãn hay cài thêm chart không âm thầm mở lại đường ấy."),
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
    [["Does a namespace isolate traffic by itself?","Riêng namespace có cô lập lưu lượng không?"],["Ordinary Pod traffic is generally open until an applicable policy isolates it. The networking implementation must also enforce that policy.","Lưu lượng Pod thường mở cho tới khi chính sách phù hợp cô lập nó. Hệ thống mạng còn phải thực thi chính sách ấy."]],
    [["Why test a new connection?","Vì sao thử kết nối mới?"],["Existing connections may behave differently after a policy change. A fresh connection gives clearer evidence about the new decision.","Kết nối đang mở có thể hoạt động khác sau khi đổi luật. Kết nối mới cho bằng chứng rõ hơn về quyết định mới."]],
    [["Can default deny cancel an existing allowance?","Mặc định chặn có huỷ được đường đã mở không?"],["Matching allowances are additive. Remove or narrow the policy granting that path if you want to close it.","Các đường được phép cộng lại. Muốn đóng đường ấy, bạn gỡ hoặc thu hẹp chính sách đã mở nó."]],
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
