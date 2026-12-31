# Điều đã kiểm, nhóm B (Chương 4)

Ngày kiểm: 31/12/2026. Nguồn là docs.aws.amazon.com và trang giá aws.amazon.com, trừ chỗ ghi khác.
SSM = `systems-manager/latest/userguide/`. Giá là giá niêm yết us-east-1.

## Chỗ video lệch với hiện tại (bài viết theo trang chính thức)

| Bài | Video nói | Hiện tại | Nguồn |
|---|---|---|---|
| 4.1 | Hybrid node có bậc Standard 1.000 máy và bậc Advanced | Hai bậc đã gỡ (30/06/2026). Từ 30/09/2026, node ngoài EC2 trả theo lượt: Session Manager 0,05 USD/phiên, Run Command 0,002 USD/lượt máy | SSM `activations`, `systems-manager-release-history`; trang giá Systems Manager |
| 4.1 | `AmazonSSMManagedInstanceCore` là quyền tối thiểu | Policy này còn cho `ssm:GetParameter(s)` trên `*`; policy của DHMC (`AmazonSSMManagedEC2InstanceDefaultPolicy`) thì không | Managed policy reference |
| 4.2 | Giới hạn ngắt phiên bằng ARN chứa userid | AWS nay mẫu theo thẻ phiên `ssm:resourceTag/aws:ssmmessages:session-id` và action `ssmmessages:OpenDataChannel` | SSM, các trang getting-started-restrict-access |
| 4.2 | Dùng khoá `ssm:SessionDocumentAccessCheck` | Trang hướng dẫn riêng trả 404, khoá chỉ còn trong Service Authorization Reference; bài khai document trong `Resource` | Service Authorization Reference |
| 4.2 | TLS 1.2 | TLS 1.2 hoặc 1.3 | SSM `session-manager` |
| 4.3 | Parameter Store "đã học" | Thứ tự khoá: Parameter Store ở bài 4.5 | Đề cương khoá |
| 4.4 | Patch group là cách chính; chờ N ngày cho mọi hệ | AWS khuyên patch policy; console ẩn patch group với cặp tài khoản–Region chưa dùng trước 22/12/2022; tự duyệt theo ngày không hỗ trợ Ubuntu Server | SSM, các trang patch-manager |
| 4.5 | Phân quyền theo tiền tố đường dẫn là chặn cứng | Deny từng tham số không chặn được `GetParametersByPath` ở đường dẫn cha; phải deny cả đường dẫn cha hoặc chặn `kms:Decrypt` | SSM `ps-retrieval-authorization`, `ps-restrict-parameter-access` |
| 4.5 | Chiến lược `Linear20PercentEvery2Minutes` | Không có trong bản dựng sẵn; bản AWS khuyên dùng là `AppConfig.Linear20PercentEvery6Minutes` (30 phút + ủ 30 phút) | AppConfig user guide, deployment strategies |
| 4.6 | Đồng bộ OpsItem sang Jira/ServiceNow | AWS Service Management Connector hết hỗ trợ 31/03/2027 | `smc/latest/ag/overview` |
| 4.x | Nhắc Change Manager, Incident Manager, Application Manager | Change Manager và Incident Manager đóng với khách mới từ 07/11/2025; Application Manager từ 30/07/2026. OpsCenter, Fleet Manager chưa có thông báo đóng | SSM, trang từng công cụ |

## Số và giới hạn đã kiểm

- 4.3: `GetCommandInvocation` trả tối đa 24.000 ký tự stdout; `max-errors` mặc định 0; máy đang chạy vẫn chạy nốt. Automation 0,002 USD/bước.
- 4.4: tag `Patch Group` hoặc `PatchGroup`; cutoff ngừng bắt đầu việc mới; `RebootIfNeeded` khởi động lại khi có cài.
- 4.5: Parameter Store standard 10.000 tham số, 4 KB, miễn phí; advanced 100.000, 8 KB, 0,05 USD/tháng, không hạ bậc được; 100 phiên bản, 10 nhãn mỗi phiên bản; mặc định 40 lượt đọc/giây; kiểu dữ liệu mới (11/2026). Secrets Manager 0,40 USD/bí mật/tháng.
- 4.5: AppConfig agent cổng 2772, mặc định 45 giây hỏi một lần; alarm ở `ALARM` hoặc `INSUFFICIENT_DATA` đều khiến cấu hình lùi.
- 4.6: State Manager chạy ngay khi tạo trừ khi bật `ApplyOnlyAtCronInterval` (chỉ dùng với cron); cron theo UTC. Inventory cách nhau tối thiểu 30 phút. OpsItem cùng chuỗi chống trùng chỉ tạo lại sau khi phiếu cũ đã resolved.

