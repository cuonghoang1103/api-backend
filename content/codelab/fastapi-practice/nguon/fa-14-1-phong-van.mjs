import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const samples = `@app.get("/result")
def result(before: int, after: int):
    return {"ratio": before // after if before % after == 0 else before / after, "saved_ms": before - after}
`;
const answer = `@app.get("/evidence")
def evidence(before: int, after: int, requests: int):
    return {
        "faster": after < before,
        "samples": requests,
        "saved_ms": before - after,
    }
`;
const honesty = `@app.get("/claim")
def claim(runs: int, verified: bool, same_load: bool, errors: int):
    supported = runs >= 2 and verified and same_load and errors == 0
    return {"supported": supported, "errors": errors}
`;
export default lesson("fa-14-1-phong-van", "14.1 — Twenty interview questions", [
  read("Tỷ lệ ở bàn phỏng vấn|Interview ratio", samples, [number("/result?before=90&after=30",{ratio:3,saved_ms:60}),number("/result?before=10&after=10",{ratio:1,saved_ms:0}),number("/result?before=10&after=20",{ratio:0.5,saved_ms:-10})], `
Diệu kể trong buổi phỏng vấn rằng cô đã sửa API tra bảng màu. Người phỏng vấn đưa ra ba cặp số đo và hỏi lượt nào nhanh lên, lượt nào chậm đi. Nếu chỉ đọc hệ số mà không biết nó được tính theo chiều nào, Diệu có thể kể ngược kết quả.|During an interview, Dieu describes a change to a color lookup service. The interviewer shows her three pairs of timings. She needs to explain which runs improved and how much time each caller gained or lost.
Hàm \`result\` ở \`GET /result\` nhận thời gian cũ \`before\` và thời gian mới \`after\`, đều tính bằng mili giây và lớn hơn 0. Hàm trả hệ số \`ratio\` và số mili giây tiết kiệm được trong \`saved_ms\`.|The \`result\` handler at \`GET /result\` receives positive times in milliseconds. The old time is \`before\` and the new one is \`after\`. The response contains a ratio and a signed time saving.
Ghi cả hai trường của mỗi câu trả lời. Hãy đọc điều kiện chia hết để biết lúc nào hàm dùng phép chia nguyên.|Record both fields for each call. Check when the division has no remainder to see which division operator runs.
Khi thời gian mới gấp đôi thời gian cũ, số nào nằm trên tử số?|When the new time doubles, which duration is in the numerator?
Nếu lượt mới chậm hơn, phép trừ sẽ cho số mang dấu gì?|What sign does the subtraction produce for a slower run?
Lượt đầu chia hết nên 90 chia 30 cho hệ số 3, đồng thời tiết kiệm 60 mili giây. Hai mốc 10 và 10 cho hệ số 1 và mức tiết kiệm bằng 0. Lượt cuối không chia hết nên hàm dùng phép chia thường, trả 0,5 và mức tiết kiệm âm 10.|The first division is exact, so 90 divided by 30 gives a ratio of three and a saving of 60 ms. Equal times give one and zero. The last division uses \`/\` and gives 0.5, while the difference is minus 10 ms.
Thấy thời gian tăng gấp đôi, bạn dễ ghi hệ số 2. Nhưng hàm lấy thời gian cũ chia cho thời gian mới, nên 2 sẽ khiến người nghe tưởng bản mới chạy nhanh gấp đôi.|A doubled duration might suggest a ratio of two. The handler divides the old time by the new one, so that answer would describe a speedup instead of a slowdown.
Trong buổi phỏng vấn, Diệu có thể nói rõ thời gian giảm từ 90 xuống 30 mili giây với cùng một truy vấn. Nếu đây chỉ là một lần chạy, cô nên nói thêm mình sẽ đo lại dưới tải nào trước khi kết luận cho cả dịch vụ.|Dieu can say that the same lookup fell from 90 to 30 ms. If she measured only once, she can explain what load she would test before making a claim about the service as a whole.
Bạn dùng \`//\` cho mọi lượt vì đầu vào là số nguyên. Lượt cuối sẽ mất phần lẻ và cho 0.|You use integer division throughout because the inputs are integers. The final ratio would fall to zero.
Bạn lấy hiệu theo chiều sau trừ trước vì muốn đo thay đổi. \`saved_ms\` ghi thời gian tiết kiệm nên lượt chậm hơn phải cho số âm.|You subtract the old time from the new to measure change. The saving uses the opposite order so a slowdown has a negative value.`),
  exercise("Bằng chứng ngắn|Brief evidence", answer, [get("/evidence?before=80&after=30&requests=5",{faster:true,samples:5,saved_ms:50}),get("/evidence?before=20&after=25&requests=3",{faster:false,samples:3,saved_ms:-5}),get("/evidence?before=5&after=5&requests=1",{faster:false,samples:1,saved_ms:0})], [["after < before","after <= before"],["before - after","after - before"],["before - after","-(after - before)"]], `
Nam chuẩn bị kể về lần sửa API tìm sân bóng. Sau khi thêm bộ nhớ đệm, một nhóm truy vấn nhanh hơn nhưng nhóm khác lại chậm thêm. Anh muốn đưa cả hai vào bản tóm tắt để người phỏng vấn biết kết quả nào đáng tin và cần đo thêm ở đâu.|Nam added a cache to a sports venue finder. Some searches sped up, while others took longer. He wants a short record of each test so he can explain the trade-off during an interview.
Mỗi lần đo có hai thời gian tính bằng mili giây và số yêu cầu đã thử. Bạn sẽ nhận chúng lần lượt qua \`before\`, \`after\` và \`requests\` trên URL.|The query supplies the old and new timings in milliseconds as \`before\` and \`after\`. The count \`requests\` says how many requests went into the measurement.
Viết \`evidence\` cho \`GET /evidence\`, nhận ba số nguyên không âm \`before\`, \`after\` và \`requests\`.~Trả 200 với JSON có \`samples\` bằng \`requests\` và \`saved_ms\` bằng thời gian cũ trừ thời gian mới.~Đặt \`faster\` thành \`true\` chỉ khi thời gian mới thấp hơn. Nếu bằng nhau hoặc chậm hơn, trả \`false\`.|Write \`evidence\` for \`GET /evidence\` with three nonnegative integer query parameters, \`before\`, \`after\` and \`requests\`.~Return 200 with the request count in \`samples\` and the old time minus the new time in \`saved_ms\`.~Set \`faster\` to \`true\` only when the new time is lower. Use \`false\` for equal or slower results.
Nếu hai lần đo đều mất 5 mili giây thì Nam có thể nói là nhanh hơn không?|Can Nam claim a speedup when both measurements are five milliseconds?
Với 20 trước và 25 sau, làm sao để người đọc thấy bản mới chậm thêm 5 mili giây?|How can the report show that moving from 20 to 25 ms cost five extra milliseconds?
Khi nhận ba yêu cầu đã đo với thời gian từ 20 lên 25, hàm so sánh hai mốc và đặt \`faster\` thành \`false\`. Phép trừ cho \`saved_ms\` bằng âm 5, còn \`samples\` giữ số 3. Nam đọc được cả chiều thay đổi lẫn số lượt dùng để tính.|For the run with three requests, the new time of 25 is above the old time of 20. The comparison gives \`false\` and subtraction gives \`saved_ms\` of minus five. Keeping \`samples\` at three tells Nam how much evidence he has.
Lấy trị tuyệt đối tiện khi chỉ muốn nói hai mốc cách nhau bao xa. Nhưng nếu Nam ghi số dương vào cột thời gian tiết kiệm, người đọc sẽ tưởng nhóm truy vấn ấy cũng nhanh lên.|An absolute difference tells you how far apart the timings are. In a column labeled time saved, a positive five would make a slower search look like a gain.
Báo cáo này chỉ có một cặp thời gian cho mỗi nhóm. Khi trình bày về bộ nhớ đệm, Nam có thể tách lượt tìm lần đầu khỏi lượt tìm lại cùng sân, vì lần đầu chưa có dữ liệu để dùng lại.|The report gives one pair of timings per group. Nam could separate first searches from repeat searches, since the cache cannot serve a result it has never seen.
Bạn dùng \`<=\` vì bản mới vẫn nhanh bằng bản cũ. Hai mốc bằng nhau chỉ cho thấy tốc độ giữ nguyên.|You use \`<=\` because the new version is at least as fast. Equal timings show no improvement.
Bạn đặt \`samples\` bằng 2 vì thấy hai thời gian. Mỗi thời gian có thể tổng hợp nhiều yêu cầu.|You count two samples because there are two timings. Each timing can summarize many requests.`),
  fix("Lời khẳng định sớm|Premature claim", honesty, [
    get("/claim?runs=1&verified=true&same_load=true&errors=0", {supported:false,errors:0}),
    get("/claim?runs=3&verified=false&same_load=true&errors=0", {supported:false,errors:0}),
    get("/claim?runs=2&verified=true&same_load=true&errors=0", {supported:true,errors:0}),
    get("/claim?runs=2&verified=true&same_load=false&errors=0", {supported:false,errors:0}),
    get("/claim?runs=4&verified=true&same_load=true&errors=1", {supported:false,errors:1}),
  ], [
    ["runs >= 2 and verified and same_load and errors == 0", "runs >= 2 and verified"],
    ["errors == 0", "errors <= 1"],
    ["runs >= 2", "runs > 1"],
  ], `
Thảo định kể về lần tối ưu hệ thống nhận yêu cầu sửa nhà. Hai đợt chạy mới đều nhanh hơn, nhưng cô phát hiện đợt sau có ít khách hơn và một số yêu cầu bị lỗi. Bản ghi chú vẫn đánh dấu đủ bằng chứng, khiến Thảo suýt dùng số liệu đó để khẳng định hệ thống đã tốt lên.|Thao plans to discuss a faster repair booking service. She checks the test notes and finds that one run had lighter traffic and some requests failed. Her summary still marks the claim as supported, so she needs to fix the rule before the interview.
Hàm \`claim\` nhận số lượt đo \`runs\`, cờ \`verified\` cho biết đã kiểm kết quả, cờ \`same_load\` cho biết tải thử có tương đương và số lỗi \`errors\`. Bản hiện tại chỉ xét số lượt và việc kiểm kết quả.|The handler \`claim\` reads \`runs\`, a flag \`verified\` for checked results, a flag \`same_load\` for comparable traffic and the count \`errors\`. It currently considers only the first two inputs.
Sửa \`GET /claim\` để nhận \`runs\` và \`errors\` là số nguyên không âm, còn \`verified\` và \`same_load\` là giá trị đúng sai trên URL.~Trả 200 với \`supported\` là \`true\` khi có ít nhất hai lượt đo, kết quả đã được kiểm, tải tương đương và không có lỗi. Nếu thiếu một điều kiện, trả \`false\`.~Luôn giữ số lỗi ban đầu trong trường \`errors\` của JSON.|Fix \`GET /claim\` for nonnegative integer counts \`runs\` and \`errors\` and boolean query parameters \`verified\` and \`same_load\`.~Return 200 with \`supported\` set to \`true\` only for at least two runs, verified results, comparable load and zero errors. Otherwise use \`false\`.~Include the original error count in \`errors\` in either case.
Bốn lượt đã kiểm có đủ thuyết phục nếu một lượt bị lỗi không?|Would four checked runs be enough if one request failed?
Hãy thử tắt từng cờ riêng lẻ khi có đúng hai lượt và không có lỗi.|Try turning off one flag at a time with two runs and no errors.
Hàm kiểm lần lượt bốn điều kiện bằng \`and\`. Hai lượt đã kiểm với cùng tải và không có lỗi thỏa cả bốn, nên \`supported\` là \`true\`. Nếu tải khác nhau hoặc có lỗi, hàm trả \`false\` và vẫn ghi số lỗi để Thảo biết cần điều tra gì.|The handler joins the four checks with \`and\`. Two verified runs under comparable load with no failures satisfy every check. A change in load or a single failure makes \`supported\` false, and the response keeps the error count for review.
Bản cũ có vẻ hợp lý vì Thảo đã chạy lại và kiểm nội dung phản hồi. Nhưng máy có thể trả lời nhanh hơn chỉ vì ít khách hơn, hoặc vì nó trả lỗi ngay. Người phỏng vấn sẽ nghe một kết luận mà phép thử chưa chứng minh được.|The old rule seems reasonable because Thao repeated the test and checked the output. A server can respond faster simply because it has fewer callers or fails immediately. Neither explains whether the change improved successful bookings.
Hai lượt là quy ước của bản ghi chú này. Với một dịch vụ thật, Thảo còn cần so thời gian trước và sau trên cùng tập yêu cầu, rồi xem độ dao động giữa các lần đo.|Two runs are a rule for these notes. In a real comparison, Thao would also check before and after timings for the same workload and report how much the readings vary.
Bạn cho phép một lỗi vì nghĩ đó là chuyện nhỏ. Quy tắc của Thảo yêu cầu không có lỗi nào.|You allow one failure because it seems minor. The rule requires zero failures.
Bạn đòi hơn hai lượt để chắc hơn. Bản ghi chú chấp nhận đúng hai lượt khi các điều kiện khác đều đạt.|You require more than two runs for confidence. Exactly two qualify when all other checks pass.`)
]);
