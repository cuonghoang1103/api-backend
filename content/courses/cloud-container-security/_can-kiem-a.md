# Đối chiếu trước khi xuất bản

Các bổ sung dựa trên bản đối chiếu ngày 31/12/2026 do người dùng cung cấp. Chưa mở lại các trang nguồn trong phiên này. Báo cáo gốc của RedLock và hồ sơ Bộ Tư pháp Mỹ chưa truy cập được theo bản đối chiếu.

## ccs-0-1-lab

- Theo bản đối chiếu, kind 0.24 và k3s thi hành NetworkPolicy mặc định. Kiểm bản cài tại https://github.com/kubernetes-sigs/kind/releases/tag/v0.24.0 và https://docs.k3s.io/networking/networking-services
- Kiểm điều kiện gói, trình điều khiển và cảnh báo Trivy tại https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html và https://falco.org/docs/concepts/event-sources/kernel/ và https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23

- Ưu đãi và cảnh báo chi phí. Kiểm điều kiện tài khoản mới, thời hạn và độ trễ thông báo ở https://aws.amazon.com/free/ và https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html
- Kiểm context sinh ra, hỗ trợ mạng và yêu cầu nhân trước khi thực hành theo https://kind.sigs.k8s.io/docs/user/quick-start/ và https://falco.org/docs/
- Vụ Tesla. Đối chiếu mô tả gốc tại https://www.redlock.io/ trước khi bổ sung chi tiết.

## ccs-1-1-shared-responsibility

- Đã làm rõ ai bắt đầu cập nhật node và việc làm mới chỉ mục apt trước khi đọc danh sách. Xem https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html và https://manpages.ubuntu.com/manpages/noble/en/man8/apt.8.html

- Ranh giới vá node và dịch vụ quản lý. Đối chiếu hợp đồng cụ thể ở https://aws.amazon.com/compliance/shared-responsibility-model/ và https://docs.aws.amazon.com/eks/latest/userguide/security.html
- Quy tắc Docker và UFW phụ thuộc cấu hình mạng. Xem https://docs.docker.com/engine/network/packet-filtering-firewalls/
- Chi tiết vụ Capital One và cách mô tả quy mô. Xem https://www.capitalone.com/facts2019/ và https://www.justice.gov/

## ccs-1-2-ke-tan-cong

- Kiểm phạm vi cách ly khoá và push protection tại https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AWSCompromisedKeyQuarantineV3.html và https://docs.github.com/en/code-security/concepts/secret-security/push-protection
- Chi tiết Uber theo bản đối chiếu từ kết quả tìm kiếm của FTC. Tệp gốc cần kiểm lại tại https://www.ftc.gov/system/files/documents/cases/152_3054_c-4662_uber_technologies_revised_complaint.pdf

- Tốc độ phát hiện khoá và hỗ trợ chặn khi đẩy mã. Kiểm https://docs.github.com/en/code-security/secret-scanning
- Đối chiếu tình tiết vụ Uber với https://www.ftc.gov/ và vụ Tesla với báo cáo gốc của RedLock tại https://www.redlock.io/
- Kiểm cách bảo vệ daemon và etcd tại https://docs.docker.com/engine/security/protect-access/ và https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/

## ccs-1-3-metadata

- Kiểm mặc định theo AMI, bắt buộc theo vùng và hai chỉ số trước sau tại https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-new-instances.html và https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-metadata-transition-to-version-2.html

- Kiểm số chặng mặc định, thứ tự ưu tiên cấu hình, chỉ số chuyển đổi và IPv6 ở https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-options.html
- Kiểm hiệu lực egress và backend Docker ở https://kubernetes.io/docs/concepts/services-networking/network-policies/ và https://docs.docker.com/engine/network/packet-filtering-firewalls/
- Mô hình Capital One dùng để học. Đối chiếu chi tiết kỹ thuật với hồ sơ công bố tại https://www.justice.gov/

## ccs-1-4-nhat-ky-cloud

- Kiểm thời hạn Cloudflare, nhật ký dữ liệu R2 và tình trạng nhận khách mới của Lake tại https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/ và https://developers.cloudflare.com/r2/buckets/data-access-logs/ và https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake.html

- Thời hạn Event History, giá sao chép sự kiện, Insights và phạm vi vùng. Xem https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html và https://aws.amazon.com/cloudtrail/pricing/
- Kiểm trường trước sau, thời hạn giữ và khả năng xuất theo gói ở https://developers.cloudflare.com/fundamentals/account/account-security/review-audit-logs/
- Kiểm điều kiện xác thực tệp và cấu hình kho chéo tài khoản tại https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html

## ccs-2-1-neu-da-hoc-aws

- Kiểm ngoại lệ theo principal nhận quyền trực tiếp, tài khoản và loại phiên tại https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html
- Phạm vi phát hiện của IAM Access Analyzer. Xem https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html

## ccs-2-2-chinh-sach

- Kiểm phạm vi RCP và chi tiết SCARLETEEL tại https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html và https://www.sysdig.com/blog/cloud-breach-terraform-data-theft

