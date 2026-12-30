import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const source = `from fastapi.responses import StreamingResponse
import asyncio

log = []

async def feed():
    try:
        for word in ("a", "b", "c"):
            yield word
            await asyncio.sleep(1)
    finally:
        log.append("closed")

@app.get("/feed")
def stream():
    return StreamingResponse(feed())
`;
const first = 'client.pieces("GET", "/feed", leave_after=1)';
const probe = source + `def check(client):
    pieces = client.pieces("GET", "/feed", leave_after=1)
    return [pieces[0][1], len(log)]
`;
const opts = {sample:"GET /feed",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử GET /feed để thấy 200 và abc.|Save main.py, run fastapi dev, open /docs and try GET /feed for 200 and abc."};
const logCases = [["log",["closed"],first],["log",["closed"],"client.get('/feed')"],["log",["closed","closed"],first+"\n"+first]];
export default lesson("fa-9-4-test-stream", "9.4 — Testing streaming endpoints", [
  read("Lượt nghe thử|Preview", source, [["len("+first+")",1],["len(client.pieces('GET','/feed'))",3],["len(log)",0]], `
Duy thử bản tin của đội đi bộ. Anh muốn đọc một phần rồi dừng. Chờ cả bản tin sẽ làm chậm mỗi lần thử.|Duy tests a walking club feed. He wants to stop after a preview. Waiting for the whole feed slows down each test.
feed phát a, b, c. \`client.pieces\` trả cặp thời gian và chữ cho từng mẩu.|feed yields a, b, c. \`client.pieces\` returns time and text for each piece.
Theo từng lần đọc, ghi số phần tử của danh sách được hỏi.|Trace each read and count items in the requested list.
leave_after đếm gì?|What does leave_after count?
Nhóm cuối có mở luồng không?|Does the last group open a stream?
Lượt đầu dừng sau a nên có 1. Lượt đủ nhận ba chữ nên có 3. Nhóm cuối chưa mở luồng nên log dài 0.|The first stops after a for 1. The full read gets 3. The last opens no stream, so log has length 0.
Đếm ký tự của cả phản hồi có vẻ đủ. Duy sẽ không biết từng chữ đến riêng hay cùng lúc.|Counting the full text seems enough. Duy cannot tell whether the letters arrived separately.
\`client.pieces\` là bộ giả. Với luồng vô hạn, hãy dùng công cụ đọc từng mẩu và có hạn chờ.|\`client.pieces\` is simulated. Infinite streams need incremental reads and a timeout.
Bạn đếm closed như dữ liệu. Nó chỉ vào log.|You count closed as data. It only enters log.
Bạn cộng thời gian vì thấy sleep. Đề hỏi số mẩu.|You add times because of sleep. The task counts pieces.`, opts),
  exercise("Dấu đóng|Closure check", probe, [["check(client)",["a",1]],["check(client)",["a",2],first],["check(client)",["a",3],first+"\n"+first]], [["pieces[0][1]","pieces[0][0]"],["len(log)","0"],["len(log)","log.count('closed')"]], `
Sơn kiểm bản tin thông báo giờ tập. Khi người nghe rời, máy vẫn giữ chỗ. Anh muốn ghi lại bằng chứng ngay trong ca thử.|Son tests a practice feed. A departing listener still occupies a slot. He wants evidence in the test.
feed ghi closed khi đóng. \`client.pieces\` trả từng cặp thời gian và chữ.|feed logs closed on exit. \`client.pieces\` returns time and text pairs.
Viết check(client) mở \`GET /feed\` và rời sau một mẩu.~Trả danh sách chữ đầu và tổng số dòng trong log, ban đầu là ["a", 1].|Write check(client) to open \`GET /feed\` and leave after one piece.~Return the first text and total log length, initially ["a", 1].
Phần tử nào chứa chữ?|Which element holds text?
Hãy đọc log sau khi rời.|Read log after leaving.
Test nhận cặp đầu rồi ngắt. Nguồn đóng và ghi closed nên hàm trả ["a", 1].|The test gets the first pair and disconnects. The generator logs closed and the function returns ["a", 1].
Đọc hết rồi lấy chữ đầu có vẻ tương đương. Sơn sẽ bỏ qua lỗi chỉ xảy ra khi người nghe rời sớm.|Reading everything and taking the first letter seems equivalent. Son would miss early disconnect bugs.
Bộ giả cho biết từng lần phát. Khi dùng \`HTTPX\` cần kiểm xem transport có gom dữ liệu trước không.|The fake exposes individual sends. Check whether the \`HTTPX\` transport buffers data in real tests.
Bạn xóa log để có kết quả sạch. Hàm cần tổng số dòng hiện có.|You clear log for a clean result. The test needs the existing total.
Bạn lấy giây đầu vì thấy số 0. Đó là thời điểm.|You use the first zero. It is a timestamp.`, {...opts,start:source}),
  fix("Sổ người nghe|Listener register", source, logCases, [["finally:\n        log.append(\"closed\")","finally:\n        pass"],["log.append(\"closed\")","log.append(\"open\")"],["log.append(\"closed\")","log.extend([\"closed\"])"]], `
Hồng vận hành kênh đọc tin cho câu lạc bộ. Khách rời sớm nhưng sổ vẫn thiếu dấu đóng. Cô không biết còn bao nhiêu kết nối.|Hong runs a club feed. Early departures lack closing marks. She cannot count live connections.
feed đã phát ba chữ. Khối \`finally\` đang bỏ qua việc ghi sổ.|feed sends three letters. Its \`finally\` block skips logging.
Sửa \`GET /feed\` để giữ luồng abc và ghi closed một lần vào log cho mỗi lượt đọc đủ hoặc dừng sớm.|Fix \`GET /feed\` to keep the abc stream and log closed once per full or interrupted read.
Khối nào chạy khi nguồn đóng?|Which block runs on closure?
Đặt dấu đóng trong finally.|Log closure in finally.
Người nghe nhận a rồi rời. Nguồn chạy \`finally\` nên sổ thêm closed đúng một lần.|The listener gets a and leaves. The source runs \`finally\` and logs closed once.
Đặt dấu sau vòng lặp có vẻ đủ khi đọc hết. Hồng sẽ bỏ sót người rời sớm.|Logging after the loop works for full reads. Hong misses early departures.
Máy thật cần đo cả lúc đường truyền đứt. Một kết nối bị treo có thể cần hạn chờ riêng.|Real tests should include a lost connection. A stalled client may require a timeout.
Bạn ghi trước khi phát để chắc chắn. Người nghe vẫn đang mở.|You log before sending for certainty. The listener is still active.
Bạn ghi sau mỗi chữ vì có ba lần phát. Mỗi kết nối chỉ đóng một lần.|You log after each letter. Each connection closes once.`, opts)
]);
