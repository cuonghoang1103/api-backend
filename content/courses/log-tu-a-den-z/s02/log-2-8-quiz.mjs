/**
 * 2.8 — Kiểm tra Chương 2 (soạn 22/11/2026). 10 câu đọc lệnh đoán kết quả; mọi đáp số đã chạy thật (OUT['s02/*']).
 * Phân bố đáp án: A ×2 (câu 3, 6) · B ×3 (1, 5, 9) · C ×3 (4, 7, 10) · D ×2 (2, 8).
 */
export default {
  title: '2.8 — Chapter 2 quiz|||2.8 — Kiểm tra Chương 2',
  slug: 'log-2-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu đọc lệnh đoán kết quả: đếm mã 502 đúng cột, uniq thiếu sort, tail -f sau logrotate, regex tham lam, tìm ${jndi bằng -F, jq gặp dòng hỏng, toán tử //, Group-Object, substr theo phút, giờ của log IIS và tường lửa Windows.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Read the command, predict the result</h2>
<p class="lead">Every question shows a command you could type on the sample pack. Predict what it does before choosing — that is the skill you need at 2 a.m. when there is no time to experiment.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I read huge files with <code>less</code>, <code>tail -F</code>, <code>zcat</code> and never open them in an editor.</li>
<li>I can write grep patterns for IPs, ISO times and status codes, and I know when to use <code>-F</code>.</li>
<li>I can type the count-sort-cut recipe and explain why <code>sort</code> comes before <code>uniq -c</code>.</li>
<li>I can filter and count JSON logs with jq, including missing fields and broken lines.</li>
<li>I can answer the same questions in PowerShell with Select-String and Group-Object.</li>
<li>I know when to switch to lnav, GoAccess, SQL or a spreadsheet.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Đọc lệnh, đoán kết quả</h2>
<p class="lead">Câu nào cũng đưa ra một lệnh bạn có thể gõ trên gói log mẫu. Hãy đoán nó làm gì trước khi chọn — đó là kỹ năng bạn cần lúc 2 giờ sáng, khi không có thời gian thử.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc tệp khổng lồ bằng <code>less</code>, <code>tail -F</code>, <code>zcat</code> và không bao giờ mở bằng trình soạn thảo.</li>
<li>Tôi viết được mẫu grep cho IP, giờ ISO, mã trạng thái, và biết khi nào dùng <code>-F</code>.</li>
<li>Tôi gõ được công thức đếm-xếp-cắt và giải thích được vì sao <code>sort</code> phải đứng trước <code>uniq -c</code>.</li>
<li>Tôi lọc và đếm được log JSON bằng jq, kể cả trường thiếu và dòng hỏng.</li>
<li>Tôi trả lời được cùng các câu hỏi bằng PowerShell với Select-String và Group-Object.</li>
<li>Tôi biết lúc nào chuyển sang lnav, GoAccess, SQL hay bảng tính.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'You must count HTTP 502 responses in an nginx combined access log as reliably as possible. Which command?|||Bạn cần đếm phản hồi HTTP 502 trong access log dạng combined của nginx thật chắc chắn. Lệnh nào?',
        options: [
          'grep -c \'502\' access.log|||grep -c \'502\' access.log',
          'awk \'$9 == 502\' access.log | wc -l|||awk \'$9 == 502\' access.log | wc -l',
          'grep -c \' 502 \' access.log | wc -l|||grep -c \' 502 \' access.log | wc -l',
          'awk \'$9 >= 500\' access.log | wc -l|||awk \'$9 >= 500\' access.log | wc -l',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Column 9 is the status. Searching for 502 can also match a URL or a response size. A threshold of 500 counts other status codes too.|||VI: Cột 9 chứa mã trạng thái. Tìm 502 có thể khớp URL hoặc dung lượng phản hồi. Ngưỡng 500 đếm cả các mã khác.',
      },
      {
        question: `What does awk '{print $1}' access.log | uniq -c | sort -nr | head -n 3 do wrong?|||Lệnh awk '{print $1}' access.log | uniq -c | sort -nr | head -n 3 sai ở đâu?`,
        options: [
          'It groups all identical IPs before sorting|||Nó nhóm mọi IP giống nhau trước khi sort',
          'It sorts the counts in ascending order|||Nó sắp xếp số đếm theo thứ tự tăng dần',
          'It discards lines before counting them|||Nó bỏ các dòng trước khi đếm',
          'It counts only adjacent runs of the same IP|||Nó chỉ đếm các IP giống nhau liền nhau',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The recipe is awk | sort | uniq -c | sort -nr | head. Without the first sort, an IP that appears at 00:01 and 23:59 gets two separate small counts. PowerShell Group-Object does not have this trap.|||VI: Công thức là awk | sort | uniq -c | sort -nr | head. Thiếu lần sort đầu, một IP xuất hiện lúc 00:01 và 23:59 bị tách thành hai số đếm nhỏ riêng. Group-Object của PowerShell không có bẫy này.',
      },
      {
        question: 'You run tail -f /var/log/nginx/access.log at midnight. At 00:00 logrotate renames the file to access.log.1 and nginx starts a new access.log. What do you see afterwards?|||Bạn chạy tail -f /var/log/nginx/access.log lúc nửa đêm. Đúng 00:00, logrotate đổi tên tệp thành access.log.1 và nginx mở access.log mới. Sau đó bạn thấy gì?',
        options: [
          'It follows the renamed file and misses the new log entries|||Nó theo file đã đổi tên và bỏ lỡ dòng mới',
          'It switches to the new file by name automatically|||Nó tự chuyển sang file mới theo tên',
          'It exits as soon as the original name disappears|||Nó thoát ngay khi tên file gốc biến mất',
          'It reads both the old and new files in parallel|||Nó đọc song song file cũ và file mới',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: -f = --follow=descriptor (the open file); -F = --follow=name --retry. In the lesson’s real run, tail -F printed "has become inaccessible … has appeared; following new file" and continued; tail -f stayed silent.|||VI: -f = --follow=descriptor (tệp đang mở); -F = --follow=name --retry. Ở lần chạy thật trong bài, tail -F in ra "has become inaccessible … has appeared; following new file" rồi đọc tiếp; tail -f im lặng.',
      },
      {
        question: 'What does grep -o \'".*"\' print on a line with three quoted fields?|||grep -o \'".*"\' in gì trên dòng có ba trường trong dấu nháy?',
        options: [
          'One match per quoted field on the line|||Một kết quả cho mỗi trường trong dấu nháy',
          'One match for the first quoted field only|||Một kết quả chỉ cho trường có nháy đầu tiên',
          'One match spanning the first through the last quote|||Một kết quả từ dấu nháy đầu đến dấu nháy cuối',
          'One match for each individual quote character|||Một kết quả cho từng ký tự dấu nháy',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The greedy .* spans all three quoted fields. Use "[^"]*" to match each field separately.|||VI: Mẫu .* khớp tham lam nên bao trùm cả ba trường trong dấu nháy. Dùng "[^"]*" để khớp từng trường riêng.',
      },
      {
        question: 'Which command prints every access.log line containing the literal text ${jndi: without regular expression or shell expansion?|||Lệnh nào in mọi dòng access.log chứa nguyên văn ${jndi: mà không diễn giải regex hay mở rộng biến shell?',
        options: [
          'grep -E \'${jndi:\' access.log|||grep -E \'${jndi:\' access.log',
          'grep -F \'${jndi:\' access.log|||grep -F \'${jndi:\' access.log',
          'grep -F \'jndi:\' access.log|||grep -F \'jndi:\' access.log',
          'grep -cF \'${jndi:\' access.log|||grep -cF \'${jndi:\' access.log',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: -F treats the whole pattern literally. Omitting the opening characters broadens the search, and -c returns a count instead of matching lines.|||VI: -F coi toàn bộ mẫu là chuỗi nguyên văn. Bỏ các ký tự đầu sẽ mở rộng kết quả, còn -c trả số đếm thay cho các dòng khớp.',
      },
      {
        question: 'How do you extract level and msg from valid JSON lines while skipping an npm warning in app-hong.jsonl?|||Làm sao lấy level và msg từ các dòng JSON hợp lệ và bỏ qua cảnh báo npm trong app-hong.jsonl?',
        options: [
          'jq -R -c \'fromjson? | {level, msg}\' app-hong.jsonl|||jq -R -c \'fromjson? | {level, msg}\' app-hong.jsonl',
          'jq -s -c \'.[] | {level, msg}\' app-hong.jsonl|||jq -s -c \'.[] | {level, msg}\' app-hong.jsonl',
          'jq -r -c \'. | {level, msg}\' app-hong.jsonl|||jq -r -c \'. | {level, msg}\' app-hong.jsonl',
          'jq -R -c \'select(type=="object") | {level, msg}\' app-hong.jsonl|||jq -R -c \'select(type=="object") | {level, msg}\' app-hong.jsonl',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: -R reads lines as strings; fromjson? parses what it can and skips the rest — the real run printed 3 objects from 4 lines. -s and -r do not change parsing; editing evidence by hand is bad practice.|||VI: -R đọc dòng như chuỗi; fromjson? phân tích được cái nào thì lấy, còn lại bỏ qua — lần chạy thật in ra 3 đối tượng từ 4 dòng. -s và -r không thay đổi việc phân tích; sửa tay bằng chứng là thói quen xấu.',
      },
      {
        question: `jq -r '.res.statusCode // "-"' app.jsonl | sort | uniq -c prints 47 lines of "-". What are they?|||jq -r '.res.statusCode // "-"' app.jsonl | sort | uniq -c in ra 47 dòng "-". Đó là gì?`,
        options: [
          'Requests with an HTTP status of zero|||Request có mã trạng thái HTTP bằng 0',
          'Lines that jq failed to parse as JSON|||Dòng jq không phân tích được thành JSON',
          'Records without a response status|||Bản ghi không có mã trạng thái phản hồi',
          'Requests served from the browser cache|||Request được phục vụ từ cache trình duyệt',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: // returns the right side when the left is null; 25 errors + 22 warnings = 47 records have no .res. Unparseable lines would stop jq instead.|||VI: // trả về vế phải khi vế trái là null; 25 lỗi + 22 cảnh báo = 47 bản ghi không có .res. Dòng không phân tích được thì sẽ làm jq dừng chứ không ra "-".',
      },
      {
        question: 'Which PowerShell pipeline is the equivalent of … | sort | uniq -c | sort -nr | head -n 3?|||Đường ống PowerShell nào tương đương … | sort | uniq -c | sort -nr | head -n 3?',
        options: [
          '… | Group-Object -NoElement | Sort-Object Count | Select-Object -First 3|||… | Group-Object -NoElement | Sort-Object Count | Select-Object -First 3',
          '… | Sort-Object | Get-Unique | Sort-Object -Descending | Select-Object -First 3|||… | Sort-Object | Get-Unique | Sort-Object -Descending | Select-Object -First 3',
          '… | Group-Object -NoElement | Sort-Object Name -Descending | Select-Object -First 3|||… | Group-Object -NoElement | Sort-Object Name -Descending | Select-Object -First 3',
          '… | Group-Object -NoElement | Sort-Object Count -Descending | Select-Object -First 3|||… | Group-Object -NoElement | Sort-Object Count -Descending | Select-Object -First 3',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Group-Object counts equal values (no need to sort first), Sort-Object Count -Descending orders them, Select-Object -First 3 cuts — the real run gave 422 203.0.113.66 first, as in bash. Get-Unique removes duplicates but does not count.|||VI: Group-Object đếm các giá trị bằng nhau (không cần sort trước), Sort-Object Count -Descending xếp chúng, Select-Object -First 3 cắt — lần chạy thật ra 422 203.0.113.66 đứng đầu, như bash. Get-Unique bỏ trùng nhưng không đếm.',
      },
      {
        question: "For the access-log field [20/Nov/2026:14:07:12, what does awk '{print substr($4, 2, 17)}' print?|||Với trường access log [20/Nov/2026:14:07:12, awk '{print substr($4, 2, 17)}' in ra gì?",
        options: [
          '[20/Nov/2026:14:07|||[20/Nov/2026:14:07',
          '20/Nov/2026:14:07|||20/Nov/2026:14:07',
          '20/Nov/2026:14:07:12|||20/Nov/2026:14:07:12',
          '20/Nov/2026:14:07:1|||20/Nov/2026:14:07:1',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: substr(s, start, length): start at character 2 (skipping "["), take 17 characters = "20/Nov/2026:14:07", the minute. substr($4, 14, 2) gives the hour.|||VI: substr(s, vị trí, độ dài): bắt đầu ở ký tự 2 (bỏ "["), lấy 17 ký tự = "20/Nov/2026:14:07", tức là phút. substr($4, 14, 2) cho ra giờ.',
      },
      {
        question: 'IIS W3C and pfirewall.log both show 08:30:00. The firewall header says #Time Format: Local. Which time zones apply?|||IIS W3C và pfirewall.log đều ghi 08:30:00. Header firewall ghi #Time Format: Local. Mỗi log dùng múi giờ nào?',
        options: [
          'Both logs use the server’s local time by default|||Cả hai log mặc định dùng giờ địa phương của server',
          'Both logs use UTC because they share a format|||Cả hai log dùng UTC vì cùng định dạng',
          'IIS uses UTC and the firewall log uses local time|||IIS dùng UTC còn log firewall dùng giờ địa phương',
          'IIS uses local time and the firewall log uses UTC|||IIS dùng giờ địa phương còn log firewall dùng UTC',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Microsoft documents W3C Extended times as UTC, and the firewall log header in the pack says Time Format: Local. On a UTC+7 server, 08:30 IIS = 15:30 local. Always read the header.|||VI: Microsoft ghi rõ giờ trong W3C Extended là UTC, còn tiêu đề log tường lửa trong gói mẫu ghi Time Format: Local. Trên server UTC+7, 08:30 của IIS = 15:30 giờ địa phương. Luôn đọc tiêu đề.',
      },
    ],
  },
};
