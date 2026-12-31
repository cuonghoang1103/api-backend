import { bai, h, p, loi, soDo, chay, link } from "./_chung.mjs";
export default bai({
  lead: ["The interviewer has read your LabFlow report and points to a score of 100%. “What did you actually test?” is a harder question than it sounds when the report includes simulations. In this final lesson you’ll practise answering with a concrete observation, its limits and the next check you would run on a real service.",
      "Người phỏng vấn đã đọc báo cáo LabFlow và chỉ vào điểm 100%. Câu “Bạn thực sự đã thử gì?” khó trả lời hơn tưởng tượng khi báo cáo có phần giả lập. Trong bài cuối, bạn tập trả lời bằng quan sát cụ thể, giới hạn của nó và phép kiểm tiếp theo trên dịch vụ thật."],
  noiDung: [
    h("Start with something you can show", "Bắt đầu từ thứ bạn đưa ra được"),
    p("Take the local scoring exercise from the previous chapter. The number of passing checks stayed at six, and the number of recorded checks fell from eight to six out of ten expected. You can show the script, reproduce the arithmetic and explain why the higher percentage changed your understanding of coverage.",
      "Bạn lấy bài tính điểm cục bộ ở chương trước. Số phép kiểm đạt vẫn là sáu, số phép kiểm có bản ghi giảm từ tám xuống sáu trong mười mục dự kiến. Bạn có thể đưa script, tính lại và giải thích vì sao tỷ lệ tăng khiến bạn phải xem lại độ bao phủ."),
    p("Now imagine the interviewer asks which host those numbers came from. If you ran only the example, say that the numbers came from fictional input and explain how you would collect the missing evidence in a real assessment. If you did run a disposable lab, name the part you tested and describe the observation that came from it.",
      "Giờ người phỏng vấn hỏi số liệu ấy đến từ máy nào. Nếu chỉ chạy ví dụ, bạn nói số liệu từ đầu vào giả và giải thích cách thu bằng chứng còn thiếu trong đợt đánh giá thật. Nếu đã chạy lab bỏ được, bạn nêu phần đã thử và mô tả quan sát thu được."),
    soDo("Q[Question] --> W[Work you did]\n  W --> E[Evidence you can show]\n  E --> L[Limit of the result]\n  L --> N[Next check]",
      "Q[Câu hỏi] --> W[Việc bạn đã làm]\n  W --> E[Bằng chứng đưa ra được]\n  E --> L[Giới hạn kết quả]\n  L --> N[Phép kiểm tiếp theo]"),
    h("How does a container differ from a VM?", "Container khác máy ảo ở đâu?"),
    p("A container normally runs as a set of processes isolated by features of the host kernel. Namespaces give those processes a separate view of resources, and control groups limit resource use. A virtual machine normally runs its own guest kernel behind a virtualization boundary, so the assumptions about common failure points differ.",
      "Container thường chạy dưới dạng nhóm tiến trình được cô lập nhờ tính năng của kernel máy chủ. Namespace cho tiến trình góc nhìn riêng về tài nguyên, còn control group giới hạn mức sử dụng. Máy ảo thường chạy kernel khách riêng sau ranh giới ảo hoá nên giả định về điểm lỗi chung khác nhau."),
    p("If the interviewer asks which one you would use, ask who controls the workloads. Running a team’s own application on a maintained host is a different decision from accepting arbitrary jobs from unrelated customers. Explain which shared components you would need to trust and how the choice would affect patching and recovery.",
      "Nếu người phỏng vấn hỏi bạn chọn cái nào, bạn hỏi ai kiểm soát workload. Chạy ứng dụng của đội trên máy được bảo trì là quyết định khác với nhận job tuỳ ý từ khách không liên quan. Bạn giải thích cần tin thành phần dùng chung nào và lựa chọn ảnh hưởng vá lỗi, phục hồi ra sao."),
    p("A useful follow-up is to point to your Compose review. You can show why you limited a process’s privileges and the paths it could write to. If you only reviewed a file, say how you would verify those restrictions on the running process before claiming they were effective.",
      "Bạn có thể nối với phần review Compose. Bạn chỉ ra vì sao giới hạn quyền tiến trình và đường có thể ghi. Nếu chỉ review tệp, bạn nói cách xác minh giới hạn trên tiến trình đang chạy trước khi khẳng định chúng có hiệu lực."),
    h("Why avoid mounting docker.sock?", "Vì sao tránh gắn docker.sock?"),
    p("The Docker socket is a local interface to the daemon that manages containers. A process with unrestricted access to a rootful daemon can ask it to perform operations with considerable authority over the host. The important question is what the daemon will do for that caller, even if the calling process itself has few privileges.",
      "Socket Docker là giao diện cục bộ tới daemon quản lý container. Tiến trình truy cập không giới hạn tới daemon chạy với quyền root có thể yêu cầu nó thực hiện thao tác có quyền lớn trên host. Câu hỏi quan trọng là daemon sẽ làm gì cho bên gọi, kể cả khi chính tiến trình gọi có ít quyền."),
    p("A colleague suggests a read-only mount because the monitoring agent only needs status information. The mount restricts filesystem changes but does not by itself limit which requests the daemon accepts through the socket. Ask which measurements the agent needs and whether a narrowly scoped source can provide them.",
      "Đồng nghiệp đề xuất gắn chỉ đọc vì agent giám sát chỉ cần thông tin trạng thái. Kiểu gắn ấy giới hạn thay đổi hệ thống tệp nhưng tự nó không giới hạn yêu cầu daemon nhận qua socket. Bạn hỏi agent cần số liệu nào và liệu nguồn có phạm vi hẹp hơn cấp được không."),
    h("Is a Kubernetes Secret secure?", "Secret Kubernetes có an toàn không?"),
    p("Suppose LabFlow puts the database password in a Kubernetes Secret. That keeps the value separate from the application image, but anyone who reads the base64 text can reverse the encoding. By default Kubernetes stores Secrets unencrypted in etcd, the database that holds cluster state, so the operator must enable encryption at rest to protect the stored values.",
      "Giả sử LabFlow đặt mật khẩu cơ sở dữ liệu trong một Kubernetes Secret. Cách này giúp tách mật khẩu khỏi image ứng dụng, nhưng ai đọc được chuỗi base64 cũng có thể giải mã để lấy lại giá trị. Mặc định Kubernetes lưu Secret không mã hoá trong etcd, cơ sở dữ liệu giữ trạng thái cụm, nên người vận hành phải bật mã hoá lúc lưu để bảo vệ các giá trị ấy."),
    p("Now suppose the operator enables encryption and gives the support team permission to list Secrets so they can check the names. That list response includes the contents, so the team can still see the password through the API. If they need only a list of names, consider providing a separate inventory and check whether the application itself writes the value to its logs.",
      "Giờ giả sử người trực bật mã hoá rồi cấp đội hỗ trợ quyền <code>list</code> trên Secret để họ kiểm tên. Kết quả liệt kê trả cả nội dung, nên đội vẫn xem được mật khẩu qua API. Nếu chỉ cần danh sách tên, bạn cân nhắc cấp bản kiểm kê riêng rồi xem chính ứng dụng có ghi giá trị ấy vào log không."),
    h("What should CI be allowed to deploy?", "CI nên được phép triển khai gì?"),
    p("The release job updates LabFlow’s reminder service. Suppose the team gives it permission to create Pods in the namespace but withholds permission to read Secrets. What can it still do? A caller who can create a Pod can use any Secret that can be mounted there and any service account in that namespace, so review the permissions of those accounts and the admission rules that constrain the workload.",
      "Job phát hành cập nhật dịch vụ nhắc lịch LabFlow. Giả sử đội cho job tạo Pod trong namespace nhưng không cấp quyền đọc Secret. Vậy job còn làm được gì? Người tạo được Pod có thể dùng mọi Secret gắn được và mọi service account trong namespace ấy, nên bạn xem cả quyền của các tài khoản đó lẫn luật tiếp nhận giới hạn workload."),
    p("Consider a short-lived identity tied to the approved workflow and environment. Separate the build and release permissions, require review for sensitive changes and check that the deployed image is the one the team approved. Demonstrate the boundary with one operation that should succeed and one outside the job’s scope that should fail.",
      "Bạn cân nhắc danh tính ngắn hạn gắn với workflow và môi trường đã duyệt. Bạn tách quyền build và phát hành, yêu cầu review thay đổi nhạy cảm rồi kiểm image triển khai đúng bản đội duyệt. Bạn chứng minh ranh giới bằng thao tác phải thành công và thao tác ngoài phạm vi phải thất bại."),
    loi("A candidate says they secured a cluster because they wrote a policy in a local exercise. A follow-up about enforcement exposes the gap, and the interviewer loses confidence in the rest of the report. Describe the work you performed and use conditional language for the checks you would still need.",
      "Ứng viên nói đã bảo vệ cụm vì viết chính sách trong bài cục bộ. Câu hỏi tiếp về thực thi làm lộ khoảng trống, khiến người phỏng vấn mất tin tưởng vào phần còn lại. Bạn mô tả việc đã thực hiện rồi dùng cách nói có điều kiện cho các phép kiểm còn cần làm.")
  ],
  may: true, phut: 25,
  viec: [
    ["Choose two questions from the lesson and answer each aloud in under a minute. Record what you did, the evidence you can show and the next check in a local file. If you have only read the lesson, start by running the sample and use that run as your evidence.",
      "Bạn chọn hai câu trong bài rồi trả lời thành tiếng mỗi câu dưới một phút. Ghi việc đã làm, bằng chứng có thể đưa ra và phép kiểm tiếp theo trong tệp cục bộ. Nếu mới chỉ đọc, bạn bắt đầu bằng cách chạy mẫu rồi dùng lượt chạy ấy làm bằng chứng."],
    ["Save the script as rehearsal.cjs and run node rehearsal.cjs. Each row contains a topic, a claimed scope, an evidence source and a next step. Substitute your own notes and look for claims about a cluster that rest only on a local file.",
      "Bạn lưu script thành rehearsal.cjs rồi chạy node rehearsal.cjs. Mỗi dòng có chủ đề, phạm vi nhận định, nguồn bằng chứng và bước tiếp theo. Bạn thay bằng ghi chú riêng rồi tìm nhận định về cụm chỉ dựa trên tệp cục bộ."],
    ["Rehearse the answer again with a partner who can interrupt and ask for proof. Replace any unsupported claim with an observation you can reproduce or a proposed test, then listen for language that implies a larger scope than you established.",
      "Bạn tập trả lời lại cùng bạn học có thể ngắt lời để hỏi bằng chứng. Thay nhận định thiếu căn cứ bằng quan sát làm lại được hoặc phép thử đề xuất, rồi nghe xem có cách nói nào gợi phạm vi lớn hơn phần đã xác minh không."]
  ],
  giai: [
    chay(`const notes = JSON.parse(\`[
  ["coverage", "local", "script", "compare reports"],
  ["policy", "cluster", "file", "test admission"],
  ["release", "local", "file", ""]
]\`);
for (const [topic, scope, evidence, next] of notes) {
  if (scope === "cluster" && evidence === "file") {
    console.log(topic, "review claim");
  }
  if (!next.trim()) console.log(topic, "missing next check");
}`,
      `policy review claim
release missing next check`),
    p("The first three lines of data describe coverage, policy and release. The loop takes the topic, scope, source and next step from each row, then asks whether a claim about the cluster rests on a file alone. That’s why policy gets a warning while the local coverage exercise passes the first check.",
      "Ba dòng dữ liệu đầu mô tả độ bao phủ, chính sách và phát hành. Vòng lặp lấy chủ đề, phạm vi, nguồn và bước tiếp theo từ mỗi dòng rồi hỏi liệu nhận định về cụm có chỉ dựa vào một tệp không. Vì thế dòng policy bị nhắc, còn bài tính độ bao phủ cục bộ qua được phép kiểm đầu."),
    p("The final condition trims spaces from the next step and reports an empty answer for release. Since it runs independently of the first check, a single note could trigger both messages. Try replacing the next step with a specific observation you would seek from the release job.",
      "Điều kiện cuối bỏ khoảng trắng ở bước tiếp theo rồi báo dòng release còn trống. Vì phép kiểm này chạy độc lập với phép đầu, một ghi chú có thể nhận cả hai thông báo. Bạn thử điền một quan sát cụ thể muốn thu từ job phát hành."),
    p("One honest revision is “I reviewed the policy file and identified the admission behavior I expect. I’d test that expectation in a disposable cluster before I claimed enforcement.” The script can prompt that conversation, and you still need to read each note to decide whether its evidence supports the claim.",
      "Bạn có thể sửa thành “Em đã xem tệp chính sách và xác định hành vi admission dự kiến. Em sẽ thử trong cụm bỏ được trước khi khẳng định có thực thi.” Script gợi cuộc trao đổi ấy, còn bạn vẫn cần đọc từng ghi chú để biết bằng chứng có hỗ trợ nhận định không.")
  ],
  tuKiem: [
    [["Which component do ordinary containers share?",
      "Container thông thường dùng chung thành phần nào?"],
     ["Containers share the host kernel. If LabFlow runs the API and the reminder worker on one host, both depend on the same kernel updates and on the limits the operator sets for each process.",
      "Container dùng chung kernel máy chủ. Nếu LabFlow chạy API và worker nhắc lịch trên cùng máy, cả hai cùng phụ thuộc vào bản vá kernel và giới hạn người trực đặt cho từng tiến trình."]],
    [["What does a read-only socket mount establish?",
      "Gắn socket chỉ đọc chứng minh điều gì?"],
     ["It describes a filesystem restriction on the mount. You need to inspect the daemon’s authorization to establish which requests the caller may make.",
      "Nó mô tả giới hạn hệ thống tệp trên điểm gắn. Bạn cần xem cơ chế phân quyền của daemon để biết bên gọi được gửi yêu cầu nào."]],
    [["What would you ask about a Secret after confirming encryption at rest?",
      "Sau khi xác nhận mã hoá lúc lưu, bạn hỏi gì về Secret?"],
     ["Ask which identities can read it and where the value goes afterward. An authorized application may still write it to a place with broader access.",
      "Bạn hỏi danh tính nào đọc được và giá trị đi đâu sau đó. Ứng dụng có quyền vẫn có thể ghi nó vào nơi nhiều người truy cập hơn."]],
    [["Which claim can you make about the score exercise?",
      "Bạn có thể nói gì về bài tính điểm?"],
     ["If you ran it, you can describe the change in percentage and coverage for the sample. A claim about a real host would require observations from that host.",
      "Nếu đã chạy, bạn có thể mô tả thay đổi tỷ lệ và độ bao phủ của mẫu. Nhận định về máy thật cần quan sát từ chính máy ấy."]]
  ],
  phongVan: [
    [["What did your LabFlow review teach you?",
      "Bạn học được gì từ đợt review LabFlow?"],
     ["“I ran a local example where the pass rate went up while two results disappeared. I’d now ask for the expected count alongside any score, because the change in coverage could affect the decision to release.”",
      "“Em chạy ví dụ cục bộ mà tỷ lệ đạt tăng khi hai kết quả biến mất. Giờ em sẽ hỏi số mục dự kiến cùng với điểm vì thay đổi độ bao phủ có thể ảnh hưởng quyết định phát hành.”"]],
    [["How would you grant CI access to a cluster?",
      "Bạn cấp quyền cụm cho CI thế nào?"],
     ["“For LabFlow I’d start with the update the release job needs. If it can create Pods, I’d also review every service account and mountable Secret in that namespace, because withholding direct read access still leaves those paths open. Then I’d test an allowed update and a request outside the intended scope.”",
      "“Với LabFlow em bắt đầu từ thao tác cập nhật mà job phát hành cần. Nếu job tạo được Pod, em sẽ xem cả các service account và Secret gắn được trong namespace vì bỏ quyền đọc trực tiếp vẫn còn những đường ấy. Sau đó em thử một lượt cập nhật hợp lệ và một yêu cầu ngoài phạm vi.”"]],
    [["Would you let a monitoring agent use the Docker socket?",
      "Bạn có cho agent giám sát dùng socket Docker không?"],
     ["“I’d ask for the exact measurements first. If the agent only needs service health, I’d look for a restricted source and verify that it gives the operator enough information to respond to a failure.”",
      "“Em hỏi trước chỉ số cụ thể cần lấy. Nếu agent chỉ cần tình trạng dịch vụ, em tìm nguồn giới hạn quyền rồi kiểm xem nó có cho người trực đủ thông tin xử lý khi lỗi không.”"]]
  ],
  tiep: null,
  lien: [
    link("cloud-container-security", "ccs-11-5-bao-cao", "The LabFlow review", "Buổi review LabFlow"),
    link("kubernetes", "k8s-10-3-phong-van", "Kubernetes interviews", "Phỏng vấn Kubernetes"),
    link("threat-modeling", "tm-13-1-phong-van", "Threat modeling interviews", "Phỏng vấn mô hình hoá mối đe doạ")
  ],
});
