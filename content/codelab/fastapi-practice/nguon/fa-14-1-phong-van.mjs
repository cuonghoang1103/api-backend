import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const samples = `@app.get("/result")
def result(before: int, after: int):
    return before // after if before % after == 0 else before / after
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
def claim(runs: int, verified: bool):
    return {"supported": runs >= 2 and verified}
`;
export default lesson("fa-14-1-phong-van", "14.1 — Twenty interview questions", [
  read("Tỷ lệ ở bàn phỏng vấn|Interview ratio", samples, [number("/result?before=90&after=30",3),number("/result?before=10&after=10",1),number("/result?before=10&after=20",0.5)], `
Diệu kể về lần sửa API tra bảng màu. Người phỏng vấn hỏi cô đo được gì. Cô cần đọc đúng tỷ lệ trước khi trả lời.|Dieu describes improving a color lookup API. The interviewer asks for evidence. She needs to read the ratio correctly.
before và after là thời gian trước và sau tính bằng mili giây.|before and after are elapsed milliseconds.
Theo phép chia của \`GET /result\` rồi ghi ba số \`JSON\`.|Trace \`GET /result\` and record three \`JSON\` numbers.
Tử số là thời gian nào?|Which duration is the numerator?
Khi thời gian tăng gấp đôi thì tỷ lệ bao nhiêu?|What happens if the duration doubles?
Lượt đầu cho 3 vì 90 chia 30. Hai số bằng nhau cho 1. Lượt cuối cho 0,5 vì thời gian tăng gấp đôi.|The first gives 3 from 90 divided by 30. Equal durations give 1. The last gives 0.5 as time doubles.
Nói giảm ba lần nghe dễ hiểu. Người nghe có thể nhầm tỷ lệ này với phần trăm giảm.|A threefold change sounds clear. The listener might confuse the ratio \`with\` a percentage.
Số liệu ở đây là mẫu. Khi phỏng vấn, hãy kể cách đo và giới hạn của phép thử trên máy mình.|These are sample values. In an interview explain how you measured and what your test covers.
Bạn lấy hiệu vì muốn biết số giây tiết kiệm. Hàm đang tính tỷ lệ.|You subtract for time saved. The handler computes a ratio.
Bạn chọn 2 cho lượt cuối vì thời gian gấp đôi. Tử số là thời gian trước.|You pick 2 for doubled latency. The numerator is the original time.`),
  exercise("Bằng chứng ngắn|Brief evidence", answer, [get("/evidence?before=80&after=30&requests=5",{faster:true,samples:5,saved_ms:50}),get("/evidence?before=20&after=25&requests=3",{faster:false,samples:3,saved_ms:-5}),get("/evidence?before=5&after=5&requests=1",{faster:false,samples:1,saved_ms:0})], [["after < before","after <= before"],["before - after","after - before"],["before - after","-(after - before)"]], `
Nam chuẩn bị kể về dự án tìm sân bóng. Anh có cả lượt đo nhanh hơn và chậm hơn. Anh muốn trình bày kết quả mà không bỏ qua lần thất bại.|Nam prepares to discuss a sports venue finder. Some runs improve and others slow down. He wants to show both outcomes.
Ba số đầu vào là thời gian trước, sau và số yêu cầu đã đo.|The inputs are before and after durations and request count.
Viết \`GET /evidence\` nhận before, after và requests kiểu số nguyên.~Trả 200 với faster đúng khi after nhỏ hơn before, samples bằng requests và saved_ms bằng trước trừ sau.|Write \`GET /evidence\` \`with\` integer before, after and requests.~Return 200 \`with\` faster \`true\` if after is smaller, samples equal to requests and saved_ms equal to before minus after.
Nếu chậm hơn, hiệu có dấu gì?|What sign shows a slowdown?
Hãy thử trường hợp hai số bằng nhau.|Try equal durations.
Với 20 và 25, hàm trả faster sai và saved_ms bằng âm 5. Số mẫu 3 cho biết phạm vi phép đo.|For 20 and 25 the handler returns \`false\` and saved_ms of minus five. The sample count of three shows the scope.
Lấy trị tuyệt đối giúp số đẹp hơn. Nam sẽ biến lần chậm thêm thành tiết kiệm thời gian.|Absolute values look cleaner. Nam would present a slowdown as a saving.
Bài chỉ tóm tắt dữ liệu mẫu. Người phỏng vấn có thể hỏi tải thử và số lần đo lại để đánh giá kết quả.|The lab summarizes sample data. An interviewer may ask about load and repeated measurements.
Bạn dùng dấu bằng cho faster vì không chậm hơn. Hai mốc bằng nhau không tạo cải thiện.|You include equality for no slowdown. A tie is no improvement.
Bạn trả số lượt thành công vì nghe có ý nghĩa. samples là số lượt đo.|You report successes instead. samples is the measurement count.`),
  fix("Lời khẳng định sớm|Premature claim", honesty, [get("/claim?runs=1&verified=true",{supported:false}),get("/claim?runs=3&verified=false",{supported:false}),get("/claim?runs=2&verified=true",{supported:true})], [["runs >= 2 and verified","verified"],["runs >= 2","runs > 2"],["runs >= 2 and verified","verified and runs >= 2"]], `
Thảo chuẩn bị phỏng vấn về hệ thống nhận yêu cầu sửa nhà. Cô mới chạy thử một lần. Bảng ghi chú đã báo đủ bằng chứng dù chưa đo lại.|Thao prepares for an interview about a repair system. She has run only one trial. The notes already mark the claim as supported.
runs đếm lần đo. verified cho biết kết quả đã được kiểm. claim đang chỉ xét verified.|runs counts trials. verified indicates checked results. claim checks verified alone.
Sửa \`GET /claim\` nhận runs nguyên không âm và verified boolean.~Trả 200 với supported đúng khi có ít nhất hai lượt và kết quả đã kiểm, còn lại trả \`false\`.|Fix \`GET /claim\` for nonnegative integer runs and boolean verified.~Return 200 \`with\` supported \`true\` only for two or more verified trials, otherwise \`false\`.
Một lần đo có đủ theo quy tắc này không?|Is one trial enough under this rule?
Hãy kiểm cả số lượt đo và kết quả xác nhận.|Check the count and verification flag.
Một lượt đã kiểm vẫn cho \`false\` vì thiếu lượt thứ hai. Hai lượt đã kiểm cho \`true\`.|One verified trial gives \`false\`. Two verified trials give \`true\`.
Tin cờ xác nhận nghe hợp lý. Thảo có thể kể một lần gặp may như kết quả ổn định.|Trusting the flag sounds reasonable. Thao could present a lucky run as stable evidence.
Hai lượt là quy ước giả cho bài này. Khi phỏng vấn, hãy nói rõ điều chưa đo và cách kiểm tiếp.|Two trials are a lab convention. In interviews explain what remains unmeasured and how to check it.
Bạn dùng or vì muốn ghi nhận mọi tiến bộ. Một điều kiện chưa đủ.|You use or to include progress. One condition is insufficient.
Bạn chọn trên hai vì muốn thêm bằng chứng. Quy tắc nhận cả hai.|You require more than two. The rule accepts exactly two.`)
]);
