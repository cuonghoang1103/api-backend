/**
 * 15.7 — Kiểm tra Chương 15 (soạn 24/11/2026, agent lgz). 10 câu; đáp số dựa trên output thật OUT['s15/*'].
 * Phân bố đáp án: A ×2 (4, 9) · B ×3 (1, 6, 10) · C ×3 (2, 5, 8) · D ×2 (3, 7).
 */
export default {
  title: '15.7 — Chapter 15 quiz|||15.7 — Kiểm tra Chương 15',
  slug: 'log-15-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: log đã gửi đi sống sót khi máy bị xoá journal, agent đệm khi kho sập, nhãn ít nội dung nhiều, quên "by" sau | json, auth.log lệch 7 giờ trong Kibana, KQL ra 0 vì sai tên trường hoặc dấu cách, use_incoming_timestamp, noDataState mặc định, cảnh báo im lặng cần nguồn luôn có log, giới hạn connector của Kibana Basic.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 15 · Quiz</span>
<h2>Centralised logging and alerting</h2>
<p class="lead">Ten questions built on the real output of this chapter. For each one, ask: is this about where logs travel, how they are stored and labelled, how you query them, or when they should wake someone?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a central copy survives <code>journalctl --vacuum-time=1s</code>.</li>
<li>I know where Alloy keeps unsent lines and what happens on restart.</li>
<li>I keep Loki labels bounded and aggregate <code>by</code> after <code>| json</code>.</li>
<li>I compare one raw line with what Kibana/Grafana shows before trusting a timeline.</li>
<li>I check field values before writing a rule.</li>
<li>I can write the three Lab 15 alerts and say which noData setting each needs.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 15 · Kiểm tra</span>
<h2>Gom log tập trung và cảnh báo</h2>
<p class="lead">Mười câu dựa trên output thật của chương. Với mỗi câu, tự hỏi: nó nói về đường đi của log, cách lưu và gắn nhãn, cách truy vấn, hay lúc nào log phải đánh thức ai đó?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao bản ở trung tâm sống sót sau <code>journalctl --vacuum-time=1s</code>.</li>
<li>Tôi biết Alloy giữ các dòng chưa gửi ở đâu và chuyện gì xảy ra khi khởi động lại.</li>
<li>Tôi giữ nhãn Loki có giới hạn và tổng hợp <code>by</code> sau <code>| json</code>.</li>
<li>Tôi so một dòng gốc với thứ Kibana/Grafana hiện trước khi tin một dòng thời gian.</li>
<li>Tôi xem giá trị của trường trước khi viết luật.</li>
<li>Tôi viết được ba cảnh báo của Lab 15 và nói mỗi cái cần đặt noData thế nào.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A lab server loses its local journal after Alloy has shipped it to Loki. With no Loki retention expiry, what remains?|||Server lab mất journal cục bộ sau khi Alloy chuyển tới Loki. Nếu chưa hết hạn lưu ở Loki, còn gì?',
        options: [
          'Loki mirrors the local deletion automatically|||Loki tự đồng bộ thao tác xoá cục bộ',
          'Previously shipped entries remain in Loki|||Mục đã chuyển vẫn còn trong Loki',
          'Only entries from the last minute survive|||Chỉ mục trong phút cuối còn lại',
          'The shipped entries are marked as deleted|||Mục đã chuyển bị đánh dấu đã xoá',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Loki stores an independent copy of delivered entries. Local deletion does not remove that copy.|||Loki lưu bản độc lập của các mục đã nhận. Xoá cục bộ không xoá bản này.',
      },
      {
        question: 'In the lab, Loki was unavailable for a minute but all 30 lines arrived after recovery. How?|||Trong lab, Loki mất kết nối một phút nhưng đủ 30 dòng đến sau khi khôi phục. Vì sao?',
        options: [
          'Loki pulled missing lines from Docker after restarting|||Loki kéo các dòng thiếu từ Docker sau khi khởi động lại',
          'Docker replayed all entries directly to Loki|||Docker phát lại mọi mục trực tiếp tới Loki',
          'Alloy buffered and retried the batches|||Alloy đệm và thử gửi lại các lô',
          'Grafana saved the lines and restored them to Loki|||Grafana lưu các dòng rồi khôi phục vào Loki',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Logs are pushed. Alloy\'s loki.write retries (default 500 ms → 5 min, 10 attempts) from an in-memory queue — the metrics showed status_code -1 and 500 and growing batch_retries_total. After the last retry it drops the batch and increments dropped_entries.|||VI: Log được đẩy. loki.write của Alloy thử lại (mặc định 500 ms → 5 phút, 10 lần) từ một hàng đợi trong bộ nhớ — metric cho thấy status_code -1 và 500, batch_retries_total tăng. Sau lần thử cuối nó bỏ lô và tăng dropped_entries.',
      },
      {
        question: 'How can you search by request and user ID in Loki without creating a stream for each ID?|||Làm sao tìm theo ID request và người dùng trong Loki mà không tạo stream cho từng ID?',
        options: [
          'Add both IDs as indexed labels to reduce the stream count|||Thêm cả hai ID làm label để giảm số stream',
          'Add only the request ID as a label for every request|||Chỉ thêm ID request làm label cho từng request',
          'Remove the IDs from logs and rely on timestamps alone|||Bỏ ID khỏi log và chỉ dựa vào timestamp',
          'Keep IDs in the log body and filter at query time|||Giữ ID trong nội dung log rồi lọc khi truy vấn',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The lab had 10 streams with at most 4 values per label (logcli series --analyze-labels). Labels say where a line comes from; content stays in the line and is extracted at query time.|||VI: Lab có 10 luồng, mỗi nhãn tối đa 4 giá trị (logcli series --analyze-labels). Nhãn nói dòng đến từ đâu; nội dung để trong dòng và được trích lúc truy vấn.',
      },
      {
        question: 'A LogQL p95 query returns 40 series after | json extracts unique request IDs. How do you get one result per path?|||Truy vấn p95 LogQL trả 40 series sau khi | json lấy ID request riêng. Làm sao có một kết quả mỗi path?',
        options: [
          'Group by path to merge series split by parsed labels|||Nhóm theo path để gộp các series bị tách theo label',
          'Use a longer range to merge consecutive minute buckets|||Dùng khoảng dài hơn để gộp các nhóm phút liên tiếp',
          'Replace unwrap with a regular expression filter|||Thay unwrap bằng bộ lọc regex',
          'Select another container to avoid duplicate data|||Chọn container khác để tránh trùng dữ liệu',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: 40 orders = 40 series, each a single value. With by (path) the lab returned one series, /api/orders ≈ 47 ms.|||VI: 40 đơn hàng = 40 chuỗi, mỗi chuỗi một giá trị. Có by (path), lab trả về một chuỗi, /api/orders ≈ 47 ms.',
      },
      {
        question: 'A zone-less syslog time of 02:14:09 was parsed by Filebeat in UTC and displayed in a UTC+7 browser. Why does Kibana show 09:14:09?|||Giờ syslog 02:14:09 thiếu múi giờ được Filebeat parse ở UTC và hiển thị trên trình duyệt UTC+7. Vì sao Kibana hiện 09:14:09?',
        options: [
          'The source clock was seven hours fast|||Đồng hồ nguồn nhanh bảy giờ',
          'Kibana always adds seven hours to every message|||Kibana luôn cộng bảy giờ cho mọi thông báo',
          'Filebeat assumed UTC and Kibana displayed UTC+7|||Filebeat dùng UTC, Kibana hiện UTC+7',
          'Elasticsearch changed the original clock time on disk|||Elasticsearch đổi giờ gốc trên đĩa',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: 15.3: event.timezone "+00:00" before, "+07:00" after setting TZ=Asia/Ho_Chi_Minh on the Filebeat container; Kibana then showed 02:14:09 like the server. var.timezone does not exist in that module and was silently ignored.|||VI: 15.3: event.timezone "+00:00" lúc đầu, "+07:00" sau khi đặt TZ=Asia/Ho_Chi_Minh cho container Filebeat; Kibana khi đó hiện 02:14:09 giống máy chủ. var.timezone không tồn tại trong module đó và bị lờ đi không báo.',
      },
      {
        question: 'In Kibana, `user.name : "git"` returns 0 results, but you can see "Failed password for invalid user git" in the raw lines. What is the most useful next step?|||Trong Kibana, `user.name : "git"` ra 0 kết quả, nhưng bạn thấy "Failed password for invalid user git" trong dòng gốc. Bước tiếp theo có ích nhất là gì?',
        options: [
          'Search only the original message text|||Chỉ tìm trong văn bản thông báo gốc',
          'Inspect the actual indexed values of user.name|||Xem giá trị thực đã lập chỉ mục của user.name',
          'Restart Elasticsearch to rebuild each field|||Khởi động lại Elasticsearch để dựng lại từng trường',
          'Switch to another query syntax without checking the field|||Đổi cú pháp truy vấn mà không kiểm tra trường',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: ES|QL showed LENGTH(user.name) = 5 for " test"; " git" matched 20 events. event.original is not indexed (index: false), so searching it fails. Check field values before writing a rule on them.|||VI: ES|QL cho LENGTH(user.name) = 5 với " test"; " git" khớp 20 sự kiện. event.original không được chỉ mục (index: false), nên tìm trên nó báo lỗi. Xem giá trị trường trước khi viết luật trên nó.',
      },
      {
        question: 'With use_incoming_timestamp=false on loki.source.windowsevent, what timeline risk does a backlog create?|||Với use_incoming_timestamp=false trên loki.source.windowsevent, log tồn đọng gây rủi ro gì cho dòng thời gian?',
        options: [
          'Replayed events always keep their original time|||Sự kiện phát lại luôn giữ thời điểm gốc',
          'Replayed events are automatically sent twice|||Sự kiện phát lại tự động được gửi hai lần',
          'Replayed events lose their original event IDs|||Sự kiện phát lại mất ID sự kiện gốc',
          'Replayed events can take the collection time|||Sự kiện phát lại có thể mang thời điểm thu thập mới',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The Alloy documentation: "When false, assigns the current timestamp to the log." Set it to true; the bookmark prevents duplicates on restart.|||VI: Tài liệu Alloy: "Khi false, gán thời điểm hiện tại cho log." Đặt true; bookmark chống trùng khi khởi động lại.',
      },
      {
        question: 'In the lesson’s Grafana setup, noDataState is NoData and a count query returns no series. What happens?|||Trong cấu hình Grafana của bài, noDataState là NoData và truy vấn đếm không trả series. Điều gì xảy ra?',
        options: [
          'The rule stays Normal because the count is zero|||Rule vẫn Normal vì số đếm bằng 0',
          'The rule is deleted when the query returns nothing|||Rule bị xoá khi truy vấn không trả gì',
          'The rule enters NoData and can send a notification|||Rule vào NoData và có thể gửi thông báo',
          'The rule keeps retrying without changing state|||Rule tiếp tục thử lại mà không đổi trạng thái',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lab 15 loaded a copy of the SSH rule with the default (NoData): with no SSH failures it fired a DatasourceNoData alert to the phone while the real rule (noDataState: OK) stayed quiet.|||VI: Lab 15 nạp một bản sao luật SSH để mặc định (NoData): không có lần SSH thất bại nào mà nó vẫn bắn cảnh báo DatasourceNoData về điện thoại, trong khi luật thật (noDataState: OK) im lặng.',
      },
      {
        question: 'An API logs only requests, so an absence alert fires during quiet periods. What signal distinguishes quiet from unavailable?|||API chỉ ghi request nên cảnh báo thiếu log bật lúc vắng người. Tín hiệu nào phân biệt vắng khách với ngừng hoạt động?',
        options: [
          'A periodic heartbeat independent of user traffic|||Heartbeat định kỳ không phụ thuộc request',
          'A longer alert delay for the same request logs|||Độ trễ cảnh báo dài hơn cho cùng log request',
          'A TLS connection between Alloy and Loki|||Kết nối TLS giữa Alloy và Loki',
          'A second Grafana instance running the same query|||Grafana thứ hai chạy cùng truy vấn',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Silence only means "broken" if the source normally talks. When building the lab, the first version fired within 2 minutes on an idle API; after adding /healthz and a Docker healthcheck, it fired only when the container was really stopped.|||VI: Im lặng chỉ có nghĩa "hỏng" khi nguồn bình thường vẫn nói. Lúc dựng lab, bản đầu kêu sau 2 phút vì API không có ai gọi; thêm /healthz và healthcheck của Docker thì nó chỉ kêu khi container thật sự bị dừng.',
      },
      {
        question: 'A Kibana setup allows Index and Server log connectors but lacks Slack. How can you deliver alerts to chat without changing the licence?|||Cấu hình Kibana cho phép connector Index và Server log nhưng thiếu Slack. Làm sao gửi cảnh báo tới chat mà không đổi giấy phép?',
        options: [
          'Use the blocked Slack connector directly from the rule|||Dùng connector Slack bị chặn trực tiếp từ rule',
          'Use an allowed connector and forward alerts separately|||Dùng connector được phép rồi chuyển tiếp cảnh báo',
          'Disable alert rules until the connector is available|||Tắt rule cảnh báo đến khi có connector',
          'Change the query language to enable Slack delivery|||Đổi ngôn ngữ truy vấn để bật gửi Slack',
        ],
        correctIndex: 1, points: 1,
        explanation: 'Write alerts to an allowed destination and let an authorised forwarder relay them.|||Ghi cảnh báo vào đích được phép rồi dùng dịch vụ chuyển tiếp có quyền gửi tới chat.',
      },
    ],
  },
};
