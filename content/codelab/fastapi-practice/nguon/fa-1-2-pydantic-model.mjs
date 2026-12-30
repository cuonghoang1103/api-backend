import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-1-2-pydantic-model', '1.2 Request bodies', [

  read('The florist’s tablet|||Máy tính bảng ở tiệm hoa',
    'The florist has two versions of a tablet app. Predict which orders get through, including one sent as plain text.|||Tiệm hoa dùng hai bản ứng dụng trên máy tính bảng. Đoán mã HTTP khi đặt hoa, kể cả lần gửi nội dung dạng chữ thuần.',
    app + `from pydantic import BaseModel

class Order(BaseModel):
    stems: int

@app.post("/order")
def order(form: Order):
    return {"stems": form.stems}
`,
    [['post("/order", json={"stems":"5","color":"red"})',200],['post("/order", json={"stems":2.5})',422],
     ['post("/order", content=\'{"stems":5}\', headers={"Content-Type":"text/plain"})',422]],
    [['Extra fields are ignored by default.|||Mặc định trường thừa bị bỏ qua.',[422,422,422]],['A fraction cannot be an integer.|||Số lẻ không đổi được thành số nguyên.',[200,200,422]]],
    'Compare a numeric string with a fractional number.|||So sánh chuỗi ghi số với một số có phần lẻ.',
    'Pydantic parses the string and ignores color. The fraction loses information. The plain text header stops JSON parsing.|||Pydantic đọc chuỗi thành số và bỏ qua color. Đổi số lẻ sẽ mất thông tin. Header chữ thuần khiến FastAPI không đọc thân như JSON.'),
  write('A ticket quote|||Báo giá vé',
    'A puppet theatre sells seats at a flat price. The tablet sends the number of seats as JSON.|||Nhà hát múa rối bán vé đồng giá. Máy tính bảng gửi số ghế muốn mua bằng JSON.',
    'Write `quote(form)` for `POST /quote` with a BaseModel body. Require integer `seats` from 1 to 5. Return 200 `{"total":…}` at 20 per seat. Reject extra keys and bad input with 422.|||Viết `quote(form)` cho `POST /quote` dùng BaseModel. Bắt buộc có số nguyên `seats` từ 1 đến 5. Trả 200 `{"total":…}`, mỗi ghế giá 20. Sai hoặc thừa trường nhận 422.',
    app + `from pydantic import BaseModel, Field, ConfigDict

class Order(BaseModel):
    model_config = ConfigDict(extra="forbid")
    seats: int = Field(ge=1, le=5)

@app.post("/quote")
def quote(form: Order):
    return {"total": form.seats * 20}
`,
    [['post("/quote", json={"seats":3})',200,{total:60}],['post("/quote", json={"seats":1})',200,{total:20}],
     ['post("/quote", json={"seats":6})',422,['body.seats']],['post("/quote", json={"seats":0,"total":1})',422,['body.seats','body.total']],
     ['post("/quote", json={})',422,['body.seats']]],
    [['The buyer cannot set the total.|||Người mua không được tự đặt tổng tiền.','"forbid"','"ignore"'],['Five is the limit.|||Tối đa năm ghế.','le=5','le=6']],
    ['form.seats * 20','20 * form.seats'],
    'Put the limits on the model field.|||Đặt giới hạn trên trường của model.',
    'The model describes what the buyer may send. The server computes the total.|||Model mô tả những gì khách được gửi. Máy chủ tự tính tổng tiền.',{dau:app+'from pydantic import BaseModel, Field, ConfigDict\n'}),
  write('A repair request|||Phiếu sửa máy',
    'A bike shop needs a contact and a list of parts. The mechanic wants all mistakes in one reply.|||Tiệm xe đạp cần thông tin liên lạc và danh sách phụ tùng. Thợ muốn thấy mọi lỗi trong cùng một câu trả lời.',
    'Write `repair(form)` for `POST /repairs`. Require `contact` with nonempty string `name` and `parts` with 1 to 4 objects each holding positive integer `count`. Forbid extras at every level. Return 200 `{"name":…,"units":…}` with the sum of counts. Invalid input gets 422.|||Viết `repair(form)` cho `POST /repairs`. Bắt buộc có `contact` chứa chuỗi `name` khác rỗng và `parts` gồm 1 đến 4 đối tượng, mỗi cái có số nguyên dương `count`. Cấm trường thừa ở mọi cấp. Trả 200 `{"name":…,"units":…}` với tổng số món. Sai nhận 422.',
    app + `from pydantic import BaseModel, ConfigDict, Field

class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")

class Contact(Strict):
    name: str = Field(min_length=1)

class Part(Strict):
    count: int = Field(gt=0)

class Job(Strict):
    contact: Contact
    parts: list[Part] = Field(min_length=1, max_length=4)

@app.post("/repairs")
def repair(form: Job):
    return {"name": form.contact.name, "units": sum(p.count for p in form.parts)}
`,
    [['post("/repairs", json={"contact":{"name":"Binh"},"parts":[{"count":2},{"count":3}]})',200,{name:'Binh',units:5}],
     ['post("/repairs", json={"contact":{"name":""},"parts":[{"count":0}]})',422,['body.contact.name','body.parts.0.count']],
     ['post("/repairs", json={"contact":{"name":"Ly","id":3},"parts":[]})',422,['body.contact.id','body.parts']],
     ['post("/repairs", json={"contact":{"name":"Tai"},"parts":[{"count":1,"cost":10}],"id":1})',422,['body.id','body.parts.0.cost']]],
    [['Check nested objects too.|||Kiểm cả đối tượng lồng bên trong.','Part(Strict)','Part(BaseModel)'],['Sum counts, not rows.|||Cộng số món, đừng đếm dòng.','sum(p.count for p in form.parts)','len(form.parts)']],
    ['sum(p.count for p in form.parts)','sum([p.count for p in form.parts])'],
    'Share one strict base class across all forms.|||Dùng chung một lớp cơ sở cấm trường thừa.',
    'Each nested model checks its own keys. The error path points to the exact list entry.|||Mỗi model con kiểm các trường của mình. Vị trí lỗi chỉ rõ phần tử nào trong danh sách bị sai.',{dau:app+'from pydantic import BaseModel, ConfigDict, Field\n',kho:'MEDIUM'}),
  write('A silent alarm|||Chuông báo im lặng',
    'A building manager sends a new label and asks for a bell. The new label never reaches the handler. Fix the parameter sources.|||Quản lý tòa nhà gửi tên mới và yêu cầu rung chuông. Hàm xử lý không nhận được tên. Sửa cách lấy tham số.',
    'Use `rename` for `PATCH /bells/{room}`. Read integer room from the path, boolean `ring` from the query (default false), and a JSON object with required string `label`. Return 200 `{"room":room,"ring":ring,"label":label}`. Missing label or bad types get 422.|||Dùng `rename` cho `PATCH /bells/{room}`. Lấy số nguyên room từ đường dẫn, `ring` kiểu đúng sai từ truy vấn (mặc định false), chuỗi `label` bắt buộc từ đối tượng JSON. Trả 200 `{"room":room,"ring":ring,"label":label}`. Thiếu nhãn hoặc sai kiểu nhận 422.',
    app + `from pydantic import BaseModel

class Change(BaseModel):
    label: str

@app.patch("/bells/{room}")
def rename(room: int, change: Change, ring: bool = False):
    return {"room": room, "label": change.label, "ring": ring}
`,
    [['patch("/bells/7", json={"label":"West"})',200,{room:7,label:'West',ring:false}],
     ['patch("/bells/8?ring=true", json={"label":"East"})',200,{room:8,label:'East',ring:true}],
     ['patch("/bells/3?label=East", json={})',422,['body.label']],['patch("/bells/x", json={"label":"A"})',422,['path.room']]],
    [['A plain string goes to the query.|||Chuỗi đơn lẻ được lấy từ truy vấn.','change: Change','change: str'],['Read the requested switch.|||Đọc đúng trạng thái khách yêu cầu.','"ring": ring','"ring": False']],
    ['"label": change.label','**change.model_dump()'],
    'Use the given Change class for the body.|||Dùng lớp Change có sẵn cho phần thân.',
    'The path, query and body can all feed one function.|||Đường dẫn, truy vấn và phần thân đều có thể cấp dữ liệu cho cùng một hàm.',{fix:true}),
]);
