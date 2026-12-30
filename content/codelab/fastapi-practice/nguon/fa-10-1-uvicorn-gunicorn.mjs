import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const cost = `@app.get("/pool")
def pool(workers: int):
    return workers * 6
`;
const command = `@app.get("/command")
def command(workers: int):
    return {"args": ["uvicorn", "main:app", "--workers", str(workers)]}
`;
const test = n => get("/command?workers="+n,{args:["uvicorn","main:app","--workers",String(n)]});
const live = `@app.get("/capacity")
def capacity(workers: int, stopped: int):
    return {"active": workers - stopped}
`;
export default lesson("fa-10-1-uvicorn-gunicorn", "10.1 — Uvicorn workers vs Gunicorn + Uvicorn", [
  read("Số kết nối|Connection count", cost, [number("/pool?workers=1",6),number("/pool?workers=3",18),number("/pool?workers=4",24)], `
Lân tăng số tiến trình cho trạm cân. Cơ sở dữ liệu báo gần hết kết nối. Anh cần dự tính mức tối đa.|Lan adds workers to a weigh station. Database connections run low. He needs an upper bound.
Mỗi worker giữ tối đa sáu kết nối.|Each worker can hold six connections.
Theo phép tính của \`GET /pool\` rồi ghi ba số \`JSON\`.|Trace \`GET /pool\` and record its three \`JSON\` numbers.
Pool dùng chung không?|Is the pool shared?
Mỗi worker thêm bao nhiêu?|How much does each worker add?
Một worker cho 6. Ba worker cho 18. Bốn worker cho 24.|One worker gives 6. Three give 18. Four give 24.
Chỉ đếm một pool có vẻ đúng vì cùng ứng dụng. Lân sẽ cấp thiếu kết nối.|Counting one pool looks right for one app. Lan would underallocate connections.
Đây là phép tính giả định. Máy thật còn có kết nối dự phòng và tiến trình khác.|This is a model. Real servers also have overflow connections and other processes.
Bạn cộng 6 một lần vì dùng chung mã. Mỗi tiến trình có pool riêng.|You count six once for shared code. Each process has its own pool.
Bạn ghi số worker vì nó có trong URL. Đề hỏi số kết nối.|You record workers from the URL. The question asks for connections.`),
  exercise("Lệnh chạy ca đêm|Night command", command, [test(1),test(2),test(4)], [["str(workers)","'1'"],["--workers","--reload"],["str(workers)","f'{workers}'"]], `
Hạnh lập lịch chạy API cho máy in báo. Lệnh thử tự nạp lại khi mã đổi. Ca đêm cần lệnh chạy ổn định với số worker đã chọn.|Hanh schedules a newspaper API. The development command reloads on changes. The night shift needs a stable worker count.
Ứng dụng nằm ở main:app. Quầy đọc danh sách đối số.|The app is main:app. The desk reads an argument list.
Viết \`GET /command\` nhận workers nguyên dương.~Trả 200 với \`{"args": ["uvicorn", "main:app", "--workers", "2"]}\` cho hai worker.|Write \`GET /command\` for positive integer workers.~Return 200 \`with\` \`{"args": ["uvicorn", "main:app", "--workers", "2"]}\` for two workers.
Đối số cuối cần kiểu gì?|What type is the final argument?
Giữ từng đối số riêng.|Keep arguments separate.
Hàm nhận 2 rồi chuyển thành chuỗi. Máy đọc bốn đối số theo thứ tự.|The handler converts 2 to text. The terminal reads four ordered arguments.
Dùng reload tiện lúc sửa mã. Máy thật có thể khởi động lại giữa ca.|Reload helps during editing. A live process could restart during a shift.
Bài chỉ tạo danh sách. Khi chạy thật, trình quản lý tiến trình cần thay worker chết.|The lab builds a list only. A process manager must replace failed workers in production.
Bạn nối thành chuỗi vì quen gõ lệnh. Máy đọc danh sách.|You join the command for a shell. The reader expects a list.
Bạn dùng số nguyên vì workers là số. Đối số lệnh là chuỗi.|You use an integer for the count. Command arguments are strings.`),
  fix("Worker mất liên lạc|Missing worker", live, [get("/capacity?workers=4&stopped=1",{active:3}),get("/capacity?workers=2&stopped=0",{active:2}),get("/capacity?workers=3&stopped=3",{active:0})], [["workers - stopped","workers"],["workers - stopped","stopped"],["workers - stopped","workers + (-stopped)"]], `
Thái trực máy tạo bản đồ. Một tiến trình dừng đột ngột. Bảng vẫn báo đủ người xử lý nên anh chưa gọi hỗ trợ.|Thai runs a map service. One worker stops. The dashboard still shows full capacity so he delays support.
capacity nhận số worker và số đã dừng nhưng trả nguyên tổng.|capacity receives total and stopped workers but reports the total.
Sửa \`GET /capacity\` với workers và stopped nguyên, từ 0 đến tổng số worker.~Trả 200 với \`{"active": 3}\` khi 4 worker có 1 đã dừng.|Fix \`GET /capacity\` \`with\` integer workers and stopped, from zero to the total.~Return 200 \`with\` \`{"active": 3}\` for four workers \`with\` one stopped.
Trong hai tham số, giá trị nào đang bị bỏ qua?|Which value is ignored?
Hãy đếm số còn hoạt động.|Count remaining workers.
Hàm nhận 4 và 1. Nó trừ một worker đã dừng và báo 3.|The handler receives 4 and 1. It subtracts the stopped worker and reports 3.
Dùng số cấu hình có vẻ đáng tin. Thái sẽ không thấy lúc máy thiếu người xử lý.|Config counts seem reliable. Thai misses the loss.
Đây là ảnh chụp giả lập. Khi triển khai, hãy đo số worker thực tế trước và sau khi được thay.|This is a simulated snapshot. Measure actual workers before and after replacement.
Bạn trả số đã dừng vì cần báo lỗi. Bảng hỏi số đang chạy.|You return failures for an alert. The board asks for active workers.
Bạn luôn trừ một vì có sự cố. Nhiều worker có thể dừng.|You subtract one for an incident. Several workers may stop.`)
]);
