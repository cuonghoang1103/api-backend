import { modun, app, write } from './_fa.mjs';

export default modun('fa-3-5-lab', '3.5 Lab: session and access', [

  write('The costume desk|||Quầy phục trang',
    'A stage crew keeps costumes under each performer’s name. The desk has one session per request and a test can replace the stock.|||Đội sân khấu giữ phục trang theo tên nghệ sĩ. Quầy dùng một phiên mỗi yêu cầu và bài kiểm có thể thay kho.',
    'Use `store()` through Depends to provide the supplied stock. Read `X-Card` in `person`. Only A and B are known, others get 401 `{"detail":"unknown"}`. Use a yield dependency `session` after identity, logging open and close once per known caller, even on errors. `GET /costumes/{code}` in `view` returns 200 `{"name":…}`. `POST /costumes/{code}/return` in `give_back` marks the item returned and sends 200 `{"returned":true}`, or 409 `{"detail":"returned"}` on repeat. Missing and foreign items get 404 `{"detail":"missing"}` on both.|||Dùng `store()` qua Depends để cấp kho có sẵn. Đọc `X-Card` trong `person`. Chỉ biết A và B, người khác nhận 401 `{"detail":"unknown"}`. Sau khi nhận diện, dùng dependency `session` có yield, ghi open và close đúng một lần cho mỗi người đã biết, kể cả khi lỗi. `GET /costumes/{code}` trong `view` trả 200 `{"name":…}`. `POST /costumes/{code}/return` trong `give_back` đánh dấu đã trả và gửi 200 `{"returned":true}`, lần sau nhận 409 `{"detail":"returned"}`. Cả hai đường trả 404 `{"detail":"missing"}` nếu thiếu hoặc thuộc người khác.',
    app + `from typing import Annotated, Callable
from fastapi import Depends, Header, HTTPException

log = []
stock = {"X": {"owner": "A", "name": "Cape", "returned": False},
         "Y": {"owner": "B", "name": "Hat", "returned": False}}

def store():
    return stock

def person(x_card: str | None = Header(None)):
    if x_card not in ("A", "B"):
        raise HTTPException(401, "unknown")
    return x_card

def session(who: Annotated[str, Depends(person)], items: Annotated[dict, Depends(store)]):
    log.append("open")
    try:
        yield who, items
    finally:
        log.append("close")

def find(code: str, data: Annotated[tuple, Depends(session)]):
    who, items = data
    if code not in items or items[code]["owner"] != who:
        raise HTTPException(404, "missing")
    return items[code]

@app.get("/costumes/{code}")
def view(item: Annotated[dict, Depends(find)]):
    return {"name": item["name"]}

@app.post("/costumes/{code}/return")
def give_back(item: Annotated[dict, Depends(find)]):
    if item["returned"]:
        raise HTTPException(409, "returned")
    item["returned"] = True
    return {"returned": True}
`,
    [['get("/costumes/X", headers={"X-Card":"A"})',200,{name:'Cape'},'', ['log',['open','close']]],
     ['get("/costumes/X")',401,{detail:'unknown'},'', ['log',[]]],
     ['get("/costumes/Y", headers={"X-Card":"A"})',404,{detail:'missing'},'', ['log',['open','close']]],
     ['get("/costumes/Z", headers={"X-Card":"B"})',404,{detail:'missing'}],
     ['post("/costumes/X/return", headers={"X-Card":"A"})',200,{returned:true},'', ['log',['open','close']]],
     ['post("/costumes/X/return", headers={"X-Card":"A"})',409,{detail:'returned'},'client.post("/costumes/X/return", headers={"X-Card":"A"})', ['log',['open','close','open','close']]],
     ['post("/costumes/Y/return", headers={"X-Card":"A"})',404,{detail:'missing'},'', ['stock["Y"]["returned"]',false]],
     ['post("/costumes/X/return", headers={"X-Card":"C"})',401,{detail:'unknown'},'', ['log',[]]],
     ['get("/costumes/X", headers={"X-Card":"A"})',200,{name:'Mask'},'app.dependency_overrides[store] = lambda: {"X":{"owner":"A","name":"Mask","returned":False}}'],
     ['post("/costumes/X/return", headers={"X-Card":"A"})',409,{detail:'returned'},'app.dependency_overrides[store] = lambda: {"X":{"owner":"A","name":"Mask","returned":True}}']],
    [['Check ownership on both routes.|||Kiểm chủ sở hữu ở cả hai đường.',' or items[code]["owner"] != who',''],['Use the injected store.|||Dùng kho được truyền vào.','items: Annotated[dict, Depends(store)]','items=store()']],
    ['yield who, items','yield (who, items)'],
    'Resolve the identity before opening a session.|||Nhận diện người gọi trước khi mở phiên.',
    'The same lookup protects reads and writes. A replacement store lets tests exercise both without touching the original.|||Cùng một phép tra cứu bảo vệ cả đọc lẫn ghi. Kho thay thế cho phép thử cả hai mà không đụng đến dữ liệu gốc.',
    {kho:'HARD',phut:45,nhom:[['Access / Quyền',30,4],['Returns / Trả đồ',40,4],['Overrides / Ghi đè',30,2]],
     dau:app+'log = []\nstock = {"X": {"owner": "A", "name": "Cape", "returned": False},\n         "Y": {"owner": "B", "name": "Hat", "returned": False}}\n\ndef store():\n    return stock\n',
     thu:'send `GET /costumes/X` with `X-Card: A` for 200 `{"name":"Cape"}`.|||gửi `GET /costumes/X` với `X-Card: A` để thấy 200 `{"name":"Cape"}`.'}),
  write('The library transfer|||Chuyển sách giữa kệ',
    'A librarian moves a group of books at once. If any book is missing, none should move. A test can change the clock or fail the save.|||Thủ thư chuyển cả nhóm sách một lượt. Thiếu một cuốn thì không chuyển cuốn nào. Bài kiểm có thể đổi đồng hồ hoặc làm bước lưu thất bại.',
    'Write `move` at `POST /move`. Require `X-Role` clerk or reader, unknown gets 401 `{"detail":"unknown"}` and reader gets 403 `{"detail":"denied"}`. Accept only a nonempty list of strings `codes` in a JSON object. Invalid input gets 422. Use a yield dependency `session` for authorized requests, logging open and close even on errors. If any code is absent return 404 `{"detail":"missing"}`. Otherwise pass a new dictionary to `save` via Depends, setting all selected shelves to B. Save failure gets 503 `{"detail":"offline"}` and leaves stock unchanged. Return 200 with `moved` (number of distinct codes) and `hour` from dependency `clock`. `GET /shelves` in `shelves()` returns 200 with the current stock, public.|||Viết `move` ở `POST /move`. Header `X-Role` phải là clerk hoặc reader, người lạ nhận 401 `{"detail":"unknown"}`, reader nhận 403 `{"detail":"denied"}`. Đối tượng JSON chỉ nhận `codes` là danh sách chuỗi không rỗng. Sai nhận 422. Dùng dependency `session` có yield cho người có quyền, ghi open và close kể cả khi lỗi. Thiếu mã nào thì trả 404 `{"detail":"missing"}`. Nếu đủ, truyền từ điển mới vào `save` lấy qua Depends, đặt mọi kệ được chọn thành B. Lưu lỗi trả 503 `{"detail":"offline"}` và giữ nguyên kho. Trả 200 với `moved` là số mã khác nhau và `hour` từ dependency `clock`. `GET /shelves` trong `shelves()` công khai, trả 200 cùng kho hiện tại.',
    app + `from typing import Annotated, Callable
from fastapi import Depends, Header, HTTPException
from pydantic import BaseModel, Field, ConfigDict

stock = {"a": "A", "b": "A", "c": "A"}
log = []

def clock():
    return 9

def save():
    return stock.update

class Form(BaseModel):
    model_config = ConfigDict(extra="forbid")
    codes: list[str] = Field(min_length=1)

def authorize(x_role: str | None = Header(None)):
    if x_role not in ("clerk", "reader"):
        raise HTTPException(401, "unknown")
    if x_role != "clerk":
        raise HTTPException(403, "denied")

def session(auth: Annotated[None, Depends(authorize)], writer: Annotated[Callable, Depends(save)]):
    log.append("open")
    try:
        yield writer
    finally:
        log.append("close")

@app.get("/shelves")
def shelves():
    return stock

@app.post("/move")
def move(form: Form, write: Annotated[Callable, Depends(session)], hour: Annotated[int, Depends(clock)]):
    codes = set(form.codes)
    if not codes <= stock.keys():
        raise HTTPException(404, "missing")
    updated = stock | dict.fromkeys(codes, "B")
    write(updated)
    return {"moved": len(codes), "hour": hour}
`,
    [['get("/shelves")',200,{a:'A',b:'A',c:'A'}],
     ['post("/move", json={"codes":["a"]})',401,{detail:'unknown'},'', ['log',[]]],
     ['post("/move", headers={"X-Role":"reader"}, json={"codes":["a"]})',403,{detail:'denied'},'', ['log',[]]],
     ['post("/move", headers={"X-Role":"clerk"}, json={"codes":[]})',422,['body.codes']],
     ['post("/move", headers={"X-Role":"clerk"}, json={"codes":["a","b","a"]})',200,{moved:2,hour:9},'', ['[log, client.get("/shelves").json()]',[['open','close'],{a:'B',b:'B',c:'A'}]]],
     ['post("/move", headers={"X-Role":"clerk"}, json={"codes":["b","x"]})',404,{detail:'missing'},'', ['[log, stock]',[['open','close'],{a:'A',b:'A',c:'A'}]]],
     ['post("/move", headers={"X-Role":"clerk"}, json={"codes":["c"]})',200,{moved:1,hour:17},'app.dependency_overrides[clock] = lambda: 17'],
     ['post("/move", headers={"X-Role":"clerk"}, json={"codes":["a","b"]})',503,{detail:'offline'},'def fail(data):\n    raise HTTPException(503, "offline")\napp.dependency_overrides[save] = lambda: fail', ['[log, stock]',[['open','close'],{a:'A',b:'A',c:'A'}]]]],
    [['Do not update before saving.|||Đừng cập nhật trước khi lưu.','write(updated)','stock.update(updated)\n    write(updated)'],['Count each code only once.|||Mỗi mã chỉ đếm một lần.','len(codes)','len(form.codes)']],
    ['stock | dict.fromkeys(codes, "B")','{key: "B" if key in codes else value for key, value in stock.items()}'],
    'Validate the entire set before writing.|||Kiểm cả tập mã trước khi ghi.',
    'A copy keeps the published stock intact until the writer succeeds. Finally handles cleanup even on a failed save.|||Bản sao giữ nguyên kho công khai đến khi ghi thành công. Finally dọn phiên kể cả khi lưu lỗi.',
    {kho:'HARD',phut:45,nhom:[['Access / Quyền',30,4],['Transfer / Chuyển',35,2],['Overrides / Ghi đè',35,2]],
     dau:app+'stock = {"a": "A", "b": "A", "c": "A"}\nlog = []\n\ndef clock():\n    return 9\n\ndef save():\n    return stock.update\n'}),
]);
