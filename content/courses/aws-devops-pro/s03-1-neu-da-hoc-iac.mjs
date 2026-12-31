import { bai, h, p, loi, bang, mau, link, soDo } from "./_chung.mjs";

export default bai({
lead: ["You join LabFlow after learning Terraform. The release pipeline already ships the application, but the infrastructure repository contains YAML templates, CDK code and a SAM directory. Where is the state file, and how do you tell whether a proposed release will replace the database? You’ll trace a storage change through CloudFormation and decide which parts of the platform belong together.",
    "Bạn vừa học Terraform rồi vào đội LabFlow. Đường ống đã phát hành được ứng dụng, nhưng trong kho hạ tầng bạn thấy mẫu YAML, mã CDK và thư mục SAM. Tệp state ở đâu, làm sao biết lần phát hành tới có thay cơ sở dữ liệu không? Bạn sẽ lần theo một thay đổi ở kho lưu trữ qua CloudFormation rồi quyết định phần nào của hệ thống nên đi cùng nhau."],
  noiDung: [
    h("A drawing and a record of the work", "Bản vẽ và sổ nghiệm thu"),
    p("Imagine handing a builder a drawing for a house. The drawing tells the builder what to build, while the inspection record tells you which materials actually went into each room. Infrastructure as code (IaC) puts the drawing in Git. A colleague can review a proposed network change in a pull request and use the same description to build a test environment.",
      "Hình dung bạn giao bản vẽ nhà cho thợ. Bản vẽ cho biết cần xây gì, còn sổ nghiệm thu ghi vật liệu thực tế ở từng phòng. Hạ tầng dưới dạng mã (Infrastructure as Code, IaC) đưa bản vẽ vào Git. Đồng nghiệp có thể duyệt thay đổi mạng qua pull request rồi dùng cùng bản mô tả để dựng môi trường thử."),
    p("Suppose LabFlow needs a second test environment. If you build it by clicking through the console, a practice called ClickOps, you can easily forget the setting that keeps older reports. With a declaration in Git, you can repeat the setup. But when you edit that declaration next week, how does the tool know which bucket to update? Its <strong>state</strong> connects the name in the file to the bucket it created for this particular environment.",
      "Giả sử LabFlow cần thêm một môi trường thử. Nếu dựng bằng cách bấm từng chỗ trên console, cách làm thường gọi là ClickOps, bạn rất dễ quên bật lưu bản cũ của báo cáo. Có bản khai báo trong Git thì bạn dựng lại được, nhưng tuần sau sửa tệp, làm sao công cụ biết phải sửa kho nào? Nó tra <strong>state</strong>, tức sổ ghi tên trong tệp ứng với kho thật nào ở từng môi trường."),
    p("LabFlow wants the bucket and its access rules to travel together. CloudFormation manages that group as a <strong>stack</strong>, so you can ask for a <strong>change set</strong> showing what the next update would do before you approve it. If your question is whether someone already changed a rule in the console, run <strong>drift detection</strong> instead. It checks supported live settings against the values the stack expects.",
      "LabFlow muốn quản lý kho và các luật truy cập cùng nhau. CloudFormation gom chúng thành một <strong>stack</strong> để bạn có thể xin <strong>change set</strong>, tức bản xem trước cho biết lần cập nhật tới sẽ làm gì trước khi bạn duyệt. Còn nếu muốn biết ai đó đã sửa luật trên console chưa, bạn dùng <strong>drift detection</strong> để so những thiết lập thực tế mà dịch vụ đọc được với giá trị stack mong đợi."),
    h("Eight questions to ask about a repository", "Tám câu hỏi khi mở kho mã"),
    bang([["Question","Câu hỏi"], "CloudFormation", "Terraform"],
      [["Language","Ngôn ngữ"], "YAML / JSON", "HCL"],
      [["Who manages state?","Ai quản lý state?"], ["AWS manages stack records","AWS giữ hồ sơ stack"], ["Team chooses a backend and locking","Đội chọn nơi lưu và cách khoá"]],
      [["Unit of work","Đơn vị"], "Stack", ["Root module and workspace state","Mô-đun gốc và state của workspace"]],
      [["Preview","Xem trước"], "Change set", "terraform plan"],
      [["Failure","Khi lỗi"], ["Normally attempts rollback","Thường thử quay lui"], ["Successful changes can persist","Phần đã chạy có thể còn lại"]],
      [["Live differences","Sai lệch thực tế"], "Drift detection", ["Plan with refresh","Plan có đối chiếu lại"]],
      [["Scope","Phạm vi"], ["AWS ecosystem and extensions","Hệ sinh thái AWS và phần mở rộng"], ["Multiple providers","Nhiều nhà cung cấp"]],
      [["Reorganisation","Tổ chức lại"], ["<strong>Stack refactoring</strong> (move or rename resources, split or merge stacks)","<strong>Stack refactoring</strong> (dời tài nguyên, đổi tên logic, tách hoặc gộp stack)"], "moved / state mv"]),
    p("Two engineers working on the same Terraform project need a shared ledger. With S3 as the remote backend, they can encrypt the file and keep previous versions for recovery. To prevent simultaneous writes, set <code>use_lockfile = true</code> in a new project because the default is false, which leaves locking off. DynamoDB locking is deprecated and will be removed in a future release.",
      "Hai kỹ sư cùng làm dự án Terraform cần chung một cuốn sổ. Dùng S3 làm nơi lưu từ xa (remote backend), đội có thể mã hoá tệp và giữ phiên bản cũ để phục hồi. Để tránh hai người ghi cùng lúc, dự án mới đặt <code>use_lockfile = true</code> vì mặc định là false, tức không khoá. Cách khoá bằng DynamoDB đã bị đánh dấu ngừng dùng và sẽ bị gỡ ở một bản sau."),
    p("When a colleague says the LabFlow bucket has changed, open the stack’s resource list. You can match the logical name Reports to the physical identifier AWS assigned, then look in Events to see what happened to it. CloudFormation coordinates updates to the same stack, so let your colleague finish and review your proposal against the new state. If another stack uses the bucket, check that dependency too.",
      "Khi đồng nghiệp báo kho LabFlow vừa thay đổi, bạn mở danh sách tài nguyên của stack để đối chiếu tên logic Reports với mã AWS cấp cho kho thật. Muốn biết chuyện gì vừa xảy ra với kho ấy, bạn mở Events. CloudFormation điều phối các lượt cập nhật trên cùng stack nên bạn đợi đồng nghiệp làm xong rồi xem lại đề xuất của mình trên trạng thái mới. Nếu stack khác cũng dùng kho ấy, bạn cần kiểm xem thay đổi có ảnh hưởng tới bên đó không."),
    p("Since 6 February 2025, CloudFormation stack refactoring has let LabFlow move Reports to a separate stack or change its logical name while keeping the actual bucket. Keep configuration changes for a separate update, and check both stacks for an attached stack policy because that prevents refactoring. For unsupported resource types, the team can fall back to retaining and importing the resource.",
      "Từ 06/02/2025, LabFlow có thể dùng stack refactoring để chuyển Reports sang stack riêng hoặc đổi tên logic mà vẫn giữ kho thật. Bạn dành việc đổi cấu hình cho lần cập nhật khác và kiểm cả hai stack vì chỉ cần một stack đang gắn stack policy là không refactor được. Với loại tài nguyên chưa hỗ trợ, đội có thể giữ lại rồi nhập vào stack mới."),
    h("One bucket, two ways to protect it", "Một kho, hai cách bảo vệ"),
    p("In Terraform you can put the bucket, versioning and public access controls in separate resource blocks. If you add <code>prevent_destroy</code> to the bucket’s lifecycle rules, Terraform can reject a plan that would destroy it. Delete the whole block and the rule disappears with it. In the CloudFormation example below, the deletion policy tells AWS what to do with the bucket when it leaves the stack.",
      "Trong Terraform, bạn có thể khai báo kho, lưu phiên bản và chặn truy cập công khai ở các khối riêng. Nếu thêm <code>prevent_destroy</code> vào luật vòng đời của kho, Terraform có thể bác kế hoạch xoá kho ấy. Nhưng xoá cả khối thì luật cũng mất theo. Ở mẫu CloudFormation dưới đây, chính sách xoá (deletion policy) cho AWS biết phải làm gì với kho khi nó rời stack."),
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
    p("Read the quoted date as the version of the template format. Under Resources, the team gives the bucket the logical name Reports and uses Type to tell CloudFormation which kind of resource to create. Why does DeletionPolicy sit beside Type? It tells CloudFormation how to handle the bucket, while Properties describes the settings S3 should apply to it.",
      "Ngày trong nháy cho biết phiên bản định dạng mẫu. Dưới Resources, đội đặt tên logic cho kho là Reports rồi dùng Type để cho CloudFormation biết cần tạo loại tài nguyên nào. Vì sao DeletionPolicy đứng ngang hàng với Type? Dòng này chỉ cách CloudFormation xử lý kho, còn phần Properties bên dưới mô tả những thiết lập mà S3 sẽ áp dụng cho kho ấy."),
    p("With versioning enabled, replacing a report leaves an older copy that LabFlow can recover. The next four settings address two ways a report might become public. BlockPublicAcls rejects new public access lists and IgnorePublicAcls disregards existing public grants. BlockPublicPolicy rejects new public bucket policies, while RestrictPublicBuckets limits access when a public policy exists.",
      "Khi bật lưu phiên bản, LabFlow có thể lấy lại bản cũ nếu ai đó ghi đè báo cáo. Bốn dòng tiếp theo xử lý hai đường khiến báo cáo có thể bị công khai. BlockPublicAcls bác danh sách quyền công khai mới, còn IgnorePublicAcls bỏ qua quyền công khai đã cấp trong danh sách cũ. BlockPublicPolicy bác chính sách kho công khai mới, còn RestrictPublicBuckets giới hạn truy cập khi kho đã có chính sách công khai."),
    h("How far can one failure spread?", "Một lỗi lan xa tới đâu?"),
    p("Suppose CloudFormation starts five independent resources in parallel and four succeed before the fifth fails. By default it tries to undo the creation, a process called <strong>rollback</strong>. Even if the stack reaches ROLLBACK_COMPLETE, the Reports bucket can survive because of Retain, and storage charges continue. Find the original error in Events, check what remains and fix the template before deleting the failed stack and starting again.",
      "Giả sử CloudFormation tạo song song năm tài nguyên độc lập, bốn cái xong rồi cái thứ năm báo lỗi. Mặc định dịch vụ sẽ thử hoàn tác lượt tạo, gọi là <strong>rollback</strong>. Ngay cả khi stack tới ROLLBACK_COMPLETE, kho Reports vẫn có thể còn vì có Retain và đội vẫn trả phí lưu trữ. Bạn tìm lỗi đầu tiên trong Events, xem còn tài nguyên nào rồi sửa mẫu trước khi xoá stack hỏng và tạo lại."),
    p("An update can roll back to the previous configuration while customers continue submitting orders. Check those orders separately because reverting infrastructure cannot undo application writes. If deleting a stack ends in DELETE_FAILED, look for the first resource that refused deletion. A bucket may still contain objects, or another service may still use a security group you tried to remove.",
      "Trong lúc stack quay về cấu hình cũ sau một lần cập nhật lỗi, khách vẫn có thể gửi đơn hàng. Bạn cần kiểm riêng các đơn ấy vì hoàn tác hạ tầng không hoàn tác thao tác ghi của ứng dụng. Nếu xoá stack gặp DELETE_FAILED, bạn tìm tài nguyên đầu tiên không xoá được. Có thể kho vẫn còn đồ, hoặc dịch vụ khác vẫn dùng nhóm bảo mật mà bạn định gỡ."),
    loi("The team puts the network, database and application in one stack because one deployment seems simpler. Now every daily application change puts the database in the review scope. Separate lifecycles to limit the blast radius, the extent of damage from one mistake.",
      "Đội gom mạng, cơ sở dữ liệu và ứng dụng vào một stack vì nghĩ triển khai một lần sẽ đơn giản. Giờ mỗi lần sửa ứng dụng hằng ngày đều phải rà cả cơ sở dữ liệu. Tách vòng đời giúp thu hẹp phạm vi ảnh hưởng (blast radius) của một lỗi."),
    soDo("A[Git review] --> B[CloudFormation template]\n  B --> C[Stack operation]\n  C --> D[Network]\n  C --> E[Data]\n  C --> F[Application]",
      "A[Duyệt Git] --> B[Mẫu CloudFormation]\n  B --> C[Thao tác stack]\n  C --> D[Mạng]\n  C --> E[Dữ liệu]\n  C --> F[Ứng dụng]"),
    p("The application needs a subnet identifier even if its team never touches the network stack. The network team can publish the identifier in Outputs and give it an Export name. The application reads that name through ImportValue in the same account and region, which prevents the network team from changing or removing the export while it is in use. If the teams need to change the value independently, they can publish it in Systems Manager Parameter Store and agree when consumers will read it again.",
      "Dù đội ứng dụng không đụng tới stack mạng, họ vẫn cần mã subnet để đặt máy. Đội mạng có thể đưa mã đó vào Outputs rồi đặt tên bằng Export. Trong cùng tài khoản và vùng, ứng dụng đọc tên ấy qua ImportValue, nên đội mạng không thể đổi giá trị hay gỡ export khi vẫn còn bên dùng. Nếu hai đội muốn đổi giá trị độc lập, họ có thể ghi vào Systems Manager Parameter Store rồi thống nhất lúc nào bên dùng sẽ đọc lại."),
    p("If the application runs in another region or account, <code>Fn::GetStackOutput</code> can read the network stack’s Outputs directly without an export. This is a weak reference. The network team can change or delete the source without blocking the operation or notifying the application team. The consumer reads the value again only when it creates or updates its stack.",
      "Nếu ứng dụng chạy ở vùng hoặc tài khoản khác, <code>Fn::GetStackOutput</code> có thể đọc thẳng Outputs của stack mạng mà không cần Export. Đây là tham chiếu yếu vì đội mạng có thể đổi hoặc xoá nguồn mà không bị chặn, còn đội ứng dụng không nhận được thông báo. Bên dùng chỉ đọc lại giá trị khi tạo hoặc cập nhật stack."),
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
    p("The first command checks the file, and the second asks what would change in the existing reports stack. Once the preview is ready, use the third command to see whether a proposed edit would replace the bucket. Only the fourth command applies the approved plan. The last command starts a separate check for manual changes and returns an identifier you can use to follow its progress.",
      "Lệnh đầu kiểm tệp, còn lệnh thứ hai hỏi stack reports hiện có sẽ thay đổi ra sao. Khi bản xem trước sẵn sàng, bạn dùng lệnh thứ ba để xem lần sửa này có thay cả kho không. Chỉ tới lệnh thứ tư thì kế hoạch đã duyệt mới được áp dụng. Lệnh cuối bắt đầu lượt kiểm sửa tay riêng và trả mã để bạn theo dõi tiến độ."),
    p("In the Capital One breach, an attacker exploited a misconfigured web firewall and used the permissions of a cloud role to read data from S3. For LabFlow, the same question applies to the deployment role. If someone who can edit a stack can also make that role read every bucket, restricting their personal account will do little. Limit the service role, protect Terraform state and keep secrets out of Outputs.",
      "Trong vụ Capital One, kẻ tấn công lợi dụng tường lửa web cấu hình sai rồi dùng quyền của một vai trò trên cloud để đọc dữ liệu từ S3. Ở LabFlow, bạn thử đặt câu hỏi tương tự cho vai trò triển khai. Nếu người sửa stack có thể khiến vai trò ấy đọc mọi kho, chỉ giới hạn tài khoản cá nhân của họ sẽ chẳng giúp được nhiều. Đội cần giới hạn vai trò dịch vụ, bảo vệ state Terraform và tránh xuất bí mật qua Outputs."),
  ],
  phut: 25,
  viec: [
    ["Rebuild six comparison rows from memory. Add public access controls and Retain to a bucket declaration, then explain what happens when the stack disappears.", "Tự kẻ lại sáu dòng so sánh. Thêm chặn truy cập công khai và Retain vào khai báo kho rồi giải thích chuyện gì xảy ra khi stack biến mất."],
    ["Draw three LabFlow stacks for VPC, RDS and ECS. Label the values passed between them and choose a tool for each of the two projects above.", "Vẽ ba stack LabFlow cho VPC, RDS và ECS. Ghi giá trị truyền giữa chúng rồi chọn công cụ cho hai dự án trên."],
  ],
  giai: [
    p("Compare your six rows with the table. The four public access settings protect the reports, and Retain leaves the bucket behind when the stack disappears. If the resource type lacks refactoring support, keeping it and importing it into another stack is still an option.",
      "Bạn đối chiếu sáu dòng với bảng. Bốn thiết lập chặn truy cập công khai bảo vệ báo cáo, còn Retain để lại kho khi stack biến mất. Nếu loại tài nguyên chưa hỗ trợ refactor, đội vẫn có thể giữ lại rồi nhập vào stack khác."),
    p("Network supplies subnet identifiers to Data and Application. Data publishes a database endpoint for Application, with credentials stored separately. Choose StackSets for the shared AWS baseline and Terraform for the mixed-provider project. Document which tool owns each object so two tools never compete over one bucket.",
      "Mạng cấp mã subnet cho Dữ liệu và Ứng dụng. Dữ liệu công bố điểm kết nối cơ sở dữ liệu cho Ứng dụng, thông tin đăng nhập lưu riêng. Chọn StackSets cho chuẩn AWS chung và Terraform cho dự án nhiều nhà cung cấp. Ghi rõ công cụ sở hữu từng đối tượng để tránh hai bên tranh quản lý cùng kho."),
  ],
  tuKiem: [
    [["Where is the CloudFormation state file?", "Tệp state CloudFormation ở đâu?"],
      ["AWS manages the stack records internally. You can inspect resource identifiers and events without building a state backend.", "AWS giữ hồ sơ stack bên trong dịch vụ. Bạn xem mã tài nguyên và sự kiện mà không cần dựng nơi lưu state."]],
    [["What happens when the fifth resource fails?", "Tài nguyên thứ năm lỗi thì sao?"],
      ["By default CloudFormation attempts to undo the creation. Check each event because a retention rule or a failed cleanup can leave resources behind.", "Mặc định CloudFormation thử hoàn tác lượt tạo. Bạn kiểm từng sự kiện vì luật giữ lại hoặc lỗi dọn có thể để sót tài nguyên."]],
    [["Does Retain stop a delete request?", "Retain có chặn yêu cầu xoá không?"],
      ["Retain lets the stack release the bucket while its reports stay in S3. To stop someone deleting the stack itself, enable termination protection.","Retain cho phép stack bỏ quản lý kho trong khi báo cáo vẫn nằm trên S3. Muốn chặn người xoá cả stack, bạn bật Termination Protection."]],
    [["Why can a network export block a release?", "Sao export mạng có thể chặn phát hành?"],
      ["An application stack still imports the subnet identifier, so the network team cannot change the export. Move the application to a second name before removing the old one.","Stack ứng dụng còn nhập mã subnet nên đội mạng chưa thể đổi export. Bạn chuyển ứng dụng sang tên thứ hai rồi mới bỏ tên cũ."]],
  ],
  phongVan: [
    [["How would you protect production RDS?", "Bạn bảo vệ RDS thật thế nào?"],
      ["I’d check Replacement in the change set and use a stack policy to restrict updates to the database. I’d also set deletion and replacement policies, enable termination protection and test a restore before a risky change.", "Em xem Replacement trong change set và dùng stack policy để hạn chế cập nhật cơ sở dữ liệu. Em còn đặt chính sách xoá và thay thế, bật bảo vệ stack và thử khôi phục trước thay đổi rủi ro."]],
    [["Would you standardise on a single tool?", "Bạn có chuẩn hoá một công cụ duy nhất không?"],
      ["I’d first ask who owns each resource. If the platform team uses StackSets for the account baseline, I’d keep that arrangement and let the application team choose Terraform or CDK for its own stacks.","Em hỏi trước từng tài nguyên do ai quản lý. Nếu đội nền tảng dùng StackSets để áp cấu hình chung cho các tài khoản, em giữ cách ấy rồi để đội ứng dụng chọn Terraform hoặc CDK cho phần của họ."]],
  ],
  tiep: link("aws-devops-pro", "adp-3-2-template", "Read a template from inputs to outputs.", "Đọc mẫu từ đầu vào tới đầu ra."),
  lien: [
    link("infrastructure-as-code", "iac-1-1-khai-bao", "Declarative infrastructure", "Hạ tầng khai báo"),
    link("cloud-aws", "aws-11-1-vi-sao", "Terraform", "Terraform"),
  ],
});
