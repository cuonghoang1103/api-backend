import { modun, app, write } from './_fa.mjs';

export default modun('fa-1-7-lab', '1.7 Lab: HTTP contracts', [

  write('The instrument room|||Kho nhạc cụ',
    'A music hall lends instruments. The clerk must be able to list, add and retire stock without publishing the cost.|||Nhà hát cho mượn nhạc cụ. Thủ kho cần xem, thêm và loại khỏi danh sách mà vẫn giữ kín giá nhập.',
    'Use `list_stock` at `GET /v1/tools`. Optional `kind` filters by exact name. Integer `limit` defaults to 2, range 1–5. Return 200 `{"total":…,"items":[…]}` with the count before taking the first limit rows. Public rows contain only integer id and string kind. `add` at `POST /v1/tools` accepts only kind, 1–12 characters. Return 201 with the new public row and Location `/v1/tools/{id}`. Start at 3, never reuse IDs. `retire` at `DELETE /v1/tools/{id}` returns empty 204, or 404 for unknown IDs and 409 for a loan. Document both errors. All errors use `{"status":number}` with the same HTTP status, including invalid input (422).|||Dùng `list_stock` cho `GET /v1/tools`. Truy vấn `kind` tùy chọn lọc theo tên chính xác. Số nguyên `limit` mặc định 2, từ 1 đến 5. Trả 200 `{"total":…,"items":[…]}`, đếm trước khi lấy limit dòng đầu. Mỗi dòng công khai chỉ có id nguyên và kind dạng chữ. `add` ở `POST /v1/tools` chỉ nhận kind dài 1 đến 12 ký tự. Trả 201 với dòng mới và Location `/v1/tools/{id}`. Bắt đầu từ 3, không dùng lại mã. `retire` ở `DELETE /v1/tools/{id}` trả 204 rỗng, 404 nếu thiếu, 409 nếu đang cho mượn. Khai cả hai lỗi trong tài liệu. Mọi lỗi trả `{"status":số}` trùng mã HTTP, kể cả dữ liệu sai (422).',
    app + `from fastapi import HTTPException, Query, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as WebError
from pydantic import BaseModel, ConfigDict, Field
from itertools import count

stock = {1: {"id": 1, "kind": "drum", "loan": True, "cost": 70},
         2: {"id": 2, "kind": "flute", "loan": False, "cost": 40}}
ids = count(3)

class Form(BaseModel):
    model_config = ConfigDict(extra="forbid")
    kind: str = Field(min_length=1, max_length=12)

class Public(BaseModel):
    id: int
    kind: str

class Page(BaseModel):
    total: int
    items: list[Public]

@app.exception_handler(WebError)
def failure(request, exc):
    return JSONResponse({"status": exc.status_code}, exc.status_code, headers=exc.headers)

@app.exception_handler(RequestValidationError)
def bad(request, exc):
    return JSONResponse({"status": 422}, 422)

@app.get("/v1/tools", response_model=Page)
def list_stock(kind: str | None = None, limit: int = Query(2, ge=1, le=5)):
    rows = [row for row in stock.values() if kind is None or row["kind"] == kind]
    return {"total": len(rows), "items": rows[:limit]}

@app.post("/v1/tools", status_code=201, response_model=Public)
def add(form: Form, response: Response):
    key = next(ids)
    stock[key] = {"id": key, "kind": form.kind, "loan": False}
    response.headers["Location"] = f"/v1/tools/{key}"
    return stock[key]

@app.delete("/v1/tools/{id}", status_code=204, responses={404: {}, 409: {}})
def retire(id: int):
    if id not in stock:
        raise HTTPException(404)
    if stock[id]["loan"]:
        raise HTTPException(409)
    del stock[id]
    return Response(status_code=204)
`,
    [['get("/v1/tools")',200,{total:2,items:[{id:1,kind:'drum'},{id:2,kind:'flute'}]}],
     ['get("/v1/tools?limit=1")',200,{total:2,items:[{id:1,kind:'drum'}]}],
     ['get("/v1/tools?kind=flute")',200,{total:1,items:[{id:2,kind:'flute'}]}],['get("/v1/tools?limit=6")',422,{status:422}],
     ['post("/v1/tools", json={"kind":"harp"})',201,{id:3,kind:'harp'},'', ['r.headers.get("location")','/v1/tools/3']],
     ['post("/v1/tools", json={"kind":"harp","loan":True})',422,{status:422}],
     ['post("/v1/tools", json={"kind":""})',422,{status:422}],
     ['post("/v1/tools", json={"kind":"bell"})',201,{id:4,kind:'bell'},'client.post("/v1/tools",json={"kind":"harp"})\nclient.delete("/v1/tools/3")'],
     ['delete("/v1/tools/1")',409,{status:409}],['delete("/v1/tools/2")',204,''],
     ['delete("/v1/tools/2")',404,{status:404},'client.delete("/v1/tools/2")'],
     ['=sorted(set(client.get("/openapi.json").json()["paths"]["/v1/tools/{id}"]["delete"]["responses"]) & {"404","409"})',['404','409']]],
    [['Count all matches.|||Đếm đủ dòng khớp.','len(rows)','len(rows[:limit])'],['Keep loans in stock.|||Giữ lại nhạc cụ đang cho mượn.','if stock[id]["loan"]:','if False:']],
    ['rows[:limit]','list(rows)[:limit]'],
    'Use separate input and public models.|||Tách model đầu vào và bản công khai.',
    'A counter survives deletion. A response model stops private fields at the edge.|||Bộ đếm vẫn tăng sau khi xóa. Model đầu ra giữ lại trường riêng tư.',
    {kho:'HARD',phut:45,nhom:[['List / Danh sách',30,4],['Add / Thêm',35,4],['Retire / Loại',35,4]],
     dau:app + 'stock = {1: {"id": 1, "kind": "drum", "loan": True, "cost": 70},\n         2: {"id": 2, "kind": "flute", "loan": False, "cost": 40}}\n'}),
  write('The boarding pass|||Thẻ lên tàu',
    'A night train prints passes. The scanner should work during printing. The supplied printer waits two seconds and returns text such as `PASS P01`.|||Tàu đêm in thẻ lên tàu. Máy soát vé vẫn phải hoạt động trong lúc in. Máy in có sẵn chờ hai giây rồi trả về chuỗi như `PASS P01`.',
    'Write `info` at `GET /v1/passes/{code}` and async `print_pass` at `POST /v1/passes/{code}/print`. Codes are P plus two digits. Invalid codes get 422. Unknown codes get 404 `{"detail":"missing"}` on both paths. Return 200 with only code and seat on lookup. Printing a cancelled pass gets 409 `{"detail":"cancelled"}`. Otherwise call `printer.issue(code)` once in a worker and return 200 `{"label":…}`. Two prints take two simulated seconds. Document 404 and 409 for print.|||Viết `info` cho `GET /v1/passes/{code}` và hàm bất đồng bộ `print_pass` cho `POST /v1/passes/{code}/print`. Mã gồm P và hai chữ số. Sai dạng nhận 422. Mã lạ nhận 404 `{"detail":"missing"}` ở cả hai đường. Tra cứu trả 200 chỉ có code và seat. In vé đã hủy nhận 409 `{"detail":"cancelled"}`. Còn lại gọi `printer.issue(code)` một lần trong luồng làm việc, trả 200 `{"label":…}`. Hai lượt in mất hai giây giả lập. Khai 404 và 409 cho đường in.',
    app + `from fastapi import HTTPException, Path
from fastapi.concurrency import run_in_threadpool
from typing import Annotated
import printer

passes = {"P01": {"seat": "A", "cancelled": False}, "P02": {"seat": "B", "cancelled": True}}
Code = Annotated[str, Path(pattern=r"^P[0-9]{2}$")]

def lookup(code):
    if code not in passes:
        raise HTTPException(404, "missing")
    return passes[code]

@app.get("/v1/passes/{code}")
def info(code: Code):
    return {"code": code, "seat": lookup(code)["seat"]}

@app.post("/v1/passes/{code}/print", responses={404: {}, 409: {}})
async def print_pass(code: Code):
    if lookup(code)["cancelled"]:
        raise HTTPException(409, "cancelled")
    return {"label": await run_in_threadpool(printer.issue, code)}
`,
    [['get("/v1/passes/P01")',200,{code:'P01',seat:'A'}],['get("/v1/passes/P02")',200,{code:'P02',seat:'B'}],
     ['get("/v1/passes/P03")',404,{detail:'missing'}],['get("/v1/passes/X")',422,['path.code']],
     ['post("/v1/passes/P02/print")',409,{detail:'cancelled'}],['post("/v1/passes/P03/print")',404,{detail:'missing'}],
     ['post("/v1/passes/P1/print")',422,['path.code']],
     ['=sorted(set(client.get("/openapi.json").json()["paths"]["/v1/passes/{code}/print"]["post"]["responses"]) & {"404","409"})',['404','409']],
     ['post("/v1/passes/P01/print")',200,{label:'PASS P01'},'printer.wait = caller.block\nstart = caller.now()', ['seconds(start)',2]],
     ['=[*[show(r) for r in client.together(("POST","/v1/passes/P01/print"),("POST","/v1/passes/P01/print"))], seconds(start)]',[[200,{label:'PASS P01'}],[200,{label:'PASS P01'}],2],null,'printer.wait = caller.block\nstart = caller.now()']],
    [['Do not print a cancelled pass.|||Đừng in thẻ đã hủy.','if lookup(code)["cancelled"]:','if False:'],['Keep the loop free.|||Để vòng lặp tiếp tục chạy.','await run_in_threadpool(printer.issue, code)','printer.issue(code)']],
    ['return {"code": code, "seat": lookup(code)["seat"]}','return dict(code=code, seat=lookup(code)["seat"])'],
    'Share the lookup and check cancellation only when printing.|||Dùng chung hàm tra cứu, chỉ kiểm hủy khi in.',
    'The worker handles the blocking printer. Validation and the lookup run before it.|||Luồng làm việc lo máy in chặn. Kiểm dữ liệu và tra cứu diễn ra trước đó.',
    {kho:'HARD',phut:40,nhom:[['Lookup / Tra cứu',30,4],['Errors / Lỗi',35,4],['Print / In',35,2]],
    dau:app+'import printer\npasses = {"P01": {"seat": "A", "cancelled": False}, "P02": {"seat": "B", "cancelled": True}}\n',
    tep:{'printer.py':'from time import sleep as wait\n\ndef issue(code):\n    wait(2)\n    return "PASS " + code\n'}}),
]);
