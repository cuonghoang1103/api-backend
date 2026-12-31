import { bai, p, h, soDo, loi, link, mau, chay, bang } from './_chung.mjs';

export const phanCap = bai({
  lead: ['You know AWS Organizations well. On Monday you inherit an Azure environment for the web team and a Google Cloud project for analytics. One engineer has Editor on the parent folder and another wants to put test and production in separate resource groups. You’ll map the hierarchy, trace inherited access and test a region rule before approving the design.',
    'Bạn đã quen AWS Organizations. Sáng thứ Hai, bạn nhận môi trường Azure của đội web và dự án Google Cloud cho phân tích. Một kỹ sư có quyền Editor trên thư mục cha, người khác muốn tách thử và sản xuất bằng hai nhóm tài nguyên. Bạn sẽ đối chiếu cây tổ chức, lần quyền kế thừa và thử luật vùng trước khi duyệt thiết kế.'],
  noiDung: [
    h('Finding the right floor', 'Tìm đúng tầng'),
    p('Imagine three chains of shopping centers. Headquarters sets rules for the whole chain, divisions group similar shops and each shop has a lock and a meter. Within a shop, shelves organize stock that can be moved together. The trouble starts when you assume that each shelf has its own meter or that a key to headquarters opens only one shop.',
      'Hãy hình dung ba chuỗi trung tâm thương mại. Trụ sở đặt nội quy chung, từng khối ngành gom các gian hàng tương tự, còn mỗi gian có khoá và đồng hồ điện riêng. Bên trong, kệ hàng giúp gom đồ cần di chuyển cùng nhau. Bạn sẽ gặp rắc rối nếu nghĩ mỗi kệ có đồng hồ điện riêng hay chìa khoá cấp ở trụ sở chỉ mở được một gian.'),
    p('On Azure the Microsoft Entra tenant is the company directory for users and groups. At the top of the management hierarchy sits the root management group. Below it, nested management groups let you apply policies and roles to several subscriptions at once. If LabFlow needs separate quotas and cost reporting for testing and production, the subscription is a useful boundary to consider.',
      'Trên Azure, Microsoft Entra tenant là danh bạ người dùng và nhóm của công ty. Đứng đầu cây quản trị là nhóm quản lý gốc. Các nhóm quản lý (management group) lồng nhau bên dưới giúp bạn áp chính sách và vai trò cho nhiều thuê bao cùng lúc. Nếu LabFlow cần tách hạn mức và báo cáo chi phí cho thử nghiệm và sản xuất, thuê bao (subscription) là ranh giới đáng cân nhắc.'),
    p('A resource group sits inside the subscription. It can hold the VM, network and database that share a lifecycle. Suppose the team rebuilds the web application by deleting its resource group. If the shared booking database is inside, the database can be deleted too. That is a good reason to give it a separate lifecycle.',
      'Nhóm tài nguyên (resource group) nằm trong thuê bao, có thể gom máy ảo, mạng và cơ sở dữ liệu cùng vòng đời. Giả sử đội xoá nhóm rồi dựng lại ứng dụng web. Nếu cơ sở dữ liệu đặt phòng dùng chung nằm trong nhóm ấy thì nó cũng có thể bị xoá theo. Vì vậy bạn cần tách vòng đời của dữ liệu ra khỏi ứng dụng.'),
    h('Azure Landing Zone', 'Nền tổ chức trên Azure'),
    p('In Microsoft’s Azure landing zone design, an intermediate root management group sits just below the tenant root. The branches in the diagram start there. Platform contains subscriptions for identity, management, connectivity and security. LabFlow can use the shared hub without giving its engineers permission to change routes for other products.',
      'Trong mẫu Azure Landing Zone của Microsoft, nhóm quản lý gốc trung gian nằm ngay dưới gốc tenant. Các nhánh trong sơ đồ bắt đầu từ nhóm trung gian này. Platform có các thuê bao dành cho danh tính, quản trị, kết nối và bảo mật. Nhờ vậy LabFlow dùng được mạng trung tâm mà kỹ sư ứng dụng không cần quyền đổi tuyến của sản phẩm khác.'),
    soDo('A[Intermediate root] --> B[Platform]\n  A --> C[Landing Zones]\n  A --> D[Sandbox]\n  A --> E[Decommissioned]\n  C --> F[Corp]\n  C --> G[Online]',
      'A[Gốc trung gian] --> B[Nền tảng]\n  A --> C[Ứng dụng]\n  A --> D[Thử nghiệm]\n  A --> E[Decommissioned]\n  C --> F[Nội bộ]\n  C --> G[Trực tuyến]'),
    p('The web portal may belong under Online, while an internal report that needs private access to the hub may fit under Corp. Sandbox subscriptions are isolated from both and have less restrictive policies to allow experiments. That freedom makes a budget alert useful. Subscriptions awaiting closure can move to Decommissioned. A provisioning process using Bicep or Terraform can repeat the approved setup.',
      'Cổng web có thể nằm dưới Online, còn báo cáo nội bộ cần kết nối riêng tới mạng trung tâm có thể thuộc Corp. Thuê bao Sandbox được cách ly khỏi cả hai nhánh và có chính sách thoáng hơn để mọi người thử nghiệm. Vì vậy đội nên đặt cảnh báo ngân sách. Thuê bao chờ đóng có thể chuyển sang Decommissioned. Quy trình cấp thuê bao bằng Bicep hoặc Terraform giúp lặp lại cấu hình đã duyệt.'),
    p('Suppose a developer can create a VM. Azure role-based access control (RBAC) answers whether that person has the necessary role. Azure Policy can check whether the requested location is acceptable. A policy initiative groups several rules. Some effects, such as Modify and DeployIfNotExists, can help correct supported configurations when the necessary permissions are in place.',
      'Giả sử lập trình viên được tạo máy ảo. Kiểm soát truy cập theo vai trò (RBAC) trên Azure cho biết người ấy có vai trò cần thiết không. Azure Policy xét thêm vùng yêu cầu có hợp lệ không. Một bộ chính sách (policy initiative) gom các luật liên quan. Với cấu hình được hỗ trợ và đủ quyền, hiệu ứng Modify hay DeployIfNotExists có thể giúp sửa sai lệch.'),
    loi('The team sees a violation on the dashboard and assumes that Audit blocked the VM. The machine is already running in the unapproved region. Audit records the mismatch, while Deny can prevent creation. A test request in a pilot subscription helps you distinguish those two outcomes.',
      'Đội thấy bảng tuân thủ báo vi phạm nên tưởng Audit đã chặn máy. Thực ra máy vẫn chạy ở vùng chưa duyệt. Audit ghi nhận sai lệch, còn Deny có thể ngăn tạo mới. Thử một yêu cầu trong thuê bao thí điểm giúp bạn phân biệt hai kết quả ấy.'),
    h('Google Cloud and the separate bill', 'Google Cloud và sổ thanh toán riêng'),
    p('On Google Cloud, the organization node is associated with the company’s identity domain. Folders group projects by environment or business need. LabFlow can put analytics in a project with its own enabled APIs and storage. A Cloud Billing account can pay for projects under different folders, so the billing links need a separate place on the drawing.',
      'Trên Google Cloud, nút tổ chức gắn với miền danh tính doanh nghiệp. Thư mục (folder) gom dự án theo môi trường hoặc nhu cầu nghiệp vụ. LabFlow có thể đặt phần phân tích trong một dự án (project) có API và kho lưu trữ riêng. Tài khoản Cloud Billing có thể trả tiền cho dự án thuộc nhiều thư mục, nên liên kết thanh toán cần được vẽ riêng.'),
    p('A role granted on a folder can reach its descendants. Suppose the production folder holds four projects with three services each. A broad grant at that level can affect four projects and potentially twelve services. Moving the grant to a single project narrows that path to three services. Other inherited roles may still give the person access elsewhere.',
      'Vai trò cấp trên thư mục có thể truyền xuống các nhánh con. Giả sử thư mục sản xuất có bốn dự án, mỗi dự án ba dịch vụ. Quyền rộng ở đó có thể ảnh hưởng cả bốn dự án, tức tới 12 dịch vụ. Chuyển lần gán vào một dự án thu hẹp đường truy cập ấy còn ba dịch vụ. Người dùng vẫn có thể còn quyền khác được kế thừa.'),
    p('Organization Policy constrains resource configuration. A Boolean constraint can prevent new service account keys, while a list constraint can restrict supported resource locations. IAM deny policies address permissions. A Google Cloud tag can participate in a policy condition. A label helps you filter resources or analyze costs, but cannot substitute for that tag.',
      'Organization Policy giới hạn cách cấu hình tài nguyên. Ràng buộc bật tắt (Boolean) có thể ngăn tạo khoá tài khoản dịch vụ mới, còn ràng buộc danh sách giới hạn nơi đặt tài nguyên được hỗ trợ. Chính sách IAM Deny xét quyền truy cập. Thẻ (tag) Google Cloud có thể tham gia điều kiện chính sách. Nhãn (label) giúp lọc tài nguyên hay phân tích chi phí nhưng không thay được thẻ ấy.'),
    bang([['Scope','Phạm vi'],'AWS','Azure','Google Cloud'],
      [['Root','Gốc'],'Organizations','Root group','Organization'],
      [['Grouping','Gom nhóm'],'OU','Management group','Folder'],
      [['Isolation','Cách ly'],'Account','Subscription','Project'],
      [['Controls','Kiểm soát'],'SCP / RCP','Azure Policy','Org Policy / IAM Deny'],
      [['Foundation','Nền tảng'],'Control Tower','Landing Zone','Foundation toolkit']),
    p('The table gives you a starting point for comparing the designs. Two Azure resource groups may share subscription quotas. An Editor grant on a Google Cloud folder may reach sensitive projects. These differences explain why translating a diagram by replacing the names of the boxes can miss the most important boundary.',
      'Bảng giúp bạn bắt đầu đối chiếu thiết kế. Hai nhóm tài nguyên Azure có thể dùng chung hạn mức thuê bao. Quyền Editor ở thư mục Google Cloud có thể tới dự án nhạy cảm. Vì vậy nếu chỉ đổi tên từng ô trong sơ đồ, bạn dễ bỏ sót ranh giới quan trọng nhất.'),
    p('For example, can the reporting job change production bookings? Follow its role up from the project to the folder and organization, then check the permissions on the resource. On Azure, trace the deployment identity through its subscription and management groups. You can now tell the team where a broad grant came from.',
      'Chẳng hạn tác vụ báo cáo có sửa được lịch đặt thật không? Bạn lần theo vai trò từ dự án lên thư mục và tổ chức rồi xem quyền trên tài nguyên. Với Azure, bạn lần danh tính triển khai qua thuê bao và nhóm quản lý. Đến đây bạn có thể chỉ cho đội biết quyền rộng đến từ đâu.'),
    p('A reported incident involving Microsoft research data illustrates the same issue with signed links. A shared access signature (SAS) can give a recipient access beyond the intended files if its scope is too broad. Limit its resource, action and lifetime, and keep internal backups separate from shared data. For the Google Cloud job, temporary workload credentials reduce the need for long-lived keys.',
      'Sự cố được công bố liên quan tới dữ liệu nghiên cứu của Microsoft cho thấy vấn đề tương tự với đường dẫn có chữ ký. Chữ ký truy cập chia sẻ (SAS) quá rộng có thể cho người nhận xem nhiều hơn những tệp dự kiến. Bạn cần giới hạn tài nguyên, thao tác và thời hạn, đồng thời tách bản sao nội bộ khỏi dữ liệu chia sẻ. Với tác vụ Google Cloud, thông tin xác thực tạm giúp giảm nhu cầu dùng khoá dài hạn.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Map Platform, Prod, Non-Prod and Sandbox to all three providers. Show which ones need separate management groups and which need separate subscriptions. Place a billing account outside the Google Cloud tree.', 'Đối chiếu Platform, Prod, Non-Prod và Sandbox trên ba hãng. Với Azure, phân biệt nhóm quản lý và thuê bao. Đặt tài khoản thanh toán ngoài cây Google Cloud.'],
    ['Write an Azure policy rule for VMs in Southeast Asia and Japan East. Predict the result for East US. Run the local example with node regions.js.', 'Viết luật Azure cho máy ảo ở Đông Nam Á và Đông Nhật Bản. Dự đoán kết quả với Đông Mỹ. Chạy ví dụ cục bộ bằng node regions.js.'],
    ['Sketch two Google Cloud constraints for Prod. Review all four traps and identify who can change the policies.', 'Phác hai ràng buộc Google Cloud cho Prod. Rà bốn bẫy và xác định ai được sửa chính sách.'],
  ],
  giai: [
    mau('json', JSON.stringify({
      if: { allOf: [
        { field: 'type', equals: 'Microsoft.Compute/virtualMachines' },
        { field: 'location', notIn: ['southeastasia', 'japaneast'] },
      ] },
      then: { effect: 'deny' },
    }, null, 2)),
    p('On AWS, I would group accounts by OU. On Google Cloud, I would group projects by folder. On Azure, Microsoft advises against creating separate management groups for each environment. For the LabFlow portal, I would put Prod and Non-Prod in separate subscriptions under the same Online group. An internal service could use the same pattern under Corp. The local model below checks a VM location. A non-match means this rule does not deny the request.',
      'Trên AWS, mình sẽ gom tài khoản theo OU. Trên Google Cloud, mình gom dự án theo thư mục. Với Azure, Microsoft khuyên tránh tạo nhóm quản lý riêng cho từng môi trường. Với cổng LabFlow, mình sẽ đặt Prod và Non-Prod trong hai thuê bao riêng dưới cùng nhóm Online. Dịch vụ nội bộ có thể làm tương tự dưới Corp. Mô hình cục bộ sau kiểm tra vùng của máy ảo. Không khớp nghĩa là riêng luật này không chặn yêu cầu.'),
    chay(`const rule = {
  if: { allOf: [
    { field: "type", equals: "Microsoft.Compute/virtualMachines" },
    { field: "location", notIn: ["southeastasia", "japaneast"] }
  ] },
  then: { effect: "deny" }
};
const allowed = rule.if.allOf[1].notIn;
for (const region of ["southeastasia", "japaneast", "eastus"]) {
  const result = allowed.includes(region) ? "NO MATCH" : rule.then.effect;
  console.log(region, result);
}`, `southeastasia NO MATCH
japaneast NO MATCH
eastus deny`),
    p('For Prod, I would first check whether the organization enforces iam.disableServiceAccountKeyCreation and whether the project has an exception. Google Cloud enforces this legacy constraint by default for organizations created on or after May 3, 2024. The managed version is iam.managed.disableServiceAccountKeyCreation. I would also restrict supported resources to approved Asian locations. The platform security team owns the changes and checks subscription boundaries, Deny mode, inherited Editor access and the distinction between tags and labels.',
      'Với Prod, mình sẽ xem tổ chức có đang áp dụng iam.disableServiceAccountKeyCreation không và dự án có ngoại lệ nào không. Google Cloud mặc định áp dụng ràng buộc đời trước này cho tổ chức tạo từ ngày 03/05/2024. Bản được quản lý có tên iam.managed.disableServiceAccountKeyCreation. Mình cũng sẽ giới hạn tài nguyên được hỗ trợ vào các vùng châu Á đã duyệt. Đội bảo mật nền tảng quản lý thay đổi và kiểm tra ranh giới thuê bao, chế độ Deny, quyền Editor kế thừa cùng khác biệt giữa tag và label.'),
  ],
  tuKiem: [
    [['Which Azure scope resembles an AWS account?', 'Phạm vi Azure nào gần với tài khoản AWS?'], ['A subscription is the closer comparison when you need separate quotas and costs. Resource groups inside it can have different lifecycles while drawing on the same allowance.', 'Thuê bao gần với tài khoản AWS hơn khi cần tách hạn mức và chi phí. Hai nhóm bên trong có thể khác vòng đời mà vẫn dùng chung hạn mức.']],
    [['Can Audit stop creation?', 'Audit có chặn tạo tài nguyên không?'], ['Audit reports the violation. If the team needs to prevent a VM from starting in an unapproved region, it should test the rule with Deny.', 'Audit báo vi phạm. Nếu đội cần ngăn máy chạy ở vùng chưa duyệt, đội nên thử luật với hiệu ứng Deny.']],
    [['Can one bill cover two folders?', 'Một hoá đơn có thể bao gồm hai thư mục không?'], ['A billing account can cover projects in different folders. The folder tree tells you how resources are organized, while the billing links identify who pays.', 'Một tài khoản thanh toán có thể trả cho dự án ở nhiều thư mục. Cây thư mục cho biết cách tổ chức tài nguyên, còn liên kết thanh toán cho biết ai trả tiền.']],
    [['Why check the parent folder?', 'Vì sao cần kiểm tra thư mục cha?'], ['A role on the parent can be inherited by the project. Removing a project-level assignment may therefore leave the engineer with the same access.', 'Dự án có thể kế thừa vai trò từ cấp cha. Vì vậy xoá quyền gán ở dự án rồi mà kỹ sư vẫn có thể giữ nguyên quyền truy cập.']],
  ],
  phongVan: [
    [['Why split Platform from applications?', 'Vì sao tách Platform khỏi ứng dụng?'], ['“I’d let the platform team operate shared connectivity and logging. The LabFlow team can then release a new portal without changing the routes other teams depend on.”', '“Em sẽ giao mạng chung và nhật ký cho đội nền tảng. Như vậy đội LabFlow có thể phát hành cổng mới mà không sửa các tuyến đội khác đang dùng.”']],
    [['What changes when moving an SCP to Azure?', 'Chuyển SCP sang Azure cần xét gì?'], ['“I’d ask what the SCP is meant to prevent. If the goal is to keep VMs in approved regions, I’d test an Azure Policy denial. I’d check RBAC separately because the person also needs permission to create a VM.”', '“Em sẽ hỏi SCP cần ngăn việc gì. Nếu mục tiêu là giữ máy ảo trong vùng đã duyệt, em sẽ thử luật từ chối của Azure Policy. Em còn kiểm tra RBAC vì người dùng vẫn cần quyền tạo máy.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-1-cidr-ipam','Allocate address space before connecting the accounts.','Quy hoạch địa chỉ trước khi nối các tài khoản.'),
  lien: [link('azure-devops','azd-1-2-phan-cap','Azure DevOps · Hierarchy','Azure DevOps · Phân cấp')],
});
