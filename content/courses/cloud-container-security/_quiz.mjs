/** Kiểm tra cuối chương. Định dạng: xem _chung/quizChuong.mjs. */
export const quiz = {
  0: {
    lead: ["Choose a safe place to test LabFlow and check what your tools can see.","Bạn chọn nơi thử LabFlow an toàn rồi xem từng công cụ quan sát được gì."],
    tuKiem: [
      ["I can check the target of a command.","Tôi kiểm tra được lệnh sẽ chạy trên cụm nào."],
      ["I can choose a tool for a lab task.","Tôi chọn được công cụ phù hợp với bài lab."],
      ["I can spot resources that may still cost money.","Tôi nhận ra tài nguyên có thể vẫn đang tính phí."],
    ],
    cau: [
      [
        ["LabFlow rents cloud storage. Who decides whether a room photo is public?","LabFlow thuê kho cloud. Ai quyết định ảnh phòng có được công khai không?"],
        [["LabFlow’s own team","Đội vận hành LabFlow"],["The storage host","Bên cho thuê kho"],["The network team","Đội quản lý mạng"],["The data centre","Trung tâm dữ liệu"]],
        ["The team sets access rules for its files. The provider protects the storage service itself. Lesson 0.8.","Đội LabFlow đặt quyền truy cập tệp, còn nhà cung cấp bảo vệ dịch vụ lưu trữ. Bài 0.8."],
      ],
      [
        ["A server fetches an internal URL and receives temporary credentials for a role with S3 read access. Which identity can now read the files?","Máy chủ gọi URL nội bộ và nhận thông tin xác thực tạm của role có quyền đọc S3. Danh tính nào giờ đọc được tệp?"],
        [["The temporary role session","Phiên tạm của role"],["An anonymous visitor","Khách ẩn danh"],["The database account","Tài khoản cơ sở dữ liệu"],["The cluster administrator","Quản trị viên cụm"]],
        ["The credentials carry the role’s permissions for the session. No public grant is needed. Lesson 0.8.","Thông tin xác thực mang quyền của role trong phiên đó. Bucket không cần mở công khai. Bài 0.8."],
      ],
      [
        ["LabFlow runs only on Compose. Which topic can wait until the team has a cluster?","LabFlow chỉ chạy Compose. Đội có thể để dành chủ đề nào đến khi có cụm?"],
        [["Kubernetes admission","Admission của Kubernetes"],["Image vulnerability scans","Quét lỗ hổng image"],["Cloud access controls","Kiểm soát quyền trên cloud"],["Container runtime hardening","Siết quyền khi chạy container"]],
        ["Admission checks objects sent to the cluster. Compose still runs images that need scanning. Lesson 0.9.","Admission kiểm tra đối tượng gửi tới cụm, còn Compose vẫn chạy các image cần quét. Bài 0.9."],
      ],
      [
        ["The image is up to date, but the host still has an old runc. What needs an update?","Image đã mới nhất nhưng host vẫn dùng runc cũ. Cần cập nhật phần nào?"],
        [["The container runtime","Runtime của container"],["The application packages","Các gói trong ứng dụng"],["The image build stages","Các bước dựng image"],["The registry credentials","Thông tin đăng nhập registry"]],
        ["runc runs containers on the host. Rebuilding the image leaves that host component in place. Lesson 0.9.","runc chạy container trên host nên dựng lại image vẫn để nguyên bản runc trên máy. Bài 0.9."],
      ],
      [
        ["You want a local trial of k3s like the one on the lab VPS. Which tool fits?","Bạn muốn thử k3s ngay trên máy mình như trên VPS lab. Chọn công cụ nào?"],
        ["k3d","kind","kube-bench","kubectl"],
        ["k3d runs k3s locally. kind also creates a local cluster, but the lesson uses k3d for this distribution. Lesson 0.1.","k3d chạy k3s ngay trên máy bạn. kind cũng tạo cụm cục bộ, nhưng bài dùng k3d để thử bản phân phối này. Bài 0.1."],
      ],
      [
        ["One shell shows the lab context. You plan to delete a workload from another shell. What do you check?","Một terminal đang trỏ vào lab. Bạn định xoá workload từ terminal khác. Cần kiểm gì?"],
        [["The target in the second shell","Đích đến ở terminal thứ 2"],["The first shell’s context","Context ở terminal đầu"],["The cluster name in the notes","Tên cụm trong ghi chú"],["The workload’s image tag","Tag image của workload"]],
        ["Each shell can use a different configuration. A ready node in the first shell tells you nothing about the second target. Lesson 0.1.","Mỗi terminal có thể dùng cấu hình riêng. Node sẵn sàng ở terminal đầu chẳng cho biết terminal kia trỏ đi đâu. Bài 0.1."],
      ],
      [
        ["The node reports Ready. How do you check whether the room API is isolated?","Node báo Ready. Làm sao biết API đặt phòng đã được cô lập?"],
        [["Test a connection the policy should block","Thử kết nối mà policy phải chặn"],["Check that the node stays ready after deploy","Kiểm tra node vẫn sẵn sàng sau khi deploy"],["Check that the image passes a Trivy scan","Kiểm tra image qua được lượt quét Trivy"],["Check that the API Pod has a running process","Kiểm tra Pod API có tiến trình đang chạy"]],
        ["A connection test checks the network rule. Ready only describes the node’s ability to join the cluster. Lesson 0.1.","Thử kết nối giúp kiểm luật mạng, còn Ready chỉ cho biết node có thể tham gia cụm. Bài 0.1."],
      ],
      [
        ["The budget email arrives. How do you stop charges for an unused lab disk?","Email cảnh báo ngân sách vừa tới. Muốn ngừng trả phí cho ổ đĩa lab bỏ không thì làm gì?"],
        [["Verify ownership and remove the disk","Xác minh chủ sở hữu rồi xoá ổ đĩa"],["Lower the budget alert threshold","Hạ ngưỡng cảnh báo ngân sách"],["Delete the local cluster context","Xoá context của cụm trên máy"],["Change the budget email address","Đổi địa chỉ nhận thư ngân sách"]],
        ["The disk can keep costing money until removal. Lowering the threshold only changes when you get a notice. Lesson 0.1.","Ổ đĩa có thể tiếp tục tính phí đến khi bị xoá. Hạ ngưỡng chỉ thay đổi lúc bạn nhận thông báo. Bài 0.1."],
      ],
      [
        ["A kind cluster has 1 control-plane node and 2 worker nodes. Each node runs in its own Docker container. How many containers run the nodes?","Cụm kind có 1 node control plane và 2 worker node. Mỗi node chạy trong container Docker riêng. Cần mấy container để chạy các node?"],
        ["3","1","2","4"],
        ["The cluster needs 1 + 2 = 3 node containers. Counting only workers misses the control plane. Lesson 0.1.","Cụm cần 1 + 2 = 3 container chạy node. Chỉ đếm worker sẽ bỏ sót control plane. Bài 0.1."],
      ],
      [
        ["A lab disk costs money while it exists. You stop the cluster at noon and delete the disk at 15:00. How many hours does the disk remain billable after shutdown?","Ổ đĩa lab còn tồn tại thì còn tính phí. Bạn dừng cụm lúc 12:00 và xoá ổ lúc 15:00. Sau khi dừng cụm, ổ còn tính phí mấy giờ?"],
        ["3","0","2","5"],
        ["The disk remains for 15 − 12 = 3 hours. Stopping the cluster leaves the disk in place. Lesson 0.1.","Ổ đĩa còn tồn tại 15 − 12 = 3 giờ. Dừng cụm vẫn để lại ổ đĩa. Bài 0.1."],
      ],
    ],
  },
  1: {
    lead: ["Follow a LabFlow request from the host to the audit log.","Bạn lần theo một yêu cầu của LabFlow từ máy chủ đến nhật ký kiểm toán."],
    tuKiem: [
      ["I can assign patching duties.","Tôi phân công được việc vá lỗi."],
      ["I can check metadata settings.","Tôi kiểm tra được cấu hình metadata."],
      ["I can read a cloud audit trail.","Tôi đọc được nhật ký kiểm toán cloud."],
    ],
    cau: [
      [
        ["LabFlow runs Docker on a rented VPS. Who patches its guest kernel?","LabFlow chạy Docker trên VPS thuê. Ai vá kernel của hệ điều hành khách?"],
        [["The LabFlow team","Đội LabFlow"],["The VPS provider","Nhà cung cấp VPS"],["The image maintainer","Người bảo trì image"],["The registry operator","Đơn vị vận hành registry"]],
        ["The tenant maintains the guest OS. The provider maintains the underlying infrastructure. Lesson 1.1.","Bên thuê bảo trì hệ điều hành khách, còn nhà cung cấp lo hạ tầng bên dưới. Bài 1.1."],
      ],
      [
        ["The R2 endpoint root returns 404. What would show that a known private photo is exposed?","Đường dẫn gốc của endpoint R2 trả 404. Dấu hiệu nào cho thấy ảnh riêng tư đã lộ?"],
        [["An anonymous GET returns the photo","GET ẩn danh trả về chính bức ảnh"],["A signed GET returns the photo","GET có chữ ký trả về ảnh"],["The root returns 404 again","Đường dẫn gốc lại trả 404"],["The owner can list the bucket","Chủ kho liệt kê được bucket"]],
        ["An anonymous read shows public access. A signed request can work even for a private file. Lesson 1.1.","Lượt đọc ẩn danh cho thấy ảnh đang mở công khai. Yêu cầu có chữ ký vẫn dùng được với tệp riêng tư. Bài 1.1."],
      ],
      [
        ["A database provider patches the engine. The team must review user grants and test restores each month. Over 3 months, how many team checks are due?","Nhà cung cấp vá phần mềm cơ sở dữ liệu. Mỗi tháng đội phải rà quyền người dùng và thử khôi phục. Trong 3 tháng đội cần thực hiện tổng cộng mấy lượt kiểm?"],
        ["6","3","2","9"],
        ["The team has 2 checks per month, so 3 × 2 = 6. Engine patches belong to the provider. Lesson 1.1.","Đội có 2 việc mỗi tháng nên cần 3 × 2 = 6 lượt kiểm. Nhà cung cấp lo vá phần mềm. Bài 1.1."],
      ],
      [
        ["A key appeared in a public commit. The file is now ignored. What comes first?","Một khoá từng nằm trong commit công khai. Tệp đã được thêm vào danh sách bỏ qua. Việc gì làm trước?"],
        [["Revoke the exposed key","Thu hồi khoá đã lộ"],["Rewrite Git history","Sửa lịch sử Git"],["Review recent commits","Rà commit gần đây"],["Hide the repository","Chuyển repo sang riêng tư"]],
        ["A copied key can still work after history cleanup. Revocation cuts off that credential. Lesson 1.2.","Khoá đã bị sao chép vẫn có thể dùng được sau khi dọn lịch sử. Thu hồi mới vô hiệu hoá khoá đó. Bài 1.2."],
      ],
      [
        ["The importer checks the first URL but follows redirects. Where should it repeat the check?","Bộ nhập ảnh kiểm URL ban đầu rồi đi theo chuyển hướng. Cần kiểm lại ở đâu?"],
        [["At each redirect target","Ở mỗi đích chuyển hướng"],["At the original URL","Ở URL ban đầu"],["At the final response","Ở phản hồi cuối"],["At the uploaded file name","Ở tên tệp được tải lên"]],
        ["A redirect can change the destination. Checking only the first address leaves later requests unchecked. Lesson 1.2.","Chuyển hướng có thể đổi đích nên chỉ kiểm địa chỉ đầu sẽ bỏ sót các yêu cầu sau. Bài 1.2."],
      ],
      [
        ["IMDS accepts optional tokens and has a hop limit of 1. Which change makes tokens mandatory?","IMDS cho phép bỏ qua token và giới hạn 1 chặng. Đổi gì để bắt buộc dùng token?"],
        [["Set HttpTokens to required","Đặt HttpTokens thành required"],["Raise the hop limit to 2","Tăng giới hạn chặng lên 2"],["Shorten the token lifetime","Rút ngắn thời hạn của token"],["Keep HttpEndpoint enabled","Giữ HttpEndpoint ở trạng thái enabled"]],
        ["HttpTokens controls whether reads need a token. The hop limit controls how far the token reply travels. Lesson 1.3.","HttpTokens quyết định lượt đọc có cần token hay không. Giới hạn chặng chỉ quyết định phản hồi cấp token đi được bao xa. Bài 1.3."],
      ],
      [
        ["After requiring IMDSv2, which metric counts rejected reads without tokens?","Sau khi bắt buộc IMDSv2, chỉ số nào đếm lượt đọc thiếu token bị từ chối?"],
        ["MetadataNoTokenRejected","MetadataNoToken","HttpPutResponseHopLimit","HttpTokens"],
        ["The rejected counter tracks failures. MetadataNoToken counts successful reads without a token. Lesson 1.3.","Chỉ số có chữ Rejected ghi lượt bị từ chối, còn MetadataNoToken đếm lượt đọc thành công mà thiếu token. Bài 1.3."],
      ],
      [
        ["A metadata token reply needs 2 hops to reach a container. The instance allows 1 hop. What explains the timeout?","Phản hồi cấp token metadata cần 2 chặng để tới container. Máy ảo chỉ cho phép 1 chặng. Vì sao hết thời gian chờ?"],
        [["The reply exceeds the hop limit","Phản hồi vượt giới hạn chặng"],["The token lifetime is too short","Thời hạn token quá ngắn"],["The role lacks S3 read access","Role thiếu quyền đọc S3"],["The session key has expired","Khoá phiên đã hết hạn"]],
        ["The reply needs one more hop than allowed. A longer token lifetime cannot extend its route. Lesson 1.3.","Phản hồi cần thêm 1 chặng so với giới hạn. Kéo dài thời hạn token không giúp gói tin đi xa hơn. Bài 1.3."],
      ],
      [
        ["CloudTrail shows CreateAccessKey with AccessDenied. What does this record prove?","CloudTrail ghi CreateAccessKey kèm AccessDenied. Bản ghi này chứng minh điều gì?"],
        [["A creation attempt failed","Một lần tạo khoá thất bại"],["A new key was created","Một khoá mới đã được tạo"],["An old key was disabled","Một khoá cũ đã bị vô hiệu hoá"],["A role session was closed","Một phiên dùng role đã kết thúc"]],
        ["The action names the attempt. AccessDenied rules out successful creation in this event. Lesson 1.4.","Tên hành động cho biết người gọi đã thử làm gì. AccessDenied cho biết lần này tạo khoá thất bại. Bài 1.4."],
      ],
      [
        ["A DNS change appears at 02:04 UTC. Logging stops at 02:06 UTC. How much later did logging stop?","Log ghi đổi DNS lúc 02:04 UTC và ngừng ghi lúc 02:06 UTC. Hai sự kiện cách nhau bao lâu?"],
        [["2 min","2 phút"],["4 min","4 phút"],["6 min","6 phút"],["10 min","10 phút"]],
        ["Both times use UTC, so the gap is 6 − 4 = 2 minutes. The 6 on the clock is the minute of the hour. Lesson 1.4.","Cả 2 mốc dùng UTC nên cách nhau 6 − 4 = 2 phút. Số 6 chỉ phút trong giờ. Bài 1.4."],
      ],
    ],
  },
  2: {
    lead: ["Check which LabFlow identities can act and under what conditions.","Bạn kiểm tra danh tính nào của LabFlow được phép thao tác và trong điều kiện nào."],
    tuKiem: [
      ["I can read an IAM grant.","Tôi đọc được quyền cấp trong IAM."],
      ["I can trace a release job’s identity.","Tôi lần theo được danh tính của job phát hành."],
      ["I can test emergency access.","Tôi thử được đường truy cập khẩn cấp."],
    ],
    cau: [
      [
        ["An IAM role’s only grant allows GetObject and StartInstances. Its boundary allows only GetObject. How many of these actions can the role use?","Chính sách duy nhất cấp cho role GetObject và StartInstances. Boundary chỉ cho phép GetObject. Role dùng được mấy hành động trong số này?"],
        ["1","0","2","3"],
        ["Only GetObject is in both lists. The grant for StartInstances falls outside the boundary. Lesson 2.1.","Chỉ GetObject có trong cả 2 danh sách. StartInstances nằm ngoài boundary. Bài 2.1."],
      ],
      [
        ["The publisher can read a known image but lacks permission to list files. Which grant is missing?","Job xuất bản đọc được ảnh khi biết tên nhưng thiếu quyền liệt kê tệp. Cần cấp quyền nào?"],
        [["ListBucket on the bucket","ListBucket trên bucket"],["ListBucket on an object","ListBucket trên object"],["GetObject on the bucket","GetObject trên bucket"],["GetObject on the prefix","GetObject trên tiền tố"]],
        ["Listing targets the bucket. More GetObject rights only cover object reads. Lesson 2.1.","Thao tác liệt kê nhắm tới bucket. Cấp thêm GetObject chỉ mở rộng quyền đọc object. Bài 2.1."],
      ],
      [
        ["One Deny requires both missing MFA and insecure transport. A reader uses HTTPS without MFA. Does this statement match?","Một lệnh Deny đòi đồng thời thiếu MFA và kết nối thiếu an toàn. Người đọc dùng HTTPS nhưng thiếu MFA. Lệnh này có khớp không?"],
        [["No, the transport test fails","Không, điều kiện về kết nối sai"],["Yes, missing MFA is enough","Có, chỉ cần thiếu MFA là đủ"],["Yes, HTTPS meets both tests","Có, HTTPS thoả cả 2 điều kiện"],["No, HTTPS proves MFA was used","Không, HTTPS chứng minh đã dùng MFA"]],
        ["Both tests must match in that statement. Use separate denials if either failure should block access. Lesson 2.2.","Trong lệnh này cả 2 điều kiện phải cùng đúng. Muốn chặn khi vi phạm bất kỳ điều kiện nào thì tách thành 2 lệnh Deny. Bài 2.2."],
      ],
      [
        ["A reader needs TLS, MFA and a key starting with lessons/. The request has no TLS or MFA and asks for lessons-old/b. How many checks fail?","Lượt đọc cần TLS, MFA và key bắt đầu bằng lessons/. Yêu cầu thiếu TLS lẫn MFA và hỏi key lessons-old/b. Mấy điều kiện sai?"],
        ["3","0","1","2"],
        ["All 3 checks fail. The hyphen after lessons prevents a match with lessons/. Lesson 2.2.","Cả 3 điều kiện đều sai. Dấu gạch ngang sau lessons khiến key không khớp lessons/. Bài 2.2."],
      ],
      [
        ["Access Analyzer reports external access to a bucket. What can you conclude?","Access Analyzer báo có quyền truy cập bucket từ bên ngoài. Bạn kết luận được gì?"],
        [["An outside principal may have access","Một danh tính bên ngoài có thể truy cập"],["An outsider downloaded a file","Người ngoài đã tải xuống một tệp"],["The job used all its grants","Job đã dùng hết các quyền được cấp"],["The bucket allows anonymous uploads","Bucket cho phép tải lên ẩn danh"]],
        ["The finding describes a possible path. A download needs separate evidence from activity records. Lesson 2.3.","Kết quả cho thấy một đường truy cập khả dĩ. Muốn xác nhận lượt tải xuống cần xem thêm bản ghi hoạt động. Bài 2.3."],
      ],
      [
        ["The team flags grants unused for at least 90 days, wildcard resources and PassRole separately. A PassRole grant covers every role and was last used 90 days ago. How many flags apply?","Đội đánh dấu riêng quyền chưa dùng từ 90 ngày trở lên, phạm vi tài nguyên * và PassRole. Quyền PassRole trên mọi role được dùng lần cuối cách đây 90 ngày. Có mấy cảnh báo?"],
        ["3","0","1","2"],
        ["The age reaches the threshold, and both the wildcard and PassRole count. Excluding day 90 would miss one flag. Lesson 2.3.","Quyền đã tới ngưỡng 90 ngày, còn dấu * và PassRole mỗi thứ thêm 1 cảnh báo. Bỏ qua ngày 90 sẽ đếm thiếu. Bài 2.3."],
      ],
      [
        ["The AWS trust policy requires aud = sts.amazonaws.com and a production subject. The token has that subject but aud = other. Which claim fails?","Chính sách tin cậy AWS yêu cầu aud = sts.amazonaws.com và subject của production. Token có đúng subject nhưng aud = other. Trường nào sai?"],
        ["aud","sub",["aud and sub","aud và sub"],["Neither","Không trường nào"]],
        ["The audience differs from the required value. The production subject already matches. Lesson 2.4.","Audience khác giá trị bắt buộc, còn subject của production đã khớp. Bài 2.4."],
      ],
      [
        ["A Pod has a role through IRSA. What still needs a separate check?","Pod đã có role qua IRSA. Còn việc gì cần kiểm riêng?"],
        [["Access to node metadata","Đường tới metadata của node"],["The release job’s GitHub branch","Nhánh GitHub của job phát hành"],["The root account’s backup key","Khoá dự phòng của tài khoản root"],["The publisher’s bucket prefix","Tiền tố bucket của job xuất bản"]],
        ["IRSA gives the Pod an identity. It does not block the network route to node credentials. Lesson 2.4.","IRSA cấp danh tính cho Pod nhưng đường mạng tới thông tin xác thực của node vẫn có thể mở. Bài 2.4."],
      ],
      [
        ["SSO is down. The emergency guide sits behind the same portal. What should a drill test?","SSO đang lỗi. Hướng dẫn khẩn cấp nằm sau chính cổng đó. Khi diễn tập cần thử gì?"],
        [["Reading the guide without SSO","Đọc hướng dẫn khi SSO bị lỗi"],["Retrying the portal login","Thử đăng nhập lại vào cổng"],["Sharing a daily login","Dùng chung tài khoản thường"],["Disabling login alerts","Tắt cảnh báo đăng nhập"]],
        ["The duty engineer needs an independent route. A portal login depends on the failed service. Lesson 2.5.","Người trực cần đường truy cập độc lập. Đăng nhập qua cổng vẫn phụ thuộc vào dịch vụ đang lỗi. Bài 2.5."],
      ],
      [
        ["The SCP denies StopLogging for a member account. Its root user tries that action. What happens?","SCP cấm StopLogging ở tài khoản thành viên. Root của tài khoản đó thử thao tác này. Kết quả thế nào?"],
        [["The SCP blocks the request","SCP chặn yêu cầu"],["Root bypasses the SCP","Root vượt qua được SCP"],["The SCP grants temporary access","SCP cấp quyền tạm thời"],["The request waits for MFA","Yêu cầu chờ xác thực MFA"]],
        ["The restriction covers member root. The management account exception does not apply here. Lesson 2.5.","Giới hạn áp dụng cả với root của thành viên. Ngoại lệ dành cho tài khoản quản lý không áp dụng ở đây. Bài 2.5."],
      ],
    ],
  },
  3: {
    lead: ["Check who can read a LabFlow file and which copy you can restore.","Bạn kiểm tra ai đọc được tệp LabFlow và bản nào có thể khôi phục."],
    tuKiem: [
      ["I can test an anonymous read.","Tôi thử được lượt đọc ẩn danh."],
      ["I can calculate a signed URL’s lifetime.","Tôi tính được thời hạn URL ký."],
      ["I can choose a recovery point.","Tôi chọn được điểm khôi phục."],
    ],
    cau: [
      [
        ["S3 rejects new public ACLs. Which setting also makes it ignore existing public ACLs?","S3 từ chối ACL công khai mới. Cài đặt nào giúp bỏ qua cả ACL công khai đã có?"],
        ["IgnorePublicAcls","BlockPublicAcls","BlockPublicPolicy","RestrictPublicBuckets"],
        ["IgnorePublicAcls disregards existing grants. BlockPublicAcls stops new ones. Lesson 3.1.","IgnorePublicAcls bỏ qua quyền đã cấp, còn BlockPublicAcls chặn việc cấp mới. Bài 3.1."],
      ],
      [
        ["An anonymous visitor cannot list submissions but can fetch a known file. What is exposed?","Khách ẩn danh không liệt kê được bài nộp nhưng tải được tệp khi biết tên. Thứ gì đã lộ?"],
        [["The contents of that file","Nội dung tệp đó"],["The entire list of file names","Danh sách tên tất cả các tệp"],["The bucket’s write permissions","Quyền ghi vào bucket"],["The owner’s access credentials","Thông tin xác thực của chủ kho"]],
        ["Reading and listing use separate rights. A failed listing does not protect known objects. Lesson 3.1.","Quyền đọc và quyền liệt kê tách biệt. Liệt kê thất bại vẫn có thể đọc được object đã biết tên. Bài 3.1."],
      ],
      [
        ["A firewall protects the R2 custom domain. Which enabled route can bypass it?","Tường lửa bảo vệ tên miền riêng của R2. Đường nào đang bật có thể đi vòng qua lớp này?"],
        [["The separate r2.dev endpoint","Endpoint r2.dev riêng biệt"],["The same custom domain","Chính tên miền riêng đó"],["The domain’s firewall rule","Luật tường lửa trên miền"],["The domain’s HTTPS link","Kết nối HTTPS tới miền"]],
        ["The development URL is a separate public route. Rules on the custom domain only cover traffic there. Lesson 3.1.","URL phát triển là đường công khai riêng. Luật trên tên miền riêng chỉ áp dụng cho lưu lượng qua đó. Bài 3.1."],
      ],
      [
        ["An S3 URL is signed at 10:00 for 120 seconds. The session ends at 10:01:15. How many seconds remain at 10:01?","URL S3 ký lúc 10:00 cho 120 giây. Phiên hết hạn lúc 10:01:15. Lúc 10:01 còn mấy giây?"],
        ["15","60","75","120"],
        ["The session ends first, leaving 15 seconds. The 60 seconds left on the URL cannot extend the session. Lesson 3.2.","Phiên hết hạn trước nên còn 15 giây. Thời hạn 60 giây còn lại trên URL không kéo dài được phiên. Bài 3.2."],
      ],
      [
        ["LabFlow accepts PNG files from 1 byte through 5 MiB, inclusive. A PNG is 5,242,880 bytes and 1 MiB = 1,048,576 bytes. Does it pass?","LabFlow nhận PNG từ 1 byte đến hết 5 MiB. Một ảnh PNG có 5 242 880 byte và 1 MiB = 1 048 576 byte. Ảnh có đạt không?"],
        [["Yes, it meets both limits","Có, ảnh vừa đủ điều kiện"],["No, it exceeds the size limit","Không, ảnh vượt giới hạn"],["No, PNG is excluded","Không, PNG bị loại"],["No, the size is too small","Không, ảnh quá nhỏ"]],
        ["PNG is allowed and 5 × 1024 × 1024 = 5,242,880 bytes passes. Only larger files exceed the limit. Lesson 3.2.","PNG được phép và 5 × 1024 × 1024 = 5 242 880 byte vừa bằng giới hạn. Chỉ tệp lớn hơn mới vượt mức. Bài 3.2."],
      ],
      [
        ["A signed upload declares image/jpeg. What checks the actual content before publication?","Lượt tải lên có chữ ký khai báo image/jpeg. Làm gì để kiểm nội dung thật trước khi đăng?"],
        [["Decode the stored bytes as an image","Giải mã dữ liệu đã lưu thành ảnh"],["Compare the signed Content-Type","Đối chiếu Content-Type đã ký"],["Check the original file extension","Kiểm tra đuôi tệp gốc"],["Compare the declared file length","So độ dài tệp đã khai báo"]],
        ["Decoding tests the bytes. A signed header only binds the declared type. Lesson 3.2.","Giải mã kiểm tra chính dữ liệu ảnh. Chữ ký trên tiêu đề chỉ ràng buộc loại tệp đã khai báo. Bài 3.2."],
      ],
      [
        ["A role has GetObject for an SSE-KMS invoice but lacks permission to decrypt with the key. What happens when it requests the invoice?","Role có quyền GetObject trên hoá đơn dùng SSE-KMS nhưng thiếu quyền giải mã bằng khoá. Khi yêu cầu hoá đơn, kết quả thế nào?"],
        [["The read is denied","Lượt đọc bị từ chối"],["The reader gets plaintext","Người đọc nhận bản rõ"],["The reader gets ciphertext","Người đọc nhận bản mã"],["The key is rotated first","Khoá được xoay vòng trước"]],
        ["SSE-KMS requires permission to recover the data key. A client-encrypted file could return ciphertext instead. Lesson 3.3.","SSE-KMS đòi quyền mở khoá dữ liệu. Với tệp mã hoá phía client, người đọc mới có thể nhận bản mã. Bài 3.3."],
      ],
      [
        ["The browser uses HTTPS and Cloudflare uses Flexible. Which link can still use plain HTTP?","Trình duyệt dùng HTTPS và Cloudflare đặt Flexible. Chặng nào vẫn có thể dùng HTTP thuần?"],
        [["Cloudflare to the origin server","Cloudflare tới máy chủ gốc"],["Browser to Cloudflare","Trình duyệt tới Cloudflare"],["Both links in the request","Cả 2 chặng của yêu cầu"],["Neither link","Không chặng nào"]],
        ["Flexible allows HTTP on the origin leg. The browser’s HTTPS connection only covers the first leg. Lesson 3.3.","Flexible cho phép HTTP ở chặng tới máy chủ gốc. HTTPS của trình duyệt chỉ bảo vệ chặng đầu. Bài 3.3."],
      ],
      [
        ["An outage starts at 09:00. The latest clean backup is from 06:00 and recovery takes 150 minutes. The RPO is 4 hours and the RTO is 120 minutes. Which goals are met?","Sự cố bắt đầu lúc 09:00. Bản sao sạch mới nhất lúc 06:00 và khôi phục mất 150 phút. RPO là 4 giờ, RTO là 120 phút. Đạt mục tiêu nào?"],
        [["RPO only","Chỉ RPO"],["RTO only","Chỉ RTO"],["Both RPO and RTO","Cả RPO và RTO"],["Neither RPO nor RTO","Không đạt RPO lẫn RTO"]],
        ["The clean copy is 9 − 6 = 3 hours old, within 4 hours. Recovery still takes 150 minutes against a 120-minute target. Lesson 3.4.","Bản sạch cách sự cố 9 − 6 = 3 giờ, trong mức 4 giờ. Khôi phục vẫn mất 150 phút so với mục tiêu 120 phút. Bài 3.4."],
      ],
      [
        ["Which S3 mode prevents even account root from shortening active retention?","Chế độ nào của S3 chặn cả root rút ngắn thời hạn lưu giữ đang áp dụng?"],
        ["Compliance","Governance","Versioning","Bucket owner enforced"],
        ["Compliance protects the version for the full period. Governance permits authorised exceptions. Lesson 3.4.","Compliance bảo vệ phiên bản suốt thời hạn lưu giữ. Governance cho phép ngoại lệ khi có đủ quyền. Bài 3.4."],
      ],
    ],
  },
  4: {
    lead: ["Track a secret from the build to the moment a worker replaces it.","Bạn lần theo một bí mật từ lúc dựng image đến khi worker thay giá trị mới."],
    tuKiem: [
      ["I can find copies left by a build.","Tôi tìm được bản sao còn sót sau khi build."],
      ["I can choose a way to deliver secrets.","Tôi chọn được cách cấp bí mật cho ứng dụng."],
      ["I can measure a leak window.","Tôi tính được khoảng thời gian lộ khoá."],
    ],
    cau: [
      [
        ["A build copies a password file and deletes it in the next layer. Where can the bytes remain?","Lúc build, tệp mật khẩu được sao chép rồi xoá ở layer kế tiếp. Dữ liệu cũ có thể còn ở đâu?"],
        [["The earlier image layer","Layer trước đó của image"],["The merged directory","Thư mục hợp nhất"],["The deletion marker","Dấu xoá tệp"],["The build ignore file","Tệp bỏ qua khi build"]],
        ["The first layer still holds the file. The deletion marker hides it in the merged view. Lesson 4.1.","Layer đầu vẫn chứa tệp. Dấu xoá chỉ che tệp trong hệ thống tệp hợp nhất. Bài 4.1."],
      ],
      [
        ["A committed password was deleted from the latest Git revision. What should the team do first if it may have been copied?","Mật khẩu từng được commit đã bị xoá khỏi bản Git mới nhất. Nếu có thể đã bị sao chép thì đội nên làm gì trước?"],
        [["Revoke the password","Thu hồi mật khẩu"],["Rewrite the Git history","Viết lại lịch sử Git"],["Add a Git ignore rule","Thêm luật bỏ qua của Git"],["Delete the latest commit","Xoá commit mới nhất"]],
        ["Revoking the credential stops further use. Cleaning Git history cannot invalidate a copy already taken. Lesson 4.1.","Thu hồi thông tin xác thực chặn việc dùng tiếp. Dọn lịch sử Git vẫn để bản sao đã lấy hoạt động. Bài 4.1."],
      ],
      [
        ["A team keeps SOPS files in Git. Where could a customer name still be visible?","Đội lưu tệp SOPS trong Git. Tên khách hàng vẫn có thể hiện rõ ở đâu?"],
        [["In a field name","Trong tên trường"],["In an encrypted value","Trong giá trị đã mã hoá"],["In a wrapped data key","Trong khoá dữ liệu đã bọc"],["In a protected password value","Trong giá trị mật khẩu đã bảo vệ"]],
        ["SOPS encrypts values while leaving field names readable. Putting a name in a value protects it under these rules. Lesson 4.2.","SOPS mã hoá giá trị và để tên trường đọc được. Theo cách này, đặt tên khách hàng trong giá trị sẽ che được tên. Bài 4.2."],
      ],
      [
        ["A Vault lease lasts 60 minutes. The worker requests renewal 50 minutes after issue. How much time remains on the original lease?","Lease Vault kéo dài 60 phút. Worker xin gia hạn sau 50 phút kể từ lúc cấp. Lease ban đầu còn bao lâu?"],
        [["10 minutes","10 phút"],["20 minutes","20 phút"],["50 minutes","50 phút"],["60 minutes","60 phút"]],
        ["The original lease has 60 − 50 = 10 minutes left. The 50 minutes have already elapsed. Lesson 4.2.","Lease ban đầu còn 60 − 50 = 10 phút. Mốc 50 phút là thời gian đã trôi qua. Bài 4.2."],
      ],
      [
        ["A worker fails before its Vault lease expires. How can the team revoke its access without affecting the replacement?","Worker hỏng trước khi lease Vault hết hạn. Làm sao thu hồi quyền của nó mà không ảnh hưởng worker thay thế?"],
        [["Give the replacement a new login","Cấp tài khoản mới cho worker thay thế"],["Copy the old login to the new worker","Chép tài khoản cũ sang worker mới"],["Extend the first worker’s lease","Kéo dài lease của worker đầu"],["Reuse the first worker’s password","Dùng lại mật khẩu của worker đầu"]],
        ["A separate lease lets the team revoke the old one independently. Reusing the login ties both workers to it. Lesson 4.2.","Lease riêng cho phép thu hồi lease cũ độc lập. Dùng lại tài khoản khiến cả 2 worker phụ thuộc cùng lease. Bài 4.2."],
      ],
      [
        ["A worker must encrypt a 500 MB export. What should it send to KMS for wrapping?","Worker cần mã hoá bản xuất 500 MB. Nên dùng KMS để bọc thứ gì?"],
        [["A data key","Khoá dữ liệu"],["The full archive","Toàn bộ bản xuất"],["The customer label","Nhãn khách hàng"],["The key policy document","Tài liệu chính sách khoá"]],
        ["KMS protects the data key and the worker encrypts the file with it. Direct symmetric Encrypt accepts at most 4 KiB. Lesson 4.3.","KMS bảo vệ khoá dữ liệu để worker dùng khoá đó mã hoá tệp. Encrypt trực tiếp với khoá đối xứng chỉ nhận tối đa 4 KiB. Bài 4.3."],
      ],
      [
        ["An export was sealed with tenant label 42. The reader supplies label 99 for the same wrapped key. What happens to the authenticated decryption?","Bản xuất được mã hoá với nhãn tenant 42. Người đọc đưa nhãn 99 khi mở cùng khoá đã bọc. Giải mã có xác thực cho kết quả gì?"],
        [["The label check fails","Kiểm tra nhãn thất bại"],["The archive opens normally","Bản xuất mở bình thường"],["The label changes to 99","Nhãn được đổi thành 99"],["The key rotates automatically","Khoá tự động xoay vòng"]],
        ["The label is bound to the wrapped key. Even a correct key cannot make a different label pass authentication. Lesson 4.3.","Nhãn gắn với khoá đã bọc. Dù dùng đúng khoá, nhãn khác vẫn làm xác thực thất bại. Bài 4.3."],
      ],
      [
        ["A worker reads a tenant label from the file itself. What should it use instead to detect a swapped export?","Worker lấy nhãn tenant từ chính tệp. Muốn phát hiện bản xuất bị tráo, nên lấy nhãn ở đâu?"],
        [["The authenticated request","Yêu cầu đã được xác thực"],["The envelope header","Tiêu đề của gói"],["The archive name","Tên tệp bản xuất"],["The wrapped key’s label","Nhãn của khoá đã bọc"]],
        ["The request supplies the expected tenant independently. A label copied from the envelope can move with the swapped file. Lesson 4.3.","Yêu cầu cho biết tenant dự kiến một cách độc lập. Nhãn trong gói có thể bị tráo cùng cả tệp. Bài 4.3."],
      ],
      [
        ["A key leaks 4 minutes before detection and is revoked 2 minutes after detection. How long was it exposed?","Khoá lộ trước khi phát hiện 4 phút và bị thu hồi sau khi phát hiện 2 phút. Khoá đã lộ bao lâu?"],
        [["6 min","6 phút"],["2 min","2 phút"],["9 min","9 phút"],["13 min","13 phút"]],
        ["The window spans 4 + 2 = 6 minutes. The last 2 minutes measure only the response time. Lesson 4.4.","Khoảng lộ kéo dài 4 + 2 = 6 phút. Mốc 2 phút cuối chỉ tính thời gian phản ứng. Bài 4.4."],
      ],
      [
        ["Each rotation switches the secret to the other of two database users. B is now current and A is previous. How do you verify that a worker uses B?","Mỗi lần xoay vòng, secret đổi sang tài khoản kia trong hai tài khoản database. B là bản hiện tại, A là bản trước. Làm sao kiểm tra worker dùng B?"],
        [["Open a fresh connection and check the login","Mở kết nối mới rồi kiểm tài khoản đăng nhập"],["Run a query on the existing pooled connection","Chạy truy vấn trên kết nối cũ trong pool"],["Check that A has the previous version label","Kiểm tra A có nhãn của phiên bản trước"],["Check that the rotation job finished successfully","Kiểm tra job xoay vòng đã chạy thành công"]],
        ["A fresh login tests the worker’s current credential. An existing session can survive a password change. Lesson 4.4.","Đăng nhập mới kiểm tra thông tin xác thực worker đang dùng. Phiên cũ có thể vẫn hoạt động sau khi đổi mật khẩu. Bài 4.4."],
      ],
    ],
  },
  5: {
    lead: ["Decide whether the LabFlow image that passed review is the one you can deploy.","Bạn kiểm tra image LabFlow đã qua duyệt có đúng là bản sắp triển khai hay không."],
    tuKiem: [
      ["I can review a runtime image.","Tôi rà được image chạy ứng dụng."],
      ["I can prioritise scan findings.","Tôi xếp được thứ tự xử lý kết quả quét."],
      ["I can check the signer and digest.","Tôi kiểm tra được người ký và digest."],
    ],
    cau: [
      [
        ["A multi-stage build shrinks an image from 960 MB to 240 MB. What share of the old size is saved?","Build nhiều stage giảm image từ 960 MB xuống 240 MB. Tiết kiệm được bao nhiêu so với bản cũ?"],
        ["75 %","25 %","50 %","80 %"],
        ["The saving is 720 ÷ 960 = 75 %. The remaining 240 MB is 25 %. Lesson 5.1.","Phần tiết kiệm là 720 ÷ 960 = 75 %. Phần còn lại 240 MB chiếm 25 %. Bài 5.1."],
      ],
      [
        ["The API image runs as UID 0. The release requires a non-root process. Which change meets that rule?","Image API chạy với UID 0. Bản phát hành yêu cầu tiến trình chạy bằng user thường. Đổi gì để đạt?"],
        [["Set UID to 1000","Đặt UID thành 1000"],["Set UID to 0","Đặt UID thành 0"],["Reduce the size again","Giảm dung lượng thêm lần nữa"],["Move the release tag","Chuyển tag sang bản khác"]],
        ["UID 1000 is a regular user ID. A smaller image still runs as root if UID stays 0. Lesson 5.1.","UID 1000 là ID người dùng thường. Image nhỏ hơn vẫn chạy bằng root nếu UID giữ nguyên 0. Bài 5.1."],
      ],
      [
        ["A public parser has a reachable flaw listed in KEV. A tested patch is ready. What should the team do first?","Yêu cầu từ Internet có thể kích hoạt lỗi trong parser và lỗi này nằm trong KEV. Bản vá đã qua thử nghiệm. Đội nên làm gì trước?"],
        [["Apply the fix now","Vá ngay"],["Use a temporary workaround","Dùng biện pháp tạm thời"],["Wait for a higher score","Chờ điểm mức độ cao hơn"],["Defer until the next scan","Hoãn tới lượt quét sau"]],
        ["The reachable flaw has evidence of exploitation and a tested fix. Temporary mitigation is useful while a fix is unavailable. Lesson 5.2.","Lỗi có thể bị kích hoạt, đã có bằng chứng khai thác và có bản vá đã thử. Giảm thiểu tạm thời hữu ích khi chưa có bản vá. Bài 5.2."],
      ],
      [
        ["Trivy and Grype disagree on a release. What should you compare first?","Trivy và Grype cho kết quả khác nhau về một bản phát hành. Nên đối chiếu gì trước?"],
        [["Image digest and platform","Digest và nền tảng của image"],["Tag and repository name","Tag và tên kho"],["Critical finding count","Số lỗi ở mức critical"],["Last deployment dates","Ngày triển khai gần nhất"]],
        ["Digest and platform identify what each tool scanned. A shared tag can point to different content. Lesson 5.2.","Digest và nền tảng cho biết từng công cụ đã quét gì. Cùng tag vẫn có thể trỏ tới nội dung khác nhau. Bài 5.2."],
      ],
      [
        ["An Alpine image uses musl and its native engine now targets musl. The database connection test still fails. What should you investigate next?","Image Alpine dùng musl và engine native đã được build cho musl. Kiểm tra kết nối cơ sở dữ liệu vẫn thất bại. Nên xem gì tiếp?"],
        [["Database connection logs","Log kết nối cơ sở dữ liệu"],["A musl versus glibc mismatch","Lỗi lệch giữa musl và glibc"],["The missing database test","Phép thử cơ sở dữ liệu còn thiếu"],["The registry’s tag policy","Chính sách tag của registry"]],
        ["The library targets match. The failed connection needs startup and database logs to narrow down the cause. Lesson 5.3.","Hai bên cùng dùng musl. Cần xem log khởi động và kết nối cơ sở dữ liệu để tìm nguyên nhân. Bài 5.3."],
      ],
      [
        ["A distroless service has no shell. The cluster allows temporary debugging containers. What keeps tools out of the release?","Dịch vụ distroless thiếu shell. Cụm cho phép container tạm để debug. Làm sao giữ công cụ ngoài bản phát hành?"],
        [["Use an ephemeral container","Dùng ephemeral container"],["Install a shell in the runtime image","Cài shell vào image chạy ứng dụng"],["Copy the builder tools into production","Chép công cụ build vào bản production"],["Ship a debug image as the new release","Phát hành image debug làm bản mới"]],
        ["A temporary container supplies tools separately. Adding a shell to the runtime ships it with every copy. Lesson 5.3.","Container tạm cung cấp công cụ riêng. Thêm shell vào runtime sẽ đưa nó vào mọi bản sao. Bài 5.3."],
      ],
      [
        ["The registry keeps the newest 2 images and all images in use. From newest to oldest they are D, C, B, A. Production uses B and a scheduled job uses A. Which can be removed?","Registry giữ 2 image mới nhất và mọi image đang dùng. Thứ tự từ mới tới cũ là D, C, B, A. Production dùng B và job định kỳ dùng A. Xoá được bản nào?"],
        [["None","Không có"],["A alone","Chỉ bản A"],["B and A","Bản B và A"],["C and B","Bản C và B"]],
        ["D and C are the newest two. Production protects B and the scheduled job protects A, so removing A would break the retention rule. Lesson 5.4.","D và C là 2 bản mới nhất. Production giữ B và job định kỳ giữ A nên xoá A sẽ vi phạm quy tắc lưu giữ. Bài 5.4."],
      ],
      [
        ["A private tag moved after approval. What should the node pull to get the exact approved image?","Tag riêng tư đã đổi đích sau khi duyệt. Node nên kéo theo gì để lấy đúng image đã duyệt?"],
        [["The approved image digest","Digest của image đã được duyệt"],["The same private tag","Tag riêng tư ban đầu"],["The newest release tag","Tag phát hành mới nhất"],["The default registry tag","Tag mặc định của registry"]],
        ["The digest identifies the reviewed content. A private tag can still move when a writer updates it. Lesson 5.4.","Digest định danh nội dung đã duyệt. Người có quyền ghi vẫn có thể đổi đích của tag riêng tư. Bài 5.4."],
      ],
      [
        ["Three builds have trusted signatures. Deployment also requires an attested SBOM for the exact digest. The image/SBOM pairs are A/A, B/B and C/B. How many pass?","Ba bản build có chữ ký đáng tin. Triển khai còn đòi SBOM đã xác thực đúng digest. Các cặp image/SBOM là A/A, B/B và C/B. Mấy bản đạt?"],
        ["2","0","1","3"],
        ["The first 2 pairs match. The signature on C cannot make an inventory for B describe C. Lesson 5.5.","Hai cặp đầu khớp. Chữ ký của C không biến danh mục của B thành danh mục của C. Bài 5.5."],
      ],
      [
        ["The signature is valid and the issuer matches. What distinguishes the approved release job from another job on that issuer?","Chữ ký hợp lệ và issuer khớp. Dựa vào đâu để phân biệt job phát hành đã duyệt với job khác cùng issuer?"],
        [["The exact workflow identity","Danh tính của workflow"],["The issuer’s address alone","Chỉ địa chỉ của issuer"],["The public registry name","Tên registry công khai"],["The image’s release tag","Tag phát hành của image"]],
        ["The workflow identity identifies the expected signer. Trusting the issuer alone admits other jobs. Lesson 5.5.","Danh tính workflow xác định đúng bên ký dự kiến. Chỉ tin issuer thì job khác cũng có thể qua. Bài 5.5."],
      ],
    ],
  },
  6: {
    lead: ["Read the limits and privileges of a running LabFlow worker.","Bạn đọc giới hạn tài nguyên và quyền của worker LabFlow đang chạy."],
    tuKiem: [
      ["I can trace a mapped UID.","Tôi tính được UID sau ánh xạ."],
      ["I can review a process’s privileges.","Tôi rà được quyền của tiến trình."],
      ["I can budget memory for temporary files.","Tôi tính được bộ nhớ dành cho tệp tạm."],
    ],
    cau: [
      [
        ["The worker sees PID 1 while the host sees PID 18422. What explains the difference?","Worker thấy PID 1 còn host thấy PID 18422. Vì sao có sự khác biệt này?"],
        [["Separate PID namespaces","Hai PID namespace khác nhau"],["Different memory limits","Hai mức giới hạn bộ nhớ"],["Different CPU shares","Hai mức chia CPU khác nhau"],["Different mounts","Hai điểm mount khác nhau"]],
        ["A PID namespace changes the process view. A cgroup limit changes resource use. Lesson 6.1.","PID namespace thay đổi cách nhìn tiến trình. Giới hạn cgroup điều chỉnh mức dùng tài nguyên. Bài 6.1."],
      ],
      [
        ["A monitor mounts the Docker socket read-only. What risk remains?","Tiến trình giám sát mount socket Docker ở chế độ chỉ đọc. Rủi ro nào vẫn còn?"],
        [["It can send daemon requests","Nó vẫn có thể gửi yêu cầu tới daemon"],["It can only read daemon log files","Nó chỉ đọc được tệp log của daemon"],["It can only inspect its own processes","Nó chỉ xem được tiến trình của mình"],["It can only read the image layers","Nó chỉ đọc được các layer của image"]],
        ["The socket can still carry requests. A read-only mount does not restrict the daemon to read operations. Lesson 6.1.","Socket vẫn truyền được yêu cầu. Mount chỉ đọc không buộc daemon chỉ thực hiện thao tác đọc. Bài 6.1."],
      ],
      [
        ["A user namespace maps container UID 0 to host UID 100000 and each next UID to the next host ID. Which host UID maps to container UID 10002?","User namespace ánh xạ UID 0 trong container sang UID 100000 trên host, các UID sau tăng liên tiếp. UID 10002 trong container ứng với UID nào trên host?"],
        ["110002","100002","10002","110001"],
        ["The mapping adds 100000 + 10002 = 110002. The old UID 10001 mapped to 110001. Lesson 6.2.","Phép ánh xạ cộng 100000 + 10002 = 110002. UID cũ 10001 mới ứng với 110001. Bài 6.2."],
      ],
      [
        ["The Dockerfile changes output ownership. A host bind mount covers output at startup. Which owner matters for writes?","Dockerfile đổi chủ thư mục output. Khi khởi động, bind mount từ host che thư mục này. Quyền ghi phụ thuộc vào chủ nào?"],
        [["The mounted host directory’s owner","Chủ thư mục được mount từ host"],["The image directory’s old owner","Chủ thư mục gốc trong image"],["The account that built the image","Tài khoản đã dựng image"],["The account that pushed the image","Tài khoản đã đẩy image"]],
        ["The mount supplies its own permissions. The image directory is hidden under it. Lesson 6.2.","Thư mục được mount có quyền riêng. Thư mục trong image bị che bên dưới. Bài 6.2."],
      ],
      [
        ["A non-root proxy uses host networking. Ports below 1024 require a capability. Which capability lets it bind directly to port 80?","Proxy chạy bằng user thường trên mạng host. Cổng dưới 1024 cần capability. Quyền nào cho phép bind trực tiếp cổng 80?"],
        ["NET_BIND_SERVICE","NET_RAW","CHOWN",["No capability","Không cần capability"]],
        ["Port 80 is below 1024, so the proxy needs NET_BIND_SERVICE. NET_RAW is for raw network operations. Lesson 6.3.","Cổng 80 thấp hơn 1024 nên proxy cần NET_BIND_SERVICE. NET_RAW dành cho thao tác mạng thô. Bài 6.3."],
      ],
      [
        ["CapEff is 0 but CapPrm contains a bit. What can still happen?","CapEff bằng 0 nhưng CapPrm có một bit bật. Việc gì vẫn có thể xảy ra?"],
        [["The process activates that privilege","Tiến trình kích hoạt quyền đó"],["The process loses its permitted set","Tiến trình mất tập quyền được phép"],["The kernel clears all capability sets","Kernel xoá toàn bộ tập capability"],["The process automatically becomes root","Tiến trình tự động trở thành root"]],
        ["A permitted bit can become effective later. A zero effective mask only describes the current state. Lesson 6.3.","Bit trong tập được phép có thể có hiệu lực về sau. Mặt nạ hiệu lực bằng 0 chỉ mô tả hiện trạng. Bài 6.3."],
      ],
      [
        ["The worker needs write calls but should write only under reports. Which control can match that path on Ubuntu?","Worker cần gọi write nhưng chỉ được ghi trong reports. Trên Ubuntu, lớp nào kiểm được đường dẫn này?"],
        ["AppArmor","seccomp","CPU shares","PID namespace"],
        ["AppArmor can match paths. A seccomp filter cannot reliably enforce that directory rule. Lesson 6.4.","AppArmor có thể kiểm đường dẫn. Bộ lọc seccomp không thể đảm bảo luật theo thư mục này. Bài 6.4."],
      ],
      [
        ["A worker can write reports during normal requests. Its seccomp allowlist includes read, write and close. Shutdown fails on fsync. Which call should you review for addition?","Worker ghi báo cáo bình thường. Danh sách seccomp cho phép read, write và close. Khi tắt, fsync thất bại. Nên xem xét thêm lời gọi nào?"],
        ["fsync","write","close","read"],
        ["The shutdown path uses fsync and the list omits it. Adding write again would leave the missing call blocked. Lesson 6.4.","Lúc tắt, worker dùng fsync nhưng danh sách thiếu lời gọi này. Thêm write lần nữa vẫn để fsync bị chặn. Bài 6.4."],
      ],
      [
        ["A worker uses 480 MiB plus 32 MiB of tmpfs. Both count toward a 512 MiB limit. How much memory remains?","Worker dùng 480 MiB và thêm 32 MiB tmpfs. Cả 2 cùng tính vào giới hạn 512 MiB. Còn dư bao nhiêu?"],
        ["0 MiB","32 MiB","64 MiB","−32 MiB"],
        ["The margin is 512 − 480 − 32 = 0 MiB. The scratch area counts against the same limit. Lesson 6.5.","Phần dư là 512 − 480 − 32 = 0 MiB. Vùng tạm cũng tính vào cùng giới hạn. Bài 6.5."],
      ],
      [
        ["The worker has a read-only root and a tmpfs at /tmp. Where should a final report survive replacement?","Worker có hệ thống tệp gốc chỉ đọc và tmpfs ở /tmp. Lưu báo cáo ở đâu để thay worker vẫn còn?"],
        [["The reports volume at /app/output","Volume reports ở /app/output"],["The temporary directory at /tmp","Thư mục tạm ở /tmp"],["The image layer under /app","Layer image dưới /app"],["The worker’s writable layer","Layer ghi được của worker"]],
        ["The named volume persists separately. A tmpfs loses its files when the mount disappears. Lesson 6.5.","Volume có tên lưu dữ liệu riêng. Tệp trên tmpfs mất khi điểm mount biến mất. Bài 6.5."],
      ],
    ],
  },
  7: {
    lead: ["Trace a request for a LabFlow Secret from the binding to the stored record.","Bạn lần theo yêu cầu đọc Secret của LabFlow từ binding đến bản ghi trong kho."],
    tuKiem: [
      ["I can check effective RBAC grants.","Tôi kiểm được quyền RBAC thực tế."],
      ["I can count completed audit requests.","Tôi đếm được yêu cầu đã hoàn tất trong log."],
      ["I can check an encryption migration.","Tôi kiểm tra được tiến độ chuyển sang mã hoá."],
    ],
    cau: [
      [
        ["A cluster accepts a NetworkPolicy denying database ingress. The network plugin ignores policies and no other filter blocks traffic. Can the thumbnail Pod connect?","Cụm nhận NetworkPolicy chặn kết nối vào cơ sở dữ liệu. Plugin mạng bỏ qua policy và không có bộ lọc khác. Pod tạo ảnh thu nhỏ kết nối được không?"],
        [["Yes, the path stays open","Có, đường kết nối vẫn mở"],["No, the API server blocks it","Không, API server chặn lại"],["No, RBAC blocks the traffic","Không, RBAC chặn lưu lượng"],["Yes, only after a restart","Có, nhưng phải khởi động lại"]],
        ["The plugin must enforce the policy for it to block traffic. Saving the object alone leaves the path open. Lesson 7.1.","Plugin phải thi hành policy thì lưu lượng mới bị chặn. Chỉ lưu đối tượng vẫn để đường kết nối mở. Bài 7.1."],
      ],
      [
        ["The only Role grants get and list on pods and configmaps. Can web-sa get Secrets through that binding?","Role duy nhất cấp get và list trên pods và configmaps. Qua binding đó, web-sa có đọc được Secret bằng get không?"],
        [["No, Secrets are outside the grant","Không, quyền cấp thiếu Secrets"],["Yes, get covers every core resource","Có, get áp dụng mọi tài nguyên core"],["Yes, list includes Secret values","Có, list bao gồm giá trị Secret"],["No, get works only on ConfigMaps","Không, get chỉ dùng cho ConfigMap"]],
        ["The rule names two resources. Sharing an API group does not extend get to Secrets. Lesson 7.1.","Luật nêu rõ 2 tài nguyên. Cùng nhóm API vẫn không mở rộng quyền get sang Secrets. Bài 7.1."],
      ],
      [
        ["A kubelet uses Webhook authorization and readOnlyPort: 0. Which setting still allows anonymous requests to reach authorization?","Kubelet dùng Webhook để phân quyền và đặt readOnlyPort: 0. Cài đặt nào vẫn cho yêu cầu ẩn danh tới bước phân quyền?"],
        ["anonymous.enabled: true","anonymous.enabled: false","readOnlyPort: 0","authorization.mode: Webhook"],
        ["Anonymous authentication assigns an anonymous identity. Webhook authorization then decides what that identity may do. Lesson 7.2.","Xác thực ẩn danh gán danh tính ẩn danh cho yêu cầu. Webhook sau đó quyết định danh tính này được làm gì. Bài 7.2."],
      ],
      [
        ["A kubelet returns an unauthorised response on port 10250 from the Internet. What does that tell you?","Kubelet trả lỗi xác thực trên cổng 10250 từ Internet. Bạn biết được gì?"],
        [["The network path is open","Đường mạng tới dịch vụ đã mở"],["The firewall blocked it","Tường lửa đã chặn kết nối"],["The read-only port is off","Cổng chỉ đọc đã tắt"],["Anonymous calls work","Gọi ẩn danh được phép"]],
        ["The request reached the listener and got a response. A firewall block would prevent that exchange. Lesson 7.2.","Yêu cầu đã tới dịch vụ và nhận phản hồi. Nếu tường lửa chặn kết nối thì trao đổi này đã không diễn ra. Bài 7.2."],
      ],
      [
        ["A RoleBinding in prod refers to a ClusterRole that reads Pods. Where does this binding grant access?","RoleBinding ở prod trỏ tới ClusterRole đọc Pod. Binding này cấp quyền ở đâu?"],
        [["Only in prod","Chỉ trong prod"],["In every namespace","Trong mọi namespace"],["Only in the default namespace","Chỉ trong namespace mặc định"],["Only on cluster-wide resources","Chỉ trên tài nguyên cấp cụm"]],
        ["The binding sets the namespace scope. A ClusterRole reference alone does not make the grant cluster-wide. Lesson 7.3.","Binding giới hạn phạm vi theo namespace. Chỉ tham chiếu ClusterRole chưa đủ để cấp quyền toàn cụm. Bài 7.3."],
      ],
      [
        ["The release account has only a local binding for get pods in prod. A separate binding gives builder get secrets in dev. Can release read Secrets in prod?","Tài khoản release chỉ có binding cấp get pods ở prod. Binding khác cấp get secrets cho builder ở dev. release đọc được Secret ở prod không?"],
        [["No, it only reads Pods","Không, chỉ đọc được Pod"],["Yes, get covers Secrets too","Có, get bao gồm cả Secret"],["Yes, it inherits builder’s grant","Có, nó kế thừa quyền của builder"],["No, prod blocks all reads","Không, prod chặn mọi lượt đọc"]],
        ["The local grant covers Pods only. The other grant names a different identity and namespace. Lesson 7.3.","Quyền tại chỗ chỉ áp dụng cho Pod. Quyền kia dành cho danh tính và namespace khác. Bài 7.3."],
      ],
      [
        ["An audit log shows completed requests a:200, a:200 and b:403. Count each auditID once. How many requests succeeded?","Log audit ghi các yêu cầu hoàn tất a:200, a:200 và b:403. Mỗi auditID chỉ tính 1 lần. Có mấy yêu cầu thành công?"],
        ["1","0","2","3"],
        ["The two entries for a share one ID and status 200. The 403 for b marks a denial. Lesson 7.4.","Hai dòng a có cùng ID và mã 200. Mã 403 của b cho biết yêu cầu bị từ chối. Bài 7.4."],
      ],
      [
        ["Which audit level records who read a Secret but omits both request and response bodies?","Mức audit nào ghi ai đã đọc Secret nhưng bỏ qua nội dung cả yêu cầu lẫn phản hồi?"],
        ["Metadata","None","RequestResponse",["Request","Request"]],
        ["Metadata records the caller and action. Request also stores the request body when present. Lesson 7.4.","Metadata ghi người gọi và hành động. Request còn lưu nội dung yêu cầu nếu có. Bài 7.4."],
      ],
      [
        ["The first provider is KMS. Of 80 old plaintext Secrets, 20 were rewritten and nothing else changed. How many still need rewriting?","Provider đầu là KMS. Trong 80 Secret cũ chưa mã hoá, 20 bản đã được ghi lại và không có thay đổi khác. Còn mấy bản cần ghi lại?"],
        ["60","0","20","80"],
        ["The remaining count is 80 − 20 = 60. Choosing KMS for new writes leaves old records untouched. Lesson 7.5.","Còn 80 − 20 = 60 bản. Chọn KMS cho lượt ghi mới vẫn để nguyên bản ghi cũ. Bài 7.5."],
      ],
      [
        ["The API can read an old Secret with providers [kms, identity]. What proves the stored copy was migrated?","API đọc được Secret cũ với danh sách [kms, identity]. Bằng chứng nào xác nhận bản lưu đã chuyển sang mã hoá?"],
        [["The stored record shows KMS format","Bản lưu có định dạng KMS"],["The API returns the expected value","API trả về giá trị dự kiến"],["The first provider is KMS","Provider đầu là KMS"],["The manifest uses Base64","Manifest dùng Base64"]],
        ["The stored format shows how the record was written. A successful read could use the identity fallback. Lesson 7.5.","Định dạng trong kho cho biết bản ghi được lưu thế nào. Lượt đọc thành công có thể nhờ phương án dự phòng identity. Bài 7.5."],
      ],
    ],
  },
  8: {
    lead: ["Decide where LabFlow should reject a Pod, a connection or a refund.","Bạn xác định LabFlow nên chặn Pod, kết nối hay yêu cầu hoàn tiền ở bước nào."],
    tuKiem: [
      ["I can check all containers in a Pod.","Tôi kiểm được mọi container trong Pod."],
      ["I can trace network allowances.","Tôi lần theo được các luật cho phép kết nối."],
      ["I can separate peer identity from order ownership.","Tôi phân biệt được danh tính bên gọi và quyền sở hữu đơn hàng."],
    ],
    cau: [
      [
        ["Restricted enforcement starts while three old replicas run. What happens to those replicas from the label change alone?","Cụm bắt đầu áp dụng restricted khi 3 replica cũ đang chạy. Chỉ đổi nhãn thì các replica đó thế nào?"],
        [["They keep running","Chúng tiếp tục chạy"],["They restart as non-root","Chúng khởi động lại với user thường"],["They are deleted immediately","Chúng bị xoá ngay lập tức"],["They are rewritten by admission","Chúng được admission sửa cấu hình"]],
        ["Admission checks new Pod requests. Changing a label does not evict running replicas. Lesson 8.1.","Admission kiểm yêu cầu tạo Pod mới. Đổi nhãn không đuổi replica đang chạy. Bài 8.1."],
      ],
      [
        ["A Linux init container runs as non-root, forbids privilege escalation and inherits RuntimeDefault seccomp. It omits capabilities.drop. Which restricted check fails?","Init container Linux chạy bằng user thường, cấm tăng quyền và kế thừa seccomp RuntimeDefault. Nó thiếu capabilities.drop. Phép kiểm restricted nào trượt?"],
        [["drop ALL","drop ALL"],"non-root","escalation","seccomp"],
        ["Restricted requires dropping ALL capabilities for the init container too. The inherited seccomp profile already covers that check. Lesson 8.1.","Restricted đòi bỏ ALL capability cả ở init container. Profile seccomp kế thừa đã đáp ứng phần kiểm seccomp. Bài 8.1."],
      ],
      [
        ["Both ends enforce network rules. Ingress allows database TCP and DNS over UDP and TCP. Egress allows only database TCP and DNS over UDP. How many of these 3 paths work?","Cả 2 đầu đều thi hành luật mạng. Ingress cho phép TCP tới cơ sở dữ liệu và DNS qua UDP lẫn TCP. Egress chỉ cho phép TCP tới cơ sở dữ liệu và DNS qua UDP. Mấy trong 3 đường hoạt động?"],
        ["2","1","3","0"],
        ["The database and UDP DNS pass both checks. TCP DNS lacks egress, so only 2 paths work. Lesson 8.2.","Đường tới cơ sở dữ liệu và DNS qua UDP đều qua cả 2 bước. DNS qua TCP thiếu egress nên chỉ có 2 đường hoạt động. Bài 8.2."],
      ],
      [
        ["A worker may send to the queue but the isolated queue has no matching ingress rule. What is missing?","Worker được phép gửi tới queue nhưng queue bị cô lập và chưa có luật ingress khớp. Cần thêm gì?"],
        [["Queue ingress from the worker","Ingress vào queue từ worker"],["Worker ingress from queue","Ingress vào worker từ queue"],["Queue egress to worker","Egress từ queue tới worker"],["Worker egress to DB","Egress từ worker tới DB"]],
        ["Both ends must allow this connection. An ingress rule on the worker would cover the opposite direction. Lesson 8.2.","Cả 2 đầu phải cho phép kết nối. Luật ingress trên worker áp dụng cho chiều ngược lại. Bài 8.2."],
      ],
      [
        ["The Kyverno expression checks only whether a name ends in :latest. Which image slips through without a tag?","Biểu thức Kyverno chỉ kiểm tên có kết thúc bằng :latest không. Image nào lọt qua dù thiếu tag?"],
        ["registry.example/api","registry.example/api:latest","registry.example/api:stable","registry.example:5000/api:release"],
        ["The bare name lacks the suffix and passes this expression. The stable tag also passes but is explicit. Lesson 8.3.","Tên trần thiếu hậu tố nên qua biểu thức này. Tag stable cũng qua nhưng đã được ghi rõ. Bài 8.3."],
      ],
      [
        ["A policy requires a tag or digest. Why does registry.example:5000/api fail this check?","Policy yêu cầu tag hoặc digest. Vì sao registry.example:5000/api trượt phép kiểm này?"],
        [["The colon marks a registry port","Dấu hai chấm chỉ cổng registry"],["The port acts as a release tag","Cổng được dùng làm tag phát hành"],["The registry is missing a signature","Registry thiếu chữ ký xác minh"],["The image has an untrusted signer","Image do bên không đáng tin ký"]],
        ["The last segment is api with no tag or digest. The colon in the registry address marks a port. Lesson 8.3.","Đoạn cuối là api, thiếu cả tag lẫn digest. Dấu hai chấm ở địa chỉ registry chỉ cổng. Bài 8.3."],
      ],
      [
        ["Gatekeeper checks Pods in labflow for a nonempty team label. In that namespace api and demo lack it, jobs has an empty value and web has team=api. How many violate the rule?","Gatekeeper kiểm nhãn team khác rỗng trên Pod trong labflow. Ở đó api và demo thiếu nhãn, jobs có giá trị rỗng, web có team=api. Mấy Pod vi phạm?"],
        ["3","1","2","4"],
        ["Both missing labels and the empty value fail, giving 2 + 1 = 3. Counting missing labels alone misses jobs. Lesson 8.4.","Hai nhãn thiếu và 1 giá trị rỗng đều trượt, tổng cộng 2 + 1 = 3. Chỉ đếm nhãn thiếu sẽ bỏ sót jobs. Bài 8.4."],
      ],
      [
        ["A Gatekeeper rule checks each Pod in labflow for a nonempty team label. The Deployment has team=api but its Pod template has no labels. What does the rule report?","Gatekeeper kiểm nhãn team khác rỗng trên từng Pod ở labflow. Deployment có team=api nhưng mẫu Pod thiếu nhãn. Luật báo gì?"],
        [["The Pod lacks team","Pod thiếu nhãn team"],["The Pod inherits team","Pod kế thừa nhãn team"],["The Pod is outside the rule","Pod nằm ngoài phạm vi luật"],["The Pod gets a default team","Pod được gán team mặc định"]],
        ["The constraint checks the Pod’s own metadata. A Deployment label alone does not fill the Pod template. Lesson 8.4.","Constraint kiểm metadata của chính Pod. Nhãn trên Deployment chưa đủ để điền vào mẫu Pod. Bài 8.4."],
      ],
      [
        ["The payment service accepts POST /refunds only from the API over mTLS. It also checks order ownership. The API meets the first conditions but the order belongs to someone else. Which check fails?","Dịch vụ thanh toán chỉ nhận POST /refunds từ API qua mTLS và còn kiểm chủ đơn. API đạt các điều kiện đầu nhưng đơn thuộc người khác. Bước nào trượt?"],
        [["The order ownership check","Kiểm tra chủ đơn hàng"],["The mutual certificate check","Kiểm tra chứng chỉ hai chiều"],["The service identity check","Kiểm tra danh tính dịch vụ"],["The HTTP method and path check","Kiểm tra phương thức và đường dẫn HTTP"]],
        ["Transport and the service rule pass. Only the application checks who owns the order. Lesson 8.5.","Kết nối và luật dịch vụ đều đạt. Chỉ ứng dụng mới kiểm tra ai sở hữu đơn. Bài 8.5."],
      ],
      [
        ["Each proxy uses 35 MB. What extra memory do 20 replicas with one proxy each need?","Mỗi proxy dùng 35 MB. Với 20 replica, mỗi replica có 1 proxy, cần thêm bao nhiêu bộ nhớ?"],
        ["700 MB","350 MB","70 MB","35 MB"],
        ["The total is 20 × 35 = 700 MB. The 35 MB measurement covers only one proxy. Lesson 8.5.","Tổng là 20 × 35 = 700 MB. Số đo 35 MB chỉ tính cho 1 proxy. Bài 8.5."],
      ],
    ],
  },
  9: {
    lead: ["Follow a shell alert from the kernel to the incident handover.","Bạn theo dõi cảnh báo shell từ kernel đến lúc bàn giao sự cố."],
    tuKiem: [
      ["I can interpret a Falco match.","Tôi đọc được kết quả khớp luật Falco."],
      ["I can trace grouped alerts.","Tôi lần theo được cảnh báo đã gom nhóm."],
      ["I can check an evidence inventory.","Tôi kiểm được danh sách bằng chứng."],
    ],
    cau: [
      [
        ["A Falco rule requires bash in labflow-api and evt.rawres = 0 on execve. The call fails with a negative result. What happens?","Luật Falco đòi bash trong labflow-api và evt.rawres = 0 khi gọi execve. Lời gọi thất bại với kết quả âm. Chuyện gì xảy ra?"],
        [["It skips the failed execution","Luật bỏ qua lần chạy thất bại"],["It raises a shell warning","Luật phát cảnh báo shell"],["It blocks the next attempt","Luật chặn lần chạy tiếp theo"],["It sends a critical alert","Luật gửi cảnh báo critical"]],
        ["The rule requires a successful result of 0. Matching the name alone is insufficient. Lesson 9.1.","Luật đòi kết quả thành công bằng 0. Chỉ khớp tên tiến trình thì chưa đủ. Bài 9.1."],
      ],
      [
        ["Falco alerts on successful shell starts in the API only. Of 4 starts there, 1 fails. Another shell starts in maintenance. How many alerts fire?","Falco chỉ báo shell khởi động thành công trong API. Trong 4 lần thử ở đó có 1 lần thất bại. Một shell khác chạy trong maintenance. Có mấy cảnh báo?"],
        ["3","1","2","4"],
        ["The API has 4 − 1 = 3 successful starts. The maintenance shell is outside the rule’s scope. Lesson 9.1.","API có 4 − 1 = 3 lần khởi động thành công. Shell trong maintenance nằm ngoài phạm vi luật. Bài 9.1."],
      ],
      [
        ["Chat sends one notification per workload for warnings grouped within 300 seconds. In 1 minute, api raises 2 warnings and worker raises 1. How many notifications go out?","Chat gửi 1 thông báo cho mỗi workload khi gom cảnh báo trong 300 giây. Trong 1 phút, api có 2 cảnh báo và worker có 1. Mấy thông báo được gửi?"],
        ["2","1","3","4"],
        ["The two API warnings share a group. The worker opens a separate group, giving 2 notifications. Lesson 9.2.","Hai cảnh báo API chung nhóm. Worker mở nhóm riêng nên có 2 thông báo. Bài 9.2."],
      ],
      [
        ["The team archives every Falco event and groups repeats only in chat. Four events produce 2 chat messages. How many records go to the archive?","Đội lưu mọi sự kiện Falco và chỉ gom sự kiện lặp trong chat. Có 4 sự kiện tạo ra 2 tin nhắn. Kho nhận mấy bản ghi?"],
        ["4","1","2","3"],
        ["The archive count uses the entire event list. Grouping reduces chat messages only. Lesson 9.2.","Số bản ghi tính trên toàn bộ danh sách sự kiện. Việc gom nhóm chỉ giảm tin nhắn chat. Bài 9.2."],
      ],
      [
        ["A webhook returns success. What should you check to confirm the event is searchable?","Webhook báo thành công. Cần kiểm gì để xác nhận có thể tìm lại sự kiện?"],
        [["Find the event in the SIEM index","Tìm sự kiện trong chỉ mục SIEM"],["Check the webhook status again","Kiểm lại trạng thái webhook"],["Count chat notifications","Đếm thông báo trong chat"],["Check the original priority","Kiểm mức ưu tiên ban đầu"]],
        ["The search verifies indexing. A successful response only confirms an earlier delivery step. Lesson 9.2.","Tìm kiếm xác nhận sự kiện đã được lập chỉ mục. Phản hồi thành công chỉ xác nhận một bước chuyển trước đó. Bài 9.2."],
      ],
      [
        ["A rule matches 25 operations and 2 need investigation. All others are legitimate. How many legitimate actions could automatic termination interrupt?","Luật khớp 25 thao tác, trong đó 2 cần điều tra. Các thao tác còn lại đều hợp lệ. Tự động dừng tiến trình có thể làm gián đoạn mấy thao tác hợp lệ?"],
        ["23","2","25","27"],
        ["The count is 25 − 2 = 23. Using all 25 would include the two uncertain cases. Lesson 9.3.","Số thao tác là 25 − 2 = 23. Tính cả 25 sẽ bao gồm 2 trường hợp chưa rõ. Bài 9.3."],
      ],
      [
        ["A process disappears after a Tetragon observation. What would show that the operation was blocked?","Tiến trình biến mất sau khi Tetragon quan sát. Bằng chứng nào cho thấy thao tác đã bị chặn?"],
        [["A confirmed operation denial","Xác nhận thao tác bị từ chối"],["A process start event","Sự kiện tiến trình bắt đầu"],["A process exit record","Bản ghi tiến trình đã thoát"],["A match on the name alone","Kết quả chỉ khớp tên tiến trình"]],
        ["Check the operation’s result. A process can exit after completing its work. Lesson 9.3.","Cần kiểm kết quả thao tác. Tiến trình có thể thoát sau khi đã làm xong việc. Bài 9.3."],
      ],
      [
        ["The team exports a container with uploads on a volume. What needs a separate capture?","Đội export container có tệp tải lên nằm trên volume. Cần thu thập riêng phần nào?"],
        [["The mounted uploads","Tệp tải lên trên volume"],["The container root filesystem","Hệ thống tệp gốc của container"],["The files in the image layers","Tệp trong các layer của image"],["The changes in the writable layer","Thay đổi trong layer ghi được"]],
        ["Docker export excludes mounted volume data. The filesystem archive covers the container’s own files. Lesson 9.4.","Docker export bỏ qua dữ liệu volume đã mount. Bản lưu hệ thống tệp chứa các tệp riêng của container. Bài 9.4."],
      ],
      [
        ["A Docker export captures the container filesystem. Which evidence of a running process could disappear on restart and needs separate collection?","Docker export lưu hệ thống tệp container. Bằng chứng nào về tiến trình đang chạy có thể mất khi khởi động lại và cần thu riêng?"],
        [["Process memory","Bộ nhớ tiến trình"],["The image configuration","Cấu hình image"],["The filesystem archive","Bản lưu hệ thống tệp"],["The registry manifest","Manifest của registry"]],
        ["Memory can hold volatile process state. The filesystem export captures files rather than that running state. Lesson 9.4.","Bộ nhớ có thể chứa trạng thái tiến trình dễ mất. Bản export chỉ ghi hệ thống tệp, còn trạng thái đang chạy cần thu riêng. Bài 9.4."],
      ],
      [
        ["A suspect replica is still serving users. What limits harm while preserving its running state?","Một replica đáng ngờ vẫn đang phục vụ người dùng. Làm gì để hạn chế thiệt hại và giữ trạng thái đang chạy?"],
        [["Isolate its network access","Cô lập kết nối mạng của replica"],["Restart the affected container","Khởi động lại container bị ảnh hưởng"],["Delete the replica and let it return","Xoá replica rồi để hệ thống tạo lại"],["Replace the image on the same Pod","Thay image ngay trên Pod đó"]],
        ["Network isolation can preserve volatile evidence. Restarting can lose open connections and process state. Lesson 9.4.","Cô lập mạng giúp giữ bằng chứng dễ mất. Khởi động lại có thể làm mất kết nối đang mở và trạng thái tiến trình. Bài 9.4."],
      ],
    ],
  },
  10: {
    lead: ["Review LabFlow’s audit reports and decide what evidence is still missing.","Bạn rà báo cáo kiểm toán LabFlow để xác định còn thiếu bằng chứng nào."],
    tuKiem: [
      ["I can calculate audit storage needs.","Tôi tính được dung lượng lưu log kiểm toán."],
      ["I can compare two scans by control.","Tôi so sánh được 2 lượt quét theo từng mục kiểm tra."],
      ["I can check a deployment plan before release.","Tôi kiểm được kế hoạch triển khai trước khi phát hành."],
    ],
    cau: [
      [
        ["Five days of logs use 80 MB each and two peak days use 240 MB each. What is the total before overhead?","Log của 5 ngày thường dùng 80 MB mỗi ngày và 2 ngày cao điểm dùng 240 MB mỗi ngày. Tổng trước khi tính phần phụ trội là bao nhiêu?"],
        ["880 MB","560 MB","720 MB","1 680 MB"],
        ["The total is 5 × 80 + 2 × 240 = 880 MB. Using the regular rate all week gives only 560 MB. Lesson 10.1.","Tổng là 5 × 80 + 2 × 240 = 880 MB. Nếu tính cả tuần theo ngày thường thì chỉ được 560 MB. Bài 10.1."],
      ],
      [
        ["Deferred checks come up for review on or after their due date. Audit is due on day 14, daemon on day 20 and worker on day 21. Which are due on day 20?","Mục hoãn cần xem lại từ ngày đến hạn. Audit hạn ngày 14, daemon ngày 20, worker ngày 21. Đến ngày 20 cần xem mục nào?"],
        [["audit and daemon","audit và daemon"],["audit and worker","audit và worker"],["daemon and worker","daemon và worker"],["audit, daemon and worker","audit, daemon và worker"]],
        ["Audit is overdue and daemon is due today. Worker still has one day left. Lesson 10.1.","Audit đã quá hạn và daemon đến hạn hôm nay. Worker còn 1 ngày. Bài 10.1."],
      ],
      [
        ["Which report would you open first for an Ubuntu login warning?","Để xem cảnh báo đăng nhập Ubuntu, bạn mở báo cáo nào trước?"],
        ["Lynis","kube-bench","Docker Bench for Security",["Cloud posture report","Báo cáo cấu hình cloud"]],
        ["Lynis covers operating system authentication. Docker Bench focuses on Docker settings. Lesson 10.2.","Lynis kiểm xác thực của hệ điều hành. Docker Bench tập trung vào cấu hình Docker. Bài 10.2."],
      ],
      [
        ["Two reports list the same checks. Socket changes from FAIL to PASS, DNS from PASS to WARN and audit stays FAIL. How many statuses changed?","Hai báo cáo có cùng các mục kiểm tra. Socket đổi từ FAIL sang PASS, DNS từ PASS sang WARN và audit vẫn FAIL. Mấy trạng thái đã đổi?"],
        ["2","1","3","4"],
        ["Socket and DNS changed. Audit remains a failure and adds no change. Lesson 10.2.","Socket và DNS đổi trạng thái. Audit vẫn lỗi nên không tính là thay đổi. Bài 10.2."],
      ],
      [
        ["A managed cluster’s worker report passes. What evidence is missing for the API server?","Báo cáo worker của cụm được quản lý đã đạt. Còn thiếu bằng chứng nào cho API server?"],
        [["The provider’s control plane evidence","Bằng chứng control plane từ nhà cung cấp"],["Another scan of the same worker","Lượt quét lại trên cùng worker node"],["The Docker host’s login rules","Luật đăng nhập trên máy Docker"],["The image package list","Danh sách gói trong image"]],
        ["The provider controls the API server. Repeating the local worker scan still checks the worker alone. Lesson 10.2.","Nhà cung cấp quản lý API server. Quét lại worker tại chỗ vẫn chỉ kiểm được worker. Bài 10.2."],
      ],
      [
        ["The inventory lists a private uploads bucket. A scan skipped its region. What can the report establish about this bucket’s actual access?","Kiểm kê ghi bucket uploads phải riêng tư. Lượt quét bỏ qua vùng chứa bucket. Báo cáo xác nhận được gì về quyền truy cập thực tế?"],
        [["Access remains unverified","Quyền truy cập chưa được xác minh"],["Private access was confirmed","Đã xác nhận chỉ truy cập riêng tư"],["Public access was detected","Đã phát hiện truy cập công khai"],["The bucket was deleted","Bucket đã bị xoá"]],
        ["The scan has no observation for that region. The inventory describes the intended setting only. Lesson 10.3.","Lượt quét thiếu dữ liệu ở vùng này. Bản kiểm kê chỉ mô tả cấu hình mong muốn. Bài 10.3."],
      ],
      [
        ["An archive is public and GuardDuty reports unusual activity. What could confirm a specific file read?","Kho lưu trữ đang công khai và GuardDuty báo hoạt động lạ. Dựa vào đâu để xác nhận một tệp cụ thể đã được đọc?"],
        [["An activity record for that object","Bản ghi hoạt động của object đó"],["The public access setting","Cài đặt truy cập công khai"],["A configuration dashboard","Bảng tổng hợp lỗi cấu hình"],["The number of regions scanned","Số vùng cloud đã quét"]],
        ["A relevant activity record can show a read. Public access only establishes that a read was possible. Lesson 10.3.","Bản ghi hoạt động phù hợp có thể cho thấy lượt đọc. Quyền công khai chỉ cho biết lượt đọc có thể xảy ra. Bài 10.3."],
      ],
      [
        ["The release gate requires token: false and archive: private. Live has a private archive but omits token. Which condition fails?","Cổng duyệt yêu cầu token: false và archive: private. Live có kho riêng tư nhưng thiếu token. Điều kiện nào trượt?"],
        [["Token only","Chỉ token"],["Archive only","Chỉ archive"],["Both conditions","Cả 2 điều kiện"],["Neither condition","Không điều kiện nào"]],
        ["The gate needs explicit false for token. The private archive passes its own test. Lesson 10.4.","Gate đòi token ghi rõ false. Kho riêng tư đã qua phép kiểm riêng. Bài 10.4."],
      ],
      [
        ["A shared Terraform default changes. Which evidence shows the proposed effect on live resources?","Giá trị mặc định chung của Terraform thay đổi. Bằng chứng nào cho biết tác động dự kiến lên tài nguyên live?"],
        [["The plan for the live environment","Plan của môi trường live"],["The plan for the test environment","Plan của môi trường test"],["The old report for the live account","Báo cáo cũ của tài khoản live"],["The module’s default value alone","Chỉ giá trị mặc định của module"]],
        ["The live plan includes that environment’s inputs. Test can use different values. Lesson 10.4.","Plan của live tính cả đầu vào riêng của môi trường đó. Test có thể dùng giá trị khác. Bài 10.4."],
      ],
      [
        ["A chart passes review but admission can modify the Pod. Where do you verify the final settings?","Chart đã qua duyệt nhưng admission có thể sửa Pod. Kiểm cấu hình cuối ở đâu?"],
        [["The admitted Pod in the cluster","Pod đã được nhận vào cụm"],["The chart’s original template","Mẫu ban đầu của chart"],["The rendered chart report","Báo cáo chart đã render"],["The original values file","Tệp giá trị ban đầu"]],
        ["The live Pod reflects admission changes. Even the rendered chart predates those changes. Lesson 10.4.","Pod trong cụm phản ánh thay đổi lúc admission. Ngay cả chart đã render cũng có trước những thay đổi đó. Bài 10.4."],
      ],
    ],
  },
  11: {
    lead: ["Use the project records to defend a LabFlow release decision.","Bạn dùng hồ sơ dự án để giải thích quyết định phát hành LabFlow."],
    tuKiem: [
      ["I can find an inventory gap.","Tôi tìm được mục còn thiếu trong kiểm kê."],
      ["I can design a test for a security change.","Tôi thiết kế được phép thử cho thay đổi bảo mật."],
      ["I can explain a score alongside coverage.","Tôi giải thích được điểm số cùng độ bao phủ."],
    ],
    cau: [
      [
        ["The booking diagram shows the customer, proxy, API and database. Which path still needs a separate review?","Sơ đồ đặt phòng có khách hàng, proxy, API và cơ sở dữ liệu. Đường nào còn cần rà riêng?"],
        [["The administrator’s maintenance route","Đường quản trị viên dùng để bảo trì"],["The customer’s request to the proxy","Đường khách gửi yêu cầu tới proxy"],["The proxy’s request to the booking API","Đường proxy gửi yêu cầu tới API đặt phòng"],["The API’s connection to the database","Đường API kết nối cơ sở dữ liệu"]],
        ["Maintenance crosses its own trust boundary. The customer route already covers the proxy and API. Lesson 11.1.","Đường bảo trì có ranh giới tin cậy riêng. Luồng khách hàng đã bao gồm proxy và API. Bài 11.1."],
      ],
      [
        ["The inventory must cover the proxy, API and database. It lists the API once and the proxy twice. Which service is missing?","Bản kiểm kê phải có proxy, API và cơ sở dữ liệu. Danh sách ghi API 1 lần và proxy 2 lần. Thiếu dịch vụ nào?"],
        [["Database","Cơ sở dữ liệu"],"Proxy","API",["No service","Không thiếu"]],
        ["Two proxy rows still cover one service. The database has no row. Lesson 11.1.","Hai dòng proxy vẫn chỉ bao quát 1 dịch vụ. Cơ sở dữ liệu chưa có dòng nào. Bài 11.1."],
      ],
      [
        ["After a Compose change, the database accepts connections. What would prove a booking survived restart?","Sau khi sửa Compose, cơ sở dữ liệu nhận kết nối. Điều gì chứng minh bản đặt phòng còn sau khi khởi động lại?"],
        [["Read the booking saved before restart","Đọc lại bản đặt phòng đã ghi trước khi khởi động lại"],["Open a new connection after the restart","Mở kết nối mới sau khi khởi động lại"],["Insert a new booking after the restart","Thêm bản đặt phòng mới sau khi khởi động lại"],["Check that the database container starts","Kiểm tra container cơ sở dữ liệu khởi động được"]],
        ["Reading the earlier record tests persistence. A new connection checks availability only. Lesson 11.2.","Đọc lại bản ghi cũ kiểm được tính bền vững. Kết nối mới chỉ kiểm tra dịch vụ có sẵn sàng hay không. Bài 11.2."],
      ],
      [
        ["A Compose change requires a test reference for each service. The API and proxy have references, but the database field contains only spaces. Which service lacks evidence?","Mỗi dịch vụ đổi cấu hình Compose cần dẫn tới phép thử. API và proxy có tham chiếu, còn trường của cơ sở dữ liệu chỉ chứa dấu cách. Dịch vụ nào thiếu bằng chứng?"],
        [["Database","Cơ sở dữ liệu"],"Proxy","API",["All three","Cả 3 dịch vụ"]],
        ["Spaces identify no test. The API and proxy each have a reference. Lesson 11.2.","Dấu cách không chỉ ra phép thử nào. API và proxy đều có tham chiếu. Bài 11.2."],
      ],
      [
        ["The origin accepts a global Cloudflare client certificate. What gives stronger evidence for LabFlow’s own zone?","Máy chủ gốc chấp nhận chứng chỉ client chung của Cloudflare. Bằng chứng nào cụ thể hơn cho zone riêng của LabFlow?"],
        [["A dedicated certificate for that zone","Chứng chỉ riêng cho zone đó"],["A list of all Cloudflare IP ranges","Danh sách mọi dải IP của Cloudflare"],["The browser’s edge certificate","Chứng chỉ phía biên mà trình duyệt thấy"],["The shared global certificate","Chứng chỉ client dùng chung toàn hệ thống"]],
        ["A dedicated certificate identifies the zone. The global one is shared across Cloudflare accounts. Lesson 11.3.","Chứng chỉ riêng giúp nhận diện zone. Chứng chỉ toàn cục được dùng chung giữa các tài khoản Cloudflare. Bài 11.3."],
      ],
      [
        ["A private attachment should reject anonymous reads and allow an authorised download. Both tests return the file. Which result contradicts the plan?","Tệp đính kèm riêng tư phải chặn lượt đọc ẩn danh và cho phép tải xuống hợp lệ. Cả 2 phép thử đều trả tệp. Kết quả nào trái kế hoạch?"],
        [["The anonymous read","Lượt đọc ẩn danh"],["The authorised download","Lượt tải có quyền"],["Both download tests","Cả 2 phép thử tải xuống"],["Neither download test","Không phép thử nào"]],
        ["The anonymous request should have failed. The authorised download matches the expected result. Lesson 11.3.","Yêu cầu ẩn danh lẽ ra phải bị chặn. Lượt tải có quyền đúng như dự kiến. Bài 11.3."],
      ],
      [
        ["The worker must reach the schedule service and be blocked from the database. The team tested only the blocked database path. Which test is missing?","Worker phải tới được dịch vụ lịch và bị chặn khi truy cập cơ sở dữ liệu. Đội chỉ thử đường bị chặn tới cơ sở dữ liệu. Thiếu phép thử nào?"],
        [["A successful schedule request","Lấy lịch thành công"],["A denied database request","Bị từ chối khi gọi cơ sở dữ liệu"],["A denied schedule request","Bị từ chối khi lấy lịch"],["A successful database request","Gọi cơ sở dữ liệu thành công"]],
        ["A successful schedule request checks required connectivity. A database denial alone could also occur during an outage. Lesson 11.4.","Yêu cầu lấy lịch thành công xác nhận đường kết nối cần thiết. Chỉ thấy cơ sở dữ liệu từ chối thì vẫn có thể do sự cố mạng. Bài 11.4."],
      ],
      [
        ["The worker cannot reach a forbidden service. What helps show isolation caused the failure?","Worker không tới được dịch vụ bị cấm. Điều gì giúp xác định lỗi do chính sách cô lập?"],
        [["A working comparison connection","Một kết nối đối chứng hoạt động"],["A repeat failure on the same route","Lần thất bại thứ 2 trên cùng đường"],["A saved policy object in the cluster","Đối tượng policy đã lưu trong cụm"],["A successful scan of the worker image","Lượt quét image worker thành công"]],
        ["A working comparison helps rule out an outage. A saved policy alone does not prove enforcement. Lesson 11.4.","Kết nối đối chứng hoạt động giúp loại trừ khả năng dịch vụ bị lỗi. Chỉ lưu policy chưa chứng minh luật đang được thi hành. Bài 11.4."],
      ],
      [
        ["Of 10 expected checks, 8 have results and 6 of those pass. What is the pass rate among recorded results and the coverage?","Trong 10 mục dự kiến, 8 mục có kết quả và 6 mục đạt. Tỷ lệ đạt trên số đã ghi nhận và độ bao phủ là bao nhiêu?"],
        [["75% with coverage 8/10","75 % với độ bao phủ 8/10"],["60 % with coverage 8/10","60 % với độ bao phủ 8/10"],["75 % with coverage 6/10","75 % với độ bao phủ 6/10"],["100 % with coverage 6/10","100 % với độ bao phủ 6/10"]],
        ["The pass rate is 6 ÷ 8 = 75 %. Coverage uses the 8 recorded checks out of 10 expected. Lesson 11.5.","Tỷ lệ đạt là 6 ÷ 8 = 75 %. Độ bao phủ tính 8 mục đã ghi nhận trên 10 mục dự kiến. Bài 11.5."],
      ],
      [
        ["The scanner changed its rules between reports. How should you compare the results?","Máy quét đổi luật giữa 2 báo cáo. Nên so sánh kết quả thế nào?"],
        [["Compare checks with the same meaning","So các mục kiểm tra còn cùng ý nghĩa"],["Compare the overall scores directly","So trực tiếp điểm tổng của 2 báo cáo"],["Count missing checks as new passes","Tính mục biến mất là mục mới đạt"],["Treat every new check as an old failure","Xem mọi mục mới là lỗi từ trước"]],
        ["Comparable rules support a trend. Overall scores can change just because the checks changed. Lesson 11.5.","Những luật còn tương đương cho phép theo dõi xu hướng. Điểm tổng có thể đổi chỉ vì danh sách kiểm tra đã khác. Bài 11.5."],
      ],
    ],
  },
  12: {
    lead: ["Practise answering LabFlow questions with evidence you can actually show.","Bạn luyện trả lời câu hỏi về LabFlow bằng bằng chứng mình có thể đưa ra."],
    tuKiem: [
      ["I can check a practice grant in the right namespace.","Tôi kiểm được quyền trong đúng namespace khi luyện tập."],
      ["I can identify evidence for an object read.","Tôi xác định được bằng chứng cho lượt đọc object."],
      ["I can describe the limits of a local drill.","Tôi nói rõ được giới hạn của bài tập cục bộ."],
    ],
    cau: [
      [
        ["A practice Pod is named reminders and has serviceAccountName worker. Which identity should you check for its API calls?","Pod thực hành tên reminders và có serviceAccountName worker. Cần kiểm danh tính nào khi Pod gọi API?"],
        ["worker","reminders","release","test"],
        ["The service account supplies the Pod identity. reminders is the object name. Lesson 12.1.","Tài khoản dịch vụ cấp danh tính cho Pod. reminders là tên đối tượng. Bài 12.1."],
      ],
      [
        ["The release job needs update in test and the worker only needs read. Both have update there. Which grant should you remove?","Job phát hành cần update ở test, còn worker chỉ cần read. Cả 2 đều có update ở đó. Nên bỏ quyền nào?"],
        [["Worker’s update in test","Quyền update của worker ở test"],["Release’s update in test","Quyền update của release ở test"],["Both update grants in test","Cả 2 quyền update ở test"],["Worker’s read in test","Quyền read của worker ở test"]],
        ["Removing the worker’s update grant preserves the release job’s required access. Removing both would break the release. Lesson 12.1.","Bỏ quyền update của worker vẫn giữ quyền cần thiết cho job phát hành. Bỏ cả 2 sẽ làm gián đoạn phát hành. Bài 12.1."],
      ],
      [
        ["The practice session has 120 minutes for 20 tasks. With an equal split, how much time is available per task?","Buổi luyện tập có 120 phút cho 20 bài. Chia đều thì mỗi bài có bao lâu?"],
        [["6 min","6 phút"],["8 min","8 phút"],["10 min","10 phút"],["12 min","12 phút"]],
        ["The average is 120 ÷ 20 = 6 minutes. Eight minutes would fit only 15 tasks. Lesson 12.1.","Trung bình là 120 ÷ 20 = 6 phút. Mỗi bài 8 phút thì chỉ đủ làm 15 bài. Bài 12.1."],
      ],
      [
        ["An S3 archive uses SSE-KMS. A job may decrypt with the key but lacks GetObject on the file. Which permission is missing?","Kho S3 dùng SSE-KMS. Job được giải mã bằng khoá nhưng thiếu GetObject trên tệp. Còn thiếu quyền gì?"],
        [["Object read access","Quyền đọc object"],["Key decryption access","Quyền giải mã bằng khoá"],["Bucket listing access","Quyền liệt kê bucket"],["Key administration access","Quyền quản trị khoá"]],
        ["The job needs permission to read the object as well as to decrypt. Key access alone cannot authorise the download. Lesson 12.2.","Job cần quyền đọc object bên cạnh quyền giải mã. Chỉ có quyền dùng khoá chưa đủ để tải tệp. Bài 12.2."],
      ],
      [
        ["Three jobs can read and decrypt an archive. Only restore and review have successful object read events. How many jobs have evidence of a read?","Ba job có quyền đọc và giải mã kho lưu trữ. Chỉ restore và review có sự kiện đọc object thành công. Mấy job có bằng chứng đã đọc?"],
        ["2","0","1","3"],
        ["The two recorded jobs have evidence. Permission alone leaves the third job’s activity unknown. Lesson 12.2.","Hai job có bản ghi đã có bằng chứng. Chỉ có quyền thì chưa biết job thứ 3 đã làm gì. Bài 12.2."],
      ],
      [
        ["A KMS event identifies only the bucket because S3 uses a Bucket Key. What could identify a particular file read?","Sự kiện KMS chỉ nêu bucket vì S3 dùng Bucket Key. Bằng chứng nào xác định được lượt đọc một tệp cụ thể?"],
        [["A successful object data event","Sự kiện dữ liệu đọc object thành công"],["The role assumption record alone","Chỉ bản ghi nhận vai trò"],["Another bucket-level KMS event","Một sự kiện KMS khác ở cấp bucket"],["The bucket’s encryption configuration","Cấu hình mã hoá của bucket"]],
        ["An object event can name the file and caller. A bucket-level key can serve several reads. Lesson 12.2.","Sự kiện object có thể nêu tệp và người gọi. Khoá cấp bucket có thể phục vụ nhiều lượt đọc. Bài 12.2."],
      ],
      [
        ["A role can list the encrypted archive. What should you check before granting key administration?","Role liệt kê được kho đã mã hoá. Trước khi cấp quyền quản trị khoá, bạn cần kiểm gì?"],
        [["Object read and key decryption rights","Quyền đọc object và giải mã bằng khoá"],["Bucket listing and key deletion rights","Quyền liệt kê bucket và xoá khoá"],["The role’s ability to edit key policies","Khả năng sửa chính sách khoá của role"],["The job’s ability to change bucket settings","Khả năng đổi cấu hình bucket của job"]],
        ["The download needs storage and key authorisation. Listing alone says little about either read decision. Lesson 12.2.","Lượt tải xuống cần quyền ở cả kho và khoá. Chỉ liệt kê được bucket chưa chứng minh đủ quyền đọc. Bài 12.2."],
      ],
      [
        ["You reviewed a policy file locally. Which interview claim fits that evidence?","Bạn đã rà tệp policy trên máy cá nhân. Phát biểu nào trong phỏng vấn phù hợp với bằng chứng đó?"],
        [["I reviewed the rule in the file","Tôi đã rà luật trong tệp"],["I tested cluster admission","Tôi đã thử admission trên cụm"],["I blocked a deployment","Tôi đã chặn một lần deploy"],["I confirmed a Pod denial","Tôi đã xác nhận Pod bị từ chối"]],
        ["The file supports a claim about review. Verifying admission requires a test on the target system. Lesson 12.3.","Tệp là bằng chứng cho việc rà luật. Muốn xác minh admission cần thử trên hệ thống đích. Bài 12.3."],
      ],
      [
        ["A candidate claims a cluster rejected an unsigned image. They have only the policy file. What evidence would support the claim?","Ứng viên nói cụm đã từ chối image chưa ký. Họ chỉ có tệp policy. Bằng chứng nào củng cố được lời kể?"],
        [["A recorded admission denial","Bản ghi admission từ chối"],["The original policy file","Tệp policy ban đầu"],["The image’s package list","Danh sách gói trong image"],["A successful image build","Lượt dựng image thành công"]],
        ["An admission result shows the cluster’s decision. The file alone only describes the intended rule. Lesson 12.3.","Kết quả admission cho thấy quyết định của cụm. Tệp chỉ mô tả luật dự kiến. Bài 12.3."],
      ],
      [
        ["The interviewer asks about isolation for untrusted submissions. Which difference matters between ordinary containers and VMs?","Người phỏng vấn hỏi về cô lập bài nộp chưa tin cậy. Điểm khác biệt nào giữa container thông thường và VM đáng chú ý?"],
        [["Containers share the host kernel","Container dùng chung kernel của host"],["Containers boot a guest kernel","Container khởi động kernel khách riêng"],["VMs share the host PID view","VM dùng chung namespace tiến trình của host"],["VMs run as isolated processes","VM chạy như tiến trình cô lập"]],
        ["Ordinary containers rely on the host kernel. A VM normally boots its own guest kernel. Lesson 12.3.","Container thông thường dựa vào kernel của host. VM thường khởi động kernel khách riêng. Bài 12.3."],
      ],
    ],
  },
};
