import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-0-1-cai-dat', '0.1 First server', [

  read('The wrong door|||Gõ nhầm cửa',
    'The pool desk has one route. Predict the status for a visit, an update and the docs.|||Quầy hồ bơi chỉ khai báo một đường. Đoán mã HTTP khi xem thông tin, gửi lệnh sửa và mở tài liệu.',
    app + `
@app.get("/pool")
def pool():
    return {"lanes": 6}
`,
    [['get("/pool")',200],['put("/pool")',405],['get("/docs")',200]],
    [['A path can exist for just one method.|||Một đường có thể chỉ nhận một phương thức.',[200,200,200]],
     ['The docs come with FastAPI.|||FastAPI có sẵn trang tài liệu.',[200,405,404]]],
    'Look at the verb in the decorator.|||Xem động từ trên dòng trang trí.',
    'FastAPI adds the docs. A PUT on a known path with no PUT handler gets 405.|||FastAPI thêm trang tài liệu. Đường đã có nhưng thiếu hàm xử lý PUT nên lệnh PUT nhận 405.'),
  write('The kiln display|||Màn hình lò gốm',
    'A potter wants the current temperature on a small display. Set up the first route in the workshop app.|||Thợ gốm muốn xem nhiệt độ hiện tại trên màn hình nhỏ cạnh lò. Bạn dựng đường đầu tiên cho ứng dụng của xưởng.',
    'Write `temperature()` for `GET /kiln`. Return 200 and `{"degrees":850}`. Keep the default docs.|||Viết `temperature()` cho `GET /kiln`. Trả 200 cùng `{"degrees":850}`. Giữ trang tài liệu mặc định.',
    app + `
@app.get("/kiln")
def temperature():
    return {"degrees": 850}
`,
    [['get("/kiln")',200,{degrees:850}],['post("/kiln")',405,{detail:'Method Not Allowed'}],['=client.get("/docs").status_code',200]],
    [['The display needs a number.|||Màn hình cần số.','850','"850"'],['Register the exact path.|||Đăng ký đúng địa chỉ.','/kiln','/oven']],
    ['{"degrees": 850}','dict(degrees=850)'],
    'Use a dictionary as the return value.|||Trả về một từ điển.',
    'The decorator ties a method and a path to a function. The server imports app from main.py.|||Dòng trang trí nối phương thức và đường dẫn với hàm. Máy chủ nạp app từ main.py.'),
  write('A radio check|||Thử liên lạc với đài',
    'A radio operator needs a quick check and a way to read a channel number. The display sends both requests.|||Trực đài cần kiểm tra máy còn hoạt động và đọc lại số kênh đang chọn. Màn hình gửi hai loại yêu cầu.',
    'Write `ping()` for `GET /ping` returning 200 `{"ok":true}`. Write `channel(number)` for `GET /channels/{number}` returning 200 `{"number":number}`. A non-integer gets 422.|||Viết `ping()` cho `GET /ping` trả 200 `{"ok":true}`. Viết `channel(number)` cho `GET /channels/{number}` trả 200 `{"number":number}` với số nguyên. Sai kiểu nhận 422.',
    app + `
@app.get("/ping")
def ping():
    return {"ok": True}


@app.get("/channels/{number}")
def channel(number: int):
    return {"number": number}
`,
    [['get("/ping")',200,{ok:true}],['get("/channels/4")',200,{number:4}],['get("/channels/19")',200,{number:19}],['get("/channels/fm")',422,['path.number']]],
    [['The path value needs a type.|||Giá trị trên đường dẫn cần có kiểu.','number: int','number: str'],['Use the requested channel.|||Dùng số kênh khách hỏi.','"number": number','"number": 4']],
    ['return {"number": number}','return dict(number=number)'],
    'The name inside braces matches a function parameter.|||Tên trong ngoặc nhọn trùng tên tham số của hàm.',
    'FastAPI reads the path as text, converts it to int and rejects bad text before calling channel.|||FastAPI đọc đoạn đường dẫn, đổi sang int và chặn chữ sai kiểu trước khi gọi channel.'),
  write('The wrong switch|||Nhầm công tắc',
    'A technician presses a switch and sees 405. The panel can only send POST. Repair the route in main.py.|||Thợ điện bấm công tắc mà bảng báo 405. Bảng chỉ gửi được POST. Sửa đường trong main.py.',
    'Use `start()` for `POST /fan`. Return 200 `{"running":true}`. GET on that path must get 405.|||Dùng `start()` cho `POST /fan`. Trả 200 `{"running":true}`. Gọi GET cùng đường nhận 405.',
    app + `
@app.post("/fan")
def start():
    return {"running": True}
`,
    [['post("/fan")',200,{running:true}],['get("/fan")',405,{detail:'Method Not Allowed'}],['=client.get("/openapi.json").json()["paths"]["/fan"].get("post") is not None',true]],
    [['GET alone rejects the switch.|||Chỉ khai GET thì bảng bị từ chối.','app.post','app.get'],['The panel needs a boolean.|||Bảng cần giá trị đúng sai.','True','1']],
    ['@app.post("/fan")','@app.api_route("/fan", methods=["POST"])'],
    'Look for the method next to app.|||Tìm tên phương thức ngay sau app.',
    'A method mismatch produces 405. If the old route still shows up locally, check the running file and port.|||Sai phương thức sinh lỗi 405. Nếu máy bạn vẫn hiện đường cũ, hãy kiểm tra tệp đang chạy và cổng đang mở.',{fix:true}),
]);
