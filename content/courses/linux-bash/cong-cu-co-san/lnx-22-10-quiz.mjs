export default {
  title: "22.10 — Chapter 22 quiz|||22.10 — Kiểm tra Chương 22",
  slug: "lnx-22-10-quiz",
  type: 'QUIZ',
  isFreePreview: true,
  description: "Tám tình huống: mở công cụ nào, đọc cột nào, con số ấy tính trên một nhân hay cả máy, và lỗi nằm ở trình duyệt, cửa trước hay ứng dụng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Quiz</span>
<h2>Eight times the right window</h2>
<p class="lead">No question asks for the name of a menu. Each one is a story with somebody waiting: what do you open, which column do you read, and does that number mean what you think it means?</p>
<div class="callout ok">
<p><strong>Target: 7 out of 8 in 12 minutes.</strong> Answer from memory first. Every question has one correct answer, and the explanation tells you why the tempting one is wrong.</p>
</div>
<h3>Check yourself before you start</h3>
<ul>
  <li>I can go from a question to a tool on all three systems. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-1-ban-do-cong-cu">22.1</a>)</li>
  <li>I know what 6.25% means on 16 logical processors, and I can find who holds a file. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2</a>)</li>
  <li>I read Startup Type together with Status, and leave the EFI partition alone. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-3-event-viewer-services">22.3</a>)</li>
  <li>I can tell large swap from high memory pressure. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4</a>)</li>
  <li>I can examine a server without a screen. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5</a>)</li>
  <li>I can go from a request ID to the exact line of code. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6</a>)</li>
  <li>I look at the Network tab and can say who failed. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7</a>)</li>
  <li>I check the source before I install. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">22.8</a>)</li>
</ul>
<p>If a line feels shaky, open that lesson first.</p>
<h3>Which lesson to reopen</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Questions 1 and 2</span><div class="lz-nbody"><div class="lz-ntitle">Windows</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-3-event-viewer-services">22.3</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 3 and 4</span><div class="lz-nbody"><div class="lz-ntitle">macOS and Linux</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 5 and 6</span><div class="lz-nbody"><div class="lz-ntitle">Logs and the browser</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 7 and 8</span><div class="lz-nbody"><div class="lz-ntitle">Installing, and choosing a tool</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">22.8</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-9-lab-sau-viec">22.9</a></div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the biggest number in the brightest red.</strong> This chapter is full of numbers that look frightening and are harmless: 135 errors a week, 17 GB of swap, 200% CPU. Before you choose, ask: is this number about <strong>now</strong> or about the <strong>past</strong>, does it count <strong>one core</strong> or the <strong>whole machine</strong>, and <strong>who</strong> wrote it?</p></div>
<p>After this, Chapter 22 is done. You have two ways to the same answer, windows and commands, on all three systems. When one way fails, take the other.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/system-configuration-tools-in-windows-f8a49657-b038-43b8-82d3-28bea0c5666b" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Microsoft: system configuration tools</span><span class="lc-sub">for questions 1 and 2</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Apple: memory in Activity Monitor</span><span class="lc-sub">for question 3</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/devtools/network" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Chrome: the Network panel</span><span class="lc-sub">for question 6</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Kiểm tra</span>
<h2>Tám lần chọn đúng cửa sổ</h2>
<p class="lead">Không câu nào hỏi tên menu. Câu nào cũng là một chuyện có người đang chờ: mở gì, nhìn cột nào, và con số ấy có nghĩa như bạn tưởng không.</p>
<div class="callout ok">
<p><strong>Mục tiêu: đúng 7 trên 8 trong 12 phút.</strong> Trả lời bằng trí nhớ trước. Mỗi câu có một đáp án đúng, và phần giải thích nói vì sao đáp án hấp dẫn kia lại sai.</p>
</div>
<h3>Tự kiểm trước khi bắt đầu</h3>
<ul>
  <li>Tôi chọn được công cụ từ một câu hỏi, trên cả ba hệ. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-1-ban-do-cong-cu">22.1</a>)</li>
  <li>Tôi biết 6,25% trên máy 16 luồng nghĩa là gì, và tìm được ai đang giữ một tệp. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2</a>)</li>
  <li>Tôi đọc Startup Type cùng với Status, và không đụng vào phân vùng EFI. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-3-event-viewer-services">22.3</a>)</li>
  <li>Tôi phân biệt swap lớn với áp lực bộ nhớ cao. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4</a>)</li>
  <li>Tôi khám được một máy chủ không có màn hình. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5</a>)</li>
  <li>Tôi đi từ một mã yêu cầu tới đúng dòng code. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6</a>)</li>
  <li>Tôi nhìn thẻ Network và nói được ai hỏng. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7</a>)</li>
  <li>Tôi kiểm nguồn trước khi cài. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">22.8</a>)</li>
