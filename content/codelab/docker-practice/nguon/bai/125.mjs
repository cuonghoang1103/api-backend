// 12.5
export default [
{ kind:"manual",
  title:["On call, a missing report","Trực ca, báo cáo biến mất"],
  terms:["image"],
  difficulty:"HARD",
  story:["A store released a new report but /report still returns 404. Both local images are available and the release note says v2. The proxy and application are up.","Cửa hàng vừa phát hành báo cáo mới nhưng /report vẫn trả 404. Máy có sẵn hai ảnh và ghi chú phát hành ghi v2. Proxy và ứng dụng đều đang chạy."],
  lab:"c125a",
  show:"c125a#symptom",
  steps:[
    ["Record state, exit code and recent logs for api. Compare /health on port 28125 with release.txt and inspect the live image.","Ghi trạng thái, mã thoát và log gần nhất của api. So /health qua cổng 28125 với release.txt rồi xem ảnh đang chạy."],
    ["Check the path from nginx to api. Correct the release selection and refresh the proxy if its upstream changed.","Kiểm đường từ nginx tới api. Sửa cách chọn bản phát hành rồi làm mới proxy nếu địa chỉ phía sau đổi."],
    ["Write gate.sh to require version v2 and a 401 response on /report. Show that it fails on the old release and passes now.","Viết gate.sh đòi phiên bản v2 và mã 401 ở /report. Chứng minh chốt trượt trên bản cũ và qua trên bản hiện tại."],
    ["Record the cause and preventive test in incident.txt.","Ghi nguyên nhân và phép kiểm phòng tái diễn vào incident.txt."]],
  answer:[
    ["The old build answers health correctly but lacks the report. The deployed tag in compose.yaml selects it.","Bản cũ trả lời health bình thường nhưng thiếu báo cáo. Tag trong compose.yaml đang chọn bản đó."],
    ["Changing the proxy path would hide the real issue. Restarting keeps the original image.","Đổi đường dẫn proxy sẽ che lỗi thật. Bật lại vẫn giữ ảnh cũ."],
    ["Use the gate before recording a release as successful. Preserve the old tag for rollback.","Chạy chốt trước khi ghi phát hành thành công. Giữ tag cũ để quay lui."]],
  hints:[
    ["Read the response body.","Đọc thân phản hồi."],
    ["Check the tag in the running container.","Xem tag trong container đang chạy."]],
  mistakes:[
    ["You trust the note.","Bạn tin ghi chú vì ghi v2. Thật ra cần xem bản thật."],
    ["You accept 200 on health.","Bạn chấp nhận 200 ở health vì đã có phản hồi. Thật ra tuyến báo cáo vẫn có thể thiếu."]],
  hide:true,
  phut:35 },
{ kind:"manual",
  title:["On call, another 404","Trực ca, lại gặp 404"],
  terms:[],
  difficulty:"HARD",
  story:["An editor can open the home page but /api/story returns 404 on port 28126. The API should return story and the home page should return home. The team changed a proxy rule this morning.","Biên tập viên mở được trang chủ nhưng /api/story trả 404 qua cổng 28126. API phải trả story và trang chủ phải trả home. Sáng nay nhóm vừa sửa quy tắc proxy."],
  lab:"c125b",
  show:"c125b#symptom",
  steps:[
    ["Read status, exit facts and the API log. Compare the direct and proxied paths.","Đọc trạng thái, mã thoát và log API. So đường gọi trực tiếp với đường qua proxy."],
    ["Identify the difference in the received path and fix only the relevant rule in conf/site.conf.","Tìm điểm khác trong đường dẫn nhận được và chỉ sửa quy tắc liên quan trong conf/site.conf."],
    ["Test the syntax, reload nginx and wait for the new workers. Verify both the home page and the story.","Kiểm cú pháp, nạp lại nginx rồi chờ tiến trình mới. Xác nhận cả trang chủ lẫn bài viết."],
    ["Write a smoke test in gate.sh that checks both bodies and fails on HTTP errors.","Viết phép chạy thử trong gate.sh kiểm cả hai nội dung và báo lỗi khi HTTP thất bại."]],
  answer:[
    ["The API receives /story because the proxy replaces the matching prefix with a slash.","API nhận /story vì proxy thay tiền tố khớp bằng dấu gạch chéo."],
    ["A direct call proves the route exists. A syntax check accepts both versions of the rule.","Gọi trực tiếp chứng minh tuyến có thật. Kiểm cú pháp chấp nhận cả hai cách viết quy tắc."],
    ["Reload is asynchronous. Poll a real route before closing the incident.","Nạp lại diễn ra bất đồng bộ. Hãy thử tuyến thật tới khi có kết quả đúng rồi mới kết thúc sự cố."]],
  hints:[
    ["Compare the logged paths.","So đường dẫn trong log."],
    ["Read the last character of proxy_pass.","Đọc ký tự cuối của proxy_pass."]],
  mistakes:[
    ["You rebuild the API.","Bạn dựng lại API vì gặp 404. Thật ra gọi trực tiếp vẫn được."],
    ["You trust nginx -t.","Bạn tin nginx -t vì cú pháp đúng. Thật ra quy tắc vẫn có thể chuyển sai đường."]],
  hide:true,
  phut:35 },
{ kind:"manual",
  title:["On call, a vanished ledger","Trực ca, sổ giao ca biến mất"],
  terms:["volume"],
  difficulty:"HARD",
  story:["The new shift sees an empty ledger. The previous shift left a backup in handover.txt. The service is running and the team has paused writes.","Ca mới thấy sổ trống. Ca trước để lại bản sao trong handover.txt. Dịch vụ đang chạy và nhóm đã tạm ngừng ghi."],
  lab:"c125c",
  show:"c125c#symptom",
  steps:[
    ["Read the state, log and mounts of ledger. Compare them with compose.yaml and the backup.","Đọc trạng thái, log và chỗ gắn của ledger. So với compose.yaml và bản sao."],
    ["Restore handover.txt to /book/day in the declared volume using the restore service once. Keep the original file.","Phục hồi handover.txt vào /book/day trong volume đã khai báo bằng cách chạy dịch vụ restore một lần. Giữ tệp gốc."],
    ["Attach the volume to /book and recreate ledger. Verify the contents again after a second replacement.","Gắn volume vào /book rồi tạo lại ledger. Kiểm nội dung sau lần thay thứ hai."],
    ["Write a check in gate.sh that compares the live file with handover.txt.","Viết phép kiểm trong gate.sh so tệp đang dùng với handover.txt."]],
  answer:[
    ["The original service wrote into its writable layer. The volume now owns the restored file across replacements.","Dịch vụ ban đầu ghi vào tầng ghi. Volume giờ giữ tệp phục hồi qua các lần thay."],
    ["Copying into the container alone repeats the loss. Mounting an empty volume alone restores nothing.","Chỉ chép vào container sẽ lặp lỗi mất dữ liệu. Chỉ gắn volume rỗng thì chưa phục hồi được gì."],
    ["Rehearse recovery on a separate volume before using a real backup.","Diễn tập phục hồi trên volume riêng trước khi dùng bản sao thật."]],
  hints:[
    ["Find the file under /book.","Tìm tệp dưới /book."],
    ["Read the volume name in compose.yaml.","Đọc tên volume trong compose.yaml."]],
  mistakes:[
    ["You restart to test.","Bạn bật lại để thử vì muốn kiểm độ bền. Thật ra tầng ghi vẫn còn."],
    ["You delete the backup.","Bạn xoá bản sao vì đã phục hồi. Thật ra cần giữ nguồn để đối chiếu."]],
  hide:true,
  phut:35 },
{ kind:"manual",
  title:["On call, the last export","Trực ca, lượt xuất cuối"],
  terms:["OOM"],
  difficulty:"HARD",
  story:["A night exporter stops with no final record. The team needs the same ten batches under the existing memory budget. The old process and source remain for inspection.","Bộ xuất dữ liệu ban đêm dừng mà thiếu bản ghi cuối. Nhóm cần đủ mười lô trong ngân sách RAM hiện tại. Tiến trình cũ đã dừng và mã nguồn còn để kiểm tra."],
  lab:"c125d",
  show:"c125d#symptom",
  steps:[
    ["Read status, exit code, OOM flag and logs for dkp-c125d-old. Inspect the memory and swap limits.","Đọc trạng thái, mã thoát, cờ OOM và log của dkp-c125d-old. Xem trần RAM và swap."],
    ["Read export.js. Change the loop to process one buffer at a time without retaining previous batches.","Đọc export.js. Sửa vòng lặp để xử lý từng bộ đệm mà không giữ các lô trước."],
    ["Run bash retry.sh under the same limits. Verify ten complete records and a clean exit.","Chạy bash retry.sh với cùng giới hạn. Xác nhận đủ mười bản ghi và thoát sạch."],
    ["Write a short incident.txt with evidence and a test for the next release.","Ghi bằng chứng và phép thử cho bản sau vào incident.txt."]],
  answer:[
    ["The kernel killed the process as retained buffers grew. A bounded working set lets the same input finish.","Nhân giết tiến trình khi số bộ đệm giữ lại tăng. Giới hạn dữ liệu đang xử lý giúp hoàn tất cùng đầu vào."],
    ["The exit code alone cannot prove OOM. Raising the limit or skipping batches violates the job budget.","Riêng mã thoát chưa chứng minh OOM. Tăng trần hoặc bỏ lô đều trái yêu cầu."],
    ["Replay the full workload and verify the end marker under the production cap.","Chạy lại đủ tải rồi kiểm dấu kết thúc dưới trần thật."]],
  hints:[
    ["Find the array that grows.","Tìm mảng tăng dần."],
    ["Which objects stay reachable?","Đối tượng nào vẫn còn được tham chiếu?"]],
  mistakes:[
    ["You blame the last batch.","Bạn đổ cho lô cuối vì thấy log dừng giữa chừng. Thật ra giữ dữ liệu từ đầu mới làm RAM tăng."],
    ["You count only starts.","Bạn đếm lượt bắt đầu vì log có nhiều dòng. Thật ra cần đủ kết quả hoàn tất."]],
  hide:true,
  phut:35 },
]
