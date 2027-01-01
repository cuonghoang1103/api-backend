import { bai, h, p, loi, lan, duLieu, doiChieu, bang, chay, link } from './_chung-v2.mjs';

export default bai({
  lead: [
    'At 08:45, Mai opens “Today’s room schedule” on LabFlow. The page takes 6 seconds to show 12 bookings. The team discovers that each refresh joins bookings, rooms, groups and equipment. At 08:46 another student books BETA-402. Can you make the page faster without letting Mai book the same slot?',
    'Lúc 08:45, Mai mở trang “Lịch phòng hôm nay” trên LabFlow. Trang mất 6 giây để hiện 12 lượt đặt. Nhóm phát hiện mỗi lần tải lại, ứng dụng phải ghép bảng đơn đặt, phòng, nhóm và thiết bị. Lúc 08:46, một bạn khác đặt phòng BETA-402. Bạn sẽ làm gì để trang nhanh hơn mà Mai vẫn không đặt trùng giờ?',
  ],
  noiDung: [
    h('What does the page really need?', 'Trang lịch thực sự cần gì?'),
    p('Before changing the design, ask Mai what she looks for. She wants the room name, start time and whether the slot is taken. The list of equipment only matters when she opens a booking. Run the query on the same data with and without that extra join. Measure the time spent reading the database separately from the time spent sending the page to her phone.',
      'Trước khi đổi thiết kế, hãy hỏi Mai thường nhìn gì trên trang. Bạn ấy cần tên phòng, giờ bắt đầu và thông tin khung giờ đã có người đặt chưa. Danh sách thiết bị chỉ cần khi mở chi tiết đơn. Hãy thử truy vấn trên cùng dữ liệu, có và bỏ phần ghép thiết bị. Đo riêng thời gian đọc cơ sở dữ liệu và thời gian chuyển trang tới điện thoại.'),
    p('An index is like the list of pages at the back of a book. An index that matches the date and room filter may help the database locate today’s bookings. A view gives a name to a query so the team can reuse the same joins. A regular view can still do the work at read time. For a team of 5 with one application and one database, a normal transaction for booking and a well-chosen index or view are often enough.',
      'Chỉ mục (index) giống mục tra cứu cuối sách. Chỉ mục phù hợp với cách lọc ngày và phòng có thể giúp cơ sở dữ liệu tìm các đơn hôm nay nhanh hơn. Khung nhìn (view) đặt tên cho một truy vấn để nhóm dùng lại cách ghép bảng. Với khung nhìn thông thường, cơ sở dữ liệu vẫn có thể phải ghép lúc đọc. Nhóm 5 người làm một ứng dụng và một cơ sở dữ liệu thường chỉ cần một giao dịch để đặt phòng và một chỉ mục hoặc khung nhìn phù hợp để xem lịch.'),
    p('Try a smaller example with BK-1. It includes a camera and a tripod. Joining the booking with the equipment list can produce two rows for the same room and start time. If the page shows both rows, Mai sees two bookings. If the application groups them back together, it spends time undoing work that the page never needed. Start by removing the equipment join and check that BK-1 appears once.',
      'Thử với đơn BK-1 có kèm máy ảnh và chân máy. Ghép đơn với danh sách thiết bị có thể cho ra 2 dòng cùng phòng, cùng giờ bắt đầu. Nếu trang hiện cả 2 dòng, Mai tưởng có 2 lượt đặt. Nếu ứng dụng gom chúng lại, nhóm lại tốn công xử lý dữ liệu mà trang chẳng cần. Hãy bỏ phần ghép thiết bị rồi kiểm tra xem BK-1 có hiện đúng 1 lần không.'),
    p('The team can also time the query with a single user and again with the whole class refreshing. If the database is quick in both cases but the phone is slow, investigate the page itself. If the database takes most of the time, the team now has a baseline for judging the next change.',
      'Nhóm cũng có thể đo truy vấn lúc chỉ Mai mở trang rồi đo lại lúc cả lớp cùng tải. Nếu cơ sở dữ liệu trả lời nhanh cả 2 lần mà điện thoại vẫn chậm, hãy xem phần hiển thị trên trang. Nếu phần lớn thời gian nằm ở cơ sở dữ liệu, nhóm đã có mốc để so với lần sửa tiếp theo.'),
    h('One booking, two questions', 'Một đơn đặt, hai câu hỏi'),
    p('Suppose the team has trimmed the query and measured it again. The schedule still slows down at the start of each class because many people ask for the same list at once. The person placing a booking asks “Can I take this slot?” The person browsing asks “What does today look like?” Those questions need different information.',
      'Giả sử nhóm đã rút gọn truy vấn rồi đo lại. Trang lịch vẫn chậm vào đầu buổi vì nhiều người cùng hỏi một danh sách. Người bấm đặt phòng hỏi “Mình có được lấy khung giờ này không?” Người xem lịch hỏi “Hôm nay phòng nào có người dùng?” Hai câu hỏi cần dữ liệu khác nhau.'),
    doiChieu(['The booking checks the slot. The page reads a prepared row.', 'Lệnh đặt kiểm tra giờ. Trang lịch đọc dòng đã chuẩn bị.'],
      [['Write path', 'Đường ghi'], ['Read path', 'Đường đọc']],
      [['Book 11:00', 'Đặt lúc 11:00'], ['Show today', 'Xem hôm nay']],
      [['Check bookings', 'Kiểm tra đơn'], ['Read today', 'Đọc bảng today']],
      [['Save BK-2', 'Lưu BK-2'], ['Show BETA-402', 'Hiện BETA-402']]),
    p('Command Query Responsibility Segregation (CQRS) separates the model that handles requests to change data from the model that answers questions. Here the write model checks the booking rules. The read model has one row per booking, already arranged for the schedule. Both models can use the same database. You can keep ordinary booking rows as the source of truth, without event sourcing.',
      'Tách trách nhiệm ghi và đọc (Command Query Responsibility Segregation, CQRS) là dùng mô hình riêng cho yêu cầu thay đổi dữ liệu và câu hỏi cần trả lời. Ở đây mô hình ghi kiểm tra quy định đặt phòng. Mô hình đọc có sẵn mỗi đơn một dòng theo cách trang lịch cần. Cả hai có thể dùng chung cơ sở dữ liệu. Bạn vẫn có thể lấy bảng đơn đặt thông thường làm nguồn dữ liệu gốc mà không cần lưu nguồn bằng sự kiện (event sourcing).'),
    p('If the page is the only reader, you can start with a separate query that returns just its fields. A separate table becomes attractive when the same costly work keeps recurring. Before adding it, ask who will update it when a room changes name or a booking is cancelled.',
      'Nếu chỉ trang lịch cần đọc, bạn có thể bắt đầu bằng truy vấn riêng trả đúng các trường cần dùng. Bảng riêng đáng cân nhắc khi việc ghép tốn thời gian cứ lặp lại. Trước khi thêm bảng, hãy hỏi ai sẽ cập nhật nó khi phòng đổi tên hoặc đơn bị huỷ.'),
    h('What does each side store?', 'Mỗi bên lưu gì?'),
    p('Imagine adding a second page for the equipment desk. It lists what to prepare for each group. The desk wants a separate line for the camera and tripod. The room schedule still needs just one line for BK-1. Both pages can start from the same booking, but a change to the camera should affect only the desk list.',
      'Giả sử nhóm làm thêm trang cho quầy thiết bị, liệt kê đồ cần chuẩn bị cho từng nhóm. Quầy muốn có dòng riêng cho máy ảnh và chân máy. Lịch phòng vẫn chỉ cần một dòng BK-1. Cả 2 trang có thể lấy dữ liệu từ cùng đơn đặt. Khi Linh đổi mẫu máy ảnh, chỉ danh sách của quầy cần thay đổi.'),
    bang([['Question', 'Câu hỏi'], ['Data to read', 'Dữ liệu cần đọc']],
      [['Can I book?', 'Đặt được không?'], ['Room, start, end and active reservations.', 'Phòng, giờ bắt đầu, giờ kết thúc và các đơn còn hiệu lực.']],
      [['What is on today?', 'Hôm nay có lịch gì?'], ['One line per booking with room and time.', 'Mỗi đơn một dòng có phòng và giờ.']],
      [['What should I prepare?', 'Cần chuẩn bị gì?'], ['One line per item to collect.', 'Mỗi thiết bị cần lấy một dòng.']]),
    p('The write side needs the end time even if the page shows only the start. If BK-1 lasts until 11:00, the lab must decide whether another group can start exactly then. Keep that rule in the booking operation. A later change to the page layout should not change which bookings the lab accepts.',
      'Bên ghi cần giờ kết thúc dù trang chỉ hiện giờ bắt đầu. Nếu BK-1 kéo dài đến 11:00, lab phải quy định nhóm khác có được bắt đầu đúng lúc ấy hay không. Hãy đặt quy tắc đó trong thao tác đặt phòng. Sau này, dù đổi cách trình bày lịch, nhóm vẫn giữ nguyên quy tắc nhận đơn.'),
    h('The gap after a booking', 'Khoảng trễ sau khi đặt phòng'),
    p('A projection is the result of turning source data into a shape fit for a particular question. For today’s schedule, a worker reads a booking confirmation and writes one row to today. On cancellation it removes that row. A room rename may affect many rows, so the team must also arrange for that change to reach the worker.',
      'Bản chiếu (projection) là kết quả khi ta sắp xếp dữ liệu gốc theo một câu hỏi cụ thể. Với lịch hôm nay, tiến trình cập nhật đọc tin xác nhận đặt phòng rồi ghi một dòng vào bảng today. Khi huỷ đơn, nó bỏ dòng ấy. Nếu đổi tên phòng, nhiều dòng có thể bị ảnh hưởng nên nhóm cũng phải chuyển tin đổi tên cho tiến trình này.'),
    lan(['At 08:46:02 the page still shows the earlier schedule.', 'Lúc 08:46:02 trang vẫn hiện lịch cũ.'],
      [['Booking', 'Đặt phòng'], ['Worker', 'Cập nhật'], ['Schedule', 'Lịch phòng']],
      ['08:46:00', 0, 0, 'BK-2'],
      ['08:46:01', 0, 1, ['Confirmed BK-2', 'Xác nhận BK-2']],
      ['08:46:02', 2, 2, ['Old list', 'Lịch cũ']],
      ['08:46:04', 1, 2, ['Add BK-2', 'Thêm BK-2']]),
    p('At 08:46:02, Mai sees an empty slot for 11:00. The booking service must check current reservations when she taps Book. It can refuse the request and offer another slot. The delay between committing a change and seeing it on the page is read lag. If that delay is unacceptable, consider updating both tables in one transaction and measuring the cost of each write.',
      'Lúc 08:46:02, Mai thấy khung 11:00 còn trống. Khi Mai bấm Đặt, bên ghi phải kiểm tra các đơn hiện tại. Ứng dụng có thể từ chối và gợi ý khung khác. Khoảng từ lúc chốt thay đổi tới lúc trang hiện thay đổi ấy gọi là độ trễ đọc (read lag). Nếu nhóm không chấp nhận được độ trễ này, hãy cân nhắc cập nhật cả 2 bảng trong cùng giao dịch rồi đo chi phí mỗi lần ghi.'),
    duLieu(['The highlighted row is the one the reader was missing.', 'Dòng tô đậm là đơn trang lịch còn thiếu.'],
      'today', ['id', 'room', 'start'],
      ['08:46:02', [['BK-1', 'BETA-402', '09:00']]],
      ['08:46:04', [['BK-1', 'BETA-402', '09:00'], ['BK-2', 'BETA-402', '11:00']]]),
    p('If the schedule can lag, let Mai see when the list was last updated. For her own booking, show the receipt as soon as the write succeeds. If she refreshes before the schedule catches up, keep the receipt visible. This is the same problem as BK-901 in lesson 8.4, now with a specific table to inspect.',
      'Nếu lịch có thể trễ, hãy cho Mai thấy lúc cập nhật gần nhất. Với đơn của chính Mai, hãy hiện biên nhận ngay khi ghi thành công. Nếu Mai tải lại trước khi lịch cập nhật kịp, vẫn giữ biên nhận trên màn hình. Đây là chuyện của BK-901 ở bài 8.4, lần này mình có bảng cụ thể để kiểm tra.'),
    p('A useful test is to pause the worker, place a booking, and try to reserve the same slot from another phone. Check that the second request is refused even while the page is stale. Then resume the worker and check that the list catches up. Test cancellation in the same way.',
      'Một phép thử đơn giản là tạm dừng tiến trình cập nhật, đặt phòng rồi dùng điện thoại khác đặt đúng khung giờ ấy. Hãy kiểm tra yêu cầu thứ hai bị từ chối dù trang vẫn hiện lịch cũ. Sau đó cho tiến trình chạy lại và xem danh sách đã cập nhật chưa. Bạn cũng có thể thử tương tự với việc huỷ đơn.'),
    h('Rebuild from the source', 'Dựng lại từ dữ liệu gốc'),
    p('Imagine that a bug dropped every booking made after 08:45. You can rebuild today from the current bookings table if it contains everything the page needs. Start a fresh table, copy the relevant rows, then catch up with changes made during the copy. Check the result before switching the page over. With a complete event history you can instead replay confirmations and cancellations in order.',
      'Giả sử một lỗi làm rơi mọi đơn tạo sau 08:45. Bạn có thể dựng lại today từ bảng đơn hiện tại nếu bảng ấy đủ dữ liệu cho trang. Hãy tạo bảng mới, chép các dòng cần dùng rồi cập nhật những thay đổi phát sinh trong lúc chép. Kiểm tra kết quả trước khi chuyển trang sang bảng mới. Nếu có đủ lịch sử sự kiện, bạn cũng có thể phát lại các lần xác nhận và huỷ theo thứ tự.'),
    p('Suppose you copy BK-2 at 09:05 and its owner cancels at 09:06. If you switch to the copied list at 09:07, you put the cancelled slot back on screen. One approach for a small lab is to pause writes briefly while copying. If bookings must continue, keep a reliable record of changes from the starting point and apply them to the new table before switching.',
      'Giả sử bạn chép BK-2 lúc 09:05 và người đặt huỷ lúc 09:06. Nếu chuyển sang danh sách vừa chép lúc 09:07, bạn đưa đơn đã huỷ lên màn hình trở lại. Với lab nhỏ, nhóm có thể tạm dừng ghi trong lúc chép. Nếu vẫn phải nhận đơn, hãy lưu đầy đủ các thay đổi từ mốc bắt đầu rồi áp dụng vào bảng mới trước khi chuyển.'),
    p('In the Java 21 experiment, a child saves BK-2 and stops before updating the schedule. The main program reads the saved row. The map uses a booking ID as its key, so applying the same row twice replaces the value. The example freezes the source during the rebuild. Predict what the two counts will be after the crash.',
      'Trong thí nghiệm Java 21, tiến trình con lưu BK-2 rồi dừng trước khi cập nhật lịch. Chương trình chính đọc dòng đã lưu. Bảng tra dùng mã đơn làm khoá nên ghi cùng dòng 2 lần sẽ thay giá trị cũ. Ví dụ giữ dữ liệu gốc cố định lúc dựng lại. Hãy đoán số dòng ở mỗi bên sau sự cố.'),
    chay('Schedule.java', `import java.nio.file.*;
import java.util.*;

class Schedule {
    record Booking(String id, String room, String start) {}

    static void apply(Map<String, String> view, Booking b) {
        view.put(b.id(), b.room() + " " + b.start());
    }

    static Map<String, String> rebuild(List<Booking> rows) {
        Map<String, String> view = new TreeMap<>();
        for (Booking b : rows) apply(view, b);
        return view;
    }

    public static void main(String[] args) throws Exception {
        if (args.length > 0) {
            Files.writeString(Path.of("bookings"), "BK-2 BETA-402 11:00");
            Runtime.getRuntime().halt(9);
        }
        var rows = new ArrayList<Booking>();
        rows.add(new Booking("BK-1", "BETA-402", "09:00"));
        var view = rebuild(rows);
        Path dir = Files.createTempDirectory(Path.of("."), "lab");
        String source = Path.of("Schedule.java").toAbsolutePath().toString();
        int exit = new ProcessBuilder("java", source, "write")
            .directory(dir.toFile()).inheritIO().start().waitFor();
        if (exit != 9) throw new IllegalStateException();
        Path file = dir.resolve("bookings");
        String[] data = Files.readString(file).split(" ");
        rows.add(new Booking(data[0], data[1], data[2]));
        System.out.println("bookings=" + rows.size() + " today=" + view.size());
        apply(view, rows.getLast());
        apply(view, rows.getLast());
        System.out.println("retry " + view);
        var fresh = rebuild(rows);
        System.out.println("rebuild matches=" + fresh.equals(view));
        Files.delete(file);
        Files.delete(dir);
    }
}`, `bookings=2 today=1
retry {BK-1=BETA-402 09:00, BK-2=BETA-402 11:00}
rebuild matches=true`),
    p('The first line shows why a successful booking can be missing from the page. The retry fills the gap. The last line checks every key and value against a fresh copy. In LabFlow, a delayed old message could overwrite a newer change. Check the version for each booking before accepting an update. If a cancellation arrived at version 3, remember that version even after removing the row. Otherwise a confirmation at version 2 could put the booking back on the page.',
      'Dòng đầu cho thấy vì sao đơn đã chốt vẫn có thể vắng trên trang. Lần thử lại bổ sung dòng thiếu. Dòng cuối so từng khoá và giá trị với bản dựng mới. Trong LabFlow, một tin cũ đến muộn có thể đè lên thay đổi mới. Hãy kiểm tra phiên bản của từng đơn trước khi nhận cập nhật. Ví dụ, nếu đã nhận tin huỷ ở phiên bản 3, bạn cần nhớ mốc ấy ngay cả khi đã bỏ dòng khỏi lịch. Nếu không, tin xác nhận ở phiên bản 2 có thể đưa đơn trở lại.'),
    loi('Counting rows alone can hide a missing booking and an extra cancelled one. Compare the booking IDs and the room and time shown for each ID.',
      'Chỉ đếm số dòng có thể bỏ sót một đơn bị mất và một đơn đã huỷ vẫn còn trên lịch. Hãy so mã đơn, phòng và giờ của từng mã.'),
  ],
  phut: 20,
  viec: [
    ['Design a LabFlow page listing equipment due back today. Choose fields for the page and identify what the return operation must check.', 'Thiết kế trang LabFlow liệt kê thiết bị phải trả hôm nay. Chọn trường cho trang và chỉ ra thao tác trả thiết bị cần kiểm tra gì.'],
    ['Sketch the effect of an extension arriving during a rebuild. Describe how to check the new list before switching.', 'Vẽ tình huống có yêu cầu gia hạn trong lúc dựng lại. Mô tả cách kiểm tra danh sách mới trước khi chuyển sang dùng.'],
  ],
  goiY: ['Pick one loan and follow it through both lists. What would happen if the old due date arrived last?', 'Chọn một lượt mượn rồi theo dấu trên cả 2 danh sách. Nếu ngày trả cũ đến sau cùng thì sao?'],
  tuKiem: [
    [['Which model decides if Mai can book?', 'Mô hình nào quyết định Mai có được đặt?'], ['The write model checks the current reservations when Mai submits.', 'Mô hình ghi kiểm tra các đơn hiện tại lúc Mai gửi yêu cầu.']],
    [['Can a single database support CQRS?', 'Dùng 1 cơ sở dữ liệu có làm CQRS được không?'], ['Yes. Both models can use the same database and even read the same source table.', 'Được. Cả hai mô hình có thể dùng chung cơ sở dữ liệu và đọc cùng bảng gốc.']],
  ],
  phongVan: [
    [['When would you introduce a separate table?', 'Khi nào bạn thêm bảng đọc riêng?'], ['I would measure the trimmed query and try an appropriate index first. If repeated joins still dominate the time, I would test a prepared table.', 'Tôi sẽ đo truy vấn đã rút gọn và thử chỉ mục phù hợp trước. Nếu ghép bảng vẫn chiếm phần lớn thời gian, tôi thử bảng chuẩn bị sẵn.']],
    [['How do you prevent a stale page from causing double bookings?', 'Làm sao tránh đặt trùng khi trang lịch còn cũ?'], ['I would check and reserve the slot together on the write side. The visible schedule only helps the user choose.', 'Tôi sẽ kiểm tra và giữ khung giờ trong cùng giao dịch ở bên ghi. Trang lịch giúp người dùng chọn giờ.']],
    [['Does a rebuild need event sourcing?', 'Dựng lại có cần event sourcing không?'], ['I can rebuild a current schedule from current bookings if they contain all the fields I need. A historical report may need more data.', 'Tôi có thể dựng lịch hiện tại từ các đơn hiện tại nếu đủ trường cần dùng. Báo cáo quá khứ có thể cần thêm dữ liệu.']],
  ],
  tu: [
    ['CQRS', ['Separate models for booking and browsing.', 'Tách mô hình đặt và xem lịch.']],
    [['Projection', 'Bản chiếu'], ['Rows prepared for the schedule.', 'Dòng chuẩn bị sẵn cho lịch.']],
    [['Read lag', 'Độ trễ đọc'], ['Time until a change appears.', 'Thời gian chờ thay đổi hiện lên.']],
    [['Rebuild', 'Dựng lại'], ['Create a fresh list from the source.', 'Tạo danh sách mới từ dữ liệu gốc.']],
  ],
  tomTat: [
    ['Measure the query before adding a table.', 'Đo truy vấn trước khi thêm bảng.'],
    ['Keep booking rules on the write side.', 'Giữ quy tắc đặt phòng ở bên ghi.'],
    ['Prepare the fields the page needs.', 'Chuẩn bị đúng trường trang cần.'],
    ['Allow for lag when updates run later.', 'Tính tới độ trễ khi cập nhật sau.'],
    ['Compare each row after rebuilding.', 'So từng dòng sau khi dựng lại.'],
  ],
  lien: [
    link('software-architecture', 'swarch-8-4-nhat-quan-cuoi', '8.4 · Delayed reads', '8.4 · Đọc dữ liệu trễ'),
    link('software-architecture', 'swarch-9-3-outbox-inbox', '9.3 · Sending confirmations', '9.3 · Chuyển tin xác nhận'),
  ],
});
