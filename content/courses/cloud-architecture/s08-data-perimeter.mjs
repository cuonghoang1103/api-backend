import { bai, p, h, loi, link, soDo, mau } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow application leaks temporary credentials for a role that can read student submissions. An unexpected request reaches the bucket from a laptop outside the company network. The role is valid, yet the request is denied. You’ll trace that decision and check whether the same design would stop a compromised worker inside the network from copying files to a personal bucket.", "Ứng dụng LabFlow làm lộ thông tin đăng nhập tạm thời của vai trò được đọc bài nộp. Một yêu cầu lạ tới kho từ máy tính ngoài mạng công ty. Vai trò hợp lệ nhưng yêu cầu vẫn bị từ chối. Bạn sẽ lần theo quyết định đó rồi kiểm xem thiết kế ấy có ngăn được tiến trình bị chiếm quyền trong mạng chép tệp sang kho cá nhân không."],
  noiDung: [
    h("Three checks at the vault",
      "Ba chốt ở kho bạc"),
    p("Imagine a vault with three checkpoints. The first checks the employee badge. The second checks where the shipment is going. The third checks whether the truck took an approved route. A stolen badge may pass the first check, but a truck arriving from the street can still be stopped at the third.",
      "Bạn hình dung kho bạc có ba chốt. Chốt đầu kiểm thẻ nhân viên. Chốt thứ hai xem hàng sẽ chuyển đi đâu. Chốt thứ ba kiểm xe có đi đúng tuyến được duyệt không. Thẻ bị đánh cắp có thể qua chốt đầu, nhưng xe đi từ ngoài phố vào vẫn có thể bị chặn ở chốt thứ ba."),
    p("A data perimeter applies these checks to cloud requests. Trusted identities belong to the approved organisation. Trusted resources are destinations the company has approved. Expected networks are the paths the company expects a request to take. In AWS, a condition key is a fact about the request that a policy can test. The key may be absent, so that case needs an explicit decision.",
      "Vành đai dữ liệu (data perimeter) áp dụng ba phép kiểm ấy cho yêu cầu cloud. Danh tính tin cậy thuộc tổ chức đã duyệt. Tài nguyên tin cậy là đích công ty cho phép. Mạng dự kiến là đường công ty muốn yêu cầu đi qua. Trong AWS, khoá điều kiện là thông tin về yêu cầu mà chính sách có thể kiểm. Khoá có thể vắng mặt nên đội cần chốt cách xử lý trường hợp ấy."),
    p("For a direct S3 request, aws:PrincipalOrgID identifies the caller’s organisation and aws:ResourceOrgID can identify the resource owner’s organisation. For the network, aws:SourceVpce identifies an endpoint, while aws:SourceVpc identifies a VPC in supported contexts. A public request from a corporate office may instead carry an address that can be checked against approved IP ranges.",
      "Với yêu cầu trực tiếp tới S3, aws:PrincipalOrgID xác định tổ chức bên gọi, còn aws:ResourceOrgID có thể xác định tổ chức sở hữu tài nguyên. Về mạng, aws:SourceVpce chỉ điểm cuối, còn aws:SourceVpc chỉ VPC trong ngữ cảnh có hỗ trợ. Yêu cầu công khai từ văn phòng có thể mang địa chỉ để so với dải IP đã duyệt."),
    soDo("A[Member role] --> B[SCP]\n  B --> C[S3 endpoint]\n  C --> D[Bucket policy]\n  E[External caller] --> D\n  G[Service call] --> D\n  D --> F[Submissions]",
      "A[Vai trò thành viên] --> B[SCP]\n  B --> C[Điểm cuối S3]\n  C --> D[Chính sách kho]\n  E[Người ngoài] --> D\n  G[Dịch vụ gọi thay] --> D\n  D --> F[Bài nộp]"),
    h("Where each policy applies",
      "Mỗi chính sách tác động ở đâu?"),
    p("A service control policy (SCP) follows identities in member accounts. It can restrict their requests to approved networks and prevent them from writing to buckets outside the organisation. The member account’s root user is covered. The management account, service-linked roles and independent external identities fall outside this boundary.",
      "Chính sách kiểm soát dịch vụ (SCP) đi theo danh tính trong tài khoản thành viên. Nó có thể giới hạn yêu cầu vào mạng đã duyệt và ngăn ghi sang kho ngoài tổ chức. Người dùng root của tài khoản thành viên cũng chịu luật. Tài khoản quản lý, vai trò liên kết dịch vụ và danh tính bên ngoài độc lập nằm ngoài ranh giới này."),
    p("A resource policy stays with the data. A bucket policy can deny a stranger even if a separate statement grants public access. A resource control policy (RCP) can set an organisation-wide ceiling for supported resources, helping cover a new bucket whose owner forgot the local rule. Verify coverage for each service before relying on it.",
      "Chính sách tài nguyên đi cùng dữ liệu. Chính sách kho có thể từ chối người lạ dù một điều khoản khác cấp quyền công khai. Chính sách kiểm soát tài nguyên (RCP) có thể đặt trần toàn tổ chức cho tài nguyên được hỗ trợ, giúp bảo vệ kho mới mà chủ kho quên gắn luật riêng. Đội cần kiểm phạm vi từng dịch vụ trước khi dựa vào luật."),
    p("The VPC endpoint policy checks requests that use that endpoint. A broad default policy can leave an attacker’s personal credentials free to reach a personal bucket through the company’s private path, if the other permissions allow it. Restrict both the caller and the destination. A different route can bypass the endpoint entirely, so review internet exits as well.",
      "Chính sách điểm cuối VPC kiểm yêu cầu đi qua chính điểm cuối ấy. Chính sách mặc định rộng có thể để thông tin đăng nhập cá nhân của kẻ xấu đi tới kho cá nhân qua đường riêng công ty nếu các quyền khác cho phép. Đội giới hạn cả bên gọi lẫn đích. Đường khác có thể bỏ qua điểm cuối hoàn toàn nên cần rà cả lối ra Internet."),
    p("Think of the three policies as a matrix. For identities, check the bucket and endpoint. For destinations, check the SCP and endpoint. For the network, check the SCP and bucket. These checks still leave application behaviour to review. A trusted application that serves a private file to the wrong customer may pass all three.",
      "Bạn có thể xếp ba chính sách thành ma trận. Với danh tính, kiểm ở kho và điểm cuối. Với đích, kiểm ở SCP và điểm cuối. Với mạng, kiểm ở SCP và kho. Đội vẫn cần rà hành vi ứng dụng. Ứng dụng tin cậy trả nhầm tệp riêng cho khách khác có thể qua cả ba phép kiểm."),
    h("Separate checks for identity and network",
      "Tách phép kiểm danh tính và mạng"),
    p("Suppose you test four direct reads, combining an internal or external caller with an approved or unapproved route. Only one combination should pass the perimeter. If you put both negative tests in one Deny, the conditions must both match. Only the external caller on the wrong route is blocked. Two of the three unwanted combinations slip through the test.",
      "Giả sử bạn thử bốn lượt đọc trực tiếp, kết hợp người trong hoặc ngoài với đường đúng hoặc sai. Chỉ một tổ hợp được qua vành đai. Nếu đặt hai phép kiểm phủ định trong cùng Deny, cả hai điều kiện phải cùng khớp. Chỉ người ngoài đi sai đường bị chặn. Hai trong ba tổ hợp không mong muốn lọt qua phép kiểm."),
    loi("A team denies requests missing SourceVpc because every application runs in a VPC. A service acting on the team’s behalf may lack that network context, so a query or backup fails. Distinguish a direct AWS service principal from a service forwarding the caller’s credentials, and test each integration separately.",
      "Đội từ chối yêu cầu thiếu SourceVpc vì mọi ứng dụng đều chạy trong VPC. Dịch vụ gọi thay có thể thiếu thông tin mạng ấy khiến truy vấn hay sao lưu thất bại. Đội cần phân biệt danh tính dịch vụ AWS gọi trực tiếp với dịch vụ chuyển tiếp quyền người gọi, rồi thử riêng từng tích hợp."),
    p("The first flag, aws:PrincipalIsAWSService, identifies a direct service principal. The second, aws:ViaAWSService, signals a forwarded call. A direct service can act for an outside account, too. To guard against this confused deputy problem, check the organisation of the originating resource with aws:SourceOrgID when the request includes aws:SourceAccount. A service using an assumed role may need a specific role exception. For forwarded calls, aws:CalledVia can contain a list of services. Check the actual path and narrow exceptions to the necessary actions and resources. Keep a separately audited emergency role and verify it can still work.",
      "Cờ aws:PrincipalIsAWSService nhận diện dịch vụ gọi trực tiếp bằng danh tính của chính nó. Cờ aws:ViaAWSService báo lượt gọi chuyển tiếp. Dịch vụ gọi trực tiếp cũng có thể làm việc cho tài khoản lạ. Để tránh bị lợi dụng quyền uỷ nhiệm (confused deputy), đội kiểm tổ chức của tài nguyên nguồn qua aws:SourceOrgID khi yêu cầu có aws:SourceAccount. Dịch vụ dùng vai trò được đảm nhận có thể cần ngoại lệ riêng theo vai trò. Với lượt gọi chuyển tiếp, aws:CalledVia có thể chứa danh sách dịch vụ. Đội kiểm đường đi thực tế rồi thu hẹp ngoại lệ tới đúng hành động và tài nguyên. Giữ vai trò khẩn cấp được kiểm toán riêng và thử xem còn dùng được không."),
    h("A chain of failures",
      "Một chuỗi sai sót"),
    p("Consider an office worker who is allowed to use either a private endpoint or a public office address. The network denial should match only when the request uses neither approved path. In this case combining two negative conditions with AND is intentional. The employee badge check still belongs in its own statement because a stranger at the office should fail even on an approved path.",
      "Bạn xét nhân viên được dùng điểm cuối riêng hoặc địa chỉ công khai của văn phòng. Lệnh từ chối theo mạng chỉ nên khớp khi yêu cầu không đi đường nào trong hai đường đã duyệt. Lúc này ghép hai điều kiện phủ định bằng VÀ là có chủ đích. Phép kiểm thẻ nhân viên vẫn cần điều khoản riêng vì người lạ ở văn phòng phải bị chặn dù đi đúng đường."),
    p("For outbound requests, a rule requiring the organisation’s resource ID can also block a legitimate download from a vendor’s package repository. Before making an exception, identify the owner, exact destination, action and expiry. A read-only exception for one approved repository leaves less room for accidental uploads than an exemption for an entire service.",
      "Với yêu cầu đi ra, luật bắt buộc mã tổ chức trên tài nguyên có thể chặn cả lượt tải gói hợp lệ từ nhà cung cấp. Trước khi thêm ngoại lệ, đội xác định chủ sở hữu, đích cụ thể, hành động và hạn dùng. Ngoại lệ chỉ đọc một kho đã duyệt giúp hạn chế tải nhầm dữ liệu lên hơn miễn trừ cả dịch vụ."),
    p("For LabFlow, record one expected success as well as each denial. A policy that blocks every read would protect the files while leaving students unable to view their own submissions.",
      "Với LabFlow, bạn ghi cả một lượt đáng lẽ thành công bên cạnh các lượt bị từ chối. Luật chặn mọi lượt đọc sẽ bảo vệ tệp nhưng khiến sinh viên không xem được bài của mình."),
    p("Capital One reported a configuration vulnerability. Consider a separate hypothetical case at LabFlow. Server-side request forgery (SSRF) tricks a server into making a request on someone else’s behalf. Requiring a session token for instance metadata through IMDSv2 helps limit some attacks. Least privilege reduces the reach of a compromised role. A bucket network restriction can stop a direct read from outside, while destination controls can limit copying to another bucket.",
      "Capital One công bố có lỗ hổng cấu hình. Bạn xét thêm tình huống giả định riêng ở LabFlow. Lỗi giả mạo yêu cầu phía máy chủ (SSRF) khiến máy chủ gửi yêu cầu thay người khác. Yêu cầu token phiên khi đọc siêu dữ liệu máy qua IMDSv2 giúp hạn chế một số kiểu tấn công. Đặc quyền tối thiểu thu hẹp tầm với của vai trò bị chiếm. Luật mạng ở kho có thể chặn lượt đọc trực tiếp từ ngoài, còn kiểm soát đích giúp giới hạn sao chép sang kho khác."),
  ],
  phut: 35,
  viec: [
    ["Draw the production VPC, S3 gateway endpoint and submission bucket. Mark the three policy locations and predict the result for the four direct reads.", "Vẽ VPC sản xuất, gateway endpoint S3 và kho bài nộp. Đánh dấu ba nơi gắn chính sách rồi dự đoán kết quả của bốn lượt đọc trực tiếp."],
    ["Write three bucket denials. Test an outsider using a forwarded call and a service acting for an outside account. Explain how you would preserve delivery from CloudTrail and a backup service. Include one test for emergency access.", "Viết ba lệnh từ chối ở kho. Thử người ngoài gọi chuyển tiếp và dịch vụ gọi thay tài khoản lạ. Giải thích cách giữ đường gửi dữ liệu của CloudTrail và dịch vụ sao lưu. Thêm một phép thử quyền khẩn cấp."],
  ],
  giai: [
    p("This illustrative bucket policy blocks matching object reads if attached. Replace the fictional identifiers before any real review. The identity denial exempts only direct AWS service principals. A forwarded request still carries the caller’s organisation, so an outsider is blocked. The network denial also exempts forwarded calls because they come from the service network. The third denial checks the source organisation for direct service calls with a source account. StringNotEqualsIfExists in a Deny also catches a missing organisation key.",
      "Chính sách kho minh hoạ này sẽ chặn lượt đọc đối tượng khớp luật khi gắn vào kho. Các mã đều giả, cần thay khi rà thiết kế thật. Luật danh tính chỉ miễn dịch vụ AWS gọi trực tiếp. Yêu cầu chuyển tiếp vẫn mang thông tin tổ chức của người gọi nên người ngoài bị chặn. Luật mạng miễn thêm lượt chuyển tiếp vì yêu cầu đến từ mạng dịch vụ. Luật thứ ba kiểm tổ chức nguồn khi dịch vụ gọi trực tiếp có thông tin tài khoản nguồn. StringNotEqualsIfExists trong Deny bắt cả trường hợp thiếu khoá tổ chức."),
    mau("json",
      `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::labflow-demo/*",
      "Condition": {
        "StringNotEqualsIfExists": {
          "aws:PrincipalOrgID": "o-1234567890"
        },
        "BoolIfExists": {
          "aws:PrincipalIsAWSService": "false"
        }
      }
    },
    {
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::labflow-demo/*",
      "Condition": {
        "StringNotEqualsIfExists": {
          "aws:SourceVpce": "vpce-0123456789abcdef0"
        },
        "BoolIfExists": {
          "aws:PrincipalIsAWSService": "false",
          "aws:ViaAWSService": "false"
        }
      }
    },
    {
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::labflow-demo/*",
      "Condition": {
        "StringNotEqualsIfExists": { "aws:SourceOrgID": "o-1234567890" },
        "Null": { "aws:SourceAccount": "false" },
        "Bool": { "aws:PrincipalIsAWSService": "true" }
      }
    }
  ]
}`),
    p("For the gateway endpoint, sketch an Allow for the approved S3 actions with both organisation keys equal to the company ID. In this case the two positive conditions belong together. Replace the broad endpoint allowance rather than adding a second Allow beside it. The endpoint still cannot grant access to a bucket by itself.",
      "Với gateway endpoint, bạn phác thảo Allow cho các thao tác S3 đã duyệt, yêu cầu cả hai khoá tổ chức đều bằng mã công ty. Lúc này hai điều kiện khẳng định cần đi cùng nhau. Đội thay điều khoản cho phép rộng ở điểm cuối vì thêm một Allow bên cạnh sẽ giữ nguyên quyền cũ. Điểm cuối vẫn không tự cấp quyền truy cập kho."),
    p("Among the four direct reads, only the internal caller on the approved path clears the checks. A forwarded internal read can also pass. The third denial blocks a service acting for an outside account when SourceAccount is present. If it is missing, verify the integration and constrain its grant separately. A separate grant is still required. Writes and other read actions remain outside this example. Give CloudTrail a narrow delivery grant on its log bucket and verify the backup role’s actual read path. Test emergency access through the approved endpoint before considering an exception.",
      "Trong bốn lượt đọc trực tiếp, chỉ người trong đi đúng đường qua được các chốt. Lượt chuyển tiếp của người trong cũng có thể qua. Luật thứ ba chặn dịch vụ gọi thay tài khoản ngoài khi có SourceAccount. Nếu thiếu trường ấy, đội cần kiểm tích hợp và giới hạn quyền cấp riêng. Vẫn cần quyền cấp riêng. Ghi và các hành động đọc khác nằm ngoài mẫu. Đội cấp quyền gửi hẹp cho CloudTrail ở kho nhật ký và kiểm đường đọc thật của vai trò sao lưu. Thử truy cập khẩn cấp qua điểm cuối đã duyệt trước khi cân nhắc ngoại lệ."),
  ],
  tuKiem: [
    [["Can an SCP govern a stranger’s account?", "SCP có quản được tài khoản người ngoài không?"],
      ["The organisation controls its own member identities. Protect the bucket itself against access from external callers.", "Tổ chức kiểm soát danh tính thành viên bên mình. Đội cần bảo vệ chính kho trước yêu cầu bên ngoài."]],
    [["What if the endpoint is bypassed?", "Nếu bỏ qua điểm cuối thì sao?"],
      ["Its policy never sees the request. A bucket denial can independently require the approved route.", "Chính sách điểm cuối không thấy yêu cầu. Lệnh từ chối ở kho có thể độc lập yêu cầu đúng đường."]],
    [["Why test a missing key?", "Sao thử trường hợp thiếu khoá?"],
      ["Some callers have no organisation or endpoint context. A policy that handles only known values can miss them.", "Một số bên gọi không có thông tin tổ chức hoặc điểm cuối. Luật chỉ xét giá trị đã biết có thể bỏ sót họ."]],
    [["Can a broad service exception grant access?", "Ngoại lệ dịch vụ rộng có cấp quyền không?"],
      ["It removes one obstacle to access. A separate grant is needed, but a broad grant elsewhere can now become effective.", "Ngoại lệ gỡ một trở ngại. Vẫn cần quyền cấp riêng, nhưng quyền rộng ở nơi khác có thể bắt đầu có hiệu lực."]],
  ],
  phongVan: [
    [["How would you roll out a perimeter?", "Bạn triển khai vành đai thế nào?"],
      ["I’d inventory legitimate paths and test a pilot account first. I’d check denied calls and verify backup, logging and emergency access before expanding to production.", "Em thống kê đường hợp lệ rồi thử ở tài khoản thí điểm. Em rà các lượt bị từ chối và thử sao lưu, ghi nhật ký, truy cập khẩn cấp trước khi mở rộng."]],
    [["What stops stolen credentials outside the network?", "Gì chặn thông tin đăng nhập bị lấy ra ngoài mạng?"],
      ["I’d require the approved endpoint on the protected bucket and restrict the role’s destinations. I’d still revoke the exposed session because a caller inside the approved network could use it.", "Em yêu cầu đúng điểm cuối ở kho cần bảo vệ và giới hạn đích của vai trò. Em vẫn thu hồi phiên bị lộ vì bên gọi trong mạng được duyệt có thể dùng nó."]],
  ],
  tiep: link("cloud-architecture", "cloudarch-8-4-khoa-da-tai-khoan", "Decide which account controls the keys for those files.", "Xác định tài khoản nào quản lý khoá của các tệp ấy."),
  lien: [
    link("cloud-architecture", "cloudarch-3-3-privatelink", "Private endpoints", "Điểm cuối riêng"),
    link("cloud-aws", "aws-1-2-doc-policy", "Cloud AWS · Reading policies", "Cloud AWS · Đọc chính sách"),
  ],
});
