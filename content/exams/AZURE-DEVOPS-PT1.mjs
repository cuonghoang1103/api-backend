/**
 * Azure DevOps: đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 4), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AZURE-DEVOPS-PT1.mjs --apply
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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "Azure Foundations, Identity, Networking, and Compute",
 "tenVi": "Nền tảng Azure, Danh tính, Mạng và Tính toán",
 "moTaEn": "Assesses practical skills in Azure hierarchy, ARM, cost governance, Entra ID, RBAC, managed identities, virtual networking, and compute services (Ch. 0–4). Includes 24 scenario-based multiple-choice questions and 2 Bash automation tasks for RBAC auditing and NSG evaluation.",
 "moTaVi": "Đánh giá kỹ năng thực hành về cây phân cấp Azure, ARM, quản trị chi phí, Entra ID, RBAC, managed identity, mạng ảo và dịch vụ tính toán (chương 0–4). Gồm 24 câu trắc nghiệm tình huống và 2 bài lập trình Bash kiểm kê RBAC và đánh giá quy tắc NSG.",
 "cau": [
  {
   "ch": 0,
   "nguon": "azd-0-8-bat-dau-tai-day",
   "en": "A project administrator creates and runs a new YAML pipeline on <code>main</code> using the Azure Pipelines web editor (with the service connection already authorized). Its final stage uses a deployment job targeting <code>environment: bookhub-production</code> to swap App Service slots, without pre-creating <code>bookhub-production</code>. What happens during that first run?",
   "vi": "Một quản trị viên dự án tạo và chạy một pipeline YAML mới trên nhánh <code>main</code> bằng trình soạn web của Azure Pipelines (service connection đã được cấp quyền sẵn). Stage cuối dùng deployment job trỏ tới <code>environment: bookhub-production</code> để swap slot App Service mà chưa tạo sẵn <code>bookhub-production</code>. Chuyện gì xảy ra ở lần chạy đầu đó?",
   "pa": [
    [
     "Azure Pipelines auto-creates the environment with no approval checks, so the swap executes immediately without human approval.",
     "Azure Pipelines tự tạo environment mà không có bước duyệt nào, nên lệnh swap chạy thẳng mà không cần ai duyệt."
    ],
    [
     "The pipeline fails YAML validation before the Build stage starts because the referenced environment does not exist yet.",
     "Pipeline báo lỗi kiểm tra YAML ngay trước stage Build vì environment được khai báo vẫn chưa được tạo sẵn."
    ],
    [
     "Azure Pipelines auto-creates the environment and pauses before the swap, asking any project administrator to approve it.",
     "Azure Pipelines tự tạo environment rồi tạm dừng trước khi swap, yêu cầu một quản trị viên dự án bấm duyệt."
    ],
    [
     "The Build and DeployStaging stages finish, and the final stage is marked Skipped until an admin creates the environment.",
     "Hai stage Build và DeployStaging chạy xong, còn stage cuối bị đánh dấu Skipped tới khi quản trị viên tạo environment."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a user with permission creates or updates and runs a YAML pipeline from the Azure Pipelines web editor referencing an environment that does not exist yet, Azure Pipelines creates it automatically with no approvals or checks configured, so production is swapped unapproved. (By contrast, committing a new environment name from an external editor fails because the creator context is unknown.) You must still pre-create the environment and configure Approvals before the first run.",
   "gtVi": "Khi người dùng có quyền tạo hoặc sửa và chạy pipeline YAML từ trình soạn web của Azure Pipelines trỏ tới một environment chưa tồn tại, Azure Pipelines tự tạo nó nhưng không gắn sẵn bất kỳ bước duyệt nào, nên bản mới được swap thẳng lên production. (Ngược lại, sửa YAML bằng trình soạn ngoài rồi push lên thường lỗi không tìm thấy environment vì thiếu ngữ cảnh người tạo.) Vì vậy vẫn phải tạo sẵn environment và cài Approvals trước lượt chạy đầu."
  },
  {
   "ch": 0,
   "nguon": "azd-0-9-bat-dau-khi-khong-co",
   "en": "An intern is onboarded to a client project. They can view resources in the Azure portal and update work items in Azure Boards, but when they open the Azure DevOps project sidebar, Azure Repos does not appear at all. What is the most likely cause?",
   "vi": "Một intern mới vào dự án khách hàng. Bạn xem được tài nguyên trên Azure portal và cập nhật được work item trên Azure Boards, nhưng khi mở thanh bên của project Azure DevOps thì không thấy mục Azure Repos đâu. Nguyên nhân khả dĩ nhất là gì?",
   "pa": [
    [
     "Their Azure DevOps access level is Stakeholder instead of Basic, hiding Repos.",
     "Access level trong Azure DevOps là Stakeholder thay vì Basic nên không thấy Repos."
    ],
    [
     "Their Azure RBAC assignment is only Reader on the resource group instead of Contributor.",
     "Quyền Azure RBAC của bạn mới là Reader trên resource group thay vì Contributor."
    ],
    [
     "Their browser is signed into their home Entra tenant instead of the client's Entra tenant.",
     "Trình duyệt đang đăng nhập vào tenant Entra của công ty mình thay vì tenant của khách hàng."
    ],
    [
     "Their eligible Contributor role in Entra PIM has not been activated for the current session.",
     "Role Contributor dạng eligible trong Entra PIM của bạn chưa được bấm Activate cho phiên này."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Entra ID, Azure RBAC, and Azure DevOps are three separate access doors. Seeing Boards but not Repos is the classic symptom of having the free Stakeholder access level instead of Basic in the Azure DevOps organization. Azure RBAC roles and PIM govern Azure resources, not Azure DevOps Repos access.",
   "gtVi": "Entra ID, Azure RBAC và Azure DevOps là ba cánh cửa quyền tách biệt nhau. Vào được Boards nhưng không thấy mã trong Repos là triệu chứng điển hình của mức truy cập Stakeholder (miễn phí, hạn chế) thay vì Basic trong tổ chức Azure DevOps. Quyền Azure RBAC hay PIM chỉ quản lý tài nguyên Azure chứ không mở Repos."
  },
  {
   "ch": 0,
   "nguon": "azd-0-1-lab",
   "en": "A student signs up for an Azure Free Account ($200 credit for 30 days) on May 1. On May 12, with $150 of credit remaining, they upgrade the subscription to pay-as-you-go so their 12-month free tier can continue past day 30. What changes right after upgrading?",
   "vi": "Một sinh viên đăng ký Azure Free Account (tín dụng 200 USD dùng trong 30 ngày) vào ngày 1/5. Ngày 12/5, khi còn 150 USD tín dụng, bạn nâng cấp subscription lên pay-as-you-go để dùng tiếp hạn mức miễn phí 12 tháng sau ngày 30. Điều gì thay đổi ngay sau khi nâng cấp?",
   "pa": [
    [
     "The spending limit is removed, while the remaining $150 credit stays usable until 30 days after signup.",
     "Spending limit bị gỡ bỏ, còn 150 USD tín dụng dư vẫn dùng được tới hết 30 ngày kể từ lúc đăng ký."
    ],
    [
     "The remaining $150 credit is forfeited immediately, while the spending limit stays active for 12 months.",
     "150 USD tín dụng dư bị mất ngay lập tức, trong khi spending limit vẫn giữ hiệu lực suốt 12 tháng."
    ],
    [
     "The spending limit stays active until the $150 credit hits zero, and any paid usage afterward is automatically blocked.",
     "Spending limit vẫn bật cho tới khi 150 USD tín dụng về 0, và mọi khoản dùng vượt sau đó sẽ tự bị chặn."
    ],
    [
     "The remaining $150 credit extends to 12 months, and Azure automatically creates a cost budget with a hard cap.",
     "150 USD tín dụng dư được gia hạn thành 12 tháng, và Azure tự tạo một budget có mức trần cắt chi tiêu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Upgrading from an Azure Free Account to pay-as-you-go removes the spending limit immediately—nothing automatically stops overspending afterward—while unused credit remains valid until the end of the original 30-day window. Many learners assume the spending limit stays on until the credit runs out, which leads to surprise charges if budgets and cleanup are neglected.",
   "gtVi": "Nâng cấp từ Azure Free Account lên pay-as-you-go làm mất spending limit ngay lập tức nên không còn phanh tự dừng chi tiêu nữa, trong khi phần tín dụng còn dư vẫn giữ tới hết 30 ngày tính từ lúc đăng ký. Nhiều người tưởng phanh vẫn bật cho tới khi hết tín dụng hoặc tưởng budget tự cắt dịch vụ, dẫn tới phát sinh phí ngoài ý muốn."
  },
  {
   "ch": 0,
   "nguon": "azd-0-1-lab",
   "en": "An intern receives a chat message purporting to be a meeting invite with a 9-character code and instructions to enter it on the real Microsoft device-login page. They think it is safe because the URL is genuine and their account requires MFA. What happens if they enter the code and complete MFA?",
   "vi": "Một intern nhận tin nhắn giả danh lời mời họp kèm mã 9 ký tự và hướng dẫn nhập mã đó lên trang đăng nhập thiết bị thật của Microsoft. Bạn nghĩ là an toàn vì tên miền thật và tài khoản đã bật MFA. Chuyện gì xảy ra nếu bạn nhập mã và hoàn tất MFA?",
   "pa": [
    [
     "The attacker receives a valid session token for the intern's account, bypassing the protection MFA was meant to provide.",
     "Kẻ tấn công nhận được token phiên hợp lệ cho tài khoản của intern, vượt qua luôn lớp bảo vệ MFA."
    ],
    [
     "Microsoft blocks the login automatically because device code flow cannot complete when MFA is enabled on an account.",
     "Microsoft tự động chặn lượt đăng nhập vì device code flow không hoạt động khi tài khoản đã bật MFA."
    ],
    [
     "Only the intern's own browser receives the token, so the sender gains no access without stealing browser cookies.",
     "Chỉ trình duyệt của chính intern nhận được token, nên người gửi không vào được nếu không lấy cắp cookie."
    ],
    [
     "The session is restricted to read-only Azure portal access unless the intern also approves a separate RBAC prompt.",
     "Phiên đăng nhập bị giới hạn ở quyền chỉ đọc trên Azure portal trừ khi intern duyệt thêm một bước RBAC riêng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In device code phishing (such as Storm-2372), the attacker initiates a genuine device code flow and tricks the victim into authenticating it on Microsoft's real login page. Because the victim completes MFA for the attacker's pending session, the attacker receives the resulting access token directly. Only ever enter a device code that your own terminal just generated.",
   "gtVi": "Trong kiểu lừa đảo mã thiết bị (như Storm-2372), kẻ tấn công tự xin mã thiết bị thật rồi dụ nạn nhân xác thực mã đó trên đúng trang đăng nhập của Microsoft. Khi nạn nhân qua cả bước MFA cho phiên đang chờ của kẻ xấu, kẻ xấu nhận ngay token truy cập mà không cần trộm cookie. Chỉ nhập mã thiết bị do chính terminal của bạn vừa tạo ra."
  },
  {
   "ch": 1,
   "nguon": "azd-1-2-phan-cap",
   "en": "A developer runs these two commands in a valid resource group <code>rg-bookhub-dev</code>, and both fail name validation immediately:<pre><code>az storage account create -g rg-bookhub-dev -n st-bookhub-dev -l southeastasia\naz keyvault create -g rg-bookhub-dev -n kv-bookhub-dev-southeastasia -l southeastasia</code></pre>Why do both commands fail?",
   "vi": "Một lập trình viên chạy hai lệnh sau trong resource group <code>rg-bookhub-dev</code> đã tồn tại, và cả hai đều bị từ chối ngay ở bước kiểm tra tên:<pre><code>az storage account create -g rg-bookhub-dev -n st-bookhub-dev -l southeastasia\naz keyvault create -g rg-bookhub-dev -n kv-bookhub-dev-southeastasia -l southeastasia</code></pre>Vì sao cả hai lệnh đều lỗi?",
   "pa": [
    [
     "Storage account names allow only lowercase letters and digits (no hyphens), and Key Vault names are limited to 3–24 characters.",
     "Tên storage account chỉ nhận chữ thường và số (không gạch nối), còn tên Key Vault chỉ dài 3–24 ký tự."
    ],
    [
     "Both commands omit a trailing numeric suffix, which Azure CLI requires for globally unique resources.",
     "Cả hai lệnh đều thiếu hậu tố số ở cuối, vốn là yêu cầu bắt buộc của Azure CLI cho tài nguyên duy nhất toàn cầu."
    ],
    [
     "Resource names cannot contain hyphens in Azure Resource Manager, and both must share the <code>rg-</code> prefix.",
     "Tên tài nguyên trong Azure Resource Manager không được chứa gạch nối, và cả hai phải bắt đầu bằng tiền tố <code>rg-</code>."
    ],
    [
     "Storage account names require at least one uppercase letter, and Key Vault names cannot include region names.",
     "Tên storage account bắt buộc có ít nhất một chữ in hoa, còn tên Key Vault không được chứa tên region."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Storage account names must be 3–24 characters using only lowercase letters and digits, so the hyphens in <code>st-bookhub-dev</code> are invalid. Key Vault names allow hyphens but must be 3–24 characters, and <code>kv-bookhub-dev-southeastasia</code> is 28 characters long (which is why teams abbreviate regions like <code>sea</code>). Numeric suffixes are a team convention, not a hard CLI rule.",
   "gtVi": "Tên storage account chỉ dài 3–24 ký tự và chỉ cho phép chữ thường cùng chữ số nên dấu gạch nối trong <code>st-bookhub-dev</code> bị từ chối. Tên Key Vault cho phép gạch nối nhưng cũng giới hạn 3–24 ký tự, trong khi <code>kv-bookhub-dev-southeastasia</code> dài tới 28 ký tự (vì thế các đội hay viết tắt region thành <code>sea</code>). Hậu tố số chỉ là quy ước đặt tên của nhóm chứ không phải luật bắt buộc của CLI."
  },
  {
   "ch": 1,
   "nguon": "azd-1-3-arm",
   "en": "An engineer adds a <code>ReadOnly</code> resource lock to <code>rg-payhub-prod</code>, which holds a storage account and an App Service plan. Shortly afterward, an operator with the <code>Owner</code> role cannot list the storage account's access keys or scale up the App Service plan. Why?",
   "vi": "Một kỹ sư đặt resource lock kiểu <code>ReadOnly</code> lên <code>rg-payhub-prod</code>, nơi chứa một storage account và một App Service plan. Ngay sau đó, người vận hành có vai trò <code>Owner</code> không liệt kê được access key của storage account và cũng không tăng cỡ App Service plan được. Vì sao?",
   "pa": [
    [
     "<code>ReadOnly</code> blocks control-plane writes and <code>POST</code> calls (like <code>listKeys</code>), and locks override <code>Owner</code>.",
     "<code>ReadOnly</code> chặn thao tác ghi và lệnh <code>POST</code> ở mặt phẳng điều khiển, và lock đè cả quyền <code>Owner</code>."
    ],
    [
     "<code>ReadOnly</code> blocks data-plane calls to the storage endpoint, while scaling an App Service plan requires a separate Entra role.",
     "<code>ReadOnly</code> chặn truy cập mặt phẳng dữ liệu vào storage endpoint, còn tăng cỡ App Service plan cần thêm một Entra role riêng."
    ],
    [
     "<code>Owner</code> does not include storage key read permissions; you must also assign <code>Storage Blob Data Reader</code> before listing keys.",
     "Vai trò <code>Owner</code> không có quyền xem khoá storage; cần gán thêm <code>Storage Blob Data Reader</code> trước khi liệt kê khoá."
    ],
    [
     "Locks placed on a resource group convert all child resources to stopped state until the lock is changed to <code>CanNotDelete</code>.",
     "Lock đặt ở cấp resource group tự chuyển các tài nguyên con sang trạng thái dừng cho tới khi đổi sang <code>CanNotDelete</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>ReadOnly</code> lock inherits down to all resources in the group, overrides all RBAC roles including <code>Owner</code>, and blocks control-plane writes as well as <code>POST</code> actions—which is why listing storage keys (a <code>POST</code> operation) and scaling a plan fail. Locks never affect the data plane directly; the tempting misconception is assuming <code>listKeys</code> is a harmless <code>GET</code>.",
   "gtVi": "Lock <code>ReadOnly</code> kế thừa xuống mọi tài nguyên trong nhóm, đè lên mọi vai trò kể cả <code>Owner</code>, và chặn cả thao tác ghi lẫn các hành động <code>POST</code> ở mặt phẳng điều khiển—nên liệt kê khoá storage (vốn là <code>POST</code>) và tăng cỡ plan đều bị chặn. Lock không tác động tới mặt phẳng dữ liệu; lỗi hay gặp là tưởng liệt kê khoá chỉ là lệnh đọc <code>GET</code>."
  },
  {
   "ch": 1,
   "nguon": "azd-1-3-arm",
   "en": "A deployment script runs this Azure CLI command to feed resource names and regions into a Bash loop:<pre><code>az resource list -g rg-bookhub-dev --query \"[].{name:name, loc:Location}\" -o tsv</code></pre>The location field comes back blank, and adding a third field later breaks column order in the script. How should you fix the query?",
   "vi": "Một script triển khai chạy lệnh Azure CLI sau để đưa tên và region của tài nguyên vào vòng lặp Bash:<pre><code>az resource list -g rg-bookhub-dev --query \"[].{name:name, loc:Location}\" -o tsv</code></pre>Cột region bị trống, và khi thêm trường thứ ba thì thứ tự cột trong script bị đảo. Bạn sửa phần truy vấn thế nào?",
   "pa": [
    [
     "Change <code>Location</code> to lowercase <code>location</code> and project a list <code>[].[name, location]</code> to lock the <code>tsv</code> column order.",
     "Đổi <code>Location</code> thành chữ thường <code>location</code> và chiếu thành mảng <code>[].[name, location]</code> để chốt thứ tự cột <code>tsv</code>."
    ],
    [
     "Wrap <code>\"Location\"</code> in double quotes so JMESPath matches case-insensitively, and switch <code>-o tsv</code> to <code>-o table</code>.",
     "Bọc <code>\"Location\"</code> trong dấu nháy kép để JMESPath bỏ qua hoa thường, và đổi <code>-o tsv</code> sang <code>-o table</code>."
    ],
    [
     "Query <code>properties.location</code> instead of <code>location</code>, and sort keys alphabetically inside <code>{...}</code> to fix <code>tsv</code> order.",
     "Truy vấn <code>properties.location</code> thay cho <code>location</code>, và xếp tên khoá trong <code>{...}</code> theo bảng chữ cái để giữ thứ tự <code>tsv</code>."
    ],
    [
     "Replace <code>[]</code> with <code>[*]</code> and add <code>--all</code> so Azure CLI returns the location property in <code>tsv</code> output.",
     "Thay <code>[]</code> bằng <code>[*]</code> và thêm cờ <code>--all</code> để Azure CLI trả về trường location ở định dạng <code>tsv</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "JMESPath is strictly case-sensitive and silently returns empty when a field name has the wrong casing (<code>Location</code> vs <code>location</code>). In addition, <code>-o tsv</code> does not guarantee column ordering for JSON objects (<code>{...}</code>); projecting an array (<code>[].[name, location]</code>) preserves the exact order for shell parsing.",
   "gtVi": "JMESPath phân biệt hoa thường rất chặt và trả rỗng âm thầm khi gõ sai hoa thường (<code>Location</code> thay vì <code>location</code>). Ngoài ra, <code>-o tsv</code> không bảo đảm thứ tự cột khi đầu ra là đối tượng <code>{...}</code>; phải chiếu ra mảng <code>[].[name, location]</code> để chốt đúng thứ tự cột cho script."
  },
  {
   "ch": 1,
   "nguon": "azd-1-4-chi-phi",
   "en": "A developer creates a Linux VM with <code>az vm create</code> (without setting delete options) inside a shared dev resource group, runs a 2-hour test, and then deletes it with <code>az vm delete --name vm-bench --yes</code>. Two days later, Cost Analysis still shows ongoing daily charges in that resource group. What is the most likely cause?",
   "vi": "Một lập trình viên tạo VM Linux bằng <code>az vm create</code> (không đặt tuỳ chọn xoá kèm) trong resource group dev dùng chung, chạy thử 2 giờ rồi chạy <code>az vm delete --name vm-bench --yes</code>. Hai ngày sau, Cost Analysis vẫn hiện khoản phí phát sinh mỗi ngày trong nhóm đó. Nguyên nhân khả dĩ nhất là gì?",
   "pa": [
    [
     "CLI detaches the OS disk and leaves the static public IP behind, so both keep billing.",
     "CLI mặc định tháo đĩa OS và giữ lại IP tĩnh, nên hai tài nguyên mồ côi đó vẫn tính tiền."
    ],
    [
     "<code>az vm delete</code> keeps the VM in <code>Stopped</code> soft-delete state for 7 days, so compute charges continue until purged.",
     "<code>az vm delete</code> giữ VM ở trạng thái <code>Stopped</code> xoá mềm 7 ngày, nên tiền máy vẫn chạy tới khi purge."
    ],
    [
     "The VM's NSG and VNet remain in the resource group and bill hourly until you run <code>az group delete</code>.",
     "NSG và VNet của máy ảo vẫn nằm lại trong resource group và tính tiền theo giờ tới khi chạy <code>az group delete</code>."
    ],
    [
     "Cost Analysis repeats the first day's VM charges for 72 hours and automatically credits them back at month end.",
     "Cost Analysis lặp lại phí VM của ngày đầu trong 72 giờ rồi tự hoàn lại khoản đó vào cuối tháng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a VM is created via Azure CLI without <code>--os-disk-delete-option Delete</code>, deleting only the VM leaves its managed OS disk (<code>managedBy == null</code>), NIC, and static Standard public IP behind; managed disks and static public IPs keep accruing charges. NSGs and VNets do not incur hourly compute fees, and VMs do not have a 7-day billed soft-delete state.",
   "gtVi": "Khi tạo VM bằng Azure CLI mà không đặt <code>--os-disk-delete-option Delete</code>, lệnh <code>az vm delete</code> chỉ xoá phần máy ảo và để lại đĩa OS (<code>managedBy == null</code>), NIC cùng IP công khai tĩnh; đĩa và IP tĩnh vẫn tiếp tục tính tiền. VNet và NSG không tính phí theo giờ, còn VM không có trạng thái xoá mềm tính tiền 7 ngày."
  },
  {
   "ch": 1,
   "nguon": "azd-1-5-quan-tri",
   "en": "Your platform team assigns a custom Azure Policy with <code>effect: deny</code> at the subscription scope using <code>\"mode\": \"Indexed\"</code> and condition <code>{\"field\": \"location\", \"notIn\": [\"southeastasia\", \"eastasia\"]}</code> (without excluding <code>\"global\"</code>). A squad also assigns a policy with <code>enforcementMode: DoNotEnforce</code> on <code>rg-shop-trial</code>. Choose <strong>TWO</strong> true statements.",
   "vi": "Đội nền tảng gán một Azure Policy tuỳ chỉnh với <code>effect: deny</code> ở phạm vi subscription, dùng <code>\"mode\": \"Indexed\"</code> và điều kiện <code>{\"field\": \"location\", \"notIn\": [\"southeastasia\", \"eastasia\"]}</code> (không loại trừ <code>\"global\"</code>). Một nhóm con cũng gán policy với <code>enforcementMode: DoNotEnforce</code> ở <code>rg-shop-trial</code>. Chọn <strong>HAI</strong> nhận định đúng.",
   "pa": [
    [
     "Creating a storage account in <code>eastus</code> inside <code>rg-shop-trial</code> is still denied because <code>DoNotEnforce</code> on a child scope does not override a parent <code>deny</code>.",
     "Tạo storage account ở <code>eastus</code> trong <code>rg-shop-trial</code> vẫn bị chặn vì <code>DoNotEnforce</code> ở tầng dưới không gỡ được <code>deny</code> từ tầng trên."
    ],
    [
     "Creating global resources such as an Azure DNS zone can be blocked unexpectedly because the rule does not exclude <code>\"location\": \"global\"</code>.",
     "Tạo tài nguyên toàn cầu như Azure DNS zone có thể bị chặn oan vì điều kiện chưa loại trừ <code>\"location\": \"global\"</code>."
    ],
    [
     "Existing storage accounts already running in <code>eastus</code> are automatically deleted after the ~5-minute policy propagation delay.",
     "Các storage account đang chạy sẵn ở <code>eastus</code> sẽ tự động bị xoá sau khoảng 5 phút khi policy có hiệu lực."
    ],
    [
     "Users holding the <code>Owner</code> role on <code>rg-shop-trial</code> bypass the subscription <code>deny</code> policy when creating resources in <code>eastus</code>.",
     "Người giữ vai trò <code>Owner</code> trên <code>rg-shop-trial</code> được vượt qua policy <code>deny</code> của subscription khi tạo tài nguyên ở <code>eastus</code>."
    ],
    [
     "Creating a new resource group in <code>eastus</code> is blocked because <code>mode: Indexed</code> evaluates resource groups as well as child resources.",
     "Tạo mới một resource group ở <code>eastus</code> sẽ bị chặn vì <code>mode: Indexed</code> đánh giá cả resource group lẫn tài nguyên con."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Azure Policy evaluates cumulatively with the most restrictive effect winning, so a child <code>DoNotEnforce</code> assignment cannot weaken a parent <code>deny</code>; and omitting <code>notEquals: \"global\"</code> blocks global resources like DNS zones. Existing non-compliant resources are flagged rather than deleted, <code>Owner</code> is still subject to Policy on resource writes, and <code>mode: Indexed</code> skips resource groups (which require <code>mode: All</code>).",
   "gtVi": "Azure Policy cộng dồn theo nguyên tắc chặt nhất thắng nên <code>DoNotEnforce</code> ở tầng con không gỡ được <code>deny</code> ở subscription, và thiếu điều kiện loại trừ <code>global</code> sẽ chặn oan tài nguyên toàn cầu như DNS zone. Policy không tự xoá tài nguyên đã có, <code>Owner</code> vẫn bị Policy chặn khi tạo tài nguyên, còn <code>mode: Indexed</code> không đánh giá resource group (cần <code>mode: All</code>)."
  },
  {
   "ch": 2,
   "nguon": "azd-2-1-entra",
   "en": "A security team enables a Conditional Access policy requiring MFA for <code>All users</code> on all cloud apps. Later, a leaked client secret from a CI pipeline's app registration is used from an unknown external IP to call Entra's token endpoint with <code>grant_type=client_credentials</code>. What happens?",
   "vi": "Đội bảo mật bật chính sách Conditional Access yêu cầu MFA cho <code>All users</code> trên mọi ứng dụng đám mây. Sau đó, một client secret bị lộ từ app registration của pipeline CI bị kẻ lạ dùng từ IP ngoài gọi tới endpoint xin token của Entra với <code>grant_type=client_credentials</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Entra issues a valid access token because user-scoped Conditional Access and MFA do not apply to service principals.",
     "Entra vẫn cấp token hợp lệ vì Conditional Access nhắm vào user và MFA không áp cho service principal."
    ],
    [
     "Entra blocks the token request because <code>All users</code> covers every human account and service principal in the tenant.",
     "Entra chặn yêu cầu xin token vì phạm vi <code>All users</code> bao phủ cả tài khoản người lẫn mọi service principal trong tenant."
    ],
    [
     "Entra pauses the token request and sends an MFA approval prompt to the app registration's owner before issuing the token.",
     "Entra tạm dừng yêu cầu xin token và gửi thông báo duyệt MFA tới chủ sở hữu app registration trước khi cấp token."
    ],
    [
     "Entra rejects the request with <code>invalid_client</code> because client credentials flow is only allowed from inside an Azure VNet.",
     "Entra từ chối yêu cầu với lỗi <code>invalid_client</code> vì luồng client credentials chỉ được phép gọi từ bên trong Azure VNet."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Conditional Access policies scoped to users and interactive MFA protect human logins—they do not block non-interactive service principal calls using <code>client_credentials</code>. That is why leaked client secrets are immediately exploitable from anywhere, and why you should use workload identity federation or managed identities instead of long-lived secrets.",
   "gtVi": "Chính sách Conditional Access nhắm vào người dùng và MFA chỉ bảo vệ tài khoản người, không chặn lượt gọi của service principal qua luồng <code>client_credentials</code>. Vì vậy client secret bị lộ có thể bị dùng ngay từ mọi IP ngoài mà không qua bước duyệt nào, đó là lý do nên chuyển sang workload identity federation hoặc managed identity."
  },
  {
   "ch": 2,
   "nguon": "azd-2-2-rbac",
   "en": "During an RBAC audit, you find that a CI pipeline's service principal <code>sp-deploy-prod</code> holds the <code>User Access Administrator</code> role at the subscription scope. A teammate says it is harmless because that role cannot create or delete web apps or VMs. Why is this still a critical risk?",
   "vi": "Khi kiểm kê RBAC, bạn thấy service principal <code>sp-deploy-prod</code> của pipeline CI đang giữ vai trò <code>User Access Administrator</code> ở phạm vi subscription. Một đồng đội nói vai trò này vô hại vì không tạo hay xoá được web app hay VM. Vì sao đây vẫn là rủi ro nghiêm trọng?",
   "pa": [
    [
     "It includes <code>Microsoft.Authorization/*</code>, letting a compromised pipeline assign itself <code>Owner</code> on the subscription.",
     "Nó có <code>Microsoft.Authorization/*</code>, cho phép pipeline bị chiếm tự gán <code>Owner</code> trên cả subscription."
    ],
    [
     "It grants <code>DataActions</code> across every Key Vault and storage account in the subscription, exposing secrets directly.",
     "Vai trò này cấp sẵn <code>DataActions</code> trên mọi Key Vault và storage account trong subscription nên đọc thẳng được bí mật."
    ],
    [
     "It automatically maps to the Entra <code>Global Administrator</code> directory role, allowing the pipeline to reset admin passwords.",
     "Vai trò này tự ánh xạ sang vai trò thư mục <code>Global Administrator</code> của Entra, cho phép pipeline đặt lại mật khẩu quản trị viên."
    ],
    [
     "It exempts the service principal from Azure Policy <code>deny</code> rules across all resource groups in the subscription.",
     "Vai trò này miễn trừ service principal khỏi các luật <code>deny</code> của Azure Policy trên mọi resource group trong subscription."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>User Access Administrator</code> cannot write compute resources directly, but it has <code>Microsoft.Authorization/*</code>—meaning it can grant itself <code>Owner</code> (and remove resource locks) at the subscription scope. Unlike Entra directory roles, it does not reset user passwords, and it does not include Key Vault <code>DataActions</code> directly.",
   "gtVi": "<code>User Access Administrator</code> tuy không trực tiếp tạo hay sửa VM/web app nhưng lại nắm <code>Microsoft.Authorization/*</code>, nghĩa là kẻ chiếm được nó có thể tự gán vai trò <code>Owner</code> (và gỡ lock) cho chính mình trên cả subscription. Nó không phải Entra role để đổi mật khẩu người dùng và cũng không sẵn có <code>DataActions</code>."
  },
  {
   "ch": 2,
   "nguon": "azd-2-2-rbac",
   "en": "A developer has the <code>Contributor</code> role on <code>rg-medops-dev</code>, which contains a Key Vault storing database credentials. The team wants to prevent a <code>Contributor</code> from reading secret values without an <code>Owner</code> granting a data role. Which vault setting enforces this, and why?",
   "vi": "Một lập trình viên có vai trò <code>Contributor</code> trên <code>rg-medops-dev</code>, nơi đặt Key Vault chứa mật khẩu CSDL. Nhóm muốn ngăn <code>Contributor</code> đọc giá trị bí mật khi chưa được <code>Owner</code> cấp role dữ liệu. Cấu hình nào trên vault bảo đảm điều này, và vì sao?",
   "pa": [
    [
     "Azure RBAC mode: <code>Contributor</code> lacks <code>DataActions</code> and role-assignment rights, unlike access policies which it can edit.",
     "Chế độ Azure RBAC: <code>Contributor</code> không có <code>DataActions</code> và không gán được role, khác access policy mà nó tự sửa được."
    ],
    [
     "Legacy vault access policy model, because Azure RBAC automatically grants <code>Contributor</code> secret read permissions on every vault in the resource group.",
     "Mô hình vault access policy cũ, vì Azure RBAC tự động cấp cho <code>Contributor</code> quyền đọc bí mật trên mọi vault trong resource group."
    ],
    [
     "Either permission model combined with a <code>CanNotDelete</code> lock on the vault, because the lock blocks <code>Contributor</code> from reading secret values.",
     "Mô hình nào cũng được miễn là gắn thêm lock <code>CanNotDelete</code> lên vault, vì lock sẽ chặn <code>Contributor</code> đọc giá trị bí mật."
    ],
    [
     "Azure RBAC plus a custom role with <code>NotActions</code> for <code>getSecret</code>, because built-in <code>Contributor</code> includes <code>DataActions: [\"*\"]</code>.",
     "Azure RBAC kèm role tuỳ chỉnh ghi <code>NotActions</code> cho <code>getSecret</code>, vì <code>Contributor</code> dựng sẵn bao gồm <code>DataActions: [\"*\"]</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Azure RBAC mode, Key Vault data access requires <code>DataActions</code> (such as <code>Key Vault Secrets User</code>), and <code>Contributor</code> has neither <code>DataActions</code> nor permission to create role assignments. In the legacy access policy model, however, <code>Contributor</code> has control-plane write permission on the vault and can modify the vault's access policy to give themselves data-plane read access.",
   "gtVi": "Ở chế độ Azure RBAC, đọc bí mật cần <code>DataActions</code> (như <code>Key Vault Secrets User</code>), mà <code>Contributor</code> vừa không có <code>DataActions</code> vừa không tạo được gán quyền. Ngược lại, ở chế độ access policy cũ, <code>Contributor</code> có quyền sửa cấu hình vault nên tự thêm mình vào access policy để đọc bí mật được."
  },
  {
   "ch": 2,
   "nguon": "azd-2-3-managed-identity",
   "en": "An App Service has both a system-assigned managed identity and a user-assigned managed identity (<code>uai-bookhub-api</code>). You grant <code>Key Vault Secrets User</code> only to <code>uai-bookhub-api</code>. Your Node app creates <code>new DefaultAzureCredential()</code> with no options and no <code>AZURE_CLIENT_ID</code> app setting, and Key Vault returns <code>403 Forbidden</code>. What is the cause and fix?",
   "vi": "Một App Service gắn cả system-assigned managed identity lẫn user-assigned managed identity (<code>uai-bookhub-api</code>). Bạn chỉ gán <code>Key Vault Secrets User</code> cho <code>uai-bookhub-api</code>. Ứng dụng Node khởi tạo <code>new DefaultAzureCredential()</code> không truyền tuỳ chọn và không đặt biến <code>AZURE_CLIENT_ID</code>, nên Key Vault trả <code>403 Forbidden</code>. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "Without a client ID specified, App Service requests a token for the system-assigned identity; set <code>AZURE_CLIENT_ID</code> to <code>uai-bookhub-api</code>'s <code>clientId</code>.",
     "Khi không chỉ định client ID, App Service xin token bằng system-assigned identity; đặt <code>AZURE_CLIENT_ID</code> bằng <code>clientId</code> của <code>uai-bookhub-api</code>."
    ],
    [
     "<code>DefaultAzureCredential</code> cannot use user-assigned identities on App Service; grant <code>Key Vault Secrets User</code> to the system-assigned identity instead.",
     "<code>DefaultAzureCredential</code> không dùng được user-assigned identity trên App Service; phải gán <code>Key Vault Secrets User</code> cho system-assigned identity."
    ],
    [
     "Set <code>AZURE_CLIENT_ID</code> to <code>uai-bookhub-api</code>'s <code>principalId</code> (object ID), because token requests select user-assigned identities by <code>principalId</code>.",
     "Đặt <code>AZURE_CLIENT_ID</code> bằng <code>principalId</code> (object ID) của <code>uai-bookhub-api</code> vì bước xin token chọn danh tính bằng <code>principalId</code>."
    ],
    [
     "App Service rejects token requests whenever two identities are enabled on one app; disable the system-assigned identity and keep only the user-assigned one.",
     "App Service từ chối cấp token mỗi khi một app bật hai danh tính cùng lúc; phải tắt system-assigned và chỉ giữ lại user-assigned."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When an App Service has both identity types and the caller omits <code>client_id</code>, the local identity endpoint issues a token for the system-assigned identity, which lacks the Key Vault role (causing 403). Setting <code>AZURE_CLIENT_ID</code> (or <code>managedIdentityClientId</code>) to the user-assigned identity's <code>clientId</code>—not its <code>principalId</code>, which is used for RBAC assignments—fixes it.",
   "gtVi": "Khi App Service có cả hai loại danh tính mà không truyền <code>client_id</code>, endpoint cấp token mặc định lấy danh tính system-assigned (chưa có role nên bị 403). Đặt <code>AZURE_CLIENT_ID</code> (hoặc <code>managedIdentityClientId</code>) bằng <code>clientId</code> của user-assigned identity—chú ý không nhầm với <code>principalId</code> vốn dùng để gán quyền RBAC."
  },
  {
   "ch": 2,
   "nguon": "azd-2-4-su-co-danh-tinh",
   "en": "Suppose an attacker steals a token-signing private key (as in the Storm-0558 incident) and forges JWTs offline for target mailboxes. Why do identity provider (IdP) sign-in logs miss this activity, and what is the immediate operational cost of removing that key's <code>kid</code> from the JWKS?",
   "vi": "Giả sử kẻ tấn công lấy được khoá riêng ký token (như trong vụ Storm-0558) và tự ký JWT giả bên ngoài để truy cập hộp thư mục tiêu. Vì sao log đăng nhập ở phía nhà cung cấp danh tính (IdP) không thấy dấu vết này, và cái giá vận hành ngay lập tức khi gỡ <code>kid</code> của khoá đó khỏi JWKS là gì?",
   "pa": [
    [
     "Forged tokens skip the IdP issuance endpoint, and removing the <code>kid</code> also breaks all valid tokens signed by that key.",
     "Token giả không đi qua cổng phát token của IdP, và gỡ <code>kid</code> cũng làm hỏng mọi token hợp lệ cùng khoá đó."
    ],
    [
     "IdP sign-in logs omit entries whenever MFA is bypassed, and removing the <code>kid</code> only blocks future forged tokens while existing ones keep working until expiry.",
     "Log đăng nhập IdP bỏ qua các phiên vượt qua MFA, và gỡ <code>kid</code> chỉ chặn token giả tạo mới còn token đã ký vẫn chạy tới khi hết hạn."
    ],
    [
     "Forged tokens appear only in Azure Activity log, and removing the <code>kid</code> automatically forces password resets for every user in the tenant.",
     "Token giả chỉ xuất hiện trong Azure Activity log, và gỡ <code>kid</code> tự động buộc mọi người dùng trong tenant phải đặt lại mật khẩu."
    ],
    [
     "IdP logs cannot record RS256 tokens, and removing the <code>kid</code> from JWKS takes 24 hours before any API rejects the forged tokens.",
     "Log IdP không ghi lại được token ký bằng RS256, và việc gỡ <code>kid</code> khỏi JWKS mất 24 giờ thì các API mới bắt đầu từ chối token giả."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Anyone holding the signing private key can mint valid JWTs offline without contacting the IdP, so IdP token-issuance logs contain no record—detection has to look at resource-side access logs. Removing the compromised <code>kid</code> from JWKS stops the forged tokens immediately upon verification, at the cost of breaking all legitimate tokens signed with that same key.",
   "gtVi": "Người giữ khoá ký tự tạo token hợp lệ chữ ký mà không hề gọi tới IdP nên sổ phát token của IdP không có dòng nào—phải dò ở log phía truy cập tài nguyên. Gỡ <code>kid</code> khỏi JWKS chặn ngay token giả khi bên kiểm tra chữ ký, nhưng cái giá là toàn bộ token hợp lệ dùng cùng khoá đó cũng bị từ chối."
  },
  {
   "ch": 3,
   "nguon": "azd-3-1-vnet",
   "en": "Three VNets have non-overlapping CIDRs: <code>vnet-hub</code> (<code>10.10.0.0/16</code>), <code>vnet-app</code> (<code>10.20.0.0/16</code>), and <code>vnet-partner</code> (<code>10.30.0.0/16</code>). Bidirectional peering is <code>Connected</code> for <code>hub&lt;-&gt;app</code> and <code>hub&lt;-&gt;partner</code>, with no gateway transit or NVA. In <code>vnet-app</code>, <code>nsg-data</code> has only one custom rule: Allow TCP 5432 from <code>10.20.2.0/24</code> (priority 100). What happens for these two flows: (1) <code>vnet-app</code> to <code>vnet-partner</code>, and (2) <code>vnet-hub</code> to <code>nsg-data</code> port 5432?",
   "vi": "Ba VNet có dải địa chỉ không chồng nhau: <code>vnet-hub</code> (<code>10.10.0.0/16</code>), <code>vnet-app</code> (<code>10.20.0.0/16</code>) và <code>vnet-partner</code> (<code>10.30.0.0/16</code>). Peering hai chiều đều đang <code>Connected</code> giữa <code>hub&lt;-&gt;app</code> và <code>hub&lt;-&gt;partner</code>, không có gateway transit hay NVA. Ở <code>vnet-app</code>, <code>nsg-data</code> chỉ có một luật tự viết: Allow TCP 5432 từ <code>10.20.2.0/24</code> (priority 100). Kết quả hai luồng sau là gì: (1) <code>vnet-app</code> gọi <code>vnet-partner</code>, và (2) <code>vnet-hub</code> gọi cổng 5432 sau <code>nsg-data</code>?",
   "pa": [
    [
     "(1) fails because peering is non-transitive; (2) succeeds because <code>VirtualNetwork</code> in <code>AllowVNetInBound</code> includes peered VNets.",
     "(1) không thông vì peering không bắc cầu; (2) thông vì <code>VirtualNetwork</code> trong <code>AllowVNetInBound</code> gồm cả VNet peering."
    ],
    [
     "(1) succeeds via <code>vnet-hub</code> automatically, while (2) is blocked by <code>DenyAllInBound</code> (65500) because <code>10.10.0.0/16</code> is outside <code>vnet-app</code>.",
     "(1) tự thông qua <code>vnet-hub</code>, còn (2) bị chặn bởi <code>DenyAllInBound</code> (65500) vì <code>10.10.0.0/16</code> nằm ngoài <code>vnet-app</code>."
    ],
    [
     "Both (1) and (2) fail because peering does not update the <code>VirtualNetwork</code> service tag and never routes across a third VNet.",
     "Cả (1) và (2) đều không thông vì peering không mở rộng service tag <code>VirtualNetwork</code> và không định tuyến qua VNet thứ ba."
    ],
    [
     "Both (1) and (2) succeed because <code>Connected</code> peering links share routes transitively and open all ports between peered VNets.",
     "Cả (1) và (2) đều thông vì peering ở trạng thái <code>Connected</code> chia sẻ route bắc cầu và mở mọi cổng giữa các VNet nối nhau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure VNet peering is strictly non-transitive, so <code>vnet-app</code> cannot reach <code>vnet-partner</code> through <code>vnet-hub</code> without an NVA/gateway or direct peering. Meanwhile, the <code>VirtualNetwork</code> service tag includes connected peered VNets, so default rule <code>AllowVNetInBound</code> (65000) permits <code>vnet-hub</code> to reach port 5432 unless you add a lower-priority Deny rule.",
   "gtVi": "VNet peering trong Azure không có tính bắc cầu, nên <code>vnet-app</code> không gọi được <code>vnet-partner</code> qua <code>vnet-hub</code> nếu không có NVA/gateway hoặc peering trực tiếp. Ngược lại, tag <code>VirtualNetwork</code> bao gồm cả VNet đã peering nên luật mặc định <code>AllowVNetInBound</code> (65000) cho <code>vnet-hub</code> vào thẳng cổng 5432 trừ khi bạn thêm luật Deny có priority nhỏ hơn."
  },
  {
   "ch": 3,
   "nguon": "azd-3-1-vnet",
   "en": "To lock down <code>snet-data</code>, a teammate adds two Inbound rules to <code>nsg-data</code>:<pre><code>allow-pg-from-app | priority 200 | Allow | source 10.20.2.0/24 | dst port 5432\ndeny-vnet-in      | priority 150 | Deny  | source VirtualNetwork | dst port *</code></pre>When an app VM at <code>10.20.2.4</code> connects to PostgreSQL at <code>10.20.3.4:5432</code>, what happens and how do you fix it?",
   "vi": "Để khoá <code>snet-data</code>, một đồng đội thêm hai luật Inbound vào <code>nsg-data</code>:<pre><code>allow-pg-from-app | priority 200 | Allow | source 10.20.2.0/24 | dst port 5432\ndeny-vnet-in      | priority 150 | Deny  | source VirtualNetwork | dst port *</code></pre>Khi VM ứng dụng ở <code>10.20.2.4</code> nối tới PostgreSQL ở <code>10.20.3.4:5432</code>, chuyện gì xảy ra và sửa thế nào?",
   "pa": [
    [
     "The connection is denied because lower priority numbers run first and stop on the first match; move <code>deny-vnet-in</code> to a larger number such as <code>4000</code>.",
     "Kết nối bị chặn vì priority số nhỏ xét trước và khớp là dừng; đổi <code>deny-vnet-in</code> sang số lớn hơn như <code>4000</code>."
    ],
    [
     "The connection succeeds because a specific CIDR (<code>10.20.2.0/24</code>) always takes precedence over the broad <code>VirtualNetwork</code> service tag.",
     "Kết nối thành công vì một dải CIDR cụ thể (<code>10.20.2.0/24</code>) luôn thắng service tag <code>VirtualNetwork</code> rộng hơn."
    ],
    [
     "The connection is denied because custom Deny rules must use priority <code>65100</code> to sit between <code>AllowVNetInBound</code> and <code>DenyAllInBound</code>.",
     "Kết nối bị chặn vì luật Deny tự viết phải đặt ở priority <code>65100</code> để nằm giữa <code>AllowVNetInBound</code> và <code>DenyAllInBound</code>."
    ],
    [
     "The connection succeeds because Azure evaluates all custom <code>Allow</code> rules before custom <code>Deny</code> rules in the 100–4096 range.",
     "Kết nối thành công vì Azure luôn xét hết mọi luật <code>Allow</code> trước các luật <code>Deny</code> trong khoảng priority 100–4096."
    ]
   ],
   "so_dung": 1,
   "gtEn": "NSG rules are evaluated strictly from lowest priority number to highest, stopping at the first match regardless of CIDR specificity or Allow vs. Deny. Here, <code>deny-vnet-in</code> (150) matches <code>10.20.2.4</code> before <code>allow-pg-from-app</code> (200) is reached; placing the catch-all VNet Deny at <code>4000</code> (above custom Allows, below <code>65000</code>) fixes it. Custom rules are capped at 100–4096, so 65100 is invalid anyway.",
   "gtVi": "NSG duyệt quy tắc theo đúng thứ tự priority từ nhỏ tới lớn và khớp là dừng, không ưu tiên CIDR hẹp hơn hay ưu tiên Allow trước Deny. Ở đây <code>deny-vnet-in</code> (150) chặn <code>10.20.2.4</code> trước khi tới <code>allow-pg-from-app</code> (200); phải đặt luật chặn cả VNet ở số lớn hơn mọi luật Allow (ví dụ <code>4000</code>, vẫn nhỏ hơn <code>65000</code>)."
  },
  {
   "ch": 3,
   "nguon": "azd-3-2-private",
   "en": "Your <code>vnet-app</code> is linked to a private DNS zone <code>privatelink.blob.core.windows.net</code> (default resolution policy) holding an A record for your own storage account. When your app later calls another team's storage account <code>stpartner.blob.core.windows.net</code>—which has a private endpoint in their separate VNet and allows public access—your VM gets <code>NXDOMAIN</code> even though <code>stpartner</code> is online. Why, and what is the recommended fix?",
   "vi": "VNet <code>vnet-app</code> của bạn đã liên kết với vùng DNS riêng <code>privatelink.blob.core.windows.net</code> (chính sách phân giải mặc định) chứa bản ghi A cho storage account của bạn. Sau đó, app gọi storage account <code>stpartner.blob.core.windows.net</code> của đội khác—vốn có private endpoint ở VNet riêng của họ và vẫn mở truy cập công khai—nhưng VM của bạn nhận <code>NXDOMAIN</code> dù <code>stpartner</code> vẫn sống. Vì sao, và cách sửa được khuyên dùng là gì?",
   "pa": [
    [
     "Public CNAME points into your linked <code>privatelink</code> zone, which lacks a record; enable <code>NxDomainRedirect</code> on the VNet link.",
     "CNAME công khai trỏ vào vùng <code>privatelink</code> đã liên kết nhưng thiếu bản ghi; bật <code>NxDomainRedirect</code> trên VNet link."
    ],
    [
     "The VNet link is missing <code>--registration-enabled true</code>, so Azure DNS cannot auto-register external storage accounts in your private zone.",
     "VNet link đang thiếu <code>--registration-enabled true</code> nên Azure DNS không tự đăng ký bản ghi cho storage account của đội khác vào vùng riêng."
    ],
    [
     "You must peer <code>vnet-app</code> with the other team's VNet so Azure DNS automatically merges both <code>privatelink</code> zones during resolution.",
     "Bạn phải peering <code>vnet-app</code> với VNet của đội kia để Azure DNS tự gộp hai vùng <code>privatelink</code> khi phân giải tên."
    ],
    [
     "Azure removes public A records whenever any private endpoint exists; add a static public IP entry for <code>stpartner</code> in each VM's <code>/etc/hosts</code> file.",
     "Azure xoá bản ghi A công khai ngay khi có private endpoint; hãy ghi cứng IP công khai của <code>stpartner</code> vào tệp <code>/etc/hosts</code> trên từng VM."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>stpartner</code> has a private endpoint elsewhere, public DNS returns a CNAME to <code>stpartner.privatelink.blob.core.windows.net</code>; your linked private zone is authoritative for that suffix and returns <code>NXDOMAIN</code> when no A record exists. Setting <code>--resolution-policy NxDomainRedirect</code> on the VNet link lets Azure DNS fall back to public resolution cleanly, whereas peering does not share DNS zones and hardcoding public IPs breaks when IPs change.",
   "gtVi": "Vì <code>stpartner</code> có private endpoint ở mạng khác nên DNS công khai trả CNAME sang <code>stpartner.privatelink.blob.core.windows.net</code>; vùng riêng đã liên kết với VNet của bạn không có bản ghi này nên trả <code>NXDOMAIN</code>. Bật <code>--resolution-policy NxDomainRedirect</code> trên VNet link giúp Azure DNS quay lại phân giải công khai an toàn, còn peering không chia sẻ vùng DNS và ghi cứng IP công khai dễ gãy khi IP đổi."
  },
  {
   "ch": 3,
   "nguon": "azd-3-3-ra-ngoai",
   "en": "A team places Azure Front Door (with a WAF policy in <code>Prevention</code> mode) in front of their App Service API. During a security test, sending a SQL injection payload straight to the App Service's <code>*.azurewebsites.net</code> hostname returns HTTP 200 and leaves no entry in Front Door WAF logs. How should you fix this?",
   "vi": "Một đội đặt Azure Front Door (kèm chính sách WAF ở chế độ <code>Prevention</code>) phía trước API trên App Service. Khi kiểm thử bảo mật, gửi chuỗi SQL injection thẳng vào tên miền <code>*.azurewebsites.net</code> của App Service lại trả HTTP 200 và không có dòng nào trong log WAF của Front Door. Bạn sửa thế nào?",
   "pa": [
    [
     "Restrict App Service to the <code>AzureFrontDoor.Backend</code> tag and validate your profile's <code>X-Azure-FDID</code> header.",
     "Khoá App Service chỉ nhận từ tag <code>AzureFrontDoor.Backend</code> và kiểm header <code>X-Azure-FDID</code> đúng profile của bạn."
    ],
    [
     "Restrict App Service inbound traffic to the <code>AzureFrontDoor.Backend</code> service tag alone, because each Azure subscription has an exclusive Front Door backend IP range.",
     "Chỉ cần giới hạn lưu lượng vào App Service theo service tag <code>AzureFrontDoor.Backend</code> là đủ vì mỗi subscription có dải IP backend Front Door riêng."
    ],
    [
     "Enable <code>HTTPS Only</code> and attach a custom domain to App Service, because Front Door WAF only inspects traffic after the default hostname is disabled.",
     "Bật <code>HTTPS Only</code> và gắn tên miền riêng cho App Service vì WAF của Front Door chỉ quét lưu lượng khi tên miền mặc định đã tắt."
    ],
    [
     "Switch the Front Door WAF policy from custom rules to <code>Microsoft_DefaultRuleSet</code> on the Standard tier so direct origin requests are intercepted.",
     "Đổi WAF policy trên Front Door gói Standard từ custom rule sang <code>Microsoft_DefaultRuleSet</code> để chặn luôn request gọi thẳng origin."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Placing Front Door in front of an origin does not close direct public access to the origin—anyone hitting <code>*.azurewebsites.net</code> directly bypasses Front Door and its WAF completely. You must restrict the origin to <code>AzureFrontDoor.Backend</code> AND validate <code>X-Azure-FDID</code> (the tag alone is shared across all Front Door customers), or connect privately via Front Door Premium Private Link.",
   "gtVi": "Đặt Front Door phía trước không tự đóng cửa công khai của origin—kẻ xấu gọi thẳng <code>*.azurewebsites.net</code> sẽ bỏ qua hoàn toàn Front Door và WAF. Cần khoá origin chỉ nhận từ <code>AzureFrontDoor.Backend</code> đồng thời kiểm header <code>X-Azure-FDID</code> (chỉ dùng service tag thì profile Front Door của người khác vẫn gọi vào được), hoặc nối qua Private Link ở gói Premium."
  },
  {
   "ch": 3,
   "nguon": "azd-3-4-dns-bastion-vpn",
   "en": "You create a public Azure DNS zone for <code>bookhub-demo.example</code> and add an <code>A</code> record for <code>www</code> pointing to <code>203.0.113.10</code>. Ten minutes later, opening <code>www.bookhub-demo.example</code> in a browser still reaches the old server (<code>198.51.100.5</code>). What is the best diagnostic sequence?",
   "vi": "Bạn tạo một zone công khai trên Azure DNS cho <code>bookhub-demo.example</code> và thêm bản ghi <code>A</code> cho <code>www</code> trỏ tới <code>203.0.113.10</code>. Mười phút sau, mở <code>www.bookhub-demo.example</code> trên trình duyệt vẫn vào máy chủ cũ (<code>198.51.100.5</code>). Trình tự chẩn đoán đúng nhất là gì?",
   "pa": [
    [
     "Query an Azure name server directly to check the zone record, then run <code>dig NS</code> to verify registrar delegation.",
     "Hỏi thẳng name server Azure để kiểm bản ghi trong zone, rồi chạy <code>dig NS</code> xem registrar đã ủy quyền chưa."
    ],
    [
     "Delete the old zone at the previous DNS provider immediately so public resolvers fall back to Azure DNS without waiting for TTL expiry.",
     "Xoá ngay zone cũ ở nhà cung cấp DNS trước để các resolver công khai tự chuyển sang Azure DNS mà không phải chờ hết TTL."
    ],
    [
     "Link the public Azure DNS zone to your VNet with <code>--registration-enabled true</code> so the new <code>A</code> record propagates to Internet resolvers.",
     "Liên kết zone công khai của Azure DNS với VNet bằng <code>--registration-enabled true</code> để bản ghi <code>A</code> mới lan ra các resolver ngoài Internet."
    ],
    [
     "Add a <code>CNAME</code> record at the zone apex (<code>@</code>) pointing to <code>www</code>, because Azure DNS requires an apex <code>CNAME</code> before serving records.",
     "Thêm một bản ghi <code>CNAME</code> ở gốc zone (<code>@</code>) trỏ tới <code>www</code>, vì Azure DNS đòi có <code>CNAME</code> ở gốc trước khi trả lời truy vấn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Querying Azure's assigned name server directly isolates whether the zone itself is right; checking the live <code>NS</code> records then confirms whether the registrar actually delegated the domain to Azure before blaming ISP cache. Never delete the old DNS zone before the new delegation is active, and remember <code>CNAME</code> is illegal at the zone apex (use an alias record instead).",
   "gtVi": "Hỏi thẳng name server Azure giúp tách bạch zone đã cấu hình đúng chưa, rồi kiểm bản ghi <code>NS</code> đang công bố để biết registrar đã ủy quyền về Azure chưa trước khi chờ cache TTL. Tuyệt đối không xoá zone cũ trước khi NS mới đã ăn, và không đặt được <code>CNAME</code> ở gốc zone (gốc zone phải dùng alias record)."
  },
  {
   "ch": 4,
   "nguon": "azd-4-1-vm",
   "en": "A developer creates a Linux VM using <code>az vm create --custom-data cloud-init.yaml</code> to install Nginx and write an API token to a config file. Later, they edit <code>cloud-init.yaml</code> to add a new package and rotate the token, then run <code>az vm restart</code>. The new package never installs, and a security audit flags the token in <code>cloud-init.yaml</code>. Why?",
   "vi": "Một lập trình viên tạo VM Linux bằng <code>az vm create --custom-data cloud-init.yaml</code> để cài Nginx và ghi một API token vào tệp cấu hình. Sau đó bạn sửa <code>cloud-init.yaml</code> để thêm gói mới và đổi token, rồi chạy <code>az vm restart</code>. Gói mới không hề được cài, và đợt rà soát bảo mật cảnh báo việc đặt token trong <code>cloud-init.yaml</code>. Vì sao?",
   "pa": [
    [
     "<code>cloud-init</code> runs custom data only on first boot, and it stays readable on the VM—store secrets in Key Vault instead.",
     "<code>cloud-init</code> chỉ chạy custom data lần khởi động đầu và vẫn đọc được trên VM—nên cất bí mật trong Key Vault."
    ],
    [
     "<code>az vm restart</code> skips <code>cloud-init</code>, whereas running <code>az vm deallocate</code> followed by <code>az vm start</code> re-runs the updated custom data securely.",
     "<code>az vm restart</code> bỏ qua <code>cloud-init</code>, còn chạy <code>az vm deallocate</code> rồi <code>az vm start</code> sẽ chạy lại custom data mới một cách an toàn."
    ],
    [
     "<code>--custom-data</code> only runs shell scripts on Azure Linux VMs; <code>#cloud-config</code> YAML must be passed through <code>--user-data</code> to take effect.",
     "<code>--custom-data</code> trên VM Linux Azure chỉ chạy script bash; tệp <code>#cloud-config</code> dạng YAML phải truyền qua <code>--user-data</code> mới có tác dụng."
    ],
    [
     "Azure encrypts and wipes custom data right after boot, so the audit only flagged the token because <code>lock_passwd: true</code> was omitted.",
     "Azure mã hoá và xoá custom data ngay sau khi khởi động, nên kiểm toán chỉ cảnh báo token vì thiếu dòng <code>lock_passwd: true</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "On Azure Linux VMs, <code>cloud-init</code> processes <code>--custom-data</code> only once during initial provisioning; restarting or deallocating the VM does not re-apply an edited file. Moreover, custom data stays accessible from within the VM, so putting secrets in it exposes them—use Key Vault with managed identity instead.",
   "gtVi": "Trên VM Linux Azure, <code>cloud-init</code> chỉ xử lý <code>--custom-data</code> một lần ở lần khởi động đầu tiên; khởi động lại hay giải phóng máy đều không áp lại tệp đã sửa. Ngoài ra custom data nằm lại trên máy và người dùng trong máy đọc được nên không được chứa bí mật—hãy cất trong Key Vault và đọc bằng managed identity."
  },
  {
   "ch": 4,
   "nguon": "azd-4-2-vmss",
   "en": "A production web tier requires at least <strong>4 healthy VMs</strong> to handle peak traffic and runs on a Flexible VM Scale Set (<code>upgrade-policy-mode: Manual</code>) with Azure Monitor autoscale enabled (min 4, max 12; scale out when CPU &gt; 70%, scale in when CPU &lt; 30%). During a quiet period (CPU ~15%), an operator updates the VMSS model to a patched OS image and manually scales capacity to 6 with <code>az vmss scale --new-capacity 6</code>. Choose <strong>TWO</strong> accurate statements.",
   "vi": "Tầng web production cần tối thiểu <strong>4 VM khoẻ</strong> để chịu tải đỉnh và chạy trên Flexible VM Scale Set (<code>upgrade-policy-mode: Manual</code>) đang bật autoscale (min 4, max 12; thêm máy khi CPU &gt; 70%, bớt máy khi CPU &lt; 30%). Lúc vắng khách (CPU ~15%), người vận hành cập nhật model của VMSS sang ảnh OS đã vá lỗi và chạy tay <code>az vmss scale --new-capacity 6</code>. Chọn <strong>HAI</strong> nhận định đúng.",
   "pa": [
    [
     "Existing VM instances continue running the old OS image until explicitly upgraded (for example via <code>az vmss update-instances</code>) because the policy is <code>Manual</code>.",
     "Các VM đang chạy vẫn giữ ảnh OS cũ cho tới khi được nâng cấp tường minh (ví dụ bằng <code>az vmss update-instances</code>) vì chính sách đang là <code>Manual</code>."
    ],
    [
     "With autoscale still enabled and CPU below 30%, the scale-in rule will reduce the instance count back toward 4 after the evaluation window.",
     "Vì autoscale vẫn đang bật và CPU dưới 30%, luật bớt máy sẽ tự kéo số lượng VM quay về phía mức tối thiểu 4 sau chu kỳ đánh giá."
    ],
    [
     "Spreading 4 VMs across 2 availability zones (<code>[2, 2]</code>) guarantees 4 healthy VMs remain online if one availability zone fails.",
     "Rải 4 VM qua 2 availability zone (<code>[2, 2]</code>) bảo đảm vẫn còn đủ 4 VM khoẻ khi một availability zone gặp sự cố."
    ],
    [
     "Adding a second scale-in rule (Memory &lt; 40%) causes autoscale to remove instances whenever <em>either</em> CPU &lt; 30% <em>or</em> Memory &lt; 40% triggers.",
     "Thêm luật bớt máy thứ hai (Memory &lt; 40%) sẽ khiến autoscale bớt máy ngay khi <em>một trong hai</em> điều kiện CPU &lt; 30% <em>hoặc</em> Memory &lt; 40% đúng."
    ],
    [
     "Scale-out is guaranteed to reach 12 instances during a spike because creating a VMSS reserves all <code>max: 12</code> vCPUs against regional quota up front.",
     "Scale-out chắc chắn tăng được lên đủ 12 máy lúc cao điểm vì tạo VMSS đã giữ sẵn toàn bộ hạn mức vCPU của <code>max: 12</code> từ đầu."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Under <code>Manual</code> upgrade policy, model changes apply only to newly created instances until existing ones are updated explicitly; and while autoscale is active, a manual scale change is overridden on the next evaluation cycle (here CPU &lt; 30% scales back in). By contrast, 4 VMs across 2 zones leave only 2 if a zone fails, scale-in requires ALL scale-in rules to match (not OR), and scale-out can still hit regional vCPU <code>QuotaExceeded</code>.",
   "gtVi": "Với chế độ nâng cấp <code>Manual</code>, đổi model chỉ áp cho máy mới sinh còn máy cũ giữ nguyên tới khi bạn chủ động nâng; đồng thời khi autoscale đang bật, lệnh scale tay sẽ bị luật co giãn kéo ngược lại ở chu kỳ đánh giá kế tiếp. Ngược lại, 4 máy chia 2 zone mất 1 zone chỉ còn 2 máy, scale-in đòi TẤT CẢ luật bớt cùng đúng (AND chứ không phải OR), và scale-out vẫn có thể chạm lỗi <code>QuotaExceeded</code>."
  },
  {
   "ch": 4,
   "nguon": "azd-4-3-app-service",
   "en": "A Node release deployed to the <code>staging</code> slot of an App Service crashes on <code>/health</code> with HTTP 500 when started with production's <code>DATABASE_URL</code> due to a missing table column. No warmup app settings were configured. When the pipeline runs <code>az webapp deployment slot swap</code>, what happens and how do you prevent bad swaps in the future?",
   "vi": "Một bản Node mới deploy lên slot <code>staging</code> của App Service trả HTTP 500 ở <code>/health</code> khi chạy với <code>DATABASE_URL</code> của production vì thiếu cột trong bảng. Không có app setting warm-up nào được cấu hình. Khi pipeline chạy <code>az webapp deployment slot swap</code>, chuyện gì xảy ra và làm sao chặn các lần swap lỗi sau này?",
   "pa": [
    [
     "Swap still runs since warm-up accepts any status; configure <code>WEBSITE_SWAP_WARMUP_PING_PATH</code> and <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code>.",
     "Swap vẫn chạy vì mặc định nhận mọi mã; phải cấu hình <code>WEBSITE_SWAP_WARMUP_PING_PATH</code> và <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code>."
    ],
    [
     "App Service aborts the swap automatically on any 5xx response from <code>/health</code>, leaving production untouched without extra settings.",
     "App Service tự động huỷ swap khi <code>/health</code> trả mã 5xx, giữ nguyên bản production mà không cần thêm cấu hình nào."
    ],
    [
     "Enabling App Service Health check on <code>/health</code> with a single instance automatically blocks the swap and removes the broken instance.",
     "Bật Health check của App Service ở <code>/health</code> với một instance sẽ tự chặn lệnh swap và loại bỏ instance lỗi khỏi load balancer."
    ],
    [
     "Running <code>az webapp deployment slot swap --action preview</code> automatically rejects HTTP 500 responses and rolls back database migrations.",
     "Chạy <code>az webapp deployment slot swap --action preview</code> sẽ tự từ chối mã HTTP 500 và hoàn tác luôn migration cơ sở dữ liệu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, App Service warm-up pings <code>/</code> and treats every HTTP status code (including 500) as valid, so the broken build swaps straight into production. Configuring <code>WEBSITE_SWAP_WARMUP_PING_PATH=/health</code> and <code>WEBSITE_SWAP_WARMUP_PING_STATUSES=200,202</code> forces the swap to abort if warm-up fails. Also remember that Health check never removes a lone single instance, and swap never rolls back database changes.",
   "gtVi": "Mặc định warm-up của App Service gọi <code>/</code> và coi mọi mã HTTP (kể cả 500) đều hợp lệ nên bản lỗi vẫn swap thẳng lên production. Phải đặt <code>WEBSITE_SWAP_WARMUP_PING_PATH=/health</code> và <code>WEBSITE_SWAP_WARMUP_PING_STATUSES=200,202</code> để chặn swap khi warm-up hỏng. Ngoài ra, Health check không loại instance nếu chỉ có 1 instance, và swap không hoàn tác dữ liệu CSDL."
  },
  {
   "ch": 4,
   "nguon": "azd-4-4-functions",
   "en": "An Azure Function uses a Queue Storage trigger on <code>iot-readings</code> and parses each message with <code>JSON.parse</code>. One device sends a malformed non-JSON string while valid readings keep arriving behind it. What happens to the malformed message and the valid ones?",
   "vi": "Một hàm Azure Functions dùng Queue Storage trigger trên hàng đợi <code>iot-readings</code> và đọc mỗi tin bằng <code>JSON.parse</code>. Một thiết bị gửi chuỗi sai định dạng JSON trong khi các số đo hợp lệ vẫn tiếp tục đổ vào sau đó. Chuyện gì xảy ra với tin hỏng và các tin hợp lệ?",
   "pa": [
    [
     "The malformed message retries 5 times total then moves to <code>iot-readings-poison</code>, while valid messages still process.",
     "Tin hỏng thử lại 5 lần rồi chuyển sang <code>iot-readings-poison</code>, còn các tin hợp lệ vẫn xử lý bình thường."
    ],
    [
     "The malformed message blocks the head of <code>iot-readings</code> indefinitely until an operator deletes it manually from the queue.",
     "Tin hỏng chặn đứng đầu hàng đợi <code>iot-readings</code> vô thời hạn cho tới khi người vận hành vào xoá tay khỏi hàng đợi."
    ],
    [
     "The runtime discards the malformed message after a single failure unless you manually create a dead-letter queue first.",
     "Runtime bỏ luôn tin hỏng ngay sau lần lỗi đầu tiên trừ khi bạn đã tạo sẵn một dead-letter queue thủ công từ trước."
    ],
    [
     "The function host disables the queue trigger automatically after 5 errors and waits for a manual restart or redeployment.",
     "Functions host tự vô hiệu hoá queue trigger sau 5 lần lỗi và chờ người vận hành khởi động lại hoặc deploy lại hàm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For Queue Storage triggers, the Functions runtime retries a failing message up to 5 times (including the initial attempt) and then places it into the poison queue named <code>&lt;queue-name&gt;-poison</code> (<code>iot-readings-poison</code>) without blocking healthy messages. Because poison messages sit quietly there, teams should alert on poison queue length and keep handlers idempotent.",
   "gtVi": "Với Queue Storage trigger, runtime Functions thử lại tin lỗi tối đa 5 lần (tính cả lần đầu) rồi tự đẩy nó sang hàng đợi độc mang tên <code>&lt;tên-queue&gt;-poison</code> (<code>iot-readings-poison</code>), không làm tắc các tin hợp lệ khác. Vì tin trong poison queue nằm im nên đội vận hành cần đặt cảnh báo độ dài hàng đợi này và viết hàm idempotent."
  },
  {
   "ch": 4,
   "nguon": "azd-4-5-aci",
   "en": "You run a one-off data aggregation job in Azure Container Instances (<code>--cpu 1 --memory 1.5 --restart-policy Never</code>). Inspecting <code>az container show --query \"containers[0].instanceView.events\"</code> shows the container terminated with exit code <code>137</code>. What is the most likely cause, and how do you fix it?",
   "vi": "Bạn chạy một job gom dữ liệu chạy một lần trên Azure Container Instances (<code>--cpu 1 --memory 1.5 --restart-policy Never</code>). Khi kiểm tra <code>az container show --query \"containers[0].instanceView.events\"</code>, bạn thấy container thoát với mã <code>137</code>. Nguyên nhân khả dĩ nhất là gì và sửa thế nào?",
   "pa": [
    [
     "Exit <code>137</code> (<code>SIGKILL</code>) signals OOM; delete and recreate the group with higher <code>--memory</code>, as memory is immutable.",
     "Mã <code>137</code> (<code>SIGKILL</code>) báo hết RAM; phải xoá và tạo lại nhóm với <code>--memory</code> cao hơn vì không sửa tại chỗ được."
    ],
    [
     "Exit code <code>137</code> means pulling the private image failed; grant <code>AcrPull</code> to the group's system-assigned identity and run <code>az container restart</code>.",
     "Mã thoát <code>137</code> báo lỗi kéo ảnh riêng; gán vai trò <code>AcrPull</code> cho system-assigned identity của nhóm rồi chạy <code>az container restart</code>."
    ],
    [
     "Exit code <code>137</code> means <code>--restart-policy Never</code> cut the job short; update the existing container group in place to <code>--memory 3 --restart-policy OnFailure</code>.",
     "Mã thoát <code>137</code> nghĩa là <code>--restart-policy Never</code> đã cắt ngang job; cập nhật tại chỗ container group hiện có sang <code>--memory 3 --restart-policy OnFailure</code>."
    ],
    [
     "Exit code <code>137</code> indicates a port conflict on default port 80; run <code>az container exec</code> on the terminated container to inspect its logs.",
     "Mã thoát <code>137</code> là xung đột cổng 80 mặc định; chạy <code>az container exec</code> vào container đã dừng để đọc log bên trong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Exit code <code>137</code> corresponds to <code>SIGKILL</code>, typically triggered when a container exceeds its allocated memory in ACI. Because CPU, memory, and restart policy are immutable on an existing ACI container group, you must delete and recreate the group with more memory (and note that <code>az container exec</code> cannot attach to a terminated container, nor does ACI support system-assigned identity for ACR image pulls).",
   "gtVi": "Mã thoát <code>137</code> là tín hiệu <code>SIGKILL</code>, thường xảy ra khi container dùng quá giới hạn bộ nhớ được cấp trên ACI. Vì CPU, bộ nhớ và restart policy không thể sửa tại chỗ trên một container group đã tạo, bạn phải xoá và tạo lại với mức <code>--memory</code> cao hơn (ngoài ra <code>az container exec</code> không vào được container đã dừng, và kéo ảnh ACR trên ACI phải dùng user-assigned identity)."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>You receive a pipe-delimited export of Azure RBAC role assignments (Unix LF line endings, one record per line: <code>principal_type|principal|role|scope</code>) from a client subscription. Implement two Bash 3.2-compatible functions (using only bash builtins and standard POSIX utilities such as <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>, <code>printf</code>—no <code>az</code>, <code>jq</code>, <code>python</code>, or <code>node</code>):</p><ul><li><code>effective_roles \"$raw\" \"$principal\" \"$target_scope\"</code>: cleans the input and prints all unique role names assigned to <code>$principal</code> (regardless of <code>principal_type</code>) whose normalized <code>scope</code> covers normalized <code>$target_scope</code>, sorted with <code>LC_ALL=C sort</code> (one per line). If none match, print <code>NONE</code>.</li><li><code>audit_rbac \"$raw\"</code>: cleans and deduplicates records, then prints security findings sorted with <code>LC_ALL=C sort</code> (or <code>OK</code> if none).</li></ul><p><strong>Rules:</strong></p><ol><li><strong>Input cleaning:</strong> Ignore blank/whitespace-only lines (spaces/tabs only) and lines whose first non-space/tab character is <code>#</code>. Split by <code>|</code> and keep only lines with <strong>exactly 4 fields</strong> (so a trailing <code>|</code> such as <code>a|b|c|d|</code> has 5 fields and is ignored). Trim leading/trailing spaces and tabs around each field, and ignore the line if any of the 4 fields is empty. Normalize every scope (including <code>$target_scope</code>) by trimming spaces/tabs and stripping trailing <code>/</code> characters while keeping at least one <code>/</code> (so <code>/</code> or <code>//</code> normalizes to <code>/</code>). Compare <code>$principal</code> literally (exact match) against the trimmed <code>principal</code> field. Deduplicate identical <code>(principal_type, principal, role, scope)</code> records before auditing.</li><li><strong>Case sensitivity:</strong> Unlike Azure ARM, treat all string comparisons—including scopes, <code>/resourceGroups/</code>, <code>principal</code>, <code>principal_type</code>, and <code>role</code>—as strictly <strong>case-sensitive</strong>.</li><li><strong>Scope inheritance:</strong> Scope <code>S</code> covers target <code>T</code> (both normalized) if and only if <code>S == T</code>, OR <code>S == \"/\"</code>, OR <code>T</code> starts with <code>S + \"/\"</code>. Note that <code>.../rg-dev</code> does <em>not</em> cover <code>.../rg-dev-old</code>.</li><li><strong>Broad scope:</strong> A normalized scope is <em>broad</em> (management group, root, or subscription level) if it does <em>not</em> contain the exact substring <code>/resourceGroups/</code>.</li><li><strong>Audit findings:</strong><ul><li><code>DIRECT_USER &lt;principal&gt; &lt;role&gt; &lt;scope&gt;</code> for every deduplicated record with <code>principal_type == \"User\"</code>.</li><li><code>BROAD_SP &lt;principal&gt; &lt;role&gt; &lt;scope&gt;</code> for every deduplicated record with <code>principal_type == \"ServicePrincipal\"</code>, a broad scope, and role in {<code>Owner</code>, <code>Contributor</code>, <code>User Access Administrator</code>}.</li><li><code>TOO_MANY_OWNERS &lt;count&gt;</code> if the number of distinct <code>principal</code> values holding <code>Owner</code> at a broad scope is strictly greater than <code>3</code> (<code>&gt; 3</code>).</li></ul></li></ol>",
   "vi": "<p>Bạn nhận được bảng xuất gán quyền Azure RBAC phân cách bằng dấu <code>|</code> (xuống dòng kiểu Unix LF, mỗi dòng có dạng <code>principal_type|principal|role|scope</code>) từ subscription của khách hàng. Hãy cài đặt hai hàm Bash chạy được trên cả Bash 3.2 và Bash 5 (chỉ dùng builtin của bash và công cụ POSIX chuẩn như <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>, <code>printf</code>—không gọi <code>az</code>, <code>jq</code>, <code>python</code>, <code>node</code>):</p><ul><li><code>effective_roles \"$raw\" \"$principal\" \"$target_scope\"</code>: làm sạch dữ liệu và in tất cả tên role duy nhất được gán cho <code>$principal</code> (không lọc theo <code>principal_type</code>) mà <code>scope</code> đã chuẩn hoá phủ lên <code>$target_scope</code> đã chuẩn hoá, sắp xếp bằng <code>LC_ALL=C sort</code> (mỗi role một dòng). Nếu không khớp role nào, in <code>NONE</code>.</li><li><code>audit_rbac \"$raw\"</code>: làm sạch và khử trùng các bản ghi, rồi in các phát hiện rủi ro đã sắp xếp bằng <code>LC_ALL=C sort</code> (hoặc in <code>OK</code> nếu không có phát hiện nào).</li></ul><p><strong>Quy tắc:</strong></p><ol><li><strong>Làm sạch đầu vào:</strong> Bỏ qua dòng trống/chỉ gồm khoảng trắng/tab và dòng có ký tự đầu tiên khác khoảng trắng/tab là <code>#</code>. Tách theo <code>|</code> và chỉ giữ dòng có <strong>đúng 4 trường</strong> (nên dòng có dấu <code>|</code> thừa ở cuối như <code>a|b|c|d|</code> có 5 trường và bị bỏ qua). Cắt khoảng trắng và tab ở đầu/cuối từng trường, bỏ qua dòng nếu bất kỳ trường nào trong 4 trường rỗng. Chuẩn hoá mọi scope (kể cả <code>$target_scope</code>) bằng cách cắt khoảng trắng/tab đầu cuối và cắt các dấu <code>/</code> thừa ở cuối nhưng luôn giữ lại ít nhất một dấu <code>/</code> (nên <code>/</code> hay <code>//</code> đều thành <code>/</code>). So khớp <code>$principal</code> nguyên văn với trường <code>principal</code> đã cắt khoảng trắng. Khử trùng các bản ghi giống hệt nhau về <code>(principal_type, principal, role, scope)</code> trước khi kiểm toán.</li><li><strong>Phân biệt hoa thường:</strong> Khác với Azure ARM thực tế, mọi phép so khớp chuỗi—gồm scope, <code>/resourceGroups/</code>, <code>principal</code>, <code>principal_type</code> và <code>role</code>—đều <strong>phân biệt chữ hoa/thường</strong>.</li><li><strong>Kế thừa phạm vi:</strong> Phạm vi <code>S</code> phủ lên đích <code>T</code> (đều đã chuẩn hoá) khi và chỉ khi <code>S == T</code>, HOẶC <code>S == \"/\"</code>, HOẶC <code>T</code> bắt đầu bằng <code>S + \"/\"</code>. Chú ý <code>.../rg-dev</code> <em>không</em> phủ lên <code>.../rg-dev-old</code>.</li><li><strong>Phạm vi rộng (broad scope):</strong> Một scope đã chuẩn hoá là phạm vi rộng (cấp gốc, management group hoặc subscription) nếu nó <em>không</em> chứa đúng chuỗi con <code>/resourceGroups/</code>.</li><li><strong>Các phát hiện cần in:</strong><ul><li><code>DIRECT_USER &lt;principal&gt; &lt;role&gt; &lt;scope&gt;</code> cho mỗi bản ghi sau khử trùng có <code>principal_type == \"User\"</code>.</li><li><code>BROAD_SP &lt;principal&gt; &lt;role&gt; &lt;scope&gt;</code> cho mỗi bản ghi sau khử trùng có <code>principal_type == \"ServicePrincipal\"</code>, scope rộng, và role thuộc {<code>Owner</code>, <code>Contributor</code>, <code>User Access Administrator</code>}.</li><li><code>TOO_MANY_OWNERS &lt;count&gt;</code> nếu số lượng <code>principal</code> phân biệt giữ vai trò <code>Owner</code> ở scope rộng lớn hơn hẳn <code>3</code> (<code>&gt; 3</code>).</li></ul></li></ol>",
   "cho": "# Sample RBAC export data (dirty + edge cases)\nRAW_DIRTY=$(cat <<'EOF'\n# Client subscription RBAC export\n\n  Group | grp-dev | Contributor | /subscriptions/sub-01/resourceGroups/rg-labflow-dev/ \nGroup|grp-dev|Reader|/subscriptions/sub-01\nGroup|grp-dev|Owner|/subscriptions/sub-01/resourceGroups/rg-labflow-dev-old\nUser|u-alice|Owner|/subscriptions/sub-01\nUser|u-alice|Owner|/subscriptions/sub-01/\nUser|u-bob|Owner|/providers/Microsoft.Management/managementGroups/mg-root\nGroup|grp-ops|Owner|/subscriptions/sub-01\nServicePrincipal|sp-ci|Owner|/subscriptions/sub-01\nServicePrincipal|sp-sec|User Access Administrator|/subscriptions/sub-01\nServicePrincipal|sp-web|Contributor|/subscriptions/sub-01/resourceGroups/rg-labflow-prod\nServicePrincipal|sp-read|Reader|/subscriptions/sub-01\nGroup|grp-dev|Key Vault Secrets User|/subscriptions/sub-01/resourceGroups/rg-labflow-dev/providers/Microsoft.KeyVault/vaults/kv-dev\nbad|only-two-fields\nUser||Reader|/subscriptions/sub-01\nEOF\n)\n\nRAW_CLEAN=$(cat <<'EOF'\n# Clean baseline: 3 broad owners (allowed), RG-level owners do not count as broad\nGroup|grp-own-1|Owner|/subscriptions/sub-02\nGroup|grp-own-2|Owner|/subscriptions/sub-02\nGroup|grp-own-3|Owner|/providers/Microsoft.Management/managementGroups/mg-prod\nGroup|grp-rg-own|Owner|/subscriptions/sub-02/resourceGroups/rg-app\nServicePrincipal|sp-deploy|Contributor|/subscriptions/sub-02/resourceGroups/rg-app\nServicePrincipal|sp-monitor|Reader|/subscriptions/sub-02\nEOF\n)",
   "viet": "effective_roles() {\n  # write your solution here\n  :\n}\n\naudit_rbac() {\n  # write your solution here\n  :\n}",
   "chay": "printf '=== Case 1: effective roles on kv-dev ===\\n'\neffective_roles \"$RAW_DIRTY\" \"grp-dev\" \"/subscriptions/sub-01/resourceGroups/rg-labflow-dev/providers/Microsoft.KeyVault/vaults/kv-dev/\"\nprintf '=== Case 2: prefix boundary rg-labflow-dev-old ===\\n'\neffective_roles \"$RAW_DIRTY\" \"grp-dev\" \"/subscriptions/sub-01/resourceGroups/rg-labflow-dev-old\"\nprintf '=== Case 3: no matching roles ===\\n'\neffective_roles \"$RAW_DIRTY\" \"sp-web\" \"/subscriptions/sub-01/resourceGroups/rg-labflow-dev\"\nprintf '=== Case 4: audit dirty export ===\\n'\naudit_rbac \"$RAW_DIRTY\"\nprintf '=== Case 5: audit clean export ===\\n'\naudit_rbac \"$RAW_CLEAN\"",
   "giai": "effective_roles() {\n  local raw=\"$1\" principal=\"$2\" target=\"$3\"\n  local out\n  out=$(printf '%s\\n' \"$raw\" | awk -F'|' -v who=\"$principal\" -v tgt=\"$target\" '\n    function trim(s) { gsub(/^[ \\t]+|[ \\t]+$/, \"\", s); return s }\n    function norm(s) {\n      s = trim(s)\n      while (length(s) > 1 && substr(s, length(s), 1) == \"/\") s = substr(s, 1, length(s) - 1)\n      return s\n    }\n    BEGIN { tgt = norm(tgt) }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    NF != 4 { next }\n    {\n      pt = trim($1); p = trim($2); r = trim($3); sc = norm($4)\n      if (pt == \"\" || p == \"\" || r == \"\" || sc == \"\") next\n      if (p != who) next\n      if (sc == tgt || sc == \"/\" || substr(tgt, 1, length(sc) + 1) == sc \"/\") {\n        roles[r] = 1\n      }\n    }\n    END {\n      for (r in roles) print r\n    }\n  ' | LC_ALL=C sort)\n  if [ -z \"$out\" ]; then\n    printf 'NONE\\n'\n  else\n    printf '%s\\n' \"$out\"\n  fi\n}\n\naudit_rbac() {\n  local raw=\"$1\"\n  local out\n  out=$(printf '%s\\n' \"$raw\" | awk -F'|' '\n    function trim(s) { gsub(/^[ \\t]+|[ \\t]+$/, \"\", s); return s }\n    function norm(s) {\n      s = trim(s)\n      while (length(s) > 1 && substr(s, length(s), 1) == \"/\") s = substr(s, 1, length(s) - 1)\n      return s\n    }\n    function is_broad(sc) { return index(sc, \"/resourceGroups/\") == 0 }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    NF != 4 { next }\n    {\n      pt = trim($1); p = trim($2); r = trim($3); sc = norm($4)\n      if (pt == \"\" || p == \"\" || r == \"\" || sc == \"\") next\n      key = pt \"|\" p \"|\" r \"|\" sc\n      if (key in seen) next\n      seen[key] = 1\n      if (pt == \"User\") {\n        print \"DIRECT_USER \" p \" \" r \" \" sc\n      }\n      if (pt == \"ServicePrincipal\" && is_broad(sc) && (r == \"Owner\" || r == \"Contributor\" || r == \"User Access Administrator\")) {\n        print \"BROAD_SP \" p \" \" r \" \" sc\n      }\n      if (r == \"Owner\" && is_broad(sc)) {\n        owners[p] = 1\n      }\n    }\n    END {\n      c = 0\n      for (p in owners) c++\n      if (c > 3) print \"TOO_MANY_OWNERS \" c\n    }\n  ' | LC_ALL=C sort)\n  if [ -z \"$out\" ]; then\n    printf 'OK\\n'\n  else\n    printf '%s\\n' \"$out\"\n  fi\n}",
   "rubric": [
    [
     "clean-parse",
     "Ignores comments, blank/malformed lines, trims spaces, normalizes trailing slashes, and deduplicates records",
     "Bỏ qua dòng trống/chú thích/sai định dạng, cắt khoảng trắng, chuẩn hoá dấu / cuối và khử trùng bản ghi",
     1
    ],
    [
     "scope-boundary",
     "Computes effective_roles with path-boundary scope inheritance (rg-dev does not cover rg-dev-old) and prints NONE when empty",
     "Tính effective_roles đúng biên đường dẫn scope (rg-dev không phủ rg-dev-old) và in NONE khi rỗng",
     1
    ],
    [
     "audit-direct-sp",
     "Flags DIRECT_USER and BROAD_SP (Owner, Contributor, User Access Administrator at broad scopes only)",
     "Gắn cờ đúng DIRECT_USER và BROAD_SP (chỉ Owner, Contributor, User Access Administrator ở scope rộng)",
     1
    ],
    [
     "audit-owners-sort",
     "Counts distinct broad-scope Owners (> 3 threshold), prints OK when clean, and sorts deterministically with LC_ALL=C",
     "Đếm đúng số Owner phân biệt ở scope rộng (ngưỡng > 3), in OK khi sạch và sắp xếp bằng LC_ALL=C",
     1
    ]
   ],
   "sai": [
    [
     "prefix-without-slash",
     "substr(tgt, 1, length(sc) + 1) == sc \"/\"",
     "index(tgt, sc) == 1"
    ],
    [
     "missing-uaa-role",
     " || r == \"User Access Administrator\"",
     ""
    ],
    [
     "wrong-owner-threshold",
     "if (c > 3)",
     "if (c >= 3)"
    ],
    [
     "count-rg-owners-as-broad",
     "if (r == \"Owner\" && is_broad(sc))",
     "if (r == \"Owner\")"
    ],
    [
     "no-row-dedup",
     "if (key in seen) next",
     "# skip dedup"
    ]
   ],
   "dung": [
    [
     "index-with-slash-check",
     "substr(tgt, 1, length(sc) + 1) == sc \"/\"",
     "index(tgt, sc \"/\") == 1"
    ],
    [
     "regex-broad-check",
     "function is_broad(sc) { return index(sc, \"/resourceGroups/\") == 0 }",
     "function is_broad(sc) { return sc !~ /\\/resourceGroups\\// }"
    ]
   ],
   "ket_qua": "=== Case 1: effective roles on kv-dev ===\nContributor\nKey Vault Secrets User\nReader\n=== Case 2: prefix boundary rg-labflow-dev-old ===\nOwner\nReader\n=== Case 3: no matching roles ===\nNONE\n=== Case 4: audit dirty export ===\nBROAD_SP sp-ci Owner /subscriptions/sub-01\nBROAD_SP sp-sec User Access Administrator /subscriptions/sub-01\nDIRECT_USER u-alice Owner /subscriptions/sub-01\nDIRECT_USER u-bob Owner /providers/Microsoft.Management/managementGroups/mg-root\nTOO_MANY_OWNERS 4\n=== Case 5: audit clean export ===\nOK"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>During a network security review, you are given Azure NSG rule exports (Unix LF line endings, one rule per line: <code>name|priority|direction|access|source|port_spec</code>) and must evaluate whether inbound traffic reaches a VM. Implement two Bash 3.2-compatible functions using only bash builtins and standard POSIX utilities (no <code>az</code>, <code>jq</code>, <code>python</code>, or <code>node</code>):</p><ul><li><code>eval_nsg_inbound \"$rules\" \"$src\" \"$port\"</code>: evaluates a single NSG for an inbound flow from <code>$src</code> to integer destination port <code>$port</code>, printing <code>ALLOW &lt;rule_name&gt; &lt;priority&gt;</code> or <code>DENY &lt;rule_name&gt; &lt;priority&gt;</code> (printing <code>&lt;priority&gt;</code> as a canonical base-10 integer without leading zeros).</li><li><code>eval_vm_inbound \"$subnet_rules\" \"$nic_rules\" \"$src\" \"$port\"</code>: evaluates inbound traffic through both the subnet NSG and optional NIC NSG.</li></ul><p><strong>Rules:</strong></p><ol><li><strong>Input cleaning:</strong> Ignore blank/whitespace-only lines (spaces/tabs only) and lines starting with <code>#</code> (after optional leading spaces/tabs). Split by <code>|</code>, require <strong>exactly 6 fields</strong>, trim leading/trailing spaces and tabs on each field, and ignore the line if any of the 6 fields is empty. Keep only rules with <code>direction == \"Inbound\"</code>, base-10 integer <code>priority</code> (digits only) in <code>100..4096</code>, and <code>access</code> equal to <code>Allow</code> or <code>Deny</code>.</li><li><strong>Azure default inbound rules:</strong> Every NSG always includes these three default inbound rules in addition to valid custom rules:<ul><li><code>AllowVNetInBound</code> (priority <code>65000</code>, <code>Allow</code>, source <code>VirtualNetwork</code>, port <code>*</code>)</li><li><code>AllowAzureLoadBalancerInBound</code> (priority <code>65001</code>, <code>Allow</code>, source <code>AzureLoadBalancer</code>, port <code>*</code>)</li><li><code>DenyAllInBound</code> (priority <code>65500</code>, <code>Deny</code>, source <code>*</code>, port <code>*</code>)</li></ul></li><li><strong>Matching and priority:</strong><ul><li>All string matching is <strong>case-sensitive and literal</strong> as specified here (no extra Azure service-tag semantics beyond the <code>VirtualNetwork</code> rule below—for example, <code>Internet</code> only matches literal <code>Internet</code>).</li><li>A rule's <code>source</code> matches <code>$src</code> if it is <code>*</code>, equals <code>$src</code>, OR is <code>VirtualNetwork</code> while <code>$src</code> is <code>VirtualNetwork</code> or starts with <code>snet-</code> or <code>vnet-</code>.</li><li>A rule's <code>port_spec</code> matches <code>$port</code> only if it is <code>*</code>, a single base-10 integer equal to <code>$port</code>, OR an inclusive range <code>start-end</code> of two base-10 integers with <code>start &lt;= port &lt;= end</code>; any other format (such as comma-separated lists like <code>80,443</code>) does not match.</li><li>Evaluate matching rules in <strong>numeric ascending</strong> priority order (lowest number first); the first matching rule decides the outcome. If two matching rules have the same numeric priority, the one appearing earlier in input order wins.</li></ul></li><li><strong>Dual-layer VM evaluation (<code>eval_vm_inbound</code>):</strong><ul><li>Evaluate <code>$subnet_rules</code> first. If denied, print <code>DENY subnet &lt;rule_name&gt; &lt;priority&gt;</code> immediately.</li><li>If allowed and <code>$nic_rules</code> is literally <code>NONE</code>, print <code>ALLOW subnet &lt;rule_name&gt; &lt;priority&gt;</code>.</li><li>Otherwise evaluate <code>$nic_rules</code>. If denied, print <code>DENY nic &lt;nic_rule&gt; &lt;nic_priority&gt;</code>; if allowed, print <code>ALLOW both &lt;subnet_rule&gt;+&lt;nic_rule&gt;</code>.</li></ul></li></ol>",
   "vi": "<p>Trong buổi rà soát bảo mật mạng, bạn nhận bảng xuất quy tắc NSG của Azure (xuống dòng kiểu Unix LF, mỗi dòng một quy tắc: <code>name|priority|direction|access|source|port_spec</code>) và cần xác định lưu lượng chiều vào (Inbound) có tới được VM hay không. Hãy cài đặt hai hàm Bash chạy được trên cả Bash 3.2 và Bash 5, chỉ dùng builtin của bash và công cụ POSIX chuẩn (không gọi <code>az</code>, <code>jq</code>, <code>python</code>, <code>node</code>):</p><ul><li><code>eval_nsg_inbound \"$rules\" \"$src\" \"$port\"</code>: đánh giá một NSG đơn cho luồng vào từ <code>$src</code> tới cổng đích nguyên <code>$port</code>, in ra <code>ALLOW &lt;rule_name&gt; &lt;priority&gt;</code> hoặc <code>DENY &lt;rule_name&gt; &lt;priority&gt;</code> (in <code>&lt;priority&gt;</code> ở dạng số nguyên thập phân chuẩn, không có số 0 đứng đầu).</li><li><code>eval_vm_inbound \"$subnet_rules\" \"$nic_rules\" \"$src\" \"$port\"</code>: đánh giá luồng vào đi qua cả NSG của subnet và NSG tuỳ chọn của NIC.</li></ul><p><strong>Quy tắc:</strong></p><ol><li><strong>Làm sạch đầu vào:</strong> Bỏ qua dòng trống/chỉ gồm khoảng trắng/tab và dòng bắt đầu bằng <code>#</code> (sau khoảng trắng/tab tuỳ chọn). Tách theo <code>|</code>, yêu cầu <strong>đúng 6 trường</strong>, cắt khoảng trắng và tab ở đầu/cuối từng trường, bỏ qua dòng nếu bất kỳ trường nào trong 6 trường rỗng. Chỉ giữ quy tắc có <code>direction == \"Inbound\"</code>, <code>priority</code> là số nguyên thập phân (chỉ gồm chữ số) trong <code>100..4096</code>, và <code>access</code> là <code>Allow</code> hoặc <code>Deny</code>.</li><li><strong>Ba quy tắc Inbound mặc định của Azure:</strong> Mọi NSG luôn có thêm ba quy tắc mặc định sau bên cạnh các quy tắc tuỳ chỉnh hợp lệ:<ul><li><code>AllowVNetInBound</code> (priority <code>65000</code>, <code>Allow</code>, nguồn <code>VirtualNetwork</code>, cổng <code>*</code>)</li><li><code>AllowAzureLoadBalancerInBound</code> (priority <code>65001</code>, <code>Allow</code>, nguồn <code>AzureLoadBalancer</code>, cổng <code>*</code>)</li><li><code>DenyAllInBound</code> (priority <code>65500</code>, <code>Deny</code>, nguồn <code>*</code>, cổng <code>*</code>)</li></ul></li><li><strong>Khớp luật và độ ưu tiên:</strong><ul><li>Mọi phép so khớp chuỗi đều <strong>phân biệt hoa thường và đúng nguyên văn</strong> theo quy tắc nêu tại đây (không mở rộng thêm ngữ nghĩa service tag của Azure ngoài quy tắc <code>VirtualNetwork</code> bên dưới—ví dụ <code>Internet</code> chỉ khớp đúng chuỗi <code>Internet</code>).</li><li><code>source</code> khớp <code>$src</code> nếu là <code>*</code>, bằng đúng <code>$src</code>, HOẶC là <code>VirtualNetwork</code> khi <code>$src</code> là <code>VirtualNetwork</code> hoặc bắt đầu bằng <code>snet-</code> hay <code>vnet-</code>.</li><li><code>port_spec</code> chỉ khớp <code>$port</code> nếu là <code>*</code>, một số nguyên thập phân đơn bằng <code>$port</code>, HOẶC một dải đóng <code>start-end</code> gồm hai số nguyên thập phân thoả <code>start &lt;= port &lt;= end</code>; mọi định dạng khác (như danh sách cách nhau bằng dấu phẩy <code>80,443</code>) đều coi là không khớp.</li><li>Xét các luật khớp theo <strong>thứ tự số học tăng dần</strong> của priority (số nhỏ trước); luật khớp đầu tiên quyết định kết quả. Nếu hai luật khớp có cùng giá trị priority, ưu tiên luật xuất hiện trước trong đầu vào.</li></ul></li><li><strong>Đánh giá hai lớp (<code>eval_vm_inbound</code>):</strong><ul><li>Đánh giá <code>$subnet_rules</code> trước. Nếu bị chặn, in ngay <code>DENY subnet &lt;rule_name&gt; &lt;priority&gt;</code>.</li><li>Nếu qua được và <code>$nic_rules</code> là đúng chuỗi <code>NONE</code>, in <code>ALLOW subnet &lt;rule_name&gt; &lt;priority&gt;</code>.</li><li>Ngược lại, đánh giá tiếp <code>$nic_rules</code>. Nếu NIC chặn, in <code>DENY nic &lt;nic_rule&gt; &lt;nic_priority&gt;</code>; nếu cả hai đều cho qua, in <code>ALLOW both &lt;subnet_rule&gt;+&lt;nic_rule&gt;</code>.</li></ul></li></ol>",
   "cho": "# Sample NSG rule exports\nNSG_DATA_OPEN=$(cat <<'EOF'\n# Only custom allow rule, no deny-vnet-in (Azure default AllowVNetInBound still active)\n  allow-pg-app | 200 | Inbound | Allow | snet-app | 5432 \ndeny-out-pg|100|Outbound|Deny|*|5432\nbad-rule-missing-fields|100|Inbound\nEOF\n)\n\nNSG_DATA_LOCKED=$(cat <<'EOF'\n# Numeric priority test: 1000 vs 200\ndeny-vnet-in|1000|Inbound|Deny|VirtualNetwork|*\nallow-pg-app|200|Inbound|Allow|snet-app|5432\nallow-gw-mgr|300|Inbound|Allow|GatewayManager|65200-65535\nignore-bad-prio|99|Inbound|Deny|*|*\nEOF\n)\n\nNSG_WEB_SUBNET=$(cat <<'EOF'\nallow-https|100|Inbound|Allow|Internet|443\nallow-8080|110|Inbound|Allow|Internet|8080\nEOF\n)\n\nNSG_WEB_NIC=$(cat <<'EOF'\nallow-https-only|100|Inbound|Allow|Internet|443\nEOF\n)",
   "viet": "eval_nsg_inbound() {\n  # write your solution here\n  :\n}\n\neval_vm_inbound() {\n  # write your solution here\n  :\n}",
   "chay": "printf '=== Single NSG checks ===\\n'\nprintf 'open/web->5432: '; eval_nsg_inbound \"$NSG_DATA_OPEN\" \"snet-web\" 5432\nprintf 'open/inet->5432: '; eval_nsg_inbound \"$NSG_DATA_OPEN\" \"Internet\" 5432\nprintf 'open/lb->80: '; eval_nsg_inbound \"$NSG_DATA_OPEN\" \"AzureLoadBalancer\" 80\nprintf 'locked/app->5432: '; eval_nsg_inbound \"$NSG_DATA_LOCKED\" \"snet-app\" 5432\nprintf 'locked/web->5432: '; eval_nsg_inbound \"$NSG_DATA_LOCKED\" \"snet-web\" 5432\nprintf 'locked/peered->22: '; eval_nsg_inbound \"$NSG_DATA_LOCKED\" \"vnet-hub\" 22\nprintf 'locked/gwmgr->65250: '; eval_nsg_inbound \"$NSG_DATA_LOCKED\" \"GatewayManager\" 65250\nprintf '=== Dual-layer VM checks ===\\n'\nprintf 'dual/443: '; eval_vm_inbound \"$NSG_WEB_SUBNET\" \"$NSG_WEB_NIC\" \"Internet\" 443\nprintf 'dual/8080: '; eval_vm_inbound \"$NSG_WEB_SUBNET\" \"$NSG_WEB_NIC\" \"Internet\" 8080\nprintf 'dual/22: '; eval_vm_inbound \"$NSG_WEB_SUBNET\" \"$NSG_WEB_NIC\" \"Internet\" 22\nprintf 'subnet-only/8080: '; eval_vm_inbound \"$NSG_WEB_SUBNET\" \"NONE\" \"Internet\" 8080",
   "giai": "eval_nsg_inbound() {\n  local rules=\"$1\" src=\"$2\" port=\"$3\"\n  printf '%s\\n' \"$rules\" | awk -F'|' -v src=\"$src\" -v port=\"$port\" '\n    function trim(s) { gsub(/^[ \\t]+|[ \\t]+$/, \"\", s); return s }\n    function src_match(rs, s) {\n      if (rs == \"*\" || rs == s) return 1\n      if (rs == \"VirtualNetwork\" && (s == \"VirtualNetwork\" || index(s, \"snet-\") == 1 || index(s, \"vnet-\") == 1)) return 1\n      return 0\n    }\n    function port_match(rp, p,   parts) {\n      if (rp == \"*\") return 1\n      if (index(rp, \"-\") > 0) {\n        if (rp !~ /^[0-9]+-[0-9]+$/) return 0\n        split(rp, parts, \"-\")\n        return (p + 0 >= parts[1] + 0 && p + 0 <= parts[2] + 0)\n      }\n      if (rp !~ /^[0-9]+$/) return 0\n      return (rp + 0 == p + 0)\n    }\n    function consider(nm, pr, acc, rs, rp) {\n      if (!src_match(rs, src) || !port_match(rp, port)) return\n      if (!found || pr + 0 < best_pr + 0) {\n        found = 1; best_nm = nm; best_pr = pr + 0\n        best_acc = (acc == \"Allow\" ? \"ALLOW\" : \"DENY\")\n      }\n    }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    NF != 6 { next }\n    {\n      nm = trim($1); pr = trim($2); dir = trim($3); acc = trim($4); rs = trim($5); rp = trim($6)\n      if (nm == \"\" || pr == \"\" || dir == \"\" || acc == \"\" || rs == \"\" || rp == \"\") next\n      if (dir != \"Inbound\") next\n      if (pr !~ /^[0-9]+$/ || pr + 0 < 100 || pr + 0 > 4096) next\n      if (acc != \"Allow\" && acc != \"Deny\") next\n      consider(nm, pr, acc, rs, rp)\n    }\n    END {\n      consider(\"AllowVNetInBound\", 65000, \"Allow\", \"VirtualNetwork\", \"*\")\n      consider(\"AllowAzureLoadBalancerInBound\", 65001, \"Allow\", \"AzureLoadBalancer\", \"*\")\n      consider(\"DenyAllInBound\", 65500, \"Deny\", \"*\", \"*\")\n      printf \"%s %s %d\\n\", best_acc, best_nm, best_pr\n    }\n  '\n}\n\neval_vm_inbound() {\n  local sub_rules=\"$1\" nic_rules=\"$2\" src=\"$3\" port=\"$4\"\n  local sub_res s_acc s_nm s_pr nic_res n_acc n_nm n_pr\n  sub_res=$(eval_nsg_inbound \"$sub_rules\" \"$src\" \"$port\")\n  read -r s_acc s_nm s_pr <<EOF\n$sub_res\nEOF\n  if [ \"$s_acc\" = \"DENY\" ]; then\n    printf 'DENY subnet %s %s\\n' \"$s_nm\" \"$s_pr\"\n    return 0\n  fi\n  if [ \"$nic_rules\" = \"NONE\" ]; then\n    printf 'ALLOW subnet %s %s\\n' \"$s_nm\" \"$s_pr\"\n    return 0\n  fi\n  nic_res=$(eval_nsg_inbound \"$nic_rules\" \"$src\" \"$port\")\n  read -r n_acc n_nm n_pr <<EOF\n$nic_res\nEOF\n  if [ \"$n_acc\" = \"DENY\" ]; then\n    printf 'DENY nic %s %s\\n' \"$n_nm\" \"$n_pr\"\n  else\n    printf 'ALLOW both %s+%s\\n' \"$s_nm\" \"$n_nm\"\n  fi\n}",
   "rubric": [
    [
     "parse-inbound",
     "Cleans input, skips comments/malformed/Outbound/out-of-range rules, and includes all 3 Azure default inbound rules",
     "Làm sạch đầu vào, bỏ chú thích/dòng sai/luật Outbound/ngoài 100..4096 và đủ 3 luật Inbound mặc định của Azure",
     1
    ],
    [
     "match-src-port",
     "Matches VirtualNetwork (including snet-/vnet-), wildcards, exact ports, and start-end port ranges",
     "Khớp đúng VirtualNetwork (gồm snet-/vnet-), ký tự *, cổng đơn và dải cổng start-end",
     1
    ],
    [
     "numeric-priority",
     "Selects the lowest numeric priority rule (e.g., 200 beats 1000)",
     "Chọn đúng luật có priority nhỏ nhất theo số học (vd 200 thắng 1000)",
     1
    ],
    [
     "dual-layer-nsg",
     "Evaluates subnet NSG then NIC NSG (both must allow unless NIC is NONE) with exact output format",
     "Đánh giá NSG subnet rồi NSG NIC (cả hai phải cho qua trừ khi NIC là NONE) đúng định dạng output",
     1
    ]
   ],
   "sai": [
    [
     "lexicographic-priority",
     "pr + 0 < best_pr + 0",
     "\"\" pr < \"\" best_pr"
    ],
    [
     "ignore-direction-filter",
     "if (dir != \"Inbound\") next",
     "# forgot Inbound filter"
    ],
    [
     "missing-default-vnet-rule",
     "consider(\"AllowVNetInBound\", 65000, \"Allow\", \"VirtualNetwork\", \"*\")",
     "# missing default AllowVNetInBound"
    ],
    [
     "no-port-range-support",
     "if (index(rp, \"-\") > 0) {",
     "if (0) {"
    ],
    [
     "subnet-allow-skips-nic",
     "if [ \"$nic_rules\" = \"NONE\" ]; then",
     "if [ \"$s_acc\" = \"ALLOW\" ]; then"
    ]
   ],
   "dung": [
    [
     "regex-vnet-prefix",
     "index(s, \"snet-\") == 1 || index(s, \"vnet-\") == 1",
     "s ~ /^(snet|vnet)-/"
    ]
   ],
   "ket_qua": "=== Single NSG checks ===\nopen/web->5432: ALLOW AllowVNetInBound 65000\nopen/inet->5432: DENY DenyAllInBound 65500\nopen/lb->80: ALLOW AllowAzureLoadBalancerInBound 65001\nlocked/app->5432: ALLOW allow-pg-app 200\nlocked/web->5432: DENY deny-vnet-in 1000\nlocked/peered->22: DENY deny-vnet-in 1000\nlocked/gwmgr->65250: ALLOW allow-gw-mgr 300\n=== Dual-layer VM checks ===\ndual/443: ALLOW both allow-https+allow-https-only\ndual/8080: DENY nic DenyAllInBound 65500\ndual/22: DENY subnet DenyAllInBound 65500\nsubnet-only/8080: ALLOW subnet allow-8080 110"
  }
 ]
});