- Kiểm khoá điều kiện và ngoại lệ khi gọi giữa dịch vụ ở https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html
- Kiểm cách đánh giá quyền trực tiếp và ngoại lệ SCP ở https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html và https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html
- Đối chiếu phạm vi chiến dịch SCARLETEEL tại https://sysdig.com/blog/

## ccs-2-3-phan-tich

- Đã phân biệt số ngày từ sự kiện dữ liệu với cột IAM. Kiểm giới hạn theo thao tác và phí từng phép kiểm tại https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_last-accessed-action-last-accessed.html và https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-custom-policy-checks.html

- Chưa có phụ đề, soạn theo khung. Mốc 90 ngày là ví dụ nội bộ. Kiểm thời hạn, chi phí và phạm vi hỗ trợ tại https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
- Kiểm hạn chế sinh chính sách và theo dõi PassRole tại https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-policy-generation.html và https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_passrole.html
- Kiểm tính năng linter tại https://github.com/duo-labs/parliament và https://github.com/aws-cloudformation/cfn-lint

## ccs-2-4-khoa-may

- Đã sửa định dạng sub của kho mới trong ví dụ và identity.js theo mốc 15/07/2026. Đối chiếu thiết lập từng kho, khai báo AWS hỗ trợ và giới hạn node tại https://docs.github.com/en/actions/reference/security/oidc và https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_iam-condition-keys.html và https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html

- Kiểm mẫu sub, claim tuỳ chỉnh và bảo vệ môi trường tại https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services
- Kiểm loại node và SDK tại https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html và https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
- Kiểm hỗ trợ TTL, lọc IP và loại token tại https://developers.cloudflare.com/r2/api/tokens/ và chi tiết sự cố tại https://circleci.com/blog/

## ccs-2-5-tai-khoan

- Phép kiểm rootMfa chỉ áp dụng khi còn thông tin đăng nhập root. Xem https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html

- Kiểm quản lý root tập trung, trạng thái MFA và khoá tại https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html
- Kiểm vùng ghi sự kiện đăng nhập và mẫu EventBridge tại https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-aws-console-sign-in-events.html
- Kiểm quyền và giới hạn token theo gói tại https://developers.cloudflare.com/fundamentals/api/get-started/create-token/

## ccs-3-1-bucket-lo

- Kiểm mức tổ chức và bộ đệm khi ngắt tên miền tại https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_s3.html và https://developers.cloudflare.com/r2/buckets/public-buckets/

- Kiểm mặc định bucket mới, bốn tuỳ chọn và ngoại lệ tại https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html
- Kiểm hỗ trợ OAC và giới hạn phân tích ACL tại https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html và https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-analyzer.html
- Kiểm đường phát triển và domain tại https://developers.cloudflare.com/r2/buckets/public-buckets/

## ccs-3-2-url-ky

- R2 không hỗ trợ POST ký trước. Kiểm CORS, tên miền API và ghi có điều kiện tại https://developers.cloudflare.com/r2/buckets/cors/ và https://developers.cloudflare.com/r2/api/s3/api/

- Kiểm hạn, tái sử dụng và thời điểm xét hạn tại https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
- Kiểm hỗ trợ POST, danh sách tiêu đề đã ký và khả năng ràng buộc Content-Length với trình duyệt thực tế tại https://developers.cloudflare.com/r2/api/s3/presigned-urls/ và https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOSTConstructPolicy.html
- Kiểm thời điểm dọn vùng chờ tại https://developers.cloudflare.com/r2/buckets/object-lifecycles/

## ccs-3-3-ma-hoa

- Đã thêm ngoại lệ cho dịch vụ AWS trong Deny. Kiểm xác thực máy gốc và vụ CircleCI tại https://developers.cloudflare.com/ssl/origin-configuration/authenticated-origin-pull/ và https://circleci.com/blog/jan-4-2023-incident-report/

- Kiểm mặc định mã hoá, chi phí, phạm vi Bucket Key và quyền KMS ở https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html và https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-key.html
- Kiểm phiên bản TLS, chứng chỉ gốc và ngoại lệ chính sách cho dịch vụ tại https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/ và https://docs.aws.amazon.com/AmazonS3/latest/userguide/amazon-s3-policy-keys.html
- Bản đối chiếu xác nhận dữ liệu mã hoá và trường được thay bằng token. Xem https://www.capitalone.com/about/newsroom/capital-one-announces-data-security-incident/ và https://www.capitalone.com/facts2019/

## ccs-3-4-sao-luu-bat-bien

- Đã sửa RTO từ 135 thành 150 phút, tính từ lúc dịch vụ gián đoạn. Xem https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/disaster-recovery-dr-objectives.html
- Kiểm khác biệt R2, mặc định SSE-C và thời gian chờ xoá khoá tại https://developers.cloudflare.com/r2/buckets/bucket-locks/ và https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerSideEncryptionCustomerKeys.html và https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html

- Chưa có phụ đề, soạn theo khung. Kiểm chế độ lưu giữ, tác động khi bật và giới hạn xoá tại https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
- Kiểm chi phí phiên bản và quy tắc hết hạn tại https://aws.amazon.com/s3/pricing/ và https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html