</ul>
<p>Dòng nào chưa chắc thì mở lại bài đó trước.</p>
<h3>Sai câu nào thì mở lại bài nào</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Câu 1 và 2</span><div class="lz-nbody"><div class="lz-ntitle">Windows</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-2-task-manager">22.2</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-3-event-viewer-services">22.3</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 3 và 4</span><div class="lz-nbody"><div class="lz-ntitle">macOS và Linux</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-4-cong-cu-macos">22.4</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-5-linux-co-man-hinh">22.5</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 5 và 6</span><div class="lz-nbody"><div class="lz-ntitle">Log và trình duyệt</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">22.6</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 7 và 8</span><div class="lz-nbody"><div class="lz-ntitle">Cài thêm, và chọn công cụ</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">22.8</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-9-lab-sau-viec">22.9</a></div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — con số to nhất, màu đỏ nhất.</strong> Cả chương này đầy những con số trông đáng sợ mà vô hại: 135 lỗi mỗi tuần, 17 GB swap, 200% CPU. Trước khi chọn, hãy hỏi: con số này nói về <strong>bây giờ</strong> hay <strong>đã qua</strong>, tính trên <strong>một nhân</strong> hay <strong>cả máy</strong>, và <strong>ai</strong> ghi nó?</p></div>
<p>Làm xong thì Chương 22 kết thúc. Bạn có hai đường tới cùng một câu trả lời, cửa sổ và lệnh, trên cả ba hệ. Đường nào hỏng thì đi đường kia.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/system-configuration-tools-in-windows-f8a49657-b038-43b8-82d3-28bea0c5666b" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Microsoft: công cụ cấu hình của Windows</span><span class="lc-sub">cho câu 1 và 2</span></span>
</a>
<a class="link-card" href="https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Apple: xem bộ nhớ trong Activity Monitor</span><span class="lc-sub">cho câu 3</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/devtools/network" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Chrome: thẻ Network</span><span class="lc-sub">cho câu 6</span></span>
</a>
</div>
`,
  quiz: {
    "timeLimitSeconds": 720,
    "questions": [
      {
        "question": "\"It started some time last week, I don't know when.\" Which Windows tool gives you a date fastest?|||\"Hỏng từ tuần trước, không nhớ hôm nào.\" Trên Windows, công cụ nào cho bạn một ngày cụ thể nhanh nhất?",
        "options": [
          "Task Manager, sorted by CPU|||Task Manager, xếp theo CPU",
          "Event Viewer, reading the whole System log from the top|||Event Viewer, đọc hết System log từ trên xuống",
          "Reliability Monitor|||Reliability Monitor",
          "Device Manager|||Device Manager"
        ],
        "correctIndex": 2,
        "explanation": "EN: It is a calendar: look for the day the line drops and what was installed. Event Viewer has the same facts, buried under thousands of lines.|||VI: Nó là một cuốn lịch: tìm ngày đường tụt xuống và thứ được cài hôm đó. Event Viewer có cùng dữ kiện, nhưng bị chôn dưới hàng nghìn dòng.",
        "points": 1
      },
      {
        "question": "A printer is offline. Print Spooler says \"Automatic\" and is not running. What does that tell you?|||Máy in báo offline. Print Spooler ghi \"Automatic\" và đang dừng. Điều đó nói lên gì?",
        "options": [
          "It should be running, so look for the reason it stopped|||Đáng lẽ nó phải chạy, nên tìm lý do nó dừng",
          "Normal, services start only when needed|||Bình thường, dịch vụ chỉ chạy khi cần",
          "The printer is broken and has to be replaced|||Máy in hỏng, phải thay",
          "Windows has to be reinstalled, since a system service is affected|||Phải cài lại Windows, vì dính tới dịch vụ hệ thống"
        ],
        "correctIndex": 0,
        "explanation": "EN: \"Only when needed\" is Manual or Trigger Start. Automatic and stopped is a clue; System log, Service Control Manager, says why.|||VI: \"Chỉ chạy khi cần\" là Manual hay Trigger Start. Automatic mà dừng là manh mối; System log, nguồn Service Control Manager, nói vì sao.",
        "points": 1
      },
      {
        "question": "A Mac shows 12 GB of swap used and a green Memory Pressure chart. The owner wants to buy a new one. Your advice?|||Mac đã dùng 12 GB swap, biểu đồ Memory Pressure màu xanh. Chủ máy định mua máy mới. Bạn khuyên gì?",
        "options": [
          "Buy one with twice the memory|||Mua máy có RAM gấp đôi",
          "Delete the swap files first and then measure again|||Xoá các tệp swap trước rồi đo lại",
          "Run First Aid|||Chạy First Aid",
          "Check the cause of the slowdown first.|||Tìm nguyên nhân máy chậm trước."
        ],
        "correctIndex": 3,
        "explanation": "EN: Swap remembers an earlier squeeze. Green pressure describes the present. Look for the real reason it feels slow.|||VI: Swap nhớ một lần chật trước đó. Màu xanh nói về hiện tại. Hãy tìm lý do thật khiến máy chậm.",
        "points": 1
      },
      {
        "question": "A Linux server feels slow. /proc/pressure: cpu some avg10=0.5, io some avg10=61. What next?|||Máy chủ Linux chậm. /proc/pressure: cpu some avg10=0.5, io some avg10=61. Làm gì tiếp?",
        "options": [
          "Rent more CPU cores|||Thuê thêm nhân CPU",
          "Find which service reads or writes the disk so much|||Tìm dịch vụ nào đọc ghi ổ nhiều đến vậy",
          "Restart the server, which resets the pressure files to zero|||Khởi động lại máy chủ, để các tệp pressure về 0",
          "Install a desktop to see it better|||Cài màn hình nền để nhìn cho rõ"
        ],
        "correctIndex": 1,
        "explanation": "EN: 61% of the time something waits for the disk; the CPU is idle. A restart resets the numbers, not the cause.|||VI: 61% thời gian có việc phải chờ ổ; CPU thì rảnh. Khởi động lại chỉ làm con số về 0, không chữa nguyên nhân.",
        "points": 1
      },
      {
        "question": "A customer sends an error code. The front door's log shows 502 for it. Where do you look first?|||Khách gửi một mã lỗi. Log cửa trước ghi 502 cho mã đó. Xem ở đâu trước?",
        "options": [
          "In the application's log, searching for the code|||Trong log ứng dụng, tìm theo mã",
          "In the customer's browser history|||Trong lịch sử trình duyệt của khách",
          "Whether the application is running at all|||Xem ứng dụng có đang chạy không",
          "In the database, for a slow query at that second|||Trong cơ sở dữ liệu, tìm truy vấn chậm đúng giây đó"
        ],
        "correctIndex": 2,
        "explanation": "EN: 502 means that the front door got no proper answer. The application's log often has no line about it, so searching there wastes time.|||VI: 502 nghĩa là cửa trước không nhận được câu trả lời tử tế. Log ứng dụng thường không có dòng nào, nên lục ở đó là mất thời gian.",
        "points": 1
      },
      {
        "question": "Network shows /api/orders 200, but the Console says \"Unexpected token '<'\". What do you check?|||Network ghi /api/orders 200, nhưng Console báo \"Unexpected token '<'\". Kiểm gì?",
        "options": [
          "Check Response for HTML, such as a sign-in page.|||Xem Response có trả HTML như trang đăng nhập không.",
          "Nothing, 200 means that the server did everything right|||Không cần kiểm, 200 nghĩa là máy chủ đã làm đúng hết",
          "The network cable|||Dây mạng",
          "Check CORS to see whether the browser blocked the response.|||Kiểm tra CORS xem trình duyệt có chặn phản hồi không."
        ],
        "correctIndex": 0,
        "explanation": "EN: The code wanted JSON and got something beginning with <. An expired session often redirects to a sign-in page, with status 200.|||VI: Code chờ JSON mà nhận thứ bắt đầu bằng <. Phiên hết hạn hay bị chuyển tới trang đăng nhập, và trang đó trả 200.",
        "points": 1
      },
      {
        "question": "You need Autoruns for one check on an uncle's PC. What is the best way?|||Bạn cần Autoruns để khám một lần trên máy của chú. Cách nào tốt nhất?",
        "options": [
          "Search the web and take the first result|||Tìm trên mạng, lấy kết quả đầu tiên",
          "Get it from a friend's USB stick, since it has worked before|||Chép từ USB của bạn, vì trước giờ vẫn chạy tốt",
          "Install a complete repair suite that includes it|||Cài cả bộ phần mềm sửa máy có kèm nó",
          "Take it from Microsoft's page, run it, then delete it|||Lấy từ trang của Microsoft, chạy, rồi xoá"
        ],
        "correctIndex": 3,
        "explanation": "EN: Official source, no installation, nothing left behind. A USB copy may be old or changed.|||VI: Nguồn chính thức, không cần cài, không để lại gì. Bản trên USB có thể cũ hoặc đã bị sửa.",
        "points": 1
      },
      {
        "question": "Activity Monitor says a program uses 100%, Task Manager on another machine says 12.5% for the same program. Both machines have 8 logical processors. Who is right?|||Activity Monitor nói một chương trình dùng 100%, Task Manager trên máy khác nói 12,5% cho chính chương trình đó. Cả hai máy có 8 luồng. Ai đúng?",
        "options": [
          "Task Manager, because it is newer|||Task Manager, vì nó mới hơn",
          "Both: one counts per core, the other the whole machine|||Cả hai: một bên tính theo nhân, một bên tính cả máy",
          "Activity Monitor, because Macs measure more precisely|||Activity Monitor, vì Mac đo chính xác hơn",
          "Neither, a program cannot use exactly one processor for long|||Không ai đúng, chương trình không thể dùng đúng một luồng lâu như vậy"
        ],
        "correctIndex": 1,
        "explanation": "EN: 100 / 8 = 12.5. Know how a tool counts before you compare two tools.|||VI: 100 / 8 = 12,5. Biết công cụ đếm thế nào rồi mới đem hai công cụ ra so.",
        "points": 1
      }
    ]
  },
};
