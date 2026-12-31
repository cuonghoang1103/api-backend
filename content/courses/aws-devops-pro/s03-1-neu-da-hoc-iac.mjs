import { bai, h, p, loi, bang, mau, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["You join LabFlow after learning Terraform. The release pipeline already ships the application, but the infrastructure repository contains YAML templates, CDK code and a SAM directory. Where is the state file, and how do you tell whether a proposed release will replace the database? You’ll trace a storage change through CloudFormation and decide which parts of the platform belong together.",
    "Bạn vừa học Terraform rồi vào đội LabFlow. Đường ống đã phát hành được ứng dụng, nhưng trong kho hạ tầng bạn thấy mẫu YAML, mã CDK và thư mục SAM. Tệp state ở đâu, làm sao biết lần phát hành tới có thay cơ sở dữ liệu không? Bạn sẽ lần theo một thay đổi ở kho lưu trữ qua CloudFormation rồi quyết định phần nào của hệ thống nên đi cùng nhau."],
  noiDung: [
    h("A drawing and a record of the work", "Bản vẽ và sổ nghiệm thu"),
    p("Imagine handing a builder a drawing for a house. The drawing tells the builder what to build, while the inspection record tells you which materials actually went into each room. Infrastructure as code (IaC) puts the drawing in Git. A colleague can review a proposed network change in a pull request and use the same description to build a test environment.",
      "Hình dung bạn giao bản vẽ nhà cho thợ. Bản vẽ cho biết cần xây gì, còn sổ nghiệm thu ghi vật liệu thực tế ở từng phòng. Hạ tầng dưới dạng mã (Infrastructure as Code, IaC) đưa bản vẽ vào Git. Đồng nghiệp có thể duyệt thay đổi mạng qua pull request rồi dùng cùng bản mô tả để dựng môi trường thử."),
    p("With manual console work, often called ClickOps, a missing step can leave production different from staging. A declaration says what outcome you want. State connects a name in that declaration to a real resource, such as the particular S3 bucket that holds LabFlow reports. The tool needs that connection to work out what to create, edit or replace.",
      "Khi bấm tay trên console, cách làm thường gọi là ClickOps, chỉ cần quên một bước là môi trường thật lệch môi trường thử. Bản khai báo nói rõ kết quả mong muốn. Trạng thái (state) nối tên trong bản khai báo với tài nguyên thật, chẳng hạn kho S3 đang chứa báo cáo LabFlow. Công cụ cần mối nối đó để tính phần nào phải tạo, sửa hay thay."),
    p("CloudFormation manages a group of resources as a stack. A change set previews a proposed operation on that group. Drift detection compares supported live settings with expected settings to expose changes made outside the stack. These ideas have familiar counterparts in Terraform, but the failure paths deserve a close look.",
      "CloudFormation quản lý một nhóm tài nguyên thành một stack. Bản xem trước (change set) cho biết thao tác dự kiến trên nhóm đó. Phát hiện sai lệch (drift detection) so cấu hình thực tế được hỗ trợ với cấu hình mong đợi để lộ những sửa đổi bên ngoài stack. Bạn đã gặp các ý tương tự trong Terraform, riêng đường xử lý lỗi cần xem kỹ."),
    h("Eight questions to ask about a repository", "Tám câu hỏi khi mở kho mã"),
    bang([["Question","Câu hỏi"], "CloudFormation", "Terraform"],
      [["Language","Ngôn ngữ"], "YAML / JSON", "HCL"],
      [["Who manages state?","Ai quản lý state?"], ["AWS manages stack records","AWS giữ hồ sơ stack"], ["Team chooses a backend and locking","Đội chọn nơi lưu và cách khoá"]],
      [["Unit of work","Đơn vị"], "Stack", ["Root module and workspace state","Mô-đun gốc và state của workspace"]],
      [["Preview","Xem trước"], "Change set", "terraform plan"],
      [["Failure","Khi lỗi"], ["Normally attempts rollback","Thường thử quay lui"], ["Successful changes can persist","Phần đã chạy có thể còn lại"]],
      [["Live differences","Sai lệch thực tế"], "Drift detection", ["Plan with refresh","Plan có đối chiếu lại"]],
      [["Scope","Phạm vi"], ["AWS ecosystem and extensions","Hệ sinh thái AWS và phần mở rộng"], ["Multiple providers","Nhiều nhà cung cấp"]],
      [["Reorganisation","Tổ chức lại"], ["Retain and import","Giữ lại rồi nhập"], "moved / state mv"]),
    p("Think of Terraform state as a ledger in a safe your team manages. A remote backend stores it where authorised operators can share it. With S3, the team can encrypt the objects, enable versioning and configure locking so two writers cannot commit competing changes. Older setups may use DynamoDB for locking. Check the installed Terraform version before choosing native S3 locking.",
      "State của Terraform giống cuốn sổ đặt trong két do đội quản lý. Nơi lưu từ xa (remote backend) cho phép người có quyền dùng chung. Với S3, đội có thể mã hoá đối tượng, bật lưu phiên bản và cấu hình khoá để hai người khỏi ghi đè nhau. Hệ thống cũ có thể dùng DynamoDB để khoá. Bạn cần xem phiên bản Terraform đang cài trước khi chọn khoá ngay trên S3."),
    p("With CloudFormation, the service keeps the ledger. Look at the stack resources for logical names and physical identifiers, then open Events to reconstruct the order of operations. When a colleague is updating the same stack, wait for the operation to finish and review your proposal against the resulting state. A separate stack can still have dependencies on this one.",
      "Với CloudFormation, dịch vụ giữ sổ. Bạn xem danh sách tài nguyên để tìm tên logic và mã thực tế, rồi mở Events để dựng lại thứ tự thao tác. Khi đồng nghiệp đang cập nhật cùng stack, bạn đợi xong rồi xem lại đề xuất trên trạng thái mới. Stack khác vẫn có thể phụ thuộc vào stack này."),
    h("One bucket, two ways to protect it", "Một kho, hai cách bảo vệ"),
    p("A Terraform configuration can declare the bucket, versioning and public access controls in separate resource blocks. A lifecycle rule called prevent_destroy can reject a destructive plan while that rule remains in the configuration. Removing the entire block also removes the rule. In CloudFormation, a deletion policy tells the service what to do with the resource when it leaves the stack.",
      "Terraform có thể khai báo kho, lưu phiên bản và chặn truy cập công khai ở các khối tài nguyên riêng. Luật vòng đời prevent_destroy có thể bác kế hoạch phá huỷ khi luật còn trong cấu hình. Xoá cả khối cũng xoá luôn luật. Trong CloudFormation, chính sách xoá (deletion policy) chỉ cách xử lý tài nguyên khi nó rời stack."),
    mau("yaml", `AWSTemplateFormatVersion: '2010-09-09'
Resources:
  Reports:
    Type: AWS::S3::Bucket
    DeletionPolicy: Retain
    Properties:
      VersioningConfiguration:
        Status: Enabled
      PublicAccessBlockConfiguration:
        BlockPublicAcls: true
        IgnorePublicAcls: true
        BlockPublicPolicy: true
        RestrictPublicBuckets: true`),
    p("The quoted date identifies the template format. Resources introduces the things to manage, and Reports is the logical name within this stack. Type selects the S3 resource. Retain sits beside Type because it governs CloudFormation’s behaviour. The settings under Properties belong to the bucket itself.",
      "Ngày đặt trong nháy là phiên bản định dạng mẫu. Resources mở danh sách cần quản lý, Reports là tên logic trong stack. Type chọn loại tài nguyên S3. Retain đứng ngang Type vì điều khiển cách CloudFormation xử lý. Các thiết lập trong Properties thuộc về chính kho."),
    p("Enabled keeps object versions. The first two public access switches reject new public access control lists and ignore public grants in existing lists. The third rejects new public bucket policies, and the fourth restricts access when a public policy exists. If you delete this stack, Retain leaves the bucket and objects behind. Record who will manage their ongoing storage costs.",
      "Enabled bật lưu các phiên bản đối tượng. Hai công tắc đầu từ chối danh sách quyền công khai mới và bỏ qua quyền công khai trong danh sách hiện có. Công tắc thứ ba bác chính sách kho công khai mới, công tắc cuối giới hạn truy cập khi có chính sách công khai. Xoá stack này thì Retain để lại kho và đối tượng. Đội cần ghi rõ ai quản lý chi phí lưu tiếp."),
    h("How far can one failure spread?", "Một lỗi lan xa tới đâu?"),
    p("During creation, independent resources can start in parallel. Suppose four succeed and the fifth fails. With default rollback, CloudFormation attempts to undo creation, subject to resource policies and cleanup failures. If the stack reaches ROLLBACK_COMPLETE after failed creation, inspect the original error, fix the template and delete the failed stack before trying again.",
      "Lúc tạo, các tài nguyên độc lập có thể khởi động song song. Giả sử bốn cái thành công, cái thứ năm lỗi. Với chế độ mặc định, CloudFormation thử quay lui (rollback), còn kết quả phụ thuộc chính sách từng tài nguyên và khả năng dọn sạch. Nếu tạo lỗi rồi tới ROLLBACK_COMPLETE, bạn đọc lỗi gốc, sửa mẫu và xoá stack hỏng trước khi tạo lại."),
    p("A failed update can take the stack back to its previous configuration. That still leaves the question of what happened to application data during the attempt. For deletion, check DELETE_FAILED for a nonempty bucket or a security group another resource still uses. Resolve the dependency before retrying.",
      "Một lần cập nhật lỗi có thể đưa stack về cấu hình cũ. Đội vẫn cần kiểm tra dữ liệu ứng dụng đã thay đổi thế nào trong lúc đó. Khi xoá gặp DELETE_FAILED, bạn tìm kho còn đồ hoặc nhóm bảo mật đang được tài nguyên khác dùng. Gỡ phụ thuộc rồi mới thử lại."),
    loi("The team puts the network, database and application in one stack because one deployment seems simpler. Now every daily application change puts the database in the review scope. Separate lifecycles to limit the blast radius, the extent of damage from one mistake.",
      "Đội gom mạng, cơ sở dữ liệu và ứng dụng vào một stack vì nghĩ triển khai một lần sẽ đơn giản. Giờ mỗi lần sửa ứng dụng hằng ngày đều phải rà cả cơ sở dữ liệu. Tách vòng đời giúp thu hẹp phạm vi ảnh hưởng (blast radius) của một lỗi."),
    soDo("A[Git review] --> B[CloudFormation template]\n  B --> C[Stack operation]\n  C --> D[Network]\n  C --> E[Data]\n  C --> F[Application]",
      "A[Duyệt Git] --> B[Mẫu CloudFormation]\n  B --> C[Thao tác stack]\n  C --> D[Mạng]\n  C --> E[Dữ liệu]\n  C --> F[Ứng dụng]"),
    p("The network stack publishes subnet identifiers through Outputs. An Export gives a value a name that a consumer can read with ImportValue in the same account and region. An active import prevents changing or removing that export. For looser coupling, publish a value in Systems Manager Parameter Store and plan how consumers will pick up changes.",
      "Stack mạng công bố mã subnet qua Outputs. Export đặt tên cho giá trị để stack khác đọc bằng ImportValue trong cùng tài khoản và vùng. Khi còn bên nhập, đội không thể sửa giá trị hay gỡ export. Muốn giảm ràng buộc, bạn có thể công bố giá trị qua Systems Manager Parameter Store rồi tính cách bên dùng nhận thay đổi."),
    h("Choosing the tool and reviewing a release", "Chọn công cụ và duyệt phát hành"),
    p("For twenty AWS accounts, a platform team can use StackSets to distribute one baseline through AWS Organizations alongside Control Tower. CDK lets product teams express infrastructure in languages such as TypeScript, while SAM simplifies serverless declarations. Both routes lead to CloudFormation templates. A project spanning AWS and Cloudflare may favour Terraform or OpenTofu for its provider coverage.",
      "Với hai mươi tài khoản AWS, đội nền tảng có thể dùng StackSets để rải cấu hình chuẩn qua AWS Organizations cùng Control Tower. CDK cho đội sản phẩm mô tả hạ tầng bằng ngôn ngữ như TypeScript, còn SAM rút gọn khai báo ứng dụng không máy chủ. Cả hai đường đều dẫn tới mẫu CloudFormation. Dự án dùng cả AWS và Cloudflare có thể chọn Terraform hoặc OpenTofu nhờ phạm vi nhà cung cấp."),
    p("The commands below are for reading only and were not run. Executing a change set can create billable resources. Before a real deployment, agree on a cleanup plan for the stack and any retained storage. Assume an existing stack, an authorised lab profile and a changed template.",
      "Các lệnh dưới đây chỉ để đọc hiểu, chưa chạy. Thực thi change set có thể tạo tài nguyên tính phí. Trước khi triển khai thật, đội cần có kế hoạch dọn stack và kho được giữ lại. Ví dụ giả định đã có stack, hồ sơ lab đủ quyền và mẫu đã sửa."),
    mau("bash", `aws cloudformation validate-template --template-body file://reports.yml
aws cloudformation create-change-set --stack-name reports --change-set-name review --change-set-type UPDATE --template-body file://reports.yml
aws cloudformation describe-change-set --stack-name reports --change-set-name review
aws cloudformation execute-change-set --stack-name reports --change-set-name review
aws cloudformation detect-stack-drift --stack-name reports`),
    p("Validation checks the template before the second command requests an update preview. Wait for the preview and inspect each action and Replacement flag in the description. Execute only after approval. The last command starts a separate drift check. Use its detection identifier to check completion before reading resource differences.",
      "Lệnh đầu kiểm mẫu, lệnh thứ hai xin bản xem trước cập nhật. Bạn đợi bản xem trước rồi đọc từng hành động và cờ Replacement trong phần mô tả. Chỉ thực thi sau khi duyệt. Lệnh cuối khởi động lượt dò lệch riêng. Dùng mã lượt dò để kiểm tra hoàn tất trước khi đọc chênh lệch từng tài nguyên."),
    p("The Capital One incident illustrates how a vulnerable entry point and excessive permissions can expose stored data. Lock down Terraform state because it can contain sensitive values. Keep secrets out of Outputs, use a secrets store and restrict the CloudFormation service role. Someone who can update a stack may be able to use that role indirectly. Review CloudTrail activity alongside periodic drift checks.",
      "Sự cố Capital One minh hoạ cách điểm vào có lỗ hổng kết hợp quyền quá rộng làm lộ dữ liệu lưu trữ. Đội cần khoá chặt state Terraform vì có thể chứa giá trị nhạy cảm. Đưa bí mật vào kho chuyên dụng, tránh Outputs và giới hạn vai trò dịch vụ của CloudFormation. Người có quyền cập nhật stack có thể dùng gián tiếp vai trò đó. Đội đối chiếu hoạt động CloudTrail với các lượt dò lệch định kỳ."),
  ],
  phut: 25,
  viec: [
    ["Rebuild six comparison rows from memory. Add public access controls and Retain to a bucket declaration, then explain what happens when the stack disappears.", "Tự kẻ lại sáu dòng so sánh. Thêm chặn truy cập công khai và Retain vào khai báo kho rồi giải thích chuyện gì xảy ra khi stack biến mất."],
    ["Draw three LabFlow stacks for VPC, RDS and ECS. Label the values passed between them and choose a tool for each of the two projects above.", "Vẽ ba stack LabFlow cho VPC, RDS và ECS. Ghi giá trị truyền giữa chúng rồi chọn công cụ cho hai dự án trên."],
  ],
  giai: [
    p("Compare language, state, deployment unit, preview, failure and provider scope against the table. The sample bucket uses all four public access switches. Retain leaves the bucket available for a later import, which brings an existing resource under stack management.",
      "Đối chiếu ngôn ngữ, state, đơn vị triển khai, xem trước, xử lý lỗi và phạm vi với bảng. Mẫu kho dùng đủ bốn công tắc chặn truy cập công khai. Retain để lại kho để sau này có thể nhập tài nguyên hiện có vào stack quản lý."),
    p("Network supplies subnet identifiers to Data and Application. Data publishes a database endpoint for Application, with credentials stored separately. Choose StackSets for the shared AWS baseline and Terraform for the mixed-provider project. Document which tool owns each object so two tools never compete over one bucket.",
      "Mạng cấp mã subnet cho Dữ liệu và Ứng dụng. Dữ liệu công bố điểm kết nối cơ sở dữ liệu cho Ứng dụng, thông tin đăng nhập lưu riêng. Chọn StackSets cho chuẩn AWS chung và Terraform cho dự án nhiều nhà cung cấp. Ghi rõ công cụ sở hữu từng đối tượng để tránh hai bên tranh quản lý cùng kho."),
  ],
  tuKiem: [
    [["Where is the CloudFormation state file?", "Tệp state CloudFormation ở đâu?"],
      ["AWS manages the stack records internally. You can inspect resource identifiers and events without building a state backend.", "AWS giữ hồ sơ stack bên trong dịch vụ. Bạn xem mã tài nguyên và sự kiện mà không cần dựng nơi lưu state."]],
    [["What happens when the fifth resource fails?", "Tài nguyên thứ năm lỗi thì sao?"],
      ["By default CloudFormation attempts to undo the creation. Check each event because a retention rule or a failed cleanup can leave resources behind.", "Mặc định CloudFormation thử hoàn tác lượt tạo. Bạn kiểm từng sự kiện vì luật giữ lại hoặc lỗi dọn có thể để sót tài nguyên."]],
    [["Does Retain stop a delete request?", "Retain có chặn yêu cầu xoá không?"],
      ["It preserves the resource when the stack releases it. Termination protection blocks direct deletion of the protected stack until someone disables it.", "Chính sách giữ tài nguyên khi stack bỏ quản lý. Termination Protection chặn xoá trực tiếp stack được bảo vệ tới khi có người tắt."]],
    [["Why can a network export block a release?", "Sao export mạng có thể chặn phát hành?"],
      ["Consumers rely on a stable exported value. Move them to a second export before retiring the original.", "Bên dùng cần giá trị xuất ổn định. Bạn chuyển họ sang export thứ hai trước khi bỏ bản cũ."]],
  ],
  phongVan: [
    [["How would you protect production RDS?", "Bạn bảo vệ RDS thật thế nào?"],
      ["I’d check Replacement in the change set and use a stack policy to restrict updates to the database. I’d also set deletion and replacement policies, enable termination protection and test a restore before a risky change.", "Em xem Replacement trong change set và dùng stack policy để hạn chế cập nhật cơ sở dữ liệu. Em còn đặt chính sách xoá và thay thế, bật bảo vệ stack và thử khôi phục trước thay đổi rủi ro."]],
    [["Would you standardise on a single tool?", "Bạn có chuẩn hoá một công cụ duy nhất không?"],
      ["I’d start with ownership. If the platform team already distributes controls through StackSets, I’d keep that boundary and let the application team use Terraform or CDK where it fits.", "Em bắt đầu từ quyền quản lý. Nếu đội nền tảng đã rải kiểm soát qua StackSets thì em giữ ranh giới ấy và để đội ứng dụng chọn Terraform hay CDK theo nhu cầu."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-2-template", "Read a template from inputs to outputs.", "Đọc mẫu từ đầu vào tới đầu ra."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-11-1-vi-sao", "Terraform", "Terraform"),
  ],
});
