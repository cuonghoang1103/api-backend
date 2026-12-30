import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-1-5-openapi-versioning', '1.5 OpenAPI and versions', [

  read('The missing refusal|||Lỗi vắng trong tài liệu',
    'The bike rental team generates a client. Read the operation ID, then predict whether its schema lists 404 and 422.|||Nhóm cho thuê xe sinh mã máy khách. Đọc tên thao tác rồi đoán bản mô tả có liệt kê 404 và 422 hay không.',
    app + `from fastapi import HTTPException

@app.get("/bikes/{n}", operation_id="findBike")
def bike(n: int):
    if n != 1:
        raise HTTPException(404)
    return {"id": n}
`,
    [['get("/openapi.json")','findBike','json()["paths"]["/bikes/{n}"]["get"]["operationId"]'],
     ['get("/openapi.json")',false,'json()["paths"]["/bikes/{n}"]["get"]["responses"].__contains__("404")'],
     ['get("/openapi.json")',true,'json()["paths"]["/bikes/{n}"]["get"]["responses"].__contains__("422")']],
    [['The schema cannot infer a raise.|||Bản mô tả không suy ra lệnh raise.',['findBike',true,true]],['Path validation is documented.|||Tài liệu có lỗi kiểm đường dẫn.',['findBike',false,false]]],
    'Read the decorator and the type hint.|||Đọc dòng trang trí và chú thích kiểu.',
    'FastAPI documents validation from the signature. The manual 404 needs a responses entry.|||FastAPI ghi lỗi kiểm dữ liệu từ chữ ký hàm. Muốn có 404 tự ném thì cần khai trong responses.'),
  write('A weather client|||Ứng dụng xem gió',
    'A sailor generates client code from the wind station’s schema. Give the operation a stable name.|||Thủy thủ sinh mã máy khách từ bản mô tả trạm gió. Đặt tên thao tác ổn định để lần sinh sau vẫn gọi được.',
    'Write `wind()` at `GET /wind` returning 200 `{"speed":8}`. Set the operation ID to `readWind`, tag to `weather` and summary to `Wind speed`.|||Viết `wind()` ở `GET /wind` trả 200 `{"speed":8}`. Đặt operation ID là `readWind`, thẻ `weather` và tóm tắt `Wind speed`.',
    app + `
@app.get("/wind", operation_id="readWind", tags=["weather"], summary="Wind speed")
def wind():
    return {"speed": 8}
`,
    [['get("/wind")',200,{speed:8}],['=op["operationId"]','readWind',null,'op = client.get("/openapi.json").json()["paths"]["/wind"]["get"]'],
     ['=op["tags"]',['weather'],null,'op = client.get("/openapi.json").json()["paths"]["/wind"]["get"]'],
     ['=op["summary"]','Wind speed',null,'op = client.get("/openapi.json").json()["paths"]["/wind"]["get"]']],
    [['A generated ID can change.|||Tên tự sinh có thể đổi.','operation_id="readWind", ',''],['Use the requested tag.|||Dùng đúng thẻ đã thống nhất.','"weather"','"wind"']],
    ['return {"speed": 8}','return dict(speed=8)'],
    'Use keyword arguments in the decorator.|||Dùng tham số có tên trên dòng trang trí.',
    'A stable operation ID lets the client generator keep the same method name.|||Tên thao tác ổn định giúp công cụ sinh mã giữ nguyên tên phương thức.'),
  write('Two meter readers|||Hai đời máy đọc điện',
    'Old meters use a flat reading. A new screen wants a nested object. Both must stay online.|||Máy đọc điện cũ dùng số đo trực tiếp. Màn hình mới cần đối tượng lồng nhau. Cả hai đời máy vẫn đang hoạt động.',
    'Write `old` and `new` at `GET /v1/meters/{n}` and `GET /v2/meters/{n}`. For integer n use the supplied reading. Return 200 `{"kwh":…}` in v1 and `{"reading":{"kwh":…}}` in v2. Bad n gets 422.|||Viết `old` và `new` cho `GET /v1/meters/{n}` và `GET /v2/meters/{n}`. Với n nguyên dùng số đo có sẵn. Trả 200 `{"kwh":…}` ở v1 và `{"reading":{"kwh":…}}` ở v2. Sai kiểu nhận 422.',
    app + `
def reading(n):
    return n * 7

@app.get("/v1/meters/{n}")
def old(n: int):
    return {"kwh": reading(n)}

@app.get("/v2/meters/{n}")
def new(n: int):
    return {"reading": {"kwh": reading(n)}}
`,
    [['get("/v1/meters/3")',200,{kwh:21}],['get("/v2/meters/3")',200,{reading:{kwh:21}}],
     ['get("/v2/meters/4")',200,{reading:{kwh:28}}],['get("/v1/meters/x")',422,['path.n']]],
    [['Keep v1 flat.|||Giữ dạng cũ của v1.','return {"kwh": reading(n)}','return new(n)'],['Do not freeze a sample reading.|||Đừng cố định số đo mẫu.','"reading": {"kwh": reading(n)}','"reading": {"kwh": 21}']],
    ['return {"reading": {"kwh": reading(n)}}','return {"reading": old(n)}'],
    'Share the calculation and shape the replies separately.|||Dùng chung phép tính, dựng riêng hai dạng trả lời.',
    'Moving a field breaks clients that read the old path. A versioned route keeps that contract available.|||Chuyển vị trí trường sẽ làm hỏng máy khách đọc theo cấu trúc cũ. Đường có phiên bản giữ được hợp đồng ấy.',{kho:'MEDIUM'}),
  write('The lost chart|||Hải đồ thất lạc',
    'The harbour team sees a missing chart at sea but cannot find the error in the generated client. Fix the contract.|||Đội cảng gặp lỗi thiếu hải đồ ngoài khơi nhưng mã máy khách không có lỗi này. Sửa bản mô tả.',
    'Keep `chart` at `GET /charts/{code}`. A returns 200 `{"name":"Bay"}`, others 404 `{"detail":"missing"}`. Document 404 with description `No chart` and keep the 200 schema.|||Giữ `chart` ở `GET /charts/{code}`. A trả 200 `{"name":"Bay"}`, mã khác trả 404 `{"detail":"missing"}`. Khai báo 404 với mô tả `No chart` và giữ schema 200.',
    app + `from fastapi import HTTPException

@app.get("/charts/{code}", responses={404: {"description": "No chart"}})
def chart(code: str) -> dict[str, str]:
    if code != "A":
        raise HTTPException(404, "missing")
    return {"name": "Bay"}
`,
    [['get("/charts/A")',200,{name:'Bay'}],['get("/charts/B")',404,{detail:'missing'}],
     ['=client.get("/openapi.json").json()["paths"]["/charts/{code}"]["get"]["responses"]["404"]["description"]','No chart'],
     ['="schema" in client.get("/openapi.json").json()["paths"]["/charts/{code}"]["get"]["responses"]["200"]["content"]["application/json"]',true]],
    [['The decorator must document 404.|||Cần khai báo 404 trên dòng trang trí.',', responses={404: {"description": "No chart"}}',''],['Documenting an error does not raise it.|||Ghi lỗi vào tài liệu chưa làm lỗi xảy ra.','raise HTTPException','return HTTPException']],
    ['responses={404:', 'responses={"404":'],
    'Look for responses in the route decorator.|||Tìm responses trong dòng trang trí.',
    'The schema and running route have separate jobs. Test both whenever you change an error.|||Bản mô tả và đường đang chạy có nhiệm vụ riêng. Mỗi lần sửa lỗi, hãy thử cả hai.',{fix:true}),
]);
