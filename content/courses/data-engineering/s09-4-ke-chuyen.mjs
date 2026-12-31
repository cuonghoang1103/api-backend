import { bai, h, p, link, soDo, loi, chay } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team sees a dip in activity on the last day of a weekly report. Someone suggests changing the booking form, but the coordinator remembers that several requests arrived after the report went out. You’ll design a page that lets the team decide whether to investigate customer behaviour or wait for a corrected count.", "Đội LabFlow thấy hoạt động giảm vào ngày cuối của báo cáo tuần. Có người đề nghị sửa biểu mẫu đặt phòng, nhưng điều phối viên nhớ vài yêu cầu tới sau khi gửi báo cáo. Bạn sẽ thiết kế trang giúp cả đội quyết định nên tìm hiểu hành vi khách hàng hay chờ số đếm được cập nhật."],
  noiDung: [
    h("Start with what someone will do tomorrow",
    "Bắt đầu từ việc người xem sẽ làm ngày mai"),
    p("The first sketch has a map, a pie chart of event types and a large number at the top. The coordinator asks which number tells her whether Sunday is complete. Nobody can point to one, so the team puts the sketch aside and writes down the decision that brought them together.",
    "Bản phác đầu có bản đồ, biểu đồ tròn chia loại sự kiện và một con số lớn trên cùng. Điều phối viên hỏi con số nào cho biết dữ liệu Chủ nhật đã đủ. Không ai chỉ ra được nên cả đội đặt bản phác sang bên rồi viết quyết định đã khiến họ họp lại."),
    p("The operations lead will compare activity across seven days. If the last day looks unusual, she wants to check the delivery delay before asking the product team to investigate. That gives the designer two questions and a natural order in which to show their answers.",
    "Trưởng ca vận hành sẽ so hoạt động trong bảy ngày. Nếu ngày cuối có vẻ bất thường, chị muốn kiểm độ trễ khi nhận dữ liệu trước khi nhờ đội sản phẩm điều tra. Như vậy người thiết kế có hai câu hỏi và thứ tự tự nhiên để trình bày câu trả lời."),
    soDo("A[Did activity change] --> B[Compare event counts]\n  B --> C[Check the reporting cutoff]\n  C --> D[Refresh or investigate]",
    "A[Hoạt động có đổi] --> B[So số sự kiện]\n  B --> C[Kiểm mốc chốt]\n  C --> D[Cập nhật hoặc điều tra]"),
    h("Give each chart a question",
    "Mỗi biểu đồ trả lời một câu"),
    p("The first question is how many actions took place each day. Use the lesson 0.1 files in DuckDB and count all recorded events, including room views and form openings. Label the measure events so that a reader who remembers the active user metric from the previous lesson can tell which quantity is on screen.",
    "Câu đầu hỏi mỗi ngày có bao nhiêu hành động. Bạn dùng tệp bài 0.1 trong DuckDB và đếm mọi sự kiện đã ghi, kể cả xem phòng và mở biểu mẫu. Đặt nhãn là sự kiện để người nhớ chỉ số người dùng hoạt động ở bài trước nhận ra đang xem đại lượng nào."),
    chay(`SELECT event_at::DATE AS day, count(*) AS events,
       count(*) FILTER (WHERE received_at > event_at + INTERVAL 5 MINUTE) AS late
FROM read_csv_auto('events.csv')
WHERE event_at < '2026-09-08'
GROUP BY day
ORDER BY day;`,
    `day	events	late
2026-09-01	221	8
2026-09-02	249	10
2026-09-03	203	8
2026-09-04	211	12
2026-09-05	200	13
2026-09-06	212	14
2026-09-07	240	16`, 'sql'),
    p("The first line strips the time from <code>event_at</code> and counts every event. The second counts only arrivals more than five minutes late, so an event exactly five minutes late stays outside that count. The next two lines read the file and stop at the start of September 8. Grouping by day gives one column per date, and sorting by day puts the earliest column on the left.",
    "Dòng đầu bỏ phần giờ khỏi <code>event_at</code> rồi đếm mọi sự kiện. Dòng hai chỉ đếm lần đến muộn hơn năm phút, nên trễ đúng năm phút vẫn đứng ngoài nhóm này. Hai dòng sau đọc tệp và dừng ở đầu ngày 8/9. Gom theo ngày cho mỗi ngày một cột trên biểu đồ, còn sắp theo ngày đưa cột sớm nhất về bên trái."),
    p("For seven separate daily totals, columns make it easy to compare heights. Start the vertical scale at zero, because a short axis can make the difference between 200 and 249 look enormous. Use the dates on the horizontal axis and leave enough space for the labels to be read without turning the screen.",
    "Với bảy tổng ngày riêng biệt, cột giúp dễ so chiều cao. Bạn cho trục dọc bắt đầu từ số không vì trục bị cắt có thể khiến chênh lệch giữa 200 và 249 trông rất lớn. Đặt ngày trên trục ngang và dành đủ chỗ để đọc nhãn mà không cần xoay màn hình."),
    p("For a longer series, a line can make a gradual change easier to see. A horizontal bar chart suits the faculty ranking from lesson 9.2 because the reader can scan the names and compare lengths. A table is often the best choice when the coordinator needs to copy an exact count into a shift report.",
    "Với chuỗi dài hơn, đường nối giúp nhìn ra thay đổi từ từ. Biểu đồ thanh ngang hợp với bảng xếp hạng khoa ở bài 9.2 vì người đọc có thể lướt tên rồi so chiều dài. Bảng thường là lựa chọn tốt khi điều phối viên cần chép số chính xác vào báo cáo ca."),
    p("On September 7 the team recorded 240 events, more than the previous day’s 212. Which day was the coordinator comparing it with? The chart counts events that took place, but the original report could only count arrivals known at the time. Even among the sixteen late events, an afternoon delay might have ended well before midnight.",
    "Ngày 7/9 đội ghi được 240 sự kiện, nhiều hơn mức 212 của hôm trước. Vậy điều phối viên đang so với ngày nào? Biểu đồ đếm sự kiện đã xảy ra, còn báo cáo ban đầu chỉ đếm được những gì đã tới lúc chốt. Ngay trong 16 sự kiện muộn, có lượt trễ từ buổi chiều nhưng đã tới từ lâu trước nửa đêm."),
    p("Compare the last day with September 2 instead. Even the corrected total of 240 falls short of that day’s 249, so the missing event explains only part of the gap. Before the team changes the form, ask whether the comparison uses the same days of the week and the same mix of actions. A count of room views can fall even when the form works exactly as before.",
    "Bạn thử so ngày cuối với 2/9. Ngay cả tổng đã sửa là 240 vẫn thấp hơn mức 249 của hôm ấy, nên sự kiện thiếu chỉ giải thích được một phần chênh lệch. Trước khi sửa biểu mẫu, bạn hỏi đội đang so những ngày cùng thứ trong tuần và cùng loại hành động chưa. Lượt xem phòng vẫn có thể giảm dù biểu mẫu hoạt động y như cũ."),
    h("Mark the moment the report closed",
    "Đánh dấu lúc chốt báo cáo"),
    p("An <strong>annotation</strong> is a short note tied to a point or interval on the chart. It gives the reader a piece of context that the numbers alone cannot supply. A note can record when a form changed, when a load failed or when the last day was still open for corrections.",
    "<strong>Annotation</strong> là chú thích ngắn gắn với một điểm hoặc khoảng trên biểu đồ. Nó cho người đọc biết bối cảnh mà chỉ nhìn số thì không thấy. Chú thích có thể ghi lúc đổi biểu mẫu, lúc nạp lỗi hoặc khi ngày cuối còn chờ hiệu chỉnh."),
    p("Suppose the report closed at midnight at the start of September 8. Put that time in the subtitle and name the time convention used by the file. If the report is rebuilt later, preserve the original cutoff in the comparison so that the team can explain the revision.",
    "Giả sử báo cáo chốt lúc nửa đêm đầu ngày 8/9. Bạn ghi giờ ấy trong tiêu đề phụ và nêu quy ước thời gian của tệp. Nếu báo cáo được dựng lại sau đó, giữ mốc chốt ban đầu trong phép so để đội giải thích được bản sửa."),
    p("A good note distinguishes what the team observed from what it suspects. “The form changed at noon” is a useful fact if a release record confirms it. “The form drove customers away” needs evidence about the people who encountered it and a comparison that accounts for other changes.",
    "Chú thích tốt tách điều đội quan sát được khỏi điều họ nghi ngờ. “Biểu mẫu đổi lúc trưa” là dữ kiện hữu ích nếu nhật ký phát hành xác nhận. “Biểu mẫu khiến khách bỏ đi” cần bằng chứng về người đã gặp nó và phép so có xét các thay đổi khác."),
    h("Test the page with the person on duty",
    "Thử trang cùng người trực"),
    p("Give a colleague the page without a tour and ask what they would do about September 7. Watch where they look first, then ask them to tell you the time range in their own words. If they read the date as a delivery date, change the title to “Events by day of occurrence” and try again.",
    "Bạn đưa trang cho đồng nghiệp mà chưa hướng dẫn rồi hỏi họ sẽ xử lý ngày 7/9 thế nào. Quan sát chỗ họ nhìn đầu tiên rồi nhờ họ diễn đạt khoảng thời gian bằng lời của mình. Nếu họ hiểu ngày là ngày nhận, đổi tiêu đề thành “Sự kiện theo ngày xảy ra” rồi thử lại."),
    p("A small screen may hide the legend or make the last date hard to read. Give the two series direct labels, use a pattern or a marker as well as colour, and provide the underlying table. The reader should be able to identify the incomplete day even in a monochrome printout.",
    "Màn hình nhỏ có thể che chú giải hoặc khiến ngày cuối khó đọc. Bạn gắn nhãn trực tiếp cho hai chuỗi, dùng thêm hoạ tiết hoặc dấu bên cạnh màu và cung cấp bảng dữ liệu. Người đọc cần nhận ra ngày chưa đủ ngay cả khi in đen trắng."),
    p("Try the same test with the filters set to a single day. The page should show the date and the available count, and the comparison should explain why it needs a longer range. Otherwise a reader might interpret an empty chart as evidence that nobody used the service.",
    "Bạn thử lại khi bộ lọc chỉ chọn một ngày. Trang cần hiện ngày và số đếm có sẵn, còn phần so sánh cần giải thích vì sao cần khoảng dài hơn. Nếu thiếu lời giải thích, người đọc dễ hiểu biểu đồ trống là chẳng ai dùng dịch vụ."),
    loi("A designer hides days with no records to remove blank space. The chart then joins two distant dates as if they were neighbours. Keep a calendar of expected dates and distinguish a confirmed zero from a day whose data is missing.",
    "Người thiết kế giấu ngày không có dòng để bớt khoảng trống. Biểu đồ khi đó nối hai ngày xa nhau như thể chúng liền kề. Bạn giữ lịch ngày dự kiến và phân biệt số không đã xác nhận với ngày thiếu dữ liệu."),
  ],
  may: true, phut: 30,
  viec: [
    ["With the lesson 0.1 files, calculate two counts per day for the first week. Compare everything that happened with what had arrived strictly before September 8.", "Dùng tệp bài 0.1 để tính hai số mỗi ngày trong tuần đầu. So tất cả sự kiện đã xảy ra với phần đến trước ngày 8/9."],
    ["Run twice and identify the day that changed. Sketch a chart or table for the difference and write a note that would still make sense in a screenshot.", "Chạy hai lần và tìm ngày thay đổi. Phác biểu đồ hoặc bảng cho phần chênh lệch rồi viết chú thích vẫn hiểu được khi xem ảnh chụp."],
    ["Ask a colleague to explain whether the data supports a change to the form. Record the first question they ask and revise the page to answer it.", "Nhờ đồng nghiệp giải thích dữ liệu có đủ căn cứ sửa biểu mẫu không. Ghi câu hỏi đầu tiên của họ rồi sửa trang để trả lời."],
  ],
  giai: [
    chay(`SELECT event_at::DATE AS day, count(*) AS occurred,
       count(*) FILTER (WHERE received_at < '2026-09-08') AS visible
FROM read_csv_auto('events.csv')
WHERE event_at < '2026-09-08'
GROUP BY day
ORDER BY day;`,
    `day	occurred	visible
2026-09-01	221	221
2026-09-02	249	249
2026-09-03	203	203
2026-09-04	211	211
2026-09-05	200	200
2026-09-06	212	212
2026-09-07	240	239`, 'sql'),
    p("The first line counts every event by the day it happened. On the next line the receipt time decides whether the original report could see it. The query reads the same file, excludes events from September 8 onward and groups and sorts by occurrence day. That leaves 239 visible events out of 240 on the final day, so only one arrived after the report closed.",
    "Dòng đầu đếm mọi sự kiện theo ngày xảy ra. Đến dòng sau, giờ nhận quyết định báo cáo ban đầu có thấy sự kiện ấy không. Truy vấn đọc cùng tệp, bỏ sự kiện từ 8/9 trở đi rồi gom và sắp theo ngày xảy ra. Ngày cuối báo cáo thấy 239 trong 240 sự kiện, vậy chỉ một sự kiện đến sau khi chốt."),
    p("A compact table with the two counts side by side makes that single missing event easy to find. Two nearly identical bars would make the reader work much harder to see it. The revised total gives the team a reason to check the data before judging the form.",
    "Bảng gọn đặt hai số cạnh nhau giúp dễ tìm một sự kiện bị thiếu. Hai thanh gần bằng nhau sẽ khiến người đọc phải nhìn kỹ hơn nhiều. Tổng đã sửa cho đội lý do kiểm dữ liệu trước khi đánh giá biểu mẫu."),
  ],
  tuKiem: [
    [["Why include the cutoff in a screenshot?", "Vì sao ghi mốc chốt trong ảnh chụp?"], ["The image can travel without its filters. A visible cutoff tells the reader which arrivals could have been included.", "Ảnh có thể được chuyển đi mà thiếu bộ lọc. Mốc chốt hiện rõ giúp người đọc biết những lượt đến nào có thể đã được tính."]],
    [["Is every late event missing from the report?", "Mọi sự kiện trễ đều thiếu trong báo cáo sao?"], ["A late event can still arrive before midnight. The delay threshold and the reporting cutoff answer different questions.", "Sự kiện trễ vẫn có thể tới trước nửa đêm. Ngưỡng trễ và mốc chốt trả lời hai câu khác nhau."]],
    [["Why start a bar scale at zero?", "Vì sao trục thanh bắt đầu từ số không?"], ["Readers compare lengths to judge magnitude. Cutting the baseline exaggerates the visible difference between two values.", "Người đọc so độ dài để đánh giá độ lớn. Cắt chân trục làm chênh lệch nhìn thấy lớn hơn thực tế."]],
    [["What belongs in an annotation?", "Chú thích cần có gì?"], ["Give the time and an observed fact that helps explain the data. Label a possible cause as a hypothesis until you can test it.", "Bạn ghi thời gian và dữ kiện quan sát giúp giải thích số liệu. Nguyên nhân có thể xảy ra cần ghi là giả thuyết đến khi kiểm được."]],
  ],
  phongVan: [
    [["How do you know a dashboard works?", "Bạn biết dashboard hữu ích bằng cách nào?"], ["“I’d ask the person on duty to make a decision using the page. In this exercise I’d watch whether they notice the cutoff and can explain the difference between 239 and 240 without my help.”", "“Em nhờ người trực dùng trang để ra quyết định. Trong bài này em xem họ có nhận ra mốc chốt và tự giải thích được chênh lệch giữa 239 và 240 không.”"]],
    [["What would you remove first?", "Bạn bỏ gì trước tiên?"], ["“I’d ask what action each chart supports. If nobody can name one for the map, I’d give that space to the daily comparison and the note about late arrivals.”", "“Em hỏi mỗi biểu đồ hỗ trợ hành động nào. Nếu không ai nêu được việc dùng bản đồ, em dành chỗ đó cho bảng so theo ngày và chú thích về lượt đến trễ.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-10-1-khi-nao",
    "10.1 — When real time is worth it",
    "10.1 — Khi nào thời gian thực đáng tiền"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("ux-ui-for-developers",
    "uxui-5-4-phan-cap",
    "Visual hierarchy",
    "Phân cấp thị giác"),
    link("ux-ui-for-developers",
    "uxui-7-2-thiet-ke-a11y",
    "Accessible design",
    "Thiết kế dễ tiếp cận"),
    link("observability-monitoring",
    "obs-9-2-nguong-suy-ra",
    "Alert thresholds",
    "Ngưỡng cảnh báo vận hành"),
  ],
});
