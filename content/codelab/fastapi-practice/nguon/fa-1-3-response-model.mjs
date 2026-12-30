import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-1-3-response-model', '1.3 Response models', [

  read('The rehearsal list|||Danh sách tập dượt',
    'A choir shares its list with the audience. Predict the actual JSON for each lookup, or the status for the last one.|||Dàn hợp xướng công bố danh sách cho khán giả. Đoán JSON thực tế của hai lần tra đầu và mã HTTP của lần cuối.',
    app + `from pydantic import BaseModel, Field

class Singer(BaseModel):
    name: str

@app.get("/cast/{n}", response_model=Singer)
def cast(n: int):
    if n == 0:
        return {"note": "late"}
    return {"name": "Vy", "note": "late", "rank": n}
`,
    [['get("/cast/1")',{name:'Vy'},'json()'],['get("/cast/8")',{name:'Vy'},'json()'],['get("/cast/0")',500]],
    [['The response model filters extra keys.|||Model đầu ra lọc trường thừa.',[{name:'Vy',note:'late',rank:1},{name:'Vy'},500]],
     ['Broken output is a server error.|||Đầu ra sai là lỗi máy chủ.',[{name:'Vy'},{name:'Vy'},422]]],
    'Compare the returned dictionary with Singer.|||So từ điển trả về với Singer.',
    'Only name is public. A missing name breaks the server contract, so the client sees 500.|||Chỉ name được công khai. Thiếu name là máy chủ làm sai hợp đồng, nên khách nhận 500.'),
  write('The public catalogue|||Mục lục công khai',
    'The archive keeps a private valuation alongside each artwork. Visitors need only its title and year.|||Kho lưu trữ giữ giá thẩm định riêng của mỗi tác phẩm. Khách chỉ cần tên và năm sáng tác.',
    'Use a response model in `catalogue()` for `GET /art`. Return 200 with the supplied rows in order, each with only `title` and integer `year`.|||Dùng model đầu ra trong `catalogue()` cho `GET /art`. Trả 200 với danh sách có sẵn theo thứ tự, mỗi dòng chỉ có `title` và số nguyên `year`.',
    app + `from pydantic import BaseModel, Field

rows = [{"title": "Sea", "year": 1990, "value": 90},
        {"title": "Hill", "year": 2001, "value": 80}]

class Art(BaseModel):
    title: str
    year: int

@app.get("/art", response_model=list[Art])
def catalogue():
    return rows
`,
    [['get("/art")',200,[{title:'Sea',year:1990},{title:'Hill',year:2001}]],
     ['get("/art")',200,[{title:'Sea',year:1990},{title:'Hill',year:2001}],'rows[0]["owner"] = "Kim"'],
     ['=client.get("/openapi.json").json()["paths"]["/art"]["get"]["responses"]["200"]["content"]["application/json"]["schema"]["type"]','array']],
    [['Do not return the whole record.|||Đừng trả cả bản ghi.','response_model=list[Art]','response_model=list[dict]'],['Keep every row.|||Giữ đủ các dòng.','return rows','return rows[:1]']],
    ['@app.get("/art", response_model=list[Art])\ndef catalogue():','@app.get("/art")\ndef catalogue() -> list[Art]:'],
    'Declare a list of public objects.|||Khai báo danh sách các đối tượng được công khai.',
    'An allowlist keeps new private fields out of future replies.|||Danh sách trường được phép giúp giữ kín cả những trường nội bộ thêm sau này.',
    {dau:app+'from pydantic import BaseModel, Field\nrows = [{"title":"Sea","year":1990,"value":90},{"title":"Hill","year":2001,"value":80}]\n'}),
  write('The nursery board|||Bảng cây giống',
    'A nursery displays one page of plants at a time. The buyer needs the total to know when to stop.|||Vườn ươm hiển thị cây giống theo từng trang. Người mua cần tổng số cây để biết khi nào hết danh sách.',
    'Write `page` at `GET /plants`. Integer queries `offset` from 0 (default 0) and `limit` from 1 to 3 (default 2) get 422 if invalid. Use a response model. Return 200 `{"total":3,"items":[…]}`. Slice in order, exposing only `name` and `unitPrice` from price.|||Viết `page` ở `GET /plants`. Truy vấn số nguyên `offset` từ 0 (mặc định 0), `limit` từ 1 đến 3 (mặc định 2), sai nhận 422. Dùng model đầu ra. Trả 200 `{"total":3,"items":[…]}`. Cắt theo thứ tự, chỉ hiện `name` và `unitPrice` lấy từ price.',
    app + `from fastapi import Query
from pydantic import BaseModel, Field, Field

plants = [{"name": "Rose", "price": 9, "cost": 3},
          {"name": "Mint", "price": 4, "cost": 1},
          {"name": "Fern", "price": 7, "cost": 2}]

class Plant(BaseModel):
    name: str
    price: int = Field(serialization_alias="unitPrice")

class Page(BaseModel):
    total: int
    items: list[Plant]

@app.get("/plants", response_model=Page)
def page(offset: int = Query(0, ge=0), limit: int = Query(2, ge=1, le=3)):
    return {"total": len(plants), "items": plants[offset:offset + limit]}
`,
    [['get("/plants")',200,{total:3,items:[{name:'Rose',unitPrice:9},{name:'Mint',unitPrice:4}]}],
     ['get("/plants?offset=2&limit=1")',200,{total:3,items:[{name:'Fern',unitPrice:7}]}],
     ['get("/plants?offset=9")',200,{total:3,items:[]}],['get("/plants?limit=0&offset=-1")',422,['query.limit','query.offset']]],
    [['Count before slicing.|||Đếm trước khi cắt trang.','len(plants)','len(plants[offset:])'],['Use the public name on output.|||Dùng tên công khai khi xuất.','serialization_alias','validation_alias']],
    ['plants[offset:offset + limit]','plants[offset:][:limit]'],
    'Use a model inside a page model.|||Đặt model cây trong model trang.',
    'The page contains a full count and a slice. A serialization alias changes only the outgoing name.|||Trang chứa tổng số và một lát danh sách. Bí danh khi xuất chỉ đổi tên ở đầu ra.',
    {kho:'MEDIUM',dau:app+'from fastapi import Query\nfrom pydantic import BaseModel, Field, Field\nplants = [{"name":"Rose","price":9,"cost":3},{"name":"Mint","price":4,"cost":1},{"name":"Fern","price":7,"cost":2}]\n'}),
  write('The missing score|||Điểm bị thiếu',
    'The school display gets a server error for an unmarked test. The public record should show a null score.|||Bảng điểm báo lỗi máy chủ khi gặp bài chưa chấm. Bản công khai cần hiện điểm null.',
    'Repair `score` at `GET /scores/{n}`. For integer n, return 200 with only `{"score":…}`. Use the saved score or null when missing. Bad n gets 422.|||Sửa `score` ở `GET /scores/{n}`. Với n nguyên, trả 200 chỉ gồm `{"score":…}`. Dùng điểm đã lưu, thiếu thì trả null. Sai kiểu n nhận 422.',
    app + `from pydantic import BaseModel, Field

class Result(BaseModel):
    score: int | None = None

@app.get("/scores/{n}", response_model=Result)
def score(n: int):
    return {"score": 0, "note": "redo"} if n == 1 else {"note": "pending"}
`,
    [['get("/scores/2")',200,{score:null}],['get("/scores/1")',200,{score:0}],['get("/scores/a")',422,['path.n']]],
    [['A nullable field may still be required.|||Trường nhận null vẫn có thể bắt buộc phải có mặt.','int | None = None','int | None'],['Do not expose the note.|||Giữ kín nhận xét.','response_model=Result','response_model=dict']],
    ['score: int | None = None','score: int | None = Field(default=None)'],
    'Give the output field a default.|||Đặt mặc định cho trường đầu ra.',
    'The missing field takes the default. Zero is a real score and must survive.|||Trường thiếu nhận giá trị mặc định. Điểm 0 là điểm thật nên phải giữ nguyên.',{fix:true}),
]);
