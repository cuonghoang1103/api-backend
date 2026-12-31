export default {
  title: "20.8 — Chapter 20 quiz|||20.8 — Kiểm tra Chương 20",
  slug: "lnx-20-8-quiz",
  type: 'QUIZ',
  isFreePreview: true,
  description: "Tám câu hỏi tình huống về Chương 20: chọn shell, bản đồ Windows, PowerShell, mã thoát, tệp .bat, script npm, mã hoá chữ và cổng bị chiếm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Quiz</span>
<h2>Eight situations on a Windows machine</h2>
<p class="lead">Each question puts you in front of a window with something going on: a strange error, a busy port, a blocked script, broken letters. Pick what you would do.</p>
<div class="callout ok">
<p><strong>Goal: 7 out of 8 in 12 minutes.</strong> Answer from memory first. Every question has one right answer, and the explanation tells you why the tempting one is wrong.</p>
</div>
<h3>Check yourself before you start</h3>
<ul>
  <li>I can tell from the prompt which shell I am in, and which shell suits which job. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-1-vi-sao-windows-nhieu-cua-so">20.1</a>)</li>
  <li>I can find programs, settings, logs and permissions on Windows. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">20.2</a>)</li>
  <li>I can go from a busy port to exactly the right process. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3</a>)</li>
  <li>I can write a script with parameters, error handling and an exit code. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">20.4</a>)</li>
  <li>I can read a <code>.bat</code> file, and I know what Git Bash hides. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">20.5</a>)</li>
  <li>I can make Java and Node projects run correctly on Windows. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">20.6</a>)</li>
  <li>I look for evidence before I fix. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-7-lab-chan-doan-windows">20.7</a>)</li>
</ul>
<p>Not sure about one of these lines? Reopen that lesson first. It takes less time than guessing here.</p>
<h3>If you miss a question, reopen this lesson</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Questions 1 and 2</span><div class="lz-nbody"><div class="lz-ntitle">The right shell, the right place</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-1-vi-sao-windows-nhieu-cua-so">20.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">20.2</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 3 and 4</span><div class="lz-nbody"><div class="lz-ntitle">Objects, errors and exit codes</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">20.4</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 5 and 6</span><div class="lz-nbody"><div class="lz-ntitle">cmd, Git Bash and npm scripts</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">20.5</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">20.6</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Questions 7 and 8</span><div class="lz-nbody"><div class="lz-ntitle">Diagnosis from evidence</div><div class="lz-nsub">Reopen <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-7-lab-chan-doan-windows">20.7</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3</a></div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking the answer with administrator rights.</strong> Almost no problem in this chapter needs them. Before you choose "run as administrator" or "restart the machine", ask: is this error about rights, or about something else?</p></div>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/terminal/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows Terminal</span><span class="lc-sub">the window you use for the whole chapter</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell" target="_blank" rel="noopener">
  <span class="lc-ico">🔷</span>
  <span class="lc-body"><span class="lc-title">Microsoft: PowerShell 5.1 and 7</span><span class="lc-sub">when a script works in one and fails in the other</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft: ExecutionPolicy</span><span class="lc-sub">the levels and the scopes</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Kiểm tra</span>
