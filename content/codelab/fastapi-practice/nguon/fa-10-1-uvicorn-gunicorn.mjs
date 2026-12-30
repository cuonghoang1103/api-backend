import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const cost = `@app.get("/pool")
def pool(workers: int, limit: int = 20):
    per_worker = 4 + 2
    reserved = 2
    peak = workers * per_worker + reserved
    return {"peak": peak, "fits": peak <= limit}
`;
const command = `@app.get("/command")
def command(workers: int):
    return {"args": ["uvicorn", "main:app", "--workers", str(workers)]}
`;
const test = n => get("/command?workers="+n,{args:["uvicorn","main:app","--workers",String(n)]});
const live = `@app.get("/capacity")
def capacity(workers: int, stopped: int):
    active = workers - stopped
    return {"active": active, "spare": active * 3 - 6}
`;
export default lesson("fa-10-1-uvicorn-gunicorn", "10.1 — Uvicorn workers vs Gunicorn + Uvicorn", [
  read("Số kết nối|Connection count", cost, [number("/pool?workers=1",{peak:8,fits:true}),number("/pool?workers=3",{peak:20,fits:true}),number("/pool?workers=4",{peak:26,fits:false})], `
Lân tăng số worker cho trạm cân để xe tải bớt phải đợi. Khi chạy bốn worker, cả quầy điều hành cũng không mở được sổ vì cơ sở dữ liệu đã hết kết nối. Lân muốn tính trước mức dùng cao nhất cho từng cấu hình.|Lan adds workers to a weigh station to shorten the truck queue. With four workers the dispatch desk can no longer open its register. He checks whether the database has enough connections for both services.
Mỗi worker là một tiến trình có pool riêng, tức nhóm kết nối dùng lại. Mỗi pool giữ 4 kết nối thường và có thể mở thêm 2. Trạm dành riêng 2 kết nối cho quầy, còn \`limit\` mặc định là 20.|Each worker owns a pool of four reusable connections and can open two more under load. The desk reserves two connections outside those pools. The default database limit is 20.
Với từng lượt \`GET /pool\`, tính số kết nối tối đa \`peak\` rồi xem có nằm trong hạn mức \`fits\` không. Ghi cả đối tượng JSON.|For each \`GET /pool\` call, work out the peak and whether it fits the limit. Record both fields in the JSON object.
Phần nào tăng theo số worker và phần nào chỉ tính một lần?|Which costs scale with workers and which apply once?
Hãy thử trường hợp tổng đúng bằng giới hạn.|What happens when the peak equals the limit?
Hàm cộng 4 kết nối thường với 2 kết nối dự phòng để tính mức tối đa của một worker. Với một worker, thêm 2 kết nối của quầy là 8. Ba worker dùng tối đa 18, cộng phần của quầy vừa đúng 20 nên \`fits\` vẫn đúng. Bốn worker có thể dùng tới 24, nên sau khi cộng phần của quầy, hàm trả \`{"peak": 26, "fits": false}\`.|The handler adds the four regular connections and two extra ones for each worker. One worker plus the desk needs eight. Three workers can use 18, so the desk brings the total to exactly 20 and the limit still holds. Four workers can use 24 before the desk gets its two, giving \`{"peak": 26, "fits": false}\`.
Cả bốn tiến trình chạy cùng mã nên dễ tưởng chúng dùng chung một pool. Nhưng mỗi tiến trình có bộ nhớ riêng và tự tạo pool khi mở ứng dụng. Nếu Lân chỉ tính sáu kết nối, anh sẽ bỏ qua nguy cơ quầy bị khóa ngoài.|All workers run the same code, which makes a shared pool sound plausible. Each process has its own memory and initializes its own pool. Budgeting for just six connections leaves the desk exposed.
Đây là mức tối đa khi tất cả pool đều bận. Nếu Lân chạy ba worker trên mỗi máy và có hai máy, riêng ứng dụng đã có thể cần 36 kết nối. Lúc đổi phiên bản, anh còn phải tính cả những worker cũ đang xử lý nốt yêu cầu.|This is a ceiling for busy pools. With three workers on each of two hosts, the app alone could need 36 connections. During a rollout Lan must also count old workers finishing their requests.
Bạn bỏ hai kết nối mở thêm vì ngày thường ít dùng. Chúng có thể xuất hiện đúng lúc đông xe.|You omit overflow because it is rare. It matters most during a rush.
Bạn nhân cả phần của quầy với số worker. Quầy chỉ giữ hai kết nối chung.|You multiply the desk allowance too. It is reserved only once.`),
  exercise("Lệnh chạy ca đêm|Night command", command, [test(1),test(2),test(4)], [["str(workers)","'1'"],["--workers","--reload"],["str(workers)","f'{workers}'"]], `
Hạnh phụ trách máy in báo ca đêm. Bản chạy thử tự nạp lại khi tệp thay đổi, khiến lượt in đang chạy có thể bị gián đoạn. Cô muốn tạo danh sách đối số để bộ quản lý khởi động đúng số tiến trình.|A newspaper print service restarts whenever a developer saves a file. Hanh wants the night shift to use a stable Uvicorn command with a chosen worker count. The supervisor expects separate arguments.
Ứng dụng nằm trong \`main.py\` và có tên \`app\`. Bộ quản lý đọc danh sách chuỗi, mỗi phần tử là một đối số.|The application is \`main:app\`. The supervisor takes a list of strings, one per argument.
Viết \`GET /command\` nhận query \`workers\` là số nguyên dương.~Trả 200 với trường \`args\` gồm \`uvicorn\`, \`main:app\`, \`--workers\` và số worker dạng chuỗi, theo đúng thứ tự.|Implement \`GET /command\` for a positive integer \`workers\`.~Return 200 with \`args\` listing \`uvicorn\`, \`main:app\`, \`--workers\` and the worker count as text, in that order.
Máy quản lý cần một dòng lệnh hay từng phần riêng?|Does the supervisor expect one command string or separate arguments?
Hãy xem kiểu dữ liệu của phần tử cuối trong ví dụ.|Check the type of the final argument in the example.
FastAPI chuyển \`workers=2\` thành số nguyên. Hàm đổi số ấy lại thành chuỗi để tạo danh sách bốn phần tử. Bộ quản lý có thể chuyển nguyên danh sách cho chương trình chạy.|FastAPI parses the query as an integer. The handler converts it back to text in the fourth argument. The supervisor can pass the resulting list directly to Uvicorn.
Dùng \`--reload\` tiện khi đang sửa máy in. Trong ca đêm, một lần thay tệp có thể khởi động lại dịch vụ giữa lúc quầy đang nhận lệnh.|Reloading is handy when editing the service. During a print run, a file change could restart it while orders are arriving.
Bài chỉ tạo đối số. Trên máy thật, Hạnh cần theo dõi tiến trình chết có được thay và kiểm tổng kết nối trước khi tăng số worker.|This exercise builds arguments only. Hanh would check worker replacement and database capacity before increasing the count on a live machine.
Bạn ghép cả lệnh thành một chuỗi vì quen dùng terminal. Bộ quản lý cần từng đối số riêng.|You join everything as in a terminal. The supervisor needs separate arguments.
Bạn giữ số nguyên vì query đã được kiểm. Đối số cuối phải là chuỗi.|You keep the parsed integer. The last argument must be text.`),
  fix("Worker mất liên lạc|Missing worker", live, [get("/capacity?workers=4&stopped=1",{active:3,spare:3}),get("/capacity?workers=2&stopped=0",{active:2,spare:0}),get("/capacity?workers=3&stopped=3",{active:0,spare:-6})], [["workers - stopped","workers"],["active * 3 - 6","workers * 3 - 6"],["active * 3 - 6","3 * active - 6"]], `
Thái trực hệ thống dựng bản đồ cho đội khảo sát. Một worker chết nhưng bảng vẫn hiện đủ công suất, nên anh chưa chuyển bớt việc sang máy khác. Đến khi hai worker cùng dừng, cả đội phải chờ bản đồ.|A map renderer loses a worker during a survey. The dashboard still shows full capacity, so Thai leaves the workload in place. When another worker stops, the survey team has to wait.
\`capacity\` nhận tổng số \`workers\` và số đã dừng \`stopped\`. Mỗi tiến trình còn hoạt động nhận được ba việc, còn đội cần sáu chỗ. Bản cũ dùng tổng số ban đầu.|The handler receives a configured count and a stopped count. Each live worker can handle three jobs and the team needs six slots. The old calculation uses the configured total.
Sửa \`GET /capacity\` nhận hai số nguyên không âm, với \`stopped\` không vượt \`workers\`.~Trả 200 với \`active\` là số còn chạy và \`spare\` là số chỗ còn dư sau khi trừ sáu. Giữ số âm nếu đang thiếu chỗ.|Fix \`GET /capacity\` for nonnegative integers with \`stopped\` no greater than \`workers\`.~Return 200 with \`active\` counting live workers and \`spare\` giving capacity minus six. Keep negative values to show a shortage.
Con số nào quyết định số việc thực sự chạy được?|Which count determines actual capacity?
Hãy tính số đang chạy trước khi tính số chỗ dư.|Derive live capacity before calculating the balance.
Khi một trong bốn worker dừng, hàm tính còn ba worker. Chín chỗ đủ cho sáu việc nên còn dư ba. Nếu cả ba worker đều dừng, bảng báo thiếu sáu chỗ.|With one of four workers down, three remain. Their nine slots leave three spare after six jobs. If all three workers stop, the balance falls to minus six.
Dùng số cấu hình có vẻ hợp lý vì bộ quản lý sẽ thay worker chết. Trong khoảng chờ thay thế, Thái vẫn tưởng máy còn chỗ và tiếp tục nhận việc quá sức.|A supervisor may replace a failed process, so the configured count looks reliable. During replacement the dashboard can still overstate capacity and admit too much work.
Ba việc mỗi worker là giả định của bài. Khi đo thật, nhóm cần xem cả số tiến trình còn sống và tốc độ xử lý dưới tải thực tế.|Three jobs per worker is a model assumption. In production the team needs live process counts and measured throughput under load.
Bạn chỉ sửa \`active\` vì đó là số đang sai. \`spare\` cũng phải dựa trên số mới.|You fix only \`active\`. The balance also depends on that value.
Bạn ép số âm về 0 vì không thể có chỗ âm. Thái cần biết đang thiếu bao nhiêu.|You clamp negative values to zero. Thai needs to see the shortage.`)
]);
