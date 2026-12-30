import { modun, app, doan, viet } from './_fa.mjs';

export default modun('fa-0-8-bat-dau-tai-day', '0.8 Why FastAPI', [

  doan({
    ten: ['The ferry board', 'Bảng giờ phà'],
    mo: ['Mia runs a ferry board. Read the app and predict the status for each request. Which requests reach the Python function?', 'Mi phụ trách bảng giờ phà. Đọc ứng dụng và đoán mã HTTP của từng yêu cầu. Yêu cầu nào vào được hàm Python?'],
    ma: app + `
@app.get("/boats/{number}")
def boat(number: int):
    return {"boat": number}
`,
    ca: [['get("/boats/7")', 200], ['get("/boats/blue")', 422], ['post("/boats/7")', 405]],
    goiY: ['Check method and path before checking the type.', 'Xem phương thức và đường dẫn trước khi xét kiểu.'],
    sai: [[['A matching path can still fail validation.', 'Đường khớp rồi vẫn có thể sai kiểu.'], [200, 200, 405]],
      [['POST needs its own route.', 'Muốn nhận POST phải khai báo riêng.'], [200, 422, 200]]],
    gt: ['The server talks ASGI to FastAPI. Starlette matches the route, then Pydantic checks the number. Only the first call reaches boat.', 'Máy chủ trao đổi với FastAPI qua ASGI. Starlette tìm đường, rồi Pydantic kiểm tra số hiệu. Chỉ lời gọi đầu vào tới hàm boat.'],
  }),
  viet({
    ten: ['A sign for the ice rink', 'Biển báo ở sân băng'],
    mo: ['The rink staff want a simple sign for visitors. Lin needs the same answer on the sign and in the API docs.', 'Nhân viên sân băng muốn khách biết sân có mở cửa hay không. Linh cần một đường để bảng điện tử đọc được và nhân viên cũng thử được trong tài liệu.'],
    yeu: ['Write `rink()` for `GET /rink`. Return 200 with `{"open":true}`. Leave the generated docs on.', 'Viết `rink()` cho `GET /rink`. Trả 200 cùng `{"open":true}`. Giữ trang tài liệu tự sinh.'],
    giai: app + `
@app.get("/rink")
def rink():
    return {"open": True}
`,
    sai: [[['The sign sends GET.', 'Bảng điện tử gửi GET.'], ['.get(', '.post(']],
      [['Use a boolean, not the word true.', 'Dùng giá trị đúng sai, đừng gửi chữ true.'], ['True', '"true"']]],
    dung: ['return {"open": True}', 'return dict(open=True)'],
    ca: [['get("/rink")', 200, {open:true}], ['=client.get("/docs").status_code', 200],
      ['="get" in client.get("/openapi.json").json()["paths"]["/rink"]', true]],
    goiY: ['Put @app.get("/rink") above the function.', 'Đặt @app.get("/rink") ngay trên hàm.'],
    gt: ['The decorator registers one route. FastAPI uses it both to answer the sign and to build the OpenAPI description.', 'Dòng trang trí đăng ký một đường. FastAPI dùng thông tin ấy để trả lời bảng điện tử và dựng bản mô tả OpenAPI.'],
  }),
]);
