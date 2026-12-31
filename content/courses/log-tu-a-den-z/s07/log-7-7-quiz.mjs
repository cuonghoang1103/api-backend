/**
 * 7.7 — Kiểm tra Chương 7 (soạn 24/11/2026, agent lgz). 10 câu; mọi đáp số dựa trên output thật của OUT['s07/*'] (máy ảo lab7).
 * Phân bố đáp án: A ×3 (3, 5, 10) · B ×3 (1, 6, 9) · C ×2 (2, 7) · D ×2 (4, 8).
 */
export default {
  title: '7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7',
  slug: 'log-7-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: Storage=auto và thư mục /var/log/journal, traceback bị ghi là info, luật ghép bộ lọc, dòng sshd giả và trường tin cậy, tắt sạch hay chết đột ngột, jq gặp bản ghi thiếu PRIORITY, giới hạn tốc độ 10000/30 s, đọc dòng OOM trong cgroup, mã thoát 139, --verify không có niêm phong.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz</span>
<h2>journald, journalctl and kernel messages</h2>
<p class="lead">Ten questions built on the real output of the lab7 VM. For each one, ask yourself which field or which component the answer depends on.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I know where the journal is stored and whether my machine keeps it across reboots.</li>
<li>I can tell a clean shutdown from a sudden death using two boots.</li>
<li>I can combine field filters correctly and know why <code>-p err</code> misses application errors.</li>
<li>I can tell a trusted field from a claim made by the program.</li>
<li>I can read an OOM line and a segfault line field by field.</li>
<li>I know what the rate limit, vacuum and sealing do — and what they cost.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>journald, journalctl và thông điệp của nhân</h2>
<p class="lead">Mười câu dựa trên output thật của máy ảo lab7. Với mỗi câu, tự hỏi đáp án phụ thuộc vào trường nào hay thành phần nào.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi biết journal được lưu ở đâu và máy của tôi có giữ nó qua lần khởi động lại không.</li>
<li>Tôi phân biệt được tắt máy sạch với chết đột ngột bằng hai lần khởi động.</li>
<li>Tôi ghép bộ lọc theo trường đúng cách và biết vì sao <code>-p err</code> bỏ sót lỗi ứng dụng.</li>
<li>Tôi phân biệt được trường tin cậy với lời tự khai của chương trình.</li>
<li>Tôi đọc được dòng OOM và dòng segfault từng trường.</li>
<li>Tôi biết giới hạn tốc độ, vacuum và niêm phong làm gì — và cái giá của chúng.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'With Storage=auto and no /var/log/journal, what happens to journal entries across reboot?|||Với Storage=auto và không có /var/log/journal, mục journal sẽ ra sao sau reboot?',
        options: [
          'The journal persists because auto means permanent|||Journal còn vì auto nghĩa là lưu vĩnh viễn',
          'The volatile journal is lost on reboot|||Journal tạm mất khi khởi động lại',
          'The journal moves to /var/log/syslog automatically|||Journal tự chuyển sang /var/log/syslog',
          'Only error-level journal entries survive|||Chỉ mục journal mức lỗi còn lại',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: auto = persistent only if /var/log/journal exists, otherwise volatile (/run/log/journal). In lesson 7.1 a line written while volatile was gone after the reboot ("-- No entries --"). Fix: mkdir -p /var/log/journal or Storage=persistent.|||VI: auto = chỉ lưu bền nếu có /var/log/journal, không thì volatile (/run/log/journal). Ở bài 7.1, dòng ghi lúc volatile đã mất sau khi khởi động lại ("-- No entries --"). Sửa: mkdir -p /var/log/journal hoặc Storage=persistent.',
      },
      {
        question: 'In the lab, a Python traceback reached journald on stderr with no priority prefix. Why did journalctl -u shop-worker -p err omit it?|||Trong lab, traceback Python tới journald qua stderr không có tiền tố ưu tiên. Vì sao journalctl -u shop-worker -p err bỏ qua?',
        options: [
          'The rate limiter dropped all Python errors|||Giới hạn tốc độ loại mọi lỗi Python',
          'The -p err filter selects only PID 1 messages|||Bộ lọc -p err chỉ chọn thông báo PID 1',
          'The traceback was stored as info without a priority prefix|||Traceback được lưu ở mức info',
          'Python wrote the traceback to a separate log file|||Python ghi traceback vào file log riêng',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The JSON of that line shows {"PRIORITY":"6","_TRANSPORT":"stdout"}. journald cannot guess that a traceback is an error. Filter by unit and read, or grep the text; -p err is reliable for systemd and the kernel.|||VI: JSON của dòng đó là {"PRIORITY":"6","_TRANSPORT":"stdout"}. journald không đoán được traceback là lỗi. Hãy lọc theo unit rồi đọc, hoặc tìm chữ; -p err đáng tin với systemd và nhân.',
      },
      {
        question: 'What does journalctl _SYSTEMD_UNIT=a.service _SYSTEMD_UNIT=b.service PRIORITY=3 return?|||journalctl _SYSTEMD_UNIT=a.service _SYSTEMD_UNIT=b.service PRIORITY=3 trả về gì?',
        options: [
          'Priority 3 from either a.service or b.service|||Mức 3 từ a.service hoặc b.service',
          'All of a.service and priority 3 from b.service|||Mọi dòng của a.service và mức 3 của b.service',
          'Priority 3 from both units simultaneously|||Mức 3 từ cả hai unit đồng thời',
          'Priority 3 or lower from any unit|||Mức 3 trở xuống từ mọi unit',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Same field twice = OR; different fields = AND. So (a OR b) AND PRIORITY=3. To OR whole groups you need "+": A + B C = A or (B and C).|||VI: Cùng trường hai lần = HOẶC; khác trường = VÀ. Vậy (a HOẶC b) VÀ PRIORITY=3. Muốn HOẶC cả nhóm thì cần "+": A + B C = A hoặc (B và C).',
      },
      {
        question: 'A simulated journal message claims an SSH login, but _UID=1000, _COMM=logger and _EXE=/usr/bin/logger. What do the trusted fields show?|||Thông báo journal giả lập báo đăng nhập SSH nhưng _UID=1000, _COMM=logger và _EXE=/usr/bin/logger. Trường đáng tin cho biết gì?',
        options: [
          'The entry confirms a successful login by root|||Mục xác nhận root đăng nhập thành công',
          'The entry came from a kernel authentication check|||Mục đến từ kiểm tra xác thực của kernel',
          'The entry was written by sshd under UID 0|||Mục do sshd ghi với UID 0',
          'The entry was written by logger under UID 1000|||Mục do logger ghi với UID 1000',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The trusted fields identify the process and numeric user ID. Text in the message alone does not verify a login.|||VI: Các trường đáng tin nhận diện tiến trình và UID. Riêng nội dung thông báo chưa xác minh được lượt đăng nhập.',
      },
      {
        question: 'What does "system.journal corrupted or uncleanly shut down, renaming and replacing" suggest after a boot?|||Sau khi boot, thông báo "system.journal corrupted or uncleanly shut down, renaming and replacing" gợi ý điều gì?',
        options: [
          'An unclean shutdown or journal corruption|||Tắt máy đột ngột hoặc journal bị hỏng',
          'A normal reboot requested by an administrator|||Khởi động lại bình thường theo yêu cầu quản trị',
          'A routine journal rotation after reaching a size limit|||Xoay journal định kỳ khi đạt giới hạn dung lượng',
          'A full disk confirmed by the journal message|||Đĩa đầy được xác nhận qua thông báo journal',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: A clean reboot ends with reboot.target, Shutting down, Journal stopped. No such sequence + an unclean file = sudden death. The last minutes may be missing too (SyncIntervalSec=5m): in the lab 30 of 70 lines were lost.|||VI: Khởi động lại sạch kết thúc bằng reboot.target, Shutting down, Journal stopped. Không có chuỗi đó + tệp đóng không sạch = chết đột ngột. Vài phút cuối cũng có thể mất (SyncIntervalSec=5m): trong lab mất 30 trên 70 dòng.',
      },
      {
        question: 'How can you treat missing PRIORITY as info before applying jq’s tonumber and filtering priorities ≤ 3?|||Làm sao coi PRIORITY bị thiếu là info trước khi dùng tonumber của jq và lọc mức ≤ 3?',
        options: [
          'Convert timestamps to UTC before filtering|||Đổi timestamp sang UTC trước khi lọc',
          'Use "6" for missing priorities before tonumber|||Dùng "6" khi thiếu trước khi gọi tonumber',
          'Switch the output format to json-pretty|||Đổi định dạng đầu ra sang json-pretty',
          'Slurp all entries into one array with jq -s|||Gom mọi mục vào một mảng bằng jq -s',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: In the lab the three records came from logger --journald: the native protocol does not force a priority. jq skips the failing input — which can silently change an answer. Default missing fields.|||VI: Trong lab, ba bản ghi đó đến từ logger --journald: giao thức gốc không bắt buộc có mức. jq bỏ qua đầu vào bị lỗi — có thể lặng lẽ đổi đáp án. Hãy đặt mặc định cho trường thiếu.',
      },
      {
        question: 'In the lesson’s journald test, a service writes 30,000 lines in one second, pauses 31 seconds and writes one more. What was kept?|||Trong phép thử journald của bài, dịch vụ ghi 30.000 dòng trong một giây, nghỉ 31 giây rồi ghi thêm một dòng. Những gì được giữ?',
        options: [
          'All 30,001 lines with no suppression notice|||Cả 30.001 dòng mà không có thông báo bỏ bớt',
          'The last 10,000 lines with no suppression notice|||10.000 dòng cuối mà không có thông báo bỏ bớt',
          'The first 10,000 lines, a suppression notice and the last line|||10.000 dòng đầu, thông báo bỏ bớt và dòng cuối',
          'Only the first 10,000 lines because the service stopped|||Chỉ 10.000 dòng đầu vì dịch vụ đã dừng',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: RateLimitBurst=10000 per RateLimitIntervalSec=30s, per service. The FIRST lines of the burst are kept; the rest are counted and dropped — so a real error printed after a flood can be lost.|||VI: RateLimitBurst=10000 mỗi RateLimitIntervalSec=30s, theo từng dịch vụ. Các dòng ĐẦU của đợt được giữ; phần còn lại bị đếm và bỏ — nên lỗi thật in ra sau một đợt ngập có thể bị mất.',
      },
      {
        question: 'The kernel logs "Memory cgroup out of memory: Killed process 424 (python3) total-vm:327788kB, anon-rss:152960kB … constraint=CONSTRAINT_MEMCG". What is the correct reading?|||Nhân ghi "Memory cgroup out of memory: Killed process 424 (python3) total-vm:327788kB, anon-rss:152960kB … constraint=CONSTRAINT_MEMCG". Đọc đúng là gì?',
        options: [
          'The host ran out of RAM, with about 320 MiB resident|||Host hết RAM, bộ nhớ thường trú khoảng 320 MiB',
          'The process hit a null pointer with 149 MiB allocated|||Tiến trình gặp con trỏ null khi cấp phát 149 MiB',
          'The service failed a health check with 320 MiB allocated|||Dịch vụ trượt health check khi cấp phát 320 MiB',
          'The cgroup hit its limit, with about 149 MiB anonymous RSS|||Cgroup chạm giới hạn, RSS ẩn danh khoảng 149 MiB',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: "Memory cgroup" + CONSTRAINT_MEMCG = a cgroup limit (MemoryMax=150M), not the machine. total-vm is reserved address space; anon-rss 152960 kB ≈ 149.4 MiB is the real usage.|||VI: "Memory cgroup" + CONSTRAINT_MEMCG = giới hạn của cgroup (MemoryMax=150M), không phải của máy. total-vm là không gian địa chỉ đặt chỗ; anon-rss 152960 kB ≈ 149,4 MiB mới là mức dùng thật.',
      },
      {
        question: 'A shell prints "Segmentation fault (core dumped)" and exit=139. Which signal killed the program?|||Shell in "Segmentation fault (core dumped)" và exit=139. Tín hiệu nào đã giết chương trình?',
        options: [
          'SIGKILL (9)|||SIGKILL (9)',
          'SIGSEGV (11)|||SIGSEGV (11)',
          'SIGTERM (15)|||SIGTERM (15)',
          'SIGABRT (6)|||SIGABRT (6)',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Exit codes above 128 are 128 + signal. 137 = SIGKILL (typical OOM), 139 = SIGSEGV. The kernel line "segfault at 0 … error 4 in libc.so.6" gives the address (NULL) and the library.|||VI: Mã thoát trên 128 là 128 + số tín hiệu. 137 = SIGKILL (hay gặp khi OOM), 139 = SIGSEGV. Dòng nhân "segfault at 0 … error 4 in libc.so.6" cho biết địa chỉ (NULL) và thư viện.',
      },
      {
        question: 'journalctl --verify prints PASS for every file; sealing (FSS) was never set up. What can you conclude?|||journalctl --verify in PASS cho mọi tệp; chưa bao giờ bật niêm phong (FSS). Kết luận được gì?',
        options: [
          'The files passed internal consistency checks|||File qua kiểm tra nhất quán nội bộ',
          'The files are proven unchanged since creation|||File được xác nhận không đổi từ lúc tạo',
          'The files have been copied to a remote server|||File đã được sao chép tới server từ xa',
          'The files are stored only in volatile memory|||File chỉ lưu trong bộ nhớ tạm',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Without FSS, verify checks structure and hashes, which an attacker can recompute. With a sealed file and the verification key, our 6-byte edit ("failed" → "passed") gave FAIL with the offset. Deletion needs a remote copy.|||VI: Không có FSS, verify chỉ kiểm cấu trúc và mã băm, thứ kẻ tấn công tính lại được. Với tệp đã niêm phong và khoá kiểm, lần sửa 6 byte của ta ("failed" → "passed") ra FAIL kèm vị trí. Chống xoá thì cần bản sao ở máy khác.',
      },
    ],
  },
};
