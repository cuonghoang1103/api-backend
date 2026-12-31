export default {
  title: "21.13 — Chapter 21 quiz|||21.13 — Kiểm tra Chương 21",
  slug: "lnx-21-13-quiz",
  type: 'QUIZ',
  isFreePreview: true,
  description: "Tám tình huống khám và chữa máy: làm gì trước, tin con số nào, khi nào ngắt mạng, khi nào sao lưu, và điều gì chứng minh đã sửa xong.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Quiz</span>
<h2>Eight people asking, eight decisions</h2>
<p class="lead">In every question someone stands next to you waiting for an answer. Some ask about commands, but most ask about <strong>order</strong>: what to do first, which number to believe, and when not to touch the machine.</p>
<div class="callout ok">
<p><strong>Goal: 7 out of 8 within 12 minutes.</strong> Answer from memory first. Each question has one right answer, and the explanation says why the tempting one is wrong.</p>
</div>
<h3>Check yourself before you start</h3>
<ul>
  <li>I can examine an unknown machine with six read-only commands and give three sentences of conclusion. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">21.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">21.2</a>)</li>
  <li>I can find what is using the CPU, the memory and the disk. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a>)</li>
  <li>I can walk the network path stage by stage and find the broken one. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5</a>)</li>
  <li>I can build a timeline from the logs of all three systems. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6</a>)</li>
  <li>I can diagnose an app that does not open, and remove it cleanly. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-7-ung-dung">21.7</a>)</li>
  <li>I know the first action when a stranger may be inside the machine. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">21.8</a>)</li>
  <li>I can write a tool that admits "could not measure". (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">21.9</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">21.10</a>)</li>
</ul>
<p>If a line is uncertain, reopen that lesson first. It is faster than guessing here.</p>
<h3>Wrong answer: which lesson to reopen</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Questions 1 and 2</span><div class="lz-nbody"><div class="lz-ntitle">Examining, and why it is slow</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">21.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 3 and 4</span><div class="lz-nbody"><div class="lz-ntitle">Disk and network</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 5 and 6</span><div class="lz-nbody"><div class="lz-ntitle">Logs and safety</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">21.8</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 7 and 8</span><div class="lz-nbody"><div class="lz-ntitle">Tool and project</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">21.9</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">21.10</a></div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking the answer that does the most.</strong> "Scan, clean, update, then reinstall" sounds hard-working, but it destroys evidence and may lose data. For each question ask: which action <strong>stops the damage from growing</strong>, or <strong>tells you the most</strong>, without changing anything on the machine?</p></div>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/tips-to-improve-pc-performance-in-windows-b3b3ef5b-5953-fb6a-2528-4bbed82fba96" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Microsoft: tips to improve PC performance</span><span class="lc-sub">compare with the table in Lesson 21.3</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102624" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: free up storage on a Mac</span><span class="lc-sub">for the question about a full disk</span></span>
</a>
<a class="link-card" href="https://www.nomoreransom.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">No More Ransom</span><span class="lc-sub">when you meet ransomware</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Kiểm tra</span>
<h2>Tám người nhờ, tám quyết định</h2>
<p class="lead">Mỗi câu là một người đang đứng cạnh bạn chờ câu trả lời. Có câu hỏi về lệnh, nhưng phần lớn hỏi về <strong>thứ tự</strong>: làm gì trước, tin con số nào, và khi nào thì không chạm vào máy.</p>
<div class="callout ok">
<p><strong>Mục tiêu: đúng 7 trên 8 trong 12 phút.</strong> Trả lời bằng trí nhớ trước. Mỗi câu có một đáp án đúng, và phần giải thích nói vì sao đáp án hấp dẫn kia lại sai.</p>
</div>
<h3>Tự kiểm trước khi bắt đầu</h3>
<ul>
  <li>Tôi khám một máy lạ bằng sáu lệnh chỉ đọc và nói được ba câu kết luận. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">21.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">21.2</a>)</li>
  <li>Tôi tìm được thứ đang ăn CPU, RAM và ổ đĩa. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a>)</li>
  <li>Tôi đi từng chặng của đường mạng và biết chặng nào đứt. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5</a>)</li>
  <li>Tôi dựng được dòng thời gian từ log trên cả ba hệ. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6</a>)</li>
  <li>Tôi chẩn đoán được một ứng dụng không mở, và gỡ sạch nó. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-7-ung-dung">21.7</a>)</li>
  <li>Tôi biết việc đầu tiên khi nghi có người lạ trong máy. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">21.8</a>)</li>
  <li>Tôi viết được công cụ tự nói "không đo được". (<a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">21.9</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">21.10</a>)</li>
