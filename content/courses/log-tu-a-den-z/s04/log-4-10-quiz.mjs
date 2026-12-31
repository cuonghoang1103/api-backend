/**
 * 4.10 — Kiểm tra Chương 4 (soạn 24/11/2026, agent lgz). 15 câu; đáp số dựa trên output thật OUT['s04/*'] (bộ EVTX mẫu công khai).
 * Phân bố đáp án: A ×4 (3, 7, 11, 15) · B ×4 (1, 5, 9, 13) · C ×4 (2, 6, 10, 14) · D ×3 (4, 8, 12).
 */
export default {
  title: '4.10 — Chapter 4 quiz|||4.10 — Kiểm tra Chương 4',
  slug: 'log-4-10-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười lăm câu đọc sự kiện thật và đoán chuyện gì đã xảy ra: Logon Type, Sub Status, Logon ID, split token, đoán mật khẩu SMB, cờ UAC, 4740, 1102/104, 4719, chuỗi tắt sạch, Kernel-Power 41, dịch vụ named pipe, 4688 thiếu dòng lệnh, chiếm phiên RDP, loại trừ Defender.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>The event IDs you must know</h2>
<p class="lead">Fifteen questions built on the real sample events of this chapter. For each one, name the field that proves your answer.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read Logon Type, Sub Status and Logon ID of 4624/4625 and follow a session.</li>
<li>I can read an account's history (4720/4722/4738/4732/4726) and decode UAC flags.</li>
<li>I know the five tampering signals (1102, 104, 7040 on EventLog, 4719, 4616).</li>
<li>I can tell a clean restart from a crash or power loss.</li>
<li>I can spot PsExec, a malicious service, a suspicious task, RDP hijacking and a Defender exclusion in the logs.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Những mã sự kiện phải thuộc</h2>
<p class="lead">Mười lăm câu dựa trên các sự kiện mẫu thật của chương. Với mỗi câu, gọi tên trường chứng minh câu trả lời của bạn.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được Logon Type, Sub Status và Logon ID của 4624/4625 và lần theo một phiên.</li>
<li>Tôi đọc được lịch sử một tài khoản (4720/4722/4738/4732/4726) và giải mã cờ UAC.</li>
<li>Tôi biết năm dấu hiệu can thiệp (1102, 104, 7040 trên EventLog, 4719, 4616).</li>
<li>Tôi phân biệt được khởi động lại sạch với sập máy hoặc mất điện.</li>
<li>Tôi nhận ra PsExec, dịch vụ độc, tác vụ đáng ngờ, chiếm phiên RDP và loại trừ Defender trong log.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 1200,
    questions: [
      {
        question: 'A simulated 4624 event shows LogonType 10 and IpAddress 192.0.2.10. How did the user log on?|||Sự kiện 4624 giả lập ghi LogonType 10 và IpAddress 192.0.2.10. Người dùng đăng nhập thế nào?',
        options: [
          'At the local keyboard of the machine|||Tại bàn phím trực tiếp của máy',
          'Via Remote Desktop from the listed address|||Qua Remote Desktop từ địa chỉ đã ghi',
          'Via a shared folder over SMB|||Qua thư mục chia sẻ bằng SMB',
          'As a Windows service starting up|||Khi khởi động dịch vụ Windows',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 4.1: type 10 = RemoteInteractive (RDP); 2 = keyboard, 3 = network (SMB), 5 = service.|||VI: Bài 4.1: type 10 = RemoteInteractive (RDP); 2 = bàn phím, 3 = mạng (SMB), 5 = dịch vụ.',
      },
      {
        question: 'In a lab, 71 events 4625 for demo_user show Sub Status 0xC0000064. What does the code mean?|||Trong lab, 71 sự kiện 4625 của demo_user có Sub Status 0xC0000064. Mã này nghĩa là gì?',
        options: [
          'The password is wrong for an existing user|||Sai mật khẩu của người dùng đã tồn tại',
          'The account is locked out|||Tài khoản bị khoá',
          'The user name does not exist|||Tên người dùng không tồn tại',
          'The account is disabled|||Tài khoản bị vô hiệu hoá',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 4.1: 0xC0000064 = bad user name; 0xC000006A wrong password, 0xC0000234 locked out, 0xC0000072 disabled. One server, steady rhythm → a task/service with a deleted account.|||VI: Bài 4.1: 0xC0000064 = tên người dùng sai; 0xC000006A sai mật khẩu, 0xC0000234 bị khoá, 0xC0000072 bị tắt. Một máy chủ, nhịp đều → tác vụ/dịch vụ dùng tài khoản đã bị xoá.',
      },
      {
        question: 'How do you correlate an RDP logon with later events that carry its session ID?|||Làm sao nối lần đăng nhập RDP với sự kiện sau đó có ID phiên tương ứng?',
        options: [
          'Match the logon ID in the relevant field|||So logon ID ở trường tương ứng',
          'Match the original event’s EventRecordID|||Khớp EventRecordID của sự kiện ban đầu',
          'Match only the source IP address|||Chỉ khớp địa chỉ IP nguồn',
          'Match all events in the first five minutes|||Khớp mọi sự kiện trong năm phút đầu',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Use the 4624 TargetLogonId to match SubjectLogonId on actions and TargetLogonId on logoff where applicable.|||Dùng TargetLogonId của 4624 để so với SubjectLogonId ở thao tác và TargetLogonId khi đăng xuất nếu có.',
      },
      {
        question: 'An administrator logs on once at the keyboard, but you see two 4624 at the same millisecond, one with ElevatedToken %%1842 and one with %%1843, each pointing to the other. Why?|||Một quản trị viên đăng nhập một lần tại bàn phím, nhưng bạn thấy hai 4624 cùng mili giây, một cái ElevatedToken %%1842 và một cái %%1843, cái này trỏ sang cái kia. Vì sao?',
        options: [
          'Two administrators logged on at the same time|||Hai quản trị viên đăng nhập cùng lúc',
          'Forwarding duplicated the original log entry|||Chuyển tiếp log tạo bản sao của mục ban đầu',
          'The session switched to a different account|||Phiên chuyển sang tài khoản khác',
          'UAC created paired elevated and limited tokens|||UAC tạo cặp token nâng quyền và giới hạn',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 4.1, records 10512/10513: Linked points to each other; %%1842 = Yes (elevated), %%1843 = No. Count it as one logon.|||VI: Bài 4.1, bản ghi 10512/10513: Linked trỏ vào nhau; %%1842 = Yes (nâng quyền), %%1843 = No. Đếm là một lần đăng nhập.',
      },
      {
        question: 'A simulated log shows 3,561 failures in 163 seconds from one IP with changing workstation names. What is the likeliest explanation?|||Log giả lập có 3.561 lần thất bại trong 163 giây từ một IP với tên máy thay đổi. Khả năng cao nhất là gì?',
        options: [
          'A user repeatedly mistyping a password|||Người dùng liên tục gõ sai mật khẩu',
          'An automated series of password guesses|||Một chuỗi thử mật khẩu tự động',
          'A service retrying with an old password|||Dịch vụ thử lại bằng mật khẩu cũ',
          'A domain controller repeating a sync request|||Domain controller lặp lại yêu cầu đồng bộ',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 4.1: ~22 attempts per second is no human; the random client name is a tool fingerprint. Watch for the first 4624 from that IP.|||VI: Bài 4.1: ~22 lần mỗi giây thì không phải người; tên máy khách ngẫu nhiên là dấu vân tay của công cụ. Canh 4624 đầu tiên từ IP đó.',
      },
      {
        question: 'A 4738 shows OldUacValue 0x15 → NewUacValue 0x210 with %%2048 %%2050 %%2089. What changed?|||Một 4738 có OldUacValue 0x15 → NewUacValue 0x210 kèm %%2048 %%2050 %%2089. Cái gì đã đổi?',
        options: [
          'Disabled, password required, no password expiry|||Đã tắt, cần mật khẩu, mật khẩu không hết hạn',
          'Enabled, password optional, password expires|||Đã bật, mật khẩu tuỳ chọn, mật khẩu hết hạn',
          'Enabled, password required, no password expiry|||Đã bật, cần mật khẩu, mật khẩu không hết hạn',
          'Enabled, password required, password expires|||Đã bật, cần mật khẩu, mật khẩu hết hạn',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 4.2: %%(2048+n) = bit n off, %%(2080+n) = bit n on; bit 0 disabled, bit 2 password not required, bit 9 don\u2019t expire password.|||VI: Bài 4.2: %%(2048+n) = tắt bit n, %%(2080+n) = bật bit n; bit 0 bị tắt, bit 2 không cần mật khẩu, bit 9 mật khẩu không hết hạn.',
      },
      {
        question: 'An account keeps getting locked every morning. In 4740 on the domain controller, which field tells you which machine caused it?|||Một tài khoản sáng nào cũng bị khoá. Trong 4740 trên domain controller, trường nào cho biết máy nào gây ra?',
        options: [
          'Caller Computer Name|||Caller Computer Name',
          'Computer in the System section|||Computer trong phần System',
          'SubjectUserName in EventData|||SubjectUserName trong EventData',
          'EventRecordID in the System section|||EventRecordID trong phần System',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 4.2: Computer is the DC that wrote the event; Caller Computer Name is the source of the bad attempts (old phone, mapped drive, service).|||VI: Bài 4.2: Computer là DC đã ghi sự kiện; Caller Computer Name là nguồn các lần thử sai (điện thoại cũ, ổ mạng, dịch vụ).',
      },
      {
        question: 'An attacker clears the Security log and then the Application log. Which events are written?|||Kẻ tấn công xoá log Security rồi log Application. Những sự kiện nào được ghi?',
        options: [
          '104 in Security and 1102 in Application|||104 trong Security và 1102 trong Application',
          '6006 in System and 104 in Application|||6006 trong System và 104 trong Application',
          '1102 in Security and 1102 in Application|||1102 trong Security và 1102 trong Application',
          '1102 in Security and 104 in System|||1102 trong Security và 104 trong System',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 4.3: 1102 is the first record of the cleared Security log (with Subject and Logon ID); every other cleared log gets a 104 in System with data.Channel.|||VI: Bài 4.3: 1102 là bản ghi đầu tiên của log Security đã xoá (kèm Subject và Logon ID); mọi log khác bị xoá có một 104 trong System kèm data.Channel.',
      },
      {
        question: 'In a test log, event 4719 lists AuditPolicyChanges %%8448 and %%8450. What changed for that subcategory?|||Trong log thử nghiệm, sự kiện 4719 ghi AuditPolicyChanges %%8448 và %%8450. Nhóm con đó thay đổi gì?',
        options: [
          'Success auditing was enabled for all subcategories|||Audit thành công được bật cho mọi nhóm con',
          'Success and failure auditing were both removed|||Audit thành công và thất bại đều bị bỏ',
          'Failure auditing was enabled for all subcategories|||Audit thất bại được bật cho mọi nhóm con',
          'Both audit settings were left unchanged|||Cả hai cấu hình audit được giữ nguyên',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: %%8448 removes Success auditing and %%8450 removes Failure auditing. Check the actor and surrounding changes to determine the cause.|||VI: %%8448 bỏ audit thành công và %%8450 bỏ audit thất bại. Kiểm tra người thực hiện và các thay đổi xung quanh để xác định nguyên nhân.',
      },
      {
        question: 'Which sequence shows a planned shutdown followed by boot in the Windows System log?|||Chuỗi nào cho thấy tắt máy có kế hoạch rồi khởi động trong log System của Windows?',
        options: [
          '41 → 6008 → 12 → 6005 → 6013|||41 → 6008 → 12 → 6005 → 6013',
          '6005 → 1074 → 6006 → 41 → 6008|||6005 → 1074 → 6006 → 41 → 6008',
          '1074 → 6006 → 13 → 12 → 6005|||1074 → 6006 → 13 → 12 → 6005',
          '42 → 107 → 6013 → 41 → 6008|||42 → 107 → 6013 → 41 → 6008',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 4.4, 2-vss_7-System: 1074 by svchost (Service pack, Planned) → 6006 → 109 → 13 → 12 → 6005/6013, about 21 s of downtime. 41/6008 = unclean; 42/107 = sleep.|||VI: Bài 4.4, 2-vss_7-System: 1074 do svchost (Service pack, Planned) → 6006 → 109 → 13 → 12 → 6005/6013, gián đoạn khoảng 21 giây. 41/6008 = không sạch; 42/107 = ngủ.',
      },
      {
        question: 'After a sudden reboot you find Kernel-Power 41 with BugcheckCode 0 and PowerButtonTimestamp 0, and no System 1001. Most likely cause?|||Sau một lần khởi động lại đột ngột bạn thấy Kernel-Power 41 có BugcheckCode 0 và PowerButtonTimestamp 0, không có System 1001. Nguyên nhân nhiều khả năng nhất?',
        options: [
          'A power loss or a hard hang|||Mất điện hoặc máy treo cứng',
          'A recorded driver bug check|||Lỗi driver có ghi mã bug check',
          'A long press of the power button|||Nhấn giữ nút nguồn',
          'A planned Windows Update restart|||Khởi động lại có kế hoạch do Windows Update',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 4.4 (Microsoft Event ID 41 guide): BugcheckCode ≠ 0 = stop error, PowerButtonTimestamp ≠ 0 = button held, all zero = the machine stopped without warning.|||VI: Bài 4.4 (hướng dẫn Event ID 41 của Microsoft): BugcheckCode ≠ 0 = lỗi dừng, PowerButtonTimestamp ≠ 0 = giữ nút nguồn, tất cả bằng 0 = máy dừng không báo trước.',
      },
      {
        question: 'A simulated 7045 event shows a service launching cmd.exe to write to a named pipe, followed by 7009. What best explains the sequence?|||Sự kiện 7045 giả lập ghi service chạy cmd.exe để ghi vào named pipe, tiếp theo là 7009. Điều gì giải thích chuỗi này?',
        options: [
          'A driver installation that failed during startup|||Cài driver thất bại lúc khởi động',
          'A scheduled update that restarted a service|||Bản cập nhật theo lịch khởi động lại service',
          'A network service waiting for a client login|||Dịch vụ mạng chờ client đăng nhập',
          'A service entry that triggers a pipe connection|||Mục service kích hoạt kết nối tới pipe',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The command writes to the pipe but does not register as a service. The Service Control Manager times out waiting for it.|||Lệnh ghi vào pipe nhưng không đăng ký như service. Service Control Manager chờ rồi hết hạn.',
      },
      {
        question: 'On a Windows 10 machine every 4688 has a CommandLine field, but it is always empty. Why?|||Trên một máy Windows 10, 4688 nào cũng có trường CommandLine nhưng luôn rỗng. Vì sao?',
        options: [
          'Every process started without any arguments|||Mọi tiến trình khởi động không có đối số',
          'Command-line auditing is disabled by policy|||Chính sách chưa bật ghi dòng lệnh',
          'The machine lacks the Sysmon service|||Máy thiếu dịch vụ Sysmon',
          'The event log was cleared before export|||Log sự kiện bị xoá trước khi xuất',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 4.6: Microsoft: "By default Process Command Line field is empty." Turn on the policy (Lesson 5.5).|||VI: Bài 4.6: Microsoft: "By default Process Command Line field is empty." Hãy bật chính sách (Bài 5.5).',
      },
      {
        question: 'A simulated RDP trace shows a session transfer, then 4779 for demo_a and 4778 for demo_b on the same connection. What changed?|||Trace RDP giả lập ghi chuyển phiên, rồi 4779 của demo_a và 4778 của demo_b trên cùng kết nối. Điều gì thay đổi?',
        options: [
          'The original user signed out and closed the session|||Người dùng ban đầu đăng xuất và đóng phiên',
          'A network interruption reconnected the same account|||Mạng gián đoạn rồi kết nối lại cùng tài khoản',
          'A different user session took over the RDP connection|||Phiên người dùng khác tiếp quản kết nối RDP',
          'The server repeated the first event under the same account|||Server lặp lại sự kiện đầu với cùng tài khoản',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The connection and client stay the same while the account changes. This suggests a session takeover and warrants checking authorisation.|||Kết nối và client vẫn giữ nguyên nhưng tài khoản thay đổi. Đây là dấu hiệu tiếp quản phiên, cần kiểm tra quyền thực hiện.',
      },
      {
        question: 'A simulated Defender 5007 event adds C:\\Lab\\Tools under Exclusions\\Paths. What does that mean?|||Sự kiện Defender 5007 giả lập thêm C:\\Lab\\Tools vào Exclusions\\Paths. Điều này nghĩa là gì?',
        options: [
          'The folder was added to the list of scan exclusions|||Thư mục được loại khỏi phạm vi quét',
          'The folder was quarantined by Defender|||Defender cách ly thư mục',
          'Real-time protection was turned off globally|||Bảo vệ thời gian thực bị tắt toàn hệ thống',
          'Tamper Protection blocked the configuration change|||Tamper Protection chặn thay đổi cấu hình',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 4.8: 5007 = configuration changed; an exclusion means "do not scan here" (T1685). Quarantine = 1117, RTP off = 5001, Tamper Protection = 5013.|||VI: Bài 4.8: 5007 = đổi cấu hình; loại trừ nghĩa là "đừng quét ở đây" (T1685). Cách ly = 1117, tắt RTP = 5001, Tamper Protection = 5013.',
      },
    ],
  },
};
