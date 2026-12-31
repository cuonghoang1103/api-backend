import { bai, h, p, link, soDo, bang, loi, chay } from './_chung.mjs';

export default bai({
  lead: ["A developer finishes the LabFlow exercises and finds a vacancy asking for experience with a managed data platform. A colleague suggests booking a certification exam this weekend. Before spending money, you’ll compare the work in the vacancy with the skills you can demonstrate, then choose a practice task that exposes a gap worth studying.", "Một lập trình viên làm xong bài LabFlow rồi thấy tin tuyển dụng đòi kinh nghiệm nền tảng dữ liệu được quản lý. Đồng nghiệp gợi ý đăng ký thi chứng chỉ ngay cuối tuần. Trước khi bỏ tiền, bạn sẽ so công việc trong tin với kỹ năng có thể chứng minh rồi chọn bài thực hành giúp lộ phần đáng học thêm."],
  noiDung: [
    h("Read the job before the exam guide",
    "Đọc việc trước khi đọc hướng dẫn thi"),
    p("Suppose the vacancy says the team spends Monday mornings investigating conflicting reports. The most interesting word is conflicting. A candidate who can explain why two reports disagree, show the faulty join and propose a test has something concrete to discuss with the hiring team.",
    "Giả sử tin tuyển dụng nói đội dành sáng thứ Hai để điều tra báo cáo mâu thuẫn. Từ đáng chú ý nhất là mâu thuẫn. Ứng viên giải thích được vì sao hai báo cáo lệch, chỉ ra phép nối lỗi và đề xuất phép thử sẽ có chuyện cụ thể để trao đổi với đội tuyển dụng."),
    p("A <strong>certification</strong> records that you met an assessment standard set by its issuer. The exam guide describes the skills that assessment is intended to cover. Read it alongside the job description and mark the tasks that appear in both, because those tasks give you a reason to study even if you decide against sitting the exam.",
    "<strong>Certification</strong> là chứng chỉ ghi nhận bạn đạt chuẩn đánh giá do bên cấp đặt ra. Hướng dẫn thi mô tả kỹ năng bài đánh giá muốn bao phủ. Bạn đọc nó cạnh mô tả việc làm rồi đánh dấu nhiệm vụ có ở cả hai vì những việc ấy đáng học ngay cả khi sau đó bạn quyết định không thi."),
    soDo("A[Job task] --> B[Evidence from a project]\n  B --> C[Missing skill]\n  C --> D[Practice and verify]\n  D --> E[Decide whether to sit the exam]",
    "A[Việc cần làm] --> B[Bằng chứng từ dự án]\n  B --> C[Kỹ năng còn thiếu]\n  C --> D[Thực hành và kiểm]\n  D --> E[Quyết định có thi]"),
    p("Take the LabFlow dashboard as a starting point. You can point to a query that counts completed bookings and explain the time boundary you chose. If the vacancy asks for a recovery plan across multiple services, you still need evidence that you can trace a failed load through those services and restore a working report.",
    "Bạn lấy dashboard LabFlow làm điểm bắt đầu. Bạn có thể chỉ truy vấn đếm lượt hoàn tất và giải thích mốc thời gian đã chọn. Nếu tin tuyển dụng hỏi kế hoạch phục hồi qua nhiều dịch vụ, bạn còn cần bằng chứng mình lần được lần nạp lỗi qua các dịch vụ ấy và khôi phục báo cáo dùng được."),
    h("Four names you may encounter",
    "Bốn tên bạn có thể gặp"),
    p("Use the names below as search terms when you visit the official certification pages. Names, availability and exam objectives can change, so check the current guide and retirement notices before planning around any of them. The questions in the table are practice prompts for this course.",
    "Bạn dùng tên dưới đây làm từ khoá khi ghé trang chứng chỉ chính thức. Tên, tình trạng mở thi và mục tiêu có thể đổi nên hãy kiểm hướng dẫn hiện hành và thông báo ngừng thi trước khi lập kế hoạch. Các câu trong bảng là gợi ý luyện tập của khoá này."),
    bang([["Search term", "Từ khoá"], ["Practice question", "Câu luyện tập"]],
    ["dbt Analytics Engineering", ["How would a model test catch a duplicated room?", "Phép kiểm model bắt phòng trùng thế nào?"]],
    ["Google Cloud Professional Data Engineer", ["How would you recover a delayed load?", "Bạn phục hồi lô nạp trễ thế nào?"]],
    ["AWS Certified Data Engineer – Associate", ["How would you restrict a reporting account?", "Bạn giới hạn tài khoản báo cáo thế nào?"]],
    ["Databricks Data Engineer Associate", ["How would you rebuild a table after a bad batch?", "Bạn dựng lại bảng thế nào sau lô lỗi?"]]),
    p("For a team that uses dbt, a useful practice session starts with a model and the tests that protect it. Change a source assumption and see which test fails. Then explain the failure to the dashboard owner in terms of the number that would have changed.",
    "Với đội dùng dbt, buổi luyện hữu ích bắt đầu từ model và các phép kiểm bảo vệ nó. Bạn đổi một giả định về nguồn rồi xem phép kiểm nào hỏng. Sau đó giải thích lỗi cho người phụ trách dashboard bằng chính con số lẽ ra đã thay đổi."),
    p("If the job mentions Google Cloud or AWS, draw the route a booking record takes through that environment. Mark where the identity of the loader is checked, where data is retained and where an operator can see a failed run. The official guide can tell you which services to study once you know what each step needs to do.",
    "Nếu việc làm nhắc Google Cloud hoặc AWS, bạn vẽ đường bản ghi đặt phòng đi qua môi trường ấy. Đánh dấu chỗ kiểm danh tính bộ nạp, nơi giữ dữ liệu và nơi người vận hành nhìn thấy lần chạy lỗi. Hướng dẫn chính thức giúp bạn biết cần học dịch vụ nào khi đã rõ từng bước phải làm gì."),
    p("For a Databricks role, start with a table that receives a second copy of a batch. Work out which rows belong in the published result and how you would verify the repair. Try the logic locally first, then identify the platform features you would need to practise separately.",
    "Với vai trò dùng Databricks, bạn bắt đầu từ bảng nhận thêm một bản sao của lô. Xác định dòng nào thuộc kết quả công bố và cách kiểm bản sửa. Bạn thử logic cục bộ trước rồi xác định tính năng nền tảng cần luyện riêng."),
    h("Turn a topic into something you can show",
    "Biến chủ đề thành việc có thể chứng minh"),
    p("A study guide might use a broad phrase such as data quality. In LabFlow, that becomes a specific promise that joining bookings to rooms will preserve the number of bookings. Test the promise with the data from lesson 0.1 before introducing a deliberate fault.",
    "Hướng dẫn ôn tập có thể dùng cụm rộng như chất lượng dữ liệu. Ở LabFlow, nó thành lời hứa cụ thể rằng nối lượt đặt với phòng sẽ giữ nguyên số lượt. Bạn kiểm lời hứa bằng dữ liệu bài 0.1 trước khi cố ý tạo lỗi."),
    chay(`SELECT count(*) AS bookings, count(l.lab_id) AS matched,
       count(DISTINCT b.booking_id) AS ids
FROM read_csv_auto('bookings.csv') b
LEFT JOIN read_csv_auto('labs.csv') l USING (lab_id);`,
    `bookings	matched	ids
5000	5000	5000`, 'sql'),
    p("The left join keeps every booking even when the room is missing. Counting the room key reveals how many rows matched, while counting distinct booking keys tells you how many bookings those rows represent. The three equal values are encouraging, but a separate check on the room table would also catch a duplicate room that nobody booked.",
    "Phép nối trái giữ mọi lượt đặt kể cả khi thiếu phòng. Đếm khoá phòng cho biết có bao nhiêu dòng khớp, còn đếm khoá đặt riêng biệt cho biết chúng đại diện bao nhiêu lượt. Ba số bằng nhau là dấu hiệu tốt, nhưng kiểm riêng bảng phòng còn giúp bắt phòng trùng chưa ai đặt."),
    loi("A candidate memorises a list of service names and calls it experience. When the interviewer asks what happened during a failed run, the candidate has no example. Keep a short log of what you tried, what failed and how you verified the repair.",
    "Ứng viên thuộc danh sách tên dịch vụ rồi gọi đó là kinh nghiệm. Khi người phỏng vấn hỏi chuyện gì xảy ra trong lần chạy lỗi, ứng viên thiếu ví dụ. Bạn giữ nhật ký ngắn về việc đã thử, điều hỏng và cách kiểm bản sửa."),
    p("Keep the study plan small enough to check at the end of a week. Pick one objective from the current guide and write a question that would force you to use it. If the objective concerns access control, for example, ask which account should be able to read a summary and which account should be denied access to the source.",
    "Bạn giữ kế hoạch ôn đủ nhỏ để kiểm được vào cuối tuần. Chọn một mục tiêu trong hướng dẫn hiện hành rồi viết câu hỏi buộc mình dùng nó. Chẳng hạn nếu mục tiêu liên quan kiểm soát truy cập, bạn hỏi tài khoản nào được đọc bản tổng hợp và tài khoản nào phải bị từ chối khi đọc nguồn."),
    p("Then decide what would count as evidence. A diagram of the proposed permissions shows that you understand the design, while a recorded test with two accounts shows how the controls behaved in a particular environment. Keep the distinction in your notes so you can describe your work accurately during an interview.",
    "Sau đó bạn quyết định điều gì được tính là bằng chứng. Sơ đồ quyền đề xuất cho thấy bạn hiểu thiết kế, còn phép thử ghi lại với hai tài khoản cho biết quyền hoạt động thế nào trong một môi trường cụ thể. Bạn ghi rõ khác biệt ấy để kể đúng việc mình làm khi phỏng vấn."),
    p("If you can answer the practice question only by looking up the service name, try explaining the problem without product vocabulary. A colleague should be able to follow the decision from the business requirement to the test you would run. Once that explanation works, map the steps back to the service names in the guide.",
    "Nếu chỉ trả lời được câu luyện khi tra tên dịch vụ, bạn thử giải thích vấn đề bằng lời thường. Đồng nghiệp cần theo được quyết định từ yêu cầu nghiệp vụ tới phép thử bạn định chạy. Khi giải thích đã rõ, bạn nối từng bước trở lại với tên dịch vụ trong hướng dẫn."),
    p("Before registering, confirm the exam title and status with the issuer. Check the current objectives, language options, delivery arrangements, total fee and any renewal requirements. If the exam is changing soon, ask which guide applies to the date you can actually attend.",
    "Trước khi đăng ký, bạn xác nhận tên và tình trạng kỳ thi với bên cấp. Kiểm mục tiêu hiện hành, lựa chọn ngôn ngữ, cách tổ chức, tổng phí và yêu cầu gia hạn nếu có. Nếu kỳ thi sắp đổi, hỏi hướng dẫn nào áp dụng cho ngày bạn thực sự dự được."),
  ],
  may: true, phut: 30,
  viec: [
    ["With the lesson 0.1 files, calculate completed fees in DuckDB. Then repeat the join with a second copy of room 1 inside the query, keeping the original files intact.", "Dùng tệp bài 0.1 để tính phí lượt hoàn tất trong DuckDB. Sau đó lặp phép nối với bản sao thứ hai của phòng 1 ngay trong truy vấn, giữ nguyên tệp gốc."],
    ["Run both queries twice and record the difference. Write a short study note linking this experiment to one job requirement and one skill you still need to practise.", "Chạy hai truy vấn hai lần rồi ghi chênh lệch. Viết ghi chú học tập ngắn nối thí nghiệm với một yêu cầu công việc và một kỹ năng còn cần luyện."],
  ],
  giai: [
    chay(`SELECT count(*) AS completed, sum(fee_vnd) AS vnd
FROM read_csv_auto('bookings.csv')
WHERE status = 'completed';`,
    `completed	vnd
3644	218010000`, 'sql'),
    p("The first query needs only the booking file. Filtering by status before counting and summing establishes the expected result for a correct join.",
    "Truy vấn đầu chỉ cần tệp đặt phòng. Lọc trạng thái trước khi đếm và cộng cho kết quả dự kiến của phép nối đúng."),
    chay(`SELECT count(*) AS rows_seen, sum(b.fee_vnd) AS vnd
FROM read_csv_auto('bookings.csv') b
JOIN (SELECT * FROM read_csv_auto('labs.csv')
      UNION ALL SELECT * FROM read_csv_auto('labs.csv') WHERE lab_id = 1) l
USING (lab_id)
WHERE b.status = 'completed';`,
    `rows_seen	vnd
3821	228990000`, 'sql'),
    p("The inner query appends an extra room using a union that preserves duplicates. Every completed booking for that room now matches twice, adding 177 rows and 10,980,000 VND. A useful next practice task is to write a test that blocks publication when a room key repeats.",
    "Truy vấn trong nối thêm một phòng bằng phép hợp giữ dòng trùng. Mỗi lượt hoàn tất của phòng ấy giờ khớp hai lần, thêm 177 dòng và 10.980.000 đồng. Việc luyện tiếp theo là viết phép kiểm chặn công bố khi khoá phòng lặp."),
  ],
  tuKiem: [
    [["Why start with a vacancy?", "Vì sao bắt đầu từ tin tuyển dụng?"], ["It gives you a set of tasks to compare with the exam guide. That makes it easier to choose a study plan tied to work you want to do.", "Tin cho bạn danh sách việc để so với hướng dẫn thi. Nhờ đó bạn dễ chọn kế hoạch học gắn với việc muốn làm."]],
    [["Why check the exam date against the guide?", "Vì sao so ngày thi với hướng dẫn?"], ["An issuer may update the assessment between registration and the exam. The applicable guide determines which objectives deserve your study time.", "Bên cấp có thể cập nhật bài đánh giá giữa lúc đăng ký và lúc thi. Hướng dẫn áp dụng quyết định mục tiêu nào đáng dành thời gian ôn."]],
    [["Would a missing room always change a left join count?", "Thiếu phòng luôn làm đổi số dòng nối trái sao?"], ["A left join preserves the booking row. Count the matched room keys as well to detect a booking without a room record.", "Nối trái giữ dòng đặt. Bạn đếm thêm khoá phòng khớp để phát hiện lượt đặt thiếu bản ghi phòng."]],
    [["Can a local exercise establish cloud experience?", "Bài cục bộ chứng minh kinh nghiệm cloud được không?"], ["It establishes what you tested locally. To demonstrate platform experience, describe a separate task you actually performed in that environment.", "Nó chứng minh phần bạn đã thử cục bộ. Muốn chứng minh kinh nghiệm nền tảng, bạn mô tả việc riêng đã thực sự làm trong môi trường ấy."]],
  ],
  phongVan: [
    [["Why are you considering a certification?", "Vì sao bạn cân nhắc chứng chỉ?"], ["“I want a structured way to fill gaps in my platform knowledge. I can already show a local example of a bad join and its effect on fees, and I want to learn how the target platform handles publication checks.”", "“Em muốn có cách học có hệ thống để lấp phần thiếu về nền tảng. Em đã có ví dụ cục bộ về phép nối lỗi và ảnh hưởng lên phí, giờ em muốn học cách nền tảng đích kiểm trước khi công bố.”"]],
    [["What did the practice task teach you?", "Bài luyện dạy bạn điều gì?"], ["“I duplicated one room in the query and saw 177 extra completed rows. That gave me a concrete reason to test the uniqueness of room keys before trusting a report that joins them.”", "“Em nhân đôi một phòng trong truy vấn và thấy thêm 177 dòng hoàn tất. Nhờ đó em có lý do cụ thể để kiểm tính duy nhất khoá phòng trước khi tin báo cáo có nối bảng ấy.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-12-1-cau-hoi",
    "12.1 — Define the learning questions",
    "12.1 — Xác định câu hỏi về học tập"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("postgresql",
    "postgresql-8-2-ranking",
    "Ranking in PostgreSQL",
    "Xếp hạng trong PostgreSQL"),
    link("python",
    "py-5-7-csv-excel",
    "Reading CSV in Python",
    "Đọc CSV bằng Python"),
    link("ux-ui-for-developers",
    "uxui-11-4-portfolio",
    "Portfolio",
    "Hồ sơ dự án"),
  ],
});