</ul>
<p>Dòng nào chưa chắc thì mở lại bài đó trước. Nhanh hơn ngồi đoán ở đây.</p>
<h3>Sai câu nào thì mở lại bài nào</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Câu 1 và 2</span><div class="lz-nbody"><div class="lz-ntitle">Khám và nguyên nhân máy chậm</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">21.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">21.3</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 3 và 4</span><div class="lz-nbody"><div class="lz-ntitle">Ổ đĩa và mạng</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">21.4</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">21.5</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 5 và 6</span><div class="lz-nbody"><div class="lz-ntitle">Log và an toàn</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">21.8</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 7 và 8</span><div class="lz-nbody"><div class="lz-ntitle">Công cụ và dự án</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">21.9</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">21.10</a></div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đáp án làm được nhiều việc nhất.</strong> "Quét, dọn, cập nhật rồi cài lại" nghe chăm chỉ, nhưng nó xoá mất bằng chứng và có thể mất dữ liệu. Với mỗi câu hãy hỏi: việc nào <strong>ngăn thiệt hại lớn thêm</strong>, hay <strong>cho biết thêm nhiều nhất</strong>, mà không đổi gì trên máy?</p></div>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/tips-to-improve-pc-performance-in-windows-b3b3ef5b-5953-fb6a-2528-4bbed82fba96" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Microsoft: mẹo cải thiện hiệu năng Windows</span><span class="lc-sub">so với bảng ở Bài 21.3</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102624" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: giải phóng dung lượng trên Mac</span><span class="lc-sub">cho câu về ổ đầy</span></span>
</a>
<a class="link-card" href="https://www.nomoreransom.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">No More Ransom</span><span class="lc-sub">khi gặp mã độc tống tiền</span></span>
</a>
</div>
`,
  quiz: {
    "timeLimitSeconds": 720,
    "questions": [
      {
        "question": "A neighbour hands you a slow laptop and says \"just reinstall it\". What comes first?|||Bác hàng xóm đưa bạn cái laptop chậm và bảo \"cài lại luôn đi\". Việc đầu tiên là gì?",
        "options": [
          "Ask what changed recently, then look with read-only commands|||Hỏi gần đây có gì thay đổi, rồi xem bằng lệnh chỉ đọc",
          "Reinstall, because the owner asked for it|||Cài lại, vì chủ máy đã yêu cầu",
          "Install a cleaning tool and let it run over everything on the disk|||Cài một phần mềm dọn dẹp rồi cho nó chạy qua mọi thứ trên ổ",
          "Update every driver|||Cập nhật mọi driver"
        ],
        "correctIndex": 0,
        "explanation": "EN: The owner knows the symptom, not the cure. Looking costs two minutes and changes nothing; reinstalling may lose data and may not help.|||VI: Chủ máy biết triệu chứng, không biết cách chữa. Xem thì mất hai phút và không đổi gì; cài lại có thể mất dữ liệu mà chưa chắc hết.",
        "points": 1
      },
      {
        "question": "The CPU sits at 12%, memory is half free, yet every click takes seconds. Which number do you look at next?|||CPU 12%, RAM còn trống một nửa, vậy mà mỗi cú bấm phải chờ vài giây. Bạn xem con số nào tiếp theo?",
        "options": [
          "The number of CPU cores|||Số nhân CPU",
          "The Windows version|||Phiên bản Windows",
          "Disk activity and request latency|||Mức sử dụng đĩa và độ trễ khi đọc ghi",
          "The screen resolution and the refresh rate of the monitor|||Độ phân giải và tần số quét của màn hình"
        ],
        "correctIndex": 2,
        "explanation": "EN: When CPU and memory are idle, programs are waiting for something: usually the disk, sometimes the network.|||VI: Khi CPU và RAM đều rảnh thì chương trình đang chờ thứ gì đó: thường là ổ đĩa, có khi là mạng.",
        "points": 1
      },
      {
        "question": "A disk reports a health warning, and the owner has no backup. What now?|||Ổ đĩa báo sức khoẻ có vấn đề, và chủ máy chưa có bản sao lưu nào. Làm gì bây giờ?",
        "options": [
          "Run a full surface scan to be sure|||Quét toàn bộ bề mặt ổ cho chắc",
          "Defragment it so that the files sit together again|||Chống phân mảnh để các tệp nằm liền nhau trở lại",
          "Format it and see if the warning goes away|||Định dạng lại xem cảnh báo có hết không",
          "Copy the most important data off first|||Chép dữ liệu quan trọng nhất ra trước"
        ],
        "correctIndex": 3,
        "explanation": "EN: A dying disk may have only a few hours of reading left. Spend them on the data, not on tests.|||VI: Ổ sắp chết có thể chỉ còn đọc được vài giờ nữa. Dùng chúng cho dữ liệu, đừng dùng cho phép thử.",
        "points": 1
      },
      {
        "question": "Wi-Fi shows full bars and ping 1.1.1.1 answers in 12 ms. Websites fail to open and lookups for several known domains time out. Which step is failing?|||Wi-Fi đầy vạch và ping 1.1.1.1 có phản hồi sau 12 ms. Bạn không mở được web và tra vài tên miền quen thuộc đều hết thời gian chờ. Khâu nào đang lỗi?",
        "options": [
          "Between the computer and the router|||Giữa máy và bộ phát",
          "At turning names into addresses|||Ở bước đổi tên ra số",
          "At the Internet provider, whose line to the outside is down|||Ở nhà mạng, đường ra ngoài đang đứt",
          "In the Wi-Fi card|||Ở card Wi-Fi"
        ],
        "correctIndex": 1,
        "explanation": "The ping shows that one IP address is reachable. The failed lookups point to DNS resolution. A successful ping alone would not rule out a proxy, firewall or browser problem.|||Ping cho thấy bạn kết nối được tới một địa chỉ IP. Việc tra tên miền thất bại gợi ý lỗi phân giải DNS. Chỉ dựa vào ping thì chưa loại trừ được lỗi proxy, firewall hay trình duyệt.",
        "points": 1
      },
      {
        "question": "\"It switched itself off last night.\" Which finding points most strongly to a loss of power?|||\"Tối qua nó tự tắt.\" Dấu hiệu nào chỉ mạnh nhất tới mất điện?",
        "options": [
          "The log simply stops, with no shutdown lines|||Log dừng ngang, không có dòng tắt máy nào",
          "There are many error lines this week|||Tuần này có nhiều dòng lỗi",
          "An update was installed the day before and asked for a restart|||Hôm trước có cài bản cập nhật và máy đòi khởi động lại",
          "The clock is wrong by seven hours|||Đồng hồ lệch bảy tiếng"
        ],
        "correctIndex": 0,
        "explanation": "EN: A normal shutdown always leaves its steps in the log. A sudden end fits a power loss or a hard freeze; the lines alone cannot tell the two apart.|||VI: Tắt bình thường luôn để lại từng bước trong log. Dừng ngang thì hợp với mất điện hoặc treo cứng; chỉ nhìn log chưa phân biệt được hai thứ đó.",
        "points": 1
      },
      {
        "question": "A relative says: \"The bank is on the phone, helping me install an app.\" What do you do first?|||Người thân nói: \"Ngân hàng đang gọi, họ hướng dẫn cô cài ứng dụng.\" Bạn làm gì đầu tiên?",
        "options": [
          "Check the app's signature|||Kiểm chữ ký của ứng dụng",
          "Ask the caller for a staff number and write it down|||Hỏi người gọi mã nhân viên rồi ghi lại",
          "Hang up and cut the machine off the network|||Gác máy và ngắt mạng cái máy đó",
          "Start a full virus scan while they keep talking|||Quét virus toàn máy trong lúc họ nói chuyện"
        ],
        "correctIndex": 2,
        "explanation": "EN: Every minute online is a minute of control for the stranger. Then call the bank from another phone, on the number printed on the card.|||VI: Mỗi phút còn mạng là một phút kẻ lạ điều khiển được máy. Sau đó gọi ngân hàng bằng máy khác, theo số in trên thẻ.",
        "points": 1
      },
      {
        "question": "Your check-up tool shows seven green lines, but the owner insists that something is wrong. What is right?|||Công cụ khám của bạn hiện bảy dòng xanh, nhưng chủ máy khẳng định có chuyện. Hiểu thế nào là đúng?",
        "options": [
          "The machine is healthy, tell them so|||Máy khoẻ, cứ nói vậy với họ",
          "The tool only answers what it measures; listen on|||Công cụ chỉ trả lời thứ nó đo; hãy nghe tiếp",
          "Lower the limits until a line turns red|||Hạ ngưỡng xuống tới khi có dòng đỏ",
          "Run it again as administrator, because it hides problems without those rights|||Chạy lại bằng quyền quản trị, vì thiếu quyền nó giấu lỗi"
        ],
        "correctIndex": 1,
        "explanation": "EN: The seven lines do not cover the battery, the browser or a phone call from a stranger. The person's story is data too.|||VI: Bảy dòng đó không nói gì về pin, trình duyệt hay một cuộc gọi lạ. Lời kể cũng là dữ liệu.",
        "points": 1
      },
      {
        "question": "Tests pass on your Mac and fail for a team mate on Ubuntu with \"Cannot find module './Db.js'\". What proves your fix?|||Thử đạt trên Mac của bạn, còn bạn cùng nhóm dùng Ubuntu báo \"Cannot find module './Db.js'\". Điều gì chứng minh bạn đã sửa xong?",
        "options": [
          "The tests still pass on your Mac|||Phép thử vẫn đạt trên Mac của bạn",
          "The file name looks right in Finder|||Tên tệp trông đúng trong Finder",
          "npm install finishes without a single warning on your machine|||npm install chạy xong không một cảnh báo trên máy bạn",
          "The same tests pass on Ubuntu after the fix.|||Các test đó chạy đạt trên Ubuntu sau khi sửa."
        ],
        "correctIndex": 3,
        "explanation": "EN: The Mac passed before the fix as well. Only the system that failed can confirm the repair.|||VI: Trước khi sửa Mac cũng đạt. Chỉ hệ đã hỏng mới xác nhận được là đã sửa.",
        "points": 1
      }
    ]
  },
};
