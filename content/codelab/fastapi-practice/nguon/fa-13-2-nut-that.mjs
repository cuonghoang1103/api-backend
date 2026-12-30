import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const wait = `@app.get("/wait")
def wait(pool: int, sql: int):
    return "pool" if pool > sql else "sql"
`;
const measured = `@app.get("/slow")
def slow(pool: int, sql: int, cpu: int, encode: int):
    times = {"pool": pool, "sql": sql, "cpu": cpu, "encode": encode}
    return {"part": max(times, key=times.get)}
`;
const bounds = `@app.get("/ceiling")
def ceiling(workers: int, pool: int):
    return {"capacity": min(workers, pool)}
`;
export default lesson("fa-13-2-nut-that", "13.2 — Finding the bottleneck: pool, threads, SQL, JSON", [
  read("Chờ hay chạy|Wait or execute", wait, [number("/wait?pool=8&sql=1","pool"),number("/wait?pool=2&sql=9","sql"),number("/wait?pool=4&sql=4","sql")], `
Tân kiểm máy tìm địa chỉ giao hàng. Có lúc máy đợi kết nối lâu, có lúc câu SQL chậm. Anh cần phân biệt hai giai đoạn.|Tan tests an address finder. Sometimes connection waits dominate and sometimes SQL is slow. He needs to distinguish them.
pool và sql là thời gian giả tính bằng mili giây.|pool and sql are simulated durations in milliseconds.
Theo điều kiện của \`GET /wait\` rồi ghi ba chuỗi.|Trace \`GET /wait\` and record the three strings.
Dấu lớn hơn có tính bằng nhau không?|Does greater than include ties?
Hàm chọn gì khi bằng nhau?|What does the function choose on ties?
Lượt đầu có pool lớn hơn nên trả pool. Lượt hai trả sql. Lượt ba bằng nhau nên cũng trả sql.|The first has larger pool and gives pool. The second gives sql. The tie also gives sql.
Chọn SQL cho mọi lượt vì cùng đọc bảng có vẻ hợp lý. Tân sẽ sửa câu lệnh dù phần chờ mới dài.|SQL seems likely because all requests use a table. Tan may edit a query when the wait is longer.
Đây là so sánh hai mốc. Máy thật cần đo cả thời gian giữ kết nối để tìm nguyên nhân chờ.|This compares two intervals. Real diagnosis also needs connection hold time.
Bạn cộng hai số vì đó là tổng. Hàm chọn tên giai đoạn.|You add the durations. The handler picks a stage.
Bạn chọn pool ở lượt hòa vì nó đứng trước. Điều kiện chỉ xét lớn hơn.|You pick pool on ties because it comes first. The condition is strict.`),
  exercise("Bốn đồng hồ|Four timers", measured, [get("/slow?pool=3&sql=9&cpu=1&encode=2",{part:"sql"}),get("/slow?pool=7&sql=1&cpu=5&encode=2",{part:"pool"}),get("/slow?pool=1&sql=2&cpu=3&encode=8",{part:"encode"}),get("/slow?pool=2&sql=3&cpu=7&encode=1",{part:"cpu"})], [["key=times.get","key=str"],["max(times","min(times"],["max(times, key=times.get)","max(times, key=lambda name: times[name])"]], `
Bảo đo màn hình bản đồ địa hình. Mỗi lượt có bốn giai đoạn. Anh muốn bắt đầu kiểm ở chỗ tốn thời gian nhất.|Bao measures a terrain map. Each request has four stages. He wants to start \`with\` the slowest.
Bốn số giả đo chờ kết nối, SQL, tính toán và mã hóa \`JSON\`.|Four simulated timings cover pool wait, SQL, CPU and encoding.
Viết \`GET /slow\` nhận pool, sql, cpu, encode nguyên không âm.~Trả 200 với part là tên giai đoạn lâu nhất. Nếu hòa, ưu tiên theo thứ tự tham số.|Write \`GET /slow\` \`with\` nonnegative integers pool, sql, cpu and encode.~Return 200 \`with\` part naming the longest stage. Break ties by parameter order.
Cần so tên hay thời gian?|Compare names or durations?
Hãy dùng max với hàm lấy giá trị của mỗi khóa.|Use max with a value lookup.
Hàm ghép tên với số đo. Với 3, 9, 1, 2 nó chọn sql vì 9 lớn nhất.|The handler pairs names \`with\` times. For 3, 9, 1, 2 it picks sql because 9 is largest.
Lấy max trên tên có vẻ đủ vì dùng từ điển. Bảo sẽ nhận tên đứng cuối theo chữ cái.|Taking max on names seems enough. Bao gets the alphabetically last key.
Bài chỉ chọn nơi cần đo tiếp. Một pool đầy có thể do câu SQL giữ kết nối lâu.|This picks a place to investigate. A full pool may result from slow SQL holding connections.
Bạn trả 9 vì đó là số lớn nhất. Quầy cần tên sql.|You return 9 as the maximum. The desk needs sql.
Bạn chỉ xét pool vì hay gặp lỗi. Giai đoạn khác cũng có thể chậm.|You check only pool because it often fails. Other stages can dominate.`),
  fix("Chỗ hẹp nhất|Tightest limit", bounds, [get("/ceiling?workers=8&pool=3",{capacity:3}),get("/ceiling?workers=2&pool=6",{capacity:2}),get("/ceiling?workers=4&pool=4",{capacity:4})], [["min(workers, pool)","workers"],["min(workers, pool)","max(workers, pool)"],["min(workers, pool)","min(pool, workers)"]], `
Tuấn tăng worker cho máy lập bản đồ. Số lượt chạy đồng thời vẫn đứng yên. Anh cần tính giới hạn từ cả hai nguồn lực.|Tuan adds workers to a map service. Concurrent work stays flat. He needs the limit from both resources.
Mỗi lượt cần một worker và một kết nối từ pool chung. Hàm đang chỉ đếm worker.|Each call needs a worker and a shared pool slot. The handler counts workers alone.
Sửa \`GET /ceiling\` nhận workers và pool nguyên dương.~Trả 200 với capacity là số lượt tối đa chạy cùng lúc.|Fix \`GET /ceiling\` for positive integer workers and pool.~Return 200 \`with\` capacity equal to the maximum simultaneous calls.
Nguồn nào hết trước?|Which resource runs out first?
Hãy tìm nguồn lực có ít chỗ hơn.|Use the smaller count.
Tám worker có ba kết nối. Hàm trả 3 vì ba lượt đã dùng hết pool.|Eight workers have three connections. The handler returns 3 because three jobs fill the pool.
Thêm worker có vẻ giúp mọi đường. Tuấn sẽ chỉ tăng số người đợi kết nối.|Adding workers seems helpful. Tuan only creates more waiters.
Đây là mô hình một pool chung. Khi mỗi tiến trình có pool riêng, nhóm phải tính lại tổng số kết nối.|This models a shared pool. With per-process pools, recalculate total connections.
Bạn cộng hai số vì đều là tài nguyên. Mỗi việc cần cả hai.|You add resources. Each job needs both.
Bạn chọn pool cho mọi lượt. Worker có thể ít hơn.|You always choose pool size. Workers can be fewer.`)
]);
