/**
 * Cloud Architecture — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 01/10/2026 theo lộ trình 6 nghề
 * (content/courses/_KE-HOACH-LO-TRINH-NGHE-0110.md, gói B). Khoá SỞ HỮU: Well-Architected, landing zone đa tài khoản,
 * mạng doanh nghiệp, HA/DR đa vùng, FinOps, đối chiếu Azure/GCP, di chuyển lên cloud, chứng chỉ SAA/SAP.
 * KHÔNG dạy lại: dịch vụ AWS từng cái (cloud-aws), Terraform/Ansible (infrastructure-as-code), Kubernetes (kubernetes),
 * siết bảo mật cloud/container (cloud-container-security), tường lửa/VPN/Zero Trust (network-security),
 * case study scale (system-design), CAP/đồng thuận (distributed-systems) — chỗ chạm nhau là bài "Nếu đã học …" + link.
 * Soạn chi tiết sau theo quy trình khoá Docker (content/courses/docker/_HOP-DONG.md). Xem _chung/khung.mjs.
 */
import { khung } from './_chung/khung.mjs';
import { daSoan } from './cloud-architecture/_da-soan.mjs';

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Server', sortOrder: 4 },
  course: {
    slug: 'cloud-architecture',
    title: 'Cloud Architecture',
    level: 'ADVANCED',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/cloud-architecture.png?v=4',
    shortDescription: 'From using cloud services to designing whole platforms: Well-Architected, multi-account landing zones, enterprise networking, HA and multi-region DR, FinOps, AWS vs Azure vs GCP, migration and the SAA/SAP path.|||Từ dùng dịch vụ cloud tới thiết kế cả nền tảng: Well-Architected, landing zone đa tài khoản, mạng doanh nghiệp, HA và DR đa vùng, FinOps, đối chiếu AWS/Azure/GCP, di chuyển lên cloud và lộ trình SAA/SAP.',
    description: 'Khoá dành cho người đã dùng được AWS ở mức dịch vụ (khoá Cloud AWS) và viết được Terraform, muốn bước lên vai Cloud Architect: biến yêu cầu phi chức năng thành quyết định kiến trúc có lý do. Sáu trụ cột Well-Architected và cách chạy một buổi review; landing zone đa tài khoản (Organizations, SCP, Control Tower, IAM Identity Center); mạng hub-and-spoke, PrivateLink, kết nối hybrid; chọn nền chạy và dữ liệu ở tầm kiến trúc; HA theo miền lỗi, kiến trúc cell, ổn định tĩnh; DR với RPO/RTO và bốn chiến lược; bảo mật tầm tổ chức (data perimeter, kiểm soát phát hiện tập trung); FinOps và kinh tế đơn vị; vận hành nền tảng; đối chiếu Azure/GCP và cloud Việt Nam; di chuyển theo 7R; phỏng vấn và chứng chỉ; dự án cuối khoá đưa LabFlow AI lên cloud có landing zone, DR và báo cáo chi phí.',
    whatYouLearn: 'Chạy một buổi Well-Architected Review và viết kế hoạch khắc phục; thiết kế landing zone nhiều tài khoản có guardrail; quy hoạch CIDR và mạng hub-and-spoke; chọn nền chạy và CSDL có lập luận; đặt RPO/RTO và chọn chiến lược DR, rồi diễn tập; dựng kiến trúc chịu được mất một AZ; đọc hoá đơn, gắn tag phân bổ chi phí và tính chi phí trên mỗi người dùng; dịch một kiến trúc AWS sang Azure/GCP; lập kế hoạch di chuyển theo 7R; ôn SAA-C03/SAP-C03 có định hướng.',
    requirements: 'Đã học khoá Cloud AWS (IAM, VPC, EC2/ECS, S3, RDS) và Infrastructure as Code (Terraform). Nên biết Docker, Linux & Bash, mạng máy tính cơ bản. Nên học trước hoặc song song: Kubernetes, System Design, Distributed Systems. Học tiếp sau khoá này: Cloud, Container & Kubernetes Security.',
    documentsNote: 'Tài liệu chính: AWS Well-Architected Framework (docs.aws.amazon.com/wellarchitected) • Amazon Builders’ Library (aws.amazon.com/builders-library) • AWS Prescriptive Guidance & Security Reference Architecture • Microsoft Azure Well-Architected Framework (learn.microsoft.com/azure/well-architected) • Google Cloud Architecture Framework (cloud.google.com/architecture/framework) • FinOps Foundation (finops.org/framework) • Trang đề cương chính thức của AWS Certification (SAA-C03, SAP-C03).',
  },
  sections: daSoan(khung('cloudarch', [
    ['Section 0 — What a cloud architect actually does', 'Mục 0 — Kiến trúc sư cloud thật ra làm gì', 'Cloud architecture là gì, từ đâu ra, những lần cloud sập lên báo, và khoá này nằm đâu trong lộ trình.', [
      ['bat-dau-tai-day', 'Start here (1/2) — Cloud architecture in everyday words, its history, and the outages that shaped it', 'Bắt đầu tại đây (1/2) — Kiến trúc cloud bằng lời đời thường, lịch sử, và những lần sập đã định hình nó', 'Xây nhà vs thuê căn hộ có quản lý · Mốc: S3 và EC2 (2006), Azure (2010), Google Compute Engine (2012), Well-Architected (2015) · S3 us-east-1 sập vì gõ nhầm lệnh (28/02/2017) · us-east-1 ngày 07/12/2021 · Cháy trung tâm dữ liệu OVHcloud Strasbourg (10/03/2021) · Code Spaces (2014): mất tài khoản là mất công ty · Vì sao cần người thiết kế tổng thể'],
      ['bat-dau-lo-trinh', 'Start here (2/2) — What you can do after this course, the Cloud Architect career, and where it sits in the path', 'Bắt đầu tại đây (2/2) — Học xong làm được gì, nghề Cloud Architect, và vị trí khoá trong lộ trình', 'Cloud engineer → solutions architect → cloud/enterprise architect · Việc hằng ngày: review, tài liệu, ước chi phí, làm với khách · Lộ trình: Linux → Docker → Cloud AWS → IaC → Kubernetes → khoá này → Cloud Security · Chuỗi LabFlow: Cloud Architect đưa LabFlow lên cloud · Cách học không ngợp vì quá nhiều dịch vụ'],
      ['neu-da-hoc', 'If you took Cloud AWS, Infrastructure as Code or Kubernetes: what this course adds', 'Nếu đã học Cloud AWS, Infrastructure as Code hay Kubernetes: khoá này thêm gì', 'Tóm tắt một trang IAM/VPC/EC2/S3/RDS (trỏ /courses/cloud-aws) · Terraform đã học ở /courses/infrastructure-as-code · EKS ở /courses/kubernetes · Từ "dùng dịch vụ" sang "thiết kế cả hệ" · Bản đồ khoá nào sở hữu chủ đề nào'],
      ['cai-dat', 'Setting up the lab: an AWS Organization with budgets, Azure and GCP free tiers, diagram and pricing tools', 'Dựng lab: AWS Organization có ngân sách, tài khoản miễn phí Azure và GCP, công cụ vẽ sơ đồ và tính giá', 'Tài khoản quản lý + MFA + cảnh báo ngân sách trước tiên · Azure free account, GCP free trial · AWS Pricing Calculator · draw.io và sơ đồ dạng code · Terraform/OpenTofu sẵn từ khoá IaC · Quy tắc dọn tài nguyên sau mỗi bài'],
    ]],
    ['Chapter 1 — Architectural thinking and the Well-Architected frameworks', 'Chương 1 — Tư duy kiến trúc và các bộ khung Well-Architected', 'Biến yêu cầu thành quyết định có lý do, theo sáu trụ cột.', [
      ['yeu-cau', 'From requirements to architecture decisions in the cloud', 'Từ yêu cầu tới quyết định kiến trúc trên cloud', 'Yêu cầu phi chức năng: tải, độ trễ, sẵn sàng, tuân thủ, ngân sách · Trỏ /courses/system-design 0.2 · Mỗi quyết định ghi kèm lý do (ADR, trỏ /courses/software-architecture) · Ràng buộc thật của đội nhỏ'],
      ['sau-tru-cot', 'The six pillars: operational excellence, security, reliability, performance, cost, sustainability', 'Sáu trụ cột: vận hành xuất sắc, bảo mật, tin cậy, hiệu năng, chi phí, bền vững', 'Mỗi trụ cột hỏi gì · Câu hỏi và best practice chính thức · Đánh đổi giữa các trụ cột · Ví dụ trên LabFlow'],
      ['review', 'Running a Well-Architected Review and turning findings into a plan', 'Chạy một buổi Well-Architected Review và biến kết quả thành kế hoạch', 'Well-Architected Tool · Lens: Serverless, SaaS, Data Analytics · Rủi ro cao/trung bình · Kế hoạch khắc phục có ưu tiên · Review định kỳ'],
      ['azure-gcp-khung', 'The Azure Well-Architected Framework and Google Cloud Architecture Framework compared', 'Đối chiếu Azure Well-Architected và Google Cloud Architecture Framework', 'Trụ cột giống và khác · Thuật ngữ mỗi hãng · Vì sao ba bộ khung hội tụ'],
      ['trach-nhiem', 'Shared responsibility as an architecture input, not a slogan', 'Trách nhiệm chia sẻ là đầu vào thiết kế, không phải khẩu hiệu', 'IaaS/PaaS/SaaS đổi phần việc của bạn ra sao · Trỏ /courses/cloud-container-security 1.1 · Chọn dịch vụ managed để bớt trách nhiệm'],
    ]],
    ['Chapter 2 — Landing zones and multi-account strategy', 'Chương 2 — Landing zone và chiến lược nhiều tài khoản', 'Nền móng tổ chức trước khi đặt workload đầu tiên.', [
      ['vi-sao-nhieu-tk', 'Why one account is not enough: blast radius, billing, and compliance boundaries', 'Vì sao một tài khoản là không đủ: phạm vi ảnh hưởng, hoá đơn và ranh giới tuân thủ', 'Tài khoản là ranh giới cách ly mạnh nhất · Tách prod/dev/sandbox · Bài học Code Spaces · Trỏ /courses/cloud-container-security 2.5'],
      ['organizations-scp', 'AWS Organizations, organizational units and service control policies', 'AWS Organizations, OU và service control policy', 'Cây OU khuyến nghị: Security, Infrastructure, Workloads, Sandbox · SCP là guardrail, không cấp quyền · Chặn vùng không dùng, chặn tắt CloudTrail · Resource control policy'],
      ['control-tower', 'Control Tower, Landing Zone Accelerator and account vending', 'Control Tower, Landing Zone Accelerator và cấp tài khoản tự động', 'Tài khoản Log Archive và Audit · Control phòng ngừa/phát hiện · Account Factory, AFT bằng Terraform · Khi nào tự dựng'],
      ['danh-tinh-tap-trung', 'Centralised identity: IAM Identity Center, permission sets, and federation', 'Danh tính tập trung: IAM Identity Center, permission set và liên kết danh tính', 'Một nơi đăng nhập cho mọi tài khoản · Nối Google Workspace/Entra ID · Truy cập khẩn cấp (break-glass) · Không user IAM dài hạn'],
      ['tag-quan-tri', 'Tagging strategy and governance from day one', 'Chiến lược tag và quản trị ngay từ ngày đầu', 'Tag bắt buộc: owner, env, cost-center, data-class · Tag policy · Tag cho FinOps ở Chương 9'],
      ['azure-gcp-to-chuc', 'The same idea on Azure and GCP: management groups, subscriptions, folders and projects', 'Cùng ý tưởng trên Azure và GCP: management group, subscription, folder và project', 'Azure Landing Zone · GCP resource hierarchy và organization policy · Bảng đối chiếu'],
    ]],
    ['Chapter 3 — Enterprise networking', 'Chương 3 — Mạng ở tầm doanh nghiệp', 'Nhiều VPC, nhiều tài khoản, nối về văn phòng và máy nhà.', [
      ['cidr-ipam', 'IP address planning: CIDR without collisions, and IPAM', 'Quy hoạch địa chỉ IP: CIDR không chồng lấn, và IPAM', 'Nếu đã học Cloud AWS Ch2: VPC trong một trang · Chồng CIDR là nợ không trả được · VPC IPAM · Chừa chỗ cho tương lai'],
      ['hub-spoke', 'Hub-and-spoke with Transit Gateway vs VPC peering', 'Hub-and-spoke với Transit Gateway so với VPC peering', 'Peering không bắc cầu · Bảng định tuyến TGW và phân vùng · Chia sẻ qua RAM · Chi phí xử lý dữ liệu'],
      ['privatelink', 'Private access to services: VPC endpoints and PrivateLink', 'Truy cập dịch vụ không qua Internet: VPC endpoint và PrivateLink', 'Gateway vs interface endpoint · Cung cấp dịch vụ cho tài khoản khác · Tiết kiệm NAT · Endpoint policy'],
      ['hybrid', 'Hybrid connectivity: Site-to-Site VPN, Direct Connect, and hybrid DNS', 'Kết nối hybrid: Site-to-Site VPN, Direct Connect và DNS lai', 'VPN dự phòng cho Direct Connect · Route 53 Resolver inbound/outbound · Nối máy nhà/lab trường · Trỏ /courses/network-security Ch5'],
      ['egress-kiem-soat', 'Centralised egress and traffic inspection', 'Gom luồng ra Internet và kiểm soát lưu lượng tập trung', 'VPC egress dùng chung · AWS Network Firewall · Bẫy chi phí NAT gateway · Mô hình kiểm tra đông-tây'],
    ]],
    ['Chapter 4 — Choosing compute and application platforms', 'Chương 4 — Chọn nền chạy ứng dụng', 'EC2, container, Kubernetes hay serverless — chọn ở tầm kiến trúc, có lý do.', [
      ['cay-quyet-dinh', 'A decision tree for compute: VM, containers, Kubernetes, serverless', 'Cây quyết định chọn nền chạy: máy ảo, container, Kubernetes, serverless', 'Nếu đã học Cloud AWS 4.4: đi sâu hơn · Tiêu chí: đội, tải, độ trễ khởi động, chi phí vận hành · Trỏ /courses/kubernetes · Ví dụ LabFlow'],
      ['autoscaling', 'Elasticity patterns: auto scaling, queues as buffers, and scaling limits', 'Mẫu co giãn: auto scaling, hàng đợi làm đệm, và giới hạn khi co giãn', 'Theo chỉ số, theo lịch, dự đoán · SQS làm giảm xóc · Quota dịch vụ là trần ẩn · Khởi động lạnh'],
      ['serverless-kien-truc', 'Serverless architecture patterns: EventBridge, Step Functions and API Gateway', 'Mẫu kiến trúc serverless: EventBridge, Step Functions và API Gateway', 'Hướng sự kiện ở tầm hạ tầng · Điều phối bằng máy trạng thái · Giới hạn thời gian chạy · Khi nào serverless đắt hơn'],
      ['gia-may', 'Price-performance: Graviton/ARM, Spot fleets and right-sizing', 'Giá trên hiệu năng: Graviton/ARM, Spot và chọn đúng cỡ máy', 'Build ảnh đa kiến trúc · Spot cho việc chịu được gián đoạn · Compute Optimizer · Đo trước, đổi sau'],
      ['nen-tang-noi-bo', 'Platform choices for a small team vs a large organisation', 'Lựa chọn nền tảng cho đội nhỏ so với tổ chức lớn', 'Đội 1–5 người: managed tối đa · Tổ chức lớn: platform team · Chi phí nhận thức · Tránh làm Kubernetes chỉ vì CV'],
    ]],
    ['Chapter 5 — Data and storage architecture', 'Chương 5 — Kiến trúc dữ liệu và lưu trữ', 'Chọn nơi đặt dữ liệu, nhân bản và giữ chủ quyền dữ liệu.', [
      ['chon-csdl', 'Choosing managed databases: RDS, Aurora, DynamoDB and their Azure/GCP twins', 'Chọn CSDL managed: RDS, Aurora, DynamoDB và bản tương đương trên Azure/GCP', 'Nếu đã học Cloud AWS Ch7: chỉ nhắc ý chính · Aurora tách compute/storage · Thiết kế bảng DynamoDB theo truy vấn · Cosmos DB, Spanner, Cloud SQL'],
      ['nhan-ban-vung', 'Cross-region replication and global databases', 'Nhân bản qua vùng và CSDL toàn cầu', 'Read replica khác vùng · Aurora Global Database · DynamoDB global tables và ghi sau thắng · Trỏ /courses/distributed-systems Ch3, Ch5'],
      ['luu-tru-vong-doi', 'Object storage tiers, lifecycle and archival at scale', 'Lớp lưu trữ đối tượng, vòng đời và lưu trữ lâu dài ở quy mô lớn', 'S3 Standard → IA → Glacier · Intelligent-Tiering · Phí truy xuất bị quên · R2 không tính egress'],
      ['cache-cdn', 'Caching layers and CDN at the architecture level', 'Các tầng cache và CDN ở tầm kiến trúc', 'CloudFront, ElastiCache · Trỏ /courses/system-design 3.2 · Cache ở biên giảm tải gốc'],
      ['chu-quyen-du-lieu', 'Data residency and sovereignty, including Vietnamese requirements', 'Nơi lưu dữ liệu và chủ quyền dữ liệu, kể cả yêu cầu tại Việt Nam', 'Chọn vùng theo luật · Yêu cầu lưu trữ dữ liệu trong nước và dữ liệu cá nhân (ghi trung tính, người soạn kiểm văn bản) · Trỏ /courses/privacy-data-law · Mã hoá và nơi giữ khoá'],
    ]],
    ['Chapter 6 — Reliability and high availability', 'Chương 6 — Độ tin cậy và tính sẵn sàng cao', 'Thiết kế để mất một thành phần mà người dùng không biết.', [
      ['mien-loi', 'Failure domains: instances, AZs, regions, and your own dependencies', 'Miền lỗi: máy, AZ, vùng, và chính các phụ thuộc của bạn', 'Mỗi tầng hỏng thì sao · Tính sẵn sàng tổng của chuỗi phụ thuộc · Trỏ /courses/distributed-systems Ch1'],
      ['multi-az', 'Multi-AZ patterns for stateless and stateful tiers', 'Mẫu multi-AZ cho tầng không trạng thái và có trạng thái', 'Load balancer qua nhiều AZ · RDS Multi-AZ · Phân bố đều để chịu mất một AZ · Health check sâu và nông'],
      ['cell-shuffle', 'Cell-based architecture and shuffle sharding', 'Kiến trúc cell và shuffle sharding', 'Giới hạn phạm vi ảnh hưởng · Bài từ Amazon Builders’ Library · Định tuyến theo cell · Khi nào quá sức với đội nhỏ'],
      ['on-dinh-tinh', 'Static stability, graceful degradation and dependency isolation', 'Ổn định tĩnh, xuống cấp nhẹ nhàng và cô lập phụ thuộc', 'Control plane vs data plane · Không phụ thuộc thứ đang hỏng để phục hồi · Timeout, retry có jitter, circuit breaker'],
      ['chaos', 'Proving it: game days and fault injection with AWS FIS', 'Chứng minh bằng thực nghiệm: game day và tiêm lỗi với AWS FIS', 'Giả thuyết → thí nghiệm → quan sát · Tắt một AZ có kiểm soát · Trỏ /courses/distributed-systems 10.3'],
    ]],
    ['Chapter 7 — Disaster recovery and multi-region', 'Chương 7 — Khôi phục thảm hoạ và đa vùng', 'RPO, RTO và bốn chiến lược DR — rồi diễn tập thật.', [
      ['rpo-rto', 'RPO and RTO: agreeing on what loss and downtime are acceptable', 'RPO và RTO: thống nhất mất bao nhiêu dữ liệu và ngừng bao lâu là chấp nhận được', 'Hỏi nghiệp vụ, không đoán · Chi phí tăng theo mức yêu cầu · HA khác DR · Bài học cháy OVHcloud'],
      ['bon-chien-luoc', 'The four strategies: backup and restore, pilot light, warm standby, multi-site active/active', 'Bốn chiến lược: sao lưu và khôi phục, pilot light, warm standby, đa vùng active/active', 'Chi phí và thời gian phục hồi mỗi cách · Sơ đồ mỗi chiến lược · Chọn cho LabFlow'],
      ['cong-cu-dr', 'Building blocks: AWS Backup, cross-region copies, Route 53 ARC and failover DNS', 'Khối xây dựng: AWS Backup, bản sao khác vùng, Route 53 ARC và DNS chuyển dự phòng', 'Sao lưu bất biến, vault lock · Bản sao khác tài khoản · Kiểm tra sẵn sàng · Chuyển vùng có chủ đích'],
      ['active-active', 'Active/active pitfalls: data consistency, conflicts and failback', 'Cái bẫy của active/active: nhất quán dữ liệu, xung đột và quay về', 'Ghi hai nơi cùng lúc · Định tuyến theo người dùng · Quay về sau sự cố khó hơn chuyển đi'],
      ['dien-tap', 'DR drills: runbooks, timing, and proving the backup restores', 'Diễn tập DR: runbook, bấm giờ, và chứng minh bản sao lưu khôi phục được', 'Sao lưu chưa khôi phục thử là chưa có · Runbook từng bước · Đo RTO thật · Trỏ /courses/incident-response'],
    ]],
    ['Chapter 8 — Security architecture at organisation scale', 'Chương 8 — Kiến trúc bảo mật ở tầm tổ chức', 'Đặt kiểm soát ở đúng tầng để cả tổ chức an toàn mặc định.', [
      ['neu-da-hoc-bao-mat', 'If you took Cloud, Container & Kubernetes Security: what changes at organisation scale', 'Nếu đã học Bảo mật Cloud, Container & Kubernetes: ở tầm tổ chức thì khác gì', 'Tóm tắt IAM sâu và bí mật (trỏ /courses/cloud-container-security) · Từ siết một hệ sang guardrail cho hàng trăm tài khoản'],
      ['phat-hien-tap-trung', 'Centralised detective controls: CloudTrail org trail, Config, GuardDuty, Security Hub', 'Kiểm soát phát hiện tập trung: CloudTrail toàn tổ chức, Config, GuardDuty, Security Hub', 'Tài khoản bảo mật được uỷ quyền quản trị · Gom kết quả một chỗ · Tự động khắc phục có kiểm soát'],
      ['data-perimeter', 'Data perimeters: SCPs, resource policies and VPC endpoint policies together', 'Vành đai dữ liệu: SCP, resource policy và endpoint policy phối hợp', 'Chỉ danh tính tin cậy, chỉ tài nguyên tin cậy, chỉ mạng tin cậy · Bài học Capital One 2019 nhìn ở tầm kiến trúc'],
      ['khoa-da-tai-khoan', 'Key management strategy across accounts', 'Chiến lược quản lý khoá trên nhiều tài khoản', 'KMS khoá theo môi trường và dữ liệu · Key policy chéo tài khoản · Trỏ /courses/applied-cryptography Ch9'],
      ['tuan-thu', 'Mapping compliance frameworks to architecture: ISO 27001, SOC 2, PCI DSS', 'Ánh xạ khung tuân thủ vào kiến trúc: ISO 27001, SOC 2, PCI DSS', 'Kiểm soát nào do cloud lo, kiểm soát nào do bạn · Bằng chứng tự động · Trỏ /courses/online-payments Ch9'],
    ]],
    ['Chapter 9 — FinOps and cost architecture', 'Chương 9 — FinOps và kiến trúc chi phí', 'Chi phí là một thuộc tính kiến trúc, đo được và tối ưu được.', [
      ['finops-khung', 'The FinOps framework: inform, optimise, operate', 'Khung FinOps: minh bạch, tối ưu, vận hành', 'FinOps Foundation · Ai chịu trách nhiệm chi phí · Văn hoá showback/chargeback · Nếu đã học Cloud AWS 9.3: đọc hoá đơn'],
      ['phan-bo', 'Cost allocation: tags, Cost and Usage Report, Cost Explorer and anomaly detection', 'Phân bổ chi phí: tag, Cost and Usage Report, Cost Explorer và phát hiện bất thường', 'Tag chi phí được kích hoạt · Truy vấn CUR bằng Athena · Cảnh báo bất thường · Ngân sách theo nhóm'],
      ['kinh-te-don-vi', 'Unit economics: cost per user, per request, per lab session', 'Kinh tế đơn vị: chi phí mỗi người dùng, mỗi request, mỗi buổi lab', 'Từ hoá đơn tổng sang con số có nghĩa với sản phẩm · Ví dụ LabFlow · Theo dõi theo thời gian'],
      ['cam-ket-gia', 'Commitments: Savings Plans, Reserved Instances and Spot strategy', 'Cam kết giá: Savings Plans, Reserved Instances và chiến lược Spot', 'Độ phủ và độ dùng · Cam kết quá tay · Kết hợp on-demand/cam kết/Spot'],
      ['bay-chi-phi', 'Architecture traps that burn money: data transfer, NAT, idle resources, logs', 'Bẫy kiến trúc đốt tiền: truyền dữ liệu, NAT, tài nguyên nhàn rỗi, log', 'Egress và truyền giữa AZ · NAT gateway xử lý dữ liệu · Log giữ vô hạn · Môi trường dev chạy cuối tuần'],
      ['ben-vung', 'Sustainability as a pillar: carbon footprint and efficient design', 'Bền vững là một trụ cột: dấu chân carbon và thiết kế tiết kiệm', 'Customer Carbon Footprint Tool · Chọn vùng · Hiệu quả cũng là rẻ'],
    ]],
    ['Chapter 10 — Operating the platform', 'Chương 10 — Vận hành nền tảng', 'Quan sát, thay đổi, platform engineering và quản trị không làm chậm đội.', [
      ['quan-sat-da-tk', 'Observability across many accounts', 'Quan sát trên nhiều tài khoản', 'Gom log, metric, trace về tài khoản trung tâm · CloudWatch cross-account · Trỏ /courses/observability-monitoring'],
      ['platform-engineering', 'Platform engineering and the internal developer platform', 'Platform engineering và nền tảng nội bộ cho lập trình viên', 'Golden path · Mẫu dự án có sẵn guardrail · Backstage · Đo trải nghiệm lập trình viên'],
      ['chinh-sach-ma', 'Governance as code at organisation scale', 'Quản trị bằng code ở tầm tổ chức', 'Config rules, Conformance packs · Trỏ /courses/infrastructure-as-code Ch10 · Phát hiện trôi cấu hình'],
      ['thay-doi', 'Change management and safe deployments at scale', 'Quản lý thay đổi và triển khai an toàn ở quy mô lớn', 'Triển khai theo đợt, theo vùng · Tự quay lui theo cảnh báo · Bài học us-east-1 07/12/2021 · Trỏ /courses/incident-response'],
    ]],
    ['Chapter 11 — Multi-cloud, hybrid and the AWS–Azure–GCP map', 'Chương 11 — Đa cloud, hybrid và bản đồ AWS–Azure–GCP', 'Dịch một kiến trúc sang nhà cung cấp khác, và biết khi nào đa cloud là sai.', [
      ['bang-doi-chieu', 'Service map: AWS ↔ Azure ↔ GCP for compute, network, data, identity', 'Bản đồ dịch vụ AWS ↔ Azure ↔ GCP cho tính toán, mạng, dữ liệu, danh tính', 'Bảng đối chiếu chính thức của từng hãng · Tên giống mà hành vi khác · Bài tập dịch một sơ đồ'],
      ['danh-tinh-khac', 'Identity models compared: IAM, Entra ID and Google Cloud IAM', 'Đối chiếu mô hình danh tính: IAM, Entra ID và Google Cloud IAM', 'Role gắn ở đâu · Kế thừa quyền theo cây tài nguyên · Liên kết danh tính giữa cloud'],
      ['khi-nao-da-cloud', 'When multi-cloud and hybrid make sense, and when they only add cost', 'Khi nào đa cloud và hybrid hợp lý, khi nào chỉ thêm chi phí', 'Lý do thật: pháp lý, mua lại công ty, dịch vụ đặc thù · Mẫu số chung thấp nhất · Kubernetes và Terraform không làm bạn "di động" miễn phí'],
      ['cloud-viet-nam', 'Cloud providers in Vietnam and when to use them', 'Nhà cung cấp cloud tại Việt Nam và khi nào nên dùng', 'Viettel Cloud, FPT Cloud, GreenNode (trước đây là VNG Cloud), CMC Cloud · Lý do: độ trễ, hợp đồng, lưu trữ trong nước · Hỏi gì trước khi chọn'],
    ]],
    ['Chapter 12 — Migrating to the cloud', 'Chương 12 — Di chuyển hệ thống lên cloud', 'Từ hệ thống đang chạy tới cloud mà không gián đoạn kinh doanh.', [
      ['bay-r', 'The 7 Rs: retire, retain, rehost, relocate, replatform, repurchase, refactor', 'Bảy chữ R: bỏ, giữ, chuyển nguyên, dời, đổi nền, mua mới, viết lại', 'Phân loại từng ứng dụng · Mặc định không phải "viết lại hết" · Ví dụ VPS của chính bạn'],
      ['kham-pha-tco', 'Discovery, dependency mapping and a TCO business case', 'Khảo sát, vẽ phụ thuộc và lập bài toán tổng chi phí sở hữu', 'Kiểm kê máy và luồng · So sánh TCO trung thực, kể cả công người · Trỏ /courses/system-design 1.3'],
      ['song-di-chuyen', 'Migration waves, landing the first workload, and cut-over', 'Chia đợt di chuyển, đưa workload đầu tiên lên, và chuyển hẳn', 'Đợt thí điểm · Kế hoạch quay lui · Cửa sổ chuyển đổi và DNS TTL'],
      ['di-chuyen-du-lieu', 'Database migration: DMS, logical replication and minimal downtime', 'Di chuyển CSDL: DMS, logical replication và downtime tối thiểu', 'Nạp toàn bộ + CDC · Kiểm số dòng và checksum · Trỏ /courses/postgresql'],
      ['strangler', 'Modernising after the move: strangler fig at infrastructure level', 'Hiện đại hoá sau khi lên cloud: strangler fig ở tầng hạ tầng', 'Tách dần từng phần sau cùng một cửa vào · Trỏ /courses/software-architecture Ch10'],
    ]],
    ['Chapter 13 — Interviews and certifications', 'Chương 13 — Phỏng vấn và chứng chỉ', 'Chứng chỉ có thật, đề cương chính thức, và vòng phỏng vấn kiến trúc.', [
      ['saa', 'AWS Certified Solutions Architect – Associate (SAA-C03): scope and how to study', 'AWS Certified Solutions Architect – Associate (SAA-C03): phạm vi và cách ôn', 'Bốn miền đề cương chính thức · Ánh xạ sang các chương khoá này · Lab thay vì học thuộc · Kiểm đề cương mới nhất trên trang AWS'],
      ['sap', 'AWS Certified Solutions Architect – Professional (SAP-C03)', 'AWS Certified Solutions Architect – Professional (SAP-C03)', 'Đa tài khoản, di chuyển, chi phí, tối ưu liên tục · Đọc câu hỏi tình huống dài · Khi nào nên thi'],
      ['azure-gcp-cert', 'Azure AZ-305 and Google Professional Cloud Architect', 'Azure AZ-305 và Google Professional Cloud Architect', 'Phạm vi mỗi kỳ thi · Case study của Google · Chọn một hãng để đi sâu trước'],
      ['phong-van', 'The cloud architecture interview: whiteboard design, cost and trade-offs', 'Vòng phỏng vấn kiến trúc cloud: thiết kế trên bảng, chi phí và đánh đổi', 'Khung trả lời · Câu hỏi hay gặp về HA/DR/chi phí · Kể dự án LabFlow · Trỏ /courses/system-design Ch11'],
    ]],
    ['Chapter 14 — Capstone: LabFlow AI on the cloud, well-architected', 'Chương 14 — Dự án cuối khoá: đưa LabFlow AI lên cloud đúng chuẩn Well-Architected', 'Landing zone, mạng, nền chạy, DR và chi phí cho LabFlow — dựng bằng Terraform, có diễn tập và báo cáo.', [
      ['yeu-cau', 'Requirements, RPO/RTO and a Well-Architected baseline for LabFlow', 'Yêu cầu, RPO/RTO và Well-Architected Review ban đầu cho LabFlow', 'Spring Boot + React + PostgreSQL + thu nhận IoT + dịch vụ AI · Tải cho 50 trường · Ngân sách thật · Danh sách rủi ro'],
      ['landing-zone', 'Building the landing zone and network with Terraform', 'Dựng landing zone và mạng bằng Terraform', 'OU, SCP, tài khoản log/audit · Hub-and-spoke · Danh tính tập trung · Ngân sách và cảnh báo'],
      ['trien-khai', 'Deploying LabFlow multi-AZ: containers, Aurora/RDS, S3 and IoT ingestion', 'Triển khai LabFlow multi-AZ: container, Aurora/RDS, S3 và thu nhận IoT', 'ECS hoặc EKS có lý do · AWS IoT Core hoặc hàng đợi · CDN cho frontend · Quan sát tập trung'],
      ['dr-chi-phi', 'DR drill and cost report: proving RTO and cost per lab session', 'Diễn tập DR và báo cáo chi phí: chứng minh RTO và chi phí mỗi buổi lab', 'Khôi phục sang vùng khác có bấm giờ · Báo cáo kinh tế đơn vị · Dỡ bỏ sạch sẽ'],
      ['bao-ve', 'Architecture document, ADRs and defending the design', 'Tài liệu kiến trúc, ADR và bảo vệ thiết kế', 'Sơ đồ C4 và ADR (trỏ /courses/software-architecture) · Review lần hai so với lần một · Câu chuyện phỏng vấn'],
    ]],
  ])),
};
