import { lesson,pack,base,get,pieces,chunks,streamOpt,sse,wire } from './_stream.mjs';
const csv=base+`async def rows(n):
    yield "id\\n"
    for i in range(n):
        await asyncio.sleep(1)
        yield f"{i}\\n"
@app.get("/csv")
def export(n:int=2):
    return StreamingResponse(rows(n),media_type="text/csv")
`;
const calls=[chunks("/csv",["id\n","0\n","1\n"]),chunks("/csv?n=0",["id\n"]),pieces("/csv?n=1",[[0,"id\n"],[1,"0\n"]])];
export default lesson('fa-7-1-streamingresponse', '7.1 Streaming responses', pack('stream', 
 {hints:"Mẩu nào được gửi trước khi chờ?|Which chunk leaves before waiting?~Theo từng lần yield thay vì đọc cả thân.|Trace each yield rather than the whole body.",tip:"Đo lúc nhận mẩu đầu, không chỉ lúc kết thúc.|Measure first-byte time as well as completion."},[
 ["Tệp điểm danh|Attendance file","Nhi xuất danh sách điểm danh. Chị cần biết khi nào máy nhận được từng dòng để hiện tiến độ.|Nhi exports attendance. She needs to know when each line arrives for a progress display.",
 "Đọc từng lần yield và ghi các cặp [giây, chữ] cho từng lượt.|Trace yields and record pairs of seconds and text.",csv,
 [pieces("/csv?n=0",[[0,"id\n"]]),pieces("/csv?n=1",[[0,"id\n"],[1,"0\n"]]),pieces("/csv",[[0,"id\n"],[1,"0\n"],[2,"1\n"]])],null,
 "Lượt đầu chỉ có tiêu đề lúc 0. Lượt hai thêm dòng 0 lúc 1, lượt cuối thêm dòng 1 lúc 2.|The first call sends only the header at 0. The next adds row 0 at 1. The last adds row 1 at 2.",
 "Bạn chờ đủ tệp mới đếm. Nhi đã nhận tiêu đề ngay.|You wait for the full file. Nhi gets the header immediately.~Bạn tính cả tiêu đề mất một giây. Nó đi trước sleep.|You delay the header. It comes before sleep.",{sample:"GET /csv"}],
 ["Bảng số vé|Ticket CSV","Sang gửi bảng số vé cho máy in. Máy cần đọc tiêu đề trước khi các số tiếp theo đến.|Sang sends ticket numbers to a printer. It needs a header before rows arrive.",
 "GET /csv nhận n nguyên không âm mặc định 2. Trả 200 text/csv với dòng id rồi các số từ 0 đến n-1.|GET /csv takes nonnegative integer n default 2. Return 200 text/csv with id followed by 0 through n-1.~Gửi mỗi dòng riêng, cách nhau một giây.|Send each line separately one second apart.",csv,[...calls,["client.get('/csv').headers['content-type'].split(';')[0]","text/csv"]],
 [["yield \"id\\n\"","pass"],["range(n)","range(n+1)"],["yield f\"{i}\\n\"","yield str(i)+'\\n'"]],
 "StreamingResponse đọc từng mẩu từ hàm sinh. Tiêu đề đi trước rồi mỗi giây có một số.|StreamingResponse reads the generator one chunk at a time. The header comes first and each number follows a second later.",
 "Bạn bỏ tiêu đề vì đã biết cột. Máy in của Sang không đọc được tệp.|You skip the header. Sang's printer cannot parse it.~Bạn tính cả n. Máy in nhận một vé thừa.|You include n. The printer receives an extra ticket.",{...streamOpt("/csv",["ba dòng id, 0, 1","three lines id, 0, 1"])}],
 ["Dừng đọc|Stop reading","Lý gửi dữ liệu nhiệt độ liên tục. Khi khách đóng màn hình, chị cần trả cảm biến ngay.|Ly streams temperatures. The sensor must be released when a viewer leaves.",
 "GET /levels trả 200 với ba mẩu 0, 1, 2 cách nhau một giây, mẩu đầu đến ngay.|GET /levels returns 200 with chunks 0, 1, 2 a second apart, starting immediately.~Ghi close vào log khi kết thúc hoặc khi khách ngắt.|Log close on completion or disconnect.",
 base+`async def levels():
    try:
        for n in range(3):
            yield str(n)
            await asyncio.sleep(1)
    finally:log.append("close")
@app.get("/levels")
def view():
    return StreamingResponse(levels())
`,
 [pieces("/levels",[[0,"0"],[1,"1"],[2,"2"]]),chunks("/levels",["0"],",leave_after=1"),["log",["close"],'client.pieces("GET","/levels",leave_after=1)'],["log",["close"],'client.get("/levels")']],
 [["finally:log.append(\"close\")","finally:pass"],["range(3)","range(4)"],["yield str(n)","yield f'{n}'"]],
 "Mỗi lần yield gửi một mẩu. Khi bên nhận ngắt, hàm sinh được đóng và finally ghi close.|Each yield sends a chunk. Disconnect closes the generator and finally records close.",
 "Bạn chỉ dọn khi chạy hết. Lý có thể mất cảm biến khi khách rời đi.|You clean up on completion only. Ly loses the sensor after disconnect.~Bạn phát thêm mẩu vì nhầm giới hạn. Màn hình hiện dư số.|You exceed the limit. The screen shows an extra reading.",{...streamOpt("/levels",["chuỗi 012","012"]),hints:"Hàm sinh có thể bị đóng ở đâu?|Where can the generator stop?~Việc trả cảm biến cần chạy cả khi có lỗi.|Release the sensor even on failure."}],
 ["Bản xuất bị gom|Buffered export","Duy xuất số thứ tự cho quầy vé. Bản cũ đợi hết danh sách nên máy in đứng yên.|Duy exports ticket IDs. The old handler buffers every row and leaves the printer idle.",
 "Sửa GET /csv để trả 200 với dòng id ngay, rồi mỗi giây một số từ 0 đến n-1. n mặc định 2.|Fix GET /csv to return 200 with id immediately, then one number per second from 0 to n-1. Default n is 2.",
 csv,calls,[["return StreamingResponse(rows(n),media_type=\"text/csv\")","return StreamingResponse(iter(['id\\n'+''.join(f'{i}\\n' for i in range(n))]))"],["await asyncio.sleep(1)","pass"],["yield f\"{i}\\n\"","yield str(i)+'\\n'"]],
 "Hàm trả nguồn phát ngay cho FastAPI. Mỗi dòng đi khi nguồn sẵn sàng.|The handler passes the source to FastAPI. Each line leaves as it becomes ready.",
 "Bạn gom dòng cho tiện nối chữ. Duy mất tín hiệu tiến độ.|You join all rows. Duy loses progress updates.~Bạn bỏ chờ để chạy nhanh. Nhịp gửi không còn đúng.|You skip the delay. The expected timing changes.",{...streamOpt("/csv",["ba dòng id, 0, 1","three lines id, 0, 1"])}] ]));
