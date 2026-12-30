import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const sample = `times = [90, 2, 3, 4]
@app.get("/warm")
def warm(skip: int):
    return max(times[skip:])
`;
const measures = `from math import ceil

@app.get("/stats")
def stats(values: str):
    samples = sorted(int(item) for item in values.split(","))
    def rank(percent):
        return samples[ceil(len(samples) * percent / 100) - 1]
    return {"p50": rank(50), "p95": rank(95), "p99": rank(99)}
`;
const count = `@app.get("/rate")
def rate(success: int, failed: int):
    return {"total": success + failed, "failed": failed}
`;
export default lesson("fa-13-1-do-cho-dung", "13.1 — Measuring properly", [
  read("Lần mở máy|Cold start", sample, [number("/warm?skip=0",90),number("/warm?skip=1",4),number("/warm?skip=2",4)], `
Mỹ đo máy tìm tuyến giao hàng. Lượt đầu chậm vì máy nạp dữ liệu. Cô cần biết số lớn nhất sau khi bỏ lượt khởi động.|My measures a delivery planner. Its first lookup loads data. She needs the maximum after warmup.
times chứa bốn thời gian theo mili giây. skip là số lượt đầu bỏ qua.|times holds four durations in milliseconds. skip counts initial samples to omit.
Theo lát cắt times rồi ghi số từ \`GET /warm\`.|Trace the times slice and record \`GET /warm\` numbers.
Giá trị lớn nhất ở vị trí nào?|Where is the maximum?
Bỏ hai lượt còn gì?|What remains after skipping two?
Lượt đầu lấy 90. Bỏ một lượt còn 2, 3, 4 nên lấy 4. Bỏ hai lượt vẫn có 4.|The first call gives 90. Skipping one leaves 2, 3, 4 \`with\` maximum 4. Skipping two still gives 4.
Gộp lần khởi động vào phép đo thường có vẻ công bằng. Mỹ sẽ báo chậm hơn nhiều so với các lượt sau.|Including startup seems fair. My would report much slower steady operation.
Bài dùng số đo mẫu. Nhóm nên ghi riêng thời gian mở máy và thời gian vận hành ổn định.|This uses sample timings. Record startup and steady performance separately.
Bạn chọn 3 vì bỏ hai lượt. Hàm lấy lớn nhất.|You choose 3 after skipping two. The handler takes the maximum.
Bạn loại luôn 90 vì là ngoại lệ. Lượt skip=0 vẫn giữ nó.|You always discard 90 as an outlier. skip=0 retains it.`),
  exercise("Đuôi thời gian|Tail latency", measures, [get("/stats?values=90,2,3,4",{p50:3,p95:90,p99:90}),get("/stats?values=9,1,5",{p50:5,p95:9,p99:9}),get("/stats?values=1",{p50:1,p95:1,p99:1})], [["sorted(","list("],["rank(50)","rank(95)"],["ceil(len(samples) * percent / 100)","ceil(percent * len(samples) / 100)"]], `
Hà đo API tìm bến đỗ xe. Phần lớn khách nhận câu trả lời nhanh. Một vài lượt rất chậm bị số trung bình che mất.|Ha measures a parking finder. Most replies are fast. The mean hides a few slow ones.
values chứa các số nguyên cách nhau bằng dấu phẩy. ceil làm tròn lên.|values contains comma-separated integers. ceil rounds up.
Viết \`GET /stats\` nhận values không rỗng.~Sắp số tăng dần. Với mỗi phần trăm p, lấy phần tử hạng ceil(n × p / 100) tính từ 1.~Trả 200 với ba trường \`p50\`, \`p95\`, \`p99\`.|Write \`GET /stats\` for nonempty values.~Sort ascending and use rank ceil(n × p / 100) starting at one for each p.~Return 200 \`with\` \`p50\`, \`p95\` and \`p99\`.
Hạng thứ hai có chỉ số nào?|Which index is rank two?
Chuyển chuỗi thành số trước khi sắp.|Convert text to integers before sorting.
Hàm sắp 2, 3, 4, 90. Hạng 50% là 2 nên lấy 3. Hai hạng cuối đều lấy 90.|The sorted values are 2, 3, 4, 90. Rank two gives 3 for \`p50\`. Both later ranks give 90.
Sắp chuỗi có vẻ đủ vì đầu vào là chữ. Số 10 sẽ đứng trước 2 và Hà báo sai phân vị.|Sorting text seems enough for a query. Then 10 comes before 2 and the percentile is wrong.
Bài dùng hạng gần nhất theo quy tắc làm tròn lên. Đo thật cần nhiều lượt và báo cả độ nhiễu giữa các lần chạy.|The lab uses the nearest rank rounded up. Real measurements need repeated runs and variation estimates.
Bạn dùng vị trí hạng làm chỉ số. Danh sách Python bắt đầu ở 0.|You use rank as the index. Python starts at 0.
Bạn bỏ lượt chậm để làm sạch dữ liệu. Đó là phần Hà cần đo.|You drop slow calls to clean data. Ha needs them measured.`),
  fix("Số lượt thất bại|Missing failures", count, [get("/rate?success=8&failed=2",{total:10,failed:2}),get("/rate?success=0&failed=3",{total:3,failed:3}),get("/rate?success=3&failed=0",{total:3,failed:0})], [["success + failed","success"],["\"failed\": failed","\"failed\": 0"],["success + failed","failed + success"]], `
Minh đo máy trả lời câu hỏi tuyển dụng. Máy thử chỉ đếm lượt thành công. Báo cáo làm người đọc tưởng không có khách nào gặp lỗi.|Minh measures a hiring FAQ. The test counts only successful requests. The report hides failures.
rate nhận số lượt thành công và thất bại. total đang bỏ qua lỗi.|rate receives successes and failures. total skips failures.
Sửa \`GET /rate\` nhận success và failed nguyên không âm.~Trả 200 với total là tổng cả hai và failed là số lỗi.|Fix \`GET /rate\` \`with\` nonnegative integer success and failed.~Return 200 \`with\` total across both and failed as the error count.
Lỗi có phải một lượt gọi không?|Is a failure still a request?
Hãy thử khi mọi lượt đều lỗi.|Try all failures.
Tám lượt đúng và hai lỗi cho tổng 10. Hàm giữ riêng failed bằng 2.|Eight successes and two failures give 10 total. The handler keeps failed at 2.
Chỉ đếm lượt đúng giúp tính số khách phục vụ. Minh sẽ đánh giá sai tỷ lệ lỗi nếu dùng số đó làm mẫu số.|Success counts show served users. Minh gets a wrong error rate if he uses them as the denominator.
Máy phát tải kín chờ phản hồi rồi mới gửi tiếp. Khi máy chậm, phép đo đó có thể giảm cả lượng yêu cầu tới.|A closed load generator waits before retrying. A slow server can reduce incoming demand in that test.
Bạn bỏ mọi lỗi vì không có thời gian đo. Vẫn phải đếm lượt thất bại.|You skip failures without timing data. They still count.
Bạn chia cho tổng vì muốn tỷ lệ. Đề yêu cầu số lượt.|You divide for a rate. The task asks for counts.`)
]);
