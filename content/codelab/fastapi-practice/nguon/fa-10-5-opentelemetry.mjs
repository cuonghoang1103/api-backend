import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const logs = `log = [
    {"id": "a", "ms": 8, "status": 200},
    {"id": "b", "ms": 23, "status": 503},
    {"id": "a", "ms": 9, "status": 200},
]
`;
const trace = logs + `@app.get("/trace/{key}")
def trace(key: str):
    return [row["ms"] for row in log if row["id"] == key]
`;
const report = logs + `@app.get("/report")
def report():
    durations = sorted(row["ms"] for row in log)
    errors = sum(row["status"] >= 500 for row in log)
    return {"count": len(log), "errors": errors, "p50": durations[1], "p95": durations[-1]}
`;
const old = `@app.get("/age")
def age(now: int, arrivals: str):
    times = [int(value) for value in arrivals.split(",")] if arrivals else []
    return {"age": now - min(times) if times else 0}
`;
export default lesson("fa-10-5-opentelemetry", "10.5 — Observability for FastAPI: request IDs, structured logs, metrics and OpenTelemetry traces", [
  read("Dấu theo yêu cầu|Request trace", trace, [number("/trace/a",[8,9]),number("/trace/b",[23]),number("/trace/c",[])], `
Bình nhận cuộc gọi về một lượt gửi bưu phẩm chậm. Sổ ghi xen kẽ nhiều yêu cầu và khách chỉ đọc được mã trên biên nhận. Anh cần ghép đúng các bước của lượt đó để tìm chỗ khách phải đợi.|A customer calls about a slow parcel drop-off. The log mixes several requests, and the receipt carries only a reference. Binh needs the timings that belong to that request.
Mỗi dòng \`log\` có \`id\`, thời gian \`ms\` và mã \`status\`. Một yêu cầu có thể xuất hiện ở nhiều dòng.|Each log entry has an ID, a duration in milliseconds and a status. A request can span several entries.
Duyệt các dòng theo thứ tự ghi. Với từng \`GET /trace/{key}\`, ghi danh sách thời gian của các dòng khớp mã.|Read the rows in order. For each call record the list of durations that match the requested ID.
Mã nào xuất hiện ở hai vị trí?|Which ID appears twice?
Hàm lấy trường nào sau khi lọc?|Which field does the handler select?
Mã \`a\` khớp dòng đầu và cuối nên cho \`[8, 9]\`. Mã \`b\` chỉ khớp dòng giữa nên nhận \`[23]\`. Không có dòng nào mang mã \`c\` nên kết quả là \`[]\`.|The first and last rows match \`a\` and give \`[8, 9]\`. Only the middle row matches \`b\`, giving \`[23]\`. No row matches \`c\`, so the result is empty.
Lấy dòng gần nhất có vẻ đủ vì nó ghi kết quả cuối. Bình sẽ bỏ qua thời gian của bước đầu và có thể kiểm nhầm thiết bị.|The final entry may look like the whole story. Binh could miss an earlier delay and investigate the wrong machine.
Đây là sổ mẫu. Với OpenTelemetry, nhóm dùng mã trace để nối các bước qua nhiều dịch vụ và xem quan hệ giữa các khoảng thời gian.|These are sample rows. OpenTelemetry can connect spans across services with a trace ID and show how their timings relate.
Bạn cộng 8 với 9 để tìm tổng. Hàm giữ từng số riêng.|You add the durations. The handler keeps separate readings.
Bạn lấy 503 vì đang tra lỗi. Hàm đọc \`ms\`.|You pick the error status. The selected field is \`ms\`.`),
  exercise("Ba lượt đo|Three measurements", report, [get("/report",{count:3,errors:1,p50:9,p95:23}),get("/report",{count:3,errors:3,p50:9,p95:23},"for row in log: row['status']=500"),get("/report",{count:3,errors:1,p50:8,p95:9},"log[1]['ms']=1")], [["durations[1]","durations[0]"],[" >= 500"," >= 4000"],["durations[-1]","max(durations)"]], `
Hòa theo dõi máy bán hàng tự động. Báo cáo chỉ có số trung bình nên cô không biết khách chờ lâu đến mức nào. Cô muốn đọc cả thời gian điển hình, lượt chậm và số lỗi trong một mẫu nhỏ.|A vending machine report shows only an average. Hoa needs a clearer picture of ordinary and slow transactions. She starts with three log entries and a separate count of server errors.
\`log\` có đúng ba dòng với thời gian \`ms\` và mã HTTP \`status\`. Hòa sẽ thử các số đo khác nhau nhưng mỗi lần vẫn chỉ có ba dòng.|The sample has exactly three rows. Each contains a duration in \`ms\` and an HTTP \`status\`. Hoa will try different timings, always in groups of three.
Viết \`GET /report\` trả 200 với \`count\` là tổng dòng và \`errors\` là số mã từ 500 trở lên.~Sắp thời gian tăng dần. Với ba mẫu, lấy số giữa cho \`p50\` và số lớn nhất cho \`p95\`.|Implement \`GET /report\` returning 200 with the total \`count\` and \`errors\` for statuses of 500 or higher.~Sort the durations. For three samples use the middle value for \`p50\` and the largest for \`p95\`.
Thứ tự ghi sổ có trùng thứ tự thời gian xử lý không?|Are log entries already ordered by duration?
Hãy tính số lỗi riêng với việc sắp các số đo.|Count errors separately from sorting the timings.
Hàm sắp 8, 23, 9 thành 8, 9, 23 rồi lấy số giữa và số cuối. Nó đếm một dòng có mã 503 nên báo ba lượt, một lỗi, \`p50\` bằng 9 và \`p95\` bằng 23.|Sorting produces 8, 9 and 23. The middle and final values give the two percentiles. One status is 503, so the report shows three calls and one error.
Lấy dòng thứ hai có vẻ hợp lý vì mẫu có ba dòng. Nhưng dòng ấy là lượt chậm nhất, nên Hòa sẽ báo thời gian điển hình cao hơn thực tế.|The second row looks like the middle of a three-row sample. Here it is the slowest transaction, so Hoa would overstate normal latency.
Với ba lượt, muốn bao quát ít nhất 95% số lượt thì phải tính cả lượt chậm nhất. Báo cáo thật cần khoảng đo rõ ràng, đủ lượt và cùng quy tắc tính phân vị giữa các máy.|With three observations, covering at least 95% requires including the slowest one. Real reports need a defined time window, enough samples and a consistent percentile method.
Bạn bỏ lỗi khỏi \`count\` vì khách không mua được hàng. Báo cáo tính mọi yêu cầu.|You omit failed transactions from the total. All requests count.
Bạn dùng trung bình cho \`p95\` vì dễ tính. Nó che mất lượt chậm.|You use the mean for the upper percentile. It hides slow calls.`),
  fix("Việc cũ nhất|Oldest job", old, [
    get("/age?now=20&arrivals=17,12",{age:8}),
    get("/age?now=5&arrivals=",{age:0}),
    get("/age?now=7&arrivals=3,5",{age:4}),
  ], [["min(times)","max(times)"],["min(times)","times[0]"],["min(times)","sorted(times)[0]"]], `
Mến nhận lệnh dán tem theo lô. Máy báo thời gian chờ của lô mới nhất nên nhân viên tưởng hàng đợi vẫn thông thoáng. Một lô cũ đã nằm chờ gần hết ca mà chẳng ai để ý.|The labeling dashboard shows how long the newest batch has waited. Staff think the queue is moving smoothly. Men finds an older batch that has been waiting most of the shift.
\`now\` là giờ hiện tại. \`arrivals\` chứa các mốc đến tính bằng giây, cách nhau bằng dấu phẩy và có thể không theo thứ tự. Bản cũ chọn mốc lớn nhất.|The input \`arrivals\` lists arrival times in seconds, possibly out of order. The current code picks the latest time rather than the earliest.
Sửa \`GET /age\` nhận \`now\` nguyên và \`arrivals\` là chuỗi các mốc nguyên không lớn hơn \`now\`.~Trả 200 với \`age\` là tuổi của việc cũ nhất. Nếu chuỗi rỗng, trả \`{"age": 0}\`.|Fix \`GET /age\` for integer \`now\` and comma-separated integer arrivals no later than that time.~Return 200 with the oldest waiting time in \`age\`. An empty queue gives \`{"age": 0}\`.
Lô đến sớm nhất có mốc lớn hay nhỏ?|Which timestamp belongs to the earliest arrival?
Hãy thử hai mốc không theo thứ tự nhập.|Try two arrivals in reverse order.
Hàm đổi chuỗi \`17,12\` thành hai số. Lô cũ nhất đến lúc 12 nên ở giây 20 nó đã chờ 8 giây. Khi không có lô nào, hàm trả 0 mà không tìm giá trị nhỏ nhất.|The handler parses \`17,12\` and finds the earliest time, 12. At time 20 that batch has waited eight seconds. An empty list bypasses the minimum and returns zero.
Chọn số lớn nhất nghe hợp lý vì cần tìm thời gian chờ dài nhất. Nhưng số lớn nhất là giờ đến muộn nhất, nên bảng chỉ báo ba giây và Mến bỏ sót lô cũ.|The maximum looks right for the longest wait. It actually selects the latest arrival, hiding the older batch behind a three-second reading.
Ở đây các mốc dùng chung một đồng hồ. Hàng đợi thật cần thống nhất đơn vị và cách xử lý việc đã nhận nhưng chưa hoàn thành khi tính tuổi.|All samples use one clock. A real queue needs consistent time units and a policy for jobs already claimed but still unfinished.
Bạn lấy phần tử đầu vì tưởng hàng đã sắp. Lô đến sớm có thể nằm cuối chuỗi.|You take the first item assuming sorted input. The earliest may be last.
Bạn trả \`now\` khi hàng trống vì không có mốc để trừ. Quầy quy ước tuổi bằng 0.|You return the clock value for an empty queue. The convention is zero.`)
]);
