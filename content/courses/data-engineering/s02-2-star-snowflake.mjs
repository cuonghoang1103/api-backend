import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The LabFlow team finally agrees to credit each visit to the department that runs the room. Now a department changes its name, and the analyst wants to know how many tables need editing. You’ll build three ways to answer the same question and follow the rename through each of them.",
      "Đội LabFlow cuối cùng đã thống nhất tính mỗi lượt cho khoa quản lý phòng. Giờ một khoa đổi tên và chuyên viên phân tích muốn biết phải sửa bao nhiêu bảng. Bạn sẽ dựng ba cách trả lời cùng một câu hỏi rồi lần theo việc đổi tên qua từng cách."],
  noiDung: [
    h("A star around the visit",
      "Ngôi sao quanh lượt dùng phòng"),
    p("Imagine a new analyst opening the database and asking where to find the department for booking 1. In a star schema, the answer is one link away because the visit fact sits in the middle and points directly to dimensions for room, visitor and calendar day. Draw each link and you’ll see how the design got its name. The centre still has one row per completed booking, so adding a new description need not change the count.",
      "Bạn hình dung chuyên viên mới mở cơ sở dữ liệu rồi hỏi tìm khoa của lượt đặt 1 ở đâu. Trong lược đồ sao (star schema), chỉ cần đi qua một liên kết vì fact lượt dùng phòng nằm giữa và trỏ thẳng tới các chiều phòng, khách và ngày trên lịch. Vẽ các liên kết ra, bạn sẽ thấy vì sao có tên ấy. Ở giữa vẫn là mỗi lượt hoàn tất một dòng, nên thêm mô tả chưa cần làm đổi số lượt."),
    p("For the examples, keep the room and user files alongside the bookings in " + lab[0] + ".",
      "Trong các ví dụ, bạn giữ tệp phòng và người dùng cạnh tệp đặt phòng trong " + lab[1] + "."),
    p("A room row already carries its department name. The analyst can therefore group by department after just one join, without bringing in visitors or dates. If the request changes to revenue by visitor role, the analyst can follow a different arm of the same star.",
      "Dòng phòng đã mang tên khoa. Chuyên viên vì thế gom được theo khoa sau đúng một phép nối mà khỏi đưa khách hay ngày vào. Nếu yêu cầu đổi thành doanh thu theo vai trò khách, chuyên viên có thể đi theo cánh khác của cùng ngôi sao."),
    chay(`python sql.py <<'SQL'
SELECT l.faculty, count(*) AS visits, sum(v.fee_vnd) AS fees
FROM read_csv('bookings.csv') v JOIN read_csv('labs.csv') l USING (lab_id)
WHERE v.status = 'completed'
GROUP BY l.faculty ORDER BY fees DESC, l.faculty;
SQL`,
      `faculty,visits,fees
Physics,1282,77370000
Biology,910,54180000
Computing,872,51960000
Chemistry,580,34500000`, 'bash'),
    p("The first line selects the label and the two measures. The next line uses the common room identifier and the filter keeps the agreed population. The final grouping and sort give Physics first place with 1,282 visits, a result we’ll use to check the other designs.",
      "Dòng đầu chọn nhãn và hai số đo. Dòng tiếp dùng mã phòng chung, còn bộ lọc giữ tập lượt đã thống nhất. Bước gom nhóm và sắp xếp cuối đưa Physics lên đầu với 1.282 lượt, kết quả ta sẽ dùng để kiểm hai thiết kế còn lại."),
    p("This design repeats a department name for every room that belongs to it. If one of those labels is misspelled, the report can split one department into two groups. The person maintaining the room dimension needs a way to apply a correction to every affected room together.",
      "Thiết kế này lặp tên khoa cho từng phòng thuộc khoa ấy. Nếu một nhãn bị viết sai, báo cáo có thể tách một khoa thành hai nhóm. Người bảo trì chiều phòng cần cách áp dụng sửa đổi cho mọi phòng liên quan cùng lúc."),
    h("When a department gets its own table",
      "Khi khoa có bảng riêng"),
    p("Suppose Biology changes its budget owner. With the owner’s name on every room, a single missed update leaves two people apparently responsible for the same budget. Give the department its own record and let each room point to it, and the correction can happen in one place. This way of splitting a dimension into linked tables is called a snowflake schema.",
      "Giả sử Biology đổi người phụ trách ngân sách. Nếu tên người ấy nằm trên từng phòng, chỉ cần sót một lần sửa là báo cáo sẽ hiện hai người cùng phụ trách một khoản. Bạn tách khoa thành bản ghi riêng để mỗi phòng trỏ về đó, nhờ vậy chỉ cần sửa một nơi. Cách tách chiều thành các bảng liên kết gọi là lược đồ bông tuyết (snowflake schema)."),
    soDo("A[Visit fact] --> B[Room key] --> C[Department key] --> D[Department label]",
      "A[Fact lượt dùng phòng] --> B[Khoá phòng] --> C[Khoá khoa] --> D[Nhãn khoa]"),
    p("A department can now be renamed by editing one record if the key stays stable. In the sample, the only department identifier is its name, so the exercise uses that name as a temporary key. In a real system, choose an identifier that survives a spelling correction and keep the label as a separate attribute.",
      "Giờ có thể đổi tên khoa bằng cách sửa một bản ghi nếu khoá giữ ổn định. Trong mẫu, mã nhận diện khoa duy nhất là tên nên bài tập dùng tên làm khoá tạm. Trong hệ thống thật, bạn chọn mã vẫn giữ được khi sửa chính tả rồi lưu nhãn thành thuộc tính riêng."),
    p("That extra link has a cost for the analyst. Every question about a department needs another join, and a missing link can remove a whole room from the report. A central department list pays for itself when many teams share the same descriptions and maintain them independently of the room schedule.",
      "Liên kết thêm ấy cũng khiến chuyên viên làm thêm việc. Mỗi câu hỏi về khoa cần thêm phép nối và liên kết thiếu có thể làm cả phòng biến mất khỏi báo cáo. Danh sách khoa tập trung đáng công khi nhiều đội dùng chung mô tả và bảo trì chúng độc lập với lịch phòng."),
    h("A single table for a recurring report",
      "Một bảng cho báo cáo định kỳ"),
    p("The reporting team keeps asking for room department, visitor department and role together. It can assemble all those fields once and offer the result as a wide table, sometimes called One Big Table. The analyst gets a single place to query and the team that builds it takes responsibility for the joins.",
      "Đội báo cáo cứ hỏi cùng lúc về khoa của phòng, khoa của khách và vai trò. Họ có thể ghép các trường ấy một lần rồi cung cấp kết quả dưới dạng bảng rộng, đôi khi gọi là One Big Table. Chuyên viên có một nơi để truy vấn, còn đội dựng bảng chịu trách nhiệm về các phép nối."),
    chay(`python sql.py <<'SQL'
CREATE TEMP VIEW visits AS
SELECT booking_id, lab_id, user_id, fee_vnd
FROM read_csv('bookings.csv') WHERE status = 'completed';
CREATE TEMP VIEW wide AS
SELECT v.*, l.faculty AS room_faculty, u.faculty AS user_faculty, u.role
FROM visits v JOIN read_csv('labs.csv') l USING (lab_id)
JOIN read_csv('users.csv') u USING (user_id);
SELECT room_faculty, count(*) AS visits, sum(fee_vnd) AS fees
FROM wide GROUP BY room_faculty ORDER BY fees DESC, room_faculty;
SQL`,
      `room_faculty,visits,fees
Physics,1282,77370000
Biology,910,54180000
Computing,872,51960000
Chemistry,580,34500000`, 'bash'),
    p("The first view keeps the booking, room and visitor keys with the fee, filtering out unfinished visits before either lookup. The second follows the room key to the room directory and the user key to the visitor directory. Giving the two department columns different names lets the last query group by the room’s owner and rank the totals without making the analyst guess which faculty is meant.",
      "Khung nhìn đầu giữ mã đặt, phòng, khách cùng phí và lọc lượt chưa hoàn tất trước khi tra cứu. Khung nhìn thứ hai theo mã phòng tới danh sách phòng rồi theo mã người dùng tới danh sách khách. Nhờ đặt tên khác nhau cho hai cột khoa, truy vấn cuối có thể gom theo khoa quản lý phòng rồi xếp hạng mà chuyên viên khỏi đoán đang nói đến khoa nào."),
    p("Here a view stores the recipe, so the engine can still perform joins when you query it. To pay the join cost only at refresh time, store the result as a physical table. A column store can compress repeated labels and read just the columns needed for a particular report.",
      "Ở đây khung nhìn lưu công thức nên bộ máy vẫn có thể thực hiện các phép nối lúc bạn truy vấn. Muốn chỉ tốn công nối khi làm mới, bạn lưu kết quả thành bảng vật lý. Kho cột có thể nén nhãn lặp rồi chỉ đọc những cột cần cho báo cáo cụ thể."),
    loi("A developer copies every user field into the wide table because adding columns is easy. A team that only needs departmental totals now has access to email addresses. Select the fields the report needs and give readers access to an aggregate when individual visits are unnecessary.",
      "Lập trình viên chép mọi trường người dùng vào bảng rộng vì thêm cột rất dễ. Đội chỉ cần tổng theo khoa giờ lại xem được email. Bạn chọn trường báo cáo cần rồi cấp quyền đọc bảng tổng hợp khi không cần xem từng lượt."),
    h("How much work does a rename create?",
      "Đổi tên tạo ra bao nhiêu việc?"),
    p("Room 4 gives us a concrete way to estimate the maintenance bill. Count the completed bookings that would carry its department label in a stored wide table. The sum tells us how much revenue would move to a new label if we changed the room’s assignment.",
      "Phòng 4 cho ta cách ước lượng cụ thể công bảo trì. Bạn đếm các lượt hoàn tất sẽ mang nhãn khoa của phòng trong bảng rộng đã lưu. Tổng tiền cho biết bao nhiêu doanh thu sẽ chuyển sang nhãn mới nếu đổi khoa quản lý phòng."),
    chay(`python sql.py <<'SQL'
SELECT lab_id, count(*) AS copies, sum(fee_vnd) AS fees
FROM read_csv('bookings.csv')
WHERE status = 'completed' AND lab_id = 4
GROUP BY lab_id ORDER BY lab_id;
SQL`,
      `lab_id,copies,fees
4,189,11160000`, 'bash'),
    p("One room record in the star corresponds to 189 copies of the label in the wide table. The snowflake can change a department’s spelling once for all its rooms. If the room actually moved between departments, the team needs to decide whether older visits should move too, which is the subject of the next lesson.",
      "Một bản ghi phòng trong lược đồ sao tương ứng 189 bản sao nhãn trong bảng rộng. Lược đồ bông tuyết có thể sửa cách viết tên khoa một lần cho mọi phòng của khoa đó. Nếu phòng thực sự chuyển khoa, đội phải quyết định có chuyển cả lượt cũ không, chính là chủ đề bài sau."),
    p("Consider what happens if the analyst also asks for the number of form submissions per department. A submission is a different event from a completed visit, and there can be several of each for the same room. Joining both sets on the room identifier would produce every possible pair in that room.",
      "Bạn xét trường hợp chuyên viên còn hỏi số lần gửi biểu mẫu theo khoa. Lần gửi là sự kiện khác với lượt hoàn tất và cùng một phòng có thể có nhiều lần mỗi loại. Nối hai tập theo mã phòng sẽ tạo mọi cặp có thể có trong phòng đó."),
    p("A safer route is to count submissions by department and count visits by department separately. Now each side has one row per department, so you can combine the results without inflating either count. Keep departments that appear on just one side so a room with interest but no completions stays visible.",
      "Cách an toàn hơn là đếm lần gửi theo khoa rồi đếm lượt dùng theo khoa riêng. Giờ mỗi bên có một dòng mỗi khoa nên bạn ghép kết quả mà không làm phình số đếm nào. Bạn giữ cả khoa chỉ xuất hiện ở một bên để phòng có người quan tâm nhưng chưa có lượt hoàn tất vẫn hiện ra."),
    p("The two numbers can sit next to each other on a report, but they still describe different populations. To claim that a particular submission led to a particular visit, you would need a shared identifier that survives the booking process. This is a useful question to take back to the application team before adding another column.",
      "Hai số có thể đứng cạnh nhau trong báo cáo nhưng vẫn mô tả hai tập khác nhau. Muốn khẳng định một lần gửi cụ thể dẫn tới một lượt dùng cụ thể, bạn cần mã chung được giữ suốt quy trình đặt phòng. Đây là câu hỏi đáng đem về hỏi đội ứng dụng trước khi thêm cột."),
  ],
  may: true, phut: 30,
  viec: [
    ["Create a department list from the room file and join to it through the room dimension. Use the department name as the temporary key and verify that the totals match the star.",
      "Tạo danh sách khoa từ tệp phòng rồi nối tới nó qua chiều phòng. Dùng tên khoa làm khoá tạm rồi kiểm tổng có khớp lược đồ sao không."],
    ["Trace the effect of a spelling correction and of a room transfer. Explain which records would need to change in each design and which historical question remains open.",
      "Lần theo ảnh hưởng của sửa chính tả và chuyển phòng sang khoa khác. Bạn giải thích bản ghi nào cần đổi ở mỗi thiết kế và câu hỏi lịch sử nào còn bỏ ngỏ."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
WITH rooms AS (
  SELECT lab_id, faculty FROM read_csv('labs.csv')
), depts AS (
  SELECT DISTINCT faculty FROM rooms
), visits AS (
  SELECT lab_id, fee_vnd FROM read_csv('bookings.csv')
  WHERE status = 'completed'
)
SELECT d.faculty, count(*) AS visits, sum(v.fee_vnd) AS fees
FROM visits v JOIN rooms r USING (lab_id)
JOIN depts d ON d.faculty = r.faculty
GROUP BY d.faculty ORDER BY fees DESC, d.faculty;
SQL`,
      `faculty,visits,fees
Physics,1282,77370000
Biology,910,54180000
Computing,872,51960000
Chemistry,580,34500000`, 'bash'),
    p("Start with the room directory, then take distinct department names from it. Without that step, each room could match every other room with the same name and multiply the revenue. The third block keeps the room and fee for completed visits, so the final query can follow the room link first and the department link second. Sorting by fees gives the same four totals as the star because each visit still finds just one department.",
      "Bạn bắt đầu từ danh sách phòng rồi lấy các tên khoa phân biệt. Thiếu bước ấy, mỗi phòng có thể khớp với mọi phòng cùng khoa khiến doanh thu tăng nhiều lần. Khối thứ ba giữ phòng và phí cho lượt hoàn tất, nên truy vấn cuối lần theo liên kết phòng rồi mới tới khoa. Sắp theo phí cho ra bốn tổng như lược đồ sao vì mỗi lượt vẫn chỉ tìm được một khoa."),
    p("For a spelling fix, edit the department label once in a snowflake with stable keys, update the matching rooms in the star and refresh the stored wide rows. For a transfer, change the room’s department key or label and decide whether to rebuild past visits. The answer depends on whether the report describes today’s organisation or the one at the time of each visit.",
      "Với lỗi chính tả, bạn sửa nhãn khoa một lần trong bông tuyết có khoá ổn định, sửa các phòng liên quan trong lược đồ sao rồi làm mới dòng rộng đã lưu. Với việc chuyển khoa, bạn đổi khoá hoặc nhãn khoa của phòng rồi quyết định có dựng lại lượt cũ không. Câu trả lời tuỳ báo cáo mô tả tổ chức hôm nay hay lúc khách đến."),
  ],
  tuKiem: [
    [["Why can the star answer with one join?",
      "Vì sao lược đồ sao chỉ cần một phép nối?"],
     ["The room dimension already includes the department label. The fact only needs the room key to reach it.",
      "Chiều phòng đã chứa nhãn khoa. Fact chỉ cần khoá phòng để tới nhãn đó."]],
    [["What does the snowflake save?",
      "Lược đồ bông tuyết tiết kiệm gì?"],
     ["It stores shared department descriptions once. A correction can then reach every linked room through one record.",
      "Nó lưu mô tả chung của khoa một lần. Một lần sửa có thể tới mọi phòng liên quan qua một bản ghi."]],
    [["Does a wide view remove join work?",
      "Khung nhìn rộng có loại bỏ công nối không?"],
     ["It hides the join from the reader. The engine can still execute the underlying query on every refresh.",
      "Nó giấu phép nối khỏi người đọc. Bộ máy vẫn có thể chạy truy vấn bên dưới mỗi lần làm mới."]],
    [["What should stay constant across the designs?",
      "Điều gì cần giữ ổn định giữa các thiết kế?"],
     ["The grain and the business definition must agree. Otherwise equal-looking columns can represent different populations.",
      "Độ hạt và định nghĩa nghiệp vụ phải khớp. Nếu không, các cột trông giống nhau có thể đại diện cho tập dữ liệu khác."]],
  ],
  phongVan: [
    [["Which design would you start with?",
      "Bạn bắt đầu bằng thiết kế nào?"],
     ["“I’d start with a star because the room lookup is simple and the analysts can follow it. If the same joins get expensive, I’d build a checked wide table for that report.”",
      "“Em bắt đầu với lược đồ sao vì tra phòng đơn giản và chuyên viên dễ theo dõi. Nếu các phép nối lặp lại trở nên tốn kém, em dựng bảng rộng có kiểm tra cho báo cáo đó.”"]],
    [["How would you validate a redesign?",
      "Bạn kiểm tra thiết kế mới thế nào?"],
     ["“I’d compare counts and fees by department, then check each booking key for missing or duplicate matches. A grand total alone can hide money moving between departments.”",
      "“Em so số lượt và phí theo khoa rồi kiểm từng mã đặt xem có khớp thiếu hay trùng không. Chỉ nhìn tổng chung có thể bỏ sót tiền chuyển giữa các khoa.”"]],
  ],
  tiep: link("data-engineering", "dataeng-2-3-scd", "2.3 — Slowly changing dimensions", "2.3 — Dimension thay đổi chậm (SCD)"),
  lien: [
    link("data-engineering", "dataeng-2-1-kimball", "2.1 — Dimensional modelling: facts and dimensions", "2.1 — Mô hình chiều: bảng fact và bảng dimension"),
    link("data-engineering", "dataeng-1-2-theo-cot", "1.2 — Row stores vs column stores", "1.2 — Lưu theo dòng và lưu theo cột"),
  ],
});
