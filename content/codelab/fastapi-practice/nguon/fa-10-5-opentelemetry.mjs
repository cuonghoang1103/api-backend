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
def age(now: int, first: int):
    return {"age": now - first}
`;
export default lesson("fa-10-5-opentelemetry", "10.5 — Observability for FastAPI: request IDs, structured logs, metrics and OpenTelemetry traces", [
  read("Dấu theo yêu cầu|Request trace", trace, [number("/trace/a",[8,9]),number("/trace/b",[23]),number("/trace/c",[])], `
Bình tra lỗi ở cửa nhận bưu phẩm. Sổ ghi lẫn nhiều lượt. Anh cần tìm đúng hai dòng của khách gọi điện.|Binh traces an intake error. The log mixes requests. He needs the caller's two entries.
log có mã id, thời gian ms và mã HTTP status.|log holds id, duration ms and HTTP status.
Theo bộ lọc của \`GET /trace/{key}\` rồi ghi ba danh sách.|Trace the filter for \`GET /trace/{key}\` and record three lists.
Mã nào xuất hiện trong hai lượt gọi?|Which ID repeats?
Hàm giữ trường nào?|Which field does the handler keep?
Mã a cho [8, 9]. Mã b chỉ có 23. Mã c không khớp nên trả [].|ID a gives [8, 9]. b has only 23. c matches nothing and returns [].
Lấy dòng gần nhất có vẻ nhanh. Bình sẽ bỏ mất bước đầu của yêu cầu.|Taking the latest line looks quick. Binh misses the first step.
Khi dùng \`OpenTelemetry\`, nhóm có thể nối các bước qua trace ID. Sổ này chỉ mô phỏng các dòng ghi.|\`OpenTelemetry\` can link steps by trace ID. This log is simulated.
Bạn cộng 8 và 9 để đo tổng. Hàm trả từng số.|You add 8 and 9. The handler returns individual values.
Bạn lấy 503 vì đang tìm lỗi. Hàm đọc ms.|You take 503 to find the error. The handler reads ms.`),
  exercise("Ba lượt đo|Three measurements", report, [get("/report",{count:3,errors:1,p50:9,p95:23}),get("/report",{count:3,errors:3,p50:9,p95:23},"for row in log: row['status']=500"),get("/report",{count:3,errors:1,p50:8,p95:9},"log[1]['ms']=1")], [["durations[1]","durations[0]"],[" >= 500"," >= 4000"],["durations[-1]","max(durations)"]], `
Hòa theo dõi máy bán hàng tự động. Trung bình thấp nhưng khách vẫn phàn nàn. Cô cần biết cả lượt chậm và số lỗi.|Hoa monitors a vending machine. The mean is low but complaints persist. She needs slow calls and error counts.
log có đúng ba dòng. Mỗi dòng ghi ms và status.|log has exactly three rows \`with\` ms and status.
Viết \`GET /report\` trả 200 với count là số dòng, errors là số mã từ 500 trở lên.~Với ba dòng, trả \`p50\` là số giữa và \`p95\` là số lớn nhất sau khi sắp ms.|Write \`GET /report\` returning 200 \`with\` count and errors for status at least 500.~For three rows, return \`p50\` as the middle and \`p95\` as the largest sorted duration.
Dòng giữa trước và sau khi sắp khác nhau thế nào?|How does sorting change the middle value?
Hãy đếm mã lỗi riêng với việc sắp xếp thời gian.|Separate status from duration.
Hàm sắp 8, 23, 9 thành 8, 9, 23. Nó lấy 9 và 23 rồi đếm một mã 503.|The handler sorts 8, 23, 9 into 8, 9, 23. It takes 9 and 23 and counts one 503.
Lấy dòng thứ hai nghe hợp lý vì có ba dòng. Hòa sẽ báo sai trung vị nếu chưa sắp.|The second row looks central. Without sorting Hoa reports the wrong median.
Đây là mẫu nhỏ với quy tắc chọn hạng. Báo cáo thật cần thống nhất cách tính phân vị và khoảng đo.|This tiny sample uses ranks. Real reports need a shared percentile method and time window.
Bạn bỏ lỗi khi đếm count. Báo cáo tính mọi lượt.|You exclude failures from count. The report counts every request.
Bạn lấy trung bình cho \`p95\`. Nó che mất lượt chậm.|You use the mean for \`p95\`. It hides slow requests.`),
  fix("Việc cũ nhất|Oldest job", old, [get("/age?now=20&first=12",{age:8}),get("/age?now=5&first=5",{age:0}),get("/age?now=7&first=3",{age:4})], [["now - first","first"],["now - first","now"],["now - first","abs(first - now)"]], `
Mến nhận yêu cầu dán tem theo lô. Bảng báo giờ đến thay cho thời gian chờ. Nhân viên không biết lô nào trễ.|Men receives labeling jobs. The board shows arrival time instead of waiting time. Staff cannot spot delays.
first là mốc việc cũ nhất, now là giờ hiện tại. Cả hai đo bằng giây.|first is the oldest arrival and now is current time. Both use seconds.
Sửa \`GET /age\` nhận hai mốc nguyên với now không nhỏ hơn first.~Trả 200 với \`{"age": 8}\` khi now là 20 và first là 12.|Fix \`GET /age\` for integer times \`with\` now at least first.~Return 200 \`with\` \`{"age": 8}\` for now 20 and first 12.
Mốc nào cần trừ?|Which time should be subtracted?
Hãy thử hai mốc bằng nhau để kiểm tra tuổi của việc mới đến.|Try equal times.
Hàm lấy 20 trừ 12. Bảng nhận tuổi việc là 8 giây.|The handler subtracts 12 from 20. The board gets an age of eight seconds.
Hiện giờ đến giúp tra sổ. Mến vẫn phải tự tính thời gian chờ từng lô.|Arrival time helps \`with\` lookup. Men still has to calculate the wait.
Khi hàng trống, hệ thống cần quy ước riêng cho tuổi việc. Bài giả định luôn có việc đầu tiên.|Empty queues need a separate convention. This task assumes an oldest job exists.
Bạn trả now vì đó là giờ mới nhất. Tuổi cần cả hai mốc.|You return now as the latest time. Age needs both values.
Bạn cộng hai mốc vì cùng đơn vị. Khoảng cách là hiệu.|You add times because units match. Duration is their difference.`)
]);
