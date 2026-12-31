import { bai, h, p, link, soDo, bang, loi, chay, mau } from './_chung.mjs';

export default bai({
  lead: ["Two LabFlow dashboards disagree about active users. The product team counts anyone who viewed a room, while the booking team counts people who submitted a request. Both teams want a single figure for the Monday meeting. You’ll settle the definition, give it a home that both teams can use and test what happens when a reader changes the time range.", "Hai dashboard LabFlow bất đồng về số người dùng hoạt động. Đội sản phẩm đếm ai từng xem phòng, còn đội đặt phòng đếm người gửi yêu cầu. Cả hai muốn có một con số chung cho cuộc họp thứ Hai. Bạn sẽ chốt định nghĩa, đặt nó ở nơi cả hai đội dùng được và thử xem số liệu thay đổi ra sao khi người đọc đổi khoảng thời gian."],
  noiDung: [
    h("Which action counts?",
    "Hành động nào được tính?"),
    p("The product team wants to know whether anyone is still browsing the catalogue. A room view is useful evidence for that question. The booking team wants to know how many people reached the end of the form, so a submit event fits their decision better. The argument starts when both teams give their measures the same title.",
    "Đội sản phẩm muốn biết còn ai duyệt danh mục phòng hay không. Lượt xem phòng là dấu hiệu hữu ích cho câu hỏi ấy. Đội đặt phòng muốn biết bao nhiêu người đi tới cuối biểu mẫu nên sự kiện gửi yêu cầu hợp với quyết định của họ hơn. Tranh cãi bắt đầu khi hai đội đặt cùng tên cho hai số đo."),
    p("A <strong>metric</strong> is a quantity with a rule for calculating it and a reason to care about the result. Here the teams agree to reserve active users for people who submitted at least one booking request in the selected period. They keep a separate measure for people who viewed a room, so the browsing question still has an answer.",
    "Một <strong>metric</strong> là chỉ số có quy tắc tính và lý do để quan tâm đến kết quả. Hai đội thống nhất dành tên người dùng hoạt động cho người gửi ít nhất một yêu cầu đặt phòng trong kỳ chọn. Họ giữ chỉ số riêng cho người xem phòng để câu hỏi về việc duyệt danh mục vẫn có lời đáp."),
    p("Run this query against the lesson 0.1 data in DuckDB. The file records actions, so one person can appear many times and in several groups. Think about the difference between the last two columns before reading the result.",
    "Chạy truy vấn này trong DuckDB với dữ liệu bài 0.1. Tệp ghi hành động nên một người có thể xuất hiện nhiều lần và trong nhiều nhóm. Bạn thử nghĩ hai cột cuối khác nhau thế nào trước khi đọc kết quả."),
    chay(`SELECT event_name, count(*) AS events,
       count(DISTINCT user_id) AS people
FROM read_csv_auto('events.csv')
GROUP BY event_name
ORDER BY event_name;`,
    `event_name	events	people
open_form	4963	300
submit_booking	2953	299
view_lab	12084	300`, 'sql'),
    p("The first line asks for the event name and counts every occurrence. The next count uses distinct user identifiers, so ten submissions by one person add ten to the first count and one to the second. DuckDB reads the events file, groups by event name and sorts the groups by that name so you can compare the same rows after a tracking change.",
    "Dòng đầu lấy tên sự kiện rồi đếm mọi lần xảy ra. Phép đếm tiếp theo dùng mã người riêng biệt nên một người gửi mười lần sẽ góp mười vào số đầu và một vào số sau. DuckDB đọc tệp sự kiện, gom theo tên rồi sắp theo tên ấy để bạn dễ đối chiếu từng dòng sau khi đổi cách ghi nhận."),
    p("The difference between 300 viewers and 299 submitters looks small. It hides the fact that a single person can generate many requests, and the file gives no guarantee that these actions form a sequence. To measure a journey you would need to check the order of actions for each person within an agreed window.",
    "Chênh lệch giữa 300 người xem và 299 người gửi trông rất nhỏ. Nó che đi chuyện một người có thể tạo nhiều yêu cầu và tệp không đảm bảo các hành động tạo thành chuỗi. Muốn đo hành trình, bạn cần kiểm thứ tự hành động của từng người trong khoảng thời gian đã thống nhất."),
    h("Put the decision where a query can use it",
    "Đặt quyết định ở nơi truy vấn dùng được"),
    p("A <strong>semantic layer</strong> connects business terms to the data and rules needed to answer a query. A dashboard asks for active users by day, and the layer knows which event to use, which identifier to count and which timestamp defines the day. When a second dashboard asks for a week, the layer can apply the same definition at a different level of detail.",
    "<strong>Semantic layer</strong> là lớp ngữ nghĩa nối thuật ngữ nghiệp vụ với dữ liệu và quy tắc cần để trả lời truy vấn. Dashboard hỏi số người hoạt động theo ngày, lớp này biết dùng sự kiện nào, đếm mã nào và lấy mốc thời gian nào định ngày. Dashboard thứ hai hỏi theo tuần thì lớp ấy áp cùng định nghĩa ở mức chi tiết khác."),
    soDo("A[Submitted requests] --> B[Shared active user definition]\n  B --> C[Daily distinct users]\n  B --> D[Weekly distinct users]",
    "A[Yêu cầu đã gửi] --> B[Định nghĩa hoạt động chung]\n  B --> C[Người riêng biệt theo ngày]\n  B --> D[Người riêng biệt theo tuần]"),
    p("Start with a short agreement that a product owner can read. Include the exclusions and the time convention, since those are the two places where a reasonable interpretation can change the answer. The sample timestamps have no zone attached, so this exercise treats their displayed dates as the reporting calendar.",
    "Bạn bắt đầu bằng thoả thuận ngắn để người phụ trách sản phẩm đọc được. Ghi cả trường hợp loại trừ và quy ước thời gian vì đây là hai chỗ cách hiểu hợp lý khác nhau có thể đổi kết quả. Mốc giờ mẫu không kèm múi giờ nên bài này lấy ngày hiển thị làm lịch báo cáo."),
    bang([["Field", "Trường"], ["Decision for LabFlow", "Quyết định ở LabFlow"]],
    [["Name", "Tên"], ["Active users", "Người dùng hoạt động"]],
    [["Population", "Đối tượng"], ["Users with a known identifier", "Người có mã xác định"]],
    [["Action", "Hành động"], "submit_booking"],
    [["Time", "Thời gian"], ["Event time in the selected interval", "Giờ xảy ra trong khoảng đã chọn"]],
    [["Calculation", "Phép tính"], ["Distinct user identifiers across the interval", "Mã người dùng riêng biệt trong cả kỳ"]],
    [["Owner", "Phụ trách"], ["Booking team", "Đội đặt phòng"]]),
    p("In a small project a shared view of submitted events and a documented rule may be enough. A view that exposes only daily totals would force the weekly report to work without identifiers. Keeping a restricted source at the level of individual actions lets the calculation run again for each period while the dashboard receives just the aggregate.",
    "Với dự án nhỏ, một view chung chứa sự kiện gửi cùng quy tắc có tài liệu có thể đã đủ. View chỉ lộ tổng theo ngày khiến báo cáo tuần phải làm việc khi thiếu mã người dùng. Giữ nguồn hạn chế quyền ở mức từng hành động cho phép tính lại theo mỗi kỳ trong khi dashboard chỉ nhận số tổng hợp."),
    p("Before rolling out the change, give each team the same week and ask them to calculate the figure independently. If the results disagree, compare the underlying sets of identifiers in a restricted workspace. Two sets can have the same size while containing different people, so checking membership tells you more than comparing totals alone.",
    "Trước khi áp dụng thay đổi, bạn giao cùng một tuần cho hai đội và nhờ họ tự tính. Nếu số lệch, bạn so hai tập mã trong nơi làm việc có giới hạn quyền. Hai tập có thể cùng kích thước mà chứa người khác nhau nên kiểm thành viên cho biết nhiều hơn chỉ so tổng."),
    h("How dbt and MetricFlow fit together",
    "dbt và MetricFlow phối hợp thế nào?"),
    p("The team can use a dbt model to keep submissions with known user identifiers. How will another analyst know which column counts people? In the new specification used from dbt 1.12, the model’s YAML declares the semantic model and the simple metric together. The simple metric names the aggregation and the column directly, while older projects may still have a <code>measures</code> block.",
    "Đội có thể dùng model dbt để giữ lượt gửi có mã người dùng. Nhưng người phân tích sau biết đếm người theo cột nào? Từ dbt 1.12, đặc tả mới cho khai model ngữ nghĩa và chỉ số đơn ngay trong YAML của model. Chỉ số đơn ghi thẳng phép tổng hợp và cột cần dùng, còn dự án cũ có thể vẫn có khối <code>measures</code>."),
    p("MetricFlow uses these definitions to plan SQL for a metric request. For example, a request for active users by faculty needs a path from the submission to a faculty and a rule about which faculty to use. A person might submit requests for rooms in two faculties, so the sum of the faculty counts can exceed the count for the whole site.",
    "MetricFlow dùng các định nghĩa ấy để lập truy vấn SQL cho yêu cầu chỉ số. Chẳng hạn, yêu cầu số người hoạt động theo khoa cần đường nối từ lượt gửi tới khoa và quy tắc chọn khoa nào. Một người có thể gửi yêu cầu cho phòng thuộc hai khoa nên tổng lượng người theo khoa có thể vượt số người toàn hệ thống."),
    p("For a local experiment, you can run MetricFlow from the command line. Its source is available under Apache 2.0, so you can try the LabFlow definition without buying a hosted service. If the team wants BI tools to request metrics through the hosted dbt Semantic Layer API, it needs a dbt account on Starter or above.",
    "Để thử trên máy, bạn có thể chạy MetricFlow từ dòng lệnh. Công cụ mở mã theo giấy phép Apache 2.0 nên bạn thử được định nghĩa LabFlow mà chưa cần mua dịch vụ lưu trữ sẵn. Nếu cả đội muốn công cụ BI gọi API của dbt Semantic Layer do hãng vận hành để lấy chỉ số thì cần tài khoản dbt từ gói Starter trở lên."),
    p("The following sketch is a design note for the team. It shows which choices need to agree before anyone writes configuration for a particular version of dbt. The first line names the metric, the next two identify the source and the clock, and the final line tells the query planner what to count.",
    "Bản phác sau là ghi chú thiết kế cho cả đội. Nó cho biết các lựa chọn cần thống nhất trước khi viết cấu hình cho một phiên bản dbt cụ thể. Dòng đầu đặt tên chỉ số, hai dòng sau chỉ nguồn và đồng hồ, còn dòng cuối cho biết cần đếm gì."),
    mau('text', `active_users
  source = submitted_events
  time = event_at
  calculation = distinct user_id over requested interval`),
    p("When you publish the metric, give it an owner who can answer a question about a surprising value. Keep a small example with the definition and make it part of the review whenever the source model changes. A reviewer can then check the result against an agreed case without having to reconstruct the entire discussion.",
    "Khi công bố chỉ số, bạn giao cho một người có thể giải thích giá trị bất ngờ. Giữ ví dụ nhỏ cùng định nghĩa và đưa nó vào lúc duyệt mỗi thay đổi của model nguồn. Nhờ vậy người duyệt có thể so kết quả với trường hợp đã thống nhất mà không phải lần lại cả cuộc thảo luận."),
    loi("The team adds seven daily counts because the daily chart already exists. A person active on three days contributes three times to the sum, so the weekly figure is inflated. This is a non-additive metric, meaning some totals must be recalculated from the underlying records.",
    "Đội cộng bảy số đếm theo ngày vì đã có sẵn biểu đồ ngày. Người hoạt động ba ngày góp ba lần vào tổng, khiến số tuần bị đội lên. Đây là chỉ số không cộng được theo chiều thời gian, nghĩa là có những tổng phải tính lại từ bản ghi gốc."),
  ],
  may: true, phut: 30,
  viec: [
    ["Using the lesson 0.1 files, count distinct submitters for September 1 through 7 and compare that with the sum of daily distinct counts. Use an exclusive upper bound at midnight on September 8.", "Dùng tệp bài 0.1 để đếm người gửi riêng biệt từ 1 đến 7/9 và so với tổng số người riêng biệt từng ngày. Đặt cận trên loại trừ ở nửa đêm đầu ngày 8/9."],
    ["Run both calculations twice. Write a sentence for the dashboard owner explaining which one belongs on the weekly card and what the other measures.", "Chạy cả hai phép tính hai lần. Viết cho người phụ trách dashboard một câu giải thích số nào nên đặt trên thẻ tuần và số kia đo gì."],
  ],
  giai: [
    chay(`WITH active AS (
  SELECT DISTINCT event_at::DATE AS day, user_id
  FROM read_csv_auto('events.csv')
  WHERE event_name = 'submit_booking'
    AND event_at >= '2026-09-01' AND event_at < '2026-09-08'
)
SELECT count(*) AS person_days,
       count(DISTINCT user_id) AS weekly_people,
       count(DISTINCT day) AS days
FROM active;`,
    `person_days	weekly_people	days
231	168	7`, 'sql'),
    p("The inner query first gives each person one row per day by selecting distinct pairs of date and identifier. It reads the events file and keeps submissions from September 1 up to but excluding September 8. The outer query counts those pairs, then distinct users and dates, giving 231 person-days, 168 people and seven represented days.",
    "Truy vấn trong chọn các cặp ngày và mã riêng biệt để mỗi người chỉ có một dòng mỗi ngày. Nó đọc tệp sự kiện rồi giữ lượt gửi từ 1/9 đến trước 8/9. Truy vấn ngoài đếm các cặp ấy rồi đếm riêng số người và số ngày, cho 231 ngày-người, 168 người và đủ bảy ngày."),
    p("The difference of 63 measures extra days of activity beyond each person’s first day. A single person can contribute several extra days, so the difference alone cannot tell you how many people returned.",
    "Chênh lệch 63 đo số ngày hoạt động thêm sau ngày đầu của từng người. Một người có thể góp nhiều ngày thêm nên chỉ nhìn chênh lệch chưa biết bao nhiêu người quay lại."),
  ],
  tuKiem: [
    [["Why use event time?", "Vì sao dùng giờ xảy ra?"], ["The metric describes when people acted. A delayed delivery can otherwise move an action into a different reporting period.", "Chỉ số mô tả lúc người ta hành động. Nếu dùng giờ nhận thì lần gửi trễ có thể đẩy hành động sang kỳ khác."]],
    [["Can the two teams keep their old measures?", "Hai đội giữ chỉ số cũ được không?"], ["Yes, if each has a distinct name and a documented rule. Readers can then choose the measure that fits their decision.", "Được nếu mỗi chỉ số có tên riêng và quy tắc thành văn. Người đọc khi đó chọn được số đo hợp với quyết định."]],
    [["Does a semantic layer fix missing events?", "Lớp ngữ nghĩa có sửa được sự kiện thiếu không?"], ["It can apply the same rule everywhere. Missing source events still require a separate completeness check and a recovery plan.", "Nó áp cùng quy tắc ở mọi nơi. Sự kiện nguồn bị thiếu vẫn cần phép kiểm đầy đủ và kế hoạch phục hồi riêng."]],
    [["Why count distinct people again for a month?", "Vì sao đếm lại người riêng biệt cho tháng?"], ["The same person may appear in several weeks. Counting across the whole month gives that person a single contribution.", "Một người có thể xuất hiện nhiều tuần. Đếm trên cả tháng giúp người ấy chỉ góp một lần."]],
  ],
  phongVan: [
    [["How did you resolve a metric disagreement?", "Bạn giải quyết bất đồng về chỉ số thế nào?"], ["“In the lab I traced both numbers to their event filters. I gave browsing and submitting separate names, then checked how the agreed definition behaved over a week. I’d ask the business owner to sign off before replacing a published metric.”", "“Trong lab em lần hai số về bộ lọc sự kiện. Em đặt tên riêng cho xem và gửi rồi kiểm định nghĩa đã thống nhất trên một tuần. Trước khi thay chỉ số đã công bố em sẽ xin người phụ trách nghiệp vụ duyệt.”"]],
    [["What would you test before changing the definition?", "Bạn kiểm gì trước khi đổi định nghĩa?"], ["“I’d compare old and new numbers on a fixed period and find the users behind the gap in a restricted test environment. Then I’d document the effective date and tell dashboard owners whether historical values will be rebuilt.”", "“Em so số cũ và mới trên kỳ cố định rồi tìm nhóm tạo chênh lệch trong môi trường thử có giới hạn quyền. Sau đó em ghi ngày áp dụng và báo người phụ trách dashboard liệu số lịch sử có được tính lại không.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-9-4-ke-chuyen",
    "9.4 — Designing a dashboard for a decision",
    "9.4 — Thiết kế dashboard cho một quyết định"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("privacy-data-law",
    "pdl-5-3-bi-danh",
    "Pseudonymisation and anonymisation",
    "Bí danh hoá và ẩn danh hoá"),
    link("python",
    "py-5-7-csv-excel",
    "Reading CSV in Python",
    "Đọc CSV bằng Python"),
  ],
});
