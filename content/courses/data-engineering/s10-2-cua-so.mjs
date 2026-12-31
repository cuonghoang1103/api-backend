import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The live LabFlow chart shows eight events for the first hour of September, yet the audit report finds nine for that very same hour. You’ll replay the LabFlow arrivals, identify the missing event and check how long a processor would need to keep that hour open to include it.","Biểu đồ trực tiếp của LabFlow ghi tám sự kiện trong giờ đầu tháng chín, vậy mà báo cáo đối soát lại tìm được chín sự kiện trong đúng giờ ấy. Bạn sẽ phát lại thứ tự nhận của LabFlow, xác định sự kiện thiếu rồi kiểm bộ xử lý cần giữ giờ ấy mở bao lâu để tính nó."],
  noiDung: [
    h("Choose a clock for the question",
      "Chọn đồng hồ theo câu hỏi"),
    p("A student opens a form after midnight, but the device sends the event hours later. To understand when students were active, use the time recorded for the action, called event time. To understand when the service was busy, use the time the system handled the record, called processing time.",
      "Sinh viên mở biểu mẫu sau nửa đêm, nhưng thiết bị gửi sự kiện vài giờ sau. Để hiểu lúc sinh viên hoạt động, dùng giờ thao tác gọi là thời gian sự kiện (event time). Để hiểu lúc dịch vụ bận, dùng giờ hệ thống xử lý bản ghi gọi là thời gian xử lý (processing time)."),
    p("Our file records arrival time, the closest available proxy for processing time. A real processor could still wait in a queue after arrival, so measuring its work would require another timestamp. Here we assume processing starts immediately and use arrival to order the replay.",
      "Tệp ghi giờ đến, giá trị gần nhất để đại diện thời gian xử lý. Bộ xử lý thật có thể còn đợi trong hàng chờ sau lúc đến nên đo công việc ấy cần mốc khác. Ở đây ta giả sử xử lý ngay và dùng giờ đến để xếp thứ tự phát lại."),
    p("A window groups events into a time interval so we can ask a finite question about a stream that never ends. A tumbling window divides time into successive intervals of equal length with no overlap. An event at exactly one o’clock belongs to the hour starting at one because we include the start and exclude the end.",
      "Cửa sổ (window) gom sự kiện vào khoảng giờ để ta hỏi câu hữu hạn về dòng dữ liệu không ngừng. Cửa sổ liên tiếp (tumbling window) chia thời gian thành khoảng bằng nhau nối tiếp và không chồng lấn. Sự kiện đúng một giờ thuộc khoảng bắt đầu lúc một giờ vì ta tính đầu và loại cuối."),
    soDo(`A[Order by arrival] --> B[Assign by event time]
  B --> C[Check window end]
  C --> D[Count while open]
  C --> E[Record after closure]`,
      `A[Xếp theo giờ nhận] --> B[Phân theo giờ xảy ra]
  B --> C[Kiểm cuối cửa sổ]
  C --> D[Đếm khi còn mở]
  C --> E[Ghi nhận sau khi đóng]`),
    h("Decide when an hour is finished",
      "Quyết định lúc một giờ kết thúc"),
    p("A processor needs a rule for deciding when it has seen enough of the stream to close a window. A watermark expresses progress in event time. Our simple rule takes the greatest event time seen so far and subtracts five minutes, giving the processor a small allowance for records arriving out of order.",
      "Bộ xử lý cần quy tắc quyết định lúc đã thấy đủ dòng dữ liệu để đóng cửa sổ. Mốc tiến độ (watermark) biểu thị tiến triển theo thời gian sự kiện. Quy tắc đơn giản ở đây lấy giờ sự kiện lớn nhất đã thấy rồi trừ năm phút, chừa khoảng nhỏ cho bản ghi đến lệch thứ tự."),
    p("The watermark can advance or stand still because the greatest observed time never decreases. Once it reaches the end of an hour, this simulation closes that hour and counts subsequent arrivals for it separately. Another system might revise a published answer or keep an extra grace period for corrections.",
      "Watermark có thể tiến hoặc đứng yên vì giờ lớn nhất đã thấy không bao giờ giảm. Khi nó chạm cuối giờ, mô phỏng này đóng giờ ấy và đếm riêng lượt đến sau. Hệ thống khác có thể sửa đáp án đã công bố hoặc giữ thêm khoảng chờ để chỉnh."),
    p("Suppose the greatest time so far is 01:02. The watermark is 00:57, and a new record from 00:10 still belongs to an open hour. When the greatest time reaches 01:05, the watermark reaches 01:00 and the same record would now arrive too late for that hour.",
      "Giả sử giờ lớn nhất đã thấy là 01:02. Watermark là 00:57 và bản ghi mới lúc 00:10 vẫn thuộc giờ đang mở. Khi giờ lớn nhất tới 01:05, watermark chạm 01:00 và cùng bản ghi ấy giờ đến quá muộn cho khoảng đó."),
    loi("A developer drops every record whose delivery took more than five minutes, assuming that the watermark is a delivery deadline. A delayed event can still update an hour that has not closed. The shortcut loses valid contributions and makes the chart disagree with the policy.",
      "Lập trình viên loại mọi bản ghi giao quá năm phút vì nghĩ watermark là hạn giao. Sự kiện giao chậm vẫn có thể cập nhật giờ chưa đóng. Cách tắt làm mất đóng góp hợp lệ và khiến biểu đồ lệch chính sách đã định."),
    h("Find the late arrival",
      "Tìm lượt đến muộn"),
    p(
      "Run the script beside <code>events.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". It sorts by arrival and uses the numeric event identifier to resolve ties. The audit counter accepts every record, while the live counter follows the closure rule.",
      "Chạy script cạnh <code>events.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Script xếp theo giờ nhận và dùng mã sự kiện dạng số để xử lý cùng giờ. Bộ đếm đối soát nhận mọi bản ghi, còn bộ đếm trực tiếp theo quy tắc đóng cửa sổ."),
    chay(`import csv
from collections import Counter
from datetime import datetime, timedelta

with open('events.csv', newline='') as f:
    stream = sorted((datetime.fromisoformat(r['received_at']),
                     int(r['event_id']), datetime.fromisoformat(r['event_at']),
                     int(r['lab_id']), r['event_name']) for r in csv.DictReader(f))
hour = timedelta(hours=1)
truth, live = Counter(), Counter()
latest = stream[0][2]
for received, event_id, at, lab, name in stream:
    start = at.replace(minute=0, second=0)
    truth[start] += 1
    latest = max(latest, at)
    watermark = latest - timedelta(minutes=5)
    if start == datetime(2026, 9, 1) and start + hour <= watermark:
        print(event_id, at, received, watermark)
    if start + hour > watermark:
        live[start] += 1

print(sum(truth.values()), sum(live.values()))
for start in sorted(truth):
    if truth[start] != live[start]:
        print(start, truth[start], live[start])
        break`,
      `16008 2026-09-01 00:07:12 2026-09-01 05:05:13 2026-09-01 04:54:21
20000 19126
2026-09-01 00:00:00 9 8`, "python"),
    p("Read the tuple from left to right to see why a late event can appear after newer ones. Python sorts by arrival first and breaks ties by identifier, while the event time further along determines the hour. The audit counter counts every arrival, then the script advances the watermark and checks the end of that hour. The extra print tells us exactly which record the live counter missed in the first hour.",
      "Đọc bộ giá trị từ trái sang phải, bạn sẽ thấy vì sao sự kiện cũ có thể đứng sau sự kiện mới. Python xếp theo lúc nhận trước, nếu trùng thì lấy mã phân thứ tự, còn giờ xảy ra ở phía sau mới quyết định sự kiện thuộc giờ nào. Bộ đếm đối soát nhận mọi lượt đến rồi script cập nhật watermark và kiểm cuối giờ ấy. Lệnh in thêm cho biết chính xác bản ghi nào bị bỏ qua trong giờ đầu."),
    p("Event 16008 happened at 00:07:12 and arrived at 05:05:13. By then the watermark had reached 04:54:21, well past the end of its hour. That explains the difference between nine and eight without requiring any missing records in the source file.",
      "Sự kiện 16008 xảy ra lúc 00:07:12 và đến lúc 05:05:13. Khi ấy watermark đã tới 04:54:21, vượt xa cuối giờ của nó. Điều này giải thích chênh lệch giữa chín và tám mà không cần giả định tệp nguồn thiếu bản ghi."),
    p("The live count includes 19,126 out of 20,000 events, leaving 874 outside closed windows. The previous lesson counted 979 deliveries over five minutes, so the two rules disagree by 105 events. The live totals include contributions to windows that are still open at the end of the replay.",
      "Số đếm trực tiếp nhận 19.126 trong 20.000 sự kiện, còn 874 đến khi cửa sổ đã đóng. Bài trước đếm 979 lượt giao quá năm phút nên hai quy tắc lệch 105 sự kiện. Tổng trực tiếp có tính đóng góp vào cửa sổ vẫn mở khi kết thúc phát lại."),
    p("How much extra time would rescue the missing event? The watermark of 04:54:21 already includes a five-minute subtraction, so the greatest event time seen was 04:59:21. The end of the first window is 01:00, which means the allowance must exceed three hours, fifty-nine minutes and twenty-one seconds to keep that window open.",
      "Cần thêm bao nhiêu thời gian để nhận sự kiện thiếu? Watermark 04:54:21 đã trừ năm phút nên giờ sự kiện lớn nhất đã thấy là 04:59:21. Cuối cửa sổ đầu là 01:00, nghĩa là khoảng chờ phải vượt ba giờ, năm mươi chín phút và hai mươi mốt giây để giữ cửa sổ ấy mở."),
    p("You can test the boundary by keeping the first script through the definition of the stream and replacing the counters with the following loop. It counts only the first hour of this dataset, whose earliest event occurs after midnight on September first.",
      "Bạn có thể thử ranh giới bằng cách giữ script đầu tới hết phần định nghĩa luồng rồi thay các bộ đếm bằng vòng lặp sau. Nó chỉ đếm giờ đầu của bộ này, nơi sự kiện sớm nhất xảy ra sau nửa đêm ngày đầu tháng chín."),
    chay(`for delay in [239, 240]:
    latest = stream[0][2]
    first = 0
    for received, event_id, at, lab, name in stream:
        latest = max(latest, at)
        end = datetime(2026, 9, 1, 1)
        if at < end and latest - timedelta(minutes=delay) < end:
            first += 1
    print(delay, first)`,
      `239 8
240 9`, "python"),
    p("At 239 minutes the first hour still has eight events. At 240 minutes the ninth one makes it in. For a live chart that people consult every few minutes, I would show the current number immediately, label it provisional and publish a correction when the audit catches up.",
      "Ở 239 phút giờ đầu vẫn có tám sự kiện. Đến 240 phút sự kiện thứ chín được tính. Với biểu đồ trực tiếp được xem vài phút một lần, tôi hiển thị số hiện tại ngay, đánh dấu tạm rồi công bố bản sửa khi đối soát xong."),
    p("A single global maximum works for this replay because we have one ordered stream. With independent sources, a fast source can run far ahead of a quiet one. A processor may track progress separately for each input and use the slowest active input to avoid closing windows prematurely.",
      "Một giá trị lớn nhất chung hợp với lần phát lại này vì ta có một luồng đã xếp. Với nguồn độc lập, nguồn nhanh có thể vượt xa nguồn ít hoạt động. Bộ xử lý có thể theo dõi tiến độ từng đầu vào rồi dùng đầu vào hoạt động chậm nhất để tránh đóng cửa sổ quá sớm."),
    p("The Kafka Streams lesson linked below shows how that library groups records and handles its own time boundaries. When comparing it with this simulation, use the same arrival order and check when a window stops accepting updates.",
      "Bài Kafka Streams liên kết bên dưới trình bày cách thư viện ấy nhóm bản ghi và xử lý ranh giới thời gian riêng. Khi so với mô phỏng này, dùng cùng thứ tự nhận rồi kiểm lúc cửa sổ ngừng nhận cập nhật."),
    p("What if the question is how long a student stayed active? A session window closes after a chosen period of silence. With a ten-minute gap, opening the form at 10:00 and submitting at 10:06 belong to one session, while returning at 10:30 starts another. The same idea will help us count study sessions in chapter 12.",
      "Nếu câu hỏi là sinh viên hoạt động liên tục bao lâu thì sao? Cửa sổ phiên (session window) đóng khi im lặng đủ lâu. Với khoảng nghỉ mười phút, mở biểu mẫu lúc 10:00 rồi gửi lúc 10:06 thuộc cùng phiên, còn quay lại lúc 10:30 sẽ bắt đầu phiên khác. Đến chương 12, ta sẽ dùng ý tưởng ấy để tính phiên học."),
    h("What changes when windows overlap?",
      "Điều gì đổi khi cửa sổ chồng nhau?"),
    p("Suppose the attendant wants the last two hours of activity at every whole hour. We call this a hopping window because its start moves forward in fixed steps. With a two-hour width and a one-hour step, an event at 10:20 belongs to intervals starting at nine and ten. Flink calls this arrangement sliding, so check the boundaries when translating the rule.",
      "Giả sử cứ đến mỗi giờ tròn, người trực muốn xem hoạt động trong hai giờ vừa qua. Khoá này gọi đó là cửa sổ hopping vì điểm bắt đầu nhảy tới theo bước cố định. Với độ rộng hai giờ và bước một giờ, sự kiện lúc 10:20 thuộc cả khoảng bắt đầu lúc chín lẫn khoảng bắt đầu lúc mười. Flink gọi kiểu này là sliding nên khi chuyển quy tắc bạn cần kiểm ranh giới."),
    p("If the first interval has closed but the second remains open, the event can still contribute once. That is why the processor must test the end of each candidate window separately. The definitions in a particular framework may differ, so check its window boundaries before porting the calculation.",
      "Nếu khoảng đầu đã đóng nhưng khoảng sau còn mở, sự kiện vẫn có thể góp một lần. Vì vậy bộ xử lý phải kiểm cuối từng cửa sổ ứng viên riêng. Định nghĩa ở từng công cụ có thể khác nên kiểm ranh giới trước khi chuyển phép tính."),
    p("Kafka Streams uses sliding for a different question. With a width of one hour, two submissions can share a window when their timestamps are at most an hour apart, even if one arrives just before the clock strikes two and the other just after. That distinction matters when the attendant wants to catch a burst of requests across a clock boundary.",
      "Kafka Streams dành chữ sliding cho câu hỏi khác. Với độ rộng một giờ, hai lượt gửi có thể cùng cửa sổ nếu giờ xảy ra cách nhau không quá một giờ, kể cả khi một lượt ngay trước hai giờ và lượt kia ngay sau đó. Khác biệt ấy quan trọng khi người trực muốn phát hiện một đợt gửi dồn dập vắt qua giờ tròn."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Replay the stream with allowances of five, thirty and 360 minutes. Count arrivals rejected by the one-hour rule and contributions accepted by the overlapping windows.","Phát lại luồng với khoảng chờ năm, ba mươi và 360 phút. Đếm lượt bị quy tắc một giờ loại và số đóng góp được cửa sổ chồng lấn nhận."],
    ["Include windows that begin before the sample and end after it. Run twice and explain why the largest total can exceed the original event count.","Tính cả cửa sổ bắt đầu trước mẫu và kết thúc sau mẫu. Chạy hai lần rồi giải thích vì sao tổng lớn nhất vượt số sự kiện gốc."],
  ],
  giai: [
    p("Keep the imports and stream construction through the definition of <code>hour</code>. Replace the remaining code with this loop, resetting the maximum for each allowance.",
      "Giữ phần nhập và dựng luồng tới hết định nghĩa <code>hour</code>. Thay phần còn lại bằng vòng lặp này, đặt lại giá trị lớn nhất cho từng khoảng chờ."),
    chay(`for delay in [5, 30, 360]:
    latest = stream[0][2]
    closed = 0
    sliding = Counter()
    for received, event_id, at, lab, name in stream:
        latest = max(latest, at)
        mark = latest - timedelta(minutes=delay)
        start = at.replace(minute=0, second=0)
        if start + hour <= mark:
            closed += 1
        for edge in (start - hour, start):
            if edge + 2 * hour > mark:
                sliding[edge] += 1
    print(delay, closed, sum(sliding.values()), len(sliding))`,
      `5 874 38440 2185
30 799 38579 2185
360 0 40000 2185`, "python"),
    p("Each line gives the allowance, rejected hourly arrivals, accepted overlapping contributions and number of populated windows. At 360 minutes all events contribute twice, giving 40,000 contributions. Waiting longer keeps more windows open, so an operator has to balance completeness against memory use and the delay before publishing a final result.",
      "Mỗi dòng cho khoảng chờ, lượt bị cửa sổ giờ loại, đóng góp được cửa sổ chồng lấn nhận và số cửa sổ có dữ liệu. Ở 360 phút mọi sự kiện góp hai lần thành 40.000 đóng góp. Đợi lâu giữ nhiều cửa sổ mở hơn nên người trực phải cân bằng độ đầy đủ với bộ nhớ và độ trễ trước khi công bố kết quả chốt."),
  ],
  tuKiem: [
    [["Which clock assigns an event to an hour?","Đồng hồ nào gán sự kiện vào giờ?"],
      ["This chart groups by the time the action occurred. Arrival time determines when the processor gets a chance to update that group.","Biểu đồ nhóm theo lúc thao tác xảy ra. Giờ nhận quyết định khi bộ xử lý có cơ hội cập nhật nhóm đó."]],
    [["What if there are no new events?","Nếu không có sự kiện mới thì sao?"],
      ["The maximum event time stays fixed in this model. The watermark therefore stalls and the last windows can remain open indefinitely.","Giờ sự kiện lớn nhất đứng yên trong mô hình này. Watermark vì thế dừng và các cửa sổ cuối có thể mở vô hạn."]],
    [["Does every late arrival get rejected?","Mọi lượt đến muộn đều bị loại sao?"],
      ["A record from 00:10 can still count when the watermark is 00:57 because the hour ends at 01:00. Once the watermark reaches that end, our simulation rejects it.","Bản ghi lúc 00:10 vẫn được tính khi watermark là 00:57 vì giờ ấy kết thúc lúc 01:00. Khi watermark chạm mốc đó, mô phỏng mới loại bản ghi ấy."]],
    [["Can you sum overlapping windows to recover the number of events?","Cộng cửa sổ chồng lấn có lấy lại số sự kiện không?"],
      ["The same event can contribute twice or only once if a window has closed. A separate count by event identifier would answer the question directly.","Cùng sự kiện có thể góp hai lần hoặc chỉ một nếu cửa sổ đã đóng. Đếm riêng theo mã sự kiện sẽ trả lời trực tiếp."]],
  ],
  phongVan: [
    [["How would you choose a watermark delay?","Bạn chọn độ trễ watermark thế nào?"],
      ["“I’d replay actual arrival order with several candidate delays and count the results that change. Then I’d ask how long the operator can wait for a final number. If the deadline is strict, I’d publish a provisional count and keep a correction path.”","“Em phát lại thứ tự đến thật với vài độ trễ rồi đếm kết quả đổi. Sau đó em hỏi người trực đợi số chốt được bao lâu. Nếu hạn gắt, em công bố số tạm và giữ đường sửa.”"]],
    [["What would you do with rejected events?","Bạn làm gì với sự kiện bị loại?"],
      ["“I’d keep their identifiers and original times so we can reconcile the affected hours later. I’d also monitor how often this happens. A sudden increase could mean a source has stopped sending on time.”","“Em giữ mã và giờ gốc để đối soát giờ bị ảnh hưởng sau. Em cũng theo dõi tần suất xảy ra. Tăng đột ngột có thể cho thấy một nguồn ngừng gửi đúng giờ.”"]],
  ],
  tiep: link("data-engineering", "dataeng-10-3-cong-cu", "10.3 — Streaming tools", "10.3 — Công cụ streaming"),
  lien: [
    link("kafka", "kafka-8-2-window-join", "Kafka Streams windows", "Cửa sổ Kafka Streams"),
    link("postgresql", "postgresql-8-1-window-la-gi", "SQL window functions", "Hàm cửa sổ SQL"),
  ],
});