## Chưa kiểm được

- Lệnh AWS CLI, CloudFormation và SQL Athena: đọc hiểu, chưa chạy trên tài khoản AWS nào. Tên bảng, cột Athena tuỳ cách dựng.
- Vụ việc kể ngắn (Equifax 2017, WannaCry 2017, Knight Capital 2012, Log4Shell 2021): số liệu theo hiểu biết chung và lời giảng, chưa mở lại nguồn gốc.
- Tình trạng đóng/mở dịch vụ và giá có thể đổi; xem lại đầu mỗi tháng.

## Cho Chương 5 (đã kiểm 31/12/2026, để người soạn sau dùng lại)

CW = `AmazonCloudWatch/latest/monitoring/`, CWL = `AmazonCloudWatch/latest/logs/`.

Chỗ video lệch:

- 5.2, 5.5: lớp log **Infrequent Access đã đổi tên thành Essentials**; API nhận cả hai tên, từ 12/2026 trả về `ESSENTIALS`. Chỉ phí nạp khác Standard; phí lưu và phí Insights như nhau. Không đổi lớp sau khi tạo. Không có metric filter, subscription filter, Live Tail, EMF, field index, `GetLogEvents`/`FilterLogEvents`; vẫn có Export to S3, masking, Scheduled Queries, tính năng chéo tài khoản. (CWL `CloudWatch_Logs_Log_Classes`)
- 5.2: mỗi log group nay tối đa **5** subscription filter, không phải 2; thêm một filter cấp tài khoản mỗi Region. (CWL `Subscriptions`, `cloudwatch_limits_cwl`)
- 5.2: CloudWatch agent có ba kiểu cấu hình; AWS khuyên kiểu OpenTelemetry cho việc mới (mục `opentelemetry` trong JSON, truy vấn PromQL, tính theo GB; agent từ 1.300070.0). Kiểu Classic (`CWAgent`, tính theo custom metric) vẫn dùng được. (CW `Install-CloudWatch-Agent`, `CloudWatch-Agent-config-model`)
- 5.4: X-Ray SDK và daemon vào **chế độ bảo trì từ 25/02/2026**, chỉ vá bảo mật; AWS khuyên chuyển sang OpenTelemetry. (`xray/latest/devguide/xray-sdk-daemon-timeline`)
- 5.4: để gửi dữ liệu OTel vào CloudWatch, AWS nay khuyên **CloudWatch agent** hoặc Collector bất kỳ gửi tới OTLP endpoint; ADOT Collector vẫn còn (ví dụ khi cần gửi ra ngoài AWS), ADOT SDK và auto-instrumentation vẫn hỗ trợ. Trên EKS khuyên add-on CloudWatch Observability. (aws-otel.github.io `docs/introduction`, `docs/getting-started/collector`, `docs/getting-started/adot-eks-add-on`)
- 5.4: active tracing của canary chỉ có ở runtime `syn-nodejs-puppeteer-*` và `syn-java-*`, không ghi Playwright hay Selenium; không hỗ trợ Firefox. (CW `CloudWatch_Synthetics_Canaries_tracing`)
- 5.3: AWS Chatbot nay là Amazon Q Developer in chat applications. (`chatbot/latest/adminguide/what-is`)
- 5.5: ngoài OAM còn có log centralization: chép log mới giữa tài khoản/Region trong Organizations; bản chép đầu miễn phí, bản thêm 0,05 USD/GB, trả tiền lưu cho mọi bản. (CWL `CloudWatchLogs_Centralization`, trang giá CloudWatch)
- 5.5: CloudTrail Lake đóng với khách mới từ 31/05/2026; trail vẫn bình thường. (`awscloudtrail/.../cloudtrail-lake-service-availability-change`)

Sự thật khớp video hoặc bổ sung:

