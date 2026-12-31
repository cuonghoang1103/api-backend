import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["A room attendant wants to know when students start submitting requests for the same lab. Finance asks for the same events in a monthly report. Should both teams pay for a system that updates every second? You’ll measure how much waiting comes from the source and how much comes from the reporting schedule before you decide.","Người trực phòng muốn biết lúc sinh viên bắt đầu gửi yêu cầu cho cùng một phòng lab. Tài chính cần chính các sự kiện ấy trong báo cáo tháng. Cả hai đội có cần trả công vận hành hệ thống cập nhật từng giây không? Bạn sẽ đo phần chờ từ nguồn và phần chờ do lịch báo cáo trước khi quyết định."],
  noiDung: [
    h("Ask what someone can still change",
      "Hỏi xem người đọc còn thay đổi được gì"),
    p("The attendant can open another workstation if a queue starts to form. A warning that arrives after everyone has left has little value, and a warning that arrives instantly is useful only if someone can act on it. Ask the attendant how much time remains between the first sign of trouble and the point when intervention stops helping.",
      "Người trực có thể mở thêm máy nếu bắt đầu có hàng chờ. Cảnh báo đến khi mọi người đã về thì ít giá trị, còn cảnh báo tức thì chỉ hữu ích khi có người xử lý được. Hỏi người trực còn bao lâu từ dấu hiệu đầu đến lúc can thiệp chẳng giúp được nữa."),
    p("What would finance do with that same warning? A student who submits a request today may cancel tomorrow or miss the session entirely. The monthly report has to wait for the booking outcome, so refreshing the submission count every second gives finance a changing number without bringing the closing date any closer.",
      "Cũng cảnh báo ấy, đội tài chính dùng vào việc gì? Sinh viên gửi yêu cầu hôm nay vẫn có thể huỷ ngày mai hoặc vắng mặt cả buổi. Báo cáo tháng phải đợi kết quả đặt phòng, nên làm mới số lượt gửi từng giây chỉ khiến tài chính thấy con số liên tục thay đổi mà chẳng chốt sổ sớm hơn được."),
    p("A real-time system aims to deliver a result within a useful deadline after an event. For LabFlow, write that deadline in terms of a decision, such as making an extra room available before the next group arrives. The deadline determines how much delay you can spend on collection, calculation and display.",
      "Hệ thống thời gian thực (real time) nhằm đưa kết quả trong hạn còn hữu ích sau một sự kiện. Với LabFlow, hãy viết hạn theo quyết định cụ thể như mở thêm phòng trước khi nhóm kế tiếp tới. Hạn ấy quyết định bạn có thể dành bao nhiêu thời gian cho thu thập, tính toán và hiển thị."),
    soDo(`A[Student acts] --> B[Event reaches receiver]
  B --> C[Report refreshes]
  C --> D[Attendant responds]`,
      `A[Sinh viên thao tác] --> B[Bên nhận có sự kiện]
  B --> C[Báo cáo làm mới]
  C --> D[Người trực xử lý]`),
    h("Measure the two waits separately",
      "Đo riêng hai khoảng chờ"),
    p("The first clock records when the student acted, and the second records when the receiver got the message. An offline device can hold events and send them much later. The reporting job adds its own wait because an event that misses a scheduled run has to wait for the next one.",
      "Đồng hồ đầu ghi lúc sinh viên thao tác, đồng hồ thứ hai ghi lúc bên nhận có tin. Thiết bị ngoại tuyến có thể giữ sự kiện rồi gửi muộn hơn nhiều. Việc chạy báo cáo thêm khoảng chờ riêng vì sự kiện lỡ lượt chạy theo lịch phải đợi lượt sau."),
    p(
      "Use Python beside <code>events.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". The file has two timestamps for each event, which lets us compare the source delay with three hypothetical reporting schedules. The model assumes a run can include arrivals exactly on its boundary and finishes instantly.",
      "Dùng Python cạnh <code>events.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Tệp có hai mốc giờ mỗi sự kiện, giúp so độ trễ nguồn với ba lịch báo cáo giả định. Mô hình giả sử lượt chạy nhận được sự kiện đúng ranh giới và hoàn tất tức thì."),
    chay(`import csv
from datetime import datetime, timedelta

with open('events.csv', newline='') as f:
    rows = list(csv.DictReader(f))
minute = timedelta(minutes=1)
delays = sorted(datetime.fromisoformat(r['received_at']) -
                datetime.fromisoformat(r['event_at']) for r in rows)
print(len(delays), sum(d > 5 * minute for d in delays))
for period in [1, 5, 15]:
    waits = []
    for row in rows:
        received = datetime.fromisoformat(row['received_at'])
        elapsed = int((received - datetime(2026, 9, 1)).total_seconds())
        step = period * 60
        waits.append((-elapsed) % step)
    waits.sort()
    print(period, waits[18999], max(waits))`,
      `20000 979
1 57 59
5 284 299
15 853 899`, "python"),
    p("The first lines parse all records and subtract the event time from the arrival time. The script counts strict delays over five minutes, so an event exactly five minutes late would be outside that count. Of 20,000 events, 979 exceed the limit before any scheduled job gets involved.",
      "Các dòng đầu đọc mọi bản ghi rồi lấy giờ nhận trừ giờ xảy ra. Script chỉ đếm độ trễ lớn hơn năm phút nên sự kiện chậm đúng năm phút nằm ngoài số ấy. Trong 20.000 sự kiện, 979 vượt ngưỡng trước khi việc theo lịch tham gia."),
    p("Picture a job that ran at noon. If an event arrives at 12:00:01, it has missed that run by one second and must wait another 299 seconds for the five-minute schedule. The loop measures seconds from the first midnight in the file and uses the remainder of the negative elapsed time to find that wait. An arrival exactly at noon gives a remainder of zero.",
      "Hình dung báo cáo vừa chạy lúc 12 giờ trưa. Nếu sự kiện đến lúc 12:00:01 thì nó lỡ lượt ấy một giây và phải đợi thêm 299 giây với lịch năm phút. Vòng lặp tính số giây từ nửa đêm đầu bộ dữ liệu rồi lấy số đối của khoảng ấy chia lấy dư cho chu kỳ để tìm thời gian chờ. Tin đến đúng 12 giờ cho số dư bằng không."),
    p("The sorted list lets us read the 95th percentile, often called p95. With exactly 20,000 records, the 19,000th wait has at least 95 percent of the observations at or below it, and Python starts counting indices at zero. Each line prints the interval in minutes, that wait in seconds and the longest wait.",
      "Danh sách đã xếp giúp đọc phân vị 95, thường gọi là p95. Với đúng 20.000 bản ghi, khoảng chờ thứ 19.000 có ít nhất 95 phần trăm quan sát nhỏ hơn hoặc bằng nó, mà Python đánh chỉ số từ không. Mỗi dòng in chu kỳ theo phút, khoảng chờ ấy theo giây và lần chờ dài nhất."),
    p("The five-minute schedule adds up to 299 seconds of waiting here, with a p95 of 284 seconds. A one-minute schedule cuts that p95 to 57 seconds. Those figures describe scheduling alone, so the operator must still account for the original delivery delay and the time needed to draw the chart.",
      "Lịch năm phút cộng tối đa 299 giây chờ ở đây, với p95 là 284 giây. Lịch một phút hạ p95 ấy xuống 57 giây. Các số chỉ mô tả lịch nên người trực vẫn phải tính độ trễ giao ban đầu và thời gian vẽ biểu đồ."),
    loi("A team adds the two 95th percentiles and promises that 95 percent of events will meet the combined deadline. The slowest deliveries and the longest scheduling waits may affect different events. Compute the end-to-end delay per event first, then take the percentile of those totals.",
      "Đội cộng hai phân vị 95 rồi hứa 95 phần trăm sự kiện sẽ đạt hạn chung. Lượt giao chậm nhất và lần chờ lịch lâu nhất có thể rơi vào các sự kiện khác nhau. Tính độ trễ đầu cuối theo từng sự kiện trước rồi lấy phân vị của các tổng ấy."),
    p("The difference becomes visible if you run the following variation. Keep the imports, file read and delay count from the first script, then replace the schedule loop. This time each record contributes its own delivery delay plus its own wait, and the last column counts records whose combined delay exceeds five minutes.",
      "Khác biệt hiện rõ khi bạn chạy biến thể sau. Giữ phần nhập thư viện, đọc tệp và đếm độ trễ của script đầu rồi thay vòng lặp lịch. Lần này mỗi bản ghi góp độ trễ giao riêng cộng khoảng chờ riêng, cột cuối đếm bản ghi có tổng trễ quá năm phút."),
    chay(`for period in [1, 5, 15]:
    end_to_end = []
    for row in rows:
        at = datetime.fromisoformat(row['event_at'])
        received = datetime.fromisoformat(row['received_at'])
        elapsed = int((received - datetime(2026, 9, 1)).total_seconds())
        wait = (-elapsed) % (period * 60)
        end_to_end.append(int((received - at).total_seconds()) + wait)
    end_to_end.sort()
    print(period, end_to_end[18999], sum(d > 300 for d in end_to_end))`,
      `20000 979
1 60 979
5 300 984
15 899 13681`, "python"),
    p("On the five-minute schedule, 984 records exceed five minutes in total, only five more than the source delay count. The one-minute schedule removes those five misses and still leaves 979. For this sample, that makes a strong case for investigating the connection to the receiver before replacing the whole reporting system.",
      "Ở lịch năm phút, 984 bản ghi trễ tổng cộng hơn năm phút, chỉ hơn số trễ từ nguồn năm bản ghi. Lịch một phút xoá được năm lần trễ thêm ấy nhưng vẫn còn 979. Với mẫu này, nên điều tra kết nối tới bên nhận trước khi thay cả hệ thống báo cáo."),
    p("If the target is a one-minute response, the decision changes again. The one-minute schedule reaches a combined p95 of sixty seconds even before allowing a single second for processing. The team would need to leave time for the attendant as well.",
      "Nếu mục tiêu là phản hồi trong một phút, quyết định lại đổi. Lịch một phút đạt p95 tổng là sáu mươi giây ngay trước khi dành một giây nào cho xử lý. Đội còn phải chừa thời gian cho người trực."),
    p("What if the attendant needs a warning before the next group arrives at 10:00? If opening another room takes three minutes, the message must reach the attendant by 09:57. An event at 09:56 therefore leaves just one minute for delivery, calculation and display. That is the interval to test when deciding whether a faster schedule is worth the work.",
      "Nếu người trực cần cảnh báo trước lúc nhóm kế tiếp đến lúc 10 giờ thì sao? Nếu mở thêm phòng mất ba phút, thông báo phải tới tay người trực chậm nhất lúc 09:57. Một sự kiện lúc 09:56 chỉ chừa một phút để giao tin, tính toán và hiển thị. Đó là khoảng cần thử khi cân nhắc có đáng tăng tần suất chạy hay không."),
    p("This distinction gives the team an explicit question for the next trial. Can the receiver detect that a device has gone quiet before its delayed messages finally arrive? A heartbeat sent independently of student activity helps answer that question because a quiet room can still have a working connection.",
      "Phân biệt ấy cho đội câu hỏi cụ thể ở lần thử tiếp. Bên nhận phát hiện thiết bị im tiếng trước khi các tin chậm cuối cùng tới được không? Tín hiệu báo còn hoạt động gửi độc lập với thao tác sinh viên giúp trả lời vì phòng vắng vẫn có thể có kết nối tốt."),
    h("Where a faster signal pays off",
      "Khi nào tín hiệu nhanh đáng công?"),
    p("A fraud check can be valuable before a payment is approved, because the team can still pause the transaction for review. A report that arrives the next day can help investigators find patterns, but it cannot stop that payment. A rule based on repeated submissions alone would need careful testing because students may simply have retried a slow form.",
      "Kiểm gian lận có giá trị trước khi duyệt thanh toán vì đội vẫn có thể tạm dừng giao dịch để xem xét. Báo cáo ngày sau giúp tìm mẫu hành vi nhưng chẳng chặn được khoản thanh toán ấy. Quy tắc chỉ dựa vào lượt gửi lặp cần thử kỹ vì sinh viên có thể chỉ thử lại biểu mẫu chậm."),
    p("A live dashboard can guide an attendant through a busy period. Give it a visible last update time and a warning when input stops, so an empty chart cannot silently pass for an empty queue. A sensor connected to the Internet of Things, or IoT, can similarly report an unusual reading while someone still has time to inspect the equipment.",
      "Bảng điều khiển trực tiếp có thể giúp người trực qua giờ bận. Hiển thị giờ cập nhật cuối và cảnh báo khi đầu vào ngừng để biểu đồ trống không bị hiểu nhầm là hàng chờ trống. Cảm biến kết nối Internet vạn vật (Internet of Things, IoT) cũng có thể báo số đo bất thường khi còn thời gian kiểm thiết bị."),
    p("Continuous processing needs a way to recover after a restart, distinguish retries and monitor stalled inputs. Someone has to answer alerts and test what happens when yesterday’s traffic is replayed. For the monthly report, a scheduled batch with a clear cutoff and a reconciliation check avoids much of that ongoing work.",
      "Xử lý liên tục cần cách phục hồi sau khởi động lại, phân biệt lượt thử lại và theo dõi đầu vào đứng yên. Phải có người nhận cảnh báo và thử chuyện gì xảy ra khi phát lại lưu lượng hôm qua. Với báo cáo tháng, lô theo lịch có mốc chốt rõ cùng phép đối soát giúp tránh phần lớn công việc thường xuyên ấy."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Compare delivery delays separately for room views, form openings and submissions. Count records over five minutes and over thirty minutes for each kind.","So độ trễ giao riêng cho lượt xem phòng, mở biểu mẫu và gửi. Đếm bản ghi quá năm phút và quá ba mươi phút cho từng loại."],
    ["Run twice and reconcile the five-minute counts with the original total. Decide whether a faster chart alone can guarantee a five-minute warning for every submission.","Chạy hai lần rồi đối chiếu số đếm năm phút với tổng ban đầu. Xét liệu chỉ tăng tốc biểu đồ có bảo đảm cảnh báo trong năm phút cho mọi lượt gửi không."],
  ],
  giai: [
    p("Keep the file read and the first count, then replace the schedule loop. The set gives us each event name once, and sorting those names keeps the output in the same order on every run. For each name we calculate the delivery delays again so we can see whether the events that matter to the attendant are the ones arriving late.",
      "Giữ phần đọc tệp và phép đếm đầu rồi thay vòng lặp lịch. Tập cho ta mỗi tên sự kiện một lần, còn sắp xếp tên giúp kết quả luôn cùng thứ tự. Với từng tên, ta tính lại độ trễ giao để xem những sự kiện người trực cần có rơi vào nhóm đến muộn không."),
    chay(`for name in sorted({r['event_name'] for r in rows}):
    lags = [datetime.fromisoformat(r['received_at']) -
            datetime.fromisoformat(r['event_at']) for r in rows
            if r['event_name'] == name]
    print(name, len(lags), sum(d > 5 * minute for d in lags),
          sum(d > 30 * minute for d in lags))`,
      `20000 979
open_form 4963 248 233
submit_booking 2953 151 138
view_lab 12084 580 539`, "python"),
    p("The three five-minute counts sum to 979. Among submissions alone, 151 arrive after the deadline and 138 take more than half an hour. I would investigate delivery first and tell the attendant what the chart can actually promise once an event reaches the receiver.",
      "Ba số đếm năm phút cộng thành 979. Riêng lượt gửi có 151 đến sau hạn và 138 mất hơn nửa giờ. Tôi điều tra việc giao trước rồi nói với người trực biểu đồ thực sự cam kết được gì sau khi bên nhận có sự kiện."),
  ],
  tuKiem: [
    [["What determines a useful deadline?","Điều gì quyết định hạn hữu ích?"],
      ["If the next group arrives at ten and opening another room takes three minutes, the attendant needs the warning by 09:57. That leaves the system one minute to deliver a warning about an event at 09:56.","Nếu nhóm tiếp theo đến lúc mười giờ và mở thêm phòng mất ba phút thì người trực cần nhận cảnh báo trước hoặc đúng 09:57. Với sự kiện lúc 09:56, hệ thống chỉ còn một phút để báo tin."]],
    [["What does a wait of zero mean here?","Khoảng chờ bằng không ở đây nghĩa là gì?"],
      ["The event arrived exactly on a scheduled boundary. The model assumes instant processing, so this says nothing about the actual time a chart needs.","Sự kiện đến đúng ranh giới lịch. Mô hình giả sử xử lý tức thì nên số này không nói gì về thời gian thật để vẽ biểu đồ."]],
    [["Why show a freshness indicator?","Vì sao hiển thị độ mới?"],
      ["A stale screen can look like a quiet room. A last update time helps the attendant recognise that the displayed information may be incomplete.","Màn hình cũ có thể trông như phòng vắng. Giờ cập nhật cuối giúp người trực nhận ra thông tin đang xem có thể thiếu."]],
    [["Would a submission count settle revenue?","Số lượt gửi có chốt được doanh thu không?"],
      ["A submission records an attempt. Finance needs the booking outcome and its fee before deciding what to count.","Lượt gửi ghi một lần thử. Tài chính cần kết quả đặt phòng và khoản phí trước khi quyết định tính gì."]],
  ],
  phongVan: [
    [["When would you replace a five-minute batch?","Khi nào bạn thay lô năm phút?"],
      ["“I’d ask what people miss while they wait. If the delay costs them a chance to act, I’d measure delivery and scheduling separately. A shorter batch might be enough, and I’d only build continuous processing if that still misses the useful deadline.”","“Em hỏi người dùng bỏ lỡ điều gì lúc chờ. Nếu độ trễ làm mất cơ hội xử lý, em đo riêng thời gian giao và lịch chạy. Lô ngắn hơn có thể đủ, em chỉ dựng xử lý liên tục nếu vẫn trễ hạn hữu ích.”"]],
    [["How do you justify the operating cost?","Bạn giải thích chi phí vận hành thế nào?"],
      ["“I’d compare the number of useful interventions with the effort of maintaining the service. I’d also count false alarms and check whether someone is available to respond. A fast warning nobody can use has little value.”","“Em so số lần xử lý hữu ích với công duy trì dịch vụ. Em đếm cả cảnh báo sai và kiểm có người phản ứng không. Cảnh báo nhanh mà chẳng ai dùng được thì ít giá trị.”"]],
  ],
  tiep: link("data-engineering", "dataeng-10-2-cua-so", "10.2 — Windows", "10.2 — Cửa sổ"),
  lien: [
    link("observability-monitoring", "obs-9-2-nguong-suy-ra", "Choosing alert thresholds", "Chọn ngưỡng cảnh báo"),
    link("background-jobs", "job-4-4-bao-tri", "Maintenance jobs", "Việc bảo trì"),
    link("python", "py-5-7-csv-excel", "Reading CSV in Python", "Đọc CSV bằng Python"),
  ],
});
