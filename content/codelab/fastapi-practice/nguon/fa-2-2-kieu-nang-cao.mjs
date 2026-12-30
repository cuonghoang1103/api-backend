import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-2-2-kieu-nang-cao', '2.2 Advanced types', [

  read('The market scale|||Cân ở chợ',
    'A stall uses an integer scale and a short note. Predict the status of three weigh-ins.|||Quầy hàng dùng cân theo đơn vị nguyên và một ô ghi chú. Đoán mã HTTP của ba lần cân.',
    app + `from pydantic import BaseModel

class Weight(BaseModel):
    grams: int
    note: str | None

@app.post("/weight")
def weigh(form: Weight):
    return form
`,
    [['post("/weight", json={"grams":True,"note":None})',200],['post("/weight", json={"grams":1})',422],['post("/weight", json={"grams":"2","note":""})',200]],
    [['Plain int accepts True.|||int thường nhận True.',[422,422,200]],['Nullable does not mean omittable.|||Nhận null chưa có nghĩa là được bỏ qua.',[200,200,200]]],
    'Check the default separately from the type.|||Xét mặc định riêng với kiểu.',
    'True becomes 1 and the numeric string becomes 2. Note must be present but can be null.|||True thành 1 và chuỗi ghi số thành 2. Ghi chú phải có mặt nhưng được nhận null.'),
  write('A gallery link|||Liên kết phòng tranh',
    'A gallery sends visitors a link and a limited number of invitations.|||Phòng tranh gửi khách liên kết và số lời mời có giới hạn.',
    'Write `invite` for `POST /invite`. Accept `url` as an HTTP or HTTPS URL and `copies` as a strict integer from 1 to 4. Return 200 `{"copies":…}` or 422.|||Viết `invite` cho `POST /invite`. Nhận `url` dạng HTTP hoặc HTTPS và `copies` là số nguyên nghiêm ngặt từ 1 đến 4. Trả 200 `{"copies":…}` hoặc 422.',
    app + `from pydantic import BaseModel, HttpUrl, StrictInt, Field

class Invite(BaseModel):
    url: HttpUrl
    copies: StrictInt = Field(ge=1, le=4)

@app.post("/invite")
def invite(form: Invite):
    return {"copies": form.copies}
`,
    [['post("/invite", json={"url":"https://art.example","copies":4})',200,{copies:4}],
     ['post("/invite", json={"url":"ftp://art.example","copies":1})',422,['body.url']],
     ['post("/invite", json={"url":"http://art.example","copies":True})',422,['body.copies']],
     ['post("/invite", json={"url":"http://art.example","copies":"2"})',422,['body.copies']]],
    [['Reject booleans and numeric strings.|||Từ chối giá trị đúng sai và chuỗi số.','copies: StrictInt','copies: int'],['Restrict the URL scheme.|||Giới hạn giao thức của URL.','url: HttpUrl','url: str']],
    ['copies: StrictInt = Field(ge=1, le=4)','copies: int = Field(strict=True, ge=1, le=4)'],
    'Look for built-in types before adding a validator.|||Tìm kiểu có sẵn trước khi viết validator.',
    'StrictInt prevents coercion. HttpUrl checks the shape and scheme, not whether a site responds.|||StrictInt ngăn tự đổi kiểu. HttpUrl kiểm hình dạng và giao thức, còn trang có trả lời hay không là chuyện khác.',{dau:app+'from pydantic import BaseModel, HttpUrl, StrictInt, Field\n'}),
  write('A telescope log|||Sổ kính thiên văn',
    'An observatory records a reading with a globally unique code and a local time. The night team needs the offset.|||Đài quan sát ghi số đo với mã duy nhất và giờ địa phương. Ca đêm cần biết độ lệch múi giờ.',
    'Write `record` for `POST /observations` with `id` as UUID and `seen` as a datetime with a zone. Return 200 with canonical id and integer `offsetMinutes`. Bad input gets 422.|||Viết `record` cho `POST /observations` với `id` kiểu UUID và `seen` là thời điểm có múi giờ. Trả 200 với id chuẩn và số nguyên `offsetMinutes`. Sai nhận 422.',
    app + `from uuid import UUID
from pydantic import BaseModel, AwareDatetime

class Observation(BaseModel):
    id: UUID
    seen: AwareDatetime

@app.post("/observations")
def record(form: Observation):
    return {"id": form.id, "offsetMinutes": int(form.seen.utcoffset().total_seconds() / 60)}
`,
    [['post("/observations", json={"id":"12345678123456781234567812345678","seen":"2026-06-01T03:00:00+07:00"})',200,{id:'12345678-1234-5678-1234-567812345678',offsetMinutes:420}],
     ['post("/observations", json={"id":"12345678123456781234567812345678","seen":"2026-06-01T03:00:00-03:30"})',200,{id:'12345678-1234-5678-1234-567812345678',offsetMinutes:-210}],
     ['post("/observations", json={"id":"x","seen":"2026-06-01T03:00:00"})',422,['body.id','body.seen']]],
    [['Require the time zone.|||Bắt buộc có múi giờ.','seen: AwareDatetime','seen: str'],['Use total seconds for negative offsets.|||Dùng tổng số giây để xử lý độ lệch âm.','total_seconds()','seconds']],
    ['int(form.seen.utcoffset().total_seconds() / 60)','int(form.seen.utcoffset().total_seconds() // 60)'],
    'Use AwareDatetime and UUID.|||Dùng AwareDatetime và UUID.',
    'The offset includes its sign. A plain datetime would also accept a time with no zone.|||Độ lệch có cả dấu. datetime thường còn nhận cả thời điểm thiếu múi giờ.',{dau:app+'from uuid import UUID\nfrom pydantic import BaseModel, AwareDatetime\n',kho:'MEDIUM'}),
  write('The wrong pickup desk|||Nhầm quầy nhận hàng',
    'A theatre pickup app reports both ticket and name errors when the customer chose only one method. Fix the union.|||Ứng dụng nhận vé báo lỗi cả mã vé lẫn tên dù khách chỉ chọn một cách. Sửa kiểu hợp.',
    'Keep `pickup` for `POST /pickup`. Use a discriminated union on `by`. Accept `{"by":"ticket","number":…}` with positive integer number or `{"by":"name","name":…}` with nonempty name. Return 200 `{"by":…}`. Bad data gets 422 for the selected branch only.|||Giữ `pickup` ở `POST /pickup`. Dùng union có nhãn `by`. Nhận `{"by":"ticket","number":…}` với số nguyên dương hoặc `{"by":"name","name":…}` với tên khác rỗng. Trả 200 `{"by":…}`. Sai nhận 422 chỉ cho nhánh được chọn.',
    app + `from typing import Literal
from typing import Annotated
from fastapi import Body
from pydantic import BaseModel, Field

class Ticket(BaseModel):
    by: Literal["ticket"]
    number: int = Field(gt=0)

class Name(BaseModel):
    by: Literal["name"]
    name: str = Field(min_length=1)

@app.post("/pickup")
def pickup(form: Annotated[Ticket | Name, Body(discriminator="by")]):
    return {"by": form.by}
`,
    [['post("/pickup", json={"by":"name","name":"Ha"})',200,{by:'name'}],['post("/pickup", json={"by":"ticket","number":2})',200,{by:'ticket'}],
     ['post("/pickup", json={"by":"ticket","number":0})',422,['body.ticket.number']],['post("/pickup", json={"by":"other"})',422,['body']]],
    [['A plain union tries both branches.|||Union thường thử cả hai nhánh.','Body(discriminator="by")','Body()'],['Keep positive numbers.|||Chỉ nhận số dương.','gt=0','ge=0']],
    ['Ticket | Name','Name | Ticket'],
    'Put the discriminator on the body.|||Đặt nhãn phân biệt trên phần thân.',
    'The tag selects a single model, so errors point only to that choice.|||Nhãn chọn một model duy nhất, nên lỗi chỉ trỏ tới lựa chọn đó.',{fix:true}),
]);
