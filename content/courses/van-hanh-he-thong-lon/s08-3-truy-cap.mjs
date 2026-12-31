import { bai, code } from './s03-bai.mjs';

const example = `
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
`;

export default bai({
  title: "8.3 — Infrastructure access: SSH keys only, bastions, MFA, offboarding and session logs|||8.3 — Truy cập hạ tầng: chỉ khoá SSH, máy trung chuyển, MFA, thu hồi quyền khi nghỉ việc và nhật ký phiên",
  slug: 'vhl-8-3-truy-cap',
  description: "Kiểm giá trị SSH có hiệu lực trên tệp tạm, thiết kế đường quản trị qua máy trung chuyển và kiểm thu hồi quyền khi nhân sự rời đội.",
  file: 'truy-cap.sh',
  output: `
before
kbdinteractiveauthentication yes
passwordauthentication yes
permitrootlogin no
pubkeyauthentication yes
after
kbdinteractiveauthentication no
passwordauthentication no
permitrootlogin no
pubkeyauthentication yes
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">An engineer leaves the team on Friday. On Monday a scheduled task still uses a credential issued to that engineer. The administrator removed the person's account from the dashboard, but the task can still connect to a server. Nobody has checked the other paths into the system.</p>
<p>You will inspect the effective SSH settings of a disposable configuration, design access through a bastion and prepare a test that proves an offboarding decision reached every enforcement point.</p>
<h3>Who can reach the machine?</h3>
<p>Start with a list of ways an operator can act. An SSH session, a cloud console, a deployment job and an emergency account may all lead to the same machine. Removing access in one place says very little about the others.</p>
<p>A bastion is a controlled intermediate machine or service. An operator connects to it and reaches a private target through the approved route. The target should accept management traffic only from authorised paths. The bastion itself needs a narrow set of administrators and a recovery plan.</p>
<pre><code class="language-text">operator → identity check + MFA → bastion → private host
                 ↓                  ↓              ↓
              decision          session ID      action log</code></pre>
<p>An SSH tunnel carries a connection through an authenticated SSH session. For example, an authorised operator might use a private database console through a managed route. The network team should know which destinations and services that route permits. The <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux lesson on SSH</a> covers the client mechanics.</p>
<h3>Keys and a second factor</h3>
<p>An SSH public key lets the server verify possession of the corresponding private key. Each person should have a separate identity. A shared key makes it difficult to tell who used it and forces you to replace it for everyone when a single person leaves.</p>
<p>Multi-factor authentication, or MFA, requires evidence from more than one factor. Turn it on for administration consoles and the access service. A private key alone is not evidence that a second factor was checked. If MFA is enforced at the bastion, verify that all approved management routes pass through it.</p>
<p>For a team of twenty people with access to six hosts, local account lists can create 20 × 6 = 120 grants. A departing operator may have six separate entries. A central identity service with short-lived credentials can simplify that review, provided that the hosts actually enforce its decisions.</p>
<h3>Check what the SSH server will use</h3>
<p>A file can contain the line you expected while the effective setting differs. Included files and conditional blocks can matter. Read the effective configuration for the intended connection, and keep a tested recovery path before changing a live system.</p>
<p>This exercise uses OpenSSH's ssh-keygen and sshd tools. It creates a temporary host key and a private configuration in the current directory. It does not start a server, open a connection or read any existing SSH key. The host key is only for the test. Use an ordinary account in a disposable environment with these tools installed.</p>
<p>Save the code as <code>truy-cap.sh</code> and run the command below.</p>
<!-- lab -->
<p>The first configuration permits password and keyboard-interactive authentication. The second disables both, keeps public-key authentication enabled and denies root login. The script normalises the spelling of option names because OpenSSH builds can differ in capitalisation.</p>
<p>This is an effective-configuration check. It does not prove that a particular person has a working key, that the network accepts the connection or that a second factor is required. Test those separately in an authorised staging environment.</p>
<h3>Putting it into a real system</h3>
<p>The following is a reference fragment for an SSH server with key authentication and MFA provided by an approved access gateway. It assumes the gateway is the only permitted route. Do not copy it over a live configuration without checking the site's authentication design.</p>
<!-- real -->
<p>Keep the existing administrative session open while a second authorised operator tests a new connection. Check the effective settings for the intended user and source using the server's configuration test facility. Verify that the intended key works and that the disallowed authentication methods are rejected. If a site uses keyboard-interactive authentication for MFA, disabling it can break that design.</p>
<p>For a change to a bastion, test the target path as well as the first hop. A login to the intermediate service alone says little about whether the operator can reach the intended destination. Record the time, identity, approved target and session reference.</p>
<h3>What should a session record contain?</h3>
<p>A useful record links the person's identity to the target and to the approval for the work. Keep the start and end time, the result and enough context to investigate a change. If the organisation records terminal output, review who can see it. A terminal can display a private record or a credential.</p>
<p>For offboarding, revoke the identity, remove group memberships, invalidate outstanding credentials and close active sessions where required. Transfer ownership of scheduled jobs to a service identity. Review emergency access, repository permissions, deployment tokens and third-party consoles. Verify the outcome with a controlled former-user fixture rather than trying the former employee's credentials.</p>
<p><strong>How to verify a handover.</strong> Suppose the departing engineer owned a weekly export. The group removes her dashboard account and creates a new service identity for the job. A successful run under the new identity establishes that the export still works. It says little about whether the old identity can also start one.</p>
<p>Ask the owner of each control to provide evidence. The identity service can report disabled membership. The bastion can report active sessions. The scheduler can show the account assigned to the job. The target can confirm that requests from the revoked test account are refused. Put the time of each check next to the result.</p>
<p>If the group originally had six host grants and you can verify five removals, the coverage is five divided by six, or about 83%. Keep the case open for the sixth host. It may simply be offline, in which case you need a check when it comes back. The operational question is whether the former grant will take effect again at that point.</p>
<h3>Common mistakes</h3>
<p>A team removes the public key and assumes every existing session has ended. The session may still be active. Check the current connections and revoke or terminate them through the approved process.</p>
<p>Another team treats possession of a key as a complete access design. If every person uses the same account and the same key, the session record cannot identify the individual. Give each operator a separate identity.</p>
<h3>When volume grows tenfold</h3>
<p>With hundreds of hosts, manual account lists become hard to audit. Use a central source of grants, short-lived access and periodic reconciliation against the hosts. Keep an independent recovery path for an identity-provider outage and exercise it under supervision.</p>
<h3>Abuse and defence</h3>
<p>A long-lived administrative credential can outlast the task that justified it. Limit scope and lifetime, alert on unexpected use and restrict forwarding to approved destinations. Review sessions granted outside ordinary working hours with the responsible team.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which two settings changed in the lab?</p>
<details><summary>Show the result</summary><p>PasswordAuthentication and KbdInteractiveAuthentication changed from yes to no. PubkeyAuthentication stayed yes and PermitRootLogin stayed no.</p></details>
<p><strong>Advanced.</strong> Change the second configuration to permit keyboard-interactive authentication only alongside the existing key setting. What does the test establish?</p>
<details><summary>One solution</summary><p>Set KbdInteractiveAuthentication to yes in the generated configuration while leaving PasswordAuthentication no in the second pass. The output reports the two methods separately. It cannot establish that MFA is enforced or that any particular user can log in.</p></details>
<p><strong>LabFlow.</strong> List the paths available to a departing operator. For each, write a revocation action, an owner and evidence of completion. Include a running session and an abandoned scheduled job.</p>
<h3>Check your understanding</h3>
<p>1. What does the lab's effective configuration prove? A. MFA is active. B. The selected settings were parsed. C. The network is reachable.</p>
<details><summary>Answer</summary><p>B is the scope of the check. A needs a factor test. C requires a connection test.</p></details>
<p>2. Which action covers an open session? A. Revoke or close it explicitly. B. Rename the host. C. Delete a dashboard link.</p>
<details><summary>Answer</summary><p>A addresses the active connection. B and C can leave it running.</p></details>
<p>3. A team shares one key. What is difficult to prove? A. The disk size. B. The server name. C. Who used it.</p>
<details><summary>Answer</summary><p>C is obscured by the shared identity. A and B are unrelated.</p></details>
<p>4. Why test the target after reaching the bastion? A. To skip approval. B. To prove the full route works. C. To disable monitoring.</p>
<details><summary>Answer</summary><p>B checks both hops. A and C remove controls without establishing access.</p></details>
<h3>At an interview</h3>
<p><strong>“How do you disable password login safely?”</strong></p>
<p>“I'd confirm that the approved key path works and check whether the site uses keyboard-interactive authentication for a second factor. I'd keep a recovery session open and test the effective settings before closing it.”</p>
<p><strong>“What does offboarding mean for a scheduled job?”</strong></p>
<p>“I'd move it to a service identity with narrow permissions, revoke the former operator's access and verify the next run. I'd also check whether the old identity still owns any active sessions.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-4-lo-du-lieu">Lesson 8.4</a> you will use the same controls during a suspected data leak.</p>
`,
  vi: `
<p class="lead">Một kỹ sư rời đội vào thứ sáu. Thứ hai, công việc đặt lịch vẫn dùng thông tin đăng nhập cấp cho bạn ấy. Quản trị viên đã gỡ tài khoản khỏi bảng điều khiển mà công việc vẫn nối được máy chủ. Chưa ai kiểm những đường vào khác.</p>
<p>Bạn sẽ xem thiết lập SSH có hiệu lực trên cấu hình tạm, thiết kế đường qua máy trung chuyển và chuẩn bị phép thử chứng minh quyết định thu hồi đã tới từng nơi thực thi.</p>
<h3>Ai tới được máy?</h3>
<p>Bắt đầu bằng danh sách những đường người vận hành có thể hành động. Phiên SSH, bảng điều khiển đám mây, công việc triển khai và tài khoản khẩn đều có thể dẫn tới cùng máy. Gỡ quyền ở một nơi cho biết rất ít về những nơi khác.</p>
<p>Máy trung chuyển (bastion) là máy hoặc dịch vụ trung gian được kiểm soát. Người vận hành nối tới đó rồi vào máy riêng qua đường đã duyệt. Máy đích chỉ nên nhận lưu lượng quản trị từ đường được phép. Bản thân máy trung chuyển cần ít người quản trị và có kế hoạch phục hồi.</p>
<pre><code class="language-text">người trực → kiểm danh tính + MFA → trung chuyển → máy riêng
                  ↓                      ↓             ↓
             quyết định              mã phiên       nhật ký</code></pre>
<p>Đường hầm SSH (SSH tunnel) mang một kết nối qua phiên SSH đã xác thực. Chẳng hạn, người có quyền dùng bảng điều khiển cơ sở dữ liệu riêng qua đường quản lý. Đội mạng cần biết đường ấy cho tới những đích và dịch vụ nào. Cách dùng phía khách đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3</a>.</p>
<h3>Khoá và yếu tố thứ hai</h3>
<p>Khoá công khai SSH cho máy chủ kiểm tra bên kia có khoá riêng tương ứng. Mỗi người nên có danh tính riêng. Khoá dùng chung khiến khó biết ai dùng và buộc đổi cho mọi người khi một người rời đội.</p>
<p>Xác thực nhiều yếu tố (MFA) cần bằng chứng từ nhiều hơn một yếu tố. Bật cho bảng điều khiển quản trị và dịch vụ truy cập. Chỉ có khoá riêng chưa chứng minh đã kiểm yếu tố thứ hai. Nếu MFA đặt ở máy trung chuyển, kiểm mọi đường quản trị được phép đều đi qua đó.</p>
<p>Đội hai mươi người có quyền trên sáu máy thì danh sách tài khoản cục bộ có thể tạo 20 × 6 = 120 lượt cấp quyền. Người rời đội có thể có sáu mục riêng. Dịch vụ danh tính tập trung với quyền ngắn hạn giúp rà dễ hơn nếu các máy thực sự áp dụng quyết định ấy.</p>
<h3>Kiểm máy chủ SSH sẽ dùng gì</h3>
<p>Tệp có thể chứa đúng dòng bạn mong đợi mà giá trị thực tế lại khác. Tệp nạp kèm và khối điều kiện đều có thể ảnh hưởng. Xem cấu hình hiệu lực cho kết nối dự kiến và giữ đường phục hồi đã thử trước khi đổi hệ thống thật.</p>
<p>Bài thử dùng ssh-keygen và sshd của OpenSSH. Mã tạo khoá máy chủ tạm và cấu hình riêng trong thư mục hiện tại. Nó không bật máy chủ, không mở kết nối và không đọc khoá SSH có sẵn. Khoá máy chủ chỉ dùng cho phép thử. Dùng tài khoản thường trong môi trường thử có hai công cụ này.</p>
<p>Lưu mã thành <code>truy-cap.sh</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Cấu hình đầu cho phép mật khẩu và xác thực tương tác qua bàn phím. Cấu hình sau tắt cả hai, giữ khoá công khai và cấm đăng nhập root. Mã quy tên tuỳ chọn về chữ thường vì các bản OpenSSH có thể in hoa khác nhau.</p>
<p>Đây là phép kiểm cấu hình hiệu lực. Nó chưa chứng minh một người có khoá dùng được, mạng nhận kết nối hay có yêu cầu yếu tố thứ hai. Thử riêng các phần ấy trong môi trường được phép.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Đoạn dưới là cấu hình tham khảo cho máy SSH dùng khoá, có MFA ở cổng truy cập đã duyệt. Giả định cổng ấy là đường duy nhất được phép. Đừng chép đè cấu hình thật khi chưa xem thiết kế xác thực tại nơi đó.</p>
<!-- real -->
<p>Giữ phiên quản trị hiện có trong khi người thứ hai được phép thử kết nối mới. Kiểm thiết lập hiệu lực cho đúng người và nguồn bằng công cụ kiểm cấu hình của máy chủ. Xác minh khoá dự kiến dùng được, phương thức bị cấm bị từ chối. Nếu nơi đó dùng xác thực tương tác cho MFA, tắt nó có thể làm hỏng thiết kế.</p>
<p>Khi đổi máy trung chuyển, thử cả đường tới đích. Đăng nhập được vào máy giữa chưa cho biết người trực tới được nơi cần làm việc hay không. Ghi giờ, danh tính, đích đã duyệt và mã phiên.</p>
<h3>Nhật ký phiên cần gì?</h3>
<p>Bản ghi hữu ích nối danh tính với đích và quyết định duyệt công việc. Giữ giờ bắt đầu, kết thúc, kết quả và đủ ngữ cảnh để điều tra thay đổi. Nếu tổ chức ghi cả đầu ra thiết bị đầu cuối, rà ai được xem. Màn hình có thể hiện dữ liệu riêng hoặc thông tin đăng nhập.</p>
<p>Khi người rời đội, thu hồi danh tính, gỡ khỏi nhóm, vô hiệu thông tin còn hạn và đóng phiên đang hoạt động khi cần. Chuyển việc đặt lịch sang danh tính dịch vụ. Rà quyền khẩn, kho mã, mã triển khai và bảng điều khiển bên thứ ba. Kiểm kết quả bằng tài khoản thử đã thu hồi thay vì dùng thông tin của người cũ.</p>
<p><strong>Kiểm bàn giao thế nào?</strong> Giả sử người rời đội phụ trách xuất tệp hằng tuần. Đội gỡ tài khoản bảng điều khiển rồi tạo danh tính dịch vụ cho công việc. Lần chạy thành công bằng danh tính mới cho biết vẫn xuất được. Bạn còn cần biết danh tính cũ có thể khởi động việc ấy không.</p>
<p>Nhờ người phụ trách từng nơi đưa bằng chứng. Dịch vụ danh tính báo tư cách thành viên đã bị vô hiệu. Máy trung chuyển báo phiên đang hoạt động. Bộ đặt lịch cho biết tài khoản gắn với việc. Máy đích xác nhận tài khoản thử đã thu hồi bị từ chối. Ghi giờ từng phép kiểm cạnh kết quả.</p>
<p>Nếu trước có sáu lượt cấp quyền trên máy mà đã kiểm gỡ được năm, độ phủ là năm chia sáu, khoảng 83%. Giữ phiếu mở cho máy thứ sáu. Có thể nó chỉ đang tắt, vậy cần kiểm lúc bật lại. Câu hỏi là khi ấy quyền cũ có hiệu lực trở lại không.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội gỡ khoá công khai rồi tưởng mọi phiên đã kết thúc. Phiên cũ có thể vẫn hoạt động. Kiểm kết nối hiện tại rồi thu hồi hoặc kết thúc theo quy trình đã duyệt.</p>
<p>Đội khác coi có khoá là đủ. Nếu ai cũng dùng cùng tài khoản và khoá, bản ghi phiên khó chỉ ra từng người. Hãy cấp danh tính riêng.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với hàng trăm máy, danh sách tài khoản thủ công khó kiểm toán. Dùng nguồn cấp quyền tập trung, quyền ngắn hạn và đối chiếu định kỳ với từng máy. Giữ đường phục hồi riêng khi dịch vụ danh tính hỏng và diễn tập có giám sát.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Thông tin quản trị sống lâu có thể tồn tại sau khi công việc đã xong. Giới hạn phạm vi và hạn dùng, cảnh báo khi dùng bất thường và chỉ cho chuyển tiếp tới đích đã duyệt. Rà phiên ngoài giờ bình thường với đội phụ trách.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Hai thiết lập nào thay đổi trong lab?</p>
<details><summary>Xem kết quả</summary><p>PasswordAuthentication và KbdInteractiveAuthentication đổi từ yes sang no. PubkeyAuthentication vẫn yes, PermitRootLogin vẫn no.</p></details>
<p><strong>Nâng cao.</strong> Cho cấu hình thứ hai bật xác thực tương tác cùng thiết lập khoá hiện tại. Phép kiểm cho biết gì?</p>
<details><summary>Xem cách làm</summary><p>Đặt KbdInteractiveAuthentication thành yes trong cấu hình sinh ra, giữ PasswordAuthentication no ở lượt sau. Kết quả báo riêng hai cách. Nó chưa chứng minh MFA được thi hành hay người cụ thể đăng nhập được.</p></details>
<p><strong>Áp vào LabFlow.</strong> Liệt kê đường vào của người sắp rời đội. Mỗi đường ghi thao tác thu hồi, người phụ trách và bằng chứng hoàn tất. Tính cả phiên đang chạy và việc đặt lịch bị bỏ quên.</p>
<h3>Tự kiểm tra</h3>
<p>1. Cấu hình hiệu lực trong lab chứng minh gì? A. MFA đang chạy. B. Thiết lập được đọc. C. Mạng vào được.</p>
<details><summary>Đáp án</summary><p>B đúng phạm vi kiểm. A cần thử yếu tố xác thực. C cần thử kết nối.</p></details>
<p>2. Cách nào xử lý phiên đang mở? A. Thu hồi hoặc đóng riêng. B. Đổi tên máy. C. Xoá liên kết bảng điều khiển.</p>
<details><summary>Đáp án</summary><p>A tác động tới kết nối. B và C có thể để nó chạy tiếp.</p></details>
<p>3. Cùng dùng một khoá thì khó chứng minh gì? A. Dung lượng đĩa. B. Tên máy. C. Ai đã dùng.</p>
<details><summary>Đáp án</summary><p>C bị che bởi danh tính chung. A và B không liên quan.</p></details>
<p>4. Sao phải thử máy đích sau khi vào máy trung chuyển? A. Bỏ duyệt. B. Kiểm cả đường hoạt động. C. Tắt giám sát.</p>
<details><summary>Đáp án</summary><p>B kiểm cả hai chặng. A và C bỏ kiểm soát mà chưa chứng minh truy cập.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em tắt đăng nhập mật khẩu an toàn thế nào?”</strong></p>
<p>“Em thử đường dùng khoá đã duyệt và xem nơi đó có dùng xác thực tương tác cho yếu tố thứ hai không. Em giữ phiên phục hồi rồi kiểm cấu hình có hiệu lực trước khi đóng.”</p>
<p><strong>“Người rời đội thì việc đặt lịch của họ xử lý sao?”</strong></p>
<p>“Em chuyển việc sang danh tính dịch vụ có quyền hẹp, thu hồi quyền người cũ và kiểm lần chạy kế tiếp. Em còn xem họ có phiên nào đang mở không.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-4-lo-du-lieu">Bài 8.4</a>, bạn sẽ dùng các kiểm soát ấy khi nghi lộ dữ liệu.</p>
`,
});
