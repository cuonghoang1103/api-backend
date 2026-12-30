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
Mỹ đo thời gian tìm tuyến giao hàng ngay sau khi khởi động máy. Lần đầu ứng dụng phải nạp bản đồ nên tài xế đợi lâu hơn hẳn. Cô muốn biết liệu những người tra tuyến tiếp theo có phải đợi lâu như vậy không.|The first driver to look up a route after a restart has to wait for the map to load. My wants to know how long the next drivers might wait. She runs the same search four times and keeps the results in order.
Danh sách \`times\` ghi bốn thời gian tính bằng mili giây. Khi gọi \`GET /warm\`, bạn truyền \`skip\` để cho \`warm\` biết cần bỏ qua bao nhiêu lượt đầu.|The list \`times\` holds the four timings in milliseconds. The \`skip\` parameter on \`GET /warm\` tells \`warm\` how many early runs to leave out.
Mỗi kết quả là một số nguyên. Hãy đọc lát cắt \`times[skip:]\` trước khi tính giá trị lớn nhất.|Each result is an integer. Work out which values are in \`times[skip:]\` before taking the maximum.
Dấu hai chấm sau \`skip\` cho biết lát cắt kết thúc ở đâu?|How far does a slice extend when there is nothing after the colon?
Lượt đo 90 còn nằm trong danh sách khi \`skip\` bằng 0 không?|Does the 90 ms run survive a skip of zero?
Với \`skip=0\`, hàm \`max\` xét cả bốn lượt nên trả 90. Khi bỏ một lượt, hàm chỉ xét 2, 3 và 4 nên trả 4. Bỏ thêm lượt thứ hai vẫn còn 3 và 4, vì vậy kết quả cuối cũng là 4.|The first slice starts at index zero, so \`max\` sees all four values and returns 90. The second starts at index one, leaving 2, 3 and 4. The final slice contains 3 and 4, so both of those calls return 4.
Mỹ dễ coi 90 là số bất thường rồi bỏ luôn khi đọc báo cáo. Nhưng ở lượt đầu, \`skip\` bằng 0 nên hàm giữ số đó. Nếu bỏ qua nó, cô sẽ bỏ sót đúng khoảng chờ mà tài xế đầu tiên gặp mỗi sáng.|It is tempting to dismiss 90 as an outlier. The first call explicitly keeps it, and it represents a delay a driver really experiences after each restart.
Khi đo dịch vụ thật, nhóm của Mỹ có thể ghi riêng thời gian khởi động và thời gian sau khi bản đồ đã nằm trong bộ nhớ. Nếu máy thường xuyên khởi động lại, nhóm còn cần biết bao nhiêu khách gặp lượt chậm đầu tiên.|In production, My can report cold starts separately from searches with a warm cache. If the service restarts often, she should also count how many drivers hit that first slow request.
Bạn lấy 3 vì đó là số đầu còn lại sau khi bỏ hai lượt. Hàm \`max\` vẫn xét cả số 4 phía sau.|You pick 3 because it is first after two skips. The maximum also considers the 4 that follows.
Bạn tưởng \`skip=1\` giữ lại đúng một số. Lát cắt này bỏ một số và giữ phần còn lại.|You read \`skip=1\` as keeping one sample. It drops one and keeps the rest.`),
  exercise("Đuôi thời gian|Tail latency", measures, [get("/stats?values=90,2,3,4",{p50:3,p95:90,p99:90}),get("/stats?values=9,1,5",{p50:5,p95:9,p99:9}),get("/stats?values=1",{p50:1,p95:1,p99:1})], [["sorted(","list("],["rank(50)","rank(95)"],["ceil(len(samples) * percent / 100)","ceil(percent * len(samples) / 100)"]], `
Hà phụ trách API tìm chỗ đỗ xe. Điện thoại của khách thường hiện kết quả ngay, nhưng có người chờ lâu đến mức lái qua cả lối rẽ. Hà muốn biết các lượt chậm nhất kéo dài bao lâu vì con số trung bình che mất sự khác biệt đó.|Most drivers see parking options in time to turn into the lot. A few get the answer after they have already passed the entrance. Ha wants to see how much longer those drivers wait than a typical driver.
Ứng dụng đã có hàm \`ceil\` để làm tròn lên. Bạn sẽ nhận các thời gian tính bằng mili giây dưới dạng chuỗi, chẳng hạn \`90,2,3,4\`.|The starter imports \`ceil\` to round a number up. The timings arrive as text like \`90,2,3,4\` and represent milliseconds.
Viết \`stats\` cho \`GET /stats\`, nhận tham số \`values\` gồm ít nhất một số nguyên, các số cách nhau bằng dấu phẩy.~Chuyển các số sang kiểu \`int\` rồi sắp tăng dần. Với mỗi mức phần trăm, tính hạng bằng cách nhân số lượt với mức đó, chia cho 100 rồi làm tròn lên.~Trả 200 với JSON gồm \`p50\`, \`p95\` và \`p99\`, lần lượt là số ở hạng tính được cho 50%, 95% và 99%. Hạng đầu tiên là 1.|Write \`stats\` for \`GET /stats\`. The query parameter \`values\` contains one or more comma-separated integers.~Convert the values to integers and sort them from small to large. Multiply the count by each percentage, divide by 100 and round up to get the rank.~Return 200 with the values at the 50%, 95% and 99% ranks under \`p50\`, \`p95\` and \`p99\`. Start counting ranks at one.
Trong bốn lượt, cần lấy bao nhiêu lượt để có ít nhất 95% số mẫu?|How many of four samples do you need to cover at least 95%?
Hạng thứ nhất nằm ở chỉ số nào trong danh sách Python?|Which Python index holds the item ranked first?
Hàm tách chuỗi rồi sắp các số thành 2, 3, 4 và 90. Với 50%, hạng là 2 nên \`rank\` lấy số 3 ở chỉ số 1. Hai mức 95% và 99% đều phải làm tròn lên hạng 4, vì vậy cả hai cho 90.|After splitting and sorting, the handler has 2, 3, 4 and 90. Half the observations fit within the first two positions, so \`rank\` returns 3 at index one. Both higher percentages round up to rank four and give 90.
Vì dữ liệu đến dưới dạng chữ, bạn có thể nghĩ cứ sắp trước rồi đổi kiểu sau cũng được. Khi có cả 10 và 2, cách ấy đặt 10 trước 2. Hà sẽ báo sai thời gian mà đa số tài xế phải chờ.|Sorting first and converting later seems harmless. Text order puts 10 before 2, so the report can give Ha the wrong cutoff for most drivers.
Với bốn mẫu, chỉ một lượt chậm đã quyết định cả hai phân vị cao. Khi đo thật, Hà cần nhiều lượt hơn và phải ghi cách tính phân vị để đồng nghiệp so được kết quả giữa hai bản.|Four samples let one slow lookup determine both upper percentiles. Ha needs more observations and a documented ranking rule to compare releases fairly.
Bạn dùng hạng làm chỉ số vì cả hai cùng chỉ vị trí. Đến hạng cuối, chỉ số đó đã vượt quá danh sách.|You use the rank as the index. At the last rank that puts you one past the end.
Bạn bỏ lượt 90 để tránh số bất thường. Chính lượt đó cho biết có khách đợi lâu hơn hẳn.|You drop 90 to tidy the data. That is the delay Ha needs to see.`),
  fix("Số lượt thất bại|Missing failures", count, [get("/rate?success=8&failed=2",{total:10,failed:2}),get("/rate?success=0&failed=3",{total:3,failed:3}),get("/rate?success=3&failed=0",{total:3,failed:0})], [["success + failed","success"],["\"failed\": failed","\"failed\": 0"],["success + failed","failed + success"]], `
Minh thử tải hệ thống trả lời câu hỏi tuyển dụng. Hôm máy chủ bận, ba người gửi câu hỏi mà cả ba đều gặp lỗi. Bảng báo cáo lại ghi rằng chưa có ai dùng hệ thống, khiến Minh mất dấu sự cố.|Three applicants send questions during a busy period and all three requests fail. Minh checks the load report and sees zero requests. He needs the report to count every attempt so the team can see the outage.
Hàm \`rate\` nhận hai số đếm từ chương trình thử tải. \`success\` là số lượt thành công, \`failed\` là số lượt thất bại. Bản cũ lấy riêng \`success\` làm tổng.|The test runner passes two counts to \`rate\`. The current handler uses \`success\` alone as its total even though it also receives \`failed\`.
Sửa \`GET /rate\` để nhận hai số nguyên không âm \`success\` và \`failed\` trên URL.~Trả 200 với JSON có \`total\` bằng tổng số lượt và \`failed\` bằng số lượt thất bại ban đầu. Vẫn đếm đủ khi một trong hai số bằng 0.|Fix \`GET /rate\` for two nonnegative integer query parameters, \`success\` and \`failed\`.~Return 200 with the overall count in \`total\` and the original failure count in \`failed\`. Either input may be zero.
Nếu cả ba lượt đều hỏng thì có bao nhiêu người đã gửi yêu cầu?|How many attempts were made if all three failed?
Từ hai số đếm đã có, Minh sẽ lấy số nào làm mẫu số khi tính tỷ lệ lỗi?|Which count should Minh divide by to find the failure rate?
Khi nhận 8 lượt thành công và 2 lượt lỗi, hàm cộng hai nhóm để trả \`total\` bằng 10. Nó giữ \`failed\` bằng 2, nhờ vậy Minh tính được tỷ lệ lỗi là 2 trên 10. Nếu không có lượt nào thành công, phép cộng vẫn giữ đủ số lượt hỏng.|With eight successes and two failures, the handler adds the two counts and reports ten attempts. Keeping \`failed\` at two lets Minh see that two out of ten requests failed. The same addition works when every attempt fails.
Chỉ đếm lượt thành công có vẻ hợp lý khi tính số câu trả lời đã gửi. Nhưng nếu dùng số ấy cho mọi yêu cầu, đợt lỗi toàn bộ sẽ trông như lúc chẳng có khách nào đến.|Counting only successes makes sense for delivered answers. Using that figure for traffic makes a complete outage look like an empty queue.
Ở dịch vụ thật, Minh còn đối chiếu số lần hết thời gian chờ phía khách với nhật ký máy chủ. Một yêu cầu có thể đã thất bại ở cổng vào trước khi tới được ứng dụng.|Minh would also compare client timeouts with server logs. A request that fails at the gateway may never reach the app.
Bạn trả 0 cho \`failed\` vì đã cộng lỗi vào tổng. Minh vẫn cần số lỗi riêng để tính tỷ lệ.|You clear \`failed\` once it is included in the total. Minh still needs that count to calculate the rate.
Bạn coi \`success\` là số yêu cầu gửi đi. Nó chỉ đếm những lượt đã thành công.|You treat \`success\` as the number sent. It counts only requests that worked.`)
]);
