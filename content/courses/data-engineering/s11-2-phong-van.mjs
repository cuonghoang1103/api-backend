import { bai, h, p, link, soDo, loi, chay } from './_chung.mjs';

export default bai({
  lead: ["An interviewer hands you the LabFlow files and asks for the latest booking for each customer. Just as you start writing SQL, she asks what happens when a booking is edited after the nightly load. You’ll work through the query, draw the reporting model and explain how to recover from a failed load using a case you can actually reproduce.", "Người phỏng vấn đưa bạn tệp LabFlow và hỏi lượt đặt mới nhất của từng khách. Bạn vừa viết SQL thì chị hỏi thêm chuyện gì xảy ra khi lượt đặt được sửa sau lần nạp ban đêm. Bạn sẽ xử lý truy vấn, vẽ mô hình báo cáo và giải thích cách phục hồi sau lần nạp lỗi qua trường hợp có thể tự tái hiện."],
  noiDung: [
    h("Ask what “latest” means",
    "Hỏi rõ “mới nhất” nghĩa là gì"),
    p("The customer who booked last week might have changed that booking this morning. If the interviewer wants the last action the support team should review, the last update is a reasonable starting point. If she wants the next visit, the scheduled start matters and you need to ask which statuses are eligible.",
    "Khách đặt từ tuần trước có thể vừa sửa lượt đặt sáng nay. Nếu người phỏng vấn muốn hành động cuối mà đội hỗ trợ cần xem, giờ cập nhật cuối là điểm xuất phát hợp lý. Nếu chị muốn lần đến phòng tiếp theo thì giờ bắt đầu mới quan trọng và bạn cần hỏi trạng thái nào được tính."),
    p("For this exercise, agree on the most recently updated booking per user, including cancellations. The file contains one current row per booking, so you can report the latest observed state. To reconstruct what a customer saw yesterday you would need a history of changes.",
    "Trong bài này, bạn thống nhất lấy lượt đặt cập nhật gần nhất của mỗi người, kể cả lượt huỷ. Tệp có một dòng hiện tại mỗi lượt nên bạn báo được trạng thái quan sát mới nhất. Muốn dựng lại điều khách thấy hôm qua thì cần lịch sử thay đổi."),
    p("A <strong>window function</strong> calculates a value for each row using a group of related rows. Here the group is one user’s bookings, and the value is the row’s position in an ordered list. That keeps the status and the identifier attached to the timestamp you choose.",
    "<strong>Window function</strong> tính giá trị cho từng dòng dựa trên nhóm dòng liên quan. Ở đây nhóm là các lượt đặt của một người và giá trị là vị trí dòng trong danh sách đã sắp. Nhờ vậy trạng thái và mã vẫn đi cùng mốc giờ bạn chọn."),
    p("Run the query in DuckDB with the data from lesson 0.1. The limit makes the example short enough to discuss on a whiteboard, and the full result is available by removing that limit.",
    "Chạy truy vấn trong DuckDB với dữ liệu bài 0.1. Giới hạn giúp ví dụ đủ ngắn để trao đổi trên bảng, còn muốn lấy đủ kết quả thì bỏ giới hạn ấy."),
    chay(`WITH ranked AS (
  SELECT user_id, booking_id, updated_at, status,
         row_number() OVER (
           PARTITION BY user_id ORDER BY updated_at DESC, booking_id DESC
         ) AS rn
  FROM read_csv_auto('bookings.csv')
)
SELECT user_id, booking_id, status, updated_at
FROM ranked WHERE rn = 1
ORDER BY user_id LIMIT 5;`,
    `user_id	booking_id	status	updated_at
1	2509	completed	2026-12-02 10:38:00
2	2503	cancelled	2026-11-29 14:24:00
3	1884	completed	2026-11-24 15:03:00
4	305	cancelled	2026-11-30 23:33:00
5	4508	completed	2026-11-23 03:01:00`, 'sql'),
    p("The first line names the intermediate result <code>ranked</code>. It keeps the four fields that identify the booking and describe its latest state, then numbers the rows separately for each user. The newest update comes first, with the larger booking identifier winning a tie. After reading the file, the outer query takes the four fields from position one and shows the first five users in order.",
    "Dòng đầu đặt tên <code>ranked</code> cho kết quả trung gian. Truy vấn giữ bốn trường mô tả lượt đặt rồi đánh số riêng cho từng người, đưa cập nhật mới nhất lên đầu và chọn mã đặt lớn hơn nếu trùng giờ. Sau khi đọc tệp, truy vấn ngoài lấy bốn trường của dòng đứng đầu rồi hiện năm người đầu theo thứ tự mã."),
    p("The first user has a completed booking, while the second has a cancellation. If you moved a completed status filter into the inner query, the second user could appear with an older booking instead. Explain that choice aloud, because a technically valid query can answer the wrong question.",
    "Người đầu có lượt hoàn tất còn người thứ hai có lượt huỷ. Nếu bạn đưa bộ lọc hoàn tất vào truy vấn trong thì người thứ hai có thể hiện lên với lượt cũ hơn. Bạn nên nói rõ lựa chọn ấy vì truy vấn đúng kỹ thuật vẫn có thể trả lời sai câu hỏi."),
    loi("A candidate takes the maximum update time and the maximum booking identifier in the same group, assuming both values come from the same row. Each aggregate chooses independently, so the resulting pair may describe a booking that never existed.",
    "Ứng viên lấy giờ cập nhật lớn nhất và mã đặt lớn nhất trong cùng nhóm vì nghĩ hai giá trị đến từ một dòng. Mỗi phép tổng hợp chọn riêng nên cặp kết quả có thể mô tả lượt đặt chưa từng tồn tại."),
    h("Draw the star before choosing a database",
    "Vẽ mô hình sao trước khi chọn cơ sở dữ liệu"),
    p("The interviewer now wants monthly completed fees by faculty. Start by stating the <strong>grain</strong>, the meaning of one row in the central table. One row per booking lets you sum the fee once and count completed bookings using the latest known status.",
    "Người phỏng vấn giờ muốn xem phí hoàn tất theo tháng và khoa. Bạn bắt đầu bằng <strong>grain</strong>, tức ý nghĩa một dòng ở bảng trung tâm. Một dòng mỗi lượt đặt cho phép cộng phí một lần và đếm lượt hoàn tất theo trạng thái mới nhất đã biết."),
    p("A <strong>star schema</strong> places those measurable records in a fact table and surrounds it with dimension tables that describe the records. The room dimension supplies a faculty, the calendar supplies a month and the user dimension can supply a role. Ask whether faculty means the room’s faculty or the user’s faculty before choosing the join.",
    "<strong>Star schema</strong> đặt bản ghi đo được ở bảng fact và bao quanh bằng các bảng dimension mô tả chúng. Chiều phòng cho biết khoa, chiều lịch cho biết tháng và chiều người dùng có thể cho biết vai trò. Bạn hỏi khoa của phòng hay khoa của người trước khi chọn phép nối."),
    soDo("A[Booking fact] --> B[Room and faculty]\n  A --> C[Booking calendar]\n  A --> D[User role]",
    "A[Fact lượt đặt] --> B[Phòng và khoa]\n  A --> C[Lịch đặt]\n  A --> D[Vai trò người dùng]"),
    p("Suppose a Physics room moves to Chemistry next term. Should last month’s fees move too? If finance wants to preserve the original faculty, use the slowly changing dimension type 2 from lesson 2.3. Keep a version of the room for each period and link the booking to the version in effect when it was made. If finance wants today’s organisation throughout, use the current faculty and explain why earlier reports can change.",
    "Giả sử kỳ tới một phòng của Physics chuyển sang Chemistry. Phí tháng trước có chuyển theo không? Nếu tài chính muốn giữ khoa ban đầu, bạn dùng chiều thay đổi chậm loại 2, tức slowly changing dimension type 2 ở bài 2.3. Mỗi giai đoạn giữ một phiên bản phòng rồi nối lượt đặt tới phiên bản có hiệu lực lúc đặt. Nếu tài chính muốn xem toàn bộ lịch sử theo tổ chức hiện tại, bạn dùng khoa hiện tại và giải thích vì sao báo cáo cũ có thể đổi."),
    h("Explain the failure before the recovery",
    "Giải thích lỗi trước khi nói cách phục hồi"),
    p("For a system design question, ask how quickly a correction needs to appear and how many changes arrive per hour. A nightly batch may serve a monthly report well, while a coordinator who needs to offer a cancelled slot again may need a much shorter delay. Separate these uses before proposing infrastructure.",
    "Với câu hỏi thiết kế hệ thống, bạn hỏi bản sửa cần xuất hiện nhanh đến đâu và mỗi giờ có bao nhiêu thay đổi. Lô hằng đêm có thể phục vụ tốt báo cáo tháng, còn điều phối viên muốn mời lại suất bị huỷ có thể cần độ trễ ngắn hơn nhiều. Bạn phân biệt hai nhu cầu trước khi đề xuất hạ tầng."),
    p("Suppose the loader reads changes since its last saved position, writes a batch and crashes before recording success. On restart it reads the same batch again. Make the write <strong>idempotent</strong>, meaning that repeating it leaves the same final state, by matching each booking key and applying only the appropriate version of the record.",
    "Giả sử bộ nạp đọc thay đổi từ vị trí đã lưu, ghi một lô rồi sập trước khi ghi nhận thành công. Khi khởi động lại nó đọc cùng lô. Bạn làm phép ghi <strong>idempotent</strong>, tức lặp lại vẫn cho cùng trạng thái cuối, bằng cách khớp khoá lượt đặt và chỉ áp phiên bản bản ghi phù hợp."),
    p("A timestamp alone may tie across many rows. A stable secondary key helps a batch reader resume within a timestamp, but a later edit with the same timestamp can still escape it. If the source cannot guarantee ordering, discuss a change log with a reliable position or an overlap with reconciliation, and ask how hard deletes are communicated.",
    "Riêng mốc giờ có thể trùng trên nhiều dòng. Khoá phụ ổn định giúp bộ đọc tiếp tục trong cùng mốc, nhưng lần sửa sau mang cùng giờ vẫn có thể lọt. Nếu nguồn không đảm bảo thứ tự, bạn trao đổi về nhật ký thay đổi có vị trí tin cậy hoặc đọc chồng rồi đối soát và hỏi nguồn báo xoá cứng thế nào."),
    p("Finish by naming the observable sign of failure. For example, the source has advanced while the last published batch still covers yesterday. That gives the interviewer a reason to ask about recovery time, and it gives you a way to explain when users should see a warning on the report.",
    "Bạn kết thúc bằng dấu hiệu lỗi quan sát được. Chẳng hạn nguồn đã tiến thêm nhưng lô công bố gần nhất vẫn chỉ tới hôm qua. Nhờ vậy người phỏng vấn có lý do hỏi thời gian phục hồi và bạn có cách giải thích khi nào người dùng cần thấy cảnh báo trên báo cáo."),
  ],
  may: true, phut: 35,
  viec: [
    ["Use the lesson 0.1 bookings to find the two longest completed bookings in each of the first three rooms. Break ties with the smaller booking identifier and run the query twice.", "Dùng lượt đặt bài 0.1 để tìm hai lượt hoàn tất dài nhất trong từng phòng của ba phòng đầu. Khi trùng thời lượng chọn mã nhỏ hơn và chạy truy vấn hai lần."],
    ["Explain why filtering by status before ranking matters here. Then draw the state of a loader before and after a crash between writing the rows and saving its position.", "Giải thích vì sao ở đây cần lọc trạng thái trước khi xếp hạng. Sau đó vẽ trạng thái bộ nạp trước và sau khi sập giữa lúc ghi dòng và lưu vị trí."],
  ],
  giai: [
    chay(`WITH ranked AS (
  SELECT lab_id, booking_id, minutes,
         row_number() OVER (
           PARTITION BY lab_id ORDER BY minutes DESC, booking_id
         ) AS rn
  FROM read_csv_auto('bookings.csv')
  WHERE status = 'completed'
)
SELECT lab_id, booking_id, minutes, rn
FROM ranked
WHERE rn <= 2 AND lab_id <= 3
ORDER BY lab_id, rn;`,
    `lab_id	booking_id	minutes	rn
1	299	180	1
1	486	180	2
2	53	180	1
2	618	180	2
3	3	180	1
3	164	180	2`, 'sql'),
    p("Here <code>ranked</code> keeps the room, booking and duration, then numbers the visits within each room by descending duration and ascending booking identifier. The file filter admits only completed bookings to that ranking. The outer query adds the rank to the displayed fields, keeps positions one and two for rooms one through three and sorts by room and position. All six visits lasted 180 minutes, so the identifier decides every tie.",
    "Lần này <code>ranked</code> giữ mã phòng, mã đặt và thời lượng rồi đánh số trong từng phòng theo thời lượng giảm dần, mã đặt tăng dần. Bộ lọc khi đọc tệp chỉ cho lượt hoàn tất vào bảng xếp hạng. Truy vấn ngoài hiện thêm thứ hạng, giữ hai vị trí đầu ở ba phòng đầu rồi sắp theo phòng và vị trí. Cả sáu lượt đều dài 180 phút nên mã đặt quyết định thứ tự."),
    p("For the crash sketch, show the new records in the destination with the old position still saved. A replay must recognise the existing versions, then advance the position after the write succeeds. That is a design you can explain and later test with a deliberately interrupted run.",
    "Khi vẽ lỗi, bạn cho thấy bản ghi mới ở đích trong khi vị trí đã lưu vẫn cũ. Lần nạp lại phải nhận ra phiên bản đã có rồi mới tiến vị trí sau khi ghi thành công. Đây là thiết kế bạn có thể giải thích rồi thử sau bằng lần chạy cố ý ngắt."),
  ],
  tuKiem: [
    [["Why use a tie breaker?", "Vì sao cần luật xử lý trùng?"], ["Two bookings can share the same duration or update time. A stable key makes the choice reproducible when the database reads rows in a different order.", "Hai lượt có thể cùng thời lượng hoặc giờ cập nhật. Khoá ổn định giúp chọn lại đúng dòng khi cơ sở dữ liệu đọc theo thứ tự khác."]],
    [["Would ranking ties together answer the exercise?", "Xếp đồng hạng có trả lời đúng bài tập không?"], ["Several bookings may share the first position. Keeping two ranks could return more than two rows, while the exercise asks for two bookings.", "Nhiều lượt có thể cùng hạng đầu. Giữ hai hạng có thể trả hơn hai dòng trong khi bài yêu cầu hai lượt."]],
    [["Why save the position after writing?", "Vì sao lưu vị trí sau khi ghi?"], ["Saving it first can cause the next run to skip a batch that never reached the destination. Saving it later creates a replay case that an idempotent write can handle.", "Lưu trước có thể khiến lần sau bỏ qua lô chưa tới đích. Lưu sau tạo tình huống nạp lại mà phép ghi idempotent xử lý được."]],
    [["Can the current file answer every historical question?", "Tệp hiện tại trả lời được mọi câu hỏi lịch sử không?"], ["It contains the latest state for each booking. A question about the state before an edit needs a prior snapshot or change history.", "Tệp chứa trạng thái mới nhất mỗi lượt. Câu hỏi về trạng thái trước sửa cần bản chụp cũ hoặc lịch sử thay đổi."]],
  ],
  phongVan: [
    [["How would you design a reliable booking pipeline?", "Bạn thiết kế pipeline đặt phòng tin cậy thế nào?"], ["“I’d ask about the delay budget and the source’s update rules first. I’d keep the booking key and change position, make replay safe and compare source and destination counts for the same interval. In the lab I tested the ranking query, and the recovery sequence is my proposed design.”", "“Em hỏi độ trễ cho phép và luật cập nhật nguồn trước. Em giữ khoá đặt và vị trí thay đổi, làm nạp lại an toàn rồi so số đếm nguồn với đích cùng kỳ. Trong lab em đã thử truy vấn xếp hạng, còn trình tự phục hồi là thiết kế em đề xuất.”"]],
    [["How do you handle an ambiguous SQL question?", "Bạn xử lý câu SQL mơ hồ thế nào?"], ["“I’d ask whether latest means creation, update or scheduled start. Once we agree on update time, I’d explain how I handle ties and show a cancelled booking to confirm that we want all statuses.”", "“Em hỏi mới nhất là lúc tạo, lúc cập nhật hay lúc dự kiến bắt đầu. Khi thống nhất giờ cập nhật, em giải thích cách xử lý trùng rồi đưa một lượt huỷ ra để xác nhận mình cần mọi trạng thái.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-11-3-chi-phi",
    "11.3 — Controlling platform costs",
    "11.3 — Kiểm soát chi phí nền tảng"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("postgresql",
    "postgresql-8-2-ranking",
    "Ranking in PostgreSQL",
    "Xếp hạng trong PostgreSQL"),
    link("background-jobs",
    "job-4-1-cron",
    "Cron across workers",
    "Cron trên nhiều máy"),
    link("kafka",
    "kafka-7-1-connect",
    "Kafka Connect sources and sinks",
    "Nguồn và đích Kafka Connect"),
  ],
});
