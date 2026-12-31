/**
 * 3.9 — Kiểm tra Chương 3 (soạn 24/11/2026, agent lgz). 10 câu; đáp số dựa trên output thật OUT['s03/*'] (bộ EVTX mẫu công khai).
 * Phân bố đáp án: A ×2 (3, 8) · B ×3 (1, 5, 9) · C ×3 (2, 6, 10) · D ×2 (4, 7).
 */
export default {
  title: '3.9 — Chapter 3 quiz|||3.9 — Kiểm tra Chương 3',
  slug: 'log-3-9-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: log nào chứa gì, Event ID phải đọc kèm provider, Keywords Audit Success/Failure, câu Message không nằm trong .evtx, Filter XML, kích thước 20 MB và log quay vòng, cờ DIRTY, crash 1000/1001 và c0000005, chuỗi tắt sạch 1074→6006→13, số bản ghi đi lùi.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Event Viewer from zero</h2>
<p class="lead">Ten questions built on the real sample logs of this chapter. For each one, ask: which field proves it?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can name the five Windows Logs and the Operational log for RDP, PowerShell and Defender.</li>
<li>I can read the System part and EventData of an event's XML.</li>
<li>I can build a filter, save it as a Custom View and export .evtx/.csv.</li>
<li>I can check a log's size, mode and oldest event, and explain Circular/AutoBackup/Retain.</li>
<li>I can read a crash (1000/1001) and a restart sequence (1074/6006/13/12/6005).</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Event Viewer từ số 0</h2>
<p class="lead">Mười câu dựa trên log mẫu thật của chương. Với mỗi câu, tự hỏi: trường nào chứng minh điều đó?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi kể được năm Windows Logs và log Operational của RDP, PowerShell, Defender.</li>
<li>Tôi đọc được phần System và EventData trong XML của một sự kiện.</li>
<li>Tôi dựng được bộ lọc, lưu thành Custom View và xuất .evtx/.csv.</li>
<li>Tôi kiểm được kích thước, chế độ và sự kiện cũ nhất của một log, và giải thích Circular/AutoBackup/Retain.</li>
<li>Tôi đọc được một crash (1000/1001) và một chuỗi khởi động lại (1074/6006/13/12/6005).</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Which log records who restarted the PC (USER32 1074), service starts/stops (7036) and boot events (6005)?|||Log nào ghi ai đã khởi động lại máy (USER32 1074), dịch vụ bật/tắt (7036) và sự kiện khởi động (6005)?',
        options: [
          'Security|||Security',
          'System|||System',
          'Application|||Application',
          'Setup|||Setup',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 3.1: in the sample System log, Service Control Manager wrote 5620 of 8414 events; USER32 and EventLog are System providers too.|||VI: Bài 3.1: trong log System mẫu, Service Control Manager ghi 5620 trên 8414 sự kiện; USER32 và EventLog cũng là provider của System.',
      },
      {
        question: 'In one Application log, Event ID 1000 appears 136 times. Only one is a crash. Why?|||Trong một log Application, Event ID 1000 xuất hiện 136 lần. Chỉ một lần là crash. Vì sao?',
        options: [
          'Only Critical events count as crashes|||Chỉ sự kiện Critical mới tính là crash',
          'The export changes IDs with the display language|||Bản xuất đổi ID theo ngôn ngữ hiển thị',
          'Each provider defines its own event IDs|||Mỗi provider định nghĩa event ID riêng',
          'Repeated IDs always refer to the same crash|||ID lặp luôn chỉ cùng một lần crash',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 3.2: 121 × LoadPerf, 13 × VMware Tools, 1 × Interactive Services detection, 1 × Application Error.|||VI: Bài 3.2: 121 × LoadPerf, 13 × VMware Tools, 1 × Interactive Services detection, 1 × Application Error.',
      },
      {
        question: 'A Security event has Keywords 0x8010000000000000. What does it mean?|||Một sự kiện Security có Keywords 0x8010000000000000. Nghĩa là gì?',
        options: [
          'Audit Failure|||Audit Failure',
          'Audit Success|||Audit Success',
          'Classic event|||Classic event',
          'Forwarded event|||Sự kiện được chuyển tiếp',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 3.2: all 130 × 4625 carried 0x8010… (Audit Failure); all 429 × 4624 carried 0x8020… (Audit Success).|||VI: Bài 3.2: cả 130 lần 4625 mang 0x8010… (Audit Failure); cả 429 lần 4624 mang 0x8020… (Audit Success).',
      },
      {
        question: 'An exported .evtx shows "The description for Event ID … cannot be found". What could explain this?|||File .evtx xuất ra báo "The description for Event ID … cannot be found". Điều gì có thể giải thích?',
        options: [
          'The event data is missing because the export was incomplete|||Dữ liệu sự kiện bị thiếu vì bản xuất chưa đầy đủ',
          'The description is stored only in the Security log|||Mô tả chỉ được lưu trong log Security',
          'The XML is available only to the original administrator|||XML chỉ xem được bằng tài khoản quản trị ban đầu',
          'A missing provider template can leave the XML data intact|||Thiếu mẫu hiển thị nhưng XML vẫn còn dữ liệu',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 3.2: the 1074 event stores seven Data values; the sentence "The process %1 has initiated the %5 of computer %2…" lives in USER32\'s message resources.|||VI: Bài 3.2: sự kiện 1074 lưu bảy giá trị Data; câu "The process %1 has initiated the %5 of computer %2…" nằm trong tài nguyên thông điệp của USER32.',
      },
      {
        question: 'In Filter Current Log › XML you see timediff(@SystemTime) <= 604800000. What does it select?|||Trong Filter Current Log › XML bạn thấy timediff(@SystemTime) <= 604800000. Nó chọn gì?',
        options: [
          'Events from the first seven days of the log|||Sự kiện trong bảy ngày đầu của log',
          'Events from the last seven days|||Sự kiện trong bảy ngày gần nhất',
          'Events with record IDs below 604800000|||Sự kiện có record ID dưới 604800000',
          'Events that took under seven days to write|||Sự kiện mất dưới bảy ngày để ghi',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 3.4: the dialog is a query builder; the same QueryList works in Get-WinEvent -FilterXml, wevtutil qe and WEF.|||VI: Bài 3.4: hộp thoại chỉ là trình dựng truy vấn; cùng QueryList dùng được trong Get-WinEvent -FilterXml, wevtutil qe và WEF.',
      },
      {
        question: 'A server writes ~1 947 Security events/hour at ~508 bytes each, log size 20 MB, overwrite as needed. How far back can you investigate?|||Một máy chủ ghi ~1 947 sự kiện Security/giờ, mỗi sự kiện ~508 byte, log 20 MB, ghi đè khi cần. Bạn điều tra lùi được bao xa?',
        options: [
          'About 90 hours|||Khoảng 90 giờ',
          'About 10 hours|||Khoảng 10 giờ',
          'About 21 hours|||Khoảng 21 giờ',
          'About 48 hours|||Khoảng 48 giờ',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 3.5: security_big_sample.evtx — 62 031 events in 31.9 h, 30.1 MB ⇒ 20 MB ≈ 21.2 h; 78 % was WFP noise (5156/5152/5158/5157).|||VI: Bài 3.5: security_big_sample.evtx — 62 031 sự kiện trong 31,9 giờ, 30,1 MB ⇒ 20 MB ≈ 21,2 giờ; 78 % là nhiễu WFP (5156/5152/5158/5157).',
      },
      {
        question: 'The header of an RDP Operational log says "first chunk 10, last chunk 9, next record #308 335", but the file holds 1 795 records. Conclusion?|||Tiêu đề log RDP Operational ghi "chunk đầu 10, chunk cuối 9, bản ghi kế #308 335", nhưng tệp chỉ có 1 795 bản ghi. Kết luận?',
        options: [
          'The file lost its most recent records|||File bị mất các bản ghi mới nhất',
          'A manual clear preserved the record sequence|||Thao tác xoá tay giữ nguyên dãy số bản ghi',
          'The log stopped writing in Retain mode|||Log ngừng ghi ở chế độ Retain',
          'The circular log overwrote older events|||Log vòng đã ghi đè các sự kiện cũ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 3.5: newest chunk before oldest = Circular mode at work. Clearing would leave 1102/104 and restart numbering; Retain would set the FULL flag.|||VI: Bài 3.5: chunk mới nằm trước chunk cũ = chế độ Circular đang chạy. Xoá log sẽ để lại 1102/104 và đánh số lại; Retain sẽ bật cờ FULL.',
      },
      {
        question: 'Event 1000: application adberdr813.exe, module msvcrt.dll, exception code c0000005. What is c0000005?|||Event 1000: ứng dụng adberdr813.exe, module msvcrt.dll, mã ngoại lệ c0000005. c0000005 là gì?',
        options: [
          'Access to an invalid memory address|||Truy cập địa chỉ bộ nhớ không hợp lệ',
          'A process blocked by Defender policy|||Tiến trình bị chính sách Defender chặn',
          'An unhandled .NET exception|||Ngoại lệ .NET chưa được xử lý',
          'A missing runtime library at startup|||Thiếu thư viện runtime lúc khởi động',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 3.6: .NET unhandled exceptions are e0434352 (with Event 1026); the faulting module is where it died, rarely the culprit.|||VI: Bài 3.6: ngoại lệ .NET không ai bắt là e0434352 (kèm Event 1026); module lỗi là nơi chương trình chết, hiếm khi là thủ phạm.',
      },
      {
        question: 'Which sequence shows a clean shutdown followed by a boot?|||Chuỗi nào cho thấy tắt máy bình thường rồi khởi động lại?',
        options: [
          '41 → 6008 → 12 → 6005 → 6013|||41 → 6008 → 12 → 6005 → 6013',
          '1074 → 6006 → 13 → 12 → 6005|||1074 → 6006 → 13 → 12 → 6005',
          '6005 → 1074 → 41 → 12 → 6008|||6005 → 1074 → 41 → 12 → 6008',
          '7036 → 7045 → 6006 → 41 → 6008|||7036 → 7045 → 6006 → 41 → 6008',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lab 3: every restart on 18/08/2016 shows 1074 (Explorer/rundll32) + 1074 (winlogon) → 6006 → 13, then 12 → 6005.|||VI: Lab 3: mọi lần khởi động lại ngày 18/8/2016 đều có 1074 (Explorer/rundll32) + 1074 (winlogon) → 6006 → 13, rồi 12 → 6005.',
      },
      {
        question: 'A VM’s event record numbers went backwards after a boot, with no log clear. What is a plausible explanation?|||Số bản ghi sự kiện của VM lùi lại sau khi boot, không có thao tác xoá log. Điều gì có thể giải thích?',
        options: [
          'The system clock was adjusted during the boot|||Đồng hồ hệ thống được chỉnh khi khởi động',
          'Windows Update installed a new patch|||Windows Update cài bản vá mới',
          'The VM was restored from an older snapshot|||Máy ảo được khôi phục từ snapshot cũ',
          'A blue screen interrupted the shutdown|||Màn hình xanh làm gián đoạn quá trình tắt máy',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lab 3: record numbers only go up inside a log; going backwards means the file itself was replaced by an older copy. A blue screen would leave 41 and 6008/1001.|||VI: Lab 3: số bản ghi trong một log chỉ tăng; đi lùi nghĩa là chính tệp bị thay bằng bản cũ. Màn hình xanh sẽ để lại 41 và 6008/1001.',
      },
    ],
  },
};
