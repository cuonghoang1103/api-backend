# Cần kiểm, nhóm A (bài 0.1 và Chương 1)

Ngày kiểm: 2026-12-31. Nguồn không ghi tên miền là đường dẫn dưới `https://docs.aws.amazon.com/` (thêm `.html`).

## Trang mở đầu có chỗ sai (chưa sửa, ngoài phạm vi nhóm A)

`content/courses/_chung/mo-dau/aws-devops-pro.mjs`, dòng 16 (EN) và 56 (VI): câu "từ giữa năm 2024 AWS không còn nhận khách mới cho CodeCommit" đã cũ. Lịch sử tài liệu ghi CodeCommit đóng với khách mới 25/07/2024 và mở lại 25/11/2025. Nguồn: `codecommit/latest/userguide/history`.

## Chỗ video khác tài liệu hiện tại (bài đọc viết theo tài liệu)

| Bài | Video nói | Hiện tại | Nguồn |
|---|---|---|---|
| 0.1 | Dữ liệu ngân sách trễ vài giờ | Cập nhật ít nhất mỗi ngày một lần; mốc dự báo cần khoảng 5 tuần dữ liệu | `cost-management/latest/userguide/budgets-managing-costs`, `…/budgets-best-practices` |
| 0.1 | Dùng Identity Center cho tài khoản luyện tập | Muốn cấp quyền vào tài khoản phải có Organizations, mà lập Organizations thì gói Free chuyển sang trả phí; thêm lối `aws login` (CLI từ 2.32.0) | trang Free Tier và trang `aws login` của AWS |
| 1.3 | Node 20.11, ảnh Ubuntu standard 7.0 | Ảnh `standard:8.0` (Ubuntu 24.04) có Node 22, 24, 26; bản 18 và 20 đã gỡ | `codebuild/latest/userguide/available-runtimes`, `…/build-env-ref-available` |
| 1.4 | Ma trận Node 18 và 20 | Đổi thành 22 và 24 | như trên |
| 1.4 | Cache giữ `node_modules` | `npm ci` xoá `node_modules` trước khi cài, nên bài giữ `/root/.npm` | hành vi của npm; khoá cache: `…/caching-s3` |
| 1.4 | Chọn cache cục bộ cho LabFlow | Cache cục bộ không dùng được khi dự án gắn VPC, nên lời giải chọn S3 | `…/caching-local` |

## Chưa kiểm được ở nguồn gốc

- 0.1: Uber 2016, "57 triệu người dùng và tài xế": trang FTC trả 404.
- 1.5: dependency confusion 02/2021, "hơn 35 công ty": bài gốc trên Medium không tải được.
- 1.4: CVE-2019-5736 (runc) viết theo kiến thức chung, chưa mở thông báo gốc.
- Mọi lệnh AWS và tệp cấu hình trong bài đều chưa chạy trên tài khoản thật. YAML và JSON đã qua kiểm cú pháp; tệp INI của hồ sơ CLI chưa kiểm.

Đã kiểm ở nguồn gốc: Codecov (`about.codecov.io/security-update`: Codecov biết ngày 01/04/2021, công bố 15/04/2021), token Heroku và Travis CI (blog GitHub, 15/04/2022), Kaniko gốc lưu trữ 03/06/2025 (trang GitHub của dự án).

## Cho Chương 2

Chỉ ghi điều đã kiểm ngày 2026-12-31 trên tài liệu AWS. Chương 2 chưa soạn.

### CodePipeline (`codepipeline/latest/userguide/…`)

- V1: 1 USD mỗi đường ống hoạt động mỗi tháng, miễn phí 30 ngày đầu, 1 đường ống miễn phí. V2: 0,002 USD mỗi phút chạy hành động, 100 phút miễn phí mỗi tháng; duyệt tay và custom action không tính phút. Nguồn: `pipeline-types-planning` và trang giá.
- Chỉ V2 có: trigger có bộ lọc, QUEUED và PARALLEL, biến cấp đường ống, lùi chặng, điều kiện, ghi đè nguồn, hành động Commands.
- SUPERSEDED là mặc định; bản mới chỉ vượt bản cũ khi bản cũ đang chờ giữa hai chặng. QUEUED không vượt, mỗi chặng có thể có hàng đợi riêng. PARALLEL không lùi chặng được, tối đa 50 lượt cùng lúc. Nguồn: `concepts-how-it-works`, `limits`.
- Trigger: trong một bộ lọc là VÀ, giữa các bộ lọc là HOẶC, excludes thắng includes, từng tệp đổi được xét riêng; lần đẩy đầu của nhánh mới không chạy nếu có lọc đường dẫn. Nguồn: `pipelines-filter`, `pipelines-triggers`.
- Duyệt tay: mặc định 7 ngày, chỉnh 5 phút đến 60 ngày, quá hạn là Failed. Nguồn: `approvals`, `limits`.
- AWS Chatbot nay là Amazon Q Developer in chat applications (video gọi tên cũ). Nguồn: `chatbot/latest/adminguide/what-is`.
- Đã có hành động triển khai thẳng cho EC2, EKS và Lambda. Nguồn: `history`.

