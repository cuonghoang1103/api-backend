import { bai, p, h, soDo, loi, link, mau, chay, bang } from './_chung.mjs';

export const phanCap = bai({
  lead: ['You know AWS Organizations well. On Monday you inherit an Azure environment for the web team and a Google Cloud project for analytics. One engineer has Editor on the parent folder and another wants to put test and production in separate resource groups. You’ll map the hierarchy, trace inherited access and test a region rule before approving the design.',
    'Bạn đã quen AWS Organizations. Sáng thứ Hai, bạn nhận môi trường Azure của đội web và dự án Google Cloud cho phân tích. Một kỹ sư có quyền Editor trên thư mục cha, người khác muốn tách thử và sản xuất bằng hai nhóm tài nguyên. Bạn sẽ đối chiếu cây tổ chức, lần quyền kế thừa và thử luật vùng trước khi duyệt thiết kế.'],
  noiDung: [
    h('Finding the right floor', 'Tìm đúng tầng'),
    p('Imagine three chains of shopping centers. Headquarters sets common rules, divisions group similar shops and each shop has a lock and a meter. Shelves inside the shop help organize stock. The comparison works until you assume that a shelf has its own meter or that everyone with a key to headquarters should have a key to every shop.',
      'Hãy hình dung ba chuỗi trung tâm thương mại. Trụ sở đặt nội quy, các khối ngành gom gian hàng tương tự, mỗi gian có khoá và đồng hồ điện. Bên trong có kệ để xếp hàng. Bạn sẽ nhầm nếu nghĩ mỗi kệ có đồng hồ riêng hoặc ai có chìa khoá trụ sở cũng nên có chìa khoá mọi gian hàng.'),
    p('In Azure, the Microsoft Entra tenant is the identity directory for users and groups. The root management group sits at the top of the management hierarchy. Nested management groups collect subscriptions for common policies and role assignments. A subscription provides a useful boundary for resource quotas, access and cost reporting.',
      'Trên Azure, Microsoft Entra tenant là danh bạ người dùng và nhóm. Nhóm quản lý gốc đứng đầu cây quản trị. Các nhóm quản lý (management group) lồng nhau gom thuê bao để áp chính sách và vai trò chung. Thuê bao (subscription) là ranh giới hữu ích cho hạn mức tài nguyên, quyền và báo cáo chi phí.'),
    p('Within a subscription, a resource group collects related resources. A web application, its database and a network may share a lifecycle. Deleting their group can remove everything inside it. Before placing a shared database in the group, ask whether it should survive the next application rebuild.',
      'Trong thuê bao, nhóm tài nguyên (resource group) gom tài nguyên liên quan. Web, cơ sở dữ liệu và mạng có thể cùng vòng đời. Xoá nhóm có thể xoá mọi thứ bên trong. Trước khi đặt cơ sở dữ liệu dùng chung vào nhóm, hãy hỏi nó có cần tồn tại qua lần dựng lại ứng dụng không.'),
    h('Azure Landing Zone', 'Nền tổ chức trên Azure'),
    p('The Azure landing zone pattern in the Cloud Adoption Framework separates shared platform services from applications. A platform branch can contain subscriptions for identity, management and connectivity. This lets the network team operate a shared hub without giving each application team authority over that hub.',
      'Mẫu Azure Landing Zone trong Cloud Adoption Framework tách dịch vụ nền dùng chung khỏi ứng dụng. Nhánh Platform có thể chứa thuê bao cho danh tính, quản lý và kết nối. Đội mạng vận hành mạng trung tâm mà không cần cấp quyền quản trị mạng ấy cho mọi đội ứng dụng.'),
    soDo('A[Root group] --> B[Platform]\n  A --> C[Landing Zones]\n  A --> D[Sandbox]\n  A --> E[Retired]\n  C --> F[Corp]\n  C --> G[Online]',
      'A[Nhóm gốc] --> B[Nền tảng]\n  A --> C[Ứng dụng]\n  A --> D[Thử nghiệm]\n  A --> E[Chờ đóng]\n  C --> F[Nội bộ]\n  C --> G[Trực tuyến]'),
    p('Corp can hold services that need private connectivity to the hub. Online can hold services with internet-facing requirements. Sandbox has tighter limits for experiments. Keep subscriptions awaiting closure in a separate branch. Subscription vending through Bicep or Terraform can apply the same baseline each time a team requests a new environment.',
      'Corp có thể chứa dịch vụ cần kết nối riêng tới mạng trung tâm. Online dành cho dịch vụ có nhu cầu hướng Internet. Sandbox giới hạn thử nghiệm. Hãy để thuê bao chờ đóng ở nhánh riêng. Cấp thuê bao qua Bicep hoặc Terraform giúp áp cùng cấu hình nền khi đội xin môi trường mới.'),
    p('Azure role-based access control (RBAC) decides who can act. Azure Policy evaluates resource properties. A rule can audit a mismatch or deny a request. Other effects such as Modify and DeployIfNotExists can help remediate supported configurations with the right permissions. A policy initiative groups related rules.',
      'Kiểm soát truy cập theo vai trò (RBAC) quyết định ai được thao tác. Azure Policy xét thuộc tính tài nguyên. Luật có thể ghi nhận sai lệch hoặc từ chối yêu cầu. Các hiệu ứng như Modify và DeployIfNotExists có thể giúp sửa cấu hình được hỗ trợ khi đủ quyền. Một policy initiative gom nhiều luật liên quan.'),
    loi('The team sets the region rule to Audit because the dashboard shows violations. A new VM still starts in an unapproved region. Audit records the mismatch. Use Deny when the requirement is to block the operation and test the scope before rollout.',
      'Đội đặt luật vùng ở chế độ Audit vì thấy bảng tuân thủ báo vi phạm rồi tưởng đã chặn. Máy mới vẫn chạy ở vùng chưa duyệt. Audit ghi nhận sai lệch. Nếu cần chặn thao tác, hãy dùng Deny và thử phạm vi trước khi áp dụng rộng.'),
    h('Google Cloud and the separate bill', 'Google Cloud và sổ thanh toán riêng'),
    p('The organization node is associated with a company identity domain. Folders group projects by environment or business need. Projects contain resources such as compute instances and storage buckets, and provide a scope for enabling APIs. A Cloud Billing account can pay for projects from several branches. Draw the billing links separately from the resource hierarchy.',
      'Nút tổ chức gắn với miền danh tính doanh nghiệp. Thư mục (folder) gom dự án theo môi trường hay nhu cầu nghiệp vụ. Dự án (project) chứa máy tính toán, kho lưu trữ và là phạm vi bật API. Tài khoản Cloud Billing có thể thanh toán cho dự án ở nhiều nhánh. Hãy vẽ liên kết thanh toán riêng với cây tài nguyên.'),
    p('A role granted at a parent can reach descendants. Suppose the production folder holds four projects, each with three services. A broad grant there can affect all four projects and potentially twelve services. Moving the grant to one project reduces the scope to three services in this example. Check effective permissions and other inherited roles before claiming the risk is gone.',
      'Vai trò cấp ở cấp cha có thể tới các nhánh con. Giả sử thư mục sản xuất có bốn dự án, mỗi dự án ba dịch vụ. Quyền rộng ở đó có thể tác động cả bốn dự án và tới 12 dịch vụ. Chuyển quyền vào một dự án thì phạm vi còn ba dịch vụ trong ví dụ này. Hãy xem quyền thực tế và quyền kế thừa khác trước khi kết luận đã xử lý xong.'),
    p('Organization Policy constrains how resources can be configured. A Boolean constraint can prevent creation of service account keys. A list constraint can restrict supported resource locations. IAM deny policies address permissions. Google Cloud tags can participate in policy conditions, while labels are useful for filtering and cost reporting.',
      'Organization Policy giới hạn cách cấu hình tài nguyên. Ràng buộc bật tắt (Boolean) có thể ngăn tạo khoá tài khoản dịch vụ. Ràng buộc danh sách có thể giới hạn nơi đặt tài nguyên được hỗ trợ. Chính sách IAM Deny xét quyền. Tag của Google Cloud có thể tham gia điều kiện chính sách, còn label hữu ích cho lọc và báo cáo chi phí.'),
    bang([['Scope','Phạm vi'],'AWS','Azure','Google Cloud'],
      [['Root','Gốc'],'Organizations','Root group','Organization'],
      [['Grouping','Gom nhóm'],'OU','Management group','Folder'],
      [['Isolation','Cách ly'],'Account','Subscription','Project'],
      [['Controls','Kiểm soát'],'SCP / RCP','Azure Policy','Org Policy / IAM Deny'],
      [['Foundation','Nền tảng'],'Control Tower','Landing Zone','Foundation toolkit']),
    p('Use the table to find the right question. A resource group can separate lifecycles while still sharing subscription-level limits. An Editor grant on a Google Cloud folder may reach sensitive projects. A label cannot stand in for a policy tag. When you change providers, review these three differences alongside the Audit versus Deny choice.',
      'Dùng bảng để tìm câu hỏi đúng. Hai nhóm tài nguyên có thể khác vòng đời nhưng vẫn chung hạn mức thuê bao. Quyền Editor ở thư mục Google Cloud có thể tới dự án nhạy cảm. Label không thay được tag trong điều kiện chính sách. Khi đổi hãng, hãy rà ba khác biệt ấy cùng lựa chọn Audit hay Deny.'),
    p('A useful review starts with one identity and one action. Can the reporting job modify a production database? Trace its role from the project to the folder and the organization. Then check the policy on the resource itself. Repeat the same exercise for the Azure deployment identity and its subscription.',
      'Để rà soát, hãy chọn một danh tính và một thao tác. Tác vụ báo cáo có sửa được cơ sở dữ liệu sản xuất không? Lần vai trò từ dự án lên thư mục và tổ chức rồi xem chính sách trên tài nguyên. Làm tương tự với danh tính triển khai Azure và thuê bao của nó.'),
    p('A reported Microsoft research incident illustrates the risk of sharing an overly broad signed URL. Restrict a shared access signature (SAS) to the necessary resource, action and lifetime. Keep internal backups separate from shared data. On Google Cloud, prefer temporary workload credentials and review whether the organization allows new static keys.',
      'Sự cố được công bố ở nhóm nghiên cứu Microsoft cho thấy rủi ro khi chia sẻ đường dẫn có chữ ký quá rộng. Hãy giới hạn chữ ký truy cập chia sẻ (SAS) theo tài nguyên, thao tác và thời hạn cần thiết. Tách bản sao nội bộ khỏi dữ liệu chia sẻ. Trên Google Cloud, ưu tiên thông tin xác thực tạm và rà xem tổ chức có cho tạo khoá tĩnh mới không.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Map Platform, Prod, Non-Prod and Sandbox to all three providers. Place a billing account outside the Google Cloud tree.', 'Đối chiếu Platform, Prod, Non-Prod và Sandbox trên ba hãng. Đặt tài khoản thanh toán ngoài cây Google Cloud.'],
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
    p('Each branch holds accounts on AWS, subscriptions on Azure and projects on Google Cloud. Separate production and test at those boundaries. Assign controls at the parent only when every descendant needs them. The following local model checks the location of a VM against the policy rule. A non-match means this rule does not deny the request.',
      'Mỗi nhánh chứa tài khoản AWS, thuê bao Azure và dự án Google Cloud. Tách sản xuất và thử ở các ranh giới ấy. Chỉ gán kiểm soát ở cấp cha khi mọi nhánh con đều cần. Mô hình cục bộ sau kiểm tra vùng máy ảo theo luật. Không khớp nghĩa là riêng luật này không chặn yêu cầu.'),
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
    p('For Prod, I would prohibit new service account keys and restrict supported resources to approved Asian locations. I would verify the constraint names and location groups before applying them. The platform security team owns changes. I would check subscription boundaries, Deny mode, inherited Editor access and the distinction between tags and labels.',
      'Với Prod, mình sẽ cấm tạo khoá tài khoản dịch vụ và giới hạn tài nguyên được hỗ trợ vào các vùng châu Á đã duyệt. Cần xác nhận tên ràng buộc và nhóm địa điểm trước khi áp dụng. Đội bảo mật nền tảng quản lý thay đổi. Mình sẽ rà ranh giới thuê bao, chế độ Deny, quyền Editor kế thừa và khác biệt giữa tag với label.'),
  ],
  tuKiem: [
    [['Which Azure scope resembles an AWS account?', 'Phạm vi Azure nào gần với tài khoản AWS?'], ['A subscription is the useful comparison for quotas and isolation. A resource group organizes resources inside it.', 'Thuê bao gần hơn về hạn mức và cách ly. Nhóm tài nguyên gom tài nguyên bên trong.']],
    [['Can Audit stop creation?', 'Audit có chặn tạo tài nguyên không?'], ['It reports a mismatch. Deny can block the operation.', 'Audit báo sai lệch. Deny có thể chặn thao tác.']],
    [['Can one bill cover two folders?', 'Một hoá đơn có thể bao gồm hai thư mục không?'], ['Yes. One billing account can cover projects under different folders.', 'Có. Một tài khoản thanh toán có thể trả cho dự án ở các thư mục khác nhau.']],
    [['Why check the parent folder?', 'Vì sao cần kiểm tra thư mục cha?'], ['A role granted there can be inherited by projects underneath.', 'Vai trò cấp tại đó có thể được các dự án bên dưới kế thừa.']],
  ],
  phongVan: [
    [['Why split Platform from applications?', 'Vì sao tách Platform khỏi ứng dụng?'], ['“I’d keep shared connectivity and logging under a platform team. Application teams can deploy their own services without changing the common hub.”', '“Em sẽ giao mạng chung và nhật ký cho đội nền tảng. Đội ứng dụng triển khai dịch vụ riêng mà không sửa mạng trung tâm.”']],
    [['What changes when moving an SCP to Azure?', 'Chuyển SCP sang Azure cần xét gì?'], ['“I’d identify the intended restriction first. For a location rule I’d use Azure Policy and check the effect. I’d review RBAC separately for who can act.”', '“Em sẽ xác định giới hạn cần đặt trước. Với luật vùng, em dùng Azure Policy và xem hiệu ứng. Em rà riêng RBAC để biết ai được thao tác.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-1-cidr-ipam','Allocate address space before connecting the accounts.','Quy hoạch địa chỉ trước khi nối các tài khoản.'),
  lien: [link('azure-devops','azd-1-2-phan-cap','Azure DevOps · Hierarchy','Azure DevOps · Phân cấp')],
});
