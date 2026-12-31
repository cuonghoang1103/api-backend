/**
 * 5.9 — Kiểm tra Chương 5 (soạn 24/11/2026, agent lgz). 12 câu; đáp số dựa trên output thật OUT['s05/*'] (bộ EVTX mẫu công khai, Get-WinEventMau).
 * Phân bố đáp án: A ×3 (3, 6, 9) · B ×3 (1, 8, 11) · C ×3 (2, 5, 12) · D ×3 (4, 7, 10).
 */
export default {
  title: '5.9 — Chapter 5 quiz|||5.9 — Kiểm tra Chương 5',
  slug: 'log-5-9-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười hai câu về đọc log Windows bằng dòng lệnh: thứ tự mặc định của Get-WinEvent, Properties và ToXml, vì sao Message rỗng, luật AND/OR của FilterHashtable, bẫy Level 0 của Security, ID trùng giữa nhà cung cấp, giới hạn XPath, Suppress, wevtutil qe /rd, suy ra audit policy từ log, Sysmon 0x1010 vào lsass, WEF RenderedText.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>Command line, audit policy and Sysmon</h2>
<p class="lead">Twelve questions on the real outputs of this chapter. Answer, then explain which command or field proves it.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a .evtx with Get-WinEvent, get fields by name and group/count/export the result.</li>
<li>I can write a FilterHashtable, an XPath and a QueryList with Suppress — and know what XPath cannot do.</li>
<li>I can use wevtutil qe/epl/al and recognise wevtutil cl in 4688.</li>
<li>I can tell from a log which audit subcategories were on, and turn them on.</li>
<li>I can read Sysmon 1, 3, 8, 10, 11, 13 and explain a web shell, an LSASS read and an injection.</li>
<li>I can pull logs from many machines and explain WEF.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Dòng lệnh, audit policy và Sysmon</h2>
<p class="lead">Mười hai câu trên output thật của chương. Trả lời, rồi giải thích lệnh hay trường nào chứng minh điều đó.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được tệp .evtx bằng Get-WinEvent, lấy trường theo tên và gom/đếm/xuất kết quả.</li>
<li>Tôi viết được FilterHashtable, XPath và QueryList có Suppress — và biết XPath không làm được gì.</li>
<li>Tôi dùng được wevtutil qe/epl/al và nhận ra wevtutil cl trong 4688.</li>
<li>Nhìn log tôi biết những subcategory kiểm toán nào đã bật, và biết cách bật.</li>
<li>Tôi đọc được Sysmon 1, 3, 8, 10, 11, 13 và giải thích được webshell, đọc LSASS và tiêm mã.</li>
<li>Tôi kéo được log từ nhiều máy và giải thích được WEF.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
      {
        question: 'Get-WinEvent -Path x.evtx -MaxEvents 3 returns which events?|||Get-WinEvent -Path x.evtx -MaxEvents 3 trả về những sự kiện nào?',
        options: [
          'The three oldest events|||Ba sự kiện cũ nhất',
          'The three newest events|||Ba sự kiện mới nhất',
          'Three randomly selected events|||Ba sự kiện chọn ngẫu nhiên',
          'The three highest-severity events|||Ba sự kiện nghiêm trọng nhất',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 5.1: newest first by default; -Oldest reverses it. (wevtutil qe is the opposite: oldest first unless /rd:true.)|||VI: Bài 5.1: mặc định mới nhất trước; -Oldest đảo lại. (wevtutil qe thì ngược lại: cũ nhất trước trừ khi /rd:true.)',
      },
      {
        question: 'An exported .evtx has event data but an empty Message column on another computer. Why?|||File .evtx xuất ra có dữ liệu sự kiện nhưng cột Message trống trên máy khác. Vì sao?',
        options: [
          'The export omitted all event data fields|||Bản xuất bỏ hết trường dữ liệu sự kiện',
          'The reader needs administrator rights to view text|||Máy đọc cần quyền quản trị để xem văn bản',
          'The reader lacks the provider’s message resources|||Máy đọc thiếu mẫu thông báo của provider',
          'Get-WinEvent always hides messages from files|||Get-WinEvent luôn ẩn thông báo đọc từ file',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 5.1 Step 4: the file stores data, not text. Fix: wevtutil al (locale metadata) or WEF RenderedText (Lesson 5.7). Report on fields, not Message.|||VI: Bài 5.1 Bước 4: tệp lưu dữ liệu, không lưu câu chữ. Cách xử lý: wevtutil al (siêu dữ liệu ngôn ngữ) hoặc WEF RenderedText (Bài 5.7). Báo cáo trên trường, không trên Message.',
      },
      {
        question: '@{ LogName = \'Security\'; Id = 4624, 4625; StartTime = $t } means…|||@{ LogName = \'Security\'; Id = 4624, 4625; StartTime = $t } nghĩa là…',
        options: [
          'Security AND (4624 OR 4625) AND after $t|||Security AND (4624 OR 4625) AND sau $t',
          'Security OR 4624 OR 4625 OR after $t|||Security OR 4624 OR 4625 OR sau $t',
          'Security AND 4624 AND 4625 AND after $t|||Security AND 4624 AND 4625 AND sau $t',
          'Security AND 4624 AND before $t|||Security AND 4624 AND trước $t',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 5.2: keys AND, values inside one key OR. On the ForwardedEvents sample: 429 + 130 = 559.|||VI: Bài 5.2: các khoá AND, các giá trị trong một khoá OR. Trên mẫu ForwardedEvents: 429 + 130 = 559.',
      },
      {
        question: 'On a collector, @{ LogName = \'Security\'; Level = 4 } returns almost nothing although there are 650 audit events. Why?|||Trên một máy gom, @{ LogName = \'Security\'; Level = 4 } gần như không trả gì dù có 650 sự kiện kiểm toán. Vì sao?',
        options: [
          'The Security log is encrypted at rest|||Log Security được mã hoá trên đĩa',
          'Level is an invalid key in a filter hashtable|||Level là key không hợp lệ trong hashtable lọc',
          'The audit events use Level 3 for warnings|||Sự kiện audit dùng Level 3 cho cảnh báo',
          'The audit events use Level 0 rather than 4|||Sự kiện audit dùng Level 0 thay vì 4',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 5.2 Step 4: 650 × Level 0; Event Viewer only displays "Information". Keywords = Audit Failure returned exactly the 130 failures.|||VI: Bài 5.2 Bước 4: 650 × Level 0; Event Viewer chỉ hiển thị là "Information". Keywords = Audit Failure trả đúng 130 lần thất bại.',
      },
      {
        question: 'A query using only @{ Id = 4625 } finds 38 events but no Security failures. What did the sample show?|||Truy vấn chỉ dùng @{ Id = 4625 } tìm thấy 38 sự kiện nhưng không có lỗi trong Security. Mẫu của bài cho thấy gì?',
        options: [
          'The collector duplicated failed logons from Security|||Collector nhân đôi lượt đăng nhập lỗi từ Security',
          'The filter includes every Kerberos failure|||Bộ lọc gồm mọi lỗi Kerberos',
          'Another provider uses 4625 in Application|||Provider khác dùng 4625 trong Application',
          'The filter counts successful logons as failures|||Bộ lọc tính đăng nhập thành công là thất bại',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 5.2 Step 5: always pair Id with LogName or ProviderName — the same lesson as ID 1000 in 3.6 and the LoadPerf "crashes" of Lab 5.|||VI: Bài 5.2 Bước 5: luôn đi kèm Id với LogName hoặc ProviderName — cùng bài học với ID 1000 ở 3.6 và "lần sập" LoadPerf của Lab 5.',
      },
      {
        question: 'Which XPath uses a function unsupported by the Windows Event Log service?|||XPath nào dùng hàm mà dịch vụ Windows Event Log không hỗ trợ?',
        options: [
          '*[EventData[Data[@Name=\'TargetUserName\' and contains(., \'adm\')]]]|||*[EventData[Data[@Name=\'TargetUserName\' and contains(., \'adm\')]]]',
          '*[System[EventID=4625] and EventData[Data[@Name=\'SubStatus\']!=\'0xc000006a\']]|||*[System[EventID=4625] and EventData[Data[@Name=\'SubStatus\']!=\'0xc000006a\']]',
          '*[System[TimeCreated[timediff(@SystemTime) <= 3600000]]]|||*[System[TimeCreated[timediff(@SystemTime) <= 3600000]]]',
          '*[EventData[Data[@Name=\'TargetUserName\']=\'demo\']]|||*[EventData[Data[@Name=\'TargetUserName\']=\'demo\']]',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 5.3: a subset of XPath 1.0 — no contains()/starts-with(); timediff() and band() are Windows extras. Narrow with XPath, finish with Where-Object -like.|||VI: Bài 5.3: tập con XPath 1.0 — không có contains()/starts-with(); timediff() và band() là phần thêm của Windows. Thu hẹp bằng XPath, làm nốt bằng Where-Object -like.',
      },
      {
        question: 'In a QueryList, what does <Suppress> do?|||Trong một QueryList, <Suppress> làm gì?',
        options: [
          'Delete matching events from the underlying log|||Xoá sự kiện khớp khỏi log gốc',
          'Hide matching events from all Event Viewer users|||Ẩn sự kiện khớp với mọi người dùng Event Viewer',
          'Raise the priority of matching events|||Tăng độ ưu tiên của sự kiện khớp',
          'Exclude matches from this query’s results|||Loại sự kiện khớp khỏi kết quả truy vấn này',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 5.3 Step 4 and the attacker’s corner: the events stay in the log; a malicious Suppress in a saved query or WEF subscription hides them from you.|||VI: Bài 5.3 Bước 4 và góc hacker: sự kiện vẫn nằm trong log; một Suppress độc hại trong truy vấn đã lưu hay subscription WEF giấu chúng khỏi bạn.',
      },
      {
        question: 'A test shows 149 wevtutil.exe launches in ten seconds and event 1102 under the same logon ID. What is the best hypothesis?|||Phép thử ghi 149 lần chạy wevtutil.exe trong mười giây và sự kiện 1102 cùng logon ID. Giả thuyết nào hợp lý nhất?',
        options: [
          'The session likely exported logs for backup|||Phiên đó có thể đã xuất log để sao lưu',
          'The session likely cleared multiple logs|||Phiên đó có thể đã xoá nhiều log',
          'The session likely restarted Windows Update|||Phiên đó có thể đã khởi động lại Windows Update',
          'The session likely enabled process auditing|||Phiên đó có thể đã bật audit tiến trình',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 5.4 Step 3: count per Logon ID + time window, correlate with 1102/104 and the log’s first record (01:47:07). An export would not produce a 1102.|||VI: Bài 5.4 Bước 3: đếm theo Logon ID + khung giờ, đối chiếu với 1102/104 và bản ghi đầu tiên của log (01:47:07). Xuất log thì không sinh 1102.',
      },
      {
        question: 'A lab PC records 4688 but omits command lines. Which policy adds them?|||Máy lab có sự kiện 4688 nhưng thiếu dòng lệnh. Chính sách nào bổ sung chúng?',
        options: [
          'Include command line in process creation events|||Include command line in process creation events',
          'Audit Process Creation in Advanced Audit Policy|||Audit Process Creation trong Advanced Audit Policy',
          'Turn on PowerShell Script Block Logging|||Turn on PowerShell Script Block Logging',
          'Enable Sysmon DNS Query logging|||Bật ghi DNS Query trong Sysmon',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 5.5: 4688 exists, so Process Creation is already audited; the empty field is the separate command-line policy.|||VI: Bài 5.5: đã có 4688 nghĩa là Process Creation đã được kiểm toán; trường rỗng là do chính sách dòng lệnh riêng.',
      },
      {
        question: 'In a simulated Sysmon event 10, what does GrantedAccess 0x1010 indicate?|||Trong sự kiện Sysmon 10 giả lập, GrantedAccess 0x1010 cho biết gì?',
        options: [
          'Permission to write into process memory|||Quyền ghi vào bộ nhớ tiến trình',
          'Permission to create a new remote thread|||Quyền tạo thread từ xa mới',
          'Permission to terminate the target process|||Quyền kết thúc tiến trình đích',
          'Query and read access to the target process memory|||Quyền truy vấn và đọc bộ nhớ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The mask includes limited query and memory read permissions. It alone cannot establish what data was read.|||Mask gồm quyền truy vấn giới hạn và đọc bộ nhớ. Chỉ từ mask không thể xác định đã đọc dữ liệu gì.',
      },
      {
        question: 'A simulated Sysmon 1 event shows ParentImage w3wp.exe and Image cmd.exe. What does it establish?|||Sự kiện Sysmon 1 giả lập ghi ParentImage w3wp.exe và Image cmd.exe. Có thể khẳng định gì?',
        options: [
          'The command shell restarted the web worker|||Trình lệnh đã khởi động lại worker web',
          'The web worker launched a command shell|||Worker web đã mở trình lệnh',
          'An RDP client launched the web worker|||Client RDP đã mở worker web',
          'Windows Update launched the command shell|||Windows Update đã mở trình lệnh',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The parent launched the child process. Check the request context before deciding whether this was a web shell.|||Tiến trình cha đã mở tiến trình con. Kiểm tra ngữ cảnh request trước khi kết luận đó là web shell.',
      },
      {
        question: 'Why do events read from a WEF collector (ForwardedEvents) often show a Message even on Linux?|||Vì sao sự kiện đọc từ máy gom WEF (ForwardedEvents) thường hiện được Message kể cả trên Linux?',
        options: [
          'Linux loads the provider’s original Windows DLLs|||Linux nạp DLL Windows gốc của provider',
          'The collector translates every event into English|||Collector dịch mọi sự kiện sang tiếng Anh',
          'RenderedText includes the message rendered at the source|||RenderedText chứa thông báo đã dựng ở nguồn',
          'ForwardedEvents replaces data fields with event IDs|||ForwardedEvents thay trường dữ liệu bằng event ID',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 5.7 Step 4: 653/653 events carry RenderingInfo (Message, Task "Logon", Keyword "Audit Failure"); the data fields are still there too.|||VI: Bài 5.7 Bước 4: 653/653 sự kiện mang RenderingInfo (Message, Task "Logon", Keyword "Audit Failure"); các trường dữ liệu vẫn còn nguyên.',
      },
    ],
  },
};