### CodeDeploy (`codedeploy/latest/userguide/…`)

- Cảnh báo mỗi deployment group: 50, xin tăng được. Video 2.5 nói 10. Nguồn: `limits`.
- ApplicationStop chạy script của lần triển khai thành công trước. DownloadBundle và Install do agent làm. Mỗi sự kiện tối đa 3600 giây. Nguồn: `reference-appspec-file-structure-hooks`.
- OneAtATime (mặc định): máy cuối hỏng thì lượt triển khai vẫn Succeeded. HalfAtATime: 9 máy thì mỗi lượt tối đa 4, cần ít nhất 5 máy đạt. AllAtOnce: chỉ cần 1 máy đạt. Nguồn: `deployment-configurations`.
- Tệp đã có sẵn: DISALLOW, OVERWRITE hoặc RETAIN. Lùi bản là một lần triển khai mới có mã mới, không hoàn tác việc script đã làm. Nguồn: `deployments-rollback-and-redeploy`.
- Blue/green EC2 giữ máy cũ tối đa 48 giờ (2.800 phút).
- ECS qua CodeDeploy: Canary10Percent 5 và 15 phút; Linear10Percent mỗi 1 và 3 phút; AllAtOnce; dùng NLB thì chỉ AllAtOnce. Lambda: Canary10Percent 5, 10, 15, 30 phút; Linear10Percent mỗi 1, 2, 3, 10 phút; AllAtOnce.
- Tên đúng là `ECSLinear10PercentEvery1Minutes` (có s); video đọc thiếu s.
- Hàm Lambda làm hook phải gọi `PutLifecycleEventHookExecutionStatus` trong 1 giờ. Không lùi được ở BeforeInstall của ECS.

### ECS blue/green gốc (`AmazonECS/latest/developerguide/…`)

- ECS tự làm BLUE_GREEN, LINEAR và CANARY với `deploymentController` là `ECS`, không cần CodeDeploy. AWS có hướng dẫn chuyển từ CodeDeploy sang. Nguồn: `migrate-codedeploy-to-ecs-bluegreen`, `canary-deployment`.
- Khác CodeDeploy: dùng service revision thay task set; luật listener có hai target group trọng số 1 và 0; hook khai trong cấu hình service; kết quả lấy từ giá trị Lambda trả về (`IN_PROGRESS` thì được gọi lại), không gọi API báo trạng thái.
- Có bake time và hook tạm dừng chờ `ContinueServiceDeployment`.
- Circuit breaker chỉnh được ngưỡng và chỉ dùng cho rolling update. Cảnh báo đã ở ALARM lúc bắt đầu thì bị bỏ qua trong lượt đó. Nguồn: `deployment-circuit-breaker`, `deployment-alarm-failure`.

### Auto Scaling instance refresh (`autoscaling/ec2/userguide/instance-refresh-overview`)

- Min và max 100/100 thì bật máy mới trước rồi mới tắt, từng máy một. Skip matching bật sẵn trong console và không thấy thay đổi nằm ngoài launch template. Tối đa 14 ngày.

### Elastic Beanstalk (`elasticbeanstalk/latest/dg/…`)

- Dịch vụ vẫn hoạt động. Chính sách: all at once, rolling, rolling with additional batch, immutable, traffic splitting; blue/green làm bằng Swap environment URLs. Nguồn: `using-features.rolling-version-deploy`, `using-features.CNAMESwap`.
- Mặc định của API là all at once; EB CLI tạo môi trường co giãn thì mặc định rolling.
- Swap URL đổi CNAME nên phải chờ hết TTL DNS, và cơ sở dữ liệu phải nằm ngoài môi trường.

### Dịch vụ khác

- CodeGuru Reviewer không nhận liên kết kho mới từ 07/11/2025 (`codeguru/latest/reviewer-ug/codeguru-reviewer-availability-change`). Cloud9 không nhận khách mới (`cloud9/latest/user-guide/welcome`). Trang CodeGuru Security trả 404, chưa xác nhận tình trạng.

### Sự cố trong lời giảng Chương 2

- SolarWinds: mã độc trên máy dựng tráo một tệp nguồn lúc biên dịch (bài phân tích SUNSPOT của CrowdStrike). Con số 18.000 chưa kiểm.
- CrowdStrike 19/07/2024: phát hành 04:09 UTC, thu hồi 05:27 UTC (báo cáo của CrowdStrike). Con số 8,5 triệu máy chưa kiểm, trang Microsoft trả 403.
- Capital One 2019: khoảng 100 triệu người ở Mỹ và 6 triệu ở Canada (trang của Capital One).
- Knight Capital: video nói khoảng 440 triệu USD, trang mở đầu ghi hơn 460 triệu theo SEC. Trang SEC trả 403 nên chưa đối chiếu được, cần thống nhất một con số.
