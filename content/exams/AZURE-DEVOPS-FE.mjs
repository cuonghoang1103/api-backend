/**
 * Azure DevOps: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AZURE-DEVOPS-FE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "azure-devops",
 "ten": [
  "Azure DevOps",
  "Azure DevOps"
 ],
 "ngon": "bash",
 "may": [
  "Bash with awk, sed, grep, sort, cut and tr; no cluster and no cloud account needed",
  "Bash cùng awk, sed, grep, sort, cut, tr; không cần cụm máy hay tài khoản đám mây"
 ],
 "duoi": ".sh",
 "lenh": "bash Q1.sh",
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 12,
 "tenEn": "Final Exam: the whole Azure DevOps course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá Azure DevOps (50 câu)",
 "moTaEn": "This exam tests practical troubleshooting and architecture decisions across Azure resource hierarchy, governance, Entra ID, RBAC, managed identities, virtual networking, compute services, ACR/AKS, Storage, PostgreSQL Flexible Server, and Key Vault. Questions focus on real operational scenarios, CLI and YAML behavior, cost traps, and security boundaries from Chapters 0 through 6. Scenario-based final exam covering Azure Monitor, Application Insights, backup/DR, Azure Boards and Repos, Azure Pipelines, Infrastructure as Code (Bicep and Terraform), career readiness, and production handover (Chapters 7–12). Questions test real troubleshooting, YAML/HCL/Bicep reading, and safe operational decisions.",
 "moTaVi": "Đề thi kiểm tra khả năng xử lý sự cố và chọn kiến trúc thực tế xuyên suốt cây tài nguyên Azure, quản trị, Entra ID, RBAC, managed identity, mạng ảo, dịch vụ tính toán, ACR/AKS, Storage, PostgreSQL Flexible Server và Key Vault. Các câu hỏi tập trung vào tình huống vận hành thật, hành vi CLI/YAML, bẫy chi phí và ranh giới bảo mật từ chương 0 đến chương 6. Đề thi cuối kỳ dạng tình huống phủ Azure Monitor, Application Insights, sao lưu và phục hồi thảm hoạ, Azure Boards và Repos, Azure Pipelines, Hạ tầng như mã (Bicep và Terraform), chuẩn bị nghề nghiệp và bàn giao vận hành (Chương 7–12). Câu hỏi kiểm tra kỹ năng chẩn đoán lỗi, đọc YAML/HCL/Bicep và ra quyết định vận hành an toàn.",
 "cau": [
  {
   "ch": 0,
   "nguon": "azd-0-8-bat-dau-tai-day",
   "en": "An engineer moving from AWS Organizations wants to cap what a team can do across three subscriptions under management group <code>mg-commerce</code> and block deployments outside <code>southeastasia</code>. They assign the <code>Contributor</code> role to that team's group at <code>mg-commerce</code>, assuming it acts like an AWS Service Control Policy (SCP). What actually happens, and what should they use to block disallowed regions?",
   "vi": "Một kỹ sư chuyển từ AWS Organizations muốn đặt trần quyền cho một nhóm trên ba subscription dưới management group <code>mg-commerce</code> và chặn tạo tài nguyên ngoài <code>southeastasia</code>. Họ gán role <code>Contributor</code> cho nhóm đó ở <code>mg-commerce</code> vì nghĩ nó hoạt động như Service Control Policy (SCP) của AWS. Chuyện gì thật sự xảy ra, và nên dùng gì để chặn region không được phép?",
   "pa": [
    [
     "Assigning <code>Contributor</code> grants full create, update, and delete permissions across all three subscriptions; assign an Azure Policy at <code>mg-commerce</code> to block disallowed regions.",
     "Gán <code>Contributor</code> cấp luôn quyền tạo, sửa, xoá trên cả ba subscription; phải gán một Azure Policy ở <code>mg-commerce</code> để chặn các region bị cấm."
    ],
    [
     "Assigning <code>Contributor</code> at a management group caps higher roles below it; use an Entra ID directory role to restrict deployment regions.",
     "Gán <code>Contributor</code> ở management group sẽ đặt trần cho các role bên dưới; dùng directory role của Entra ID để chặn sai region."
    ],
    [
     "Role assignments at a management group do not inherit down to subscriptions automatically, so they must attach an Azure Policy to grant <code>Contributor</code> and filter regions together.",
     "Gán role ở management group không tự kế thừa xuống subscription, nên họ phải gắn một Azure Policy để vừa cấp quyền <code>Contributor</code> vừa lọc region cùng lúc."
    ],
    [
     "Assigning <code>Contributor</code> at <code>mg-commerce</code> only allows reading resource metadata across subscriptions, so a resource lock must be placed on <code>mg-commerce</code> to block wrong regions.",
     "Gán <code>Contributor</code> ở <code>mg-commerce</code> chỉ cho phép đọc metadata tài nguyên trên các subscription, nên cần đặt resource lock lên <code>mg-commerce</code> để chặn sai region."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike an AWS SCP—which only sets a maximum permission boundary and never grants access—an Azure RBAC role assignment at a management group grants real permissions that inherit down to every child subscription. To restrict regions without granting access, assign an Azure Policy (such as Allowed locations) at the management group. Treating a management group role assignment as a ceiling is a common AWS-to-Azure mistake that accidentally over-privileges the whole tree.",
   "gtVi": "Khác với SCP của AWS vốn chỉ đặt mức trần và không bao giờ cấp quyền, một role assignment ở management group trong Azure cấp quyền thật và chảy xuống mọi subscription bên dưới. Để chặn tạo tài nguyên sai region mà không cấp thêm quyền, cần gán Azure Policy ở management group. Coi gán role ở management group như trần quyền là lỗi phổ biến khi chuyển từ AWS sang Azure và vô tình mở rộng quyền cho cả cây."
  },
  {
   "ch": 0,
   "nguon": "azd-0-9-bat-dau-khi-khong-co",
   "en": "During onboarding, you switch to the client tenant, select the dev subscription, and run:<pre><code>az role assignment list --assignee-object-id &lt;your-id&gt; --all --include-groups -o table</code></pre>The output shows only <code>Reader</code> at the subscription scope, even though the lead confirms you were granted <code>Contributor</code> on <code>rg-ops-dev</code> as an <strong>eligible</strong> role in Microsoft Entra Privileged Identity Management (PIM). Why is <code>Contributor</code> missing, and what should you do?",
   "vi": "Trong tuần làm quen, bạn chuyển sang đúng tenant khách hàng, chọn subscription dev và chạy:<pre><code>az role assignment list --assignee-object-id &lt;your-id&gt; --all --include-groups -o table</code></pre>Kết quả chỉ hiện <code>Reader</code> ở cấp subscription, dù trưởng nhóm xác nhận bạn đã được cấp <code>Contributor</code> trên <code>rg-ops-dev</code> ở dạng <strong>eligible</strong> trong Microsoft Entra Privileged Identity Management (PIM). Vì sao không thấy <code>Contributor</code> và bạn cần làm gì?",
   "pa": [
    [
     "An eligible PIM role is inactive until you activate it in PIM (My roles), so it grants no permissions and does not appear in <code>az role assignment list</code> yet.",
     "Role dạng eligible trong PIM chưa có hiệu lực cho tới khi bạn tự bấm Activate trong mục My roles của PIM, nên nó chưa cấp quyền và chưa hiện ở <code>az role assignment list</code>."
    ],
    [
     "<code>az role assignment list</code> hides resource-group assignments unless you also pass <code>--include-inherited</code> alongside <code>--all</code> and <code>--include-groups</code>.",
     "<code>az role assignment list</code> ẩn các gán quyền ở mức resource group trừ khi bạn truyền thêm cờ <code>--include-inherited</code> cùng với <code>--all</code> và <code>--include-groups</code>."
    ],
    [
     "PIM eligible roles only take effect in the Azure portal web UI and can never be used from Azure CLI, so you must ask the lead for a permanent <code>Owner</code> assignment.",
     "Role eligible trong PIM chỉ có tác dụng trên giao diện web Azure portal và không bao giờ dùng được qua Azure CLI, nên bạn phải xin trưởng nhóm gán thường trực role <code>Owner</code>."
    ],
    [
     "Guest accounts invited into a client tenant cannot receive <code>Contributor</code> through PIM, so you must wait 24 hours for Entra ID to convert the eligible role automatically.",
     "Tài khoản guest mời vào tenant khách không nhận được <code>Contributor</code> qua PIM, nên bạn phải đợi 24 giờ để Entra ID tự chuyển role eligible thành gán quyền thường trực."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Microsoft Entra PIM, an eligible role only lets you request time-bound activation; until you go to Privileged Identity Management &gt; My roles &gt; Azure resources and click Activate (and refresh your login if needed), it grants no active access and is not listed by <code>az role assignment list</code>. Adding <code>--include-inherited</code> is a tempting distraction, but <code>--all</code> already includes resource-group assignments across the subscription.",
   "gtVi": "Trong Microsoft Entra PIM, role ở trạng thái eligible chỉ cho phép bạn xin kích hoạt có thời hạn; chừng nào bạn chưa vào Privileged Identity Management &gt; My roles &gt; Azure resources để bấm Activate (và đăng nhập lại nếu cần), quyền đó chưa có hiệu lực và chưa hiện trong <code>az role assignment list</code>. Phương án thêm <code>--include-inherited</code> dễ đánh lạc hướng, nhưng <code>--all</code> vốn đã liệt kê mọi gán quyền ở tầng resource group trong subscription."
  },
  {
   "ch": 0,
   "nguon": "azd-0-1-lab",
   "en": "After setting up Azure CLI with <code>az login</code> and creating a private repository in Azure DevOps, a teammate runs:<pre><code>git clone https://dev.azure.com/campusops/LabFlow/_git/LabFlow</code></pre>Git prompts for a password; they type their Microsoft account password and authentication fails. Why did it fail, and what is the recommended fix?",
   "vi": "Sau khi đăng nhập Azure CLI bằng <code>az login</code> và tạo kho Git riêng trên Azure DevOps, một đồng đội chạy:<pre><code>git clone https://dev.azure.com/campusops/LabFlow/_git/LabFlow</code></pre>Git hỏi mật khẩu; họ gõ mật khẩu tài khoản Microsoft và bị từ chối. Vì sao thất bại, và cách xử lý nên dùng là gì?",
   "pa": [
    [
     "<code>az login</code> does not authenticate Git and Git rejects Microsoft account passwords; use Git Credential Manager or a short-lived scoped PAT.",
     "<code>az login</code> không xác thực cho Git và Git không nhận mật khẩu Microsoft; nên dùng Git Credential Manager hoặc PAT hạn ngắn quyền hẹp."
    ],
    [
     "<code>az login</code> only supports public Azure DevOps projects, so switch LabFlow to Public visibility before cloning over HTTPS.",
     "<code>az login</code> chỉ hỗ trợ project Azure DevOps công khai, nên hãy đổi LabFlow sang chế độ Public trước khi clone qua HTTPS."
    ],
    [
     "Azure Repos rejects HTTPS clones whenever MFA is enabled on the account, so they must disable MFA temporarily or embed a 10-year PAT directly inside the Git remote URL.",
     "Azure Repos từ chối mọi lệnh clone qua HTTPS khi tài khoản đã bật MFA, nên họ phải tắt MFA tạm thời hoặc ghép thẳng một PAT hạn 10 năm vào trong địa chỉ URL của remote."
    ],
    [
     "They forgot to run <code>az account set</code> on the Azure subscription first, which automatically writes the Azure Repos Git credentials into the operating system credential store.",
     "Họ quên chạy <code>az account set</code> chọn subscription Azure trước, vì lệnh đó mới tự động ghi thông tin đăng nhập Git của Azure Repos vào kho mật khẩu của hệ điều hành."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure CLI sessions from <code>az login</code> do not authenticate Git HTTPS operations against Azure Repos, and Azure DevOps does not accept your raw Microsoft account password at a Git prompt. The recommended approach is Git Credential Manager (interactive browser sign-in), or as an alternative, a short-lived PAT scoped only to that organization with Code (Read &amp; write) permissions—never embedded in a URL or committed file. Running <code>az account set</code> only selects the default Azure subscription and has no effect on Git credentials.",
   "gtVi": "Phiên đăng nhập <code>az login</code> của Azure CLI không tự xác thực cho lệnh Git gọi Azure Repos, và Azure DevOps cũng không chấp nhận mật khẩu tài khoản Microsoft khi Git hỏi mật khẩu. Cách nên dùng là cài Git Credential Manager (mở trình duyệt đăng nhập), hoặc dùng một PAT hạn ngắn chỉ cấp quyền Code (Read &amp; write) cho đúng tổ chức đó—tuyệt đối không nhét vào URL hay tệp mã. Lệnh <code>az account set</code> chỉ đổi subscription mặc định của CLI, không ảnh hưởng tới Git."
  },
  {
   "ch": 1,
   "nguon": "azd-1-2-phan-cap",
   "en": "Your team plans to use <code>az resource move</code> to move a storage account (located in <code>southeastasia</code>) from <code>rg-shared-dev</code> (metadata location <code>southeastasia</code>) to <code>rg-data-prod</code> (metadata location <code>eastasia</code>) within the same subscription. <strong>Choose TWO</strong> statements that accurately describe what happens.",
   "vi": "Đội của bạn định dùng <code>az resource move</code> để chuyển một storage account (đặt ở <code>southeastasia</code>) từ <code>rg-shared-dev</code> (vùng metadata <code>southeastasia</code>) sang <code>rg-data-prod</code> (vùng metadata <code>eastasia</code>) trong cùng một subscription. <strong>Chọn HAI</strong> phát biểu đúng về chuyện xảy ra.",
   "pa": [
    [
     "Both <code>rg-shared-dev</code> and <code>rg-data-prod</code> are locked against create, update, and delete operations while the move is in progress.",
     "Cả hai nhóm <code>rg-shared-dev</code> và <code>rg-data-prod</code> đều bị khoá các thao tác tạo, sửa và xoá trong suốt thời gian chuyển."
    ],
    [
     "The storage account's ARM resource ID changes, and RBAC roles assigned directly on that storage account do not move with it.",
     "ARM resource ID của storage account bị đổi, và các role RBAC gán trực tiếp trên chính tài nguyên đó không đi theo sang nhóm mới."
    ],
    [
     "The storage account's data region automatically migrates from <code>southeastasia</code> to <code>eastasia</code> to match the location of <code>rg-data-prod</code>.",
     "Region lưu dữ liệu của storage account tự động chuyển từ <code>southeastasia</code> sang <code>eastasia</code> cho khớp vị trí của <code>rg-data-prod</code>."
    ],
    [
     "All resource tags currently applied to <code>rg-data-prod</code> are automatically inherited onto the storage account once the move succeeds.",
     "Mọi tag hiện đang gắn trên <code>rg-data-prod</code> sẽ tự động được thừa hưởng xuống storage account ngay sau khi chuyển xong."
    ],
    [
     "After the move, resources left in <code>rg-shared-dev</code> can no longer connect to the storage account because Azure blocks cross-resource-group connections.",
     "Sau khi chuyển xong, các tài nguyên ở lại <code>rg-shared-dev</code> không thể nối tới storage account nữa vì Azure cấm kết nối chéo nhóm."
    ]
   ],
   "so_dung": 2,
   "gtEn": "During <code>az resource move</code>, Azure locks both the source and destination resource groups against write and delete operations (potentially for up to four hours), updates the resource's ARM ID path (breaking hardcoded IDs), and drops direct resource-level role assignments so they must be re-applied. Moving a resource group never migrates the resource's region and never copies group tags onto child resources, and resources in different resource groups can still connect normally.",
   "gtVi": "Trong lúc chạy <code>az resource move</code>, Azure khoá cả nhóm nguồn lẫn nhóm đích không cho tạo, sửa, xoá (tài liệu nêu có thể tới bốn giờ), làm đổi đường dẫn ARM resource ID (gây gãy script ghi cứng ID cũ) và không mang theo các gán quyền RBAC đặt trực tiếp trên tài nguyên. Việc chuyển nhóm không bao giờ đổi region của tài nguyên hay tự kế thừa tag từ nhóm đích, và tài nguyên ở hai nhóm khác nhau vẫn kết nối với nhau bình thường."
  },
  {
   "ch": 1,
   "nguon": "azd-1-3-arm",
   "en": "A deployment script calls Azure Resource Manager (ARM) REST endpoints directly. On one call it gets HTTP <code>202 Accepted</code> with an <code>Azure-AsyncOperation</code> header; on a later burst of calls it gets HTTP <code>429 Too Many Requests</code> with a <code>Retry-After: 15</code> header. How should the script handle both responses?",
   "vi": "Một script triển khai gọi thẳng các endpoint REST của Azure Resource Manager (ARM). Ở một lệnh tạo tài nguyên nó nhận HTTP <code>202 Accepted</code> kèm header <code>Azure-AsyncOperation</code>; ở một đợt gọi dồn sau đó nó nhận HTTP <code>429 Too Many Requests</code> kèm header <code>Retry-After: 15</code>. Script nên xử lý hai phản hồi này thế nào?",
   "pa": [
    [
     "For <code>202</code>, poll <code>Azure-AsyncOperation</code> (or <code>provisioningState</code>) with a retry cap until a terminal state; for <code>429</code>, wait at least 15 seconds before retrying.",
     "Với <code>202</code>, hỏi lại <code>Azure-AsyncOperation</code> (hoặc <code>provisioningState</code>) có giới hạn số lần tới trạng thái kết thúc; với <code>429</code>, chờ tối thiểu 15 giây rồi mới thử lại."
    ],
    [
     "For <code>202</code>, proceed immediately because the resource is already ready for data-plane traffic; for <code>429</code>, retry in a tight loop every 200 milliseconds until ARM accepts it.",
     "Với <code>202</code>, chạy bước tiếp ngay vì tài nguyên đã sẵn sàng cho lưu lượng dữ liệu; với <code>429</code>, lặp thử lại ngay mỗi 200 mili-giây cho tới khi ARM chấp nhận yêu cầu."
    ],
    [
     "For <code>202</code>, insert a fixed <code>sleep 30</code> and assume success without checking status; for <code>429</code>, switch the request from <code>PUT</code> to <code>POST</code> to bypass ARM throttling limits.",
     "Với <code>202</code>, chèn cố định <code>sleep 30</code> rồi coi như thành công không cần hỏi trạng thái; với <code>429</code>, đổi phương thức từ <code>PUT</code> sang <code>POST</code> để vượt qua giới hạn gọi của ARM."
    ],
    [
     "For <code>202</code>, re-send the exact same <code>PUT</code> every second until ARM returns <code>201 Created</code>; for <code>429</code>, request a new Entra token because throttling is tied only to the token.",
     "Với <code>202</code>, gửi lại đúng lệnh <code>PUT</code> đó mỗi giây cho tới khi ARM trả <code>201 Created</code>; với <code>429</code>, xin một token Entra mới vì giới hạn tốc độ chỉ gắn với riêng token."
    ]
   ],
   "so_dung": 1,
   "gtEn": "ARM handles long-running operations asynchronously: HTTP <code>202</code> means the request was accepted but is still running, so the script should poll <code>Azure-AsyncOperation</code> (or <code>Location</code> / <code>provisioningState</code>) with a timeout cap until <code>Succeeded</code>, <code>Failed</code>, or <code>Canceled</code>. On <code>429</code>, ARM ignores requests sent before the <code>Retry-After</code> window elapses, so waiting at least 15 seconds is required. Using a blind fixed <code>sleep</code> is both slow and fragile because completion time varies under load.",
   "gtVi": "ARM xử lý các thao tác lâu theo kiểu bất đồng bộ: HTTP <code>202</code> nghĩa là yêu cầu mới được nhận chứ chưa xong, nên script phải theo dõi <code>Azure-AsyncOperation</code> (hoặc <code>Location</code> / <code>provisioningState</code>) có giới hạn lần thử cho tới khi ra <code>Succeeded</code>, <code>Failed</code> hoặc <code>Canceled</code>. Khi gặp <code>429</code>, gọi sớm hơn số giây trong <code>Retry-After</code> sẽ không được xử lý, nên phải chờ tối thiểu 15 giây. Dùng <code>sleep</code> cố định vừa chậm vừa dễ hỏng vì thời gian hoàn tất thay đổi theo tải."
  },
  {
   "ch": 1,
   "nguon": "azd-1-4-chi-phi",
   "en": "A dev VM ran untagged on Day 1 of the month; on Day 2 an engineer adds <code>owner=orderhub</code> to the VM so Cost Analysis will show the full month under <code>orderhub</code>. That evening they also run <code>az postgres flexible-server stop</code> on a dev PostgreSQL server, expecting it to stay stopped with zero compute charges until next month. Which statement is true?",
   "vi": "Một VM dev chạy không có tag trong ngày 1 của tháng; sang ngày 2 một kỹ sư gắn tag <code>owner=orderhub</code> cho VM để Cost Analysis gom cả tháng về <code>orderhub</code>. Tối đó họ cũng chạy <code>az postgres flexible-server stop</code> cho máy chủ PostgreSQL dev, tin rằng nó sẽ dừng luôn không tốn tiền compute tới tháng sau. Phát biểu nào đúng?",
   "pa": [
    [
     "Day 1's VM cost stays under untagged because tags are not retroactive, and the stopped PostgreSQL Flexible Server automatically restarts after 7 days.",
     "Chi phí ngày 1 của VM vẫn nằm ở mục không có tag vì tag không áp ngược về quá khứ, và PostgreSQL Flexible Server đã stop sẽ tự bật lại sau 7 ngày."
    ],
    [
     "Adding the tag on Day 2 backfills Day 1 in Cost Analysis, and a stopped PostgreSQL server stays off until you run <code>start</code>.",
     "Gắn tag ở ngày 2 sẽ cập nhật ngược ngày 1 trong Cost Analysis, và PostgreSQL đã stop sẽ tắt mãi tới khi chạy <code>start</code>."
    ],
    [
     "Day 1's VM cost moves to <code>orderhub</code> after the 24-hour Cost Management delay, while stopping PostgreSQL Flexible Server stops both compute and storage billing permanently.",
     "Chi phí ngày 1 của VM sẽ chuyển sang <code>orderhub</code> sau độ trễ 24 giờ của Cost Management, còn dừng PostgreSQL Flexible Server sẽ ngừng vĩnh viễn cả tiền compute lẫn lưu trữ."
    ],
    [
     "Tags are not retroactive for VMs unless they are also set on the subscription, and PostgreSQL Flexible Server automatically deletes itself after being stopped for 7 consecutive days.",
     "Tag không áp ngược cho VM trừ khi bạn gắn thêm lên subscription, và PostgreSQL Flexible Server sẽ tự xoá toàn bộ máy chủ cùng dữ liệu sau khi dừng đủ 7 ngày liên tiếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Azure Cost Management, resource tags apply only to usage recorded after the tag is added—they never backfill prior days, so Day 1 remains untagged. Furthermore, stopping an Azure Database for PostgreSQL Flexible Server pauses compute billing only temporarily: Azure automatically restarts a stopped server after 7 days (and storage/backup charges continue while stopped). Assuming tags backfill or that <code>stop</code> is permanent leads directly to unexpected monthly bills.",
   "gtVi": "Trong Azure Cost Management, tag trên tài nguyên chỉ áp dụng cho mức dùng phát sinh sau khi gắn—không áp ngược về quá khứ, nên chi phí ngày 1 vẫn ở nhóm không có tag. Đồng thời, dừng PostgreSQL Flexible Server chỉ tạm ngừng phần tính toán: Azure sẽ tự khởi động lại máy chủ sau 7 ngày dừng (và phần ổ đĩa/sao lưu vẫn tính phí). Tưởng tag cập nhật ngược hay tưởng lệnh stop giữ máy tắt mãi là hai nguyên nhân trực tiếp gây hoá đơn bất ngờ."
  },
  {
   "ch": 1,
   "nguon": "azd-1-5-quan-tri",
   "en": "Your platform team switches a subscription-level Azure Policy (requiring tag <code>costCenter</code>) from <code>Audit</code> to <code>Deny</code> while 35 existing resources are still missing the tag. They also want an <code>Inherit costCenter from resource group</code> policy (effect <code>modify</code>) to backfill those 35 existing resources. What happens after the switch, and how do you backfill the existing resources?",
   "vi": "Đội nền tảng đổi một Azure Policy cấp subscription (bắt buộc tag <code>costCenter</code>) từ <code>Audit</code> sang <code>Deny</code> khi đang có 35 tài nguyên cũ thiếu tag. Họ cũng muốn một policy <code>Inherit costCenter from resource group</code> (effect <code>modify</code>) tự bổ sung tag cho 35 tài nguyên cũ đó. Chuyện gì xảy ra khi đổi sang <code>Deny</code>, và làm sao sửa 35 tài nguyên cũ?",
   "pa": [
    [
     "Existing resources stay intact as <code>NonCompliant</code> (only new writes are blocked); backfill them with <code>modify</code> via a managed identity and a remediation task.",
     "35 tài nguyên cũ giữ nguyên ở trạng thái <code>NonCompliant</code> (chỉ chặn tạo/sửa mới); để <code>modify</code> sửa chúng, gắn managed identity đủ quyền và chạy remediation task."
    ],
    [
     "Switching to <code>Deny</code> deletes the 35 non-compliant resources after 5 minutes unless each one gets a <code>Waiver</code> exemption first.",
     "Đổi sang <code>Deny</code> sẽ xoá 35 tài nguyên vi phạm sau 5 phút trừ khi mỗi cái có sẵn exemption loại <code>Waiver</code>."
    ],
    [
     "The 35 existing resources remain untouched, and simply assigning the <code>modify</code> policy automatically rewrites tags on all existing resources during the next 24-hour compliance scan without needing a managed identity.",
     "35 tài nguyên cũ vẫn giữ nguyên, và chỉ cần gán policy <code>modify</code> là Azure sẽ tự động ghi đè tag lên toàn bộ tài nguyên cũ trong lượt quét tuân thủ 24 giờ kế tiếp mà không cần managed identity."
    ],
    [
     "Switching to <code>Deny</code> freezes the 35 resources into read-only mode, and enabling Cost Management tag inheritance will physically write the <code>costCenter</code> tag onto those 35 ARM resources.",
     "Đổi sang <code>Deny</code> sẽ khoá 35 tài nguyên đó sang chế độ chỉ đọc, và chỉ cần bật tag inheritance trong Cost Management là tag <code>costCenter</code> sẽ được ghi thật lên 35 tài nguyên ARM đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Policy never deletes existing resources when changed to <code>Deny</code>; it flags them as <code>NonCompliant</code> and blocks future non-compliant creates or updates (<code>RequestDisallowedByPolicy</code>). A <code>modify</code> policy applies automatically only to new/updated resources—to fix existing ones, its assignment requires a managed identity granted write access (such as <code>Tag Contributor</code>) plus a remediation task (<code>az policy remediation create</code>). Cost Management tag inheritance only updates billing usage records and does not tag the ARM resources themselves.",
   "gtVi": "Azure Policy không bao giờ xoá tài nguyên có sẵn khi đổi sang <code>Deny</code>; nó chỉ giữ nhãn <code>NonCompliant</code> và chặn các thao tác tạo/sửa vi phạm về sau (<code>RequestDisallowedByPolicy</code>). Policy dạng <code>modify</code> chỉ tự chạy với yêu cầu tạo/sửa mới—muốn sửa 35 tài nguyên cũ, assignment phải có managed identity đủ quyền ghi (như <code>Tag Contributor</code>) và phải chạy remediation task (<code>az policy remediation create</code>). Tag inheritance của Cost Management chỉ áp lên bản ghi chi phí, không ghi tag thật lên tài nguyên."
  },
  {
   "ch": 2,
   "nguon": "azd-2-1-entra",
   "en": "A service calls Microsoft Entra ID's <code>/{tenant}/oauth2/v2.0/token</code> endpoint with <code>grant_type=client_credentials</code>, valid <code>client_id</code> and <code>client_secret</code>, and <code>scope=https://management.azure.com</code>. After fixing the scope and decoding the JWT payload, a developer expects to find the service principal's Azure RBAC role (<code>Contributor</code>) in the <code>roles</code> claim. What happens on the first call, and what does the <code>roles</code> claim actually hold?",
   "vi": "Một dịch vụ gọi endpoint <code>/{tenant}/oauth2/v2.0/token</code> của Microsoft Entra ID với <code>grant_type=client_credentials</code>, đúng <code>client_id</code> và <code>client_secret</code>, cùng <code>scope=https://management.azure.com</code>. Sau khi sửa scope và giải mã payload JWT, lập trình viên tìm role Azure RBAC (<code>Contributor</code>) của service principal trong claim <code>roles</code>. Điều gì xảy ra ở lần gọi đầu, và claim <code>roles</code> thật ra chứa gì?",
   "pa": [
    [
     "The first call fails with <code>400 invalid_scope</code> because client credentials require <code>/.default</code>; <code>roles</code> holds admin-consented application API permissions, not Azure RBAC roles.",
     "Lần gọi đầu báo <code>400 invalid_scope</code> vì client credentials bắt buộc đuôi <code>/.default</code>; claim <code>roles</code> chứa app permission đã được admin đồng ý, không phải role Azure RBAC."
    ],
    [
     "The first call succeeds because <code>/.default</code> is optional for ARM, and the <code>roles</code> claim lists every Azure RBAC role assigned to that service principal across all subscriptions.",
     "Lần gọi đầu thành công vì đuôi <code>/.default</code> là tuỳ chọn với ARM, còn claim <code>roles</code> liệt kê toàn bộ role Azure RBAC được gán cho service principal đó trên mọi subscription."
    ],
    [
     "The first call fails with <code>401 invalid_client</code> because client credentials require a certificate, and Azure RBAC roles appear inside the <code>scp</code> claim instead of <code>roles</code>.",
     "Lần gọi đầu báo <code>401 invalid_client</code> vì client credentials bắt buộc dùng chứng chỉ, còn các role Azure RBAC sẽ nằm trong claim <code>scp</code> thay vì nằm trong claim <code>roles</code>."
    ],
    [
     "The first call fails with <code>400 invalid_scope</code> because it lacks <code>/.default</code>; once fixed, the <code>roles</code> claim lists the service principal's Entra directory roles and Azure RBAC roles.",
     "Lần gọi đầu báo <code>400 invalid_scope</code> vì thiếu <code>/.default</code>; khi sửa xong, claim <code>roles</code> sẽ liệt kê cả Entra directory role lẫn Azure RBAC role của service principal."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In OAuth 2.0 client credentials flow with Entra ID, the <code>scope</code> parameter must end with <code>/.default</code> (for example <code>https://management.azure.com/.default</code>), otherwise the token endpoint returns <code>400 invalid_scope</code>. In the issued JWT, <code>roles</code> carries application permissions granted on the target API (such as Microsoft Graph app permissions like <code>User.Read.All</code>), whereas Azure RBAC assignments (<code>Owner</code>, <code>Contributor</code>, <code>Reader</code>) are not embedded in the token and are evaluated server-side by Azure.",
   "gtVi": "Trong luồng client credentials của Entra ID, tham số <code>scope</code> bắt buộc có dạng <code>&lt;resource&gt;/.default</code> (ví dụ <code>https://management.azure.com/.default</code>), thiếu là bị trả <code>400 invalid_scope</code>. Trong JWT nhận về, claim <code>roles</code> là quyền ứng dụng (application permission) của API đích đã được admin đồng ý (như <code>User.Read.All</code> trên Graph), còn Azure RBAC (<code>Owner</code>, <code>Contributor</code>, <code>Reader</code>) không nằm trong token mà do Azure tự tra phía máy chủ khi nhận yêu cầu."
  },
  {
   "ch": 2,
   "nguon": "azd-2-3-managed-identity",
   "en": "An App Service app fetches a managed identity token from <code>IDENTITY_ENDPOINT</code> using <code>resource=https://storage.azure.com/</code>, then sends that Bearer token to Key Vault (<code>https://kv-ops-prod.vault.azure.net/secrets/db-pass?api-version=7.4</code>). Key Vault returns HTTP <code>401 Unauthorized</code> even though the managed identity has <code>Key Vault Secrets User</code> on the vault. A teammate suggests granting <code>Key Vault Administrator</code>. Why won't that fix it?",
   "vi": "Một ứng dụng trên App Service xin token managed identity từ <code>IDENTITY_ENDPOINT</code> với <code>resource=https://storage.azure.com/</code>, rồi mang Bearer token đó gọi Key Vault (<code>https://kv-ops-prod.vault.azure.net/secrets/db-pass?api-version=7.4</code>). Key Vault trả HTTP <code>401 Unauthorized</code> dù danh tính đó đã có role <code>Key Vault Secrets User</code> trên két. Đồng đội đề nghị cấp thêm <code>Key Vault Administrator</code>. Vì sao cách đó không giải quyết được?",
   "pa": [
    [
     "Managed identity tokens are scoped to one audience (<code>aud</code>), so a Storage token always gets <code>401</code> at Key Vault; request a token for <code>https://vault.azure.net</code>.",
     "Token managed identity chỉ dùng cho một audience (<code>aud</code>) nên token Storage luôn bị Key Vault trả <code>401</code>; phải xin token cho <code>https://vault.azure.net</code>."
    ],
    [
     "<code>Key Vault Secrets User</code> cannot read secrets over REST API version <code>7.4</code>, so the teammate must switch the vault from Azure RBAC mode to legacy Access Policy mode instead.",
     "<code>Key Vault Secrets User</code> không đọc được bí mật qua REST API bản <code>7.4</code>, nên đồng đội phải chuyển két từ chế độ Azure RBAC sang mô hình Access Policy cũ thì mới hết lỗi."
    ],
    [
     "The app forgot to forward <code>X-IDENTITY-HEADER</code> to Key Vault, which makes Key Vault return <code>401</code>.",
     "Ứng dụng quên gửi tiếp header <code>X-IDENTITY-HEADER</code> sang Key Vault, khiến Key Vault từ chối với mã <code>401</code>."
    ],
    [
     "Like AWS STS temporary keys, one managed identity token works for every Azure service once the identity holds a role there, so the <code>401</code> only means the RBAC assignment has not propagated yet.",
     "Giống bộ khoá tạm AWS STS, một token managed identity dùng chung được cho mọi dịch vụ Azure hễ có role, nên mã <code>401</code> ở đây chỉ có nghĩa gán quyền RBAC chưa kịp lan truyền."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike AWS STS temporary credentials that work across services, an Azure managed identity access token is issued for one specific target service (<code>aud</code>). Presenting a token whose audience is Storage to Key Vault triggers HTTP <code>401</code> (invalid token for this door), not <code>403</code> (missing RBAC permission), so adding higher roles will never help—you must request a token with <code>resource=https://vault.azure.net</code>. Also note that <code>X-IDENTITY-HEADER</code> is sent only to the local <code>IDENTITY_ENDPOINT</code>, never forwarded to Key Vault.",
   "gtVi": "Khác với bộ khoá tạm của AWS STS dùng được cho nhiều dịch vụ, access token của managed identity trên Azure gắn chặt với một dịch vụ đích (<code>aud</code>). Mang token cấp cho Storage sang Key Vault luôn nhận <code>401</code> (giấy sai cửa), khác với <code>403</code> (thiếu quyền RBAC), nên cấp thêm role cao hơn cũng vô ích—phải xin lại token với <code>resource=https://vault.azure.net</code>. Ngoài ra, <code>X-IDENTITY-HEADER</code> chỉ gửi tới <code>IDENTITY_ENDPOINT</code> cục bộ, không gửi sang Key Vault."
  },
  {
   "ch": 2,
   "nguon": "azd-2-4-su-co-danh-tinh",
   "en": "Reviewing Entra sign-in logs, you spot 32 failed password attempts across 8 accounts over 40 minutes from 18 different residential IPs—at most 4 failures per account, so per-account lockout never triggered—ending in a successful login to an old <code>test-legacy</code> account that had no MFA. What attack pattern is this, and which defense strategy directly addresses it?",
   "vi": "Xem nhật ký đăng nhập Entra, bạn thấy 32 lần sai mật khẩu rải đều trên 8 tài khoản trong 40 phút từ 18 IP dân cư khác nhau—mỗi tài khoản sai tối đa 4 lần nên ngưỡng khoá theo tài khoản không kích hoạt—và kết thúc bằng một lần đăng nhập thành công vào tài khoản <code>test-legacy</code> cũ không bật MFA. Đây là kiểu tấn công nào, và cách phòng thủ nào đánh trúng nó?",
   "pa": [
    [
     "Password spray; detect via tenant-wide failures and MFA alerts, enforce MFA on every account including test ones, and remove stale test accounts and legacy apps.",
     "Password spray; phát hiện bằng log lỗi toàn tenant và cảnh báo MFA, bật MFA cho mọi tài khoản kể cả test, và dọn tài khoản cũ cùng app thừa quyền."
    ],
    [
     "A single-account brute-force attack; lower the per-account lockout threshold to 3 attempts and leave non-production test accounts exempt from MFA so automated scripts do not break.",
     "Tấn công brute-force vào một tài khoản; hạ ngưỡng khoá từng tài khoản xuống 3 lần và giữ tài khoản test phi sản xuất ngoài phạm vi MFA để các script chạy tự động không bị hỏng."
    ],
    [
     "Token signing-key forgery like Storm-0558; rotating the tenant's JWKS keys stops it because attackers bypass passwords.",
     "Giả mạo chữ ký token kiểu Storm-0558; chỉ cần xoay khoá JWKS của tenant là chặn hẳn vì kẻ xấu bỏ qua bước mật khẩu."
    ],
    [
     "A device-code phishing campaign; blocking residential IP ranges in a VNet NSG prevents Entra sign-in attempts from reaching the legacy test account without changing MFA settings.",
     "Chiến dịch lừa đảo mã thiết bị; chặn dải IP dân cư trong NSG của VNet sẽ ngăn các lượt đăng nhập Entra chạm tới tài khoản test cũ mà không cần chỉnh lại cấu hình MFA."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Trying a few common passwords slowly across many accounts from distributed IPs is a password spray—the initial vector seen in Midnight Blizzard—designed specifically to stay below per-account lockout thresholds. Because per-account lockouts miss it, defenders need tenant-wide sign-in correlation (plus alerts when a valid password hits an MFA challenge), mandatory MFA on every user account including non-production test accounts, and regular audits to remove stale test accounts and high-privilege legacy OAuth apps. Lowering lockout thresholds alone is easy to evade and causes denial-of-service for legitimate users.",
   "gtVi": "Thử ít mật khẩu phổ biến rải chậm trên nhiều tài khoản qua nhiều IP phân tán là tấn công password spray—cửa vào đầu tiên trong vụ Midnight Blizzard—nhằm né ngưỡng khoá theo từng tài khoản. Vì khoá từng tài khoản dễ bị lọt, phòng thủ phải kết hợp nhìn log toàn tenant (kèm cảnh báo khi đúng mật khẩu nhưng bị đòi MFA), bắt buộc MFA cho mọi tài khoản người dùng kể cả tài khoản test, và kiểm kê dọn sạch tài khoản cũ cùng app OAuth thừa quyền. Chỉ hạ ngưỡng khoá vừa dễ bị né vừa dễ làm khoá oan người dùng thật."
  },
  {
   "ch": 3,
   "nguon": "azd-3-1-vnet",
   "en": "In late 2026, a team creates a new VNet using the default private subnet setting (no public IP on VM NICs, no NAT Gateway, no Load Balancer outbound rule). The subnet NSG still includes the default outbound rule <code>AllowInternetOutBound</code> (priority <code>65001</code>). On a VM inside that subnet, <code>apt update</code> times out. Why didn't <code>AllowInternetOutBound</code> allow Internet access, and what is Microsoft's recommended fix?",
   "vi": "Cuối năm 2026, một đội tạo VNet mới theo cấu hình subnet private mặc định (NIC của VM không có public IP, không có NAT Gateway, không có outbound rule của Load Balancer). NSG của subnet vẫn còn quy tắc mặc định <code>AllowInternetOutBound</code> (priority <code>65001</code>). Bên trong VM, lệnh <code>apt update</code> bị treo hết giờ. Vì sao <code>AllowInternetOutBound</code> không giúp VM ra Internet, và cách sửa được Microsoft khuyến nghị là gì?",
   "pa": [
    [
     "<code>AllowInternetOutBound</code> only filters packets and gives no outbound path; attach an explicit outbound method like a NAT Gateway.",
     "<code>AllowInternetOutBound</code> chỉ là luật lọc của NSG chứ không cấp đường ra mạng; cần gắn đường ra tường minh như NAT Gateway."
    ],
    [
     "<code>AllowInternetOutBound</code> at priority <code>65001</code> is overridden by <code>DenyAllOutBound</code> at priority <code>65500</code>, so you must add a custom outbound Allow rule at priority <code>100</code> for port <code>443</code>.",
     "<code>AllowInternetOutBound</code> ở priority <code>65001</code> bị ghi đè bởi <code>DenyAllOutBound</code> ở priority <code>65500</code>, nên phải thêm luật outbound Allow ở priority <code>100</code> cho cổng <code>443</code>."
    ],
    [
     "<code>AllowInternetOutBound</code> only allows HTTP port <code>80</code>, so peer with a hub VNet to unlock HTTPS.",
     "<code>AllowInternetOutBound</code> chỉ mở cổng HTTP <code>80</code>, nên phải peering với VNet hub mới ra được HTTPS."
    ],
    [
     "Subnet NSGs cannot filter outbound traffic in Azure, so you must attach a second NSG directly to the VM's NIC with an explicit rule allowing the <code>Internet</code> service tag.",
     "NSG gắn ở subnet không xử lý được lưu lượng chiều ra trên Azure, nên phải gắn thêm một NSG thứ hai lên NIC của VM với luật cho phép service tag <code>Internet</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An NSG rule only decides whether packets are permitted; it never supplies a public IP or SNAT path. Because Azure retired implicit default outbound access for new VNets created after March 31, 2026 (making new subnets private by default), VMs without an explicit outbound path cannot reach the Internet—attaching a NAT Gateway to the subnet is Microsoft's recommended solution. Adding a higher-priority NSG Allow rule fails for the exact same reason: filtering is already allowed at <code>65001</code>, which is evaluated before <code>65500</code>.",
   "gtVi": "Quy tắc NSG chỉ lọc cho phép hay chặn gói tin chứ không tự cấp IP công khai hay đường SNAT ra ngoài. Do Azure bỏ dần default outbound access ngầm cho các VNet tạo mới sau 31/03/2026 (subnet mới mặc định là private), VM thiếu đường ra tường minh sẽ không ra được Internet—gắn NAT Gateway vào subnet là giải pháp Microsoft khuyến nghị. Thêm luật NSG Allow priority nhỏ hơn cũng không ích gì vì <code>65001</code> vốn đã đứng trước <code>65500</code> và đã cho qua."
  },
  {
   "ch": 3,
   "nguon": "azd-3-2-private",
   "en": "During business hours, an engineer turns on a Virtual Network <strong>service endpoint</strong> for <code>Microsoft.Storage</code> on subnet <code>snet-app</code>. A VM in <code>snet-app</code> currently holds open TCP connections to a storage account in the same region whose firewall allows only the VM's outbound public IP (no VNet rule yet). What immediately happens?",
   "vi": "Giữa giờ làm việc, một kỹ sư bật <strong>service endpoint</strong> cho <code>Microsoft.Storage</code> trên subnet <code>snet-app</code>. Một VM trong <code>snet-app</code> đang có các kết nối TCP mở tới một storage account trong cùng region mà tường lửa mới chỉ cho phép IP công khai chiều ra của VM (chưa có luật VNet). Chuyện gì xảy ra ngay lúc đó?",
   "pa": [
    [
     "Open TCP connections drop during the switch, and Storage sees the VM's private VNet IP so the old IP rule stops matching until you add a VNet rule.",
     "Kết nối TCP đang mở bị ngắt lúc chuyển, còn Storage thấy IP riêng của VM nên luật IP cũ ngừng khớp cho tới khi thêm luật VNet cho <code>snet-app</code>."
    ],
    [
     "DNS for the storage account immediately stops resolving until you create and link a <code>privatelink.blob.core.windows.net</code> private DNS zone to the VNet.",
     "DNS của storage account lập tức ngừng phân giải cho tới khi bạn tạo và liên kết một vùng DNS riêng <code>privatelink.blob.core.windows.net</code> với VNet."
    ],
    [
     "Open TCP connections continue uninterrupted and the public IP firewall rule keeps working, because service endpoints only add a private IP address inside <code>snet-app</code> without changing source IPs.",
     "Các kết nối TCP đang mở vẫn chạy liên tục và luật tường lửa theo IP công khai tiếp tục khớp, vì service endpoint chỉ gắn thêm một IP riêng vào <code>snet-app</code> mà không đổi IP nguồn."
    ],
    [
     "Traffic automatically becomes reachable from on-premises offices over Site-to-Site VPN without any firewall changes, while the VM's existing connections migrate seamlessly to Private Link.",
     "Lưu lượng tự động mở luôn cho văn phòng on-premises qua Site-to-Site VPN mà không cần sửa tường lửa, đồng thời các kết nối hiện có của VM chuyển mượt sang Private Link."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Enabling a <code>Microsoft.Storage</code> service endpoint switches traffic to storage accounts in the same (or paired) region from the VM's outbound public IP to its private VNet IP over an optimal Azure backbone route: existing TCP connections to that service are closed during the transition, and firewall rules keyed on the old public IP stop matching until you add a VNet rule for <code>snet-app</code>. Unlike private endpoints, service endpoints do NOT change DNS (no <code>privatelink</code> zone is needed), do not give the service a private IP, and cannot be used from on-premises networks.",
   "gtVi": "Khi bật service endpoint <code>Microsoft.Storage</code>, với storage account cùng region (hoặc region ghép cặp), nguồn mà dịch vụ Storage nhìn thấy đổi từ IP công khai sang IP riêng trong VNet của VM: các kết nối TCP đang mở bị đóng lúc chuyển đổi, và quy tắc tường lửa cũ ghi theo IP công khai ngừng tác dụng cho tới khi bạn thêm luật VNet cho <code>snet-app</code>. Khác với private endpoint, service endpoint không đổi DNS (không cần vùng <code>privatelink</code>), không cấp IP riêng cho dịch vụ và không dùng được từ mạng on-premises."
  },
  {
   "ch": 3,
   "nguon": "azd-3-3-ra-ngoai",
   "en": "A Standard Load Balancer distributes port <code>80</code> HTTP traffic across two VMs (<code>web-1</code>, <code>web-2</code>) using a <strong>TCP health probe</strong> on port <code>80</code>. On <code>web-2</code>, the database pool breaks so <code>/healthz</code> returns HTTP <code>503</code> and <code>/api/rooms</code> returns HTTP <code>500</code>, while the Node process keeps listening on port <code>80</code>. What happens to users, and how should you fix the probe?",
   "vi": "Một Standard Load Balancer chia lưu lượng HTTP cổng <code>80</code> tới hai VM (<code>web-1</code>, <code>web-2</code>) với <strong>health probe kiểu TCP</strong> trên cổng <code>80</code>. Trên <code>web-2</code>, kết nối CSDL bị hỏng nên <code>/healthz</code> trả HTTP <code>503</code> còn <code>/api/rooms</code> trả HTTP <code>500</code>, nhưng tiến trình Node vẫn nghe cổng <code>80</code>. Người dùng gặp gì, và bạn sửa probe thế nào?",
   "pa": [
    [
     "<code>web-2</code> stays healthy because TCP handshakes still pass, returning HTTP <code>500</code> to users; switch the probe to <code>Http</code> with <code>--path /healthz</code>.",
     "<code>web-2</code> vẫn khoẻ vì bắt tay TCP vẫn qua nên khách vẫn gặp HTTP <code>500</code>; đổi probe sang <code>Http</code> với <code>--path /healthz</code>."
    ],
    [
     "The Load Balancer inspects HTTP <code>500</code> replies and drains <code>web-2</code> automatically after two user errors.",
     "Load Balancer tự đọc mã lỗi HTTP <code>500</code> và loại <code>web-2</code> khỏi pool sau hai request lỗi của người dùng."
    ],
    [
     "Because Load Balancer operates at Layer 4, it does not support HTTP health probes at all, so you must replace it with Traffic Manager just to check <code>/healthz</code>.",
     "Vì Load Balancer hoạt động ở tầng 4 nên hoàn toàn không hỗ trợ health probe kiểu HTTP, buộc bạn phải thay nó bằng Traffic Manager chỉ để kiểm tra đường dẫn <code>/healthz</code>."
    ],
    [
     "<code>web-2</code> stays in the pool because the subnet NSG blocks probe packets from <code>168.63.129.16</code>; adding an NSG rule for <code>AzureLoadBalancer</code> will make the TCP probe detect HTTP <code>503</code>.",
     "<code>web-2</code> vẫn nằm trong pool vì NSG subnet chặn gói probe từ <code>168.63.129.16</code>; thêm luật NSG cho <code>AzureLoadBalancer</code> sẽ giúp probe TCP phát hiện được mã HTTP <code>503</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A TCP health probe only checks whether the port accepts a TCP handshake; a \"zombie\" web server whose app logic or DB connection is broken still passes TCP probes and keeps receiving user connections that fail with HTTP <code>500</code>. Even though Azure Load Balancer forwards traffic at Layer 4, its health probes do support <code>Http</code> and <code>Https</code> (<code>az network lb probe create --protocol Http --path /healthz</code>), which require HTTP <code>200</code> to stay in the pool.",
   "gtVi": "Probe kiểu TCP chỉ kiểm tra cổng có bắt tay TCP được không; một máy chủ web dạng \"zombie\" hỏng kết nối CSDL nhưng vẫn mở cổng thì vẫn qua được probe TCP và tiếp tục nhận request rồi trả HTTP <code>500</code>. Dù Azure Load Balancer cân bằng tải ở tầng 4, health probe của nó vẫn hỗ trợ giao thức <code>Http</code> và <code>Https</code> (<code>az network lb probe create --protocol Http --path /healthz</code>), yêu cầu mã <code>200</code> mới giữ máy trong nhóm."
  },
  {
   "ch": 3,
   "nguon": "azd-3-4-dns-bastion-vpn",
   "en": "A client's compliance officer asks to replace their Site-to-Site IPsec VPN with an <strong>ExpressRoute</strong> circuit because \"a private telecom circuit automatically encrypts all traffic in transit,\" and plans to deploy a separate gateway in each of their five spoke VNets. Which response accurately corrects both misconceptions?",
   "vi": "Chuyên viên tuân thủ của khách hàng đòi thay Site-to-Site IPsec VPN bằng đường <strong>ExpressRoute</strong> vì \"đường thuê riêng qua nhà mạng tự động mã hoá mọi dữ liệu truyền đi\", đồng thời định dựng riêng một gateway trong từng VNet của năm VNet spoke. Câu trả lời nào sửa đúng cả hai hiểu nhầm này?",
   "pa": [
    [
     "ExpressRoute is private but not encrypted by default (add IPsec or MACsec); spokes can share one hub gateway via gateway transit or Virtual WAN.",
     "ExpressRoute đi đường riêng nhưng không tự mã hoá (cần IPsec hoặc MACsec); các spoke dùng chung một gateway ở hub qua gateway transit hoặc Virtual WAN."
    ],
    [
     "ExpressRoute encrypts all packets with IPsec automatically, and spoke VNets cannot share a hub gateway over peering.",
     "ExpressRoute tự mã hoá mọi gói tin bằng IPsec, còn các VNet spoke không thể dùng chung gateway qua VNet peering."
    ],
    [
     "ExpressRoute does not encrypt traffic so TLS cannot run over it, and five spoke VNets must use Point-to-Site VPN instead of a hub gateway to avoid overlapping <code>GatewaySubnet</code> names.",
     "ExpressRoute không mã hoá lưu lượng nên không chạy được TLS trên đó, còn năm VNet spoke phải dùng Point-to-Site VPN thay cho gateway ở hub để tránh trùng tên <code>GatewaySubnet</code>."
    ],
    [
     "ExpressRoute encrypts traffic automatically only when paired with Azure Bastion, and each spoke VNet still requires its own <code>GatewaySubnet</code> of at least <code>/26</code> to route traffic to the office.",
     "ExpressRoute chỉ tự động mã hoá lưu lượng khi đi kèm Azure Bastion, và mỗi VNet spoke vẫn bắt buộc có một <code>GatewaySubnet</code> tối thiểu <code>/26</code> để định tuyến lưu lượng về văn phòng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Private connectivity is not the same as encryption: ExpressRoute bypasses the public Internet via a connectivity provider, but it does not encrypt traffic by default—compliance rules requiring encryption need IPsec VPN over ExpressRoute or MACsec (with ExpressRoute Direct). Furthermore, hub-and-spoke architectures avoid deploying a gateway in every VNet by placing one gateway in the hub and enabling gateway transit on the peerings (or using Azure Virtual WAN).",
   "gtVi": "Riêng tư không đồng nghĩa với mã hoá: ExpressRoute giúp lưu lượng không đi qua Internet công cộng mà đi qua mạch của nhà mạng, nhưng mặc định không mã hoá nội dung—nếu quy định đòi mã hoá thì phải chạy IPsec VPN trên ExpressRoute hoặc MACsec (với ExpressRoute Direct). Ngoài ra, mô hình hub-and-spoke không cần dựng gateway ở từng VNet mà đặt một gateway tại hub rồi bật gateway transit trên peering (hoặc dùng Virtual WAN)."
  },
  {
   "ch": 4,
   "nguon": "azd-4-1-vm",
   "en": "On an Ubuntu Azure VM, an engineer attaches a managed data disk, mounts it at <code>/srv/data</code>, and adds <code>UUID=&lt;id&gt; /srv/data ext4 defaults 0 2</code> to <code>/etc/fstab</code> (omitting <code>nofail</code>). They also place job state files on the VM's local temporary disk. Later, the VM is deallocated and started again. What two risks did they introduce?",
   "vi": "Trên một VM Ubuntu ở Azure, một kỹ sư gắn thêm một managed data disk, mount vào <code>/srv/data</code> và thêm dòng <code>UUID=&lt;id&gt; /srv/data ext4 defaults 0 2</code> vào <code>/etc/fstab</code> (không ghi <code>nofail</code>). Họ cũng đặt tệp trạng thái job lên temporary disk cục bộ của VM. Sau đó VM bị deallocate rồi start lại. Họ đã tự tạo ra hai rủi ro nào?",
   "pa": [
    [
     "Without <code>nofail</code>, boot can drop to emergency mode and block SSH if the disk mounts late; temporary disk files are wiped on deallocate.",
     "Thiếu <code>nofail</code> có thể làm boot rơi vào emergency mode gây mất SSH nếu đĩa gắn trễ; đồng thời tệp trên temporary disk bị xoá sạch khi deallocate."
    ],
    [
     "Without <code>nofail</code>, Azure deletes the managed data disk on deallocate, while temporary disk files persist on Storage.",
     "Thiếu <code>nofail</code> khiến Azure xoá managed data disk khi deallocate, còn tệp trên temporary disk vẫn lưu trên Storage."
    ],
    [
     "Adding a UUID line to <code>/etc/fstab</code> prevents <code>az vm deallocate</code> from stopping compute billing, while the temporary disk loses data only when you run <code>sudo reboot</code> inside Linux.",
     "Thêm dòng UUID vào <code>/etc/fstab</code> ngăn <code>az vm deallocate</code> ngừng tính tiền compute, còn temporary disk chỉ bị mất dữ liệu khi bạn chạy lệnh <code>sudo reboot</code> bên trong Linux."
    ],
    [
     "Omitting <code>nofail</code> only affects Windows VMs using NTFS, while data on the temporary disk is preserved after deallocate as long as the VM uses a Standard static public IP.",
     "Bỏ qua <code>nofail</code> chỉ ảnh hưởng tới VM Windows dùng NTFS, còn dữ liệu trên temporary disk vẫn được giữ nguyên sau deallocate miễn là VM dùng public IP Standard tĩnh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "After a deallocate and start, Azure allocates the VM on new host hardware: if the data disk attaches slightly late during boot, an <code>/etc/fstab</code> entry without <code>nofail</code> causes systemd to drop into emergency mode so SSH never starts. At the same time, the local temporary disk lives on the physical host and is wiped whenever a VM is deallocated, resized, or moved—only managed OS and data disks persist across deallocation.",
   "gtVi": "Sau khi deallocate rồi start lại, Azure cấp VM trên phần cứng máy chủ mới: nếu đĩa dữ liệu gắn hơi trễ lúc khởi động mà <code>/etc/fstab</code> thiếu <code>nofail</code>, systemd sẽ rơi vào emergency mode khiến SSH không lên được. Song song đó, temporary disk nằm cục bộ trên máy chủ vật lý nên bị xoá sạch mỗi khi deallocate, đổi cỡ hay chuyển phần cứng—chỉ managed OS disk và data disk mới giữ dữ liệu qua lần deallocate."
  },
  {
   "ch": 4,
   "nguon": "azd-4-2-vmss",
   "en": "A stateless API requires at least 4 healthy VMs to handle peak load if an entire availability zone fails. An engineer proposes 4 VMs in a Flexible VM Scale Set spread across 2 zones (<code>[2, 2]</code>), with one scale-out rule (<code>CPU &gt; 70%</code>) and two scale-in rules (<code>CPU &lt; 30%</code> and <code>Memory &lt; 40%</code>). What is wrong with the capacity plan, and when will scale-in actually trigger?",
   "vi": "Một API stateless cần tối thiểu 4 VM khoẻ để gánh tải đỉnh nếu cả một availability zone sập. Một kỹ sư đề xuất đặt 4 VM trong Flexible VM Scale Set chia đều 2 zone (<code>[2, 2]</code>), kèm một rule thêm máy (<code>CPU &gt; 70%</code>) và hai rule bớt máy (<code>CPU &lt; 30%</code> và <code>Memory &lt; 40%</code>). Kế hoạch công suất sai ở đâu, và khi nào autoscale mới thật sự bớt máy?",
   "pa": [
    [
     "Losing one zone leaves 2 VMs (need 6 across 3 zones <code>[2, 2, 2]</code> to keep 4); scale-in fires only when BOTH scale-in rules trigger together.",
     "Mất một zone chỉ còn 2 VM (cần 6 VM chia 3 zone <code>[2, 2, 2]</code> để giữ đủ 4); autoscale chỉ bớt máy khi CẢ HAI rule bớt cùng khớp."
    ],
    [
     "Losing one zone leaves 4 VMs because Flexible VMSS automatically migrates running VMs across zones before failure; scale-in triggers as soon as EITHER scale-in rule is met.",
     "Mất một zone vẫn còn 4 VM vì Flexible VMSS tự động di chuyển các VM đang chạy sang zone khác trước khi sập; việc bớt máy xảy ra ngay khi MỘT TRONG HAI rule bớt máy thoả mãn."
    ],
    [
     "4 VMs across 3 zones (<code>[2, 1, 1]</code>) keeps 4 VMs alive on zone failure; scale-in fires when all rules match.",
     "4 VM chia 3 zone (<code>[2, 1, 1]</code>) vẫn giữ đủ 4 VM khi mất một zone; bớt máy xảy ra khi mọi rule đều khớp."
    ],
    [
     "Losing one zone leaves only 2 VMs, so you should place 4 VMs in an Availability Set instead of zones; scale-in triggers whenever EITHER rule drops below its threshold for 5 minutes.",
     "Mất một zone chỉ còn 2 VM nên hãy đặt 4 VM vào một Availability Set thay cho zone; việc bớt máy xảy ra mỗi khi MỘT TRONG HAI rule giảm dưới ngưỡng trong 5 phút."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Zone-resilient capacity planning must account for losing the largest zone: <code>[2, 2]</code> drops to 2 VMs (and even <code>[2, 1, 1]</code> drops to 2), whereas 6 VMs across 3 zones (<code>[2, 2, 2]</code>) keeps 4 VMs running if any zone fails. Meanwhile, Azure Monitor autoscale is biased toward safety: scale-out fires if ANY scale-out rule triggers, but scale-in fires only when ALL scale-in rules are satisfied simultaneously. An Availability Set only spreads across racks inside one building, not across zones.",
   "gtVi": "Tính tải chịu mất zone phải xét lúc mất zone đông nhất: <code>[2, 2]</code> mất một zone chỉ còn 2 VM (ngay cả <code>[2, 1, 1]</code> cũng chỉ còn 2), còn 6 VM chia 3 zone (<code>[2, 2, 2]</code>) mất bất kỳ zone nào vẫn giữ đủ 4 VM. Về autoscale của Azure Monitor, nó thiên về an toàn: thêm máy khi BẤT KỲ rule thêm nào khớp, nhưng chỉ bớt máy khi TẤT CẢ rule bớt cùng khớp. Availability Set chỉ rải giá đỡ trong cùng một toà nhà, không chống được mất cả zone."
  },
  {
   "ch": 4,
   "nguon": "azd-4-3-app-service",
   "en": "A Node.js API runs on a <code>Standard S1</code> App Service plan with <code>--number-of-workers 1</code>. The team enables Health Check on <code>/health</code> expecting App Service to pull the instance from the load balancer after 10 consecutive failures. Their deploy script also runs five separate <code>az webapp config appsettings set</code> commands in a loop, one per setting. What actually happens?",
   "vi": "Một API Node.js chạy trên App Service plan bậc <code>Standard S1</code> với <code>--number-of-workers 1</code>. Đội bật Health Check trỏ tới <code>/health</code>, nghĩ rằng App Service sẽ loại instance khỏi load balancer sau 10 lần hỏng liên tiếp. Script deploy của họ cũng chạy vòng lặp gọi <code>az webapp config appsettings set</code> năm lần liên tiếp, mỗi lần một biến. Chuyện gì thật sự xảy ra?",
   "pa": [
    [
     "With only 1 instance, Health Check never removes it from the load balancer (at least 2 instances are needed); and each separate <code>appsettings set</code> command triggers an app restart (5 restarts total).",
     "Chỉ có 1 instance nên Health Check không loại nó khỏi load balancer (cần ít nhất 2 instance); và mỗi lệnh <code>appsettings set</code> riêng lẻ đều làm app khởi động lại (tổng cộng 5 lần)."
    ],
    [
     "Health Check removes the lone instance after 10 failed pings and immediately spins up a replacement in under 60 seconds; updating app settings applies live in memory without restarting Node.js.",
     "Health Check sẽ loại instance duy nhất đó sau 10 lần ping lỗi và dựng ngay instance thay thế trong dưới 60 giây; còn sửa app settings có hiệu lực ngay trong bộ nhớ mà không khởi động lại Node.js."
    ],
    [
     "Health Check does not work on the <code>Standard S1</code> tier because it requires <code>Premium</code>; batching settings in one command still causes one restart per key inside the <code>--settings</code> argument.",
     "Health Check không chạy được trên bậc <code>Standard S1</code> vì bắt buộc bậc <code>Premium</code>; gộp nhiều biến vào một lệnh vẫn gây một lần khởi động lại cho từng khoá trong tham số <code>--settings</code>."
    ],
    [
     "Health Check removes the single instance only after 2 failed pings because <code>Standard S1</code> overrides the default threshold; running five <code>appsettings set</code> commands overwrites earlier settings each time.",
     "Health Check sẽ loại instance duy nhất sau 2 lần ping lỗi vì <code>Standard S1</code> ghi đè ngưỡng mặc định; còn chạy năm lệnh <code>appsettings set</code> liên tiếp sẽ xoá sạch các biến đã đặt ở lần trước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "App Service Health Check will not remove the sole instance of a single-instance app from the load balancer—Microsoft explicitly recommends running at least two instances for Health Check to route around unhealthy workers. In addition, every modification to app settings restarts the app, so calling <code>az webapp config appsettings set</code> five times in a loop restarts the app five times instead of once when all keys are passed together in a single <code>--settings</code> call.",
   "gtVi": "Health Check của App Service sẽ không loại instance khỏi load balancer nếu app chỉ có đúng 1 instance—tài liệu khuyến nghị chạy tối thiểu 2 instance để cơ chế loại máy hỏng có tác dụng. Ngoài ra, mỗi lần thêm/sửa app settings đều làm app khởi động lại, nên gọi <code>az webapp config appsettings set</code> năm lần lẻ sẽ làm app khởi động lại năm lần thay vì gom tất cả khoá vào một lệnh <code>--settings</code> duy nhất."
  },
  {
   "ch": 4,
   "nguon": "azd-4-4-functions",
   "en": "A team deploys a Node.js Azure Functions app on the Linux <strong>Flex Consumption</strong> plan with two functions: (1) a daily email reminder Timer trigger where a developer left <code>runOnStartup: true</code> and assumes Azure auto-retries if the SMTP call fails; (2) an HTTP trigger that synchronously builds a heavy PDF report taking 4–5 minutes. What two failures will they hit in production?",
   "vi": "Một đội deploy ứng dụng Azure Functions Node.js trên gói Linux <strong>Flex Consumption</strong> gồm hai hàm: (1) hàm Timer trigger gửi email nhắc lịch hằng ngày nhưng lập trình viên để nguyên <code>runOnStartup: true</code> và tin Azure sẽ tự thử lại nếu gọi SMTP lỗi; (2) hàm HTTP trigger tạo báo cáo PDF nặng đồng bộ mất 4–5 phút. Họ sẽ gặp hai lỗi nào ở production?",
   "pa": [
    [
     "<code>runOnStartup: true</code> fires duplicates on deploys/scale/cold starts (and Timers do not auto-retry by default); the HTTP trigger hits the 230-second limit.",
     "<code>runOnStartup: true</code> gửi trùng mỗi lần deploy/co giãn/cold start (Timer cũng không tự thử lại theo mặc định); hàm HTTP chạm trần timeout 230 giây."
    ],
    [
     "Timer triggers run simultaneously on every scaled-out instance causing duplicates, while Flex Consumption allows HTTP triggers to run up to 30 minutes before timing out.",
     "Timer trigger chạy đồng thời trên mọi instance khi co giãn nên gây trùng, còn trên gói Flex Consumption thì HTTP trigger được chạy tới 30 phút trước khi hết giờ."
    ],
    [
     "<code>runOnStartup: true</code> is ignored on Flex Consumption, and the HTTP trigger hits the legacy 5-minute timeout.",
     "<code>runOnStartup: true</code> bị bỏ qua trên Flex Consumption, còn hàm HTTP chỉ lỗi do mức timeout 5 phút cũ."
    ],
    [
     "Failed Timer invocations are moved to a <code>-poison</code> queue after 5 retries, while the HTTP trigger succeeds as long as you enable an always-ready instance to avoid cold starts.",
     "Lượt chạy Timer bị lỗi sẽ chuyển sang hàng đợi <code>-poison</code> sau 5 lần thử lại, còn hàm HTTP chạy thành công miễn là bạn bật một instance always-ready để tránh khởi động nguội."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Leaving <code>runOnStartup: true</code> on a Timer trigger fires the function every time a host starts (deploys, cold starts, scale events), sending duplicate emails, and unlike Queue triggers, Timer triggers do NOT automatically retry by default after a failure (unless an explicit retry policy is configured). Meanwhile, although Flex Consumption supports long background execution timeouts, any HTTP-triggered function has a hard 230-second response limit regardless of hosting plan—heavy work must be offloaded asynchronously to a queue. Note also that only a single instance runs a Timer trigger even when the app scales out.",
   "gtVi": "Để <code>runOnStartup: true</code> trên Timer trigger khiến hàm chạy lại mỗi lần runtime khởi động (deploy, khởi động nguội, co giãn), gây gửi email trùng, và khác với Queue trigger, Timer trigger theo mặc định không tự thử lại khi hàm lỗi (trừ khi khai báo retry policy riêng). Trong khi đó, dù Flex Consumption cho phép thời gian chạy nền dài, mọi HTTP trigger đều bị giới hạn cứng 230 giây bất kể gói hosting—việc nặng 4–5 phút phải đẩy vào hàng đợi xử lý nền. Lưu ý thêm: Timer trigger vốn chỉ chạy trên một instance duy nhất kể cả khi app co ra nhiều instance."
  },
  {
   "ch": 5,
   "nguon": "azd-5-1-acr",
   "en": "A self-hosted CI runner without a Docker daemon needs to push container images to <code>acrlabflow.azurecr.io</code> using <code>skopeo</code> under the pipeline's Entra identity, while policy forbids enabling the ACR admin user. A teammate suggests running <code>az acr login --name acrlabflow --expose-token</code> once and saving the printed token in a pipeline secret variable for all future builds. What is right and what is wrong with that plan?",
   "vi": "Một self-hosted CI runner không có Docker daemon cần đẩy ảnh container lên <code>acrlabflow.azurecr.io</code> bằng <code>skopeo</code> dưới danh tính Entra của pipeline, trong khi chính sách cấm bật admin user của ACR. Một đồng đội đề nghị chạy <code>az acr login --name acrlabflow --expose-token</code> một lần rồi cất token in ra vào biến secret của pipeline cho các lần build sau. Kế hoạch này đúng và sai ở đâu?",
   "pa": [
    [
     "<code>--expose-token</code> works without Docker (using the all-zero username), but expires in ~3 hours so each run must fetch a fresh token.",
     "<code>--expose-token</code> dùng đúng khi thiếu Docker (với username toàn số 0), nhưng hết hạn sau khoảng 3 giờ nên mỗi lượt chạy phải xin mới."
    ],
    [
     "<code>--expose-token</code> requires the ACR admin user to be enabled first, and once printed the token stays valid for 1 year so storing it in a pipeline secret variable is recommended.",
     "<code>--expose-token</code> bắt buộc phải bật admin user của ACR trước, và một khi in ra thì token có hiệu lực tới 1 năm nên lưu vào biến secret của pipeline là cách khuyến nghị."
    ],
    [
     "<code>--expose-token</code> prints a 12-hour token like ECR, so saving it works if you log in with <code>--username AWS</code>.",
     "<code>--expose-token</code> in token sống 12 giờ như ECR, nên lưu làm secret tĩnh vẫn ổn nếu dùng <code>--username AWS</code>."
    ],
    [
     "<code>--expose-token</code> only works for pulling images with <code>AcrPull</code> and cannot push images; pushing without a Docker daemon always requires switching the registry to Premium and enabling anonymous push.",
     "<code>--expose-token</code> chỉ dùng để kéo ảnh với <code>AcrPull</code> chứ không đẩy được ảnh; muốn đẩy khi không có Docker daemon luôn phải nâng registry lên Premium và bật đẩy ẩn danh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a CI runner has no Docker daemon, <code>az acr login --name &lt;acr&gt; --expose-token</code> outputs an Entra refresh token that you pipe to <code>skopeo</code>/<code>podman</code>/<code>docker login</code> via stdin using username <code>00000000-0000-0000-0000-000000000000</code>—no admin user required. However, that ACR Entra token is short-lived (about 3 hours, compared to 12 hours for ECR), so storing it as a static pipeline secret will break builds a few hours later; every run must request a fresh token dynamically using the pipeline's identity.",
   "gtVi": "Khi máy CI không có Docker daemon, <code>az acr login --name &lt;acr&gt; --expose-token</code> trả về token Entra để truyền qua stdin cho <code>skopeo</code>/<code>podman</code>/<code>docker login</code> với tên người dùng <code>00000000-0000-0000-0000-000000000000</code> mà không cần bật admin user. Tuy nhiên, token Entra của ACR chỉ sống khoảng 3 giờ (khác với 12 giờ của ECR), nên cất nó làm biến secret tĩnh sẽ làm các lần build sau lỗi 401; mỗi lượt chạy pipeline phải tự xin token mới bằng danh tính của pipeline."
  },
  {
   "ch": 5,
   "nguon": "azd-5-2-aks",
   "en": "Before a traffic spike, an engineer opens the auto-created node resource group <code>MC_rg-ops_aks-prod_southeastasia</code> in the Azure portal, manually scales the underlying VM Scale Set from 2 to 4 instances, and edits a disk and NSG setting directly on the VMSS. What is the consequence of editing resources inside the <code>MC_</code> group directly, and what is the supported approach?",
   "vi": "Trước đợt cao điểm, một kỹ sư mở node resource group do AKS tự tạo là <code>MC_rg-ops_aks-prod_southeastasia</code> trên Azure portal, tự tăng số máy của VM Scale Set từ 2 lên 4 và sửa trực tiếp cấu hình đĩa cùng NSG trên VMSS đó. Hậu quả của việc sửa tay trong nhóm <code>MC_</code> là gì, và cách làm được hỗ trợ là gì?",
   "pa": [
    [
     "Editing <code>MC_</code> resources directly can make the cluster unsupported and changes get overwritten on upgrades; use <code>az aks nodepool</code> or AKS IaC.",
     "Sửa tay trong <code>MC_</code> có thể làm cụm mất hỗ trợ và thay đổi bị ghi đè khi nâng cấp hay scale; phải chỉnh qua <code>az aks nodepool</code> hoặc IaC trên AKS."
    ],
    [
     "The manual VMSS edits persist permanently across AKS upgrades and automatically update the cluster's Terraform state, as long as the engineer has <code>Contributor</code> on the <code>MC_</code> resource group.",
     "Các chỉnh sửa tay trên VMSS được giữ vĩnh viễn qua mọi lần nâng cấp AKS và tự đồng bộ vào state Terraform của cụm, miễn là kỹ sư đó có quyền <code>Contributor</code> trên nhóm <code>MC_</code>."
    ],
    [
     "Azure puts a system <code>ReadOnly</code> lock on <code>MC_</code>, so portal edits fail immediately without touching the cluster.",
     "Azure tự đặt khoá <code>ReadOnly</code> lên <code>MC_</code> nên các thao tác sửa tay trên portal bị chặn ngay lập tức."
    ],
    [
     "Scaling the VMSS directly is recommended for user node pools when cluster autoscaler is enabled, while <code>az aks nodepool scale</code> should be used only for the <code>System</code> node pool.",
     "Tăng trực tiếp trên VMSS là cách khuyến nghị cho user node pool khi đang bật cluster autoscaler, còn lệnh <code>az aks nodepool scale</code> chỉ nên dùng cho node pool kiểu <code>System</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under AKS support policy, directly modifying IaaS resources (VMSS, disks, load balancers) inside the managed <code>MC_</code> node resource group is unsupported, can put the cluster into an unsupportable state, and is not preserved across AKS upgrades, scaling, or node restarts. All node pool changes must go through AKS APIs (<code>az aks nodepool scale</code>, <code>az aks nodepool update</code>, or Bicep/Terraform on the AKS cluster/node pool). Relying on a system <code>ReadOnly</code> lock is a misconception—AKS allows you to break it if you have write access.",
   "gtVi": "Theo chính sách hỗ trợ của AKS, sửa trực tiếp các tài nguyên IaaS (VMSS, đĩa, load balancer) bên trong node resource group <code>MC_</code> không được hỗ trợ, có thể khiến cụm rơi vào trạng thái không được hỗ trợ và mọi thay đổi sẽ biến mất sau khi nâng cấp, co giãn hay khởi động lại node. Mọi thay đổi node phải đi qua AKS API (<code>az aks nodepool scale</code>, <code>az aks nodepool update</code> hoặc IaC trên cụm AKS). Nghĩ rằng Azure tự khoá <code>ReadOnly</code> để chặn sửa tay là sai—nếu có quyền ghi bạn vẫn sửa được và tự làm hỏng cụm."
  },
  {
   "ch": 5,
   "nguon": "azd-5-3-aks-deploy",
   "en": "On AKS, both Pods of <code>labflow-api</code> show status <code>Running</code> with <code>READY 0/1</code> and <code>RESTARTS 0</code>. Requests through the Ingress fail, and <code>kubectl -n labflow get endpoints labflow-api</code> prints <code>&lt;none&gt;</code>. The Deployment defines:<pre><code>livenessProbe:  { httpGet: { path: /healthz, port: 3000 } }\nreadinessProbe: { httpGet: { path: /ready,   port: 3000 } }</code></pre>The app serves <code>/healthz</code> (<code>200</code>) and <code>/readyz</code> (<code>200</code>), returning <code>404</code> for <code>/ready</code>. Why are the Pods not restarting, and why is Ingress failing?",
   "vi": "Trên AKS, hai Pod của <code>labflow-api</code> đều có trạng thái <code>Running</code> nhưng <code>READY 0/1</code> và <code>RESTARTS 0</code>. Request đi qua Ingress đều lỗi, còn <code>kubectl -n labflow get endpoints labflow-api</code> in <code>&lt;none&gt;</code>. Deployment khai:<pre><code>livenessProbe:  { httpGet: { path: /healthz, port: 3000 } }\nreadinessProbe: { httpGet: { path: /ready,   port: 3000 } }</code></pre>Ứng dụng phục vụ <code>/healthz</code> (<code>200</code>) và <code>/readyz</code> (<code>200</code>), còn <code>/ready</code> trả <code>404</code>. Vì sao Pod không khởi động lại và vì sao Ingress lỗi?",
   "pa": [
    [
     "<code>404</code> fails <code>readinessProbe</code> so Pods are excluded from Service endpoints (breaking Ingress), while <code>livenessProbe</code> passes so they do not restart.",
     "Mã <code>404</code> làm <code>readinessProbe</code> trượt nên Pod bị rút khỏi Service endpoint (Ingress lỗi), còn <code>livenessProbe</code> đạt nên không khởi động lại."
    ],
    [
     "<code>readinessProbe</code> treats any response including <code>404</code> as healthy as long as port <code>3000</code> replies, so the empty endpoints must mean the Ingress controller lacks a TLS certificate.",
     "<code>readinessProbe</code> coi mọi phản hồi kể cả <code>404</code> là khoẻ miễn cổng <code>3000</code> có trả lời, nên danh sách endpoint trống chắc chắn là do ingress controller thiếu chứng chỉ TLS."
    ],
    [
     "<code>livenessProbe</code> waits until <code>readinessProbe</code> passes once, so the typo disables liveness and freezes Service.",
     "<code>livenessProbe</code> chờ <code>readinessProbe</code> đạt lần đầu, nên lỗi gõ nhầm làm tắt liveness và treo Service."
    ],
    [
     "<code>readinessProbe</code> failures restart containers only after 10 minutes, and Ingress bypasses Service endpoints directly so changing <code>/ready</code> to <code>/readyz</code> will not fix Ingress routing.",
     "<code>readinessProbe</code> chỉ khởi động lại container sau khi trượt đủ 10 phút, còn Ingress gọi thẳng Pod bỏ qua Service endpoint nên sửa <code>/ready</code> thành <code>/readyz</code> sẽ không sửa được Ingress."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For Kubernetes HTTP probes, only status codes <code>200–399</code> count as success. Because <code>/ready</code> returns <code>404</code>, <code>readinessProbe</code> fails and removes both Pods from the <code>labflow-api</code> Service endpoints (making Ingress fail with no healthy backends), while <code>livenessProbe</code> on <code>/healthz</code> keeps returning <code>200</code> so kubelet never restarts the containers. Changing the readiness path to <code>/readyz</code> fixes the issue; it is <code>startupProbe</code>—not <code>readinessProbe</code>—that gates liveness probes during startup.",
   "gtVi": "Với HTTP probe trong Kubernetes, chỉ mã <code>200–399</code> mới được coi là thành công. Do <code>/ready</code> trả <code>404</code>, <code>readinessProbe</code> trượt khiến Kubernetes gỡ cả hai Pod khỏi endpoint của Service <code>labflow-api</code> (làm Ingress không còn backend để chuyển tiếp), trong khi <code>livenessProbe</code> ở <code>/healthz</code> vẫn trả <code>200</code> nên kubelet không khởi động lại container. Sửa đường dẫn readiness thành <code>/readyz</code> là hết lỗi; thứ trì hoãn <code>livenessProbe</code> lúc mới khởi động là <code>startupProbe</code>, không phải <code>readinessProbe</code>."
  },
  {
   "ch": 6,
   "nguon": "azd-6-1-storage",
   "en": "A backend uses a managed identity (<code>Storage Blob Data Contributor</code>) to generate 24-hour <strong>user delegation SAS</strong> URLs (<code>--as-user</code>) on a storage account where <code>allowSharedKeyAccess</code> is <code>false</code>. One active SAS URL is accidentally leaked in a public bug report. How do you revoke it before it expires, and what is the side effect?",
   "vi": "Một backend dùng managed identity (<code>Storage Blob Data Contributor</code>) để sinh đường link <strong>user delegation SAS</strong> (<code>--as-user</code>) hạn 24 giờ trên một storage account đã đặt <code>allowSharedKeyAccess = false</code>. Một link SAS đang còn hạn bị dán nhầm lên báo lỗi công khai. Bạn thu hồi nó trước khi hết hạn bằng cách nào, và tác dụng phụ là gì?",
   "pa": [
    [
     "Run <code>az storage account revoke-delegation-keys</code>; it invalidates all active user delegation SAS tokens on that account without touching account keys.",
     "Chạy <code>az storage account revoke-delegation-keys</code>; lệnh này vô hiệu toàn bộ user delegation SAS đang sống của tài khoản mà không đụng account key."
    ],
    [
     "Rotate both storage account keys with <code>az storage account keys renew</code>; this invalidates the leaked user delegation SAS while leaving other apps' user delegation SAS URLs untouched.",
     "Xoay cả hai khoá tài khoản bằng <code>az storage account keys renew</code>; cách này vô hiệu riêng link user delegation SAS bị lộ mà vẫn giữ nguyên các link user delegation SAS khác đang chạy."
    ],
    [
     "Delete the stored access policy attached to the container, because every user delegation SAS is backed by a container-level stored access policy for single-token revocation.",
     "Xoá stored access policy gắn trên container, vì mọi user delegation SAS đều dựa vào stored access policy ở mức container để thu hồi riêng từng đường link."
    ],
    [
     "Wait 24 hours for the token to expire because Azure has no revocation command for user delegation SAS tokens once they have been signed by Microsoft Entra ID.",
     "Đợi đủ 24 giờ cho link tự hết hạn vì Azure không có lệnh thu hồi nào cho user delegation SAS một khi chữ ký đã được Microsoft Entra ID cấp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "User delegation SAS tokens are signed with an Entra-issued user delegation key rather than the storage account's Shared Key, so rotating account keys does nothing to them (and Shared Key access is disabled anyway). Running <code>az storage account revoke-delegation-keys</code> revokes all active user delegation keys on the storage account without waiting for the 24-hour expiry (though invalidation may take a brief moment due to Azure key/permission caching), invalidating every active user delegation SAS—including legitimate ones—so apps must obtain a fresh key and reissue short-lived links. Stored access policies apply only to service SAS tokens, not user delegation SAS.",
   "gtVi": "User delegation SAS được ký bằng user delegation key do Entra cấp chứ không dùng account key, nên xoay account key không có tác dụng (nhất là khi Shared Key đã tắt). Lệnh <code>az storage account revoke-delegation-keys</code> thu hồi mọi user delegation key trên tài khoản mà không phải chờ hết hạn 24 giờ (lưu ý hiệu lực có thể không tức thì hoàn toàn do cơ chế cache khoá và quyền của Azure), làm mất hiệu lực toàn bộ user delegation SAS đang sống—kể cả các link hợp lệ—buộc ứng dụng xin key mới và phát lại link hạn ngắn. Stored access policy chỉ dùng cho service SAS, không dùng cho user delegation SAS."
  },
  {
   "ch": 6,
   "nguon": "azd-6-2-du-phong-files",
   "en": "A <code>Standard_GRS</code> storage account has a lifecycle rule moving blobs under <code>contracts/</code> to <code>Archive</code> when <code>daysAfterModificationGreaterThan: 180</code>. After 250 days, an engineer rehydrates <code>contracts/2025.pdf</code> in place with:<pre><code>az storage blob set-tier --account-name stcorp --container-name contracts --name 2025.pdf --tier Hot --rehydrate-priority High --auth-mode login</code></pre>It becomes readable, but the next day it is back in <code>Archive</code> again. Why did that happen, and how do you prevent it?",
   "vi": "Một storage account <code>Standard_GRS</code> có luật vòng đời chuyển blob dưới <code>contracts/</code> sang <code>Archive</code> khi <code>daysAfterModificationGreaterThan: 180</code>. Sau 250 ngày, một kỹ sư rehydrate tại chỗ tệp <code>contracts/2025.pdf</code> bằng:<pre><code>az storage blob set-tier --account-name stcorp --container-name contracts --name 2025.pdf --tier Hot --rehydrate-priority High --auth-mode login</code></pre>Tệp đọc được, nhưng hôm sau lại bị đẩy về <code>Archive</code>. Vì sao xảy ra, và tránh bằng cách nào?",
   "pa": [
    [
     "<code>set-tier</code> keeps the old last-modified date so the 180-day rule re-archives it; add <code>daysAfterLastTierChangeGreaterThan</code> or rehydrate with Copy Blob.",
     "<code>set-tier</code> giữ nguyên mốc sửa cuối nên luật 180 ngày đẩy lại về <code>Archive</code>; thêm <code>daysAfterLastTierChangeGreaterThan</code> hoặc dùng Copy Blob."
    ],
    [
     "<code>--rehydrate-priority High</code> only keeps a blob in <code>Hot</code> for a temporary 24-hour preview window before Azure automatically reverts it; use <code>--rehydrate-priority Standard</code> to keep it online permanently.",
     "Cờ <code>--rehydrate-priority High</code> chỉ giữ blob ở tầng <code>Hot</code> trong cửa sổ xem thử 24 giờ rồi Azure tự trả về <code>Archive</code>; phải dùng <code>--rehydrate-priority Standard</code> để giữ blob online vĩnh viễn."
    ],
    [
     "<code>Standard_GRS</code> automatically re-archives any <code>Hot</code> blob copied from the secondary region after 24 hours; switch the account to <code>Standard_GZRS</code> to prevent lifecycle rules from overriding manual tier changes.",
     "<code>Standard_GRS</code> tự động nén lại sang <code>Archive</code> mọi blob <code>Hot</code> sau 24 giờ đồng bộ vùng phụ; cần đổi tài khoản sang <code>Standard_GZRS</code> để luật vòng đời không ghi đè thay đổi tầng thủ công."
    ],
    [
     "Lifecycle rules ignore blobs manually moved to <code>Hot</code>; it reverted only because auto-tier from Cool was off.",
     "Luật vòng đời bỏ qua blob đã đổi tay lên <code>Hot</code>; tệp bị đẩy lại chỉ vì chưa bật tự lên Hot từ Cool."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Rehydrating in place with Set Blob Tier changes the access tier without changing the blob's last-modified timestamp. Because <code>contracts/2025.pdf</code> was still last modified 250 days ago, the daily lifecycle rule (<code>daysAfterModificationGreaterThan: 180</code>) immediately re-archives it—incurring extra rehydration and Archive fees. Fix this by adding <code>daysAfterLastTierChangeGreaterThan</code> to the <code>tierToArchive</code> action, or by rehydrating with Copy Blob into a new online blob (which also avoids early-deletion charges on the original). Note also that <code>Standard_GZRS</code> does not even support the Archive tier.",
   "gtVi": "Rehydrate tại chỗ bằng Set Blob Tier chỉ đổi tầng lưu mà không đổi mốc thời gian sửa cuối (last-modified) của blob. Vì <code>contracts/2025.pdf</code> vẫn có tuổi sửa 250 ngày, luật vòng đời chạy mỗi ngày (<code>daysAfterModificationGreaterThan: 180</code>) lập tức khớp lại và đẩy nó về <code>Archive</code>—làm bạn tốn thêm cả phí rehydrate lẫn phí Archive. Cách tránh là thêm điều kiện <code>daysAfterLastTierChangeGreaterThan</code> vào hành động <code>tierToArchive</code>, hoặc rehydrate bằng Copy Blob sang blob mới (cũng tránh phí xoá sớm trên bản gốc). Lưu ý thêm: <code>Standard_GZRS</code> thậm chí không hỗ trợ tầng Archive."
  },
  {
   "ch": 6,
   "nguon": "azd-6-3-database",
   "en": "A Node.js + Prisma app tries to connect to an Azure Database for PostgreSQL Flexible Server (tier <code>Burstable</code>, SKU <code>Standard_B1ms</code>) using:<pre><code>DATABASE_URL=\"postgresql://appuser:P@ss/w0rd#9@campus-pg.postgres.database.azure.com:5432/campus?sslmode=require\"</code></pre>Connection fails with a host lookup error even though DNS, firewall, and password are valid. Later, the team tries port <code>6432</code> to use built-in PgBouncer on the same server and connections are refused. What explains BOTH issues?",
   "vi": "Một ứng dụng Node.js + Prisma kết nối tới Azure Database for PostgreSQL Flexible Server (bậc <code>Burstable</code>, cỡ <code>Standard_B1ms</code>) bằng:<pre><code>DATABASE_URL=\"postgresql://appuser:P@ss/w0rd#9@campus-pg.postgres.database.azure.com:5432/campus?sslmode=require\"</code></pre>Kết nối báo lỗi không tìm thấy host dù DNS, tường lửa và mật khẩu đều đúng. Sau đó đội thử đổi sang cổng <code>6432</code> để dùng PgBouncer tích hợp trên chính máy chủ đó và bị từ chối kết nối. Điều gì giải thích CẢ HAI lỗi?",
   "pa": [
    [
     "Unencoded <code>@</code>, <code>/</code>, <code>#</code> break URL parsing so the host reads as <code>ss</code> (percent-encode it); built-in PgBouncer is not supported on <code>Burstable</code>.",
     "Ký tự <code>@</code>, <code>/</code>, <code>#</code> chưa mã hoá làm đọc nhầm host thành <code>ss</code> (cần mã hoá phần trăm); PgBouncer tích hợp không hỗ trợ bậc <code>Burstable</code>."
    ],
    [
     "PostgreSQL Flexible Server rejects <code>sslmode=require</code> on the <code>Burstable</code> tier, and built-in PgBouncer on port <code>6432</code> only accepts connections authenticated with Microsoft Entra tokens rather than passwords.",
     "PostgreSQL Flexible Server từ chối <code>sslmode=require</code> trên bậc <code>Burstable</code>, còn PgBouncer tích hợp cổng <code>6432</code> chỉ nhận đăng nhập bằng token Microsoft Entra chứ không nhận mật khẩu."
    ],
    [
     "Use <code>postgres://</code> instead of <code>postgresql://</code> for DNS, and VNet integration blocks port <code>6432</code> by default.",
     "Phải đổi đầu chuỗi thành <code>postgres://</code> để phân giải DNS, còn VNet integration mặc định chặn cổng <code>6432</code>."
    ],
    [
     "The password is too short for Flexible Server's password policy so the server closes port <code>5432</code>, and built-in PgBouncer on <code>Burstable</code> requires running <code>az postgres flexible-server restart</code> before port <code>6432</code> opens.",
     "Mật khẩu quá ngắn so với chính sách của Flexible Server nên máy chủ đóng cổng <code>5432</code>, còn PgBouncer tích hợp trên <code>Burstable</code> cần chạy <code>az postgres flexible-server restart</code> mới mở cổng <code>6432</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Special URL delimiters inside a password (<code>@</code>, <code>/</code>, <code>#</code>) split the connection string early: Node's URL parser reads <code>pass: \"P\"</code> and <code>host: \"ss\"</code>, producing a misleading host lookup error until the password is percent-encoded with <code>encodeURIComponent</code>. On the second issue, Azure's built-in PgBouncer (port <code>6432</code>) is available only on <code>General Purpose</code> and <code>Memory Optimized</code> compute tiers—it is not supported on <code>Burstable</code> SKUs like <code>Standard_B1ms</code>. Flexible Server enforces TLS by default, so <code>sslmode=require</code> is expected, not rejected.",
   "gtVi": "Các ký tự phân cách URL nằm trong mật khẩu (<code>@</code>, <code>/</code>, <code>#</code>) cắt sớm chuỗi kết nối: trình phân tích URL đọc mật khẩu thành <code>P</code> và hostname thành <code>ss</code>, gây lỗi không tìm thấy host dù DNS và mật khẩu đều đúng—phải mã hoá phần trăm mật khẩu bằng <code>encodeURIComponent</code>. Ở lỗi thứ hai, PgBouncer tích hợp (cổng <code>6432</code>) chỉ có trên bậc <code>General Purpose</code> và <code>Memory Optimized</code>, không hỗ trợ bậc <code>Burstable</code> như <code>Standard_B1ms</code>. Flexible Server mặc định bật TLS nên <code>sslmode=require</code> là đúng, không phải nguyên nhân lỗi."
  },
  {
   "ch": 6,
   "nguon": "azd-6-4-key-vault",
   "en": "Your team is designing a production Azure Key Vault (<code>kv-orders-prod</code>, RBAC mode, <code>purgeProtectionEnabled: true</code>, 90-day retention) that stores database secrets, an envelope-encryption KEK (<code>kek-orders</code>), and exportable TLS certificates. <strong>Choose TWO</strong> statements that are accurate and should guide your design.",
   "vi": "Đội của bạn đang thiết kế một Azure Key Vault production (<code>kv-orders-prod</code>, chế độ RBAC, <code>purgeProtectionEnabled: true</code>, giữ xoá mềm 90 ngày) chứa bí mật CSDL, khoá bọc mã hoá phong bì KEK (<code>kek-orders</code>) và các chứng chỉ TLS cho phép xuất khoá riêng (exportable). <strong>Chọn HAI</strong> phát biểu chính xác cần áp dụng vào thiết kế.",
   "pa": [
    [
     "Any identity with <code>Key Vault Secrets User</code> on <code>kv-orders-prod</code> can read the PFX secret containing the private key of exportable TLS certificates, so isolate certificates in a separate vault.",
     "Bất kỳ danh tính nào có <code>Key Vault Secrets User</code> trên <code>kv-orders-prod</code> đều đọc được secret PFX chứa khoá riêng của chứng chỉ TLS exportable, nên cần tách chứng chỉ sang vault riêng."
    ],
    [
     "Rotating <code>kek-orders</code> creates a new key version without re-wrapping existing DEKs, so disabling the old KEK version before re-wrapping older DEKs makes older encrypted records unreadable.",
     "Xoay <code>kek-orders</code> chỉ tạo phiên bản khoá mới chứ không tự bọc lại (re-wrap) các DEK cũ, nên tắt phiên bản KEK cũ trước khi re-wrap sẽ làm mất khả năng giải mã bản ghi cũ."
    ],
    [
     "If <code>kv-orders-prod</code> is accidentally deleted, a subscription <code>Owner</code> can temporarily disable purge protection and run <code>az keyvault purge</code> to immediately reuse the vault name.",
     "Nếu <code>kv-orders-prod</code> bị xoá nhầm, một <code>Owner</code> của subscription có thể tạm tắt purge protection rồi chạy <code>az keyvault purge</code> để dùng lại ngay tên vault đó."
    ],
    [
     "Granting an encryption service <code>Key Vault Crypto User</code> on <code>kv-orders-prod</code> also authorizes it to call <code>getSecret</code> and read plaintext database connection strings.",
     "Gán vai trò <code>Key Vault Crypto User</code> trên <code>kv-orders-prod</code> cho dịch vụ mã hoá sẽ tự động cho phép dịch vụ đó gọi <code>getSecret</code> đọc chuỗi kết nối CSDL dạng chữ thường."
    ],
    [
     "Setting an expiration date with <code>--expires</code> causes Key Vault to automatically connect to PostgreSQL and rotate the database user's password before the secret expires.",
     "Đặt ngày hết hạn bằng <code>--expires</code> giúp Key Vault tự động kết nối vào PostgreSQL và xoay mật khẩu người dùng CSDL trước khi bí mật hết hạn."
    ]
   ],
   "so_dung": 2,
   "gtEn": "In Key Vault, an exportable certificate exposes its private key through the same-named secret (PFX/PEM), meaning <code>Key Vault Secrets User</code> on that vault can extract TLS private keys—a strong reason to separate certificate vaults from application secret vaults. For envelope encryption, rotating a KEK only adds a new key version; existing DEKs stay wrapped with the old version until you re-wrap them, so disabling the old KEK prematurely breaks decryption. Purge protection is irreversible (even an <code>Owner</code> cannot turn it off or purge early), <code>Crypto User</code> cannot read secrets, and Key Vault only emits Event Grid expiry events rather than changing PostgreSQL passwords itself.",
   "gtVi": "Trong Key Vault, một chứng chỉ exportable để lộ cả khoá riêng thông qua secret cùng tên (gói PFX/PEM), nghĩa là danh tính có <code>Key Vault Secrets User</code> trên vault đó lấy được khoá riêng TLS—vì vậy nên tách vault chứng chỉ khỏi vault bí mật ứng dụng. Với mã hoá phong bì, xoay KEK chỉ tạo phiên bản mới chứ không tự re-wrap các DEK cũ, nên tắt phiên bản KEK cũ sớm sẽ không giải mã được dữ liệu cũ. Purge protection là không thể đảo ngược (kể cả <code>Owner</code> cũng không tắt hay purge sớm được), <code>Crypto User</code> không đọc được secret, và Key Vault chỉ phát sự kiện Event Grid khi sắp hết hạn chứ không tự đổi mật khẩu PostgreSQL."
  },
  {
   "ch": 7,
   "nguon": "azd-7-1-monitor",
   "en": "To meet a 5-year audit rule while cutting Log Analytics ingestion cost on a busy web app, an engineer runs:<pre><code>az monitor log-analytics workspace table update \\\n  --resource-group rg-prod-mon --workspace-name law-prod \\\n  --name AppServiceHTTPLogs \\\n  --plan Basic --total-retention-time 1825</code></pre><code>AppServiceHTTPLogs</code> is also queried every 5 minutes by a scheduled KQL alert for HTTP 5xx spikes. What is the main operational issue with this change, and how should it be fixed?",
   "vi": "Để đáp ứng kiểm toán 5 năm đồng thời giảm chi phí nạp Log Analytics cho một web app nhiều tải, một kỹ sư chạy:<pre><code>az monitor log-analytics workspace table update \\\n  --resource-group rg-prod-mon --workspace-name law-prod \\\n  --name AppServiceHTTPLogs \\\n  --plan Basic --total-retention-time 1825</code></pre>Bảng <code>AppServiceHTTPLogs</code> đồng thời đang được một rule cảnh báo KQL quét mỗi 5 phút để bắt đột biến HTTP 5xx. Vấn đề vận hành chính của lệnh này là gì, và cách sửa đúng?",
   "pa": [
    [
     "The <code>Basic</code> plan does not support scheduled KQL log alerts, breaking the 5xx rule; keep <code>--plan Analytics</code> and pair interactive retention with <code>--total-retention-time 1825</code>.",
     "Gói <code>Basic</code> không hỗ trợ rule cảnh báo KQL theo lịch nên làm hỏng rule 5xx; hãy giữ <code>--plan Analytics</code> và kết hợp retention thường với <code>--total-retention-time 1825</code>."
    ],
    [
     "<code>--total-retention-time 1825</code> exceeds the 730-day table limit in Log Analytics, so Azure rejects the update until you lower it below two years.",
     "<code>--total-retention-time 1825</code> vượt trần 730 ngày của bảng trong Log Analytics, nên Azure từ chối lệnh cập nhật cho tới khi hạ xuống dưới hai năm."
    ],
    [
     "Switching to <code>--plan Basic</code> routes new logs back into the dynamic <code>AzureDiagnostics</code> table, breaking fixed column names in the KQL alert.",
     "Đổi sang <code>--plan Basic</code> đẩy log mới về lại bảng động <code>AzureDiagnostics</code>, làm hỏng tên cột cố định trong các truy vấn cảnh báo KQL."
    ],
    [
     "Setting <code>--total-retention-time 1825</code> on one table has no effect until you raise workspace <code>--retention-time</code> to 1825 days first, forcing every table in <code>law-prod</code> to keep 5 years.",
     "Đặt <code>--total-retention-time 1825</code> trên từng bảng vô hiệu trừ khi nâng <code>--retention-time</code> cả workspace lên 1825 ngày trước, ép mọi bảng trong <code>law-prod</code> giữ 5 năm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The <code>Basic</code> plan lowers ingestion cost for high-volume, rarely read logs, but restricts KQL querying and does not support scheduled KQL log search alerts (even though Basic tables allow limited simple log alerts), so it must not be set on tables powering scheduled KQL alerts. Keeping <code>Analytics</code> with shorter interactive <code>--retention-time</code> and long <code>--total-retention-time</code> (allowed from 4 up to 2556 days, unlike the 730-day interactive cap) preserves alerting while reducing long-term storage cost. The 730-day distractor confuses interactive table retention with total retention.",
   "gtVi": "Gói <code>Basic</code> giảm chi phí nạp cho bảng ít đọc nhưng hạn chế KQL và không hỗ trợ rule cảnh báo KQL theo lịch (dù bảng Basic có loại simple log alert hạn chế), nên không đặt cho bảng đang nuôi rule KQL theo lịch. Giữ gói <code>Analytics</code> kết hợp <code>--retention-time</code> ngắn cho truy vấn thường ngày và <code>--total-retention-time</code> dài (hỗ trợ 4–2556 ngày, khác trần 730 ngày của retention thường) vừa giữ được cảnh báo vừa tiết kiệm lưu trữ dài hạn. Phương án 730 ngày nhầm giữa interactive retention và total retention."
  },
  {
   "ch": 7,
   "nguon": "azd-7-2-app-insights",
   "en": "A Spring Boot service (<code>labflow-stock</code>) shares one Application Insights resource with a Node API (<code>labflow-api</code>). No <code>applicationinsights.json</code> file is bundled, and the service uses this Dockerfile:<pre><code>FROM eclipse-temurin:21-jre\nWORKDIR /app\nADD https://github.com/microsoft/ApplicationInsights-Java/releases/download/3.7.9/applicationinsights-agent-3.7.9.jar /app/applicationinsights-agent-3.7.9.jar\nCOPY target/labflow-stock.jar /app/app.jar\nENV APPLICATIONINSIGHTS_CONNECTION_STRING=\"InstrumentationKey=1111-...;IngestionEndpoint=...\"\nENTRYPOINT [\"java\", \"-javaagent:/app/applicationinsights-agent-3.7.9.jar\", \"-jar\", \"/app/app.jar\"]</code></pre>Choose TWO problems that this setup creates in production or security review.",
   "vi": "Một dịch vụ Spring Boot (<code>labflow-stock</code>) dùng chung một resource Application Insights với API Node (<code>labflow-api</code>). Kho mã không có tệp <code>applicationinsights.json</code>, và Dockerfile có nội dung:<pre><code>FROM eclipse-temurin:21-jre\nWORKDIR /app\nADD https://github.com/microsoft/ApplicationInsights-Java/releases/download/3.7.9/applicationinsights-agent-3.7.9.jar /app/applicationinsights-agent-3.7.9.jar\nCOPY target/labflow-stock.jar /app/app.jar\nENV APPLICATIONINSIGHTS_CONNECTION_STRING=\"InstrumentationKey=1111-...;IngestionEndpoint=...\"\nENTRYPOINT [\"java\", \"-javaagent:/app/applicationinsights-agent-3.7.9.jar\", \"-jar\", \"/app/app.jar\"]</code></pre>Chọn HAI vấn đề mà cách cấu hình này gây ra khi rà soát bảo mật hoặc chạy production.",
   "pa": [
    [
     "<code>ENV APPLICATIONINSIGHTS_CONNECTION_STRING</code> bakes the connection string into the Docker image layers so anyone who pulls the image can read it; pass it at runtime via an App Setting or secret instead.",
     "Dòng <code>ENV APPLICATIONINSIGHTS_CONNECTION_STRING</code> nhúng chuỗi kết nối vào các lớp ảnh Docker khiến ai kéo ảnh về cũng đọc được; cần truyền lúc chạy qua App Setting hoặc secret."
    ],
    [
     "Omitting <code>role.name</code> (or <code>APPLICATIONINSIGHTS_ROLE_NAME</code>) makes the Java agent default <code>AppRoleName</code> to the Application Insights resource name, risking services merging into one node on Application Map.",
     "Bỏ trống <code>role.name</code> (hoặc <code>APPLICATIONINSIGHTS_ROLE_NAME</code>) khiến Java agent lấy mặc định <code>AppRoleName</code> bằng tên resource Application Insights, dễ làm hai dịch vụ trộn thành một nút trên Application Map."
    ],
    [
     "Placing <code>-javaagent</code> before <code>-jar</code> prevents the JVM from loading the agent; the flag must appear after <code>-jar /app/app.jar</code> and also call <code>ApplicationInsights.attach()</code> in <code>main()</code>.",
     "Đặt <code>-javaagent</code> trước <code>-jar</code> khiến JVM không nạp được agent; cờ này phải đứng sau <code>-jar /app/app.jar</code> và vẫn bắt buộc gọi thêm <code>ApplicationInsights.attach()</code> trong hàm <code>main()</code>."
    ],
    [
     "<code>applicationinsights-agent-3.7.9.jar</code> does not run on <code>eclipse-temurin:21-jre</code> because the standalone Java agent only supports Java 8 through 17 and fails on Java 21 runtimes.",
     "<code>applicationinsights-agent-3.7.9.jar</code> không chạy được trên <code>eclipse-temurin:21-jre</code> vì Java agent độc lập chỉ hỗ trợ Java 8 tới 17 và bị lỗi trên runtime Java 21."
    ],
    [
     "Two services cannot share a single Application Insights resource; sending both <code>labflow-stock</code> and <code>labflow-api</code> into one resource overwrites each other's <code>OperationId</code> values.",
     "Hai dịch vụ không thể gửi telemetry vào chung một resource Application Insights; trỏ cả <code>labflow-stock</code> lẫn <code>labflow-api</code> vào một chỗ sẽ làm ghi đè <code>OperationId</code> của nhau."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Putting the connection string in a Dockerfile <code>ENV</code> embeds it permanently inside image layers instead of injecting it at runtime, and leaving Java's cloud role name unset makes it default to the Application Insights resource name so multi-service views lose clear service separation. Placing <code>-javaagent</code> before <code>-jar</code> is actually required by the JVM, and the agent requires no code changes (<code>attach()</code> is a separate alternative).",
   "gtVi": "Đưa chuỗi kết nối vào <code>ENV</code> của Dockerfile làm nó nằm chết trong các lớp ảnh thay vì truyền lúc chạy, còn không đặt tên role của Java khiến <code>AppRoleName</code> mặc định bằng tên resource Application Insights nên mất tách biệt giữa các dịch vụ trên Application Map. Thực tế JVM bắt buộc đặt <code>-javaagent</code> trước <code>-jar</code> và không cần sửa mã nguồn (<code>attach()</code> là phương án thay thế riêng)."
  },
  {
   "ch": 7,
   "nguon": "azd-7-3-canh-bao",
   "en": "An App Service metric alert (<code>total Http5xx &gt; 5</code>) uses <code>--window-size 1m --evaluation-frequency 1m</code>. After a real outage (09:12–09:25) and a brief 1-minute restart blip of 6 errors at 09:40, the on-call engineer gets a false alarm at 09:40. A teammate proposes switching to <code>--window-size 15m --evaluation-frequency 15m</code>, claiming it suppresses the 09:40 blip and will still send <code>Resolved</code> right after the 09:25 rollback. What is wrong with that claim?",
   "vi": "Một cảnh báo metric của App Service (<code>total Http5xx &gt; 5</code>) đang đặt <code>--window-size 1m --evaluation-frequency 1m</code>. Sau sự cố thật (09:12–09:25) và một gợn 1 phút lúc 09:40 có 6 lỗi, người trực nhận thêm báo động giả lúc 09:40. Một đồng đội đề xuất đổi sang <code>--window-size 15m --evaluation-frequency 15m</code> vì cho rằng vừa lọc được gợn 09:40 vừa gửi <code>Resolved</code> ngay sau khi hoàn tác lúc 09:25. Nhận định đó sai ở đâu?",
   "pa": [
    [
     "The 15-minute window still captures prior errors and the 09:40 blip, and Azure requires three consecutive clean 15m evaluations to resolve, delaying <code>Resolved</code> by ~60–75 minutes after 09:25.",
     "Cửa sổ 15 phút vẫn ôm các phút lỗi cũ và gợn 09:40, còn Azure cần ba lần chấm 15m sạch liên tiếp mới báo <code>Resolved</code>, làm thông báo hồi phục trễ cỡ 60–75 phút sau 09:25."
    ],
    [
     "Azure Monitor rejects metric alert rules where <code>window-size</code> equals <code>evaluation-frequency</code>; the evaluation frequency must be strictly smaller than the window size to save.",
     "Azure Monitor từ chối metric alert rule có <code>window-size</code> bằng đúng <code>evaluation-frequency</code>; chu kỳ đánh giá bắt buộc phải nhỏ hơn cỡ cửa sổ mới lưu được."
    ],
    [
     "Raising <code>window-size</code> to 15 minutes converts a metric alert from stateful to stateless, causing Azure Monitor to re-send <code>Fired</code> notifications every 15 minutes until an engineer closes the alert manually.",
     "Tăng <code>window-size</code> lên 15 phút làm metric alert chuyển từ có trạng thái sang không trạng thái, khiến Azure Monitor gửi lặp thông báo <code>Fired</code> mỗi 15 phút cho tới khi người trực đóng tay."
    ],
    [
     "A <code>15m/15m</code> setting actually generates more false alarms on brief spikes than <code>1m/1m</code> because summing 15 minutes magnifies single-minute noise while resolving immediately on the first clean minute.",
     "Cấu hình <code>15m/15m</code> thực ra tạo nhiều báo động giả hơn <code>1m/1m</code> khi có gợn ngắn vì cộng dồn 15 phút làm khuếch đại nhiễu, dù nó vẫn chuyển <code>Resolved</code> ngay ở phút sạch đầu tiên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Larger windows smooth out brief noise, but past error minutes and the 09:40 blip (6 errors, still &gt; 5) keep the 15-minute window in violation until around 09:40–09:55. Because Azure Monitor requires three consecutive clean evaluations before resolving a metric alert (3 × 15m = 45 minutes after the last violating window), <code>Resolved</code> arrives around 10:25–10:40—about 60–75 minutes after the 09:25 rollback, not immediately or after ~30 minutes. Metric alerts remain stateful by default regardless of window size, and equal window/frequency values like <code>15m/15m</code> are completely valid.",
   "gtVi": "Cửa sổ lớn giúp bớt nhạy với gợn ngắn nhưng các phút lỗi cũ cùng gợn 09:40 (6 lỗi, vẫn &gt; 5) khiến cửa sổ 15 phút vẫn vi phạm tới khoảng 09:40–09:55. Vì Azure Monitor chỉ chuyển metric alert sang <code>Resolved</code> sau 3 lần chấm sạch liên tiếp (3 × 15 phút = 45 phút sau cửa sổ vi phạm cuối), thông báo <code>Resolved</code> chỉ tới khoảng 10:25–10:40—tức trễ khoảng 60–75 phút sau lúc hoàn tác 09:25 chứ không phải ngay lập tức hay nửa tiếng. Metric alert vẫn giữ tính stateful bất kể cỡ cửa sổ, và đặt <code>15m/15m</code> hoàn toàn hợp lệ."
  },
  {
   "ch": 7,
   "nguon": "azd-7-4-backup-dr",
   "en": "A client wants to harden a Recovery Services vault for Azure VMs against ransomware so that: (1) on-call staff can run backups and restore drills but cannot stop protection and delete backup data; (2) a single compromised admin cannot silently disable soft delete or wipe recovery points; and (3) soft-deleted items are kept for 30 days. Which combination and cost behavior is accurate?",
   "vi": "Một khách hàng muốn gia cố Recovery Services vault sao lưu VM Azure trước ransomware để: (1) nhóm trực chạy được backup và diễn tập khôi phục nhưng không dừng-và-xoá được dữ liệu sao lưu; (2) một tài khoản quản trị bị chiếm không thể âm thầm tắt soft delete hoặc xoá sạch recovery point; và (3) bản đã xoá mềm được giữ 30 ngày. Tổ hợp cấu hình và đặc tính chi phí nào đúng?",
   "pa": [
    [
     "Assign <code>Backup Operator</code>, add Resource Guard (MUA) with a locked immutable vault, and set <code>--soft-delete-duration 30</code> (days past 14 are billed).",
     "Gán <code>Backup Operator</code>, bật Resource Guard (MUA) với immutable vault đã khoá, và đặt <code>--soft-delete-duration 30</code> (ngày vượt 14 bị tính phí)."
    ],
    [
     "Grant <code>Backup Contributor</code> to block deleting backups, lock the immutable vault only on weekends, and keep 30-day soft delete free.",
     "Gán <code>Backup Contributor</code> để chặn xoá backup, chỉ khoá immutable vault cuối tuần rồi mở lại, và giữ soft delete 30 ngày miễn phí."
    ],
    [
     "Grant <code>Backup Reader</code> for restore drills, and rely on soft delete alone since it automatically enforces two-admin approval to disable.",
     "Gán <code>Backup Reader</code> để diễn tập khôi phục, và chỉ cần bật soft delete vì nó tự động bắt hai quản trị viên duyệt mới tắt được."
    ],
    [
     "Migrate the VM backups from the Recovery Services vault to a Backup vault, because only Backup vaults support immutable locking, Resource Guard, and configurable soft-delete durations up to 180 days.",
     "Chuyển sao lưu VM từ Recovery Services vault sang Backup vault, vì chỉ Backup vault mới hỗ trợ khoá bất biến, Resource Guard và cấu hình thời hạn soft delete tới 180 ngày."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Backup Operator</code> permits running backups and restores while blocking stop-and-delete of backup data and policy changes. Resource Guard adds multi-user authorization for critical actions, a locked immutable vault is irreversible, and soft delete is free for the default 14 days while days 15–180 are billed. The <code>Backup Contributor</code> distractor is tempting, but Contributor can still delete backup data (it is only blocked from deleting the vault and assigning roles), and a locked immutable vault cannot be unlocked.",
   "gtVi": "<code>Backup Operator</code> cho phép sao lưu và khôi phục nhưng chặn thao tác dừng-và-xoá dữ liệu sao lưu và sửa chính sách. Resource Guard bổ sung xác nhận nhiều người cho thao tác nhạy cảm, immutable vault khi đã khoá thì không đảo ngược, còn soft delete miễn phí 14 ngày mặc định và tính phí phần vượt 14 ngày (tối đa 180 ngày). Phương án <code>Backup Contributor</code> dễ gây nhầm nhưng vai trò này vẫn xoá được dữ liệu sao lưu, và vault bất biến đã khoá không mở lại được."
  },
  {
   "ch": 8,
   "nguon": "azd-8-1-boards",
   "en": "A developer saves this WIQL query in the Azure Boards web portal, where it returns the expected work items:<pre><code>SELECT [System.Id], [System.Title], [System.State]\nFROM workitems\nWHERE [System.TeamProject] = @Project\n  AND [System.AreaPath] UNDER 'LabFlow\\Booking'\n  AND [System.IterationPath] = @CurrentIteration\n  AND [System.State] &lt;&gt; 'Closed'</code></pre>Later, a project manager opens the same saved query in Excel and also tries adding <code>GROUP BY [System.State]</code> to count items per state. Both fail. Why?",
   "vi": "Một lập trình viên lưu truy vấn WIQL sau trên cổng web Azure Boards và chạy ra đúng kết quả:<pre><code>SELECT [System.Id], [System.Title], [System.State]\nFROM workitems\nWHERE [System.TeamProject] = @Project\n  AND [System.AreaPath] UNDER 'LabFlow\\Booking'\n  AND [System.IterationPath] = @CurrentIteration\n  AND [System.State] &lt;&gt; 'Closed'</code></pre>Sau đó, quản lý dự án mở đúng truy vấn này trong Excel và cũng thử thêm <code>GROUP BY [System.State]</code> để đếm số phiếu theo trạng thái. Cả hai đều lỗi. Vì sao?",
   "pa": [
    [
     "<code>@CurrentIteration</code> works only in the web portal (not Excel or Visual Studio), and WIQL has no <code>GROUP BY</code>—use query charts or dashboard widgets instead.",
     "<code>@CurrentIteration</code> chỉ chạy trên cổng web (không chạy trong Excel hay Visual Studio), còn WIQL không hỗ trợ <code>GROUP BY</code>—phải gom bằng biểu đồ hoặc widget."
    ],
    [
     "Excel rejects the <code>UNDER</code> hierarchy operator (requiring exact <code>=</code> matches on Area Path), and <code>GROUP BY</code> in WIQL is only valid when querying <code>FROM workitemLinks</code> instead of <code>FROM workitems</code>.",
     "Excel từ chối toán tử cây <code>UNDER</code> (bắt dùng dấu <code>=</code> khớp đúng Area Path), còn <code>GROUP BY</code> trong WIQL chỉ chạy được khi truy vấn <code>FROM workitemLinks</code> thay vì <code>FROM workitems</code>."
    ],
    [
     "<code>@Project</code> fails outside the web portal unless hardcoded, and WIQL requires <code>!=</code> instead of <code>&lt;&gt;</code> inside Excel.",
     "<code>@Project</code> lỗi ngoài cổng web nếu không ghi tên cứng, còn WIQL bắt đổi <code>&lt;&gt;</code> thành <code>!=</code> khi chạy trên Excel."
    ],
    [
     "Running sprint queries in Excel requires appending an <code>ASOF @Today</code> clause, and <code>GROUP BY</code> is only unlocked after migrating the project from a system process to an inherited process.",
     "Chạy truy vấn sprint trong Excel bắt buộc phải nối thêm mệnh đề <code>ASOF @Today</code>, còn <code>GROUP BY</code> chỉ mở khoá sau khi chuyển project từ quy trình hệ thống sang quy trình kế thừa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "According to Azure Boards documentation, <code>@CurrentIteration</code> works only in the web portal (not in Visual Studio or Excel), and WIQL has no <code>GROUP BY</code> clause—aggregations and counts are displayed via query charts or dashboard widgets. Both <code>UNDER</code> and <code>&lt;&gt;</code> are standard WIQL operators, and <code>FROM workitemLinks</code> is used for linked/hierarchical queries rather than SQL-style grouping.",
   "gtVi": "Theo tài liệu Azure Boards, <code>@CurrentIteration</code> chỉ hoạt động trên cổng web (không chạy trong Visual Studio hay Excel), còn WIQL không hỗ trợ <code>GROUP BY</code>—muốn đếm gom nhóm phải dùng biểu đồ truy vấn hoặc widget trên dashboard. Cả <code>UNDER</code> lẫn <code>&lt;&gt;</code> đều là toán tử WIQL chuẩn, còn <code>FROM workitemLinks</code> dùng cho truy vấn quan hệ liên kết chứ không mở khoá <code>GROUP BY</code>."
  },
  {
   "ch": 8,
   "nguon": "azd-8-2-repos",
   "en": "A team imports an existing Git repository (<code>legacy-api</code>) from another Git host into Azure Repos. Developers push commits using <code>git commit -m \"#35 Catch null exception\"</code>, the exact convention that auto-links commits in their native Azure Repos repositories. Developers can edit Work Item <code>#35</code>, yet its <b>Development</b> section stays empty. What is the most likely cause and fix?",
   "vi": "Một đội import kho Git có sẵn (<code>legacy-api</code>) từ dịch vụ Git khác sang Azure Repos. Lập trình viên đẩy commit với cú pháp <code>git commit -m \"#35 Catch null exception\"</code>, giống hệt quy ước vẫn tự nối phiếu ở các kho tạo mới trên Azure Repos. Họ có quyền sửa Work Item <code>#35</code>, nhưng mục <b>Development</b> của phiếu vẫn trống. Nguyên nhân khả dĩ nhất và cách sửa là gì?",
   "pa": [
    [
     "Azure DevOps automatically turns off <b>Commit mention linking</b> on imported repositories; re-enable it under Repository Settings for <code>legacy-api</code>.",
     "Azure DevOps tự tắt <b>Commit mention linking</b> khi import kho từ nơi khác; hãy bật lại tuỳ chọn này trong Repository Settings của <code>legacy-api</code>."
    ],
    [
     "Azure Repos requires <code>AB#35</code> in commit messages; plain <code>#35</code> is parsed only inside pull request descriptions.",
     "Azure Repos bắt dùng tiền tố <code>AB#35</code> trong commit; dạng <code>#35</code> ngắn chỉ được nhận diện trong mô tả pull request."
    ],
    [
     "Commit mentions are ignored unless prefixed with a closing keyword such as <code>Fixes #35</code>, because Azure Boards only indexes commits that also request a state transition.",
     "Mã phiếu trong commit bị bỏ qua nếu không đi kèm từ khoá đóng phiếu như <code>Fixes #35</code>, vì Azure Boards chỉ lập chỉ mục những commit có yêu cầu đổi trạng thái."
    ],
    [
     "Automatic <code>#ID</code> parsing stays inactive on any branch until the <b>Check for linked work items</b> branch policy is enabled and enforced on the repository's default branch.",
     "Cơ chế đọc mã <code>#ID</code> tự động luôn ở trạng thái tắt trên mọi nhánh cho tới khi chính sách nhánh <b>Check for linked work items</b> được bật trên nhánh mặc định của kho."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Azure Repos Git, <code>#ID</code> commit linking depends on the repository's <b>Commit mention linking</b> setting, which Azure automatically turns off whenever you import a repository from another source. The <code>AB#35</code> distractor is a common mix-up: <code>AB#ID</code> is for GitHub repositories integrated with Azure Boards, not Azure Repos Git, and <code>Fixes #ID</code> is a separate option for closing work items.",
   "gtVi": "Với Azure Repos Git, việc tự nối commit qua <code>#ID</code> phụ thuộc vào tuỳ chọn <b>Commit mention linking</b> của kho, và Azure tự tắt tuỳ chọn này khi bạn import kho từ nguồn khác. Phương án <code>AB#35</code> là nhầm lẫn phổ biến: <code>AB#ID</code> dành cho kho GitHub nối với Azure Boards chứ không phải Azure Repos Git, còn <code>Fixes #ID</code> là tuỳ chọn riêng để đóng phiếu."
  },
  {
   "ch": 8,
   "nguon": "azd-8-3-quy-trinh",
   "en": "To enforce four-eyes review on the <code>labflow-production</code> environment in Azure Pipelines, an admin configures an Approval check assigned to the Product Owner group. Wanting developers to view deployments without being able to disable or alter the approval gate, the admin assigns the <code>Developers</code> group the <code>User</code> role on <code>labflow-production</code>. Why does an audit flag this as a governance flaw?",
   "vi": "Để giữ nguyên tắc bốn mắt trên environment <code>labflow-production</code> của Azure Pipelines, quản trị viên đặt cổng Approval giao cho nhóm Product Owner. Muốn đội lập trình xem được lịch sử triển khai nhưng không tắt hay sửa được cổng duyệt, quản trị viên gán vai trò <code>User</code> trên <code>labflow-production</code> cho nhóm <code>Developers</code>. Vì sao kiểm toán đánh dấu đây là lỗ hổng quản trị?",
   "pa": [
    [
     "On environments, <code>Creator</code>, <code>Administrator</code>, and <code>User</code> can all manage approvals and checks (only <code>Reader</code> cannot), letting developers disable the gate.",
     "Trên environment, cả <code>Creator</code>, <code>Administrator</code> lẫn <code>User</code> đều sửa được approvals và checks (chỉ <code>Reader</code> không được), nên dev tắt được cổng duyệt."
    ],
    [
     "Only <code>Administrator</code> can edit checks, but the <code>User</code> role lets developers approve their own production deployments even when their accounts are not listed inside the Product Owner approver group.",
     "Chỉ <code>Administrator</code> mới sửa được check, nhưng vai trò <code>User</code> cho phép lập trình viên tự bấm duyệt bản triển khai production dù tài khoản không nằm trong nhóm Product Owner."
    ],
    [
     "Both <code>Reader</code> and <code>User</code> can edit or delete checks; <code>Creator</code> is the only read-only role after creation.",
     "Cả <code>Reader</code> lẫn <code>User</code> đều sửa hoặc xoá được check; <code>Creator</code> mới là vai trò chỉ-đọc duy nhất sau khi tạo."
    ],
    [
     "Environment roles only govern who can delete the environment object itself; granting <code>User</code> automatically elevates the <code>Developers</code> group into <code>Project Administrators</code> across the whole Azure DevOps project.",
     "Vai trò trên environment chỉ chi phối quyền xoá chính environment đó; việc gán <code>User</code> sẽ tự động nâng nhóm <code>Developers</code> lên thành <code>Project Administrators</code> cho cả project Azure DevOps."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Pipelines documentation specifies that <code>Creator</code>, <code>Administrator</code>, and <code>User</code>—unlike <code>Reader</code>—can manage approvals and checks on an environment. Assigning <code>User</code> broadly therefore undermines separation of duties, because members can edit or disable the gate; teams who only need visibility should receive <code>Reader</code>. The second option is tempting because many engineers assume <code>User</code> only permits running or approving pipelines.",
   "gtVi": "Tài liệu Azure Pipelines nêu rõ <code>Creator</code>, <code>Administrator</code> và <code>User</code>—chứ không phải <code>Reader</code>—đều quản lý được approvals và checks trên environment. Gán <code>User</code> rộng rãi vì vậy phá vỡ tách biệt trách nhiệm do thành viên có thể sửa hoặc tắt cổng duyệt; nhóm chỉ cần xem nên nhận <code>Reader</code>. Phương án hai dễ đánh lừa vì nhiều người tưởng <code>User</code> không sửa được check mà chỉ bấm duyệt."
  },
  {
   "ch": 8,
   "nguon": "azd-8-4-wiki-dashboard",
   "en": "A team publishes <code>/docs/wiki</code> from <code>main</code> as an Azure DevOps Code Wiki with this folder layout:<pre><code>docs/wiki/\n├── .order                 (Trang-chu, Operations)\n├── Trang-chu.md\n└── Operations/\n    └── Runbooks/\n        └── API-5xx.md</code></pre>There is no <code>Operations.md</code> and no file directly inside <code>Operations/</code> (only the <code>Runbooks/</code> subfolder). After merging to <code>main</code>, opening <b>Overview &gt; Wiki</b> shows <code>Operations</code> as completely empty. Why, and how should they fix it?",
   "vi": "Một đội xuất bản thư mục <code>/docs/wiki</code> từ nhánh <code>main</code> làm Code Wiki của Azure DevOps với cây thư mục:<pre><code>docs/wiki/\n├── .order                 (Trang-chu, Operations)\n├── Trang-chu.md\n└── Operations/\n    └── Runbooks/\n        └── API-5xx.md</code></pre>Không có tệp <code>Operations.md</code> và không có tệp nào nằm trực tiếp trong <code>Operations/</code> (chỉ có thư mục con <code>Runbooks/</code>). Sau khi gộp vào <code>main</code>, mở <b>Overview &gt; Wiki</b> thấy mục <code>Operations</code> trống hoàn toàn. Vì sao và sửa thế nào?",
   "pa": [
    [
     "A parent folder containing only subfolders and no file of its own renders as empty in Azure Wiki; add <code>Operations/.order</code> or a parent page <code>Operations.md</code>.",
     "Thư mục cha chỉ chứa thư mục con mà không có tệp riêng sẽ hiện trống trên Azure Wiki; hãy thêm <code>Operations/.order</code> hoặc trang cha <code>Operations.md</code>."
    ],
    [
     "Code Wiki indexes only one folder level below <code>--mapped-path</code>, so <code>Runbooks/API-5xx.md</code> must move up into <code>docs/wiki/</code>.",
     "Code Wiki chỉ đọc một tầng thư mục con dưới <code>--mapped-path</code>, nên <code>Runbooks/API-5xx.md</code> phải đưa ra thẳng <code>docs/wiki/</code>."
    ],
    [
     "Code Wiki snapshots are static at creation time, so after merging new subdirectories to <code>main</code> you must run <code>az devops wiki update</code> (or a sync pipeline) before Azure renders the new pages.",
     "Code Wiki chỉ chụp cấu trúc tại thời điểm khởi tạo, nên sau khi gộp thư mục con mới vào <code>main</code> phải chạy <code>az devops wiki update</code> hoặc pipeline đồng bộ thì Azure mới hiển thị trang mới."
    ],
    [
     "Filenames containing hyphens such as <code>API-5xx.md</code> are ignored inside nested Code Wiki directories unless renamed with spaces (<code>API 5xx.md</code>) and listed inside the root <code>.order</code> file.",
     "Tên tệp chứa dấu gạch ngang như <code>API-5xx.md</code> bị bỏ qua trong thư mục con của Code Wiki trừ khi đổi sang khoảng trắng (<code>API 5xx.md</code>) và khai báo lại trong tệp <code>.order</code> gốc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure DevOps Wiki explicitly warns that a parent folder containing only subfolders and no file of its own renders as empty even when subfolders contain Markdown pages; placing a <code>.order</code> file inside it or a sibling parent page fixes the tree. Code Wiki does support nested directories (up to the 235-character path limit), updates automatically when the mapped branch changes, and uses hyphens in filenames to render spaces in titles.",
   "gtVi": "Tài liệu Azure DevOps Wiki cảnh báo rõ: thư mục cha chỉ chứa thư mục con mà không có tệp riêng sẽ hiện trống dù bên dưới có Markdown; thêm tệp <code>.order</code> trong đó hoặc trang cha cùng tên sẽ hiện lại cây trang. Code Wiki hỗ trợ thư mục nhiều tầng (tối đa đường dẫn 235 ký tự), tự cập nhật ngay khi gộp nhánh và dùng dấu gạch ngang thay khoảng trắng trong tên tệp."
  },
  {
   "ch": 9,
   "nguon": "azd-9-1-neu-da-hoc-ci",
   "en": "An Azure Pipelines YAML file contains this trigger block:<pre><code>trigger:\n  branches:\n    include:\n      - main\n      - release/*\n    exclude:\n      - release/old\n  paths:\n    exclude:\n      - docs</code></pre>Three separate commits are pushed: Commit 1 to <code>main</code> changes only <code>docs/README.md</code>; Commit 2 to <code>main</code> changes <code>docs/README.md</code> and <code>src/app.ts</code>; Commit 3 to <code>release/old</code> changes <code>src/app.ts</code>. Which commit(s) trigger a pipeline run?",
   "vi": "Một tệp YAML của Azure Pipelines có khối trigger sau:<pre><code>trigger:\n  branches:\n    include:\n      - main\n      - release/*\n    exclude:\n      - release/old\n  paths:\n    exclude:\n      - docs</code></pre>Ba commit riêng biệt được đẩy lên: Commit 1 lên <code>main</code> chỉ sửa <code>docs/README.md</code>; Commit 2 lên <code>main</code> sửa cả <code>docs/README.md</code> lẫn <code>src/app.ts</code>; Commit 3 lên <code>release/old</code> sửa <code>src/app.ts</code>. Commit nào kích hoạt pipeline chạy?",
   "pa": [
    [
     "Only Commit 2 triggers a run: <code>paths.exclude</code> without <code>include</code> matches everything outside <code>docs</code>, and <code>branches.exclude</code> wins over <code>include</code>.",
     "Chỉ Commit 2 chạy: <code>paths.exclude</code> không có <code>include</code> khớp mọi tệp ngoài <code>docs</code>, còn <code>branches.exclude</code> luôn thắng <code>include</code>."
    ],
    [
     "Commits 2 and 3 both trigger runs, because <code>release/*</code> appears first and matches <code>release/old</code> before <code>exclude</code>.",
     "Cả Commit 2 và 3 đều chạy, vì <code>release/*</code> đứng trước nên khớp <code>release/old</code> trước khi xét <code>exclude</code>."
    ],
    [
     "None of the three commits trigger a run, because omitting <code>paths.include</code> includes nothing by default and Commit 2 still modifies a file under the excluded <code>docs</code> folder.",
     "Không commit nào chạy, vì bỏ trống <code>paths.include</code> đồng nghĩa không chọn đường dẫn nào và Commit 2 vẫn chạm vào một tệp nằm trong thư mục bị loại trừ <code>docs</code>."
    ],
    [
     "Commits 1 and 2 both trigger runs on <code>main</code>, because writing <code>docs</code> without a trailing <code>/*</code> wildcard only excludes a single file literally named <code>docs</code>, not nested files like <code>docs/README.md</code>.",
     "Cả Commit 1 và Commit 2 trên <code>main</code> đều chạy, vì ghi <code>docs</code> thiếu hậu tố <code>/*</code> chỉ loại trừ tệp đơn tên <code>docs</code> chứ không loại trừ tệp con <code>docs/README.md</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Azure Pipelines, <code>paths.exclude</code> without <code>include</code> behaves like including everything except the excluded folder (bare <code>docs</code> matches nested files such as <code>docs/README.md</code>), and a commit triggers whenever at least one changed file falls outside excluded paths—so Commit 1 is skipped while Commit 2 runs. For branches, <code>exclude</code> always wins over <code>include</code>, so Commit 3 on <code>release/old</code> does not run.",
   "gtVi": "Trong Azure Pipelines, <code>paths.exclude</code> không kèm <code>include</code> có nghĩa là lấy tất cả trừ thư mục bị loại (ghi <code>docs</code> vẫn khớp tệp con như <code>docs/README.md</code>), và chỉ cần ít nhất một tệp trong commit nằm ngoài vùng loại trừ là pipeline chạy—nên Commit 1 bỏ qua còn Commit 2 chạy. Ở mục nhánh, <code>exclude</code> luôn thắng <code>include</code> nên Commit 3 trên <code>release/old</code> không chạy."
  },
  {
   "ch": 9,
   "nguon": "azd-9-2-yaml",
   "en": "A CI pipeline running on feature branches includes this step:<pre><code>- script: echo \"Building branch $(Build.SourceBranchName)\"\n  displayName: Log branch</code></pre>During a security review, an engineer demonstrates that pushing a valid Git branch named <code>x\";touch${IFS}pwn;echo\"</code> executes <code>touch pwn</code> on the build agent. Why does this happen, and what is the safe fix?",
   "vi": "Một pipeline CI chạy trên các nhánh tính năng có bước sau:<pre><code>- script: echo \"Building branch $(Build.SourceBranchName)\"\n  displayName: Log branch</code></pre>Khi rà soát bảo mật, một kỹ sư chứng minh rằng đẩy một nhánh Git hợp lệ tên <code>x\";touch${IFS}pwn;echo\"</code> sẽ chạy thật lệnh <code>touch pwn</code> trên build agent. Vì sao lỗi này xảy ra và cách sửa an toàn là gì?",
   "pa": [
    [
     "Macro <code>$(...)</code> performs raw text substitution before Bash parses the script; pass the value via <code>env:</code> (e.g., <code>BRANCH: $(Build.SourceBranchName)</code>) and reference <code>\"$BRANCH\"</code>, or read <code>\"$BUILD_SOURCEBRANCHNAME\"</code>.",
     "Macro <code>$(...)</code> thay chữ thô trước khi Bash phân tích script; hãy truyền qua <code>env:</code> (ví dụ <code>BRANCH: $(Build.SourceBranchName)</code>) rồi đọc <code>\"$BRANCH\"</code>, hoặc dùng sẵn <code>\"$BUILD_SOURCEBRANCHNAME\"</code>."
    ],
    [
     "Runtime macros are unescaped in shell steps; replace <code>$(Build.SourceBranchName)</code> with compile-time <code>${{ variables['Build.SourceBranchName'] }}</code> so Azure Pipelines escapes quotes and semicolons before execution.",
     "Macro lúc chạy không được thoát ký tự đặc biệt; hãy đổi <code>$(Build.SourceBranchName)</code> sang biểu thức biên dịch <code>${{ variables['Build.SourceBranchName'] }}</code> để Azure Pipelines tự thoát dấu ngoặc và chấm phẩy."
    ],
    [
     "The cross-platform <code>script:</code> keyword runs without shell quoting safeguards; switch the step to <code>bash:</code> so Bash treats macro expansions inside double quotes strictly as literal text.",
     "Từ khoá đa nền tảng <code>script:</code> thiếu cơ chế bảo vệ chuỗi; hãy đổi bước sang <code>bash:</code> để Bash luôn coi mọi macro mở rộng bên trong dấu ngoặc kép là văn bản thuần."
    ],
    [
     "Double quotes inside YAML let Bash interpret the branch name; wrap the entire command in YAML single quotes (<code>script: 'echo \"$(Build.SourceBranchName)\"'</code>) to stop Azure Pipelines from substituting the macro.",
     "Dấu ngoặc kép trong YAML khiến Bash diễn giải tên nhánh; chỉ cần bọc cả lệnh bằng ngoặc đơn YAML (<code>script: 'echo \"$(Build.SourceBranchName)\"'</code>) để Azure Pipelines không thay macro nữa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Pipelines replaces <code>$(Build.SourceBranchName)</code> as raw text before Bash ever sees the script, so quotes and semicolons in the branch name break out of the string and inject commands. Passing untrusted values through an environment variable (<code>env:</code> or the built-in <code>$BUILD_SOURCEBRANCHNAME</code>) keeps them strictly as data inside Bash. Switching to <code>${{ }}</code> or <code>bash:</code> fails for the same reason: text substitution still happens before shell parsing.",
   "gtVi": "Azure Pipelines thay thế <code>$(Build.SourceBranchName)</code> bằng văn bản thô trước khi Bash phân tích lệnh, nên dấu ngoặc kép và dấu chấm phẩy trong tên nhánh thoát khỏi chuỗi và chèn lệnh tuỳ ý. Truyền giá trị không tin cậy qua biến môi trường (<code>env:</code> hoặc biến có sẵn <code>$BUILD_SOURCEBRANCHNAME</code>) giữ nó thuần là dữ liệu trong Bash. Đổi sang <code>${{ }}</code> hay <code>bash:</code> vẫn dính lỗi vì việc thay chữ thô diễn ra trước khi shell chạy."
  },
  {
   "ch": 9,
   "nguon": "azd-9-3-agent",
   "en": "Your team wants a pipeline job to run <code>npx prisma migrate deploy</code> against a PostgreSQL Flexible Server reachable only via a private IP inside an Azure VNet. A network reviewer objects to placing a self-hosted Linux agent VM inside the private subnet, claiming it requires a public IP and an inbound TCP 443 NSG rule so <code>dev.azure.com</code> can push jobs to the VM. How should you respond?",
   "vi": "Đội bạn cần một job pipeline chạy <code>npx prisma migrate deploy</code> tới PostgreSQL Flexible Server chỉ có IP riêng trong một Azure VNet. Người duyệt mạng phản đối đặt VM agent Linux tự host trong subnet riêng vì cho rằng phải gắn IP công cộng và mở cổng vào TCP 443 trên NSG để <code>dev.azure.com</code> đẩy việc xuống VM. Bạn trả lời thế nào cho đúng?",
   "pa": [
    [
     "Neither a public IP nor inbound ports are required: self-hosted agents poll Azure DevOps over outbound HTTPS, so only narrow outbound rules are needed.",
     "Không cần IP công cộng hay mở cổng vào: agent tự host chủ động gọi HTTPS đi ra để hỏi Azure DevOps nhận việc, nên chỉ cần luật chiều ra hẹp."
    ],
    [
     "Skip self-hosted agents and connect a Microsoft-hosted agent (<code>ubuntu-24.04</code>) to the private VNet via VPN Gateway or ExpressRoute.",
     "Không cần dựng agent tự host mà nối thẳng Microsoft-hosted agent (<code>ubuntu-24.04</code>) vào VNet riêng qua VPN Gateway hay ExpressRoute."
    ],
    [
     "Inbound TCP 443 is needed only during initial <code>./config.sh</code> registration; once the PAT is exchanged, you can block both inbound and outbound HTTPS on the subnet while the agent still runs jobs.",
     "Chỉ cần mở cổng vào TCP 443 lúc chạy <code>./config.sh</code> đăng ký lần đầu; sau khi trao đổi PAT xong có thể khoá cả HTTPS chiều vào lẫn chiều ra trên subnet mà agent vẫn nhận việc."
    ],
    [
     "Inbound TCP 443 is required by default unless you install the agent service as <code>root</code> with <code>sudo ./svc.sh install root</code> so it can open a privileged reverse tunnel to Azure DevOps.",
     "Mặc định bắt buộc mở cổng vào TCP 443 trừ khi cài dịch vụ agent chạy dưới quyền <code>root</code> bằng <code>sudo ./svc.sh install root</code> để nó tự mở đường hầm ngược tới Azure DevOps."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A self-hosted Azure Pipelines agent always initiates outbound HTTPS connections to Azure DevOps and Microsoft Entra endpoints to poll for jobs and report logs—no inbound ports or public IP are required, which is why it works cleanly behind a firewall inside a private subnet. Microsoft-hosted agents cannot connect over VPN or ExpressRoute to private networks, and the agent service should never run as <code>root</code>.",
   "gtVi": "Agent tự host của Azure Pipelines luôn chủ động gọi kết nối HTTPS đi ra tới Azure DevOps và Entra để hỏi việc và trả log—không cần mở cổng vào hay gắn IP công cộng, nhờ đó đặt được trong subnet riêng sau tường lửa. Microsoft-hosted agent không nối được VPN/ExpressRoute vào mạng nội bộ, còn dịch vụ agent tuyệt đối không chạy bằng quyền <code>root</code>."
  },
  {
   "ch": 9,
   "nguon": "azd-9-5-environment",
   "en": "A team converts a regular <code>job:</code> into a <code>deployment:</code> job to attach environment checks:<pre><code>- deployment: deploy_staging\n  environment: labflow-staging\n  strategy:\n    runOnce:\n      preDeploy:\n        steps:\n          - script: bash scripts/check-config.sh\n          - script: ls -la $(Pipeline.Workspace)/drop/labflow.zip\n      deploy:\n        steps:\n          - task: AzureWebApp@1\n            inputs:\n              package: $(Pipeline.Workspace)/drop/labflow.zip</code></pre>In <code>preDeploy</code>, the first step fails with <code>No such file or directory</code>; when the team temporarily comments it out and re-runs, the second step also fails with <code>No such file or directory</code>, even though the <code>Build</code> stage published the <code>drop</code> artifact. Why?",
   "vi": "Một đội đổi một <code>job:</code> thường sang <code>deployment:</code> job để gắn check của environment:<pre><code>- deployment: deploy_staging\n  environment: labflow-staging\n  strategy:\n    runOnce:\n      preDeploy:\n        steps:\n          - script: bash scripts/check-config.sh\n          - script: ls -la $(Pipeline.Workspace)/drop/labflow.zip\n      deploy:\n        steps:\n          - task: AzureWebApp@1\n            inputs:\n              package: $(Pipeline.Workspace)/drop/labflow.zip</code></pre>Trong <code>preDeploy</code>, bước đầu lỗi <code>No such file or directory</code>; khi đội tạm chú thích bỏ bước đầu rồi chạy lại, bước thứ hai cũng lỗi <code>No such file or directory</code>, dù stage <code>Build</code> đã publish artifact <code>drop</code>. Vì sao?",
   "pa": [
    [
     "A <code>deployment</code> job does not auto-checkout the repository (it needs an explicit <code>- checkout: self</code>) and only auto-injects artifact download into the <code>deploy</code> hook, not <code>preDeploy</code>.",
     "<code>deployment</code> job không tự clone kho mã nguồn (phải thêm tường minh <code>- checkout: self</code>) và chỉ tự chèn bước tải artifact ở hook <code>deploy</code> chứ không ở <code>preDeploy</code>."
    ],
    [
     "The <code>preDeploy</code> hook executes on a separate temporary agent pool from <code>deploy</code>, so workspace directories and downloaded artifacts can never be inspected inside <code>preDeploy</code>.",
     "Hook <code>preDeploy</code> chạy trên một agent pool tạm tách biệt với <code>deploy</code>, nên thư mục workspace và artifact đã tải không bao giờ nhìn thấy được trong <code>preDeploy</code>."
    ],
    [
     "Deployment jobs never auto-download artifacts in any lifecycle hook, so even the <code>deploy</code> hook will fail unless you explicitly add <code>- download: current</code> right before <code>AzureWebApp@1</code>.",
     "Deployment job không bao giờ tự tải artifact ở bất kỳ hook nào, nên ngay cả hook <code>deploy</code> cũng sẽ lỗi nếu không khai báo tường minh <code>- download: current</code> trước <code>AzureWebApp@1</code>."
    ],
    [
     "Using <code>strategy: runOnce</code> disables the <code>preDeploy</code> hook whenever the target environment contains no registered VirtualMachine or Kubernetes resources, leaving the working directory empty.",
     "Dùng <code>strategy: runOnce</code> sẽ bỏ qua khởi tạo cho hook <code>preDeploy</code> mỗi khi environment đích không đăng ký tài nguyên VirtualMachine hay Kubernetes, làm thư mục làm việc rỗng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike normal jobs, Azure Pipelines <code>deployment</code> jobs do not automatically check out source code—so <code>scripts/check-config.sh</code> is missing until you add <code>- checkout: self</code>—and the implicit artifact download is injected only in the <code>deploy</code> hook, not in <code>preDeploy</code>. If <code>preDeploy</code> needs the artifact, add an explicit <code>- download: current</code> step there. The third distractor is close, but wrong about the <code>deploy</code> hook itself.",
   "gtVi": "Khác với job thường, <code>deployment</code> job không tự checkout kho mã nguồn—nên thiếu <code>scripts/check-config.sh</code> nếu không viết <code>- checkout: self</code>—và bước tải artifact tự động chỉ được chèn vào hook <code>deploy</code> chứ không vào <code>preDeploy</code>. Muốn đọc artifact ở <code>preDeploy</code> phải tự thêm <code>- download: current</code>. Phương án ba dễ gây nhầm nhưng sai ở chỗ hook <code>deploy</code> vốn vẫn tự tải artifact."
  },
  {
   "ch": 9,
   "nguon": "azd-9-6-artifacts",
   "en": "A pipeline builds and publishes an internal npm package to a project-scoped Azure Artifacts feed <code>labflow-libs</code>:<pre><code>steps:\n  - task: npmAuthenticate@0\n    inputs:\n      workingFile: .npmrc\n  - script: npm ci\n  - script: npm test\n  - script: npm version 1.2.0-ci.$(Build.BuildId) --no-git-tag-version\n  - script: npm publish</code></pre><code>npmAuthenticate@0</code> and <code>npm ci</code> succeed (and save upstream copies into <code>labflow-libs</code>), but <code>npm publish</code> returns HTTP 403. What is the root cause and proper fix?",
   "vi": "Một pipeline build và đẩy gói npm nội bộ lên feed Azure Artifacts phạm vi project tên <code>labflow-libs</code>:<pre><code>steps:\n  - task: npmAuthenticate@0\n    inputs:\n      workingFile: .npmrc\n  - script: npm ci\n  - script: npm test\n  - script: npm version 1.2.0-ci.$(Build.BuildId) --no-git-tag-version\n  - script: npm publish</code></pre><code>npmAuthenticate@0</code> và <code>npm ci</code> chạy xanh (và đã lưu bản sao upstream vào <code>labflow-libs</code>), nhưng <code>npm publish</code> trả về HTTP 403. Nguyên nhân và cách sửa đúng là gì?",
   "pa": [
    [
     "Build Service defaults to <code>Collaborator</code> (restore and cache upstream only); have a Feed Owner grant it <code>Feed Publisher (Contributor)</code>.",
     "Build Service mặc định chỉ là <code>Collaborator</code> (chỉ restore và lưu bản sao upstream); hãy nhờ Feed Owner gán <code>Feed Publisher (Contributor)</code>."
    ],
    [
     "<code>npmAuthenticate@0</code> only issues read-only tokens for <code>npm ci</code>; to publish from CI you must encode a developer's personal access token in base64 and commit it inside the repository's <code>.npmrc</code>.",
     "<code>npmAuthenticate@0</code> chỉ cấp token chỉ-đọc cho <code>npm ci</code>; muốn publish từ CI phải mã hoá base64 một PAT cá nhân của lập trình viên rồi đưa vào tệp <code>.npmrc</code> của kho mã."
    ],
    [
     "Grant <code>Feed Owner</code> to Build Service so CI can publish packages and automatically overwrite existing versions on re-runs.",
     "Cấp <code>Feed Owner</code> cho Build Service để CI vừa publish được gói vừa tự ghi đè lại phiên bản cũ khi chạy lại pipeline."
    ],
    [
     "Move <code>npmAuthenticate@0</code> so it runs right before <code>npm publish</code> instead of before <code>npm ci</code>, and set <code>always-auth=false</code> in <code>.npmrc</code> so the publish token is not consumed during install.",
     "Dời <code>npmAuthenticate@0</code> xuống ngay trước <code>npm publish</code> thay vì đặt trước <code>npm ci</code>, và đặt <code>always-auth=false</code> trong <code>.npmrc</code> để token publish không bị dùng hết lúc cài gói."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, the project Build Service identity gets <code>Feed and Upstream Reader (Collaborator)</code> on a feed, which explains why <code>npm ci</code> and upstream caching succeeded while <code>npm publish</code> hit 403. The least-privilege fix is granting <code>Feed Publisher (Contributor)</code> to the Build Service identity. Granting <code>Feed Owner</code> is overprivileged (and package versions remain immutable anyway), while putting a personal PAT in <code>.npmrc</code> leaks credentials.",
   "gtVi": "Mặc định danh tính Build Service của project chỉ có vai trò <code>Feed and Upstream Reader (Collaborator)</code> trên feed, nên <code>npm ci</code> và lưu bản sao upstream chạy được còn <code>npm publish</code> bị 403. Cách sửa đúng theo đặc quyền tối thiểu là Feed Owner gán <code>Feed Publisher (Contributor)</code> cho Build Service. Cấp <code>Feed Owner</code> là quá rộng (và số phiên bản gói vốn bất biến không ghi đè được), còn nhét PAT vào <code>.npmrc</code> làm lộ bí mật."
  },
  {
   "ch": 10,
   "nguon": "azd-10-1-bicep",
   "en": "A team deploys infrastructure with Bicep into a resource group shared with another squad's resources. They want two safeguards: (1) automatically delete resources that their own team removes from <code>main.bicep</code> without touching the other squad's resources, and (2) block engineers from manually editing or deleting the managed resources in the Azure Portal. Which Azure feature and flags meet both goals?",
   "vi": "Một đội triển khai hạ tầng bằng Bicep vào resource group có tài nguyên dùng chung với nhóm khác. Họ muốn hai lớp bảo vệ: (1) tự động xoá các tài nguyên mà chính đội mình gỡ khỏi <code>main.bicep</code> mà không đụng vào tài nguyên của nhóm kia, và (2) chặn kỹ sư sửa tay hoặc xoá nhầm các tài nguyên do họ quản lý trên Azure Portal. Tính năng và cặp cờ nào đáp ứng cả hai yêu cầu?",
   "pa": [
    [
     "Deploy with an Azure Deployment Stack (<code>az stack group create</code>) using <code>--action-on-unmanage deleteResources</code> (or <code>deleteAll</code>) and <code>--deny-settings-mode denyWriteAndDelete</code>.",
     "Triển khai bằng Azure Deployment Stack (<code>az stack group create</code>) với <code>--action-on-unmanage deleteResources</code> (hoặc <code>deleteAll</code>) và <code>--deny-settings-mode denyWriteAndDelete</code>."
    ],
    [
     "Deploy with <code>az deployment group create --mode Complete</code> so removed resources are cleaned up automatically, and add a <code>CanNotDelete</code> resource lock on the resource group to stop portal edits.",
     "Triển khai bằng <code>az deployment group create --mode Complete</code> để tự dọn tài nguyên bị gỡ, kèm một khoá <code>CanNotDelete</code> trên resource group để chặn chỉnh sửa trên portal."
    ],
    [
     "Deploy with <code>az deployment group create --mode Incremental --rollback-on-error</code>, which tracks removed template resources and locks managed properties against manual changes in the portal.",
     "Triển khai bằng <code>az deployment group create --mode Incremental --rollback-on-error</code>, vì cờ này vừa theo dõi tài nguyên bị gỡ khỏi mẫu vừa khoá thuộc tính trước thao tác sửa tay trên portal."
    ],
    [
     "Run <code>az deployment group what-if --validation-level ProviderNoRbac</code> in CI and add <code>@allowed</code> decorators on every Bicep parameter so unmanaged resources are pruned on each deploy.",
     "Chạy <code>az deployment group what-if --validation-level ProviderNoRbac</code> trong CI kèm decorator <code>@allowed</code> trên mọi tham số Bicep để tự dọn tài nguyên không còn trong mẫu mỗi lần chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Deployment Stacks are Microsoft's recommended replacement for <code>--mode Complete</code>: a stack tracks only the resources it manages, applies <code>--action-on-unmanage</code> (<code>detachAll</code>, <code>deleteResources</code>, or <code>deleteAll</code>) when items leave the template, and enforces <code>--deny-settings-mode</code> (<code>denyDelete</code> or <code>denyWriteAndDelete</code>) against out-of-band changes. By contrast, <code>--mode Complete</code> deletes unrelated resources in the shared resource group, and a <code>CanNotDelete</code> lock does not block portal writes.",
   "gtVi": "Azure Deployment Stack là cơ chế Microsoft khuyên thay cho <code>--mode Complete</code>: stack chỉ theo dõi đúng tập tài nguyên nó quản lý, áp dụng <code>--action-on-unmanage</code> khi gỡ tài nguyên khỏi mẫu và dùng <code>--deny-settings-mode</code> (<code>denyDelete</code> hoặc <code>denyWriteAndDelete</code>) để chặn sửa/xoá ngoài luồng. Ngược lại, <code>--mode Complete</code> xoá luôn tài nguyên của nhóm khác trong cùng nhóm, còn khoá <code>CanNotDelete</code> không chặn thao tác ghi trên portal."
  },
  {
   "ch": 10,
   "nguon": "azd-10-2-terraform-azurerm",
   "en": "To separate <code>dev</code> and <code>prod</code> remote state in one Terraform codebase, a developer writes this block in <code>versions.tf</code>:<pre><code>terraform {\n  backend \"azurerm\" {\n    resource_group_name  = \"rg-tfstate\"\n    storage_account_name = \"sttfstate1234\"\n    container_name       = \"tfstate\"\n    key                  = \"labflow/${var.environment}/terraform.tfstate\"\n    use_azuread_auth     = true\n  }\n}</code></pre>What happens when they run <code>terraform init</code>, and what is the standard pattern?",
   "vi": "Để tách state từ xa giữa <code>dev</code> và <code>prod</code> trong cùng một mã nguồn Terraform, một lập trình viên viết khối sau trong <code>versions.tf</code>:<pre><code>terraform {\n  backend \"azurerm\" {\n    resource_group_name  = \"rg-tfstate\"\n    storage_account_name = \"sttfstate1234\"\n    container_name       = \"tfstate\"\n    key                  = \"labflow/${var.environment}/terraform.tfstate\"\n    use_azuread_auth     = true\n  }\n}</code></pre>Chuyện gì xảy ra khi chạy <code>terraform init</code>, và cách làm chuẩn là gì?",
   "pa": [
    [
     "<code>backend</code> blocks reject <code>var.*</code>; use partial configuration in <code>versions.tf</code> and pass a separate <code>-backend-config=backend-&lt;env&gt;.hcl</code> with its own <code>key</code>.",
     "Khối <code>backend</code> cấm dùng <code>var.*</code>; hãy dùng partial configuration và truyền tệp <code>-backend-config=backend-&lt;env&gt;.hcl</code> mang <code>key</code> riêng cho từng môi trường."
    ],
    [
     "The block works as written as long as you supply <code>-var \"environment=dev\"</code> to <code>terraform init</code>, because Terraform evaluates input variables before initializing the Azure Blob backend.",
     "Khối này chạy bình thường miễn là bạn truyền thêm <code>-var \"environment=dev\"</code> vào lệnh <code>terraform init</code>, vì Terraform tính giá trị biến đầu vào trước khi khởi tạo backend Blob."
    ],
    [
     "Remove <code>${var.environment}</code> and keep one shared <code>key = \"terraform.tfstate\"</code> for both <code>dev</code> and <code>prod</code>, since Azure Blob Storage lease locking stops one environment from overwriting another's state.",
     "Bỏ <code>${var.environment}</code> và dùng chung một <code>key = \"terraform.tfstate\"</code> cho cả <code>dev</code> lẫn <code>prod</code>, vì cơ chế khoá lease của Azure Blob Storage sẽ ngăn môi trường này ghi đè state của môi trường kia."
    ],
    [
     "Move the <code>backend \"azurerm\"</code> block inside <code>provider \"azurerm\"</code> so it can legally interpolate <code>var.environment</code> and reuse the provider's <code>subscription_id</code> automatically.",
     "Chuyển khối <code>backend \"azurerm\"</code> vào bên trong <code>provider \"azurerm\"</code> để được phép nội suy <code>var.environment</code> và tự động dùng lại <code>subscription_id</code> của provider."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Terraform's <code>backend</code> block cannot reference input variables (<code>var.*</code>), so <code>terraform init</code> fails with a configuration error. The standard fix is partial configuration with one <code>backend-&lt;env&gt;.hcl</code> file and distinct <code>key</code> path per environment. Sharing one <code>key</code> is dangerous because Azure Blob lease locking only prevents simultaneous writes—it never prevents sequential runs for different environments from overwriting each other's state.",
   "gtVi": "Khối <code>backend</code> trong Terraform không được phép tham chiếu biến đầu vào (<code>var.*</code>) nên <code>terraform init</code> báo lỗi cấu hình ngay. Cách làm chuẩn là partial configuration với mỗi môi trường một tệp <code>backend-&lt;env&gt;.hcl</code> và một <code>key</code> riêng. Dùng chung một <code>key</code> rất nguy hiểm vì khoá lease của Blob Storage chỉ chặn hai lệnh ghi đồng thời, chứ không ngăn hai môi trường chạy nối tiếp ghi đè state của nhau."
  },
  {
   "ch": 10,
   "nguon": "azd-10-3-pipeline-iac",
   "en": "In the <code>Plan</code> stage of an Azure Pipelines YAML for Terraform, a developer simplifies the script by removing the <code>if/else</code> wrapper around <code>terraform plan</code>:<pre><code>set -euo pipefail\nsource \"$SCRIPTS_DIR/arm-env.sh\"\ncd \"$TF_DIR\"\nterraform init -input=false -backend-config=backend.hcl\nterraform plan -input=false -detailed-exitcode -out=tfplan -var \"suffix=$SUFFIX\"\necho \"##vso[task.setvariable variable=hasChanges;isOutput=true]true\"</code></pre>They open a PR that adds a tag to <code>azurerm_storage_account</code>. What happens when this step runs?",
   "vi": "Ở stage <code>Plan</code> của pipeline Terraform trên Azure Pipelines, một lập trình viên rút gọn script bằng cách bỏ khối <code>if/else</code> bọc quanh <code>terraform plan</code>:<pre><code>set -euo pipefail\nsource \"$SCRIPTS_DIR/arm-env.sh\"\ncd \"$TF_DIR\"\nterraform init -input=false -backend-config=backend.hcl\nterraform plan -input=false -detailed-exitcode -out=tfplan -var \"suffix=$SUFFIX\"\necho \"##vso[task.setvariable variable=hasChanges;isOutput=true]true\"</code></pre>Họ mở PR thêm một tag lên <code>azurerm_storage_account</code>. Chuyện gì xảy ra khi bước này chạy?",
   "pa": [
    [
     "The step aborts on <code>terraform plan</code> before setting <code>hasChanges</code>, because <code>-detailed-exitcode</code> returns <code>2</code> on changes and <code>set -e</code> exits on non-zero.",
     "Bước dừng lỗi ngay ở <code>terraform plan</code> trước khi gán <code>hasChanges</code>, vì <code>-detailed-exitcode</code> trả mã <code>2</code> khi có thay đổi còn <code>set -e</code> ngắt mọi mã khác 0."
    ],
    [
     "The step exits with status <code>0</code> and sets <code>hasChanges=true</code>, because writing the plan cleanly to <code>-out=tfplan</code> always overrides <code>-detailed-exitcode</code> and returns success.",
     "Bước này thoát với mã <code>0</code> và đặt <code>hasChanges=true</code>, vì khi ghi bản kế hoạch thành công ra <code>-out=tfplan</code> thì Terraform luôn ghi đè <code>-detailed-exitcode</code> và trả về mã thành công."
    ],
    [
     "<code>terraform plan</code> exits <code>1</code> because HashiCorp forbids combining <code>-detailed-exitcode</code> with <code>-out=tfplan</code>.",
     "<code>terraform plan</code> lỗi mã <code>1</code> vì HashiCorp cấm dùng chung <code>-detailed-exitcode</code> với <code>-out=tfplan</code>."
    ],
    [
     "The <code>Plan</code> stage succeeds and only the downstream <code>Apply</code> stage is skipped, because Bash under <code>set -euo pipefail</code> treats exit codes <code>0</code> and <code>2</code> as non-fatal warnings.",
     "Stage <code>Plan</code> vẫn xanh và chỉ có stage <code>Apply</code> phía sau bị bỏ qua, vì Bash ở chế độ <code>set -euo pipefail</code> coi cả mã thoát <code>0</code> lẫn <code>2</code> là cảnh báo không dừng script."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>-detailed-exitcode</code>, <code>terraform plan</code> returns <code>0</code> for no changes, <code>1</code> for an error, and <code>2</code> when changes are present. Under <code>set -euo pipefail</code>, exit code <code>2</code> terminates the script immediately before <code>hasChanges</code> is set or artifacts are published; you must capture the exit code explicitly (e.g., inside an <code>if ...; then code=0; else code=$?; fi</code> block). Combining <code>-detailed-exitcode</code> with <code>-out=tfplan</code> is valid and standard.",
   "gtVi": "Với cờ <code>-detailed-exitcode</code>, <code>terraform plan</code> trả mã <code>0</code> khi không đổi, <code>1</code> khi lỗi và <code>2</code> khi có thay đổi. Dưới <code>set -euo pipefail</code>, mã <code>2</code> làm script dừng lỗi ngay trước khi kịp gán <code>hasChanges</code> hay publish artifact; cần bắt mã thoát tường minh bằng khối <code>if ...; then code=0; else code=$?; fi</code>. Kết hợp <code>-detailed-exitcode</code> với <code>-out=tfplan</code> là cú pháp hoàn toàn hợp lệ."
  },
  {
   "ch": 10,
   "nguon": "azd-10-3-pipeline-iac",
   "en": "To isolate permissions in a Terraform pipeline, a team creates a dedicated service connection <code>sc-labflow-plan</code> for the <code>Plan</code> stage and assigns its managed identity <code>Reader</code> on <code>rg-labflow-dev</code> plus <code>Storage Blob Data Reader</code> on the remote state container <code>tfstate</code> (with <code>use_azuread_auth = true</code>). On the first PR, <code>terraform plan</code> fails with a 403 error accessing the state blob. Why?",
   "vi": "Để tách quyền trong pipeline Terraform, một đội tạo service connection riêng <code>sc-labflow-plan</code> cho stage <code>Plan</code> và gán cho managed identity của nó quyền <code>Reader</code> trên <code>rg-labflow-dev</code> cùng <code>Storage Blob Data Reader</code> trên container state từ xa <code>tfstate</code> (bật <code>use_azuread_auth = true</code>). Ở PR đầu tiên, <code>terraform plan</code> gặp lỗi 403 khi truy cập blob state. Vì sao?",
   "pa": [
    [
     "Even though <code>terraform plan</code> does not modify resources in <code>rg-labflow-dev</code>, it acquires a blob lease lock on the state file, which requires <code>Storage Blob Data Contributor</code> on container <code>tfstate</code>.",
     "Dù <code>terraform plan</code> không sửa tài nguyên trong <code>rg-labflow-dev</code>, nó vẫn lấy khoá lease trên blob state, nên cần quyền <code>Storage Blob Data Contributor</code> trên container <code>tfstate</code>."
    ],
    [
     "<code>terraform plan</code> cannot read live resource properties with only <code>Reader</code> on <code>rg-labflow-dev</code>; it requires <code>Contributor</code> on the target resource group before it can compute a diff.",
     "<code>terraform plan</code> không đọc đủ thuộc tính tài nguyên hiện tại nếu chỉ có <code>Reader</code> trên <code>rg-labflow-dev</code>; cần nâng lên <code>Contributor</code> trên resource group đích thì mới tính được diff."
    ],
    [
     "<code>terraform plan -out=tfplan</code> uploads the binary <code>tfplan</code> artifact directly into the <code>tfstate</code> container alongside <code>terraform.tfstate</code>, which fails when the container role is read-only.",
     "Lệnh <code>terraform plan -out=tfplan</code> đẩy luôn tệp nhị phân <code>tfplan</code> lên container <code>tfstate</code> cạnh <code>terraform.tfstate</code>, nên bị chặn khi quyền trên container chỉ là đọc."
    ],
    [
     "Using <code>use_azuread_auth = true</code> requires the management-plane <code>Owner</code> role on the state storage account because <code>Storage Blob Data</code> roles do not work with OIDC service connections.",
     "Bật <code>use_azuread_auth = true</code> bắt buộc phải có vai trò mặt phẳng quản lý <code>Owner</code> trên storage account vì các vai trò <code>Storage Blob Data</code> không hoạt động với service connection OIDC."
    ]
   ],
   "so_dung": 1,
   "gtEn": "During <code>terraform plan</code>, Terraform acquires a remote state lock by taking an Azure Blob lease on the state file, which is a write operation requiring <code>Storage Blob Data Contributor</code> on the <code>tfstate</code> container (running <code>-lock=false</code> avoids the write but gives up state locking). Target resource inspection only needs <code>Reader</code> on <code>rg-labflow-dev</code>, and <code>-out=tfplan</code> writes locally on the pipeline agent rather than into the state container.",
   "gtVi": "Khi chạy <code>terraform plan</code>, Terraform lấy khoá state bằng cách tạo lease trên blob state—một thao tác ghi đòi hỏi <code>Storage Blob Data Contributor</code> trên container <code>tfstate</code> (truyền <code>-lock=false</code> thì chỉ cần đọc nhưng mất khoá). Phần đọc trạng thái hạ tầng trong <code>rg-labflow-dev</code> chỉ cần <code>Reader</code>, còn <code>-out=tfplan</code> ghi tệp cục bộ trên agent chứ không ghi vào container state."
  },
  {
   "ch": 11,
   "nguon": "azd-11-1-chung-chi",
   "en": "A third-year student finished Chapters 1–10 (using <code>az</code> CLI and Bicep), just started an OJT placement on a real Azure project, and plans to prepare for <b>AZ-104</b> without using leaked dumps. Which study plan accurately matches AZ-104's scope and official preparation workflow?",
   "vi": "Một sinh viên năm ba học xong Chương 1–10 (dùng <code>az</code> CLI và Bicep), vừa vào kỳ OJT trên một dự án Azure thật và dự định ôn thi <b>AZ-104</b> không dùng đề lộ. Kế hoạch ôn nào khớp đúng phạm vi AZ-104 và quy trình chuẩn?",
   "pa": [
    [
     "Follow the official AZ-104 study guide (re-checking its \"as of\" date), use free Microsoft Learn paths and practice tests first, and self-study gaps like PowerShell.",
     "Bám study guide chính thức của AZ-104 (kiểm lại ngày \"as of\"), học Microsoft Learn và bài thi thử miễn phí trước, rồi tự bổ sung phần thiếu như PowerShell."
    ],
    [
     "Skip PowerShell and VM administration because AZ-104 is a developer exam focused on Node.js SDKs and Bicep modules where the <code>az</code> CLI commands from Chapters 1–10 cover 100% of tested objectives.",
     "Bỏ qua PowerShell và quản trị VM vì AZ-104 là kỳ thi dành cho lập trình viên tập trung vào SDK Node.js và module Bicep, nơi các lệnh <code>az</code> CLI từ Chương 1–10 đã phủ 100% mục tiêu đề thi."
    ],
    [
     "Pass AZ-900 first because Microsoft requires it before AZ-104, and budget a single fixed global exam fee regardless of country.",
     "Thi đậu AZ-900 trước vì Microsoft bắt buộc có nó mới được thi AZ-104, và dự trù theo một mức lệ phí cố định toàn cầu."
    ],
    [
     "Record the study guide's \"as of\" date once at the start of the semester and lock your study notes to it, since Microsoft freezes the AZ-104 exam syllabus for the entire calendar year after each update.",
     "Ghi lại ngày \"as of\" của đề cương một lần vào đầu học kỳ rồi bám nguyên theo đó, vì Microsoft luôn đóng băng đề cương AZ-104 trong trọn năm dương lịch sau mỗi đợt cập nhật."
    ]
   ],
   "so_dung": 1,
   "gtEn": "AZ-104 (Azure Administrator) is a role-based administration exam that includes PowerShell and broader multi-subscription/VM operations beyond this course's <code>az</code> CLI and Bicep focus. Candidates should track the study guide's \"as of\" date and re-check it before booking (syllabi can change anytime), and start with free Microsoft Learn modules and the official practice assessment. AZ-900 is optional, not a mandatory prerequisite for AZ-104.",
   "gtVi": "AZ-104 (Azure Administrator) là kỳ thi theo vai trò quản trị, có phần PowerShell và quản trị quy mô rộng hơn phạm vi <code>az</code> CLI và Bicep của khoá này. Người thi cần ghi ngày \"as of\" trên study guide, kiểm lại trước khi đặt lịch vì đề cương có thể đổi, và tận dụng lộ trình học cùng bài thi thử miễn phí trên Microsoft Learn trước khi trả phí. AZ-900 không phải điều kiện bắt buộc để thi AZ-104."
  },
  {
   "ch": 11,
   "nguon": "azd-11-2-cau-hoi",
   "en": "During a DevOps technical interview comparing Azure with AWS, the interviewer asks you to check five statements about Azure architectural boundaries and identity roles. Choose TWO statements that are accurate.",
   "vi": "Trong buổi phỏng vấn kỹ thuật DevOps so sánh Azure với AWS, người phỏng vấn đưa ra năm nhận định về ranh giới kiến trúc và vai trò danh tính trên Azure. Chọn HAI nhận định đúng.",
   "pa": [
    [
     "An Azure Resource Group cannot be nested and is a lifecycle/management boundary rather than a network boundary like an AWS VPC; resources in different resource groups can still communicate if networking permits.",
     "Azure Resource Group không thể lồng nhau và là ranh giới vòng đời/quản lý chứ không phải ranh giới mạng như AWS VPC; tài nguyên ở hai resource group khác nhau vẫn nói chuyện được nếu mạng cho phép."
    ],
    [
     "Microsoft Entra ID <code>Global Administrator</code> is a directory role and does not automatically equal the Azure RBAC <code>Owner</code> role on subscriptions or resource groups.",
     "<code>Global Administrator</code> của Microsoft Entra ID là vai trò danh mục (directory role) và không tự động tương đương vai trò Azure RBAC <code>Owner</code> trên subscription hay resource group."
    ],
    [
     "Every resource placed inside a resource group must reside in the exact same Azure region as the resource group's metadata location, because a resource group enforces regional isolation.",
     "Mọi tài nguyên đặt trong một resource group bắt buộc phải nằm đúng vùng địa lý của siêu dữ liệu resource group đó, vì resource group đóng vai trò chốt chặn vùng."
    ],
    [
     "A user holding the Azure <code>Owner</code> role on a resource group can run <code>az group delete</code> immediately even when a <code>CanNotDelete</code> lock is attached, without removing the lock first.",
     "Người giữ vai trò Azure <code>Owner</code> trên một resource group có thể chạy <code>az group delete</code> ngay cả khi đang gắn khoá <code>CanNotDelete</code> mà không cần gỡ khoá trước."
    ],
    [
     "Renaming a production database column in a single release using App Service slot swap is always safely reversible by running the swap command a second time to restore the previous code slot.",
     "Đổi tên một cột cơ sở dữ liệu production ngay trong một bản phát hành dùng swap slot App Service luôn hoàn tác an toàn chỉ bằng cách chạy lại lệnh swap để quay về bản mã cũ."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Resource groups cannot be nested, hold resources across regions (their own location only stores metadata), and do not isolate network traffic the way an AWS VPC does; meanwhile, Entra roles (such as <code>Global Administrator</code>) and Azure RBAC roles (such as <code>Owner</code>) are separate permission systems. A <code>CanNotDelete</code> lock blocks even <code>Owner</code> until explicitly deleted, and slot swaps only revert code—not destructive database schema renames (which require expand–switch–contract).",
   "gtVi": "Resource group không lồng nhau, cho phép chứa tài nguyên ở vùng khác (vị trí của nhóm chỉ lưu siêu dữ liệu) và không cô lập mạng như AWS VPC; đồng thời vai trò Entra (như <code>Global Administrator</code>) và vai trò Azure RBAC (như <code>Owner</code>) thuộc hai hệ quyền tách biệt. Khoá <code>CanNotDelete</code> chặn cả <code>Owner</code> cho tới khi gỡ khoá, còn swap slot chỉ hoàn tác mã chứ không hoàn tác đổi tên cột CSDL (cần quy trình expand–switch–contract)."
  },
  {
   "ch": 11,
   "nguon": "azd-11-2-cau-hoi",
   "en": "After someone runs an Entra ID \"cleanup\" in a client tenant, an Azure Pipelines deployment using Workload Identity Federation suddenly fails at authentication. A teammate suggests: \"Just generate a new client secret on the App Registration and put it in a secret variable so today's release isn't delayed.\" What is the right troubleshooting approach and response?",
   "vi": "Sau khi có người \"dọn dẹp\" Entra ID trong tenant của khách hàng, một pipeline Azure Pipelines dùng Workload Identity Federation đột ngột lỗi xác thực. Một đồng đội đề nghị: \"Cứ tạo tạm một client secret mới trên App Registration rồi lưu vào biến bí mật để kịp bản phát hành hôm nay.\" Hướng xử lý và trả lời nào là đúng?",
   "pa": [
    [
     "Do not add a client secret; check three layers in order: pipeline connection access, RBAC role and scope, and exact <code>issuer</code>/<code>subject</code>/<code>audience</code> match.",
     "Đừng tạo client secret; hãy kiểm tuần tự ba lớp: quyền pipeline dùng connection, role RBAC đúng scope, và đối chiếu chính xác <code>issuer</code>/<code>subject</code>/<code>audience</code>."
    ],
    [
     "Generate a 90-day client secret immediately to unblock the release, since federated credentials support wildcards like <code>sc://org/*</code> that cannot break during an Entra cleanup unless the entire tenant was deleted.",
     "Tạo ngay một client secret hạn 90 ngày để mở khoá bản phát hành, vì federated credential hỗ trợ ký tự đại diện như <code>sc://org/*</code> nên không thể hỏng do dọn Entra trừ khi xoá cả tenant."
    ],
    [
     "Skip checking the federated credential because token errors happen only when YAML lacks an <code>approvals:</code> block.",
     "Bỏ qua kiểm tra federated credential vì lỗi token chỉ xảy ra khi tệp YAML thiếu khối <code>approvals:</code>."
    ],
    [
     "Re-grant <code>Global Administrator</code> to the service connection's managed identity so Entra ID bypasses federated credential verification while the team finishes investigating the cleanup.",
     "Cấp tạm <code>Global Administrator</code> cho managed identity của service connection để Entra ID bỏ qua bước đối chiếu federated credential trong lúc đội điều tra đợt dọn dẹp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Workload Identity Federation failures separate cleanly into three layers: Azure DevOps pipeline permissions on the service connection, Azure RBAC assignments at the target scope, and exact matching (no wildcards) of <code>issuer</code>, <code>subject</code>, and <code>audience</code> on the Entra federated credential. Falling back to a static client secret reintroduces long-lived credentials and rotation debt instead of fixing the broken trust.",
   "gtVi": "Lỗi Workload Identity Federation tách rõ thành ba lớp độc lập: quyền của pipeline trên service connection, quyền RBAC đúng scope của danh tính, và đối chiếu khớp chính xác (không hỗ trợ wildcard) giữa <code>issuer</code>, <code>subject</code>, <code>audience</code> trên federated credential. Tạo tạm client secret chỉ mang nợ xoay bí mật tĩnh quay trở lại thay vì sửa đúng mắt xích tin cậy bị đứt."
  },
  {
   "ch": 11,
   "nguon": "azd-11-3-ho-so",
   "en": "A portfolio pipeline uses a least-privilege service connection (<code>sc-labflow-portfolio</code>) with roles scoped only to <code>rg-labflow-portfolio</code> (no subscription-level permissions). After running <code>scripts/teardown.sh</code> to delete <code>rg-labflow-portfolio</code> and avoid ongoing charges, a student pushes a README update and sees the Azure Pipelines <code>WhatIf</code> stage fail with <code>AuthorizationFailed</code> (HTTP 403, no authorization over the scope or the scope is invalid). They propose adding <code>az group create</code> to the pipeline so PRs stay green. What is the accurate diagnosis and next step?",
   "vi": "Một pipeline hồ sơ dùng service connection đặc quyền tối thiểu (<code>sc-labflow-portfolio</code>) chỉ được gán quyền ở phạm vi <code>rg-labflow-portfolio</code> (không có quyền cấp subscription). Sau khi chạy <code>scripts/teardown.sh</code> xoá <code>rg-labflow-portfolio</code> để tránh tốn phí, một sinh viên push bản sửa README và thấy stage <code>WhatIf</code> trên Azure Pipelines báo đỏ <code>AuthorizationFailed</code> (HTTP 403, không có quyền trên scope hoặc scope không hợp lệ). Bạn đó định thêm <code>az group create</code> vào pipeline để PR luôn xanh. Chẩn đoán và hướng xử lý nào đúng?",
   "pa": [
    [
     "This failure is expected: deleting the RG also removed its RG-scoped role assignments and the pipeline lacks subscription rights to create RGs; pause the pipeline or recreate the RG and re-grant roles.",
     "Báo đỏ này đúng thiết kế: xoá RG đã xoá luôn các role gắn trên nó và pipeline không có quyền cấp subscription để tạo RG; hãy tạm tắt pipeline hoặc tạo lại RG rồi gán lại role."
    ],
    [
     "Add <code>az group create</code> in the <code>Validate</code> stage and grant the service connection <code>Contributor</code> at the subscription scope so every documentation PR can automatically recreate and validate the environment.",
     "Thêm <code>az group create</code> ở stage <code>Validate</code> và cấp quyền <code>Contributor</code> ở cấp subscription cho service connection để mọi PR sửa tài liệu đều tự dựng lại nhóm và chạy kiểm tra xanh."
    ],
    [
     "Simply run <code>az group create --name rg-labflow-portfolio</code> from your laptop; the service connection's RBAC assignments stay persisted in Entra ID and automatically re-attach to the recreated resource group.",
     "Chỉ cần chạy lại <code>az group create --name rg-labflow-portfolio</code> từ máy cá nhân; các gán quyền RBAC của service connection vốn lưu ở Entra ID nên tự gắn lại vào nhóm vừa tạo."
    ],
    [
     "Store the service connection name in a pipeline variable <code>$(serviceConnection)</code> and dynamically pass an empty value to <code>azureSubscription</code> whenever <code>rg-labflow-portfolio</code> does not exist.",
     "Lưu tên service connection vào biến pipeline <code>$(serviceConnection)</code> và truyền chuỗi rỗng vào <code>azureSubscription</code> mỗi khi <code>rg-labflow-portfolio</code> chưa tồn tại."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>sc-labflow-portfolio</code> holds roles only on <code>rg-labflow-portfolio</code>—never at subscription scope—deleting the resource group also deletes every role assignment scoped to it (such as <code>Contributor</code> and ABAC-conditioned <code>Role Based Access Control Administrator</code>). When <code>WhatIf</code> runs next, ARM checks RBAC before resource existence and returns <code>AuthorizationFailed</code> (403), which is intentional rather than a bug: do not widen the service connection to subscription <code>Contributor</code>, and simply running <code>az group create</code> without re-granting roles still fails. Pause/disable the pipeline while torn down, or recreate the RG and re-assign roles first. Also, <code>azureSubscription</code> must be a literal name, not a runtime variable.",
   "gtVi": "Vì <code>sc-labflow-portfolio</code> chỉ có quyền trong phạm vi <code>rg-labflow-portfolio</code> chứ không ở cấp subscription, việc xoá resource group cũng xoá sạch mọi role assignment gắn trên nó (<code>Contributor</code> và <code>Role Based Access Control Administrator</code> có điều kiện ABAC). Khi <code>WhatIf</code> chạy lại, ARM kiểm tra quyền trước khi kiểm tra tồn tại nên trả <code>AuthorizationFailed</code> (403)—đây là hành vi đúng thiết kế: không mở rộng service connection lên <code>Contributor</code> cấp subscription, và chỉ chạy <code>az group create</code> mà không gán lại quyền thì lần chạy kế vẫn lỗi. Hãy tạm tắt pipeline khi đã dỡ, hoặc tạo lại RG rồi gán lại quyền. Ngoài ra <code>azureSubscription</code> phải là tên cố định chứ không nhận biến."
  },
  {
   "ch": 12,
   "nguon": "azd-12-1-ha-tang",
   "en": "In a Bicep deployment (<code>infra/main.bicep</code>), a user-assigned managed identity <code>appId</code> and a PostgreSQL Flexible Server <code>pg</code> are declared in the same file, while the PostgreSQL Entra administrator child resource is placed in a separate module:<pre><code>module pgAdmin 'modules/pg-admin.bicep' = {\n  name: 'pg-admin-${env}'\n  params: {\n    pgServerName: pg.name\n    principalId: appId.properties.principalId\n    principalName: appId.name\n  }\n}</code></pre>When an engineer tries to inline that child resource directly inside <code>main.bicep</code> with <code>name: appId.properties.principalId</code>, Bicep/ARM rejects it. Why is the separate module required?",
   "vi": "Trong tệp triển khai Bicep (<code>infra/main.bicep</code>), user-assigned managed identity <code>appId</code> và PostgreSQL Flexible Server <code>pg</code> được khai báo chung tệp, còn tài nguyên con quản trị viên Entra của PostgreSQL được tách sang một module riêng:<pre><code>module pgAdmin 'modules/pg-admin.bicep' = {\n  name: 'pg-admin-${env}'\n  params: {\n    pgServerName: pg.name\n    principalId: appId.properties.principalId\n    principalName: appId.name\n  }\n}</code></pre>Khi một kỹ sư thử gộp thẳng tài nguyên con đó vào <code>main.bicep</code> với <code>name: appId.properties.principalId</code>, Bicep/ARM từ chối. Vì sao bắt buộc phải tách module?",
   "pa": [
    [
     "ARM requires each resource's <code>name</code> at deployment start, while <code>principalId</code> exists only after <code>appId</code> is created; module parameters are resolved at module runtime.",
     "ARM đòi biết <code>name</code> của resource ngay lúc bắt đầu, còn <code>principalId</code> chỉ có sau khi tạo <code>appId</code>; tách sang module chạy được vì tham số module được tính lúc chạy."
    ],
    [
     "PostgreSQL Flexible Server child resources cannot use the <code>parent: pg</code> property inside the same Bicep file as the server declaration, so databases, firewall rules, and administrators must each live in separate modules.",
     "Tài nguyên con của PostgreSQL Flexible Server không được dùng thuộc tính <code>parent: pg</code> trong cùng tệp Bicep với máy chủ, nên cơ sở dữ liệu, luật tường lửa và quản trị viên đều bắt buộc tách module."
    ],
    [
     "<code>principalId</code> is treated by ARM as a secret property and must be wrapped in a <code>@secure()</code> module parameter.",
     "<code>principalId</code> bị ARM xếp là thuộc tính bí mật nên phải bọc qua tham số module gắn <code>@secure()</code>."
    ],
    [
     "Bicep deploys every resource in <code>main.bicep</code> concurrently with no dependency ordering, so wrapping the administrator in a module is the only mechanism to force it to wait for <code>pg</code> and <code>appId</code>.",
     "Bicep triển khai đồng loạt mọi resource trong <code>main.bicep</code> mà không sắp thứ tự phụ thuộc, nên bọc quản trị viên vào module là cách duy nhất ép nó chờ <code>pg</code> và <code>appId</code> tạo xong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "ARM requires each resource's <code>name</code> in a template scope to be calculable when the deployment begins, but a PostgreSQL Entra administrator resource uses the identity's runtime-generated <code>principalId</code> as its name. Moving it to a child module solves this because module parameters are resolved after <code>appId</code> completes. By contrast, other child resources like databases and firewall rules use static names with <code>parent: pg</code> directly in <code>main.bicep</code>, and Bicep automatically infers dependency waves from resource references.",
   "gtVi": "ARM yêu cầu <code>name</code> của mỗi resource trong cùng phạm vi mẫu phải xác định được ngay khi bắt đầu triển khai, nhưng tên của tài nguyên quản trị viên Entra trên PostgreSQL lại chính là <code>principalId</code> chỉ sinh ra sau khi tạo xong <code>appId</code>. Tách sang module con giải quyết được vì tham số module được tính khi module chạy. Ngược lại, cơ sở dữ liệu và luật tường lửa vẫn dùng <code>parent: pg</code> ngay trong <code>main.bicep</code>, và Bicep tự suy diễn thứ tự phụ thuộc."
  },
  {
   "ch": 12,
   "nguon": "azd-12-2-pipeline",
   "en": "An engineer simplifies a secret-scanning step in <code>azure-pipelines.yml</code> by referencing <code>$(GITLEAKS_SHA256)</code> directly inside a Bash script (with no <code>env:</code> mapping), and forgets to define the pipeline variable <code>GITLEAKS_SHA256</code>:<pre><code>- bash: |\n    set -euo pipefail\n    echo \"$(GITLEAKS_SHA256)  gitleaks.tgz\" | sha256sum -c -\n  displayName: Verify gitleaks checksum</code></pre>What happens at runtime, and how should this step be written safely?",
   "vi": "Một kỹ sư rút gọn bước kiểm tra mã băm trong <code>azure-pipelines.yml</code> bằng cách gọi thẳng <code>$(GITLEAKS_SHA256)</code> trong script Bash (không dùng khối <code>env:</code>), và quên chưa khai báo biến pipeline <code>GITLEAKS_SHA256</code>:<pre><code>- bash: |\n    set -euo pipefail\n    echo \"$(GITLEAKS_SHA256)  gitleaks.tgz\" | sha256sum -c -\n  displayName: Verify gitleaks checksum</code></pre>Chuyện gì xảy ra lúc chạy, và viết lại bước này thế nào cho an toàn?",
   "pa": [
    [
     "Undefined <code>$(GITLEAKS_SHA256)</code> stays literal, so Bash runs it as command substitution (<code>command not found</code>); map it via <code>env:</code> and validate 64 hex chars.",
     "Biến chưa có nên <code>$(GITLEAKS_SHA256)</code> giữ nguyên, khiến Bash chạy như command substitution (<code>command not found</code>); hãy ánh xạ qua <code>env:</code> và kiểm đúng 64 ký tự hex."
    ],
    [
     "Azure Pipelines expands undefined <code>$(GITLEAKS_SHA256)</code> to an empty string silently, so <code>sha256sum -c -</code> reads no hash and exits <code>0</code>, allowing an unverified binary to run.",
     "Azure Pipelines âm thầm thay <code>$(GITLEAKS_SHA256)</code> chưa định nghĩa bằng chuỗi rỗng, khiến <code>sha256sum -c -</code> không đọc thấy mã băm nào và thoát mã <code>0</code>, để lọt tệp chưa kiểm chứng."
    ],
    [
     "YAML validation rejects the pipeline before any agent starts because <code>$(...)</code> syntax is reserved exclusively for compile-time template expressions and cannot appear inside <code>bash:</code> steps.",
     "Bước kiểm tra YAML từ chối pipeline trước khi agent khởi động vì cú pháp <code>$(...)</code> chỉ dành riêng cho biểu thức biên dịch template chứ không được viết trong bước <code>bash:</code>."
    ],
    [
     "Bash passes the literal text <code>$(GITLEAKS_SHA256)</code> to <code>sha256sum</code> only because of <code>set -u</code>, so removing <code>set -u</code> lets Azure Pipelines fetch the official checksum automatically from GitHub.",
     "Bash chỉ lỗi vì có cờ <code>set -u</code> làm kẹt chuỗi <code>$(GITLEAKS_SHA256)</code>, nên bỏ <code>set -u</code> đi sẽ cho phép Azure Pipelines tự lấy mã băm chính thức từ GitHub."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Pipelines only replaces <code>$(VAR)</code> when the variable exists; if it is undefined, the literal <code>$(GITLEAKS_SHA256)</code> reaches Bash, which interprets it as command substitution and prints a confusing <code>GITLEAKS_SHA256: command not found</code> error. Mapping through <code>env:</code> and checking <code>\"$GITLEAKS_SHA256\"</code> against a 64-character hex regex gives a clear, safe failure. The empty-string distractor confuses macro <code>$(...)</code> with compile-time <code>${{ }}</code> and runtime <code>$[ ]</code> expressions.",
   "gtVi": "Azure Pipelines chỉ thay <code>$(VAR)</code> khi biến đã được định nghĩa; nếu quên tạo biến, chuỗi <code>$(GITLEAKS_SHA256)</code> còn nguyên khi vào Bash nên Bash coi đó là command substitution và báo lỗi dễ gây hiểu nhầm <code>GITLEAKS_SHA256: command not found</code>. Ánh xạ qua <code>env:</code> và kiểm <code>\"$GITLEAKS_SHA256\"</code> đúng 64 ký tự hex giúp báo lỗi rõ và an toàn. Phương án chuỗi rỗng nhầm hành vi macro <code>$(...)</code> với biểu thức <code>${{ }}</code> và <code>$[ ]</code>."
  },
  {
   "ch": 12,
   "nguon": "azd-12-3-van-hanh",
   "en": "During a staging game day, a team records four timestamps for an injected HTTP 500 fault:<pre><code>inject -&gt; alert Fired (TTD):      1 min\nalert Fired -&gt; engineer Ack (TTA): 18 min\nengineer Ack -&gt; /healthz 200:      3 min\n/healthz 200 -&gt; alert Resolved:    2 min</code></pre>Total recovery took 22 minutes (missing the 15-minute RTO target). Which specific component should the team fix FIRST to eliminate the largest bottleneck?",
   "vi": "Trong buổi diễn tập sự cố ở staging cho lỗi HTTP 500 giả lập, đội ghi lại bốn khoảng thời gian:<pre><code>gây lỗi -&gt; cảnh báo Fired (TTD):  1 phút\nFired -&gt; người trực nhận (TTA):  18 phút\nnhận việc -&gt; /healthz trả 200:    3 phút\n/healthz 200 -&gt; alert Resolved:   2 phút</code></pre>Tổng thời gian khôi phục là 22 phút (vượt mục tiêu RTO 15 phút). Đội nên sửa thành phần nào TRƯỚC TIÊN để gỡ nút thắt lớn nhất?",
   "pa": [
    [
     "Fix the Action Group and on-call paging setup (channels and backup rotation), because the 18-minute TTA shows alerts fired quickly but went unacknowledged.",
     "Sửa Action Group và cơ chế trực ca (kênh gọi và người trực dự phòng), vì TTA 18 phút cho thấy cảnh báo kêu nhanh nhưng không ai nhận việc kịp."
    ],
    [
     "Shorten the alert rule's evaluation frequency and aggregation window so Azure Monitor detects the HTTP 500 outage faster instead of waiting too long to fire.",
     "Rút ngắn chu kỳ đánh giá và cửa sổ tổng hợp của alert rule để Azure Monitor phát hiện sự cố HTTP 500 sớm hơn thay vì chờ lâu mới phát cảnh báo."
    ],
    [
     "Rewrite the rollback runbook steps and expand the on-call engineer's RBAC permissions, because the remediation phase after acknowledging the incident took most of the recovery time.",
     "Viết lại các bước hoàn tác trong runbook và mở rộng quyền RBAC cho người trực, vì khâu xử lý khôi phục sau khi nhận việc chiếm phần lớn thời gian sự cố."
    ],
    [
     "Relax the alert rule's auto-resolve condition so the alert switches to <code>Resolved</code> faster after <code>/healthz</code> returns 200, bringing total recovery time back under 15 minutes.",
     "Nới lỏng điều kiện tự giải quyết của alert rule để cảnh báo chuyển sang <code>Resolved</code> nhanh hơn sau khi <code>/healthz</code> trả 200, đưa thời gian khôi phục về dưới 15 phút."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each drill metric points to a distinct operational layer: TTD (1 min) measures the alert rule's window/frequency, TTA (18 min) measures the Action Group and on-call paging process, remediation (3 min) measures the runbook and permissions, and resolve delay (2 min) measures auto-resolve criteria. Because 18 of the 22 recovery minutes were spent waiting for someone to acknowledge the alert, fixing the Action Group and on-call roster gives the immediate win.",
   "gtVi": "Mỗi mốc đo trong diễn tập chỉ thẳng về một lớp vận hành: TTD (1 phút) phản ánh cửa sổ/chu kỳ alert rule, TTA (18 phút) phản ánh Action Group và trực ca, khâu xử lý (3 phút) phản ánh runbook và quyền, còn độ trễ đóng (2 phút) phản ánh điều kiện auto-resolve. Vì 18 trên 22 phút trôi qua chỉ để chờ người nhận việc, sửa Action Group và lịch trực mới giải quyết đúng nút thắt."
  },
  {
   "ch": 12,
   "nguon": "azd-12-3-van-hanh",
   "en": "On December 10, a 10-day Azure cost report shows a monthly budget of <code>400</code> units, a 7-day average linear forecast of <code>641.26</code> units, and an adjusted forecast of <code>516.15</code> units after excluding December 9 (a spike day at <code>44.90</code> units vs. a <code>14.90</code> daily median). It also lists two untagged items (<code>disk-vm-da-xoa</code> and <code>pip-thu-nghiem</code>) totaling 8.4% of spend. Which response follows operational best practice?",
   "vi": "Ngày 10/12, báo cáo chi phí 10 ngày của Azure cho thấy ngân sách tháng <code>400</code> đv, dự báo tuyến tính theo trung bình 7 ngày là <code>641,26</code> đv, và dự báo đã trừ ngày đột biến 09/12 (<code>44,90</code> đv so với trung vị ngày <code>14,90</code> đv) là <code>516,15</code> đv. Báo cáo cũng liệt kê hai mục không tag (<code>disk-vm-da-xoa</code> và <code>pip-thu-nghiem</code>) chiếm 8,4% chi tiêu. Cách xử lý nào đúng chuẩn vận hành?",
   "pa": [
    [
     "Report both forecasts with the assumption, inspect December 9 logs for the spike cause, and trace owners of the untagged items today (or tag with a deletion deadline).",
     "Báo cả hai dự báo kèm giả định, kiểm log ngày 09/12 tìm nguyên nhân đột biến, và truy chủ hai mục không tag ngay trong ngày (hoặc gắn tag tạm kèm hạn xoá)."
    ],
    [
     "Commit <code>641.26</code> units to the client as the guaranteed month-end bill, and run <code>az webapp stop</code> on the App Service web app overnight to immediately halt App Service plan charges.",
     "Cam kết thẳng <code>641,26</code> đv với khách hàng là hoá đơn cuối tháng chắc chắn, đồng thời chạy <code>az webapp stop</code> qua đêm để lập tức ngắt toàn bộ cước App Service plan."
    ],
    [
     "Hide the <code>641.26</code> figure and share only <code>516.15</code> units so the single spike day does not alarm stakeholders, while leaving the untagged disk and public IP untouched until month-end billing closes.",
     "Bỏ con số <code>641,26</code> và chỉ gửi mức <code>516,15</code> đv để ngày đột biến khỏi làm khách hàng lo lắng, còn ổ đĩa và IP công cộng không tag thì để tới cuối tháng đối soát một thể."
    ],
    [
     "Leave all resources running and rely on the Azure Cost Management budget at 100% forecast, because Azure Budgets automatically stop the App Service plan and purge orphan disks once the <code>400</code>-unit threshold is crossed.",
     "Giữ nguyên mọi tài nguyên và trông cậy vào ngân sách Azure Cost Management ở mốc dự báo 100%, vì Azure Budget sẽ tự tắt App Service plan và xoá các ổ đĩa mồ côi ngay khi chạm ngưỡng <code>400</code> đv."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A single spike day (>1.5× daily median) heavily skews a 7-day linear projection, so reporting both numbers with the calculation assumption keeps stakeholders informed without overpromising, while the spike day is a direct clue to inspect logs (e.g., an error loop or log ingestion surge) and orphan resources should be traced the same day. Stopping a web app does not stop App Service plan billing, and Azure Budgets only send alerts—they never automatically shut down or delete resources.",
   "gtVi": "Một ngày đột biến (>1,5 lần trung vị ngày) kéo mạnh đường dự báo tuyến tính 7 ngày, nên báo cả hai con số kèm giả định giúp minh bạch mà không biến dự báo thành lời hứa, đồng thời ngày đột biến là manh mối kiểm log (vòng lặp lỗi, nạp log tăng vọt) và tài nguyên mồ côi cần truy chủ ngay trong ngày. Dừng web app không ngắt cước App Service plan, còn Azure Budget chỉ gửi thông báo chứ không tự tắt hay xoá tài nguyên."
  }
 ],
 "lap_trinh": []
});