<h2>Tám tình huống trên một máy Windows</h2>
<p class="lead">Mỗi câu đặt bạn trước một cửa sổ đang có chuyện: lệnh báo lạ, cổng bận, script bị chặn, chữ bị vỡ. Chọn việc bạn sẽ làm.</p>
<div class="callout ok">
<p><strong>Mục tiêu: đúng 7 trên 8 trong 12 phút.</strong> Trả lời bằng trí nhớ trước. Mỗi câu có một đáp án đúng, và phần giải thích nói vì sao đáp án hấp dẫn kia lại sai.</p>
</div>
<h3>Tự kiểm trước khi bắt đầu</h3>
<ul>
  <li>Tôi nhìn dấu nhắc là biết đang ở shell nào, và biết việc nào dùng shell nào. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-1-vi-sao-windows-nhieu-cua-so">20.1</a>)</li>
  <li>Tôi tìm được chương trình, cấu hình, nhật ký và quyền trên Windows. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">20.2</a>)</li>
  <li>Tôi đi được từ một cổng bận tới đúng tiến trình. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3</a>)</li>
  <li>Tôi viết được script có tham số, bắt lỗi và trả mã thoát. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">20.4</a>)</li>
  <li>Tôi đọc được tệp <code>.bat</code> và biết Git Bash giấu điều gì. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">20.5</a>)</li>
  <li>Tôi làm được dự án Java và Node chạy đúng trên Windows. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">20.6</a>)</li>
  <li>Tôi tìm bằng chứng trước khi sửa. (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-7-lab-chan-doan-windows">20.7</a>)</li>
</ul>
<p>Dòng nào chưa chắc thì mở lại bài đó trước. Nhanh hơn ngồi đoán ở đây.</p>
<h3>Sai câu nào thì mở lại bài nào</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">Câu 1 và 2</span><div class="lz-nbody"><div class="lz-ntitle">Đúng shell, đúng chỗ</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-1-vi-sao-windows-nhieu-cua-so">20.1</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-2-ban-do-windows">20.2</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 3 và 4</span><div class="lz-nbody"><div class="lz-ntitle">Đối tượng, lỗi và mã thoát</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">20.4</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 5 và 6</span><div class="lz-nbody"><div class="lz-ntitle">cmd, Git Bash và script npm</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">20.5</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-6-du-an-tren-windows">20.6</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">Câu 7 và 8</span><div class="lz-nbody"><div class="lz-ntitle">Chẩn đoán bằng bằng chứng</div><div class="lz-nsub">Mở lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-7-lab-chan-doan-windows">20.7</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">20.3</a></div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đáp án có quyền quản trị.</strong> Trong chương này, gần như không sự cố nào cần nó. Trước khi chọn "chạy bằng quyền quản trị" hay "khởi động lại máy", hãy hỏi: lỗi này nói về quyền, hay nói về việc khác?</p></div>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows/terminal/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: Windows Terminal</span><span class="lc-sub">cửa sổ bạn dùng cho cả chương</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell" target="_blank" rel="noopener">
  <span class="lc-ico">🔷</span>
  <span class="lc-body"><span class="lc-title">Microsoft: PowerShell 5.1 và 7</span><span class="lc-sub">khi một script chạy bản này mà hỏng bản kia</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft: ExecutionPolicy</span><span class="lc-sub">các mức và các phạm vi</span></span>
</a>
</div>
`,
  quiz: {
    "timeLimitSeconds": 720,
    "questions": [
      {
        "question": "In PowerShell you type bash hoping to open Git Bash. Inside, uname -s prints Linux, not MINGW64_NT…. What happened?|||Trong PowerShell bạn gõ bash để mở Git Bash. Vào trong, uname -s in Linux chứ không phải MINGW64_NT…. Chuyện gì đã xảy ra?",
        "options": [
          "Git Bash is broken and must be repaired|||Git Bash bị hỏng và cần sửa lại",
          "PowerShell found the bash launcher for WSL.|||PowerShell tìm thấy lệnh bash mở WSL.",
          "PowerShell can start only programs written by Microsoft|||PowerShell chỉ mở được chương trình của Microsoft",
          "You must type bash.sh on Windows|||Trên Windows phải gõ bash.sh"
        ],
        "correctIndex": 1,
        "explanation": "EN: By default Git adds only git to PATH. The bash that Windows finds belongs to WSL. Get-Command bash shows its path. With no distribution installed, the same command prints a message instead of opening a shell.|||VI: Mặc định Git chỉ thêm git vào PATH. Lệnh bash mà Windows tìm thấy là của WSL. Get-Command bash cho thấy đường dẫn. Máy chưa cài bản Linux nào thì cùng lệnh đó chỉ in một thông báo, không mở shell.",
        "points": 1
      },
      {
        "question": "A user says \"I have Windows 10\", and the registry value ProductName agrees. CurrentBuild is 26300. What do you conclude?|||Người dùng nói \"máy tôi là Windows 10\", và mục ProductName trong registry cũng ghi vậy. CurrentBuild là 26300. Bạn kết luận gì?",
        "options": [
          "Windows 10, because two sources agree|||Windows 10, vì hai nguồn khớp nhau",
          "The registry is damaged and should be repaired|||Registry bị hỏng, cần sửa",
          "Nothing can be concluded without administrator rights|||Không kết luận được nếu không có quyền quản trị",
          "Windows 11, because the build is 22000 or higher|||Windows 11, vì số build từ 22000 trở lên"
        ],
        "correctIndex": 3,
        "explanation": "EN: On Windows 11 machines ProductName can still say Windows 10. The build number is the reliable value, and reading it needs no special rights.|||VI: Trên máy Windows 11, ProductName có thể vẫn ghi Windows 10. Số build mới đáng tin, và đọc nó không cần quyền gì.",
        "points": 1
      },
      {
        "question": "In PowerShell, you want a CSV with names and sizes of files in the current directory, sorted by size. Which pipeline exports usable data?|||Trong PowerShell, bạn cần file CSV có tên và kích thước các file trong thư mục hiện tại, sắp theo kích thước. Pipeline nào xuất được dữ liệu cần dùng?",
        "options": [
          "Get-ChildItem -File | Sort-Object Length | Select-Object Name, Length | Export-Csv a.csv",
          "Get-ChildItem -File | Sort-Object Length | Format-Table Name, Length | Export-Csv a.csv",
          "Get-ChildItem -File | Format-Table | Sort-Object Length | Export-Csv a.csv",
          "Get-ChildItem -File | Sort-Object Length | Out-String | Export-Csv a.csv"
        ],
        "correctIndex": 0,
        "explanation": "EN: Export-Csv writes the properties of whatever it receives. After Format-Table it receives drawing instructions, and after Out-String one long text.|||VI: Export-Csv ghi thuộc tính của thứ nó nhận được. Sau Format-Table, nó nhận chỉ dẫn vẽ bảng; sau Out-String, nó nhận một đoạn chữ dài.",
        "points": 1
      },
      {
        "question": "CI calls pwsh -Command \".\\kiem-tra.ps1\". The script ends with exit 4, but CI sees code 1. What do you change?|||CI gọi pwsh -Command \".\\kiem-tra.ps1\". Script kết thúc bằng exit 4, nhưng CI thấy mã 1. Đổi gì?",
        "options": [
          "Replace exit 4 with return 4|||Thay exit 4 bằng return 4",
          "Set the execution policy to Unrestricted|||Đặt chính sách chạy script thành Unrestricted",
          "Call it with -File instead of -Command|||Gọi bằng -File thay cho -Command",
          "Add $ErrorActionPreference = 'Stop' at the top|||Thêm $ErrorActionPreference = 'Stop' ở đầu"
        ],
        "correctIndex": 2,
        "explanation": "EN: With -File the script's own exit code reaches the caller. With -Command any failure becomes 1. return only returns a value inside PowerShell.|||VI: Với -File, mã thoát của script tới được người gọi. Với -Command, mọi thất bại thành 1. return chỉ trả giá trị bên trong PowerShell.",
        "points": 1
      },
      {
        "question": "build.bat contains node test.js and then echo Finished. The test fails with code 3, yet CI is green. What is the smallest correct fix?|||build.bat có dòng node test.js rồi echo Xong. Test hỏng với mã 3 mà CI vẫn xanh. Cách sửa nhỏ nhất mà đúng?",
        "options": [
          "Run call node test.js so cmd waits for the test.|||Chạy call node test.js để cmd đợi test chạy xong.",
          "Remove @echo off so CI sees the test’s exit code.|||Bỏ @echo off để CI thấy mã thoát của test.",
          "Redirect the test output with >nul 2>&1.|||Chuyển hướng đầu ra của test bằng >nul 2>&1.",
          "Change the line to node test.js || exit /b 3.|||Đổi dòng chạy test thành node test.js || exit /b 3."
        ],
        "correctIndex": 3,
        "explanation": "The || branch runs only on failure. Here it exits the batch file with 3 before echo runs. To preserve any nonzero test code, put if errorlevel 1 exit /b %ERRORLEVEL% on a separate line immediately after node test.js. call, @echo off and output redirection do not propagate the failure.|||Nhánh || chỉ chạy khi test thất bại. Ở đây nó thoát file batch với mã 3 trước khi chạy echo. Để giữ nguyên mọi mã lỗi, bạn đặt if errorlevel 1 exit /b %ERRORLEVEL% trên dòng riêng ngay sau node test.js. call, @echo off và chuyển hướng đầu ra không giúp truyền mã lỗi.",
        "points": 1
      },
      {
        "question": "An npm script contains rm -rf dist && node build.js. It must work on Windows, Mac and Linux. What do you do?|||Một script npm có rm -rf dist && node build.js. Nó phải chạy trên Windows, Mac và Linux. Bạn làm gì?",
        "options": [
          "Replace rm -rf dist with del dist|||Thay rm -rf dist bằng del dist",
          "Do the deletion in Node, with fs.rmSync|||Xoá bằng Node, dùng fs.rmSync",
          "Ask Windows users to call npm from PowerShell 7|||Nhờ người dùng Windows gọi npm từ PowerShell 7",
          "Replace && with a semicolon|||Thay && bằng dấu chấm phẩy"
        ],
        "correctIndex": 1,
        "explanation": "EN: npm on Windows hands scripts to cmd, whatever shell you typed in. cmd understands && but has no rm. del would break the Mac.|||VI: npm trên Windows đưa script cho cmd, dù bạn gõ từ shell nào. cmd hiểu && nhưng không có rm. Dùng del thì Mac lại hỏng.",
        "points": 1
      },
      {
        "question": "A config file looks right in Notepad, but the program ignores it. What do you check first?|||Tệp cấu hình mở bằng Notepad thì đúng, nhưng chương trình không nhận. Kiểm gì trước?",
        "options": [
          "The bytes at the start of the file, with Format-Hex|||Các byte ở đầu tệp, bằng Format-Hex",
          "The permissions, by giving everyone full control|||Quyền của tệp, bằng cách cho mọi người toàn quyền",
          "The program, by reinstalling it|||Chương trình, bằng cách cài lại",
          "The Event Log, for errors about Notepad|||Event Log, tìm lỗi về Notepad"
        ],
        "correctIndex": 0,
        "explanation": "EN: Notepad understands UTF-16 and BOMs; many programs do not. FF FE at the start and 00 between letters mean UTF-16.|||VI: Notepad hiểu UTF-16 và BOM, nhiều chương trình thì không. FF FE ở đầu và 00 xen giữa các chữ nghĩa là UTF-16.",
        "points": 1
      },
      {
        "question": "Port 8080 is held by process 9120, called java. You did not start anything today. What next?|||Cổng 8080 do tiến trình 9120, tên java, đang giữ. Hôm nay bạn chưa mở gì. Làm gì tiếp?",
        "options": [
          "Stop-Process -Name java, since all Java programs are yours|||Stop-Process -Name java, vì mọi chương trình Java đều là của bạn",
          "Restart Windows to release port 8080 before checking the process.|||Khởi động lại Windows để giải phóng cổng 8080 trước khi kiểm tra tiến trình.",
          "Read its command line and start time, then decide|||Đọc dòng lệnh và giờ bật của nó, rồi mới quyết định",
          "Close the port in Windows Firewall|||Đóng cổng trong Windows Firewall"
        ],
        "correctIndex": 2,
        "explanation": "EN: It may be yesterday's server, or your IDE. Win32_Process shows CommandLine. A firewall blocks visitors; it does not free a port.|||VI: Đó có thể là máy chủ từ hôm qua, hoặc IDE của bạn. Win32_Process cho thấy CommandLine. Tường lửa chặn người vào chứ không giải phóng cổng.",
        "points": 1
      }
    ]
  },
};
