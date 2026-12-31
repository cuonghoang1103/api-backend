import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The attendant wants one alert when a room receives its third submission in an hour. The equipment team wants another when a sensor reports sustained heat while a room is occupied. You’ll implement the first rule locally, then use the difference between the two requests to choose a streaming tool.","Người trực muốn nhận một cảnh báo khi phòng có lượt gửi thứ ba trong một giờ. Đội thiết bị muốn thêm cảnh báo khi cảm biến báo nóng kéo dài lúc có người trong phòng. Bạn sẽ thực hiện quy tắc đầu trên máy rồi dùng khác biệt giữa hai yêu cầu để chọn công cụ xử lý luồng."],
  noiDung: [
    h("What would trigger an alert?",
      "Điều gì kích hoạt cảnh báo?"),
    p("A submission is an attempt, and the same student can make several attempts. The attendant wants to investigate demand, so we count unique event identifiers within a room and an hour. Three is a deliberately low threshold for the exercise, and the team would need evidence from real operations before using it to call someone in.",
      "Lượt gửi là một lần thử, cùng sinh viên có thể thử nhiều lần. Người trực muốn tìm hiểu nhu cầu nên ta đếm mã sự kiện duy nhất trong một phòng và một giờ. Ba là ngưỡng cố ý đặt thấp để luyện, đội cần bằng chứng từ vận hành thật trước khi dùng nó để gọi người tới."),
    p("A running count is a form of state, information the processor keeps from earlier events so it can handle the next one. If the count changes from two to three, the processor has a reason to issue a notification. If it changes from three to four, the room is already above the threshold and the same alert would be redundant.",
      "Số đếm đang chạy là một dạng trạng thái (state), thông tin bộ xử lý giữ từ sự kiện trước để xử lý sự kiện tiếp theo. Nếu số đếm đổi từ hai sang ba, bộ xử lý có lý do phát thông báo. Nếu từ ba sang bốn, phòng đã trên ngưỡng nên cảnh báo giống hệt sẽ thừa."),
    soDo(`A[Incoming event] --> B[Check identifier]
  B --> C[Count by hour and room]
  C --> D[Record threshold crossing]`,
      `A[Sự kiện đến] --> B[Kiểm mã]
  B --> C[Đếm theo giờ và phòng]
  C --> D[Ghi nhận lần chạm ngưỡng]`),
    h("Replay a retry before choosing a platform",
      "Phát lại lần thử trước khi chọn nền tảng"),
    p(
      "Run the Python script beside <code>events.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". It treats arrival as processing order and uses event time to assign an hour. The sample contains no sensor readings, so this test measures booking activity only.",
      "Chạy script Python cạnh <code>events.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Script lấy thứ tự nhận làm thứ tự xử lý và dùng giờ sự kiện để gán giờ. Mẫu không có số đo cảm biến nên phép thử này chỉ đo hoạt động đặt phòng."),
    chay(`import csv
from collections import Counter
from datetime import datetime, timedelta

with open('events.csv', newline='') as f:
    stream = sorted((datetime.fromisoformat(r['received_at']),
                     int(r['event_id']), datetime.fromisoformat(r['event_at']),
                     int(r['lab_id']), r['event_name']) for r in csv.DictReader(f))
hour = timedelta(hours=1)
counts = Counter()
notified = set()
seen = set()
for received, event_id, at, lab, name in stream + stream[:100]:
    if event_id in seen:
        continue
    seen.add(event_id)
    if name != 'submit_booking':
        continue
    key = (lab, at.replace(minute=0, second=0))
    counts[key] += 1
    if counts[key] == 3:
        notified.add(key)
print(len(seen), sum(counts.values()), len(notified))
for lab, start in sorted(notified, key=lambda k: (k[1], k[0]))[:3]:
    print(start, lab, counts[lab, start])`,
      `20000 2953 1
2026-11-05 21:00:00 4 3`, "python"),
    p("The sorted tuples put the arrival and identifier first. The loop replays the first hundred records after the complete stream to simulate a retry. The set of seen identifiers protects the count, and the event name filter leaves only submissions for the next step.",
      "Bộ giá trị đã xếp đặt giờ nhận và mã trước. Vòng lặp phát lại một trăm bản ghi đầu sau toàn bộ luồng để mô phỏng thử lại. Tập mã đã thấy bảo vệ số đếm, bộ lọc tên chỉ giữ lượt gửi cho bước tiếp."),
    p("The key pairs the room with the hour rounded down. The counter increases once for each new submission, and the notification set records the key when it first reaches three. The final lines print the distinct event count, the number of submissions and the number of qualifying groups, followed by a sample ordered by time and room.",
      "Khoá ghép phòng với giờ làm tròn xuống. Bộ đếm tăng một lần cho mỗi lượt gửi mới, tập thông báo ghi khoá khi lần đầu đạt ba. Các dòng cuối in số sự kiện phân biệt, số lượt gửi và số nhóm đạt ngưỡng, sau đó là mẫu xếp theo giờ và phòng."),
    p("Only one room crosses the threshold among 2,953 submissions. Room four reaches three in the hour starting at 21:00 on November fifth. The simulation keeps all hours open and stores every identifier, a choice that makes the result easy to audit but would eventually exhaust memory on an endless stream.",
      "Chỉ một phòng chạm ngưỡng trong 2.953 lượt gửi. Phòng 4 đạt ba trong giờ bắt đầu lúc 21:00 ngày 5 tháng mười một. Mô phỏng giữ mọi giờ mở và lưu từng mã, cách chọn giúp dễ đối soát nhưng cuối cùng sẽ cạn bộ nhớ trên luồng vô tận."),
    loi("A developer assumes the set of seen identifiers guarantees one notification even after a restart. The process can crash after sending the alert but before saving its progress. A replay then sends it again, so give the receiver a stable alert key and have it reject duplicate deliveries.",
      "Lập trình viên nghĩ tập mã đã thấy bảo đảm một thông báo kể cả sau khởi động lại. Tiến trình có thể sập sau khi gửi cảnh báo nhưng trước lúc lưu tiến độ. Phát lại sẽ gửi lần nữa nên cấp khoá cảnh báo ổn định cho bên nhận và để nó loại lượt giao trùng."),
    h("Try the simplest shared count",
      "Thử cách đếm dùng chung đơn giản nhất"),
    p("If the attendant can check the dashboard periodically, a ClickHouse materialized view can update a summary on each insert. Run this example with <code>clickhouse local --multiquery</code> in a fresh process. The source file is loaded once, which lets us compare the count with the deduplicated Python replay.",
      "Nếu người trực có thể xem bảng định kỳ, materialized view của ClickHouse có thể cập nhật bảng tổng hợp mỗi lần chèn. Chạy ví dụ bằng <code>clickhouse local --multiquery</code> trong tiến trình mới. Tệp nguồn được nạp một lần nên ta có thể so số đếm với lượt phát lại Python đã loại trùng."),
    chay(`CREATE TABLE incoming
(event_id UInt32, lab_id UInt16, event_name String, event_at DateTime('UTC'))
ENGINE = MergeTree ORDER BY (lab_id, event_at, event_id);

CREATE TABLE demand
(hour DateTime('UTC'), lab_id UInt16, attempts UInt64)
ENGINE = SummingMergeTree ORDER BY (hour, lab_id);

CREATE MATERIALIZED VIEW count_attempts TO demand AS
SELECT toStartOfHour(event_at) AS hour, lab_id, count() AS attempts
FROM incoming WHERE event_name = 'submit_booking'
GROUP BY hour, lab_id;

INSERT INTO incoming SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames);

SELECT hour, lab_id, sum(attempts) AS total FROM demand
GROUP BY hour, lab_id HAVING total >= 3 ORDER BY hour, lab_id;`,
      `2026-11-05 21:00:00	4	3`, "sql"),
    p("The first table holds the incoming fields. The second uses SummingMergeTree, an engine that can add numeric values together when rows with equal sorting keys merge. The view sends each block’s hourly counts into that table after filtering the event name.",
      "Bảng đầu giữ trường đầu vào. Bảng thứ hai dùng SummingMergeTree, bộ máy có thể cộng giá trị số khi các hàng cùng khoá sắp xếp gộp lại. View gửi số đếm giờ của từng khối vào bảng ấy sau khi lọc tên sự kiện."),
    p("The final query adds the partial counts again at read time so it works even before all parts merge. It selects the same room and hour as Python. This result tells us which groups qualify, while sending a single alert and handling repeated source inserts still require separate logic.",
      "Truy vấn cuối cộng các số đếm từng phần lúc đọc để chạy được trước khi mọi part gộp. Nó chọn cùng phòng và giờ như Python. Kết quả cho biết nhóm nào đạt ngưỡng, còn gửi một cảnh báo duy nhất và xử lý chèn nguồn lặp vẫn cần logic riêng."),
    h("When the sensor changes the choice",
      "Khi cảm biến làm đổi lựa chọn"),
    p("The equipment team has a harder question. Each device supplies a room identifier, a reading time, a sequence number and a temperature with its unit. The team wants to relate a run of high readings to a period of occupancy, so the processor must remember recent readings and match them to a second stream.",
      "Đội thiết bị có câu hỏi khó hơn. Mỗi thiết bị cấp mã phòng, giờ đo, số thứ tự và nhiệt độ kèm đơn vị. Đội muốn liên hệ chuỗi số đo cao với thời gian có người nên bộ xử lý phải nhớ số đo gần đây và ghép với luồng thứ hai."),
    p("Suppose a sensor sends two high readings ten minutes apart. Did the temperature stay high between them, or did the device lose its connection? Ask the equipment team for the expected sampling interval and the largest acceptable gap. A missing reading should produce an unknown interval until another source can fill it in.",
      "Giả sử cảm biến gửi hai số đo cao cách nhau mười phút. Nhiệt độ giữ cao giữa hai lần hay thiết bị mất kết nối? Hỏi đội thiết bị chu kỳ lấy mẫu dự kiến và khoảng thiếu tối đa chấp nhận được. Số đo thiếu nên tạo khoảng chưa biết cho tới khi nguồn khác bổ sung được."),
    p("If the team wants to combine sensor readings with a model that recognises unusual patterns, it is bringing artificial intelligence into an IoT system, often called AIoT. Save the model version with each prediction so an investigator can reconstruct why the service raised an alert. Keep the original readings too, since a prediction alone cannot explain a faulty sensor.",
      "Nếu đội muốn kết hợp số đo với mô hình nhận ra mẫu bất thường, họ đang đưa trí tuệ nhân tạo vào hệ IoT, thường gọi là AIoT. Lưu phiên bản mô hình cùng mỗi dự đoán để người điều tra dựng lại lý do dịch vụ phát cảnh báo. Giữ cả số đo gốc vì chỉ dự đoán thì không giải thích được cảm biến hỏng."),
    p("Streaming SQL describes a calculation that keeps updating as new records arrive. A grouped result can change when a delayed record joins an earlier window. Before choosing an engine, decide whether the receiver can accept revisions or needs a separate message that corrects the first result.",
      "SQL trên luồng (streaming SQL) mô tả phép tính tiếp tục cập nhật khi bản ghi đến. Kết quả nhóm có thể đổi khi bản ghi muộn vào cửa sổ trước. Trước khi chọn bộ máy, quyết định bên nhận có chấp nhận sửa số cũ hay cần thông báo riêng để đính chính."),
    p("Flink is worth evaluating for event-time windows, joins between streams and custom stateful rules. A checkpoint captures progress and state so processing can resume after failure. The team still needs to test whether the external notification service can handle a replay safely.",
      "Flink đáng đánh giá cho cửa sổ theo giờ sự kiện, nối luồng và quy tắc riêng có trạng thái. Điểm lưu (checkpoint) ghi tiến độ và trạng thái để tiếp tục sau lỗi. Đội vẫn cần thử dịch vụ thông báo bên ngoài xử lý phát lại an toàn không."),
    p("RisingWave is worth evaluating when the team wants to maintain a changing SQL result and let applications query it as a table. Compare the supported joins, update semantics and recovery behaviour against the actual workload. Both platform descriptions are for reading only and were not run.",
      "RisingWave đáng đánh giá khi đội muốn duy trì kết quả SQL thay đổi rồi cho ứng dụng truy vấn như bảng. So phép nối được hỗ trợ, ý nghĩa cập nhật và cách phục hồi với khối lượng việc thật. Hai mô tả nền tảng này chỉ để đọc hiểu, chưa chạy."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Calculate how many room hours qualify at thresholds of two, three and four. For each threshold count all submissions in qualifying groups, including the attempts before the threshold was reached.","Tính số giờ phòng đạt ngưỡng hai, ba và bốn. Với mỗi ngưỡng đếm mọi lượt gửi trong nhóm đạt, gồm cả những lượt trước khi chạm ngưỡng."],
    ["Run twice and compare the number of potential notifications. Explain why the count alone cannot tell you whether the equipment team should act.","Chạy hai lần rồi so số thông báo tiềm năng. Giải thích vì sao chỉ số đếm không cho biết đội thiết bị có nên hành động không."],
  ],
  giai: [
    p("Keep the original imports and stream construction through the definition of <code>hour</code>. Replace the rest with the following loop, which reads each source event once per threshold.",
      "Giữ phần nhập và dựng luồng tới hết định nghĩa <code>hour</code>. Thay phần còn lại bằng vòng lặp sau, đọc từng sự kiện nguồn một lần mỗi ngưỡng."),
    chay(`for threshold in (2, 3, 4):
    cells = Counter((lab, at.replace(minute=0, second=0))
                    for received, event_id, at, lab, name in stream
                    if name == 'submit_booking')
    print(threshold, sum(n >= threshold for n in cells.values()),
          sum(n for n in cells.values() if n >= threshold))`,
      `2 103 207
3 1 3
4 0 0`, "python"),
    p("Lowering the threshold from three to two raises the number of qualifying groups from one to 103. Those groups contain 207 submissions because one group reaches three. An attempt to book a room gives no evidence about its temperature or whether anyone is actually inside.",
      "Giảm ngưỡng từ ba xuống hai làm số nhóm đạt tăng từ một lên 103. Các nhóm có 207 lượt gửi vì một nhóm đạt ba. Lượt thử đặt phòng không cho bằng chứng về nhiệt độ hay có người thực sự bên trong."),
  ],
  tuKiem: [
    [["Why use a stable alert key?","Vì sao dùng khoá cảnh báo ổn định?"],
      ["The receiver can recognise the same alert after a retry. A new random identifier on every attempt would defeat that check.","Bên nhận nhận ra cùng cảnh báo sau thử lại. Mã ngẫu nhiên mới mỗi lần sẽ làm hỏng phép kiểm ấy."]],
    [["Does the view notify the attendant?","View có báo cho người trực không?"],
      ["It writes summary rows when data arrives. A separate reader or delivery process must turn a qualifying count into a notification.","Nó ghi hàng tổng hợp khi dữ liệu đến. Bên đọc hoặc tiến trình giao riêng phải chuyển số đếm đạt ngưỡng thành thông báo."]],
    [["Why keep a sequence number on sensor readings?","Vì sao giữ số thứ tự trong số đo cảm biến?"],
      ["A sequence can expose a gap or a repeated reading from one device. The team also needs a rule for what happens when the device restarts its numbering.","Số thứ tự có thể lộ khoảng thiếu hoặc số đo lặp từ một thiết bị. Đội còn cần quy tắc khi thiết bị đánh số lại từ đầu."]],
    [["What would limit the size of the Python state?","Điều gì giới hạn kích thước trạng thái Python?"],
      ["An expiry policy can release old groups and identifiers. It has to cover the agreed retry period or a late replay could count old events again.","Chính sách hết hạn có thể giải phóng nhóm và mã cũ. Nó phải bao trùm thời gian thử lại đã thoả thuận nếu không phát lại muộn có thể đếm lại sự kiện cũ."]],
  ],
  phongVan: [
    [["Which engine would you start with?","Bạn bắt đầu với bộ máy nào?"],
      ["“I’d use the existing ClickHouse summary for an hourly chart. If we needed to match live sensor readings to occupancy and correct late results, I’d test Flink or RisingWave with that exact sequence. I’d only add another service after showing where the simple setup falls short.”","“Em dùng bảng tổng hợp ClickHouse sẵn có cho biểu đồ giờ. Nếu cần ghép số đo trực tiếp với thời gian có người và sửa kết quả muộn, em thử Flink hoặc RisingWave với đúng chuỗi ấy. Em chỉ thêm dịch vụ khi chỉ ra được phần thiết lập đơn giản chưa đáp ứng.”"]],
    [["How would you test recovery?","Bạn thử phục hồi thế nào?"],
      ["“I’d interrupt the processor just after the receiver accepts an alert, then replay the same input. I’d check both the final count and the receiver’s delivery log. A correct count can still hide two notifications for the same room.”","“Em dừng bộ xử lý ngay sau khi bên nhận nhận cảnh báo rồi phát lại cùng đầu vào. Em kiểm cả số đếm cuối lẫn nhật ký giao bên nhận. Số đếm đúng vẫn có thể che hai thông báo cho cùng phòng.”"]],
  ],
  tiep: link("data-engineering", "dataeng-11-1-vai-tro", "11.1 — Data roles", "11.1 — Vai trò dữ liệu"),
  lien: [
    link("kafka", "kafka-8-1-kafka-streams", "Kafka Streams basics", "Kafka Streams cơ bản"),
    link("observability-monitoring", "obs-9-2-nguong-suy-ra", "Choosing alert thresholds", "Chọn ngưỡng cảnh báo"),
    link("background-jobs", "job-2-1-retry", "Retries and backoff", "Thử lại và lùi dần"),
  ],
});
