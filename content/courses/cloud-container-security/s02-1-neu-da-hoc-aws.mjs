import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["A LabFlow developer can read a course illustration from her workstation, but the same request fails in the publishing job. Both requests use the same application code. The difference is who makes the request and which permissions apply to that session. In ten minutes you’ll recover the IAM concepts needed to follow that decision, then test the distinction locally.", "Một bạn phát triển LabFlow đọc được hình minh hoạ khoá học trên máy làm việc, nhưng cùng yêu cầu ấy lại thất bại trong tác vụ xuất bản. Hai bên dùng cùng mã ứng dụng. Điểm khác nằm ở người gửi yêu cầu và quyền áp cho phiên đó. Trong mười phút, bạn ôn lại phần IAM cần để lần theo quyết định rồi tự kiểm tra trên máy."],
  noiDung: [
    h("Who is wearing the badge?", "Ai đang đeo thẻ?"),
    p("AWS Identity and Access Management, or IAM, connects identities with permissions. Think of the root account as the owner’s master key, reserved for tasks that need it. An IAM user is a lasting identity that can have a console password or access keys. An IAM group collects users so that a team can receive the same set of permissions.", "AWS Identity and Access Management (IAM) nối danh tính với quyền. Bạn hình dung tài khoản gốc như chìa khoá tổng của chủ nhà, chỉ dùng cho việc cần đến nó. IAM user là danh tính lâu dài, có thể có mật khẩu vào giao diện web hoặc khoá truy cập. IAM group tập hợp người dùng để cả đội nhận cùng một bộ quyền."),
    p("A role is closer to a duty badge that someone can borrow. The role persists, while the credentials issued for a session expire. A virtual machine can use an attached role and a developer can sign in through a company identity provider to obtain a temporary session. Neither needs a permanent key in the project.", "Role gần với chiếc thẻ trực mà người khác có thể mượn. Vai trò tồn tại lâu dài, còn thông tin xác thực cấp cho phiên sẽ hết hạn. Máy ảo có thể dùng vai trò gắn sẵn và lập trình viên có thể đăng nhập qua nhà cung cấp danh tính của công ty để nhận phiên tạm. Cả hai đều không cần khoá cố định trong dự án."),
    p("For an ordinary role assumption, AWS Security Token Service, or STS, evaluates the request and issues temporary credentials when authorised. The role’s trust policy says which principals may assume it and under what conditions. A principal is the identity making a request, such as a service or another role. The caller may also need permission to assume the role, particularly across accounts.", "Khi nhận vai trò theo cách thông thường, AWS Security Token Service (STS) đánh giá yêu cầu và cấp thông tin xác thực tạm nếu được phép. Chính sách tin cậy (trust policy) của vai trò quy định principal nào được nhận vai trò và trong điều kiện nào. Principal là danh tính gửi yêu cầu, chẳng hạn dịch vụ hoặc vai trò khác. Bên gọi cũng có thể cần quyền nhận vai trò, nhất là khi đi qua ranh giới tài khoản."),
    soDo("A[Caller] --> B[Trust and caller permissions]\n  B --> C[Temporary session]\n  C --> D[Permission check for each action]", "A[Bên gọi] --> B[Tin cậy và quyền bên gọi]\n  B --> C[Phiên tạm]\n  C --> D[Kiểm quyền từng thao tác]"),
    p("The second question begins once the caller has the badge. A permissions policy describes what the role can do with it. If the publishing job cannot obtain a session, investigate trust first. If it has a session and the object read fails, compare the role’s permissions and the bucket’s policy with the exact request.", "Câu hỏi thứ hai bắt đầu khi bên gọi đã có thẻ. Chính sách quyền (permissions policy) mô tả vai trò được làm gì với thẻ đó. Nếu tác vụ xuất bản không nhận được phiên, bạn xem phần tin cậy trước. Nếu có phiên nhưng đọc đối tượng thất bại, bạn so quyền vai trò và chính sách bucket với yêu cầu cụ thể."),
    h("Read one statement from top to bottom", "Đọc một mệnh đề từ trên xuống"),
    p("An IAM policy is a JSON document. This identity policy gives the publisher a narrow read permission for one part of the LabFlow media bucket. It is a review example and has not been applied to an account.", "Chính sách IAM là tài liệu JSON. Chính sách gắn với danh tính dưới đây cấp quyền đọc hẹp cho tác vụ xuất bản ở một phần bucket hình ảnh LabFlow. Đây là ví dụ để đọc hiểu, chưa áp vào tài khoản."),
    mau("json", "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": \"s3:GetObject\",\n    \"Resource\": \"arn:aws:s3:::labflow-media/lessons/*\"\n  }]\n}"),
    p("Version identifies the policy language. Statement contains the rules, and Effect says whether each rule allows or denies something. Action names an operation, here reading an object. Resource gives the Amazon Resource Name, or ARN, of the targets, with a wildcard matching keys under the lessons prefix.", "Version nhận diện ngôn ngữ chính sách. Statement chứa các luật, còn Effect cho biết mỗi luật cho phép hay từ chối việc gì. Action ghi thao tác, ở đây là đọc đối tượng. Resource chứa tên tài nguyên Amazon (ARN) của các đích, với dấu sao khớp các khoá dưới tiền tố lessons."),
    p("This rule covers a known lesson image but grants no permission to list the bucket. Listing is a separate action on the bucket itself. A policy attached to a resource normally identifies the principal it covers, while an identity policy gets that information from its attachment. A role trust policy identifies the trusted principal and applies to the role that holds it.", "Luật này cho đọc ảnh bài học đã biết nhưng chưa cấp quyền liệt kê bucket. Liệt kê là thao tác riêng trên chính bucket. Chính sách gắn với tài nguyên thường ghi rõ principal chịu tác động, còn chính sách danh tính lấy thông tin ấy từ nơi gắn. Chính sách tin cậy nhận diện principal được tin cậy và áp vào vai trò đang chứa nó."),
    h("Why a broad grant can still fail", "Vì sao quyền rộng vẫn có thể thất bại"),
    p("In a simple same-account example, a request starts out denied. If no applicable rule allows the action on the target, the result is an implicit deny. A matching explicit deny overrides an allow, including a broad administrator grant. This gives the team a reliable way to express a prohibition that should survive later grants.", "Trong ví dụ đơn giản cùng tài khoản, yêu cầu ban đầu bị từ chối. Nếu không có luật áp dụng nào cho phép thao tác trên đích thì kết quả là từ chối ngầm (implicit deny). Một luật từ chối tường minh (explicit deny) khớp yêu cầu sẽ thắng luật cho phép, kể cả quyền quản trị rộng. Đội có thể dùng cách này để giữ lệnh cấm ngay cả khi sau đó cấp thêm quyền."),
    p("Consider two developers with permission to read every object in a bucket. One also belongs to a group that explicitly denies reads under the submissions prefix. Both can read a public illustration, while only the first can read a submission under these simplified assumptions. The difference is the matching group rule, so removing an unrelated grant would miss the cause.", "Xét hai lập trình viên có quyền đọc mọi đối tượng trong bucket. Một người còn thuộc nhóm cấm rõ việc đọc dưới tiền tố bài nộp. Cả hai đều đọc được hình công khai, còn trong giả định đơn giản này chỉ người thứ nhất đọc được bài nộp. Khác biệt nằm ở luật nhóm khớp yêu cầu nên gỡ một quyền không liên quan sẽ bỏ qua nguyên nhân."),
    h("Three questions for a security review", "Ba câu hỏi khi rà bảo mật"),
    p("First, under what circumstances should the rule apply? A Condition can require a particular network, a region or evidence of multifactor authentication, known as MFA. If an allow requires both MFA and an approved region, a request meeting only one test misses that grant. Look for other applicable grants before calling the request blocked.", "Thứ nhất, luật nên áp dụng trong hoàn cảnh nào? Condition có thể yêu cầu một mạng, một vùng hoặc bằng chứng xác thực nhiều yếu tố (MFA) cụ thể. Nếu luật cho phép đòi cả MFA lẫn vùng đã duyệt, yêu cầu chỉ đạt một điều kiện sẽ không hưởng quyền ấy. Bạn tìm thêm luật cho phép khác trước khi kết luận yêu cầu bị chặn."),
    p("Second, what is the maximum authority a developer may delegate? A permissions boundary limits the permissions granted through identity policies for a user or role. If the identity policy allows storage and compute operations but the boundary allows only storage, the overlap contains only storage. An organisation can also limit permissions in member accounts through service control policies, or SCPs.", "Thứ hai, mức quyền tối đa lập trình viên được giao lại là bao nhiêu? Ranh giới quyền (permissions boundary) giới hạn quyền cấp qua chính sách danh tính cho user hoặc role. Nếu chính sách danh tính cho phép lưu trữ và tính toán còn ranh giới chỉ cho lưu trữ thì phần giao chỉ còn lưu trữ. Tổ chức cũng có thể giới hạn quyền trong tài khoản thành viên bằng chính sách kiểm soát dịch vụ (SCP)."),
    loi("A team requires a boundary when a developer creates a role but lets the same developer remove it afterwards. The initial check passes and the ceiling can disappear later. Protect the boundary and its policy versions throughout the role’s lifetime.", "Có đội bắt buộc gắn ranh giới lúc lập trình viên tạo vai trò nhưng lại cho chính người đó gỡ sau này. Kiểm tra ban đầu đạt rồi mức trần có thể biến mất. Bạn bảo vệ ranh giới và các phiên bản chính sách của nó suốt vòng đời vai trò."),
    p("For the publishing job, a useful test is to record the expected identity at the start of the job and compare it with the identity in the audit event. A session name can help match a run to a release, while the role identifier tells you which policy to inspect. Keep temporary credentials out of that record. The team needs the name of the badge and its permitted actions to investigate the failure.", "Với tác vụ xuất bản, bạn có thể ghi danh tính dự kiến lúc bắt đầu rồi so với danh tính trong sự kiện kiểm toán. Tên phiên giúp ghép lượt chạy với đợt phát hành, còn mã vai trò cho biết cần đọc chính sách nào. Bạn giữ thông tin xác thực tạm ngoài bản ghi. Đội chỉ cần tên thẻ và các thao tác được phép để điều tra lỗi."),
    p("Third, how can you tell whether the policy is wider than the work? IAM Access Analyzer can identify certain external access paths and help build a policy from recorded activity. Compare that evidence with expected tasks and review exceptions. The Capital One example from the previous chapter illustrates why a temporary credential can still expose extensive data if its role has broad access.", "Thứ ba, làm sao biết chính sách rộng hơn công việc? IAM Access Analyzer có thể nhận diện một số đường truy cập từ bên ngoài và hỗ trợ dựng chính sách từ hoạt động đã ghi. Bạn đối chiếu bằng chứng với công việc dự kiến và xem các ngoại lệ. Ví dụ Capital One ở chương trước cho thấy thông tin xác thực tạm vẫn có thể làm lộ nhiều dữ liệu nếu vai trò có quyền rộng."),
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
    p("The first request passes every check. The second matches the prohibition, the third misses the MFA requirement and the fourth falls outside the boundary. The fourth also fails the object prefix check in this simplified model. To isolate the effect of the boundary, compare the two action lists directly before checking any object keys.", "Yêu cầu đầu đạt mọi phép kiểm. Yêu cầu hai khớp lệnh cấm, yêu cầu ba thiếu MFA, yêu cầu bốn nằm ngoài ranh giới. Trong mô hình đơn giản này, yêu cầu bốn còn trượt phép kiểm tiền tố đối tượng. Muốn tách riêng tác động của ranh giới, bạn so trực tiếp hai danh sách thao tác trước khi kiểm khoá đối tượng."),
  ],
  tuKiem: [
    [["Can a role have a permanent identity?", "Vai trò có thể là danh tính lâu dài không?"], ["Yes. The role can persist for years while each session has its own expiry.", "Có. Vai trò có thể tồn tại nhiều năm trong khi từng phiên có hạn riêng."]],
    [["Where do you look for eligible callers?", "Bạn xem bên nào được nhận vai trò ở đâu?"], ["Read the trust policy and any conditions on it. Then verify the caller’s own permission where required.", "Bạn đọc chính sách tin cậy và các điều kiện trong đó. Sau đó kiểm tra quyền bên gọi khi cần."]],
    [["Does object read imply bucket listing?", "Đọc đối tượng có bao gồm liệt kê bucket không?"], ["No. Listing targets the bucket and requires a separate action.", "Không. Liệt kê nhắm tới bucket và cần thao tác riêng."]],
    [["What if the region matches but MFA is absent?", "Đúng vùng nhưng thiếu MFA thì sao?"], ["The conditional grant does not apply. In the absence of another applicable grant the request is denied.", "Luật cho phép có điều kiện không áp dụng. Nếu không có quyền phù hợp khác thì yêu cầu bị từ chối."]],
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
