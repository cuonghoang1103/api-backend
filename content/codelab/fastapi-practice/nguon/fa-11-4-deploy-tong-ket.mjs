import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const proxy = `@app.get("/path")
def path(prefix: str):
    return prefix.rstrip("/") + "/chat"
`;
const review = `@app.get("/check")
def check(stream: bool, db: bool, auth: bool):
    checks = {"stream": stream, "db": db, "auth": auth}
    failed = [name for name, passed in checks.items() if not passed]
    return {"ready": not failed, "failed": failed}
`;
const workers = `@app.get("/plan")
def plan(shared: bool, requested: int):
    workers = requested if shared else 1
    return {"workers": workers, "queued": requested - workers}
`;
export default lesson("fa-11-4-deploy-tong-ket", "11.4 — Deploying it and the final checklist", [
  read("Đường qua cổng|Gateway path", proxy, [number("/path?prefix=/lab","/lab/chat"),number("/path?prefix=/lab/","/lab/chat"),number("/path?prefix=","/chat")], `
Nhung đặt trợ lý sau cổng nội bộ. Máy thử gọi được \`/chat\`, nhưng khi thêm tiền tố của cổng thì một số liên kết báo 404. Cô muốn xem hàm ghép đường dẫn xử lý dấu gạch cuối ra sao.|The assistant works at \`/chat\` in local tests. Behind a gateway some links lead to a 404. Nhung checks how a trailing slash affects the public path.
\`prefix\` là phần đường dẫn do cổng cấp. Hàm \`path\` xử lý phần cuối chuỗi rồi nối đường trò chuyện.|The prefix comes from the gateway. The function trims the end of that string before appending the chat route.
Theo từng giá trị \`prefix\` qua \`rstrip\` rồi ghi chuỗi trả về từ \`GET /path\`.|Follow each prefix through \`rstrip\` and record the returned string.
Dấu gạch đầu chuỗi có bị xóa không?|Does the leading slash survive?
Chuỗi trống còn gì để bỏ?|What can be trimmed from an empty string?
Lượt đầu giữ \`/lab\` rồi nối \`/chat\`. Lượt hai bỏ dấu cuối của \`/lab/\` nên cũng trả \`/lab/chat\`. Với chuỗi trống, kết quả chỉ còn \`/chat\`.|The first call appends the route to \`/lab\`. The second trims the final slash from \`/lab/\`, producing the same \`/lab/chat\`. An empty prefix gives just \`/chat\`.
Nối trực tiếp chạy tốt khi tiền tố không có dấu cuối. Nếu cổng thêm dấu đó, Nhung sẽ tạo đường có hai dấu liền nhau và có thể nhận 404.|Direct concatenation works for a clean prefix. A trailing slash can then produce a double slash and a broken link.
Bài chỉ ghép chuỗi. Khi triển khai, nhóm cần thống nhất cách cổng bỏ tiền tố với \`root_path\` của ứng dụng và kiểm liên kết từ bên ngoài.|This is a string model. In production the gateway's prefix handling must agree with the application's \`root_path\`. Test links from outside the gateway.
Bạn dùng \`strip\` để dọn cả hai đầu. Đường có thể thành tương đối.|You trim both ends. The result can become a relative path.
Bạn thêm dấu gạch riêng để phân cách. Phần \`/chat\` đã có dấu đầu.|You add another separator. The route already starts with one.`),
  exercise("Ba phép thử|Three release checks", review, [get("/check?stream=true&db=true&auth=true",{ready:true,failed:[]}),get("/check?stream=false&db=true&auth=true",{ready:false,failed:["stream"]}),get("/check?stream=true&db=false&auth=true",{ready:false,failed:["db"]}),get("/check?stream=true&db=true&auth=false",{ready:false,failed:["auth"]})], [["not failed","True"],["if not passed","if passed"],["not failed","len(failed) == 0"]], `
Duy chuẩn bị phát hành trợ lý học nghề. Đăng nhập và lưu tin đã hoạt động nhưng cổng vẫn gom cả câu trả lời, khiến học viên chờ lâu. Duy cần biết chính xác bước nào chưa đạt trước khi cho khách dùng.|Duy is about to launch a training assistant. Login works and history is saved, but the gateway buffers the whole answer. He wants a checklist that points to each failed check.
Ba cờ giả lập kết quả kiểm luồng \`stream\`, kho \`db\` và đăng nhập \`auth\`. Cờ đúng nghĩa là đã qua bước kiểm.|The three flags represent streaming, storage and authentication checks. A true value means that check passed.
Viết \`GET /check\` nhận ba giá trị đúng sai trên URL là \`stream\`, \`db\`, \`auth\`.~Trả 200 với \`failed\` liệt kê tên mọi bước chưa đạt theo thứ tự trên. Đặt \`ready\` đúng chỉ khi danh sách rỗng.|Implement \`GET /check\` for three boolean query values in the given order.~Return 200 with all failed check names in \`failed\`. Set \`ready\` true only when the list is empty.
Nếu cả kho và đăng nhập hỏng thì cần báo mấy tên?|How many entries should two failures produce?
Hãy dùng danh sách lỗi để quyết định trạng thái chung.|Use the failure list to decide readiness.
Hàm xét từng cờ theo thứ tự và thêm tên bước vào \`failed\` nếu phép kiểm thất bại. Khi chỉ luồng hỏng, danh sách chứa \`stream\` nên hàm trả \`{"ready": false, "failed": ["stream"]}\`. Khi cả ba cờ đúng, không có tên nào được giữ nên ứng dụng sẵn sàng.|A streaming failure leaves just \`stream\` in the list and makes readiness false. When all three flags pass, the empty list allows release.
Chỉ thử đăng nhập và lưu tin có vẻ đủ vì đều trả thành công. Duy sẽ không phát hiện việc khách phải chờ cả câu mới thấy chữ đầu tiên.|Login and storage can both pass while the user experience is still broken. Duy would miss the delay before the first word appears.
Ở đây cờ thay cho phép kiểm thật. Nhóm cần đọc từng mẩu qua đúng cổng công khai và tải lại lịch sử sau khi ngắt để xác nhận dữ liệu còn đủ.|The flags stand in for real tests. A release rehearsal should read individual pieces through the public gateway and reload history after disconnecting.
Bạn dừng ngay khi gặp lỗi đầu vì đã biết chưa sẵn sàng. Duy cần đủ tên để phân công sửa.|You stop on the first failure. Duy needs every name to assign repairs.
Bạn bỏ \`stream\` vì API trả 200. Mã đó chưa chứng minh dữ liệu đến từng mẩu.|You ignore streaming after a 200. Status alone cannot prove incremental delivery.`),
  fix("Máy nào giữ phiên|Session location", workers, [get("/plan?shared=false&requested=4",{workers:1,queued:3}),get("/plan?shared=true&requested=4",{workers:4,queued:0}),get("/plan?shared=true&requested=2",{workers:2,queued:0})], [["requested if shared else 1","requested"],["requested if shared else 1","1"],["requested if shared else 1","1 if not shared else requested"]], `
Oanh tăng số worker cho trợ lý đồ họa. Khi khách bấm dừng, yêu cầu tới một máy khác với nơi đang tạo ảnh, nên công việc vẫn chạy. Oanh cần giới hạn số worker cho tới khi hệ thống biết chuyển lệnh tới đúng nơi.|Oanh scales a design assistant to four workers. A stop request lands on a different process and the image keeps rendering. She wants a deployment plan that accounts for where session state lives.
\`requested\` là số worker mong muốn. \`shared\` cho biết các worker có cùng đọc được trạng thái phiên hay không. Bản cũ luôn chọn số mong muốn và tính phần còn chờ từ đó.|The requested worker count is \`requested\`. The flag \`shared\` represents shared state. The current plan grants the whole request and computes the remainder from that choice.
Sửa \`GET /plan\` nhận \`shared\` kiểu boolean và \`requested\` nguyên dương.~Trả 200 với \`workers\` bằng \`requested\` khi các worker dùng chung trạng thái. Nếu mỗi worker giữ trạng thái riêng, chỉ cấp một worker. Trường \`queued\` là số worker chưa được cấp.|Fix \`GET /plan\` for boolean \`shared\` and positive integer \`requested\`.~Return 200 with the requested number of workers when state is shared and one otherwise. Put the unallocated count in \`queued\`.
Máy khác có nhìn thấy phiên đang chạy không?|Can another process find the running session?
Hãy tính số chưa cấp sau khi chọn số worker thực tế.|Calculate the remainder after choosing the actual count.
Khi đội cần bốn worker mà mỗi máy chỉ biết các phiên của mình, hàm chọn một worker để mọi lệnh dừng đều đến đúng nơi. Nó lấy 4 trừ 1 và báo ba worker còn chờ. Khi trạng thái được chia sẻ, nó cấp cả bốn nên số chờ là 0.|With private state the plan grants one of four workers and leaves three pending. Shared state permits all four and leaves none pending.
Tăng worker giúp nhận nhiều khách hơn. Nếu lệnh dừng chỉ tìm trong bộ nhớ cục bộ, khách vẫn bị tính phí cho ảnh đã yêu cầu hủy.|Extra workers can take more requests. A cancellation that searches local memory alone can leave the customer paying for a canceled image.
Cờ này chỉ mô phỏng một phần kiến trúc. Nhóm thật cần cả nơi tra phiên chung và đường chuyển lệnh dừng tới tiến trình giữ tác vụ.|The flag models only part of the design. A real service needs a shared lookup and a way to send cancellation to the worker that owns the task.
Bạn luôn trả một worker vì từng gặp lỗi. Khi dùng chung, kế hoạch cho phép tăng số lượng.|You always grant one after the outage. Shared state permits scaling.
Bạn lấy \`requested\` làm số chờ vì đó là nhu cầu. Phải trừ số đã cấp.|You report the whole request as pending. Subtract the granted workers.`)
]);
