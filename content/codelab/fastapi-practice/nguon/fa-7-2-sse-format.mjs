import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const code=base+wire+`async def events():
    for n,word in enumerate(["red","blue"],1):
        yield frame(n,word)
@app.get("/colors")
def colors():
    return StreamingResponse(events(),media_type="text/event-stream")
`;
const frames=[sse("red",1),sse("blue",2)];
const checks=[chunks("/colors",frames),chunks("/colors",[frames[0]],",leave_after=1"),["client.get('/colors').headers['content-type'].split(';')[0]","text/event-stream"]];
export default lesson('fa-7-2-sse-format', '7.2 SSE frames', pack('stream', 
 {hints:"Dòng trống có ý nghĩa gì?|What does a blank line mean?~Tách dữ liệu và thông tin điều khiển.|Separate payload and control lines.",tip:"SSE là văn bản UTF-8. Mỗi sự kiện cần dòng trống kết thúc.|SSE uses UTF-8 text. Each event ends with a blank line."},[
 ["Bảng màu|Colour board","Lâm cập nhật bảng màu sân khấu. Người điều khiển cần biết mỗi mẩu chứa gì trước khi thay giao diện.|Lam updates a stage display. The operator needs to know the text in each chunk.",
 "Đọc frame rồi ghi danh sách chuỗi nhận được. Dùng ký hiệu xuống dòng của Python.|Trace frame and record strings with Python newlines.",
 code,[chunks("/colors",frames),chunks("/colors",[frames[0]],",leave_after=1"),chunks("/colors",[sse("red",1)],"","def frame(n,word):return f'id: {n}\\ndata: {word}\\n\\n'\norig=events\nasync def events():yield frame(1,'red')")],null,
 "Lượt đầu nhận red và blue với mã 1 và 2. Lượt hai ngắt sau red, lượt cuối nguồn chỉ phát red.|The first call receives red and blue with IDs 1 and 2. The second disconnects after red and the last source emits only red.",
 "Bạn bỏ dòng trống khi chép. Bảng của Lâm chưa nhận sự kiện hoàn chỉnh.|You omit the blank line. Lam's board cannot dispatch the event.~Bạn ghép hai mẩu thành một. Bài hỏi từng mẩu riêng.|You join both chunks. The question asks for separate strings.",{sample:"GET /colors"}],
 ["Bảng chuyển màu|Colour changes","Thư điều khiển đèn biểu diễn. Màn hình cần đọc hai màu theo thứ tự và nhớ mã cuối.|Thu controls stage lights. The display needs ordered colours and the last ID.",
 "GET /colors trả 200 text/event-stream. Gửi hai sự kiện, mỗi mẩu gồm id: 1 rồi data: red và dòng trống, tiếp theo id: 2 và data: blue.|GET /colors returns 200 text/event-stream. Send id: 1 then data: red and a blank line, then id: 2 and data: blue likewise.",
 code,checks,[["data: {word}","value: {word}"],["id: {n}","id: 1"],["enumerate([\"red\",\"blue\"],1)","enumerate(('red','blue'),start=1)"]],
 "Frame tạo hai dòng và một dòng trống. StreamingResponse gửi từng khung với kiểu SSE.|Frame builds two lines and a blank one. StreamingResponse sends each as SSE.",
 "Bạn ghi value vì dễ hiểu. Màn hình của Thư chỉ đọc data.|You use value. Thu's display only reads data.~Bạn giữ mã 1 cho cả hai. Máy không biết đã nhận màu nào.|You reuse ID 1. The client loses its position.",streamOpt("/colors",["hai sự kiện red và blue","two events red and blue"])],
 ["Nhịp trực|Heartbeat","Huy trực tổng đài. Khi chưa có tin, thiết bị cần tín hiệu giữ kết nối sau mỗi hai giây.|Huy runs a dispatch desk. Quiet periods need a keepalive every two seconds.",
 "GET /pulse trả 200 text/event-stream. Gửi hai mẩu chú thích ': ping' và dòng trống lúc 2 và 4 giây, rồi data: done và dòng trống ngay.|GET /pulse returns 200 text/event-stream. Send two ': ping' comments with blank lines at 2 and 4 seconds, then data: done and a blank line immediately.",
 base+`async def pulse():
    for _ in range(2):
        await asyncio.sleep(2)
        yield ": ping\\n\\n"
    yield "data: done\\n\\n"
@app.get("/pulse")
def feed():
    return StreamingResponse(pulse(),media_type="text/event-stream")
`,
 [pieces("/pulse",[[2,": ping\n\n"],[4,": ping\n\n"],[4,"data: done\n\n"]]),chunks("/pulse",[": ping\n\n"],",leave_after=1"),["client.get('/pulse').status_code",200]],
 [["sleep(2)","sleep(1)"],[": ping","data: ping"],["range(2)","(1,2)"]],
 "Dòng bắt đầu bằng dấu hai chấm giữ đường dây hoạt động. Chỉ mẩu cuối chứa dữ liệu cho giao diện.|Colon comments keep the connection active. Only the last chunk carries data.",
 "Bạn giảm thời gian chờ vì thử nhanh. Huy nhận nhịp sai.|You shorten the delay. Huy gets the wrong interval.~Bạn gửi ping như dữ liệu. Màn hình hiện tin giả.|You send ping as data. The screen shows a false message.",streamOpt("/pulse",["hai nhịp và done","two heartbeats and done"])],
 ["Mất dấu kết|Missing boundary","Nhân theo dõi màu đèn ở hội trường. Máy nhận đủ chữ mà không cập nhật vì thiếu dấu kết sự kiện.|Nhan watches hall lights. The words arrive but the screen never updates because the event boundary is missing.",
 "Sửa GET /colors trả 200 text/event-stream với hai mẩu id và data như mẫu. Mỗi mẩu kết thúc bằng dòng trống.|Fix GET /colors to return 200 text/event-stream with the two shown id and data frames. End each with a blank line.",
 code,checks,[["{word}\\n\\n","{word}\\n"],["text/event-stream","text/plain"],["{word}\\n\\n","{word}\\n\" + \"\\n"]],
 "Máy nhận tích lũy các dòng rồi phát sự kiện khi gặp dòng rỗng. Mỗi màu có một khung riêng.|The client accumulates lines and dispatches at a blank line. Each colour gets a separate frame.",
 "Bạn kết thúc bằng một dấu xuống dòng. Nhân không thấy màu mới.|You use one newline. Nhan sees no new colour.~Bạn trả chữ thuần vì nội dung giống nhau. Trình duyệt cần kiểu SSE.|You send plain text. The browser expects SSE.",streamOpt("/colors",["red và blue","red and blue"])] ]));
