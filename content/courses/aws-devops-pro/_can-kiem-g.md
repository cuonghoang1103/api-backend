# Điều đã kiểm, nhóm G (Chương 10, 11, 12)

Ngày kiểm: 31/12/2026. Nguồn là docs.aws.amazon.com, trang chứng chỉ aws.amazon.com/certification và AWS Price List API, trừ chỗ ghi khác.
EKS = `eks/latest/userguide/`, ECS = `AmazonECS/latest/developerguide/`, CW = `AmazonCloudWatch/latest/monitoring/`. Giá là giá niêm yết us-east-1.

## Chỗ video lệch với hiện tại (bài viết theo trang chính thức)

| Bài | Video nói | Hiện tại | Nguồn |
|---|---|---|---|
| 10.1 | Ba cách chạy node, không có Auto Mode | Có thêm EKS Auto Mode, thu thêm phí theo máy | EKS `automode`; trang giá EKS |
| 10.2 | IRSA là cách chính | AWS khuyên EKS Pod Identity cho Pod trên node Linux EC2; IRSA vẫn dùng cho Fargate, Windows, ngoài EKS | EKS `pod-identities`, `service-accounts` |
| 10.3 | Ví dụ nâng 1.30 lên 1.31 | Cả hai đã hết hỗ trợ. Standard: 1.37, 1.36, 1.35; extended: 1.34, 1.33, 1.32 | EKS `kubernetes-versions` |
| 10.3 | Nâng control plane rồi không lùi được | Lùi được một bản trong 7 ngày nếu đủ điều kiện, node lùi trước; không hỗ trợ Fargate | EKS, trang rollback cụm |
| 10.3 | Một thứ tự cố định cho add-on và node | User guide: control plane, node, add-on. Best Practices: add-on ngay sau control plane. Bài nói rõ hai nguồn | EKS `update-cluster`; EKS Best Practices |
| 10.4 | Container Insights bản nâng cao là lựa chọn mới nhất trên EKS | Bản đó nay là Classic, vào bảo trì; AWS khuyên bản OpenTelemetry, tính theo GB | CW `ContainerInsights` |
| 10.4 | Circuit breaker có ngưỡng cố định | Mặc định 50%, kẹp 3 tới 200, nay chỉnh được bằng `thresholdConfiguration` | ECS `deployment-circuit-breaker` |
| 10.4, 12.1, 12.2, 12.4 | Blue/green và canary trên ECS phải qua CodeDeploy | ECS có sẵn blue/green, linear, canary; CodeDeploy vẫn dùng được | ECS `deployment-type-blue-green`, `migrate-codedeploy-to-ecs-bluegreen` |
| 11.2 | Block Public Access áp ở tài khoản, cần SCP để giữ | Áp được từ cấp tổ chức bằng S3 policy của Organizations | S3 `access-control-block-public-access` |
| 12.1 | Một môi trường khoảng 60 tới 80 USD một tháng | Khoảng 96 USD với giả định trong script (730 giờ) | Price List API |
| 12.3 | Dùng runbook có sẵn để đóng security group | `AWSConfigRemediation-RemoveUnrestrictedSourceIngressRules` gỡ mọi luật mở cho mọi nguồn, kể cả 443; `AWS-DisablePublicAccessForSecurityGroup` có thể lỗi `InvalidPermission.NotFound` | `systems-manager-automation-runbooks/latest/userguide/` |

## Số và giới hạn đã kiểm

- 10.x: giá cụm 0,10 USD/giờ (standard), 0,60 (extended). Vòng đời 14 + 12 tháng. `upgradePolicy` mặc định EXTENDED qua API, CLI, CloudFormation.
- 10.4: Container Insights OTel 0,08 USD/GB; bản nâng cao Classic khoảng 0,21 USD/triệu observation; ECS nâng cao 0,07 USD/chỉ số/tháng. Cảnh báo đã đỏ lúc bắt đầu triển khai thì bị bỏ qua.
- 11.1: DOP-C02 là mã hiện hành, chưa thấy thông báo thay. 75 câu (65 tính điểm), 180 phút, 300 USD, đạt 750/1000, hạn 3 năm. Tỉ trọng 22, 17, 15, 15, 14, 17.
- 11.1: SOA-C03: 65 câu (50 tính điểm), 130 phút, 150 USD, đạt 720/1000. Tỉ trọng 22, 22, 22, 16, 18.
- 11.1: trượt chờ 14 ngày; thêm 30 phút cho người không dùng tiếng Anh, xin trước khi đăng ký; đổi hoặc huỷ trước giờ thi hơn 24 giờ, đổi tối đa 2 lần.
- 12.1: NAT 0,045/giờ; ALB 0,0225/giờ + LCU 0,008; IPv4 0,005/giờ; Fargate 0,04048/vCPU-giờ + 0,004445/GB-giờ; RDS db.t4g.micro PostgreSQL 0,016/giờ; khoá KMS 1 USD/tháng.
- 12.1: gói Free tự chuyển sang gói trả phí khi tài khoản tham gia Organizations hoặc dựng Control Tower. (`awsaccountbilling/latest/aboutv2/free-tier-plans`)
- 12.1: đường ống chéo tài khoản cần khoá KMS tự quản lý, chính sách khoá, chính sách bucket và role ở tài khoản đích. (`codepipeline/latest/userguide/pipelines-create-cross-account`)
- 12.2: CodeBuild general1.small 0,005 USD/phút, CodePipeline V2 0,002 USD/phút, mỗi loại 100 phút miễn phí. Đổi `Name` của target group là Replacement.
- 12.3: Config 0,003 USD/lần ghi + 0,001 USD/lượt đánh giá; composite alarm 0,50 USD/tháng; Automation 0,002 USD/bước; GuardDuty dùng thử 30 ngày mỗi Region. `restricted-ssh` bắt cả 0.0.0.0/0 và ::/0.
- 12.4: khoá KMS chờ xoá 7 tới 30 ngày. Health check Route 53 mặc định 3 lần hỏng liên tiếp.

## Chưa kiểm được

- Lệnh AWS CLI, eksctl, YAML và CloudFormation: đọc hiểu, chưa chạy trên tài khoản AWS nào.
- Vụ việc kể ngắn (Uber 2016, Capital One 2019, SolarWinds 2020, Codecov 2021, Log4Shell 2021, us-east-1 12/2021): theo hiểu biết chung và lời giảng, chưa mở lại nguồn gốc.
- Bản tiếng Việt của đề thi và lịch thay mã đề: xem lại trước khi đăng ký thi.
- Câu tình huống ở 11.1 và 11.2 tự soạn, chưa có người thứ hai giải thử.
- Giá, tên và tình trạng dịch vụ có thể đổi; xem lại đầu mỗi tháng.

Script trong bài (`node`, v22.23.3) đã chạy hai lần, output giống nhau.
