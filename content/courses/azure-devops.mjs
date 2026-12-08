/**
 * Azure & Azure DevOps — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 08/12/2026 (đợt DevOps cho Intern DevOps FPT Software).
 * Soạn chi tiết SAU bằng làn ~/Documents/claude-scratch-ae6/agy-a-azure-devops (khuôn agy-a-courses-chung). Xem _chung/khung.mjs.
 * Không trùng: cloud-aws (khái niệm cloud chung: IAM, mạng, máy ảo, lưu trữ, chi phí — dạy kỹ ở đó) ⇒ ở đây mỗi chương ĐỐI CHIẾU với
 * dịch vụ AWS tương ứng rồi chỉ dạy chỗ Azure khác; cloud-architecture Ch11 (bản đồ AWS–Azure–GCP ở mức kiến trúc) ⇒ chỉ nhắc;
 * github-actions / jenkins-gitlab-ci (khái niệm CI/CD) ⇒ Azure Pipelines chỉ dạy cú pháp và chỗ khác; kubernetes (cụm) ⇒ AKS chỉ phần
 * riêng của Azure; infrastructure-as-code (Terraform) ⇒ ở đây Bicep + provider azurerm ở mức dùng được.
 * Ảnh bìa: người điều phối dựng (logo simple-icons microsoftazure + azuredevops).
 */
