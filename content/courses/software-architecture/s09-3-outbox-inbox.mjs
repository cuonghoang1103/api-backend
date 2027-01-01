import { bai, h, p, loi, lan, duLieu, doiChieu, chay, spring, link } from './_chung-v2.mjs';

export default bai({
  lead: [
    'At 09:00, Mai tests LabFlow before her team’s 09:15 demo. She confirms BK-1, the only booking for BETA-402, for 2 hours. At 09:01 the report shows 0 hours. She starts over with the same data and restarts the sender after a crash. The report now shows 4 hours. Where would you look for the cause of each error?',
    'Lúc 09:00, Mai thử LabFlow trước buổi trình bày của nhóm lúc 09:15. Mai xác nhận đơn BK-1 đặt phòng BETA-402 trong 2 giờ. Đây là đơn duy nhất nhưng lúc 09:01, báo cáo hiện 0 giờ. Mai làm lại từ đầu với cùng dữ liệu rồi khởi động lại bên gửi sau sự cố. Lần này báo cáo hiện 4 giờ. Bạn sẽ tìm nguyên nhân từng lỗi ở đâu?',
  ],
  noiDung: [
    h('Look for a message that can still be sent', 'Tìm tin còn có thể gửi'),
    p('In lesson 8.5, we used processed_events to spot a message that arrived twice. Now trace the journey back to the booking service. When it confirms BK-1, it must tell the reporting service about the 2 hours. That report uses a separate database. Imagine the application stops just after saving the booking.',
      'Ở bài 8.5, mình dùng bảng processed_events để phát hiện tin đến 2 lần. Giờ hãy lần ngược về bên đặt phòng. Khi xác nhận BK-1, bên này phải báo cho dịch vụ làm báo cáo biết phòng đã được đặt 2 giờ. Báo cáo dùng cơ sở dữ liệu riêng. Hãy hình dung ứng dụng dừng ngay sau khi lưu đơn.'),
    lan(['A saved booking can leave the report empty.', 'Đơn đã lưu nhưng báo cáo vẫn trống.'],
      [['App', 'Ứng dụng'], ['Room DB', 'CSDL phòng'], ['Report', 'Báo cáo']],
      ['09:00:00', 0, 1, ['Save BK-1', 'Lưu BK-1']],
      ['09:00:01', 0, 0, ['App stops', 'Dừng'], 'stop'],
      ['09:01:00', 2, 2, ['0 hours', '0 giờ']]),
    p('If the application saved only the booking, a sender looking for unsent messages has no record to pick up. Switching the order creates a different problem. The report might count 2 hours for a booking that later fails to commit. We need one decision that covers both the booking and the promise to send.',
      'Nếu ứng dụng chỉ lưu đơn, tiến trình gửi sẽ chẳng tìm được tin nào đang chờ. Đảo thứ tự lại sinh ra lỗi khác. Báo cáo có thể tính 2 giờ cho một đơn mà sau đó lưu thất bại. Ta cần chốt việc đặt phòng và việc phải gửi tin cùng lúc.'),
    p('A transactional outbox is a table of outgoing messages in the booking database. Write BK-1 and a row for evt-1 in the same transaction. If the transaction fails, neither row survives. Once it commits, a new process can find the event even if the original process is gone.',
      'Bảng thư đi cùng giao dịch (transactional outbox) nằm trong cơ sở dữ liệu đặt phòng. Hãy ghi BK-1 và dòng evt-1 trong cùng giao dịch. Nếu giao dịch thất bại, cả 2 dòng đều bị huỷ. Khi đã chốt, tiến trình mới vẫn tìm thấy sự kiện dù tiến trình cũ đã chết.'),
    duLieu(['The sender has a record to recover after the crash.', 'Bên gửi có dòng dữ liệu để đọc lại sau sự cố.'],
      'outbox', ['id', 'booking_id', 'sent'],
      ['08:59:59', []],
      ['09:00:00', [['evt-1', 'BK-1', '0']]],
      ['09:01:00', [['evt-1', 'BK-1', '0']]],
      ['09:02:01', [['evt-1', 'BK-1', '1']]]),
    h('Why does the report show 4 hours?', 'Vì sao báo cáo hiện 4 giờ?'),
    p('The sender hands evt-1 to a message broker, a service that holds messages for delivery. The broker accepts it. Before the sender can mark the outbox row as sent, the process dies. On restart, the row still looks pending. Sending again is the safe choice because the sender cannot tell whether the first attempt succeeded.',
      'Bên gửi chuyển evt-1 cho trạm chuyển tin (message broker), nơi giữ tin để chuyển tiếp. Trạm đã nhận tin nhưng tiến trình chết trước khi đánh dấu dòng outbox là đã gửi. Khi khởi động lại, dòng ấy vẫn hiện đang chờ. Bên gửi chưa biết lần trước đã thành công chưa nên chọn gửi lại.'),
    lan(['Both deliveries carry the same event ID.', 'Cả 2 lượt gửi đều mang mã evt-1.'],
      [['Sender', 'Bên gửi'], ['Broker', 'Trạm tin'], ['Restart', 'Gửi lại']],
      ['09:01:01', 0, 1, 'evt-1'],
      ['09:01:02', 0, 0, ['Stops', 'Dừng'], 'stop'],
      ['09:02:00', 2, 1, 'evt-1'],
      ['09:02:01', 2, 2, 'sent=1']),
    p('This is at-least-once delivery. With a working retry mechanism and eventual recovery, a saved message can arrive more than once. If the report adds 2 hours on every delivery, the total reaches 4. The reporting service needs to recognise a repeat even after its own restart.',
      'Đây là cách giao ít nhất một lần (at-least-once delivery). Khi hệ thống phục hồi và cơ chế thử lại hoạt động, cùng một tin có thể đến nhiều lần. Nếu báo cáo cộng 2 giờ mỗi lượt thì tổng thành 4 giờ. Bên báo cáo cần nhận ra tin trùng kể cả sau khi khởi động lại.'),
    h('A receipt for each report', 'Biên nhận riêng cho từng báo cáo'),
    p('An inbox is the receiving service’s record of messages it has handled. Use processed_events with a unique pair of consumer_group and event_id. The first identifies the reader, here the usage report. The second identifies the event, here evt-1. A different reader, such as the reminder service, can handle the same event once for its own purpose.',
      'Bảng thư đến (inbox) là sổ ghi những tin bên nhận đã xử lý. Dùng processed_events với cặp duy nhất consumer_group và event_id. Mã đầu chỉ bên đọc, ở đây là báo cáo sử dụng phòng. Mã sau chỉ sự kiện, ở đây là evt-1. Bên nhắc lịch vẫn có thể xử lý evt-1 một lần cho việc riêng của mình.'),
    p('Insert the receipt and update lab_usage_v1 in the same transaction. If the receipt already exists, skip the update. Acknowledge delivery only after committing. If the receiver crashes before commit, both changes roll back. If it crashes afterwards, the receipt protects the total when the message comes back.',
      'Hãy ghi biên nhận và cập nhật lab_usage_v1 trong cùng giao dịch. Nếu biên nhận đã có, bỏ qua lần cộng này. Chỉ báo đã nhận tin sau khi chốt. Nếu bên nhận chết trước lúc chốt, cả 2 thay đổi đều bị huỷ. Nếu chết sau đó, biên nhận giúp giữ đúng tổng giờ khi tin đến lại.'),
    doiChieu(['Another case. The receiver loses its reply, but the total stays at 2 hours.', 'Một tình huống khác. Bên nhận mất phản hồi nhưng tổng vẫn là 2 giờ.'],
      [['No inbox', 'Thiếu inbox'], ['With inbox', 'Có inbox']],
      ['09:01:03 ‧ evt-1', '09:01:03 ‧ evt-1'],
      [['Add 2 hours', 'Cộng 2 giờ'], ['Save receipt + 2 h', 'Lưu biên nhận + 2 giờ']],
      [['Lost reply ✕', 'Mất phản hồi ✕'], ['Lost reply ✕', 'Mất phản hồi ✕']],
      ['09:02:01 ‧ evt-1', '09:02:01 ‧ evt-1'],
      [['4 hours', '4 giờ'], ['Still 2 hours', 'Vẫn 2 giờ']]),
    duLieu(['The retry leaves just one receipt.', 'Thử lại vẫn chỉ có 1 biên nhận.'],
      'processed_events', ['consumer_group', 'event_id'],
      ['09:01:02', []],
      ['09:01:03', [['usage', 'evt-1']]],
      ['09:02:01', [['usage', 'evt-1']]]),
    h('Kill the process at three points', 'Giết tiến trình ở 3 thời điểm'),
    p('Use Node 22 with node:sqlite available on a system that supports SIGKILL. Save the file below in an empty directory. The main program creates a temporary SQLite database and starts a child for each crash. The wire table stands in for a broker. Each insert into it commits independently of the outbox update. The experiment uses one database file to make the steps easy to inspect.',
      'Dùng Node 22 có sẵn node:sqlite trên hệ thống hỗ trợ tín hiệu dừng tiến trình SIGKILL. Lưu tệp dưới đây trong thư mục trống. Chương trình chính tạo cơ sở dữ liệu SQLite tạm rồi mở một tiến trình con cho mỗi lần gây lỗi. Bảng wire đóng vai trạm chuyển tin. Lần ghi vào wire và lần cập nhật outbox là 2 giao dịch riêng. Ví dụ dùng một tệp cơ sở dữ liệu để bạn dễ kiểm tra từng bước.'),
    p('Before running it, predict the number of messages on the wire after the last restart. The child dies after saving the booking alone, after saving both rows, and after handing over the message. Each time the parent reopens the database to inspect what survived.',
      'Trước khi chạy, bạn đoán sau lần khởi động lại cuối cùng sẽ có bao nhiêu tin trong wire? Lần đầu, tiến trình con dừng khi vừa lưu đơn. Lần sau, nó dừng khi vừa lưu cả 2 dòng. Lần cuối, nó dừng khi vừa chuyển tin. Mỗi lần, chương trình chính mở lại cơ sở dữ liệu để xem còn gì.'),
    chay('Delivery.mjs', `import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';

function send(db, crash) {
  db.exec("INSERT INTO wire SELECT id FROM outbox WHERE sent = 0");
  if (crash) process.kill(process.pid, 'SIGKILL');
  db.exec("UPDATE outbox SET sent = 1 WHERE sent = 0");
}

function receive(db, id) {
  db.exec("BEGIN");
  try {
    const receipt = db.prepare(
      "INSERT INTO processed_events VALUES ('usage', ?) " +
      "ON CONFLICT(consumer_group, event_id) DO NOTHING"
    ).run(id);
    if (receipt.changes === 1) {
      db.exec("UPDATE lab_usage_v1 SET active_hours = active_hours + 2 " +
              "WHERE lab_id = 'BETA-402'");
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const [mode, path] = process.argv.slice(2);
if (mode) {
  const db = new DatabaseSync(path);
  if (mode === 'send') {
    send(db, true);
  } else {
    db.exec("BEGIN; INSERT INTO bookings VALUES ('BK-1')");
    if (mode === 'together') {
      db.exec("INSERT INTO outbox VALUES ('evt-1', 'BK-1', 0)");
    }
    db.exec("COMMIT");
    process.kill(process.pid, 'SIGKILL');
  }
}

const dir = mkdtempSync('./lab-');
const file = dir + '/lab.db';
let db = new DatabaseSync(file);
db.exec(\`
  CREATE TABLE bookings(id TEXT PRIMARY KEY);
  CREATE TABLE outbox(
    id TEXT PRIMARY KEY, booking_id TEXT, sent INTEGER
  );
  CREATE TABLE wire(id TEXT);
  CREATE TABLE processed_events(
    consumer_group TEXT, event_id TEXT,
    PRIMARY KEY(consumer_group, event_id)
  );
  CREATE TABLE lab_usage_v1(
    lab_id TEXT PRIMARY KEY, active_hours INTEGER
  );
  INSERT INTO lab_usage_v1 VALUES ('BETA-402', 0);
\`);

function crashAt(step) {
  db.close();
  const child = spawnSync(process.execPath,
    [...process.execArgv, process.argv[1], step, file]);
  if (child.signal !== 'SIGKILL') {
    throw new Error(String(child.stderr));
  }
  db = new DatabaseSync(file);
  const row = db.prepare(\`
    SELECT (SELECT count(*) FROM bookings) AS bookings,
           (SELECT count(*) FROM outbox WHERE sent = 0) AS pending,
           (SELECT count(*) FROM wire) AS deliveries
  \`).get();
  console.log(step, row.bookings, row.pending, row.deliveries);
}

console.log('crash bookings pending deliveries');
crashAt('split');
db.exec("DELETE FROM bookings");
crashAt('together');
crashAt('send');
send(db, false);
for (const { id } of db.prepare("SELECT id FROM wire").all()) {
  receive(db, id);
  const { active_hours } = db.prepare(
    "SELECT active_hours FROM lab_usage_v1 WHERE lab_id = 'BETA-402'"
  ).get();
  console.log(id, 'hours=' + active_hours);
}
db.close();
rmSync(dir, { recursive: true });`, `crash bookings pending deliveries
split 1 0 0
together 1 1 0
send 1 1 1
evt-1 hours=2
evt-1 hours=2`),
    p('The split run leaves a booking and no pending message. We clear that booking to start the next run from scratch. The together run leaves a pending row. After the send crash there is already a delivery, yet the row is still pending. The final send repeats evt-1. Only the first receipt changes the total.',
      'Lượt split để lại đơn mà không có tin chờ. Ta xoá đơn ấy để làm lại từ đầu. Lượt together để lại một dòng chờ. Sau lỗi ở bước send, đã có một lượt giao nhưng dòng ấy vẫn đang chờ. Lần gửi cuối lặp lại evt-1. Chỉ biên nhận đầu tiên làm thay đổi tổng giờ.'),
    p('The example fixes the room and duration so you can follow one event. In LabFlow, include those values in the message and update only the matching room. If the room is missing, roll back the receipt too. Otherwise the next delivery would be skipped even though the report is still wrong.',
      'Ví dụ cố định phòng và thời lượng để bạn theo dõi một sự kiện. Khi làm LabFlow, hãy đưa các giá trị ấy vào tin và chỉ cập nhật đúng phòng. Nếu không tìm thấy phòng, hãy huỷ cả biên nhận. Nếu giữ biên nhận, bên nhận sẽ bỏ qua lần giao sau dù báo cáo vẫn sai.'),
    h('Where to put the Spring Boot transaction', 'Đặt giao dịch Spring Boot ở đâu?'),
    p('Let the booking service own the transaction. Both repositories must use the same database and transaction. Give the event a stable ID at creation. When the sender retries, it reads that ID from the saved row.',
      'Hãy để dịch vụ đặt phòng quản lý giao dịch. Hai nơi lưu dữ liệu phải dùng chung cơ sở dữ liệu và giao dịch. Cấp mã cố định cho sự kiện ngay lúc tạo. Khi thử lại, bên gửi đọc mã ấy từ dòng đã lưu.'),
    spring(`@Transactional
public void confirm(Booking booking) {
    booking.confirm();
    bookings.save(booking);
    outbox.save(BookingConfirmed.from(booking));
}`),
    p('Here BookingConfirmed.from builds a row with the event ID, booking ID, room and duration. On the reporting side, use a separate transaction for the receipt and the update. Sending a message inside confirm cannot make the broker share the database transaction.',
      'Ở đây BookingConfirmed.from tạo dòng gồm mã sự kiện, mã đơn, phòng và thời lượng. Bên báo cáo dùng giao dịch riêng cho biên nhận và cập nhật giờ. Nếu gửi tin ngay trong confirm, trạm chuyển tin vẫn có thể nhận tin trước khi giao dịch lưu đơn thất bại.'),
    loi('A new event ID on every attempt makes a retry look like a new booking. Keep the original event ID even when you restart the sender.',
      'Cấp mã sự kiện mới mỗi lần gửi khiến lần thử lại trông như một đơn mới. Hãy giữ nguyên mã sự kiện kể cả khi khởi động lại bên gửi.'),
    h('What if LabFlow uses Spring Modulith?', 'Nếu LabFlow dùng Spring Modulith thì sao?'),
    p('Spring Modulith 2.x has an event publication registry. For one booking event with two transactional listeners, it records two entries in the booking transaction. Each listener is a piece of code that reacts to the event. If the report succeeds and the reminder fails, the team can see which one still needs attention.',
      'Spring Modulith 2.x có sổ ghi sự kiện (event publication registry). Nếu một sự kiện đặt phòng có 2 bộ lắng nghe giao dịch (transactional listener), sổ ghi 2 dòng ngay trong giao dịch đặt phòng. Mỗi bộ lắng nghe là đoạn mã làm việc khi có sự kiện. Nếu báo cáo đã cập nhật mà nhắc lịch thất bại, nhóm biết còn việc nào cần xử lý.'),
    p('Since 2.0, entries have distinct states for work in progress, completion and failure. FailedEventPublications lets you resubmit failed publications. Automatic republication of outstanding events on restart is off by default. The documentation advises leaving it off when running multiple instances.',
      'Từ 2.0, sổ phân biệt các trạng thái đang xử lý, đã xong và lỗi. Bạn có thể dùng FailedEventPublications để gửi lại những lần thất bại. Chế độ tự gửi lại sự kiện còn tồn khi khởi động lại mặc định tắt. Tài liệu khuyên giữ chế độ này ở trạng thái tắt khi chạy nhiều bản ứng dụng.'),
    h('Sending events outside the application', 'Gửi sự kiện ra ngoài ứng dụng'),
    p('For sending events outside the application, externalization defaults to module-listener. There is also an outbox mode. Check which mode the team uses before deciding where to look for a missing message.',
      'Khi đưa sự kiện ra ngoài ứng dụng, mục externalization mặc định dùng chế độ module-listener và có thêm chế độ outbox. Hãy xem nhóm đang dùng chế độ nào để biết nên tìm tin thất lạc ở đâu.'),
    h('How will the sender find new rows?', 'Bên gửi tìm dòng mới bằng cách nào?'),
    p('A polling publisher checks the table at intervals. This is easy to follow in a small project. Check the age of the oldest unsent row and compare it with the delay Mai can accept. If messages pile up, check the sender before shortening the interval.',
      'Tiến trình gửi định kỳ (polling publisher) cứ cách một khoảng lại đọc bảng. Cách này dễ theo dõi trong đồ án nhỏ. Hãy xem tin chưa gửi lâu nhất đã chờ bao lâu và so với thời gian Mai chấp nhận đợi. Nếu tin ùn lại, bạn nên xem bên gửi có đang chạy không trước khi rút ngắn khoảng chờ.'),
    p('In PostgreSQL, FOR UPDATE SKIP LOCKED lets workers skip rows another worker has locked. It has been available since 9.5. Use it to claim work, since the result can omit rows and gives no consistent view for counting or reporting. With several workers, a cancellation may arrive before the confirmation. If order matters, track the version of each booking and handle missing versions as in lesson 8.5.',
      'Từ PostgreSQL 9.5, FOR UPDATE SKIP LOCKED cho phép tiến trình bỏ qua dòng bên khác đang khoá. Dùng cách này để nhận việc. Kết quả có thể thiếu dòng nên không dùng để đếm hay lập báo cáo. Khi nhiều tiến trình cùng gửi, tin huỷ có thể đến trước tin xác nhận. Nếu thứ tự quan trọng, hãy theo dõi phiên bản từng đơn và xử lý phiên bản bị thiếu như ở bài 8.5.'),
    h('Reading changes as they happen', 'Đọc theo nhật ký thay đổi'),
    p('With change data capture (CDC), a reader follows the database’s record of changes. Consider it when the team already operates such a reader or when repeated queries create measurable load. In Kafka lesson 7.3 you can follow a row through Debezium’s Outbox Event Router, which directs the event to a channel called a topic.',
      'Với cách theo dõi thay đổi dữ liệu (change data capture, CDC), tiến trình đọc theo nhật ký thay đổi của cơ sở dữ liệu. Hãy cân nhắc khi nhóm đã vận hành bộ đọc này hoặc đo được tải do truy vấn lặp lại. Ở bài Kafka 7.3, bạn có thể theo dõi một dòng qua bộ định tuyến Outbox Event Router của Debezium. Bộ này đưa tin tới một kênh (topic).'),
    p('The default columns are id, aggregatetype, aggregateid, type and payload. For BK-1, use evt-1 as id, Booking as aggregatetype and BK-1 as aggregateid. The type is BookingConfirmed and the payload carries the room and duration. The router uses aggregatetype as part of the topic name and aggregateid as the message key. Do not use it with the MongoDB connector.',
      'Các cột mặc định là id, aggregatetype, aggregateid, type và payload. Với đơn BK-1, hãy đặt id là evt-1, aggregatetype là Booking và aggregateid là BK-1. Cột type ghi BookingConfirmed, còn payload chứa phòng và thời lượng. Bộ định tuyến dùng aggregatetype để góp phần đặt tên kênh và dùng aggregateid làm khoá thông điệp. Không dùng bộ này với trình kết nối MongoDB.'),
    h('When can we clean up?', 'Khi nào được dọn bảng?'),
    p('For polling, delete old sent rows in small batches after the agreed recovery period. With CDC, first verify that the reader has passed the changes you intend to remove. Keep inbox receipts for as long as old messages can return. If the team can replay older events, plan for that before deleting receipts.',
      'Với cách đọc định kỳ, hãy xoá từng nhóm nhỏ các dòng đã gửi sau thời hạn khôi phục mà nhóm thống nhất. Với CDC, trước hết hãy kiểm tra bộ đọc đã đi qua các thay đổi định xoá. Giữ biên nhận trong inbox suốt khoảng thời gian tin cũ còn có thể quay lại. Nếu nhóm có thể phát lại tin lâu hơn, hãy tính tới việc ấy trước khi xoá.'),
    p('A team of 5 with one application and one database can usually update the booking and the report in one transaction. The outbox becomes useful when committing a booking must reliably trigger work elsewhere, even after a restart. The inbox matters when repeating that work would change the result.',
      'Nhóm 5 người với một ứng dụng và một cơ sở dữ liệu thường chỉ cần một giao dịch để cập nhật cả đơn lẫn báo cáo. Outbox đáng dùng khi đơn đã chốt phải dẫn tới công việc ở nơi khác, kể cả sau khi khởi động lại. Inbox cần thiết khi làm lại việc ấy sẽ thay đổi kết quả.'),
  ],
  phut: 20,
  viec: [
    ['LabFlow now reports hours of camera use. Sketch a message for a new loan and choose the identifiers for the loan and the event.', 'LabFlow cần báo cáo số giờ mượn máy ảnh. Phác thảo tin cho một lượt mượn mới và chọn mã lượt mượn, mã sự kiện.'],
    ['Change the experiment to stop the receiver after inserting a receipt but before updating the total. Describe what you expect to see on restart.', 'Sửa thí nghiệm để dừng bên nhận sau khi ghi biên nhận nhưng trước khi cập nhật tổng. Mô tả kết quả bạn dự đoán khi khởi động lại.'],
    ['Choose a delivery method and write a cleanup rule for your team. State how long old messages could return.', 'Chọn cách chuyển tin và viết quy tắc dọn bảng cho nhóm. Nêu khoảng thời gian tin cũ còn có thể quay lại.'],
  ],
  goiY: ['Check which writes share a commit. Try the same event ID again and inspect the receipt before comparing totals.', 'Xem những lần ghi nào cùng chốt. Thử lại với cùng mã sự kiện rồi kiểm tra biên nhận trước khi so tổng giờ.'],
  tuKiem: [
    [['Why does send show a pending row and a delivery?', 'Vì sao dòng send vừa có tin chờ vừa có lượt giao?'], ['The sender died after the handoff and before marking the row.', 'Bên gửi chết sau khi chuyển tin và trước khi đánh dấu dòng đã gửi.']],
    [['Why use two columns in the inbox key?', 'Vì sao khoá inbox cần 2 cột?'], ['Each reader needs its own receipt for the same event.', 'Mỗi bên đọc cần biên nhận riêng cho cùng sự kiện.']],
    [['Can the report count rows with SKIP LOCKED?', 'Dùng SKIP LOCKED để đếm dòng báo cáo được không?'], ['No. Locked rows can be missing from the result.', 'Không. Kết quả có thể thiếu các dòng đang bị khoá.']],
  ],
  phongVan: [
    [['Does outbox guarantee exactly one delivery?', 'Outbox có bảo đảm giao đúng một lần không?'], ['I design for at least one delivery. A lost acknowledgement can cause a repeat, so I use a stable event ID and a receipt in the same transaction as the update.', 'Tôi thiết kế cho trường hợp giao ít nhất một lần. Mất phản hồi có thể khiến tin đến lại, nên tôi giữ mã sự kiện và ghi biên nhận cùng giao dịch cập nhật.']],
    [['How do you choose between polling and CDC?', 'Bạn chọn đọc định kỳ hay CDC thế nào?'], ['I start with polling for a small team. I would look at database load and delivery delay before taking on a change reader.', 'Với nhóm nhỏ, tôi bắt đầu bằng cách đọc định kỳ. Tôi sẽ xem tải cơ sở dữ liệu và độ trễ giao tin trước khi thêm bộ đọc thay đổi.']],
    [['When can you delete a receipt?', 'Khi nào bạn xoá được biên nhận?'], ['I would check how far back retries and replays can reach. A message arriving after its receipt was deleted could count twice.', 'Tôi kiểm tra xem nhóm có thể gửi lại tin từ bao lâu trước đó. Nếu tin quay lại sau khi xoá biên nhận, số giờ có thể bị cộng 2 lần.']],
  ],
  tu: [
    ['Outbox', ['Outgoing work saved with the booking.', 'Thư đi lưu cùng đơn đặt.']],
    ['Inbox', ['Receipts for handled events.', 'Biên nhận cho sự kiện đã xử lý.']],
    [['Event ID', 'Mã sự kiện'], ['The same evt-1 on every attempt.', 'Mọi lần thử đều dùng evt-1.']],
    [['Polling publisher', 'Bên gửi định kỳ'], ['Reads pending rows at intervals.', 'Đọc các dòng chờ theo định kỳ.']],
    ['CDC', ['Follows changes in the database.', 'Theo dõi thay đổi trong cơ sở dữ liệu.']],
  ],
  tomTat: [
    ['Commit the booking and outgoing message together.', 'Chốt đơn và thư đi cùng lúc.'],
    ['Keep the event ID on retries.', 'Giữ mã sự kiện khi thử lại.'],
    ['Commit the receipt with the report update.', 'Chốt biên nhận cùng lần cập nhật báo cáo.'],
    ['Choose how to send based on load and delay.', 'Chọn cách gửi theo tải và độ trễ.'],
    ['Keep receipts while old messages can return.', 'Giữ biên nhận khi tin cũ còn có thể quay lại.'],
  ],
  lien: [
    link('software-architecture', 'swarch-8-5-loi-su-kien', '8.5 · Duplicate and out-of-order events', '8.5 · Tin trùng và sai thứ tự'),
    link('kafka', 'kafka-7-3-outbox', 'Kafka 7.3 · The outbox pattern with CDC', 'Kafka 7.3 · Mẫu outbox với CDC'),
    link('distributed-systems', 'dist-8-4-outbox-cdc', 'Distributed Systems 8.4 · Outbox, inbox and CDC', 'Distributed Systems 8.4 · Outbox, inbox và CDC'),
  ],
});
