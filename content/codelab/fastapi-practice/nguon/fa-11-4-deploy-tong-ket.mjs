import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const proxy = `@app.get("/path")
def path(prefix: str):
    return prefix.rstrip("/") + "/chat"
`;
const review = `@app.get("/check")
def check(stream: bool, db: bool, auth: bool):
    return {"ready": stream and db and auth}
`;
const workers = `@app.get("/plan")
def plan(shared: bool, requested: int):
    return {"workers": requested if shared else 1}
`;
export default lesson("fa-11-4-deploy-tong-ket", "11.4 — Deploying it and the final checklist", [
  read("Đường qua cổng|Gateway path", proxy, [number("/path?prefix=/lab","/lab/chat"),number("/path?prefix=/lab/","/lab/chat"),number("/path?prefix=","/chat")], `
Nhung đặt trợ lý sau cổng nội bộ. Khi có tiền tố, trang báo không tìm thấy đường. Cô muốn đọc cách ghép địa chỉ.|Nhung places a helper behind a gateway. Requests \`with\` a prefix miss the route. She reviews how paths are joined.
prefix là phần đường dẫn do cổng cấp.|prefix is the gateway path prefix.
Theo rstrip rồi ghi ba chuỗi từ \`GET /path\`.|Trace rstrip and record three strings from \`GET /path\`.
Dấu nào bị bỏ?|Which character is removed?
Chuỗi trống có thêm dấu gạch không?|What happens with an empty prefix?
/lab và /lab/ đều cho /lab/chat. Chuỗi trống cho /chat. Hàm giữ dấu đầu và bỏ dấu cuối.|Both /lab and /lab/ give /lab/chat. An empty prefix gives /chat. Only trailing slashes are removed.
Nối trực tiếp có vẻ đủ. Trang của Nhung có thể tạo hai dấu gạch liền nhau.|Direct concatenation looks sufficient. Nhung may create a double slash.
Đây là phép ghép giả. Cổng thật phải thống nhất tiền tố với root_path của ứng dụng.|This is a path model. A real gateway must agree \`with\` the app's root_path.
Bạn xóa cả dấu đầu vì dùng strip. Đường sẽ thành tương đối.|You use strip on both ends. The path becomes relative.
Bạn thêm chat vào mọi phần. Hàm chỉ nối một lần.|You append chat to every segment. The function appends once.`),
  exercise("Ba phép thử|Three release checks", review, [get("/check?stream=true&db=true&auth=true",{ready:true}),get("/check?stream=false&db=true&auth=true",{ready:false}),get("/check?stream=true&db=false&auth=true",{ready:false}),get("/check?stream=true&db=true&auth=false",{ready:false})], [["stream and db and auth","db and auth"],["stream and db and auth","stream or db or auth"],["stream and db and auth","all((stream, db, auth))"]], `
Duy chuẩn bị đưa trợ lý học nghề ra ngoài. Đăng nhập và lưu tin đã chạy. Cổng vẫn gom câu trả lời khiến khách đợi lâu.|Duy prepares a training assistant for release. Login and storage work. The gateway still buffers replies.
Ba cờ mô phỏng kiểm luồng, kho và đăng nhập.|Three flags simulate stream, storage and login checks.
Viết \`GET /check\` với stream, db, auth kiểu boolean.~Trả 200 với \`{"ready": true}\` khi cả ba đúng và \`false\` trong các trường hợp còn lại.|Write \`GET /check\` \`with\` boolean stream, db and auth.~Return 200 \`with\` \`{"ready": true}\` when all pass, \`false\` otherwise.
Bước nào có thể hỏng riêng?|Which checks can fail independently?
Hãy yêu cầu mọi cờ đều đúng.|Require all flags to pass.
Cổng gom dữ liệu nên stream sai. Dù hai cờ kia đúng, hàm vẫn báo chưa sẵn sàng.|Buffering makes stream \`false\`. Even \`with\` two passing checks, the handler reports unready.
Chỉ thử đăng nhập và lưu tin có vẻ đủ. Duy sẽ bỏ qua độ trễ khách thấy trên trang.|Login and storage may seem enough. Duy misses visible delay.
Cờ chỉ là kết quả giả. Diễn tập thật cần đọc từng mẩu qua đúng cổng và kiểm lịch sử sau khi nối lại.|Flags stand in for outcomes. A real rehearsal reads chunks through the gateway and checks history after reconnecting.
Bạn dùng or vì một thành công là tín hiệu tốt. Cả ba đều cần đạt.|You use or for any good signal. All three must pass.
Bạn bỏ stream vì API trả 200. Mã thành công chưa chứng minh có truyền dần.|You skip stream because the API returns 200. Success alone does not prove streaming.`),
  fix("Máy nào giữ phiên|Session location", workers, [get("/plan?shared=false&requested=4",{workers:1}),get("/plan?shared=true&requested=4",{workers:4}),get("/plan?shared=true&requested=2",{workers:2})], [["requested if shared else 1","requested"],["requested if shared else 1","1"],["requested if shared else 1","1 if not shared else requested"]], `
Oanh tăng worker cho trợ lý đồ họa. Lượt dừng đi vào máy khác với lượt tạo ảnh. Khách bấm dừng mà công việc vẫn chạy.|Oanh adds workers to a design assistant. Stop requests reach another worker. Generation continues despite the button.
shared cho biết trạng thái đã dùng chung. plan đang lấy thẳng số requested.|shared means state is shared. plan uses requested directly.
Sửa \`GET /plan\` nhận shared boolean và requested nguyên dương.~Trả 200 với workers bằng requested nếu dùng chung, ngược lại bằng 1.|Fix \`GET /plan\` for boolean shared and positive integer requested.~Return 200 \`with\` workers equal to requested for shared state, otherwise 1.
Máy khác có biết phiên đang chạy không?|Can a different worker see the session?
Chọn giới hạn khi shared sai.|Apply a limit when shared is false.
Khi trạng thái riêng, hàm chọn một worker dù yêu cầu bốn. Khi đã chia sẻ được, nó trả bốn.|With private state the handler selects one worker despite a request for four. Shared state permits four.
Tăng worker giúp chịu tải. Nhưng Oanh sẽ không tìm thấy tác vụ cần dừng nếu máy giữ phiên riêng.|More workers add capacity. Oanh cannot locate the task if each worker holds private state.
Bài giả định một máy chủ. Khi mở rộng thật, nhóm còn cần cơ chế chuyển lệnh dừng tới đúng tiến trình.|This assumes one host. Scaling requires routing cancellations to the worker that owns the task.
Bạn luôn dùng một worker vì đã gặp lỗi. Trạng thái chung cho phép tăng số lượng.|You always use one worker after a failure. Shared state permits scaling.
Bạn đếm số máy thay vì worker. Bài giới hạn tiến trình.|You count hosts. The limit is on processes.`)
]);
