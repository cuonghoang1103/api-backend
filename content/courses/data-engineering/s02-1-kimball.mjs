import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["A LabFlow analyst wants to compare students and staff. The first report counts bookings, the second counts people, and both columns are labelled “users”. Before anyone builds a chart, you’ll decide what one row represents, attach the descriptions needed for grouping and prove that a join hasn’t changed the total.",
      "Chuyên viên phân tích LabFlow muốn so sánh sinh viên với nhân viên. Báo cáo đầu đếm lượt đặt, báo cáo thứ hai đếm người, nhưng cả hai cột đều ghi “người dùng”. Trước khi vẽ biểu đồ, bạn sẽ quyết định mỗi dòng đại diện cho gì, gắn mô tả cần để gom nhóm rồi chứng minh phép nối không làm đổi tổng."],
  noiDung: [
    h("Write the sentence before the table",
      "Viết câu mô tả trước khi tạo bảng"),
    p("If the analyst starts by choosing columns, it’s easy to end up with a table that mixes people and visits. The dimensional approach associated with Kimball starts with the work LabFlow does, in this case completing a reservation. Before choosing columns, write down what one row will describe and how you’ll distinguish it from the next. That sentence defines the grain of the table.",
      "Nếu chọn cột ngay, chuyên viên rất dễ đưa cả người lẫn lượt dùng phòng vào cùng một bảng rồi đếm lẫn hai thứ. Cách mô hình hoá chiều gắn với Kimball bắt đầu từ việc LabFlow thực hiện, ở đây là hoàn tất lượt đặt. Trước khi chọn cột, bạn viết ra mỗi dòng mô tả điều gì và làm sao phân biệt nó với dòng kế. Câu ấy xác định độ hạt (grain) của bảng."),
    p("For the first report, write “one row per completed booking, identified by booking ID”. The sentence rules out one row per person because a visitor can return many times. It also rules out a row per minute, because an entire three-hour visit belongs in a single record.",
      "Với báo cáo đầu tiên, bạn viết “mỗi lượt đặt hoàn tất một dòng, phân biệt bằng mã đặt”. Câu này loại cách ghi mỗi người một dòng vì khách có thể quay lại nhiều lần. Nó cũng loại cách ghi mỗi phút một dòng vì cả lượt ba giờ nằm trong một bản ghi."),
    p("Check that claim against the current sample using the SQL helper and " + lab[0] + ".",
      "Bạn dùng tệp hỗ trợ SQL để kiểm tra nhận định đó trên " + lab[1] + "."),
    chay(`python sql.py <<'SQL'
SELECT count(*) AS rows, count(DISTINCT booking_id) AS bookings,
       count(DISTINCT user_id) AS visitors, sum(minutes) AS minutes,
       sum(fee_vnd) AS fees
FROM read_csv('bookings.csv') WHERE status = 'completed';
SQL`,
      `rows,bookings,visitors,minutes,fees
3644,3644,300,436020,218010000`, 'bash'),
    p("The filter limits the process to completions. The first count measures rows and the second measures identities, so equality here supports the proposed grain. The third count tells us that those visits came from only 300 people, and the two sums describe the amount of time and money involved.",
      "Bộ lọc giới hạn quy trình ở lượt hoàn tất. Số đếm đầu đo số dòng, số thứ hai đo số mã nên hai số bằng nhau ở đây ủng hộ độ hạt đã chọn. Số thứ ba cho biết các lượt ấy chỉ đến từ 300 người, còn hai phép cộng mô tả thời gian và tiền liên quan."),
    p("The sentence also tells you what you can’t calculate. A table containing only completions cannot tell you how many attempts ended in cancellation. For that question you could keep one row per booking regardless of outcome, or record each change of state if the sequence itself matters.",
      "Câu mô tả còn cho bạn biết điều chưa tính được. Bảng chỉ có lượt hoàn tất không cho biết bao nhiêu lần thử kết thúc bằng huỷ. Với câu hỏi đó, bạn có thể giữ mỗi lượt đặt một dòng bất kể kết quả hoặc ghi từng lần đổi trạng thái nếu cần cả trình tự."),
    h("What happened and how should we describe it?",
      "Điều gì xảy ra và mô tả thế nào?"),
    p("Once you’ve chosen the grain, where do you put the observations? The table that holds them is called a fact table, and for each visit we’ll keep the booking identifier, the room and user keys, the visit date and two measures we can add up. A room number may look like a measure too, but adding room 4 to room 15 tells the analyst nothing about how long either was occupied.",
      "Chọn xong độ hạt thì ghi các quan sát ở đâu? Bảng giữ chúng gọi là bảng fact, trong đó mỗi lượt có mã đặt, khoá phòng và người dùng, ngày sử dụng cùng hai số đo cộng được là phút và phí. Mã phòng cũng trông giống số đo, nhưng cộng phòng 4 với phòng 15 chẳng cho chuyên viên biết phòng nào bận bao lâu."),
    p("Now the analyst wants to group those fees by department. The fact has a room number, so we need somewhere to look up the department that runs it. A dimension supplies that context, and the user dimension does the same for the visitor’s role. When the team starts comparing weeks, a calendar dimension can give every date a week and a reporting period under one shared rule.",
      "Giờ chuyên viên muốn gom phí theo khoa. Fact chỉ có mã phòng nên ta cần nơi tra khoa quản lý phòng ấy. Bảng chiều (dimension) cung cấp bối cảnh đó, còn chiều người dùng giúp tra vai trò của khách. Khi đội bắt đầu so từng tuần, chiều lịch có thể gán tuần và kỳ báo cáo cho mỗi ngày theo cùng một quy tắc."),
    soDo("A[Completed booking] --> B[Look up room and visitor] --> C[Choose visit date] --> D[Group by department]",
      "A[Lượt đặt hoàn tất] --> B[Tra phòng và khách] --> C[Chọn ngày sử dụng] --> D[Gom theo khoa]"),
    p("The date deserves a decision of its own. A room booked in November for a December visit belongs in December’s usage report and November’s demand report. Both reports can use the same calendar with different date keys, a pattern called a role-playing dimension.",
      "Riêng ngày tháng cần một quyết định. Phòng đặt tháng Mười Một để dùng tháng Mười Hai thuộc báo cáo sử dụng tháng Mười Hai và báo cáo nhu cầu tháng Mười Một. Cả hai báo cáo có thể dùng cùng bảng lịch với khoá ngày khác nhau, cách làm gọi là chiều đóng nhiều vai trò (role-playing dimension)."),
    chay(`python sql.py <<'SQL'
SELECT b.booking_id, l.faculty, b.starts_at::DATE AS visit_day,
       b.minutes, b.fee_vnd
FROM read_csv('bookings.csv') b
JOIN read_csv('labs.csv') l USING (lab_id)
WHERE b.status = 'completed'
ORDER BY b.booking_id LIMIT 3;
SQL`,
      `booking_id,faculty,visit_day,minutes,fee_vnd
1,Physics,2026-11-17,180,90000
3,Biology,2026-12-02,180,90000
4,Physics,2026-11-11,60,30000`, 'bash'),
    p("The first two lines ask for the booking number, the department, the date without the time of day, minutes and fee. To supply the missing department, the query follows the room key from bookings to labs. After filtering for completions it shows the first three identifiers, so you can trace the 90,000 đồng visit to Physics on 17 November back to booking 1.",
      "Hai dòng đầu lấy mã đặt, khoa, ngày đã bỏ phần giờ, số phút và phí. Để lấy tên khoa còn thiếu, truy vấn đi theo khoá phòng từ tệp đặt sang danh sách phòng. Sau khi lọc lượt hoàn tất, nó hiện ba mã đầu để bạn lần từ khoản 90.000 đồng của Physics ngày 17 tháng 11 về lượt đặt số 1."),
    h("Which totals may you add?",
      "Những tổng nào cộng được với nhau?"),
    p("Minutes and fees are additive across disjoint groups of visits in this model. Count a person once in each room they visited, however, and adding those counts can count the same person several times. To get distinct people across the whole building, return to the underlying identities and count them at that level.",
      "Phút và phí cộng được giữa các nhóm lượt không giao nhau trong mô hình này. Nhưng nếu đếm mỗi người một lần ở từng phòng họ đến rồi cộng lại, bạn có thể đếm một người nhiều lần. Muốn biết số người riêng biệt trong cả toà nhà, bạn quay về các mã gốc rồi đếm ở cấp đó."),
    p("Averages also need care. A room with one visit averaging three hours and a room with nine visits averaging one hour have a combined average of 1.2 hours. Keep the total minutes and the number of visits so that you can divide again at the reporting level.",
      "Số trung bình cũng cần cẩn thận. Một phòng có một lượt trung bình ba giờ và phòng khác có chín lượt trung bình một giờ cho trung bình chung 1,2 giờ. Bạn giữ tổng phút và số lượt để chia lại ở cấp báo cáo."),
    loi("A report joins visits to a list of equipment because the analyst wants to see what each room contains. A room with three devices now contributes its fee three times. Aggregate equipment to one row per room first, or define a separate allocation rule if money must be split across devices.",
      "Báo cáo nối lượt dùng phòng với danh sách thiết bị vì chuyên viên muốn xem mỗi phòng có gì. Phòng có ba thiết bị giờ đóng góp phí ba lần. Bạn gộp thiết bị về mỗi phòng một dòng trước, hoặc định nghĩa quy tắc phân bổ riêng nếu cần chia tiền cho từng thiết bị."),
    h("The same decision in a learning product",
      "Quyết định tương tự trong sản phẩm học tập"),
    p("Imagine that a learner opens a lesson twice and finishes it once. A fact with one row per opening describes activity, while a fact with one row per learner and lesson describes current progress. The user, course and calendar dimensions give both facts familiar labels, but the question determines which fact you read.",
      "Bạn hình dung người học mở bài hai lần rồi hoàn thành một lần. Fact mỗi lần mở một dòng mô tả hoạt động, còn fact mỗi cặp người học và bài một dòng mô tả tiến độ hiện tại. Các chiều người dùng, khoá học và lịch cho hai fact cùng nhãn quen thuộc, nhưng câu hỏi quyết định bạn đọc fact nào."),
    p("If the team wants to know how many learners finished, the progress fact needs a reliable completion rule. If it wants the number of return visits, the opening fact must retain both observations. Writing these two grains early keeps a later dashboard from treating repeat visits as extra learners.",
      "Nếu đội muốn biết bao nhiêu người hoàn thành, fact tiến độ cần quy tắc hoàn thành đáng tin. Nếu đội muốn biết số lần quay lại, fact mở bài phải giữ cả hai quan sát. Viết sớm hai độ hạt giúp bảng điều khiển sau này tránh tính lượt quay lại thành người học mới."),
    p("A third question often comes up when the learning team looks at quiz attempts. A learner can submit three attempts for one lesson and get a different score each time. If the progress fact stores only the latest score, you cannot tell whether the learner improved or merely repeated the same result.",
      "Câu hỏi thứ ba thường xuất hiện khi đội học tập xem các lần làm quiz. Một người có thể nộp ba lần cho cùng bài và nhận điểm khác nhau mỗi lần. Nếu fact tiến độ chỉ giữ điểm mới nhất, bạn không biết người ấy tiến bộ hay chỉ lặp lại kết quả cũ."),
    p("Keep a separate fact with one row per attempt and a key for the learner, lesson and attempt. To compare first and last scores, order the attempts for each learner and lesson, then select the endpoints. Joining all three attempts straight to the progress fact would repeat its completion flag three times.",
      "Bạn giữ fact riêng với mỗi lần làm một dòng và khoá cho người học, bài và lần làm. Để so điểm đầu và cuối, bạn sắp các lần làm theo từng cặp người học và bài rồi chọn hai đầu. Nối thẳng cả ba lần vào fact tiến độ sẽ lặp cờ hoàn thành ba lần."),
    p("The two facts can still share the same course labels. When the team agrees on the meaning and keys of a dimension across processes, it has a conformed dimension. That agreement lets two reports use the same grouping and makes their results easier to compare.",
      "Hai fact vẫn có thể dùng chung nhãn khoá học. Khi cả đội thống nhất ý nghĩa và khoá của một chiều giữa nhiều quy trình, họ có chiều dùng chung (conformed dimension). Sự thống nhất ấy giúp hai báo cáo gom nhóm giống nhau và dễ đối chiếu kết quả."),
  ],
  may: true, phut: 30,
  viec: [
    ["Group completed visits by user role. Return the count of visits, distinct people, minutes and revenue, then explain why the people count is much smaller.",
      "Gom lượt hoàn tất theo vai trò người dùng. Bạn trả về số lượt, số người riêng biệt, phút và doanh thu rồi giải thích vì sao số người nhỏ hơn nhiều."],
    ["Use left joins to check the room and user lookups. Compare the number of resulting rows with the number of distinct booking identifiers and count missing descriptions.",
      "Dùng phép nối trái kiểm tra phần tra phòng và người dùng. Bạn so số dòng kết quả với số mã đặt riêng biệt rồi đếm mô tả bị thiếu."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
SELECT u.role, count(*) AS visits, count(DISTINCT b.user_id) AS people,
       sum(b.minutes) AS minutes, sum(b.fee_vnd) AS revenue
FROM read_csv('bookings.csv') b
JOIN read_csv('users.csv') u USING (user_id)
WHERE b.status = 'completed'
GROUP BY u.role ORDER BY u.role;
SQL`,
      `role,visits,people,minutes,revenue
staff,298,25,35640,17820000
student,3346,275,400380,200190000`, 'bash'),
    p("The first two lines put visits and people side by side for each role, along with minutes and revenue. The join supplies the role, the filter keeps completed bookings and the final line groups and sorts the two roles. The 275 students made 3,346 visits, so calling that first count “students” would make the audience look much larger than it is.",
      "Hai dòng đầu đặt số lượt cạnh số người theo từng vai trò, kèm phút và doanh thu. Phép nối cấp vai trò, bộ lọc giữ lượt hoàn tất rồi dòng cuối gom và sắp hai nhóm. Có 275 sinh viên thực hiện 3.346 lượt, nên nếu ghi số lượt thành “sinh viên” thì quy mô nhóm sẽ bị phóng đại."),
    p("Why do the two people counts add up to 300 here? Each user has just one role in the file. If someone moved from student to staff and the report retained that history, the same person could appear in both groups.",
      "Vì sao hai số người cộng lại được 300 ở đây? Mỗi người chỉ có một vai trò trong tệp. Nếu một sinh viên chuyển sang làm nhân viên và báo cáo giữ lịch sử ấy thì cùng người đó có thể xuất hiện ở cả hai nhóm."),
    chay(`python sql.py <<'SQL'
SELECT count(*) AS visits, count(DISTINCT b.booking_id) AS ids,
       count(*) FILTER (WHERE l.lab_id IS NULL OR u.user_id IS NULL) AS missing
FROM read_csv('bookings.csv') b
LEFT JOIN read_csv('users.csv') u USING (user_id)
LEFT JOIN read_csv('labs.csv') l USING (lab_id)
WHERE b.status = 'completed';
SQL`,
      `visits,ids,missing
3644,3644,0`, 'bash'),
    p("The left joins preserve visits even when a lookup fails. The equal counts and zero missing matches show that every visit has exactly one room and one user in this sample.",
      "Phép nối trái giữ lại lượt dùng phòng kể cả khi tra cứu thất bại. Hai số bằng nhau và không thiếu kết quả khớp cho thấy mỗi lượt có đúng một phòng và một người dùng trong mẫu này."),
  ],
  tuKiem: [
    [["What is the grain of the visit fact?",
      "Độ hạt của fact lượt dùng phòng là gì?"],
     ["Each row represents one completed booking. The booking identifier distinguishes that visit from all the others.",
      "Mỗi dòng đại diện một lượt đặt hoàn tất. Mã đặt phân biệt lượt ấy với mọi lượt khác."]],
    [["Why keep a room dimension?",
      "Vì sao giữ chiều phòng?"],
     ["It gives the room key a department and a name. Those labels support grouping without requiring the fact to repeat every description.",
      "Nó gắn khoa và tên cho khoá phòng. Các nhãn giúp gom nhóm mà fact khỏi lặp mọi mô tả."]],
    [["Can you add distinct visitor counts across rooms?",
      "Có cộng được số khách riêng biệt giữa các phòng không?"],
     ["Only when the groups have no visitors in common. A person who uses two rooms would otherwise count twice.",
      "Chỉ khi các nhóm không có khách chung. Nếu không, một người dùng hai phòng sẽ bị đếm hai lần."]],
    [["Why check a left join before publishing?",
      "Vì sao kiểm phép nối trái trước khi công bố?"],
     ["It exposes missing lookups while keeping their facts visible. An inner join could silently remove those visits.",
      "Nó làm lộ phần tra cứu thiếu trong khi vẫn giữ fact tương ứng. Nối trong có thể âm thầm bỏ các lượt ấy."]],
  ],
  phongVan: [
    [["Where would you start a dimensional model?",
      "Bạn bắt đầu mô hình chiều ở đâu?"],
     ["“I’d ask what business event the team wants to measure and write down what a row means. Then I’d pick the descriptions and measures that make sense at that grain.”",
      "“Em hỏi đội muốn đo sự việc nghiệp vụ nào rồi viết mỗi dòng nghĩa là gì. Sau đó em chọn mô tả và số đo hợp độ hạt ấy.”"]],
    [["What if the total doubles after a join?",
      "Nếu tổng tăng gấp đôi sau phép nối thì sao?"],
     ["“I’d count matches per booking and inspect a few repeated keys. Once I know why one visit matches several rows, I can choose whether to aggregate or change the question.”",
      "“Em đếm số dòng khớp mỗi lượt rồi xem vài khoá lặp. Khi biết vì sao một lượt khớp nhiều dòng, em mới chọn gộp dữ liệu hay đổi câu hỏi.”"]],
  ],
  tiep: link("data-engineering", "dataeng-2-2-star-snowflake", "2.2 — Star vs snowflake schemas, and wide tables", "2.2 — Star, snowflake và bảng rộng"),
  lien: [
    link("data-engineering", "dataeng-1-4-duckdb", "1.4 — DuckDB: analytics on your laptop", "1.4 — DuckDB: phân tích ngay trên laptop"),
    link("privacy-data-law", "pdl-5-3-bi-danh", "Pseudonymisation and anonymisation", "Bí danh hoá và ẩn danh hoá"),
  ],
});
