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
Duy thử bản tin giờ tập của đội đi bộ. Anh muốn xem chữ đầu rồi ngắt ngay, nhưng bản thử cũ đợi cả bản tin mới cho đọc. Anh cần biết máy nhận được bao nhiêu mẩu trong từng trường hợp.|Duy wants a quick preview of a walking club feed. His old test waits for the whole response. He compares an early disconnect with a complete read.
\`feed\` phát ba chữ cách nhau một giây. \`client.pieces\` trả các cặp thời điểm và nội dung, còn \`log\` ghi \`closed\` khi nguồn đóng.|The feed sends three letters one second apart. The test client reports time and text pairs. Closing the source adds \`closed\` to the log.
Đọc đối số \`leave_after\` rồi ghi độ dài của danh sách mà từng lệnh đưa cho \`len\`.|Check the \`leave_after\` argument. Record the length of the list passed to \`len\` in each group.
Dòng nào giới hạn số mẩu nhận được?|Which call limits the number of pieces?
Lệnh cuối có mở kết nối không?|Does the last command open a connection?
Lượt đầu nhận \`a\` rồi ngắt nên độ dài là 1. Lượt hai đọc đủ ba chữ nên nhận 3. Nhóm cuối chỉ đếm \`log\` khi chưa gọi API, vì vậy nhận 0.|The first read stops after \`a\` and yields one piece. The second receives all three letters. The last group opens no stream, so its log length is zero.
Đếm chữ trong phản hồi cuối có vẻ tương đương với đếm mẩu. Nếu máy gom cả ba chữ lại, Duy vẫn đếm được ba nhưng người nghe phải chờ lâu hơn.|Counting characters in the full response looks equivalent. A buffered reply still contains three letters even though the listener waits longer.
\`client.pieces\` là bộ giả quan sát từng lần phát. Với luồng thật không có điểm kết thúc, nhóm cần đặt hạn chờ và chủ động đóng kết nối sau khi đọc đủ.|The simulated client observes individual sends. A real endless feed needs a timeout and an explicit close after the test has read enough.
Bạn đếm \`closed\` như một mẩu vì thấy nó trong mã. Nó chỉ vào sổ.|You count \`closed\` as a chunk. It only goes to the log.
Bạn cộng thời gian vì thấy \`sleep\`. Lệnh hỏi số phần tử.|You add waiting times. The command asks for list length.`, opts),
  exercise("Dấu đóng|Closure check", probe, [["check(client)",["a",1]],["check(client)",["a",2],first],["check(client)",["a",3],first+"\n"+first]], [["pieces[0][1]","pieces[0][0]"],["len(log)","0"],["len(log)","log.count('closed')"]], `
Sơn kiểm bản tin giờ tập của đội bóng. Khách đóng trang sau tin đầu nhưng hệ thống vẫn tính họ đang nghe. Anh muốn một hàm thử vừa đọc chữ đầu vừa cho biết nguồn đã đóng hay chưa.|A visitor leaves a team feed after the first update but still occupies a slot. Son wants a test that reads one piece and checks cleanup before reporting its result.
Khi luồng đóng, \`feed\` ghi \`closed\` vào \`log\`. Với \`client.pieces("GET", "/feed", leave_after=1)\`, máy thử ngắt sau mẩu đầu. Kết quả là danh sách các cặp gồm thời điểm nhận và chữ nhận được, bắt đầu bằng chữ \`a\`.|The source writes \`closed\` to \`log\` on exit. Use \`client.pieces("GET", "/feed", leave_after=1)\` to stop after one piece. It gives a list of time and text pairs, starting with the letter \`a\`.
Viết \`check(client)\` để đọc \`GET /feed\` và rời sau một mẩu.~Trả danh sách gồm chữ nhận được và tổng số dòng trong \`log\` sau khi ngắt. Lượt đầu phải cho \`["a", 1]\`.|Write \`check(client)\` to read \`GET /feed\` and disconnect after one piece.~Return the first text and the total log length after disconnecting. The first result should be \`["a", 1]\`.
Trong mỗi cặp, chữ nằm ở vị trí nào?|Which part of a pair holds the text?
Hãy đọc sổ sau khi lệnh nhận mẩu đã kết thúc.|Inspect the log after the read returns.
Khi \`check\` gọi \`client.pieces\`, máy thử nhận cặp đầu tiên rồi đóng luồng. Khối \`finally\` ghi \`closed\`, nên \`check\` lấy chữ \`a\` và đếm được một dòng. Nếu sổ đã có một lượt trước đó, số đếm là 2.|The test receives the first pair and closes the stream. Cleanup adds \`closed\`, so the function returns the text and a count of one. A previous visit would bring that count to two.
Đọc hết rồi lấy chữ đầu cho cùng kết quả trên bản đúng. Nhưng cách đó không phát hiện được lỗi chỉ xảy ra khi khách rời sớm.|Reading everything and taking the first letter passes on good code. It misses cleanup bugs that occur only on early disconnect.
Với HTTPX, một số transport gom toàn bộ nội dung trước khi trả. Để kiểm thứ tự truyền, nhóm cần một client có thể nhận mẩu đầu khi nguồn vẫn đang chạy.|Some HTTPX transports buffer the entire response. A streaming test needs a client that can see the first piece while the source is still running.
Bạn xóa sổ để mỗi lần đếm đều sạch. Hàm cần giữ các dòng cũ.|You reset the log for a clean count. The function must preserve earlier entries.
Bạn lấy phần tử đầu của cặp vì thấy số 0. Đó là thời điểm nhận.|You take the first item of the pair. That is the timestamp.`, {...opts,start:source}),
  fix("Sổ người nghe|Listener register", source, logCases, [["finally:\n        log.append(\"closed\")","finally:\n        events = []\n        events.append(\"closed\")"],["log.append(\"closed\")","log.append(\"open\")"],["log.append(\"closed\")","log.extend([\"closed\"])"]], `
Hồng theo dõi số người đang nghe bản tin câu lạc bộ. Một số người rời sớm nhưng sổ không có dấu đóng. Cô không biết còn bao nhiêu kết nối để quyết định có mở thêm kênh hay không.|Hong runs a club news channel. Early departures leave no closing record. She cannot tell how many connections remain before opening a second channel.
\`feed\` phát \`a\`, \`b\`, \`c\` theo thứ tự. Trong khối \`finally\`, bản cũ ghi \`closed\` vào một danh sách mới rồi bỏ danh sách ấy đi.|The source yields three letters in order. The cleanup block writes to a temporary list that goes away when the stream closes.
Sửa \`GET /feed\` để vẫn trả 200 và truyền riêng từng chữ \`a\`, \`b\`, \`c\`.~Ghi \`closed\` đúng một lần vào \`log\` sau mỗi lượt đọc đủ hoặc ngắt sớm.|Fix \`GET /feed\` to keep status 200 and stream \`a\`, \`b\` and \`c\` separately.~Append \`closed\` to \`log\` once per read, including early exits.
Khi khách ngắt, vòng lặp có chạy hết không?|Does the loop finish when a listener leaves?
Hãy dùng khối dọn dẹp đã có sẵn.|Use the existing cleanup block.
Người nghe nhận \`a\` rồi rời. Máy thử đóng nguồn, khiến \`finally\` chạy và thêm \`closed\`. Khi đọc đủ ba chữ, nguồn cũng đi qua khối ấy một lần.|The client leaves after \`a\`. Closing the generator runs \`finally\` and adds one entry. A complete read also runs the same block once.
Ghi sau vòng lặp có vẻ đủ nếu chỉ thử đọc hết. Khi người nghe rời sớm, mã có thể không tới dòng đó nên Hồng vẫn thấy một người đang nghe.|A statement after the loop works for a complete read. An early close can bypass it, leaving Hong with a phantom listener.
Bài mô phỏng việc ngắt có chủ đích. Với kết nối thật, đội còn cần thử mất mạng khi nguồn đang chờ và đặt thời hạn để dọn phiên treo.|The exercise simulates a deliberate close. Real tests should also drop a connection while the source is waiting and check timeout cleanup.
Bạn ghi trước khi phát vì muốn chắc chắn có dấu. Khi đó khách vẫn đang nghe.|You log early to guarantee an entry. The listener is still connected.
Bạn ghi sau từng chữ vì mỗi chữ là một mẩu. Một lượt nghe chỉ kết thúc một lần.|You log each chunk. One visit has only one end.`, opts)
]);
