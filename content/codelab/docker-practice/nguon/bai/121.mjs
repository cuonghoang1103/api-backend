// 12.1
export default [
{ kind:"read",
  title:["The silent launch","Lượt bật im lặng"],
  terms:[],
  story:["An operator tries to run a new tally tool. It leaves an empty log and a container in the list.","Người trực chạy công cụ đếm mới. Log trống nhưng danh sách vẫn có container."],
  ask:["What should she read next?","Bạn ấy nên đọc gì tiếp?"],
  answer:[
    ["Created points to a failure before the program ran. Read the runtime error.","Created chỉ lỗi trước khi chương trình chạy. Hãy đọc lỗi lúc khởi động."],
    ["There is no app trace yet. Queue and HTTP traffic come later.","Chưa có vết lỗi ứng dụng. Hàng đợi và HTTP thuộc các bước sau."],
    ["Keep the launch error even when a script runs in the background.","Giữ lỗi lúc chạy lệnh ngay cả khi script chạy nền."]],
  hints:[
    ["Read status first.","Đọc trạng thái trước."],
    ["Did the program run?","Chương trình đã chạy chưa?"]],
  mistakes:[
    ["You read more logs.","Bạn đọc thêm log vì chưa thấy lỗi. Thật ra mã chưa chạy."],
    ["You restart immediately.","Bạn bật lại ngay vì muốn thử lần nữa. Thật ra cần giữ lỗi ban đầu."]],
  options:[
    ["State.Error and the launch error","State.Error và lỗi lúc chạy lệnh"],
    ["The last application stack trace","Vết ngăn xếp cuối của ứng dụng"],
    ["The worker queue length","Độ dài hàng đợi của worker"],
    ["The HTTP access log","Log truy cập HTTP"]],
  show:"c121a#state",
  difficulty:"MEDIUM" },
{ kind:"predict",
  title:["Two exit codes","Hai mã thoát"],
  terms:["exit code"],
  story:["A tester runs an image with an unknown Docker flag. Next she runs the same image with a valid command that exits 1. The script captures the exit code after each attempt and must tell a bad command line from an application failure.","Bạn kiểm thử chạy ảnh với cờ Docker không tồn tại. Sau đó bạn ấy chạy cùng ảnh bằng lệnh hợp lệ tự thoát mã 1. Script ghi mã thoát sau từng lượt để phân biệt lỗi dòng lệnh với lỗi ứng dụng."],
  ask:["Which pair of exit codes should the test script record, in order?","Script thử phải ghi cặp mã thoát nào theo đúng thứ tự?"],
  answer:[
    ["Docker rejects the flag with 125. The second command returns its own code.","Docker từ chối cờ với mã 125. Lệnh sau trả mã của chính nó."],
    ["127 and 126 concern missing or unusable commands. Only the second run executes the program.","127 và 126 liên quan lệnh thiếu hoặc không chạy được. Chỉ lượt sau thực thi chương trình."],
    ["Save the shell status immediately after a failed launch.","Lưu mã của shell ngay sau lệnh khởi động lỗi."]],
  hints:[
    ["Who rejects the flag?","Ai từ chối cờ?"],
    ["Which process returns 1?","Tiến trình nào trả mã 1?"]],
  mistakes:[
    ["You assume 127.","Bạn chọn 127 vì thấy chữ unknown. Thật ra cờ sai khác lệnh thiếu."],
    ["You inspect both containers.","Bạn tìm cả hai container vì đã gõ run. Thật ra lượt đầu chưa tạo được."]],
  options:["125, 1","127, 1","126, 125","1, 1"],
  difficulty:"MEDIUM" },
{ kind:"order",
  title:["Evidence before action","Bằng chứng trước khi sửa"],
  terms:[],
  story:["A renderer stops during a job. The on-call guide asks for status, exit and memory evidence, the last ten lines and finally the image ID. The container is named render and the team wants the evidence before trying the customer file again.","Bộ kết xuất dừng giữa tác vụ. Hướng dẫn trực ca yêu cầu trạng thái, mã thoát và dấu hiệu thiếu RAM, mười dòng cuối rồi mã ảnh. Container tên render và nhóm cần giữ bằng chứng trước khi chạy lại với tệp của khách."],
  ask:["Order the four commands for the handover record.","Xếp bốn lệnh để lập bản ghi bàn giao cho ca sau."],
  answer:[
    ["Status tells you whether the code ran. Exit and memory evidence guide the log search.","Trạng thái cho biết mã đã chạy chưa. Mã thoát và dấu hiệu thiếu RAM hướng dẫn cách đọc log."],
    ["Reading logs first misses startup failures. An image ID gives no exit reason.","Đọc log trước dễ bỏ sót lỗi khởi động. Mã ảnh không cho biết lý do thoát."],
    ["Save this evidence before replacing anything.","Lưu các dấu vết này trước khi thay đổi."]],
  hints:[
    ["Find the state column.","Tìm cột trạng thái."],
    ["Look for two fields together.","Tìm hai trường đi cùng nhau."]],
  mistakes:[
    ["You use ps alone.","Bạn dùng ps thường vì muốn xem tiến trình. Thật ra nó bỏ qua container đã dừng."],
    ["You read the image first.","Bạn đọc ảnh trước vì vừa phát hành. Thật ra mã ảnh chưa chỉ ra lỗi."]],
  steps:["docker ps -a --filter name=render","docker inspect render -f '{{.State.ExitCode}} {{.State.OOMKilled}}'","docker logs render --tail 10","docker inspect render -f '{{.Image}}'"] },
{ kind:"manual",
  title:["A missing tool","Công cụ vắng mặt"],
  terms:[],
  story:["A tally container never starts. Setup leaves the failed container and a launch transcript in launch.txt.","Container đếm không lên. Setup giữ container lỗi và bản ghi lần chạy trong launch.txt."],
  lab:"c121a",
  steps:[
    ["Read status and State.Error for dkp-c121a-tally.","Đọc trạng thái và State.Error của dkp-c121a-tally."],
    ["Compare the requested command with the tools in alpine:3.20.","So lệnh được gọi với công cụ trong alpine:3.20."],
    ["Run the corrected command in dkp-c121a-fixed with label dkp.lab=c121a. Keep the failed container and the arguments -c /etc/hostname.","Chạy lệnh đã sửa trong dkp-c121a-fixed với nhãn dkp.lab=c121a. Giữ container lỗi và các đối số -c /etc/hostname."]],
  answer:[
    ["The command name is misspelled. The runtime cannot find it on PATH.","Tên lệnh bị gõ sai. Trình chạy không tìm thấy nó trên PATH."],
    ["More RAM cannot fix a name. Restart repeats the stored command.","Thêm RAM không sửa được tên. Bật lại lặp lệnh đã lưu."],
    ["Keep the failed instance until the new one passes.","Giữ bản lỗi tới khi bản mới qua kiểm."]],
  hints:[
    ["Read the exact spelling.","Đọc từng chữ trong tên lệnh."],
    ["Compare with wc.","So với wc."]],
  mistakes:[
    ["You inspect only log output.","Bạn chỉ xem log vì muốn tìm lỗi. Thật ra tiến trình chưa chạy."],
    ["You retry unchanged.","Bạn thử lại vì nghi lỗi thoáng qua. Thật ra tên sai còn nguyên."]],
  hide:true,
  phut:20 },
{ kind:"manual",
  title:["A process that stopped","Tiến trình đã dừng"],
  terms:["exit code"],
  story:["A recording job stopped and the operator wants to know whether it crashed. Setup keeps the job and the stop command in action.txt.","Tác vụ ghi hình đã dừng và người trực muốn biết nó có sập không. Setup giữ tác vụ và lệnh dừng trong action.txt."],
  lab:"c121b",
  show:"c121b#symptom",
  steps:[
    ["Read the status, code and OOM flag of dkp-c121b-camera.","Đọc trạng thái, mã và cờ OOM của dkp-c121b-camera."],
    ["Compare with action.txt and the logs.","So với action.txt và log."],
    ["Write the signal name in signal.txt and keep the container stopped.","Ghi tên tín hiệu vào signal.txt và giữ container ở trạng thái dừng."]],
  answer:[
    ["The stop command sent SIGTERM. With init forwarding the signal, 143 fits 128 plus 15.","Lệnh dừng gửi SIGTERM. Khi init chuyển tín hiệu, mã 143 khớp 128 cộng 15."],
    ["SIGINT would give 130. SIGKILL would give 137. Neither fits the record.","SIGINT cho 130. SIGKILL cho 137. Cả hai đều không khớp bản ghi."],
    ["Correlate codes with an action record. A program can also choose an exit code.","Đối chiếu mã với bản ghi thao tác. Chương trình cũng có thể tự chọn mã thoát."]],
  hints:[
    ["Subtract 128.","Trừ 128."],
    ["Read the stop command.","Đọc lệnh dừng."]],
  mistakes:[
    ["You blame memory.","Bạn đổ cho RAM vì mã lớn. Thật ra cờ OOM và thao tác cho manh mối khác."],
    ["You start again.","Bạn bật lại vì muốn tái hiện. Thật ra trạng thái cũ sẽ đổi."]],
  hide:true,
  phut:20 },
{ kind:"incident",
  title:["A native crash","Lỗi thư viện native"],
  terms:["exit code"],
  difficulty:"HARD",
  story:["A map renderer exits with code 139 after loading a native extension. The kernel reports a segmentation fault at the same time. The latest release changed the extension. The team has both versions and a customer input that reliably triggers the problem.","Bộ vẽ bản đồ thoát mã 139 sau khi nạp thư viện native. Nhân báo lỗi truy cập bộ nhớ cùng lúc. Bản phát hành mới nhất đã đổi thư viện. Nhóm có cả hai bản và đầu vào của khách luôn gây lỗi."],
  ask:["Which test best isolates the change while keeping the other inputs fixed?","Phép thử nào khoanh vùng thay đổi tốt nhất khi giữ nguyên các đầu vào khác?"],
  answer:[
    ["139 fits signal 11. Replay the same input with just the extension changed.","139 khớp tín hiệu 11. Chạy lại cùng đầu vào và chỉ đổi thư viện."],
    ["CPU, ports and log rotation do not test the reported memory fault.","CPU, cổng và xoay log không kiểm được lỗi truy cập bộ nhớ đã báo."],
    ["Preserve the failing input and compare the two builds on a test machine.","Giữ đầu vào gây lỗi và so hai bản dựng trên máy thử."]],
  hints:[
    ["What changed?","Thứ gì vừa đổi?"],
    ["Which layer ran?","Mã đã chạy tới tầng nào?"]],
  mistakes:[
    ["You raise RAM.","Bạn tăng RAM vì nghe lỗi bộ nhớ. Thật ra truy cập sai địa chỉ khác hết RAM."],
    ["You change several settings.","Bạn đổi nhiều thứ vì muốn hết lỗi nhanh. Thật ra khó biết thứ nào có tác dụng."]],
  options:[
    ["Replay with the previous extension","Chạy lại với thư viện trước đó"],
    ["Raise the CPU share of the renderer","Tăng trọng số CPU của bộ vẽ bản đồ"],
    ["Change the port mapping","Đổi ánh xạ cổng"],
    ["Disable log rotation","Tắt xoay log"]] },
{ kind:"interview",
  title:["Four layers","Bốn tầng chẩn đoán"],
  terms:[],
  ask:["How do you narrow down a container failure under pressure?","Bạn khoanh vùng lỗi container thế nào khi đang trực ca?"],
  answer:[
    ["I start with the state and exit code. On a label printer I saw a created container with no logs, so I checked the image contents and the configured command first. A running process with an error would have sent me to the application logs, and a timeout would have led me to the network and other services. I changed one command and replayed the failed job. Saving evidence took a minute but gave the next shift a clear record and a regression test.","Em bắt đầu bằng trạng thái và mã thoát. Với máy in nhãn, em thấy container ở Created và log trống nên kiểm nội dung ảnh rồi lệnh đã cấu hình. Nếu tiến trình chạy rồi báo lỗi, em xem log ứng dụng. Nếu hết thời gian chờ, em kiểm mạng và dịch vụ liên quan. Em sửa đúng một lệnh rồi chạy lại tác vụ lỗi. Lưu dấu vết mất một phút nhưng giúp ca sau có bản ghi rõ ràng và phép thử chống tái lỗi."]],
  rubric:[
    ["Checks state","Kiểm trạng thái"],
    ["Names four layers","Nêu bốn tầng"],
    ["Verifies the fix","Kiểm cách sửa"]],
  follow:["What if customers are waiting?","Nếu khách đang chờ thì sao?"],
  followAnswer:["Save the minimum evidence and restore a known working version if safe.","Lưu bằng chứng tối thiểu rồi phục hồi bản chạy tốt nếu an toàn."],
  hints:[
    ["Start with status.","Bắt đầu bằng trạng thái."],
    ["Describe a single change.","Kể một thay đổi duy nhất."]],
  mistakes:[
    ["You start with logs.","Bạn mở log vì quen tay. Thật ra tiến trình có thể chưa chạy."],
    ["You change everything.","Bạn đổi nhiều thứ vì đang gấp. Thật ra khó xác định nguyên nhân."]] },
]
