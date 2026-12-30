// 12.3
export default [
{ kind:"read",
  title:["A healthy page with a red light","Trang chạy nhưng đèn đỏ"],
  terms:["healthcheck"],
  story:["A page answers from inside its container. The healthcheck stays red and the operator reads its most recent result.","Trang trả lời bên trong container. Healthcheck vẫn đỏ và người trực đọc kết quả gần nhất."],
  ask:["Which component failed?","Thành phần nào hỏng?"],
  answer:[
    ["The check reports a missing command while the local page answers.","Phép kiểm báo thiếu lệnh trong khi trang cục bộ trả lời."],
    ["The handler responds. The local check needs no public DNS and the process is still running.","Hàm phục vụ có phản hồi. Phép kiểm tại máy không cần DNS công cộng và tiến trình vẫn chạy."],
    ["Test the check command inside the final image.","Thử lệnh kiểm trong ảnh cuối."]],
  hints:[
    ["Read Health.Log.","Đọc Health.Log."],
    ["Compare the two commands.","So hai lệnh."]],
  mistakes:[
    ["You extend the timeout.","Bạn kéo dài hạn chờ vì đèn đỏ. Thật ra lệnh thiếu vẫn thiếu."],
    ["You blame the handler.","Bạn đổ cho hàm phục vụ vì thấy unhealthy. Thật ra trang vẫn trả lời."]],
  options:[
    ["The check command","Lệnh kiểm"],
    ["The page handler","Hàm phục vụ trang"],
    ["The public DNS server","Máy chủ DNS công cộng"],
    ["The memory allocator","Bộ cấp phát RAM"]],
  show:"c123a#probe",
  difficulty:"MEDIUM" },
{ kind:"predict",
  title:["A short stop","Lần dừng ngắn"],
  terms:["SIGTERM","SIGKILL"],
  story:["A server ignores SIGTERM. Docker waits two seconds and sends SIGKILL. There is no memory pressure.","Máy chủ bỏ qua SIGTERM. Docker chờ hai giây rồi gửi SIGKILL. Máy không thiếu bộ nhớ."],
  ask:["Which evidence fits?","Bằng chứng nào phù hợp?"],
  answer:[
    ["Signal 9 gives 128 plus 9. The stop timeout caused the kill.","Tín hiệu 9 cho 128 cộng 9. Hết hạn dừng dẫn tới cú giết."],
    ["The memory flag is false. Code 143 fits termination by signal 15 and zero fits a clean exit.","Cờ thiếu RAM là false. Mã 143 khớp tín hiệu 15 còn 0 là thoát sạch."],
    ["Compare the stop time with the grace period.","So thời gian dừng với hạn chờ."]],
  hints:[
    ["Which signal ended the process?","Tín hiệu cuối nào kết thúc tiến trình?"],
    ["Was memory exhausted?","Có hết RAM không?"]],
  mistakes:[
    ["You infer OOM.","Bạn kết luận hết RAM vì thấy 137. Thật ra cần kiểm cờ và thời điểm."],
    ["You use the first signal.","Bạn tính theo tín hiệu đầu vì Docker gửi trước. Thật ra tín hiệu cuối mới kết thúc."]],
  options:["137, OOMKilled=false","137, OOMKilled=true","143, OOMKilled=false","0, OOMKilled=false"],
  difficulty:"MEDIUM" },
{ kind:"order",
  title:["A short-lived copy","Bản thử dùng một lần"],
  terms:["Compose"],
  story:["A Compose worker keeps exiting. The operator needs its state, exit facts and recent log before trying the same settings in a shell without starting dependencies.","Worker Compose liên tục thoát. Người trực cần trạng thái, mã thoát và log gần nhất trước khi thử cùng cấu hình bằng shell mà không bật phụ thuộc."],
  ask:["Order the commands.","Xếp các lệnh."],
  answer:[
    ["The one-off shell uses service settings. No-deps preserves the missing dependency for investigation.","Shell dùng một lần nhận cấu hình dịch vụ. No-deps giữ nguyên tình trạng thiếu phụ thuộc để điều tra."],
    ["Exec needs a running process. Starting dependencies first may hide the failure.","Exec cần tiến trình đang chạy. Bật phụ thuộc trước có thể che lỗi."],
    ["Use a disposable copy for inspection and avoid repeating writes.","Dùng bản tạm để kiểm và tránh lặp thao tác ghi."]],
  hints:[
    ["Find the stopped worker.","Tìm worker đã dừng."],
    ["Which command starts a copy?","Lệnh nào bật bản thử?"]],
  mistakes:[
    ["You use exec.","Bạn dùng exec vì muốn vào nhanh. Thật ra tiến trình có thể đã thoát."],
    ["You omit no-deps.","Bạn bỏ no-deps vì muốn đúng cấu hình. Thật ra nó có thể bật thứ đang thiếu."]],
  steps:["docker compose ps -a","docker inspect shop-worker-1 -f '{{.State.ExitCode}} {{.RestartCount}}'","docker compose logs --timestamps --tail 6 worker","docker compose run --rm --no-deps --entrypoint sh worker"] },
{ kind:"manual",
  title:["The missing name","Tên dịch vụ thất lạc"],
  terms:["DNS"],
  story:["A packing worker exits repeatedly. Setup leaves a cache on the same network and a worker with a bad address.","Worker đóng gói thoát liên tục. Setup để cache trên cùng mạng và worker có địa chỉ sai."],
  lab:"c123b",
  show:"c123b#symptom",
  steps:[
    ["Read status and the last log lines.","Đọc trạng thái và vài dòng log cuối."],
    ["Compare the configured host with the service names and test DNS.","So tên máy đã đặt với tên dịch vụ rồi thử DNS."],
    ["Fix the address, recreate worker and check that it stays up.","Sửa địa chỉ, tạo lại worker và kiểm nó tiếp tục chạy."]],
  answer:[
    ["The lookup fails before a connection. The service name supplies a stable address.","Tra tên lỗi trước khi kết nối. Tên dịch vụ cung cấp địa chỉ ổn định."],
    ["A longer delay cannot repair a typo. A fixed IP can change on replacement.","Chờ lâu hơn không sửa được lỗi gõ. IP có thể đổi khi thay container."],
    ["Read the first failure before the loop buries it.","Đọc lỗi đầu trước khi vòng lặp đẩy nó ra xa."]],
  hints:[
    ["Look for ENOTFOUND.","Tìm ENOTFOUND."],
    ["Compare CACHE_HOST with the service key.","So CACHE_HOST với khoá dịch vụ."]],
  mistakes:[
    ["You add retries.","Bạn thêm lượt thử vì nghi mạng chậm. Thật ra tên vẫn sai."],
    ["You publish a port.","Bạn mở cổng vì worker chưa gọi được. Thật ra lỗi xảy ra trước khi nối cổng."]],
  hide:true,
  phut:20 },
{ kind:"manual",
  title:["An honest probe","Phép kiểm đáng tin"],
  terms:["healthcheck"],
  story:["A status page is reachable but marked unhealthy. The image contains wget and the team needs a healthcheck that tests the page itself.","Trang trạng thái gọi được nhưng bị đánh dấu unhealthy. Ảnh có wget và nhóm cần healthcheck thử chính trang đó."],
  lab:"c123a",
  steps:[
    ["Read the check output and fetch the page from inside.","Đọc kết quả phép kiểm và gọi trang từ bên trong."],
    ["Change the check in compose.yaml to use wget against the local page.","Đổi phép kiểm trong compose.yaml sang wget gọi trang cục bộ."],
    ["Recreate web and wait for healthy.","Tạo lại web rồi chờ healthy."]],
  answer:[
    ["The probe calls a missing binary. Wget can test the same endpoint locally.","Phép kiểm gọi công cụ thiếu. Wget thử được cùng tuyến tại chỗ."],
    ["A constant success hides outages. Restart keeps the old check.","Luôn trả thành công sẽ che sự cố. Bật lại vẫn giữ phép kiểm cũ."],
    ["Verify a bad path also fails before trusting the green state.","Thử đường dẫn sai cũng phải trượt trước khi tin trạng thái xanh."]],
  hints:[
    ["Read the probe exit code.","Đọc mã thoát của phép kiểm."],
    ["Try wget -qO-.","Thử wget -qO-."]],
  mistakes:[
    ["You install a package.","Bạn cài gói vì thiếu công cụ. Thật ra ảnh đã có wget."],
    ["You check a different page.","Bạn kiểm trang khác vì nó trả 200. Thật ra đường cần kiểm vẫn chưa được thử."]],
  hide:true,
  phut:20 },
{ kind:"incident",
  title:["A refused connection","Kết nối bị từ chối"],
  terms:["TCP"],
  difficulty:"HARD",
  story:["A worker stops after a cache lookup. The operator sees a different TCP error after correcting the name and trying a second port.","Worker dừng sau khi tìm bộ nhớ đệm. Người trực thấy lỗi TCP khác sau khi sửa tên rồi thử cổng thứ hai."],
  ask:["What should she check first after comparing the two attempts?","Sau khi so hai lượt thử, bạn ấy nên kiểm gì trước?"],
  answer:[
    ["The refused TCP connection follows a successful lookup. Check the port and listener.","Kết nối TCP bị từ chối sau khi tra tên thành công. Hãy kiểm cổng và địa chỉ nghe."],
    ["A typo would fail earlier. Download limits and heap size do not explain a refusal from the peer.","Gõ sai tên sẽ lỗi sớm hơn. Giới hạn tải và heap không giải thích việc bên kia từ chối."],
    ["Check whether the service listens only on loopback.","Xem dịch vụ có chỉ nghe trên loopback không."]],
  hints:[
    ["Compare the two error names.","So tên hai lỗi."],
    ["Did DNS return an address?","DNS có trả địa chỉ không?"]],
  mistakes:[
    ["You change DNS.","Bạn đổi DNS vì lần trước sai tên. Thật ra lần này đã tới bước kết nối."],
    ["You increase RAM.","Bạn tăng RAM vì worker thoát. Thật ra đã có lỗi kết nối cụ thể."]],
  options:[
    ["The cache listener and port","Địa chỉ nghe và cổng cache"],
    ["The spelling of the host name","Cách viết tên máy"],
    ["The image download limit","Giới hạn tải ảnh"],
    ["The worker heap size","Kích thước heap worker"]],
  show:"c123b#refuse" },
{ kind:"interview",
  title:["A clean exit at the wrong time","Thoát sạch sai lúc"],
  terms:[],
  ask:["What would you check if a server exited with zero seconds after startup?","Bạn kiểm gì nếu máy chủ thoát mã 0 chỉ vài giây sau khi bật?"],
  answer:[
    ["I checked the command and the last log lines for a web server that stopped immediately. Its start script launched a daemon in the background and then returned zero. That ended the container even though the server had started. I changed the script to run the server in the foreground with exec and tested a request and a normal stop. This kept the terminal busy during local tests, so I used detached mode when I needed the prompt back. I also checked the restart count.","Em xem lệnh chạy và vài dòng log cuối của máy chủ vừa bật đã dừng. Script của nó chạy daemon dưới nền rồi trả mã 0. Container kết thúc dù máy chủ đã lên. Em sửa script để chạy máy chủ ở tiền cảnh bằng exec rồi thử một yêu cầu và một lần dừng bình thường. Cách này giữ terminal khi thử tại máy nên em dùng chế độ chạy nền của Docker lúc cần lấy lại dấu nhắc. Em còn kiểm số lần bật lại."]],
  rubric:[
    ["Reads the command","Đọc lệnh"],
    ["Explains PID 1","Giải thích PID 1"],
    ["Tests the stop","Thử dừng"]],
  follow:["Why not use always?","Sao không dùng always?"],
  followAnswer:["It would repeat the same short run instead of keeping the server alive.","Nó sẽ lặp lại lượt chạy ngắn đó mà vẫn không giữ được máy chủ."],
  hints:[
    ["Find the main process.","Tìm tiến trình chính."],
    ["Consider a background fork.","Xét tiến trình tách ra chạy nền."]],
  mistakes:[
    ["You accept zero.","Bạn chấp nhận mã 0 vì nghĩ đã xong. Thật ra máy chủ phải chạy dài."],
    ["You add retries.","Bạn thêm lượt thử vì muốn dịch vụ sống. Thật ra script vẫn tự kết thúc."]] },
]