import { khung } from './_chung/khung.mjs';

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Server', sortOrder: 4 },
  course: {
    slug: 'azure-devops',
    title: 'Azure & Azure DevOps for AWS learners',
    level: 'INTERMEDIATE',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/azure-devops.png?v=1',
    shortDescription: 'Azure for people who already know AWS — every chapter maps the AWS service you learned to its Azure twin (Entra ID and RBAC, VMs, App Service, ACR, AKS, Storage, Key Vault, Monitor) and teaches only what differs — plus Azure DevOps: Repos, Boards and YAML Pipelines deploying a real app.|||Azure cho người đã học AWS — mỗi chương đối chiếu dịch vụ AWS bạn đã biết với "anh em" bên Azure (Entra ID và RBAC, VM, App Service, ACR, AKS, Storage, Key Vault, Monitor) và chỉ dạy chỗ khác — cùng Azure DevOps: Repos, Boards và YAML Pipelines deploy một ứng dụng thật.',
    description: 'Khoá dành cho người đã học Cloud AWS trên trang này và sắp vào một dự án chạy trên Microsoft Azure — rất phổ biến ở khách hàng doanh nghiệp, ngân hàng và các dự án outsourcing dùng hệ sinh thái Microsoft. Không dạy lại "cloud là gì": mỗi chương mở bằng bảng đối chiếu với dịch vụ AWS đã học (IAM ↔ Entra ID + Azure RBAC, EC2 ↔ Virtual Machines, Elastic Beanstalk/App Runner ↔ App Service, ECR ↔ Azure Container Registry, EKS ↔ AKS, S3 ↔ Blob Storage, Secrets Manager/KMS ↔ Key Vault, CloudWatch ↔ Azure Monitor) rồi đi thẳng vào chỗ KHÁC: mô hình tenant–management group–subscription–resource group, managed identity, cách tính quyền, mạng VNet/NSG, cách tính tiền và tài khoản miễn phí. Nửa sau là Azure DevOps: Repos (chính sách nhánh), Boards (work item, sprint — nơi nhiều đội outsourcing nhận việc), và Azure Pipelines YAML (stage/job/step, agent pool, service connection dùng workload identity federation thay cho khoá sống lâu, environment có duyệt, template) deploy LabFlow lên App Service và AKS. Có Bicep và Terraform azurerm ở mức dựng lại được môi trường, sự cố có nguồn (Storm-0558, Midnight Blizzard — bài học về danh tính), câu hỏi phỏng vấn và lộ trình chứng chỉ AZ-900 → AZ-104 → AZ-400.',
    whatYouLearn: 'Chuyển kiến thức AWS sang Azure bằng một bảng đối chiếu bạn tự giải thích được; dựng tenant/subscription/resource group có ngân sách và cảnh báo chi phí; phân quyền bằng Entra ID + Azure RBAC và managed identity thay cho khoá; chạy ứng dụng Node/Spring trên App Service và container trên ACR + AKS; lưu tệp trên Blob Storage và bí mật trong Key Vault; giám sát bằng Azure Monitor/Log Analytics; dùng Azure Boards và Repos như một đội outsourcing thật; viết Azure Pipelines YAML nhiều stage có duyệt, deploy bằng service connection không khoá; dựng lại môi trường bằng Bicep hoặc Terraform; trả lời phỏng vấn DevOps về Azure và chọn lộ trình chứng chỉ.',
    requirements: 'Đã học khoá Cloud AWS trên trang này (IAM, VPC, EC2, S3, chi phí); GitHub Actions hoặc Jenkins & GitLab CI (khái niệm CI/CD); Docker; Linux dòng lệnh. Một tài khoản Azure miễn phí (cần thẻ để xác minh — đặt ngân sách và cảnh báo NGAY bài dựng lab) và một tổ chức Azure DevOps miễn phí.',
    documentsNote: 'Tài liệu chính: learn.microsoft.com/azure (từng dịch vụ) • learn.microsoft.com/azure/architecture/aws-professional (bản đối chiếu AWS ↔ Azure chính thức) • learn.microsoft.com/azure/devops (Pipelines, YAML schema, Boards, Repos) • learn.microsoft.com/entra • learn.microsoft.com/cli/azure • learn.microsoft.com/azure/azure-resource-manager/bicep • registry.terraform.io/providers/hashicorp/azurerm • trang chứng chỉ AZ-900, AZ-104, AZ-400 trên learn.microsoft.com/credentials • Khoá Cloud AWS và Cloud Architecture (Ch11) trên trang này.',
  },
  sections: khung('azd', [
    ['Section 0 — Azure through AWS eyes', 'Mục 0 — Nhìn Azure bằng con mắt người đã học AWS', 'Không học lại cloud — chỉ học chỗ Azure khác.', [
      ['bat-dau-tai-day', 'Start here (1/2) — What Azure and Azure DevOps are, a short history, and why outsourcing projects use them', 'Bắt đầu tại đây (1/2) — Azure và Azure DevOps là gì, lịch sử ngắn, và vì sao dự án outsourcing dùng chúng', 'Mốc ra đời có nguồn · Azure DevOps (trước là VSTS/TFS) · Khách hàng hệ Microsoft: Entra ID, Office 365, .NET · Vị trí Intern DevOps và câu hỏi phỏng vấn'],
      ['bat-dau-khi-khong-co', 'Start here (2/2) — The first week on an Azure project, and how to study this course', 'Bắt đầu tại đây (2/2) — Tuần đầu ở một dự án Azure, và cách học khoá này', 'Được thêm vào tenant của khách hàng: thấy gì, được làm gì · Hoá đơn bất ngờ vì quên tắt tài nguyên · Lộ trình: đối chiếu → danh tính → tính toán → dữ liệu → Azure DevOps → IaC · Dự án xuyên suốt LabFlow trên Azure'],
      ['lab', 'Lab setup: free account, budgets and alerts first, Azure CLI, an Azure DevOps organization', 'Dựng lab: tài khoản miễn phí, ngân sách và cảnh báo trước tiên, Azure CLI, tổ chức Azure DevOps', 'Ngân sách + cảnh báo trước khi tạo bất cứ gì · az login và chọn subscription · Resource group riêng cho lab để xoá một lệnh · Tổ chức Azure DevOps và project LabFlow'],
    ]],
    ['Chapter 1 — The Azure resource model and the AWS map', 'Chương 1 — Mô hình tài nguyên Azure và bản đồ AWS', 'Tenant, subscription, resource group — và bảng đối chiếu cả khoá.', [
      ['neu-da-hoc-aws', 'If you took Cloud AWS: the service map in one table', 'Nếu đã học Cloud AWS: bản đồ dịch vụ trong một bảng', 'Bảng đối chiếu chính thức của Microsoft · Thứ tương ứng gần như 1–1 và thứ chỉ giống tên · Link /courses/cloud-aws và cloud-architecture Ch11'],
      ['phan-cap', 'Tenant, management groups, subscriptions, resource groups', 'Tenant, management group, subscription, resource group', 'So với AWS Organizations và account · Resource group là đơn vị vòng đời · Đặt tên và tag · Region và availability zone'],
      ['arm', 'Azure Resource Manager: portal, CLI, ARM API — one control plane', 'Azure Resource Manager: portal, CLI, ARM API — một mặt phẳng điều khiển', 'Mọi thao tác đi qua ARM · az CLI và đầu ra JSON/--query · Activity log ghi ai làm gì · Resource lock chống xoá nhầm'],
      ['chi-phi', 'Pricing, the free tier, budgets and cost analysis', 'Tính tiền, gói miễn phí, ngân sách và phân tích chi phí', 'Cái gì miễn phí 12 tháng, cái gì luôn miễn phí · Cost Management và cảnh báo · Tài nguyên hay quên tắt · Giá đọc ở trang chính thức, không học thuộc'],
      ['quan-tri', 'Governance: Azure Policy, resource locks, tags and naming at scale', 'Quản trị: Azure Policy, resource lock, tag và quy ước đặt tên ở quy mô lớn', 'Policy chặn/kiểm cấu hình sai (vd chỉ cho phép một số region) · Lock chống xoá nhầm · Tag cho chi phí · Đối chiếu AWS Organizations SCP/Config'],
    ]],
    ['Chapter 2 — Identity: Entra ID and Azure RBAC', 'Chương 2 — Danh tính: Entra ID và Azure RBAC', 'Chỗ Azure khác AWS nhiều nhất.', [
      ['entra', 'Microsoft Entra ID: users, groups, app registrations, service principals', 'Microsoft Entra ID: user, group, app registration, service principal', 'Entra ID không phải Active Directory tại chỗ · App registration vs service principal · Đối chiếu IAM user/role · MFA và Conditional Access ở mức khái niệm'],
      ['rbac', 'Azure RBAC: roles, scopes and assignments', 'Azure RBAC: role, phạm vi và gán quyền', 'Owner/Contributor/Reader và role dịch vụ · Phạm vi kế thừa management group → resource · So với IAM policy của AWS · Quyền tối thiểu cho đồ án'],
      ['managed-identity', 'Managed identities: no keys in your app', 'Managed identity: ứng dụng không cầm khoá', 'System-assigned vs user-assigned · Ứng dụng lấy token để đọc Key Vault/Storage · Đối chiếu IAM role cho EC2 · Lỗi thường gặp'],
      ['su-co-danh-tinh', 'Identity incidents with sources: Storm-0558 (2023) and Midnight Blizzard (2024)', 'Sự cố danh tính có nguồn: Storm-0558 (2023) và Midnight Blizzard (2024)', 'Khoá ký token bị lấy · Tài khoản thử nghiệm không MFA · Bài học cho tenant của chính bạn · Chỉ dùng đúng như nguồn MSRC'],
    ]],
    ['Chapter 3 — Networking', 'Chương 3 — Mạng', 'VNet, subnet, NSG và đưa ứng dụng ra internet.', [
      ['vnet', 'VNets, subnets, NSGs vs VPCs and security groups', 'VNet, subnet, NSG so với VPC và security group', 'Không gian địa chỉ · NSG gắn subnet hoặc NIC · Quy tắc mặc định · Peering'],
      ['private', 'Private endpoints and service endpoints: keeping databases off the internet', 'Private endpoint và service endpoint: giữ CSDL khỏi internet', 'Truy cập PaaS qua IP riêng · DNS riêng · So với VPC endpoint của AWS'],
      ['ra-ngoai', 'Getting traffic in: public IP, Load Balancer, Application Gateway, Front Door', 'Đưa traffic vào: public IP, Load Balancer, Application Gateway, Front Door', 'Tầng 4 vs tầng 7 · WAF · Chọn cái gì cho một ứng dụng nhỏ · Đối chiếu ALB/CloudFront'],
      ['dns-bastion-vpn', 'Azure DNS, Bastion and hybrid connectivity (VPN Gateway, ExpressRoute) at a glance', 'Azure DNS, Bastion và kết nối lai (VPN Gateway, ExpressRoute) nhìn tổng thể', 'Zone DNS công khai và riêng · Vào VM không mở cổng SSH ra internet · Nối mạng công ty khách hàng với Azure · Đối chiếu Route 53/Session Manager/Site-to-Site VPN'],
    ]],
    ['Chapter 4 — Compute: VMs and App Service', 'Chương 4 — Tính toán: VM và App Service', 'Từ máy ảo tới nền tảng chạy sẵn.', [
      ['vm', 'Virtual Machines: sizes, disks, SSH, cloud-init, stop vs deallocate', 'Virtual Machines: cỡ máy, đĩa, SSH, cloud-init, dừng vs giải phóng', 'Dừng trong hệ điều hành vẫn tính tiền · Đĩa managed · Khoá SSH và tắt mật khẩu · Đối chiếu EC2'],
      ['vmss', 'Availability and scale: availability zones, availability sets, VM Scale Sets', 'Sẵn sàng và mở rộng: availability zone, availability set, VM Scale Sets', 'SLA phụ thuộc cách đặt máy · Tự co giãn theo CPU/lịch · Nâng cấp ảnh cuốn chiếu · Đối chiếu Auto Scaling Group'],
      ['app-service', 'App Service: deploy Node and Spring Boot without managing servers', 'App Service: deploy Node và Spring Boot không quản lý server', 'App Service plan vs web app · Cấu hình bằng app settings · Deployment slot và swap · Log stream'],
      ['functions', 'Azure Functions and Container Apps: when serverless fits', 'Azure Functions và Container Apps: khi nào serverless hợp', 'Trigger HTTP/queue/timer · Container Apps cho container không cần cụm · Đối chiếu Lambda/App Runner · Khởi động nguội'],
      ['aci', 'Azure Container Instances: one container, no cluster, billed per second', 'Azure Container Instances: một container, không cụm, tính tiền theo giây', 'Chạy việc ngắn hoặc job thử · Khi nào ACI, khi nào Container Apps, khi nào AKS · Đối chiếu ECS Fargate chạy task'],
    ]],
    ['Chapter 5 — Containers: ACR and AKS', 'Chương 5 — Container: ACR và AKS', 'Đẩy ảnh và chạy trên Kubernetes của Azure.', [
      ['acr', 'Azure Container Registry: push, pull with managed identity, tasks', 'Azure Container Registry: push, pull bằng managed identity, ACR Tasks', 'az acr login · Gắn ACR cho AKS không cần mật khẩu · Quét và dọn ảnh · Đối chiếu ECR'],
      ['aks', 'AKS: what Azure manages and what is still yours', 'AKS: Azure quản lý gì và cái gì vẫn là của bạn', 'Control plane do Azure lo · Node pool và nâng cấp · Tích hợp Entra ID · Chi tiết Kubernetes ở khoá kubernetes'],
      ['aks-deploy', 'Deploying LabFlow to AKS with an ingress and secrets from Key Vault', 'Deploy LabFlow lên AKS với ingress và bí mật từ Key Vault', 'Workload identity cho pod · Secrets Store CSI driver ở mức dùng được · Kiểm sức khoẻ và log'],
    ]],
    ['Chapter 6 — Data, storage and secrets', 'Chương 6 — Dữ liệu, lưu trữ và bí mật', 'Nơi dữ liệu và bí mật của ứng dụng sống.', [
      ['storage', 'Storage accounts and Blob Storage: tiers, SAS tokens, public access', 'Storage account và Blob Storage: tầng lưu, SAS token, truy cập công khai', 'Đối chiếu S3 · SAS hết hạn và phạm vi hẹp · Tắt truy cập công khai · Vòng đời dữ liệu'],
      ['du-phong-files', 'Redundancy and more storage: LRS/ZRS/GRS, access tiers, Azure Files, lifecycle', 'Dự phòng và các kiểu lưu trữ khác: LRS/ZRS/GRS, tầng truy cập, Azure Files, vòng đời', 'Chọn mức dự phòng theo rủi ro và giá · Hot/Cool/Cold/Archive · Chia sẻ tệp SMB/NFS · Quy tắc vòng đời'],
      ['database', 'Azure Database for PostgreSQL and Azure SQL: managed databases', 'Azure Database for PostgreSQL và Azure SQL: CSDL managed', 'Flexible server · Sao lưu và khôi phục theo thời điểm · Kết nối riêng · Đối chiếu RDS'],
      ['key-vault', 'Key Vault: secrets, keys, certificates, access by RBAC', 'Key Vault: bí mật, khoá, chứng chỉ, truy cập bằng RBAC', 'Ứng dụng đọc bí mật bằng managed identity · Xoay bí mật · Soft delete và purge protection · Đối chiếu Secrets Manager/KMS'],
    ]],
    ['Chapter 7 — Observability', 'Chương 7 — Quan sát hệ thống', 'Azure Monitor, Log Analytics, Application Insights.', [
      ['monitor', 'Azure Monitor and Log Analytics: metrics, logs, KQL basics', 'Azure Monitor và Log Analytics: metric, log, KQL cơ bản', 'Workspace Log Analytics · Truy vấn KQL đầu tiên · Đối chiếu CloudWatch · Chi phí nạp log'],
      ['app-insights', 'Application Insights for Node and Spring Boot', 'Application Insights cho Node và Spring Boot', 'Gắn bằng OpenTelemetry · Request, dependency, exception · Link khoá observability-monitoring'],
      ['canh-bao', 'Alerts, action groups and a first runbook', 'Cảnh báo, action group và runbook đầu tiên', 'Cảnh báo theo metric và log · Gửi email/webhook · Runbook khi App Service trả 5xx'],
      ['backup-dr', 'Azure Backup and Site Recovery: backups you have actually restored', 'Azure Backup và Site Recovery: bản sao lưu bạn đã thật sự khôi phục', 'Recovery Services vault · Chính sách sao lưu VM/CSDL · Diễn tập khôi phục · Bài học GitLab 31/01/2017'],
    ]],
    ['Chapter 8 — Azure Boards and Azure Repos', 'Chương 8 — Azure Boards và Azure Repos', 'Làm việc như một đội outsourcing thật.', [
      ['boards', 'Azure Boards: work items, backlogs, sprints, queries', 'Azure Boards: work item, backlog, sprint, truy vấn', 'Epic/Feature/User Story/Task/Bug · Quy trình Agile vs Scrum vs Basic · Truy vấn và dashboard · Đối chiếu Jira/CT Work'],
      ['repos', 'Azure Repos: branch policies, pull requests, required reviewers', 'Azure Repos: chính sách nhánh, pull request, người review bắt buộc', 'Build validation bắt buộc trước merge · Liên kết commit với work item · Đối chiếu GitHub'],
      ['quy-trinh', 'From work item to production: the traceable flow clients ask for', 'Từ work item tới production: luồng truy vết khách hàng yêu cầu', 'Mỗi thay đổi gắn một yêu cầu · Bằng chứng cho kiểm toán · Báo cáo sprint'],
      ['wiki-dashboard', 'Wikis, dashboards and team processes: what clients see', 'Wiki, dashboard và quy trình đội: thứ khách hàng nhìn thấy', 'Wiki dự án dưới dạng mã · Dashboard tiến độ và chất lượng · Delivery plan cho nhiều đội'],
    ]],
    ['Chapter 9 — Azure Pipelines', 'Chương 9 — Azure Pipelines', 'YAML nhiều stage, agent, service connection và duyệt.', [
      ['neu-da-hoc-ci', 'If you took GitHub Actions or Jenkins & GitLab CI: Azure Pipelines in ten minutes', 'Nếu đã học GitHub Actions hoặc Jenkins & GitLab CI: Azure Pipelines trong mười phút', 'pipeline/stage/job/step · trigger và pr · Classic vs YAML · Link khoá github-actions và jenkins-gitlab-ci'],
      ['yaml', 'YAML pipelines: stages, jobs, steps, tasks, variables, templates', 'Pipeline YAML: stage, job, step, task, biến, template', 'Pipeline đầu tiên build và test LabFlow · Variable group · Template dùng chung · Biểu thức ${{ }} vs $( ) vs $[ ]'],
      ['agent', 'Microsoft-hosted vs self-hosted agents and agent pools', 'Agent của Microsoft vs agent tự host và agent pool', 'Giới hạn song song miễn phí · Agent tự host trong mạng riêng · Bảo mật agent'],
      ['service-connection', 'Service connections with workload identity federation: deploying without secrets', 'Service connection dùng workload identity federation: deploy không cần bí mật', 'Vì sao bỏ client secret sống lâu · Phạm vi quyền của service connection · Đối chiếu OIDC của GitHub Actions'],
      ['environment', 'Environments, approvals and checks, deployment strategies', 'Environment, phê duyệt và check, chiến lược deploy', 'Duyệt tay trước production · Deploy App Service qua slot rồi swap · Rolling/canary ở mức khái niệm'],
      ['artifacts', 'Azure Artifacts: package feeds for npm, Maven and NuGet, upstream sources and retention', 'Azure Artifacts: feed gói cho npm, Maven và NuGet, nguồn upstream và thời hạn giữ', 'Feed nội bộ cho thư viện dùng chung · Upstream chống phụ thuộc biến mất · Quyền đọc/ghi feed · Đối chiếu CodeArtifact/GitHub Packages'],
      ['bao-mat-pipeline', 'Pipeline security: secret variables, Key Vault in pipelines, protected resources, Advanced Security', 'Bảo mật pipeline: biến bí mật, Key Vault trong pipeline, tài nguyên được bảo vệ, Advanced Security', 'Biến bí mật không lộ sang fork · Lấy bí mật từ Key Vault lúc chạy · Phê duyệt cho service connection/agent pool · GitHub Advanced Security for Azure DevOps ở mức khái niệm, chi tiết ở devsecops'],
      ['github-actions-azure', 'GitHub Actions deploying to Azure with OIDC: when the client uses GitHub instead of Azure DevOps', 'GitHub Actions deploy lên Azure bằng OIDC: khi khách hàng dùng GitHub thay vì Azure DevOps', 'azure/login với federated credential · Cùng pipeline LabFlow, hai nền · Chọn Azure Pipelines hay GitHub Actions'],
    ]],
    ['Chapter 10 — Infrastructure as Code on Azure', 'Chương 10 — Infrastructure as Code trên Azure', 'Dựng lại môi trường bằng code.', [
      ['bicep', 'Bicep: ARM templates you can read', 'Bicep: ARM template đọc được', 'Resource, param, module · what-if trước khi deploy · Đối chiếu CloudFormation'],
      ['terraform-azurerm', 'Terraform with the azurerm provider and remote state in Blob Storage', 'Terraform với provider azurerm và state từ xa trên Blob Storage', 'Xác thực bằng Azure CLI/OIDC · Backend azurerm có khoá · Link khoá infrastructure-as-code'],
      ['pipeline-iac', 'Running Bicep or Terraform from Azure Pipelines with approval', 'Chạy Bicep hoặc Terraform từ Azure Pipelines có duyệt', 'Plan/what-if trên PR · Apply khi merge có duyệt · Policy chặn cấu hình sai (Azure Policy ở mức khái niệm)'],
    ]],
    ['Chapter 11 — Interviews and certifications', 'Chương 11 — Phỏng vấn và chứng chỉ', 'AZ-900, AZ-104, AZ-400 và câu hỏi DevOps về Azure.', [
      ['chung-chi', 'AZ-900, AZ-104 and AZ-400: scope, order, is it worth it for a student', 'AZ-900, AZ-104 và AZ-400: phạm vi, thứ tự, có đáng với sinh viên không', 'Mỗi kỳ thi kiểm gì · Kiểm đề cương mới nhất trên trang Microsoft · Lộ trình theo mục tiêu Intern DevOps'],
      ['cau-hoi', 'Interview questions: AWS vs Azure, RBAC, managed identity, pipelines', 'Câu hỏi phỏng vấn: AWS vs Azure, RBAC, managed identity, pipeline', 'Giải thích resource group · Service principal vs managed identity · Deploy không downtime trên App Service · Kể một lần cắt chi phí'],
      ['ho-so', 'A portfolio project that proves it', 'Một dự án hồ sơ chứng minh được', 'Repo Azure Pipelines + Bicep công khai · Sơ đồ kiến trúc · Hoá đơn lab và cách giữ dưới ngân sách'],
    ]],
    ['Chapter 12 — Capstone: LabFlow on Azure, end to end', 'Chương 12 — Dự án cuối khoá: LabFlow trên Azure từ đầu tới cuối', 'Từ work item tới production trên Azure, dựng lại được bằng code.', [
      ['ha-tang', 'Infrastructure in Bicep or Terraform: resource groups, App Service or AKS, PostgreSQL, Storage, Key Vault, Monitor', 'Hạ tầng bằng Bicep hoặc Terraform: resource group, App Service hoặc AKS, PostgreSQL, Storage, Key Vault, Monitor', 'Managed identity mọi nơi, không khoá trong cấu hình · Ngân sách và tag · Một lệnh xoá sạch'],
      ['pipeline', 'Azure Pipelines: build, test, scan, deploy staging, approve production', 'Azure Pipelines: build, test, quét, deploy staging, duyệt production', 'Service connection không bí mật · Slot swap hoặc rollout trên AKS · Smoke test và quay lui'],
      ['van-hanh', 'Operate and hand over: dashboards, alerts, runbook, cost report', 'Vận hành và bàn giao: dashboard, cảnh báo, runbook, báo cáo chi phí', 'Diễn tập sự cố · Báo cáo chi phí thật của lab · Tài liệu bàn giao như cho khách hàng'],
    ]],
  ]),
};