- Metric filter: 100 mỗi log group; không áp ngược log cũ; tối đa 3 chiều; giá trị mặc định chỉ được báo khi có log nạp vào mà không khớp; **đã gắn chiều thì không đặt được giá trị mặc định**. (CWL `MonitoringLogData`, `FilterAndPatternSyntaxForMetricFilters`)
- Log mặc định không hết hạn; chọn được từ 1 ngày tới 10 năm. (CWL `WhatIsCloudWatchLogs`)
- Log Alarm: cảnh báo thẳng từ truy vấn Logs Insights theo lịch, không cần metric filter. (CW `alarm-log`)
- Composite alarm: 100 alarm con, cùng tài khoản và Region; có `AT_LEAST`; hành động gồm SNS, Lambda, OpsItem, Incident Manager; không có EC2 hay Auto Scaling. (CW `alarm-combining`)
- Suppressor: AWS khuyên `WaitPeriod` và `ExtensionPeriod` 60 giây. Alarm Mute Rules tắt hành động theo khung giờ; warm-up 1–2.880 phút. (CW `alarm-suppression`, `alarm-mute-rules`, `alarm-warm-up`)
- Metric math: tối đa 10 chỉ số mỗi alarm; không tạo alarm từ `SEARCH`. Anomaly detection học tối đa hai tuần dữ liệu, tính tiền 3 chỉ số mỗi alarm. (CW `alarm-limits`, `Create-alarm-on-metric-math-expression`, `CloudWatch_Anomaly_Detection`)
- Hành động alarm chỉ chạy khi đổi trạng thái, trừ Auto Scaling. (CW `alarm-actions`)
- X-Ray: annotation có chỉ mục, tối đa 50 mỗi trace; metadata không có. Lấy mẫu mặc định: yêu cầu đầu mỗi giây cộng 5% phần còn lại. OTLP endpoint `https://xray.<region>.amazonaws.com/v1/traces`. (`xray/latest/devguide/xray-concepts`, `xray-opentelemetry`)
- Transaction Search: nạp 100% span thành log, đánh chỉ mục một phần; log group `aws/spans`. (CW `CloudWatch-Transaction-Search`)
- ADOT sidecar trên ECS: quyền nằm ở task role. (`AmazonECS/latest/developerguide/trace-data`)
- Synthetics: Node.js, Python, Java; nhanh nhất 1 phút/lần; runtime mới nhất đã thấy là `syn-nodejs-puppeteer-19.0`, `syn-nodejs-playwright-9.0`; runtime hết hạn không tạo mới được nhưng canary cũ vẫn chạy; multilocation tới 50 Region phụ; canary trong VPC cần đường ra CloudWatch và S3. 0,0012 USD/lượt, 100 lượt miễn phí mỗi tháng. (CW `CloudWatch_Synthetics_*`, trang giá)
- OAM: cùng Region; một sink mỗi tài khoản mỗi Region; tới 100.000 source cho một monitoring account; mỗi source nối tới 5 monitoring account; nguồn chọn nhiều loại dữ liệu hơn bên giám sát thì tạo link thất bại; log và metric không thêm phí, bản trace đầu miễn phí. Sink policy: `oam:CreateLink`, `oam:UpdateLink`, điều kiện `aws:PrincipalOrgID`, `oam:ResourceTypes`. (CW `CloudWatch-Unified-Cross-Account`; OAM API `PutSinkPolicy`)
- CloudTrail digest: mỗi giờ một tệp, SHA-256 và ký RSA, chứa chữ ký của digest trước. (`awscloudtrail/.../cloudtrail-log-file-validation-intro`)
- S3 Object Lock: cần versioning; Compliance không ai rút ngắn được kể cả root, cách duy nhất là xoá cả tài khoản; Governance bỏ qua được bằng `s3:BypassGovernanceRetention`. Log ALB chỉ hỗ trợ SSE-S3. (`AmazonS3/.../object-lock`, `elasticloadbalancing/.../enable-access-logging`)
- Giá log us-east-1: nạp Standard 0,50 USD/GB, Essentials 0,25 USD/GB; lưu tính trên dung lượng nén (ước 0,15). Phí nạp lớn hơn phí lưu rất nhiều. (trang giá CloudWatch)
- Chưa xem: mã kỹ thuật MITRE `T1685.002` mà video 5.5 nêu; phiên bản ADOT add-on `0.109.0` trong video 5.4.
