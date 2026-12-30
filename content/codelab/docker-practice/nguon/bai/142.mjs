// 14.2
export default [
{ kind:"read",
  title:["An expiry check","Kiểm hạn dùng"],
  terms:[],
  story:["A developer checks Redis after storing a plan. The key exists and no expiration was requested.","Bạn lập trình kiểm Redis sau khi lưu kế hoạch. Khoá đang tồn tại và chưa ai đặt hạn."],
  ask:["What does the time result mean?","Kết quả thời gian nói gì?"],
  answer:[
    ["Ping confirms access. TTL uses minus one for a key without expiry.","Ping xác nhận kết nối. TTL dùng số âm một cho khoá không có hạn."],
    ["A missing key gives minus two. A positive value counts remaining seconds.","Khoá vắng trả âm hai. Số dương đếm giây còn lại."],
    ["Check expiry separately from service health.","Hãy kiểm hạn dùng riêng với sức khoẻ dịch vụ."]],
  hints:[
    ["Read both commands","Đọc cả hai lệnh"],
    ["Notice the sign","Chú ý dấu"]],
  mistakes:[
    ["You trust ping. It checks the server.","Bạn tin ping vì đã trả lời. Thật ra nó chỉ kiểm máy chủ."],
    ["You read a negative time as expired. The key exists.","Bạn đọc số âm là hết hạn vì quen đếm ngược. Thật ra khoá còn tồn tại."]],
  options:[
    ["The key has no expiry","Khoá chưa có hạn"],
    ["Redis is still booting","Redis còn đang bật"],
    ["The key already expired","Khoá đã hết hạn"],
    ["The key expires in one second","Khoá hết hạn sau một giây"]],
  show:"c142a#doc" },
{ kind:"predict",
  title:["Two init scripts","Hai script khởi tạo"],
  terms:[],
  story:["A developer adds 02.sql to the init folder of a working Postgres database. She replaces the container with the same data volume and sets a new initial password. She has run no SQL by hand and wants to know whether the new password will work at the next login.","Bạn lập trình thêm 02.sql vào thư mục khởi tạo của Postgres đang dùng. Bạn ấy thay container, giữ volume và đặt mật khẩu khởi tạo mới. Bạn ấy chưa chạy SQL bằng tay và muốn biết lần tới đăng nhập bằng mật khẩu mới được chưa."],
  ask:["What changes in the database?","Trong cơ sở dữ liệu thay đổi gì?"],
  answer:[
    ["The entrypoint skips initialisation on existing data.","Entrypoint bỏ qua khởi tạo khi đã có dữ liệu."],
    ["Both the initial password and script runner belong to first boot.","Cả mật khẩu ban đầu lẫn lượt chạy script đều thuộc lần bật đầu."],
    ["Use a migration and an explicit password change after testing a backup.","Hãy thử bản sao lưu rồi dùng migration và đổi mật khẩu trực tiếp."]],
  hints:[
    ["Is data fresh?","Dữ liệu mới tinh không?"],
    ["Who runs init?","Ai chạy init?"]],
  mistakes:[
    ["You replace the container. Data survives.","Bạn thay container vì muốn khởi tạo lại. Thật ra dữ liệu vẫn còn."],
    ["You rename the file. The folder is skipped.","Bạn đổi tên tệp vì tưởng đã chạy rồi. Thật ra cả thư mục bị bỏ qua."]],
  options:[
    ["Neither applies","Cả hai đều chưa áp dụng"],
    ["Only the password changes","Chỉ mật khẩu đổi"],
    ["Only the new script runs","Chỉ script mới chạy"],
    ["Both changes apply","Cả hai đều áp dụng"]] },
{ kind:"order",
  title:["A disposable mailbox","Hộp thư thử"],
  terms:[],
  story:["A developer tests a password reset in Compose. Mailpit is named mail and only its web UI is published to localhost:28142. SMTP listens on 1025 inside. The browser must show the reset link without sending mail to an external provider.","Bạn lập trình thử đặt lại mật khẩu bằng Compose. Mailpit tên mail, chỉ giao diện web ra localhost:28142. SMTP nghe cổng 1025 bên trong. Trình duyệt phải hiện đường đặt lại mà không gửi thư ra bên ngoài."],
  ask:["Order host setting, port setting, request and review.","Xếp đặt máy nhận, đặt cổng, gửi yêu cầu rồi xem thư."],
  answer:[
    ["The app sends to mail on its service port. The browser uses the published UI.","Ứng dụng gửi tới mail qua cổng dịch vụ. Trình duyệt dùng cổng web được công bố."],
    ["The host port is for reading messages, so the app cannot use it for SMTP.","Cổng trên máy dành cho đọc thư nên ứng dụng không dùng nó để gửi SMTP."],
    ["Test the reset link without delivering real mail.","Thử đường dẫn đặt lại mà không gửi thư thật."]],
  hints:[
    ["Who sends?","Ai gửi?"],
    ["Who reads?","Ai đọc?"]],
  mistakes:[
    ["You use localhost in app. It points back to app.","Bạn dùng localhost vì cùng máy. Thật ra nó trỏ về app."],
    ["You use the UI port. It speaks HTTP.","Bạn dùng cổng web vì đã mở. Thật ra nó nói HTTP."]],
  steps:["SMTP_HOST=mail","SMTP_PORT=1025","Request a reset for a test account","Open http://localhost:28142"] },
{ kind:"manual",
  title:["A short-lived plan","Kế hoạch có hạn"],
  terms:[],
  story:["The cache holds a permanent plan. A shift change needs the new plan to expire in an hour.","Cache đang giữ kế hoạch vô thời hạn. Đổi ca xong thì kế hoạch mới phải hết hạn sau một giờ."],
  answer:[
    ["SET with EX changes value and expiry together.","SET đi với EX đổi giá trị và hạn trong một lượt."],
    ["A plain SET removes the old expiry. A separate command can leave a gap.","SET trần bỏ hạn cũ. Tách hai lệnh có thể tạo khoảng hở."],
    ["Check the countdown again before blaming eviction.","Kiểm lại thời gian còn lại trước khi nghi Redis đẩy khoá."]],
  hints:[
    ["Read the key","Đọc khoá"],
    ["Count seconds","Đếm giây"]],
  mistakes:[
    ["You use minutes. EX takes seconds.","Bạn ghi phút vì nghĩ theo giờ. Thật ra EX nhận giây."],
    ["You set TTL first. SET clears it.","Bạn đặt hạn trước vì tiện. Thật ra SET xoá hạn."]],
  lab:"c142a",
  hide:true,
  steps:[
    ["Read plan from `dkp-c142a-cache`.","Đọc plan từ `dkp-c142a-cache`."],
    ["Use redis-cli to set plan to evening with `EX 3600`.","Dùng redis-cli đặt plan thành evening với `EX 3600`."],
    ["Check the remaining TTL. The checker also uses Node to show whole minutes.","Kiểm thời gian TTL còn lại. Bộ kiểm còn dùng Node để tính số phút làm tròn lên."]] },
{ kind:"manual",
  title:["A second copy","Bản thứ hai"],
  terms:[],
  story:["A team needs to prove a roster dump works. Its database clinic is running on dkp-c142b-db with user postgres.","Nhóm cần chứng minh bản sao danh sách dùng được. Cơ sở dữ liệu clinic đang chạy trên dkp-c142b-db với user postgres."],
  answer:[
    ["Custom format works with pg_restore. The host handles redirection.","Dạng custom dùng với pg_restore. Máy ngoài xử lý chuyển hướng."],
    ["Plain SQL needs psql. Without `-i` the archive cannot reach the restore command.","SQL thuần cần psql. Thiếu `-i` thì bản lưu không tới lệnh phục hồi."],
    ["For a production drill use a separate server.","Khi diễn tập cho hệ thống thật hãy dùng máy chủ riêng."]],
  hints:[
    ["Check format","Kiểm định dạng"],
    ["Find the target","Tìm đích"]],
  mistakes:[
    ["You use a terminal for binary data. It may alter bytes.","Bạn dùng terminal vì quen tay. Thật ra byte có thể bị đổi."],
    ["You restore to clinic. Existing tables conflict.","Bạn phục hồi vào clinic vì quen tên. Thật ra bảng có sẵn sẽ xung đột."]],
  lab:"c142b",
  hide:true,
  steps:[
    ["Dump clinic with `pg_dump -Fc` to `roster.dump` on the host.","Dùng `pg_dump -Fc` lưu clinic thành `roster.dump` trên máy."],
    ["Create proof in the same container.","Tạo proof trong cùng container."],
    ["Restore into proof and compare the sum of roster.n.","Khôi phục vào proof rồi so tổng roster.n."]] },
{ kind:"incident",
  title:["An older client","Client cũ hơn"],
  terms:[],
  story:["A local pg_dump 14 refused to export clinic. The operator compares the tools inside the running container.","pg_dump 14 trên máy từ chối xuất clinic. Người vận hành so các công cụ trong container đang chạy."],
  ask:["Which tool is suitable here?","Công cụ nào phù hợp?"],
  answer:[
    ["The container has a matching major version of pg_dump.","Container có pg_dump cùng phiên bản lớn với máy chủ."],
    ["A password cannot upgrade a client. Redis uses another protocol and psql is a query tool.","Mật khẩu không nâng cấp client. Redis dùng giao thức khác còn psql là công cụ truy vấn."],
    ["Check major versions before replacing a database image.","Kiểm phiên bản lớn trước khi thay ảnh cơ sở dữ liệu."]],
  hints:[
    ["Compare majors","So phiên bản lớn"],
    ["Identify the export tool","Tìm công cụ xuất"]],
  mistakes:[
    ["You change credentials. The mismatch stays.","Bạn đổi mật khẩu vì không xuất được. Thật ra phiên bản vẫn lệch."],
    ["You upgrade the server. The gap grows.","Bạn nâng máy chủ vì muốn tương thích. Thật ra chênh lệch càng lớn."]],
  options:[
    ["The container’s pg_dump","pg_dump trong container"],
    ["The local pg_dump with a new password","pg_dump trên máy với mật khẩu mới"],
    ["The container’s redis-cli","redis-cli trong container"],
    ["The local psql with a longer timeout","psql trên máy với thời hạn dài hơn"]],
  show:"c142b#loi" },
{ kind:"incident",
  title:["Choosing a service","Chọn dịch vụ cho buổi thử"],
  terms:[],
  story:["A team needs a database browser for a short review, an AMQP queue for workers and an S3-compatible store for uploads. The existing MongoDB and MySQL instances are already running. The team wants to use local services so that neither the test messages nor the uploaded files reach production.","Nhóm cần giao diện duyệt bảng trong buổi kiểm, hàng đợi AMQP cho worker và kho tương thích S3 cho tệp tải lên. MongoDB và MySQL đã chạy sẵn. Nhóm cần dịch vụ tại chỗ để cả tin nhắn thử lẫn tệp tải lên đều không tới hệ thống thật."],
  ask:["Which tools fit in that order?","Bộ nào phù hợp theo thứ tự đó?"],
  options:["Adminer, RabbitMQ, MinIO","Mailpit, Redis, MongoDB","Adminer, MySQL, Mailpit","RabbitMQ, Adminer, Redis"],
  answer:[
    ["Adminer provides the browser, RabbitMQ speaks AMQP and MinIO offers S3 APIs.","Adminer cho duyệt bảng, RabbitMQ dùng AMQP và MinIO có API S3."],
    ["Mailpit catches mail. MySQL and MongoDB store records. Redis alone does not supply the requested AMQP and S3 interfaces.","Mailpit bắt thư. MySQL và MongoDB lưu bản ghi. Redis không cung cấp hai giao diện AMQP và S3 đang cần."],
    ["Check official image names, initial credentials and storage paths for each service.","Kiểm tên ảnh chính thức, thông tin khởi tạo và đường lưu trữ từng dịch vụ."]],
  hints:[
    ["Match each protocol","Ghép từng giao thức"],
    ["Who reads the tables?","Ai đọc bảng?"]],
  mistakes:[
    ["You pick Redis for speed. The client speaks AMQP.","Bạn chọn Redis vì nhanh. Thật ra client cần AMQP."],
    ["You expose Adminer. It needs private access.","Bạn mở Adminer ra mạng vì tiện. Thật ra trang này cần giới hạn truy cập."]] },
{ kind:"interview",
  title:["A dev stack","Bộ dịch vụ dev"],
  terms:[],
  ask:["How do you choose services for a local integration demo?","Bạn chọn dịch vụ cho buổi thử tích hợp tại chỗ thế nào?"],
  answer:[
    ["I set up Postgres for orders and Redis for a disposable cache. I checked readiness with pg_isready and redis-cli ping. I kept the database on a named volume and exposed just the admin page on loopback for a short review. For storage I used a local S3 service and checked uploads from the app. That saved cloud costs but missed some provider behavior. I pinned each image and kept a tested copy after seeing a community image disappear from its registry.","Em từng dựng Postgres cho đơn hàng và Redis làm cache bỏ được. Em kiểm bằng pg_isready và redis-cli ping. Dữ liệu nằm trên volume có tên, chỉ trang quản trị mở ở loopback lúc duyệt. Em dùng dịch vụ S3 tại chỗ rồi thử tải lên từ ứng dụng. Cách này tiết kiệm tiền nhưng bỏ sót vài khác biệt của nhà cung cấp. Sau lần một ảnh cộng đồng biến mất, em ghim phiên bản và giữ bản sao đã kiểm."]],
  hints:[
    ["Choose by purpose","Chọn theo công việc"],
    ["Check image origin","Kiểm nguồn ảnh"]],
  mistakes:[
    ["You trust every tag. Publishers can remove it.","Bạn tin mọi tag vì từng kéo được. Thật ra nhà phát hành có thể gỡ."],
    ["You expose Adminer. It grants database access.","Bạn mở Adminer vì tiện quản trị. Thật ra nó cho truy cập cơ sở dữ liệu."]],
  follow:["What if the object store image disappears?","Nếu ảnh kho đối tượng biến mất thì sao?"],
  followAnswer:["I would check the official release policy and switch to a tested mirror or compatible service.","Em xem chính sách phát hành rồi chuyển sang bản sao đã kiểm hoặc dịch vụ tương thích."],
  rubric:[
    ["Checks readiness","Kiểm sẵn sàng"],
    ["Limits exposure","Giới hạn cổng"],
    ["Plans replacement","Dự tính thay thế"]] },
]
