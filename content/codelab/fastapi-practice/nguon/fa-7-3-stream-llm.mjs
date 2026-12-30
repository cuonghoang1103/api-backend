import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const model=base+`from contextlib import aclosing
async def model():
    try:
        for word in ["one","two","three"]:
            await asyncio.sleep(1)
            log.append(word)
            yield word
    finally:log.append("stop")
`;
const relay=model+`async def relay():
    async with aclosing(model()) as source:
        async for word in source:
            yield word
@app.get("/words")
def words():
    return StreamingResponse(relay())
`;
const tests=[pieces("/words",[[1,"one"],[2,"two"],[3,"three"]]),chunks("/words",["one"],",leave_after=1"),["log",["one","stop"],'client.pieces("GET","/words",leave_after=1)']];
const opt=streamOpt("/words",["ba chữ one, two, three","one, two and three"]);
export default lesson('fa-7-3-stream-llm', '7.3 Model streams', pack('stream', 
 {hints:"Chữ đầu đi lúc nào?|When does the first word leave?~Ai đóng nguồn khi khách rời đi?|Who closes the source on disconnect?",tip:"Mỗi lượt sinh chữ đều tốn tài nguyên. Kiểm số chữ nguồn đã tạo sau khi ngắt.|Each generated word costs resources. Count source output after disconnect."},[
 ["Ba chữ đầu|Three words","Mẫn thử mô hình giả đọc từng chữ. Chị cần so tốc độ hiện chữ với lúc hoàn tất.|Man tests a model that emits words. She compares first output with completion.",
 "Theo model rồi ghi số mẩu nhận được ở từng lần nghe.|Trace model and record chunk counts.",relay,
 [1,2,3].map(n=>["len(client.pieces('GET','/words',leave_after="+n+"))",n]),null,
 "Ngắt sau mẩu đầu thì nhận một chữ. Ngắt sau hai mẩu nhận hai chữ, còn lượt cuối nhận cả ba.|Stopping after one chunk gives one word. Two chunks give two words and the last call gets all three.",
 "Bạn tưởng nguồn phát hết rồi mới gửi. Mẫn nhận được chữ đầu sớm hơn.|You expect the full answer first. Man gets the first word earlier.~Bạn đếm cả stop. Đây chỉ là nhật ký.|You count stop as output. It belongs to the log.",opt],
 ["Truyền từng chữ|Word relay","Hòa làm màn hình phụ đề cho buổi diễn. Chị muốn chữ hiện ngay khi nguồn phát ra.|Hoa builds a caption display. Each word should appear when generated.",
 "GET /words trả 200, chuyển từng chữ từ model ngay khi có. Mỗi chữ cách một giây.|GET /words returns 200 and forwards each model word as it arrives, one second apart.~Dừng nguồn khi khách ngắt.|Stop the source on disconnect.",
 relay,tests,[["yield word\n@app","yield word.upper()\n@app"],["yield word\n@app","await asyncio.sleep(1)\n            yield word\n@app"],["yield word\n@app","yield str(word)\n@app"]],
 "Relay chờ nguồn trả từng chữ rồi chuyển tiếp. Khách ngắt thì khối aclosing đóng nguồn.|Relay awaits and forwards each word. The aclosing context closes the source on disconnect.",
 "Bạn đổi chữ hoa để nổi bật. Hòa nhận sai nội dung.|You uppercase the words. Hoa gets changed captions.~Bạn chờ lần nữa trước mỗi chữ. Màn hình trễ dần.|You add another wait. The display falls behind.",opt],
 ["Nguồn bị lỗi|Source failure","Kỳ nhận phụ đề từ một nguồn hay đứt giữa câu. Anh cần báo lỗi bằng một sự kiện riêng để người xem biết câu chưa hết.|Ky receives captions from an unreliable source. A separate error event should mark incomplete text.",
 "GET /live trả 200 text/event-stream. Gửi data: hello rồi event: error và data: offline khi nguồn ném ValueError. Kết thúc mỗi mẩu bằng dòng trống.|GET /live returns 200 text/event-stream. Send data: hello then event: error and data: offline on ValueError. End every frame with a blank line.",
 base+`async def source():
    yield "hello"
    raise ValueError("offline")
async def relay():
    try:
        async for word in source():yield f"data: {word}\\n\\n"
    except ValueError:yield "event: error\\ndata: offline\\n\\n"
@app.get("/live")
def live():return StreamingResponse(relay(),media_type="text/event-stream")
`,
 [chunks("/live",["data: hello\n\n","event: error\ndata: offline\n\n"]),chunks("/live",["data: hello\n\n"],",leave_after=1"),["client.get('/live').status_code",200]],
 [["except ValueError:yield","except ValueError:pass #"],["event: error","event: done"],["except ValueError:yield","except ValueError:\n        yield"]],
 "Phần đầu đã đi với mã 200. Khi nguồn lỗi, relay gửi một sự kiện báo lỗi rồi kết thúc.|The first chunk leaves with 200. On failure relay emits an error event and ends.",
 "Bạn bỏ qua lỗi để tránh làm hỏng màn hình. Kỳ tưởng câu đã đủ.|You hide the error. Ky thinks the sentence is complete.~Bạn báo done vì nguồn đã dừng. Người xem không biết câu bị cắt.|You send done. Viewers miss the interruption.",streamOpt("/live",["sự kiện hello rồi error","hello followed by error"])],
 ["Phòng nghe trống|Empty room","Châu phát chữ lên bảng chờ. Người xem ngắt sau chữ đầu nhưng nguồn tiếp tục sinh chữ.|Chau streams a waiting-room display. The source keeps working after the viewer leaves.",
 "Sửa GET /words trả 200 và phát một chữ mỗi giây. Khi khách ngắt, dừng model và giữ nhật ký stop.|Fix GET /words to return 200 and send one word per second. Stop the model and retain the stop log on disconnect.",
 relay,tests,[["async for word in source:\n            yield word","words=[word async for word in source]\n        for word in words:yield word"],["yield word\n@app","yield word+'!'\n@app"],["yield word\n@app","yield f'{word}'\n@app"]],
 "Relay nhường từng chữ cho người nghe. Khi người nghe rời đi, việc đóng nguồn ngăn phát thêm chữ.|Relay yields each word. Closing the source prevents more work after the listener leaves.",
 "Bạn gom mọi chữ rồi mới phát. Châu đã trả tiền cho cả câu khi khách chỉ đọc một chữ.|You buffer the full answer. Chau pays for all words after one is read.~Bạn thêm dấu chấm than cho rõ. Nội dung phải giữ nguyên.|You add punctuation. The payload must remain exact.",opt] ]));
