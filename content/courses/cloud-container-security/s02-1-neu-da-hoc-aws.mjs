import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["A LabFlow developer can read a course illustration from her workstation, but the same request fails in the publishing job. Both requests use the same application code. The difference is who makes the request and which permissions apply to that session. In ten minutes you’ll recover the IAM concepts needed to follow that decision, then test the distinction locally.", "Một bạn phát triển LabFlow đọc được hình minh hoạ khoá học trên máy làm việc, nhưng cùng yêu cầu ấy lại thất bại trong tác vụ xuất bản. Hai bên dùng cùng mã ứng dụng. Điểm khác nằm ở người gửi yêu cầu và quyền áp cho phiên đó. Trong mười phút, bạn ôn lại phần IAM cần để lần theo quyết định rồi tự kiểm tra trên máy."],
  noiDung: [
    h("Who is wearing the badge?", "Ai đang đeo thẻ?"),
    p("When a new developer joins LabFlow, how do you give her the same read access as her colleagues? In AWS Identity and Access Management (IAM), you can place her lasting user identity in a group and manage the shared permissions there. An IAM user can have a password or an access key, while the root account is the owner’s master key reserved for exceptional tasks.", "Khi có bạn mới vào LabFlow, làm sao cấp quyền đọc giống đồng nghiệp? Trong AWS Identity and Access Management (IAM), bạn có thể đưa danh tính lâu dài của bạn ấy vào nhóm rồi quản lý quyền chung tại đó. IAM user có thể có mật khẩu hay khoá truy cập, còn tài khoản root giống chìa khoá tổng của chủ nhà, chỉ dùng cho việc đặc biệt."),
    p("A role is closer to a duty badge that someone can borrow. The role persists, while the credentials issued for a session expire. A virtual machine can use an attached role and a developer can sign in through a company identity provider to obtain a temporary session. Neither needs a permanent key in the project.", "Role gần với chiếc thẻ trực mà người khác có thể mượn. Vai trò tồn tại lâu dài, còn thông tin xác thực cấp cho phiên sẽ hết hạn. Máy ảo có thể dùng vai trò gắn sẵn và lập trình viên có thể đăng nhập qua nhà cung cấp danh tính của công ty để nhận phiên tạm. Cả hai đều không cần khoá cố định trong dự án."),
    p("For an ordinary role assumption, AWS Security Token Service, or STS, evaluates the request and issues temporary credentials when authorised. The role’s trust policy says which principals may assume it and under what conditions. A principal is the identity making a request, such as a service or another role. The caller may also need permission to assume the role, particularly across accounts.", "Khi nhận vai trò theo cách thông thường, AWS Security Token Service (STS) đánh giá yêu cầu và cấp thông tin xác thực tạm nếu được phép. Chính sách tin cậy (trust policy) của vai trò quy định principal nào được nhận vai trò và trong điều kiện nào. Principal là danh tính gửi yêu cầu, chẳng hạn dịch vụ hoặc vai trò khác. Bên gọi cũng có thể cần quyền nhận vai trò, nhất là khi đi qua ranh giới tài khoản."),
    soDo("A[Caller] --> B[Trust and caller permissions]\n  B --> C[Temporary session]\n  C --> D[Permission check for each action]", "A[Bên gọi] --> B[Tin cậy và quyền bên gọi]\n  B --> C[Phiên tạm]\n  C --> D[Kiểm quyền từng thao tác]"),
    p("The second question begins once the caller has the badge. A permissions policy describes what the role can do with it. If the publishing job cannot obtain a session, investigate trust first. If it has a session and the object read fails, compare the role’s permissions and the bucket’s policy with the exact request.", "Câu hỏi thứ hai bắt đầu khi bên gọi đã có thẻ. Chính sách quyền (permissions policy) mô tả vai trò được làm gì với thẻ đó. Nếu tác vụ xuất bản không nhận được phiên, bạn xem phần tin cậy trước. Nếu có phiên nhưng đọc đối tượng thất bại, bạn so quyền vai trò và chính sách bucket với yêu cầu cụ thể."),
    h("Read one statement from top to bottom", "Đọc một mệnh đề từ trên xuống"),
    p("An IAM policy is a JSON document. This identity policy gives the publisher a narrow read permission for one part of the LabFlow media bucket. It is a review example and has not been applied to an account.", "Chính sách IAM là tài liệu JSON. Chính sách gắn với danh tính dưới đây cấp quyền đọc hẹp cho tác vụ xuất bản ở một phần bucket hình ảnh LabFlow. Đây là ví dụ để đọc hiểu, chưa áp vào tài khoản."),
    mau("json", "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": \"s3:GetObject\",\n    \"Resource\": \"arn:aws:s3:::labflow-media/lessons/*\"\n  }]\n}"),
    p("Start with Version, which selects the policy language, then read the single statement. Its Allow effect grants the action named next, s3:GetObject, which reads an object. The final line uses an Amazon Resource Name (ARN) to identify the media bucket and limits the wildcard to keys beginning with lessons/.", "Bạn đọc từ Version, dòng chọn ngôn ngữ chính sách, rồi sang mệnh đề duy nhất trong Statement. Effect là Allow nên mệnh đề cấp thao tác ở dòng kế tiếp, s3:GetObject, để đọc đối tượng. Dòng cuối dùng tên tài nguyên Amazon (ARN) để chỉ bucket ảnh và giới hạn dấu sao vào các khoá bắt đầu bằng lessons/."),
    p("The publisher can now read a known cover image, but what if it needs to discover the filenames first? Listing requires a separate grant on the bucket itself. The identity policy gets its recipient from the attachment, whereas a bucket policy normally names the principal. A trust policy likewise names the caller eligible to assume the role that holds it.", "Giờ tác vụ xuất bản đọc được ảnh bìa đã biết tên, nhưng nếu cần tìm tên tệp trước thì sao? Liệt kê cần quyền riêng trên chính bucket. Chính sách danh tính lấy người nhận quyền từ nơi gắn, còn chính sách bucket thường ghi rõ principal. Chính sách tin cậy cũng ghi bên nào được nhận vai trò đang chứa chính sách ấy."),
    p("Suppose the developer opens lessons/cover successfully and the job asks for the same key. If the job’s session belongs to a different role, the developer’s group permissions tell you very little about the denial. Find the policy attached to the job’s role and check whether it grants that exact action on that exact key before changing anything.", "Giả sử lập trình viên mở được lessons/cover và tác vụ cũng yêu cầu đúng khoá ấy. Nếu phiên của tác vụ thuộc vai trò khác, quyền nhóm của lập trình viên chẳng giúp giải thích mấy về lần từ chối. Bạn tìm chính sách gắn với vai trò của tác vụ rồi xem nó có cấp đúng thao tác trên đúng khoá đó không trước khi sửa."),
    h("Why a broad grant can still fail", "Vì sao quyền rộng vẫn có thể thất bại"),
    p("In a simple same-account example, a request starts out denied. If no applicable rule allows the action on the target, the result is an implicit deny. A matching explicit deny overrides an allow, including a broad administrator grant. This gives the team a reliable way to express a prohibition that should survive later grants.", "Trong ví dụ đơn giản cùng tài khoản, yêu cầu ban đầu bị từ chối. Nếu không có luật áp dụng nào cho phép thao tác trên đích thì kết quả là từ chối ngầm (implicit deny). Một luật từ chối tường minh (explicit deny) khớp yêu cầu sẽ thắng luật cho phép, kể cả quyền quản trị rộng. Đội có thể dùng cách này để giữ lệnh cấm ngay cả khi sau đó cấp thêm quyền."),
    p("Consider two developers with permission to read every object in a bucket. One also belongs to a group that explicitly denies reads under the submissions prefix. Both can read a public illustration, while only the first can read a submission under these simplified assumptions. The difference is the matching group rule, so removing an unrelated grant would miss the cause.", "Xét hai lập trình viên có quyền đọc mọi đối tượng trong bucket. Một người còn thuộc nhóm cấm rõ việc đọc dưới tiền tố bài nộp. Cả hai đều đọc được hình công khai, còn trong giả định đơn giản này chỉ người thứ nhất đọc được bài nộp. Khác biệt nằm ở luật nhóm khớp yêu cầu nên gỡ một quyền không liên quan sẽ bỏ qua nguyên nhân."),
    h("Three questions for a security review", "Ba câu hỏi khi rà bảo mật"),
    p("First, under what circumstances should the rule apply? A Condition can require a particular network, a region or evidence of multifactor authentication, known as MFA. If an allow requires both MFA and an approved region, a request meeting only one test misses that grant. Look for other applicable grants before calling the request blocked.", "Thứ nhất, luật nên áp dụng trong hoàn cảnh nào? Condition có thể yêu cầu một mạng, một vùng hoặc bằng chứng xác thực nhiều yếu tố (MFA) cụ thể. Nếu luật cho phép đòi cả MFA lẫn vùng đã duyệt, yêu cầu chỉ đạt một điều kiện sẽ không hưởng quyền ấy. Bạn tìm thêm luật cho phép khác trước khi kết luận yêu cầu bị chặn."),
    p("Second, what is the maximum authority a developer may delegate? A permissions boundary limits the permissions granted through identity policies for a user or role. If the identity policy allows storage and compute operations but the boundary allows only storage, the overlap contains only storage. An organisation can also limit permissions in member accounts through service control policies, or SCPs.", "Thứ hai, mức quyền tối đa lập trình viên được giao lại là bao nhiêu? Ranh giới quyền (permissions boundary) giới hạn quyền cấp qua chính sách danh tính cho user hoặc role. Nếu chính sách danh tính cho phép lưu trữ và tính toán còn ranh giới chỉ cho lưu trữ thì phần giao chỉ còn lưu trữ. Tổ chức cũng có thể giới hạn quyền trong tài khoản thành viên bằng chính sách kiểm soát dịch vụ (SCP)."),
    loi("A team requires a boundary when a developer creates a role but lets the same developer remove it afterwards. The initial check passes and the ceiling can disappear later. Protect the boundary and its policy versions throughout the role’s lifetime.", "Có đội bắt buộc gắn ranh giới lúc lập trình viên tạo vai trò nhưng lại cho chính người đó gỡ sau này. Kiểm tra ban đầu đạt rồi mức trần có thể biến mất. Bạn bảo vệ ranh giới và các phiên bản chính sách của nó suốt vòng đời vai trò."),
    p("For the publishing job, a useful test is to record the expected identity at the start of the job and compare it with the identity in the audit event. A session name can help match a run to a release, while the role identifier tells you which policy to inspect. Keep temporary credentials out of that record. The team needs the name of the badge and its permitted actions to investigate the failure.", "Với tác vụ xuất bản, bạn có thể ghi danh tính dự kiến lúc bắt đầu rồi so với danh tính trong sự kiện kiểm toán. Tên phiên giúp ghép lượt chạy với đợt phát hành, còn mã vai trò cho biết cần đọc chính sách nào. Bạn giữ thông tin xác thực tạm ngoài bản ghi. Đội chỉ cần tên thẻ và các thao tác được phép để điều tra lỗi."),
    p("How do you spot a grant that exceeds the job? IAM Access Analyzer can show certain external access paths and help draft a policy from recorded activity. For LabFlow, compare the draft with the release calendar, because a quiet week may omit a quarterly task. The next two lessons show how to write a condition and check which operations the evidence actually covers.", "Làm sao nhận ra quyền rộng hơn công việc? IAM Access Analyzer có thể chỉ ra một số đường truy cập từ bên ngoài và giúp soạn chính sách từ hoạt động đã ghi. Với LabFlow, bạn so bản nháp với lịch phát hành vì tuần ít việc có thể thiếu tác vụ hằng quý. Hai bài kế tiếp sẽ hướng dẫn viết điều kiện và kiểm xem bằng chứng thực sự bao phủ thao tác nào."),
    p("If you are new to AWS, the linked Cloud AWS lesson walks through the initial setup. Here the useful exercise is to predict what a request will do before you open the console, then explain which rule made the difference.", "Nếu mới dùng AWS, bạn có thể xem bài Cloud AWS bên dưới để ôn phần thiết lập. Ở đây, bạn thử dự đoán kết quả yêu cầu trước khi mở giao diện rồi giải thích luật nào làm nên khác biệt."),
  ],
  may: true, phut: 25,
  viec: [
    ["Save the script as badge.js and run node badge.js. This is a small decision model for one identity policy, not an AWS policy engine. Trace the four requests by hand first.", "Lưu script thành badge.js rồi chạy node badge.js. Đây là mô hình quyết định nhỏ cho một chính sách danh tính, không phải bộ đánh giá AWS. Bạn tự lần theo bốn yêu cầu trước."],
    ["Write the publisher’s JSON policy using the example above. Add a condition to the model for an approved region and try a request that has MFA but the wrong region.", "Viết chính sách JSON cho tác vụ xuất bản theo ví dụ trên. Bạn thêm điều kiện vùng đã duyệt vào mô hình rồi thử yêu cầu có MFA nhưng sai vùng."],
    ["Remove the boundary entry for object reads. Explain why an empty list of permitted operations changes the result even when the identity grant stays the same.", "Bỏ mục đọc đối tượng khỏi ranh giới. Bạn giải thích vì sao danh sách thao tác được phép rỗng làm đổi kết quả dù quyền danh tính giữ nguyên."],
  ],
  giai: [
    chay(`const policy = JSON.parse(
  '{' +
  '  "grants": [' +
  '    "s3:GetObject",' +
  '    "ec2:StartInstances"' +
  '  ],' +
  '  "boundary": [' +
  '    "s3:GetObject"' +
  '  ],' +
  '  "prefix": "lessons/",' +
  '  "denied": [' +
  '    "lessons/private/"' +
  '  ],' +
  '  "requests": [' +
  '    {' +
  '      "action": "s3:GetObject",' +
  '      "key": "lessons/cover",' +
  '      "mfa": true' +
  '    },' +
  '    {' +
  '      "action": "s3:GetObject",' +
  '      "key": "lessons/private/draft",' +
  '      "mfa": true' +
  '    },' +
  '    {' +
  '      "action": "s3:GetObject",' +
  '      "key": "lessons/cover",' +
  '      "mfa": false' +
  '    },' +
  '    {' +
  '      "action": "ec2:StartInstances",' +
  '      "key": "",' +
  '      "mfa": true' +
  '    }' +
  '  ]' +
  '}'
);
for (const request of policy.requests) {
  const blocked = policy.denied.some(prefix => request.key.startsWith(prefix));
  const allowed = policy.grants.includes(request.action)
    && policy.boundary.includes(request.action)
    && request.key.startsWith(policy.prefix) && request.mfa;
  console.log(request.action, request.key || "-", blocked ? "explicit deny" :
    allowed ? "allow" : "no matching grant");
}`, "s3:GetObject lessons/cover allow\ns3:GetObject lessons/private/draft explicit deny\ns3:GetObject lessons/cover no matching grant\nec2:StartInstances - no matching grant"),
    p("The first request passes because the key is under lessons/ and the session has MFA. The second hits the explicit denial for private drafts, while the third misses the MFA requirement. The final request fails both the boundary and the prefix test, so compare the two action lists separately to see why starting a machine falls outside the permitted set.", "Yêu cầu đầu qua được vì khoá nằm dưới lessons/ và phiên có MFA. Yêu cầu thứ hai khớp lệnh cấm bản nháp riêng tư, còn yêu cầu thứ ba thiếu MFA. Yêu cầu cuối trượt cả ranh giới lẫn phép kiểm tiền tố, nên bạn so riêng hai danh sách thao tác để thấy vì sao việc khởi động máy nằm ngoài tập được phép."),
  ],
  tuKiem: [
    [["Can a role have a permanent identity?", "Vai trò có thể là danh tính lâu dài không?"], ["Yes. The role can persist for years while each session has its own expiry.", "Có. Vai trò có thể tồn tại nhiều năm trong khi từng phiên có hạn riêng."]],
    [["Where do you look for eligible callers?", "Bạn xem bên nào được nhận vai trò ở đâu?"], ["Read the trust policy and any conditions on it. Then verify the caller’s own permission where required.", "Bạn đọc chính sách tin cậy và các điều kiện trong đó. Sau đó kiểm tra quyền bên gọi khi cần."]],
    [["Does object read imply bucket listing?", "Đọc đối tượng có bao gồm liệt kê bucket không?"], ["No. Listing targets the bucket and requires a separate action.", "Không. Liệt kê nhắm tới bucket và cần thao tác riêng."]],
    [["What if the region matches but MFA is absent?", "Đúng vùng nhưng thiếu MFA thì sao?"], ["The conditional grant does not apply. In the absence of another applicable grant the request is denied.", "Yêu cầu thiếu MFA nên không hưởng quyền từ luật này. Nếu không có luật khác cho phép cùng thao tác trên tài nguyên ấy thì yêu cầu bị từ chối."]],
  ],
  phongVan: [
    [["How do you explain a boundary?", "Bạn giải thích ranh giới quyền thế nào?"], ["“I use it to limit what an identity policy can grant. I also check who can change the boundary and whether a resource policy grants access directly.”", "“Em dùng nó để giới hạn quyền mà chính sách danh tính có thể cấp. Em còn xem ai đổi được ranh giới và chính sách tài nguyên có cấp quyền trực tiếp không.”"]],
    [["Why might a publisher fail while a developer succeeds?", "Vì sao tác vụ xuất bản thất bại còn lập trình viên thành công?"], ["“I’d compare the two session identities and the exact object key. Then I’d check the trust decision and the permissions decision separately so I know which one failed.”", "“Em so danh tính hai phiên và khoá đối tượng cụ thể. Sau đó em kiểm riêng quyết định tin cậy và quyết định cấp quyền để biết lỗi ở bước nào.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-2-2-chinh-sach", "2.2 — Reading and writing policies: conditions, resource scoping, deny wins", "2.2 — Đọc và viết chính sách: điều kiện, giới hạn tài nguyên, deny luôn thắng"),
  lien: [
    link("cloud-aws", "aws-1-1-khai-niem", "Cloud AWS fundamentals", "Nền tảng Cloud AWS"),
    link("cloud-aws", "aws-1-5-role-sts", "Roles and STS", "Vai trò và STS"),
  ],
});
