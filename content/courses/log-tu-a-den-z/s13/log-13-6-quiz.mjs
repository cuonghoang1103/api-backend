/**
 * 13.6 — Kiểm tra Chương 13 (soạn 24/11/2026, agent lgz). 8 câu; đáp số dựa trên output thật OUT['s13/*'].
 * Phân bố đáp án: A ×2 (3, 8) · B ×2 (1, 6) · C ×2 (2, 7) · D ×2 (4, 5).
 */
export default {
  title: '13.6 — Chapter 13 quiz|||13.6 — Kiểm tra Chương 13',
  slug: 'log-13-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Tám câu: stderr bị ống bỏ qua, 137 không phải lúc nào cũng là OOM, log trống vì đệm stdout, kubectl logs --previous, ImagePullBackOff chỉ có trong event, đọc X-Forwarded-For, trust proxy và giới hạn đăng nhập, và chuỗi sự kiện CloudTrail sau khi lộ khoá.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Quiz</span>
<h2>Containers, Kubernetes, proxies and cloud logs</h2>
<p class="lead">Eight questions built on the real output of this chapter. For each one, ask: which of the three — the log, the events, or the exit status — actually answers it?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I always write <code>2&gt;&amp;1</code> before piping <code>docker logs</code>.</li>
<li>I can tell an OOM 137 from a slow-shutdown 137.</li>
<li>I know why a Python container can print nothing.</li>
<li>I read <code>describe</code> + <code>logs -p</code> for a crash loop and <code>get events</code> for a pod that never started.</li>
<li>I read X-Forwarded-For from the right and trust it only from my proxies.</li>
<li>I can name the three kinds of cloud log and what each answers.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Kiểm tra</span>
<h2>Container, Kubernetes, proxy và log cloud</h2>
<p class="lead">Tám câu dựa trên output thật của chương này. Với mỗi câu, tự hỏi: trong ba thứ — log, event, hay trạng thái thoát — cái nào thật sự trả lời được nó?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi luôn viết <code>2&gt;&amp;1</code> trước khi đưa <code>docker logs</code> vào ống.</li>
<li>Tôi phân biệt được 137 do OOM với 137 do dừng chậm.</li>
<li>Tôi biết vì sao một container Python có thể chẳng in gì.</li>
<li>Tôi đọc <code>describe</code> + <code>logs -p</code> cho vòng lặp sập và <code>get events</code> cho pod chưa từng chạy.</li>
<li>Tôi đọc X-Forwarded-For từ bên phải và chỉ tin nó khi đến từ proxy của mình.</li>
<li>Tôi kể được ba loại log cloud và mỗi loại trả lời câu hỏi gì.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: '`docker logs api | grep -c WARN` prints 0, but you know the app wrote warnings with console.error. Why?|||`docker logs api | grep -c WARN` in ra 0, nhưng bạn biết ứng dụng có ghi cảnh báo bằng console.error. Vì sao?',
        options: [
          'Docker keeps only the last 100 lines by default|||Docker mặc định chỉ giữ 100 dòng cuối',
          'The pipe carries stdout while warnings go to stderr|||Pipe nhận stdout còn cảnh báo đi tới stderr',
          'The json-file driver discards all stderr output|||Driver json-file bỏ toàn bộ đầu ra stderr',
          'grep ignores all UTF-8 warning messages|||grep bỏ qua mọi cảnh báo UTF-8',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: In 13.1, 2>/dev/null kept 11 stdout lines and 2>&1 >/dev/null kept exactly the 3 WARN lines. Both streams are stored; your shell splits them again.|||VI: Ở 13.1, 2>/dev/null giữ 11 dòng stdout và 2>&1 >/dev/null giữ đúng 3 dòng WARN. Cả hai luồng đều được lưu; chính shell của bạn tách chúng ra lần nữa.',
      },
      {
        question: 'A container ended with ExitCode=137, OOMKilled=false. docker events shows "kill 15" and, ten seconds later, "kill 9" and "die 137". What happened?|||Một container kết thúc với ExitCode=137, OOMKilled=false. docker events có "kill 15" và mười giây sau là "kill 9" và "die 137". Chuyện gì đã xảy ra?',
        options: [
          'The kernel killed the process at its memory limit|||Kernel dừng tiến trình khi chạm giới hạn RAM',
          'The process crashed after an invalid memory access|||Tiến trình sập sau khi truy cập bộ nhớ sai',
          'Docker sent SIGKILL after the grace period expired|||Docker gửi SIGKILL khi hết thời gian chờ',
          'The program returned exit code 137 voluntarily|||Chương trình tự trả mã thoát 137',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: lgz-stop (sleep as PID 1) took 10.2 s and ended 137 with OOMKilled=false; with --init it stopped in 0.1 s with 143. Memory 137 has OOMKilled=true and an oom event.|||VI: lgz-stop (sleep làm PID 1) mất 10,2 giây và kết thúc 137 với OOMKilled=false; có --init thì dừng trong 0,1 giây với 143. 137 do bộ nhớ thì có OOMKilled=true và sự kiện oom.',
      },
      {
        question: 'A Python worker prints every second with default buffering and a working log driver. Why might docker logs be empty after three seconds?|||Worker Python in mỗi giây với bộ đệm mặc định và driver log hoạt động. Vì sao docker logs có thể trống sau ba giây?',
        options: [
          'Python buffers stdout when it is not a terminal|||Python đệm stdout khi không có terminal',
          'The container needs a memory limit to enable logs|||Container cần giới hạn RAM để bật log',
          'Python print sends every line to stderr|||Python print gửi mọi dòng tới stderr',
          'Docker waits for the process to exit before reading|||Docker chờ tiến trình thoát mới đọc',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: lgz-dem printed 0 lines after 3 s, then all five lines with the same timestamp at exit; lgz-dem-u (PYTHONUNBUFFERED=1) produced one line per second. A none driver would give an error, not silence.|||VI: lgz-dem in 0 dòng sau 3 giây, rồi cả năm dòng cùng một mốc giờ lúc thoát; lgz-dem-u (PYTHONUNBUFFERED=1) cho mỗi giây một dòng. Driver none thì sẽ báo lỗi chứ không im lặng.',
      },
      {
        question: 'Which command reads the previous container instance’s log in a restarted single-container pod?|||Lệnh nào đọc log của lần chạy container trước trong pod một container vừa khởi động lại?',
        options: [
          'kubectl logs <pod> --follow|||kubectl logs <pod> --follow',
          'kubectl logs <pod> --timestamps|||kubectl logs <pod> --timestamps',
          'kubectl logs <pod> --tail=100|||kubectl logs <pod> --tail=100',
          'kubectl logs <pod> --previous|||kubectl logs <pod> --previous',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: --previous reads the container instance before the current one; describe shows Last State (Reason, Exit Code). Deleting the pod destroys that evidence — 13.2 showed its log directory disappears.|||VI: --previous đọc bản container ngay trước bản hiện tại; describe hiện Last State (Reason, Exit Code). Xoá pod là huỷ bằng chứng đó — 13.2 đã cho thấy thư mục log của nó biến mất.',
      },
      {
        question: 'A new pod has never started because its image pull failed. Where can you find the reason?|||Pod mới chưa từng chạy vì pull image lỗi. Tìm nguyên nhân ở đâu?',
        options: [
          'The previous container log in kubectl logs --previous|||Log container trước trong kubectl logs --previous',
          'The application’s log directory on the node|||Thư mục log ứng dụng trên node',
          'The current container log in kubectl logs|||Log container hiện tại trong kubectl logs',
          'The pod events in kubectl describe pod|||Sự kiện pod trong kubectl describe pod',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The container never started, so there is no log of any run. The events said Failed to pull image "registry.invalid/lab13/web:1.0", ErrImagePull, then ImagePullBackOff — and events are kept only about an hour by default.|||VI: Container chưa từng chạy nên không có log của lần chạy nào. Event ghi Failed to pull image "registry.invalid/lab13/web:1.0", ErrImagePull, rồi ImagePullBackOff — mà event mặc định chỉ được giữ khoảng một giờ.',
      },
      {
        question: 'A trusted edge at 10.113.0.5 appends its direct client address to X-Forwarded-For: 203.0.113.7, 10.113.0.66. Which address did it observe?|||Edge tin cậy ở 10.113.0.5 thêm địa chỉ client trực tiếp vào X-Forwarded-For: 203.0.113.7, 10.113.0.66. Edge thấy địa chỉ nào?',
        options: [
          '203.0.113.7, the first address supplied in the header|||203.0.113.7, địa chỉ đầu được gửi trong header',
          '10.113.0.66, the address appended by the trusted edge|||10.113.0.66, địa chỉ edge tin cậy thêm vào',
          '10.113.0.5, the TCP peer connected to nginx|||10.113.0.5, đầu TCP kết nối với nginx',
          'Both header addresses, because the edge verified both|||Cả hai địa chỉ vì edge đã xác minh cả hai',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Read from the right and skip proxies you trust: the edge appended the address it received the connection from. In 13.3 the attacker at .66 sent the 203.0.113.7 part; trust proxy = true made Express believe it.|||VI: Đọc từ phải và bỏ qua các proxy bạn tin: biên đã nối thêm địa chỉ mà nó nhận kết nối từ đó. Ở 13.3, kẻ tấn công ở .66 đã gửi phần 203.0.113.7; trust proxy = true khiến Express tin nó.',
      },
      {
        question: 'In a rate-limit test, eight requests from one machine use different forwarded addresses and none hit the five-per-IP limit. What should you check?|||Trong phép thử giới hạn tốc độ, tám request từ một máy có địa chỉ chuyển tiếp khác nhau và không chạm ngưỡng năm lượt mỗi IP. Nên kiểm tra gì?',
        options: [
          'How long each database query takes to finish|||Thời gian mỗi truy vấn DB hoàn thành',
          'How many of the submitted usernames exist|||Số tên người dùng đã gửi có tồn tại',
          'How the app derives the client IP|||Cách app lấy IP client từ header proxy',
          'How the server negotiates HTTP/2 connections|||Cách server thương lượng kết nối HTTP/2',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Port 80 of the lab (trust proxy = true) gave 8 × 401 from 8 "IPs"; port 8080 gave five 401 then 429. express-rate-limit even logged "ValidationError: The Express \'trust proxy\' setting is true". Same flaw as CVE-2026-25552 and CVE-2025-59152.|||VI: Cổng 80 của lab (trust proxy = true) cho 8 × 401 từ 8 "IP"; cổng 8080 cho năm 401 rồi 429. express-rate-limit còn ghi log "ValidationError: The Express \'trust proxy\' setting is true". Cùng lỗi với CVE-2026-25552 và CVE-2025-59152.',
      },
      {
        question: 'A simulated CloudTrail sequence shows repeated permission denials and then StopLogging from the same key. What warrants investigation?|||Chuỗi CloudTrail giả lập ghi nhiều lần bị từ chối quyền rồi StopLogging từ cùng khoá. Điều gì cần điều tra?',
        options: [
          'Possible key misuse followed by audit disruption|||Có thể khoá bị lạm dụng rồi audit bị gián đoạn',
          'A routine deployment with successful permission checks|||Deploy thường lệ với kiểm tra quyền thành công',
          'A retention change affecting only old log files|||Đổi hạn lưu chỉ ảnh hưởng file log cũ',
          'A service restart that automatically resumes logging|||Restart dịch vụ tự tiếp tục ghi log',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Repeated permission failures followed by StopLogging warrant checking the key owner and the audit trail. The sequence does not establish who used the key.|||VI: Nhiều lần bị từ chối quyền rồi đến StopLogging là lý do kiểm tra chủ khoá và dấu vết audit. Chuỗi sự kiện chưa xác định được ai đã dùng khoá.',
      },
    ],
  },
};
