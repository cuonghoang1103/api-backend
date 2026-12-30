import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-2-4-serialize-json', '2.4 Serialization', [

  read('The empty note|||Ghi chú trống',
    'A music teacher edits a practice note. Predict the JSON for each change.|||Giáo viên nhạc sửa ghi chú buổi tập. Đoán JSON sau từng lần sửa.',
    app + `from pydantic import BaseModel

class Edit(BaseModel):
    note: str | None = None

@app.patch("/lesson")
def edit(form: Edit):
    return {"note": "rest"} | form.model_dump(exclude_none=True)
`,
    [['patch("/lesson", json={})',{note:'rest'},'json()'],['patch("/lesson", json={"note":None})',{note:'rest'},'json()'],
     ['patch("/lesson", json={"note":""})',{note:''},'json()']],
    [['Null is dropped by exclude_none.|||exclude_none bỏ cả null.',[{note:'rest'},{note:null},{note:''}]],['The empty string stays.|||Chuỗi rỗng vẫn được giữ.',[{note:'rest'},{note:'rest'},{note:'rest'}]]],
    'Compare None with the empty string.|||So sánh None với chuỗi rỗng.',
    'The merge keeps the old note for both omission and null. To allow clearing, use exclude_unset.|||Phép gộp giữ ghi chú cũ khi thiếu hoặc gửi null. Muốn cho phép xóa, dùng exclude_unset.'),
  write('The decimal receipt|||Biên lai có phần lẻ',
    'A ticket printer needs a precise total. Its web display uses camel case.|||Máy in vé cần tổng tiền chính xác. Màn hình web dùng tên kiểu camelCase.',
    'Write `receipt` for `POST /receipt` with `unitPrice` as positive Decimal and `count` as a positive integer. Use a computed field. Return 200 with count and strings unitPrice and total, preserving decimal places. Invalid values get 422.|||Viết `receipt` cho `POST /receipt` với `unitPrice` là Decimal dương và `count` là số nguyên dương. Dùng trường tính toán. Trả 200 có count cùng hai chuỗi unitPrice và total, giữ số chữ số thập phân. Sai nhận 422.',
    app + `from decimal import Decimal
from pydantic import BaseModel, Field, computed_field

class Receipt(BaseModel):
    unit_price: Decimal = Field(gt=0, alias="unitPrice")
    count: int = Field(gt=0)

    @computed_field
    @property
    def total(self) -> Decimal:
        return self.unit_price * self.count

@app.post("/receipt")
def receipt(form: Receipt):
    return form.model_dump(mode="json", by_alias=True)
`,
    [['post("/receipt", json={"unitPrice":"1.20","count":3})',200,{unitPrice:'1.20',count:3,total:'3.60'}],
     ['post("/receipt", json={"unitPrice":"0.1","count":7})',200,{unitPrice:'0.1',count:7,total:'0.7'}],
     ['post("/receipt", json={"unitPrice":"0","count":0})',422,['body.count','body.unitPrice']]],
    [['Use the public alias.|||Dùng tên công khai.','by_alias=True','by_alias=False'],['Use JSON mode for decimals.|||Dùng chế độ JSON cho Decimal.','mode="json"','mode="python"']],
    ['return form.model_dump(mode="json", by_alias=True)','return form'],
    'Use a property with computed_field.|||Dùng property kèm computed_field.',
    'JSON mode preserves a Decimal as text. The computed total follows the two inputs.|||Chế độ JSON giữ Decimal dưới dạng chữ. Tổng tiền được tính từ hai đầu vào.',
    {dau:app+'from decimal import Decimal\nfrom pydantic import BaseModel, Field, computed_field\n'}),
  write('A long reel number|||Mã cuộn phim dài',
    'The film archive uses numbers too large for a browser to read exactly. Send the identifier as text.|||Kho phim dùng số lớn đến mức trình duyệt không đọc chính xác. Gửi mã dưới dạng chữ.',
    'Write `reel` for `GET /reels/{n}` with positive integer n. Return 200 `{"reelId":"…","archived":true}` with the exact digits. Invalid n gets 422.|||Viết `reel` cho `GET /reels/{n}` với n nguyên dương. Trả 200 `{"reelId":"…","archived":true}` giữ đúng từng chữ số. Sai nhận 422.',
    app + `from fastapi import Path
from pydantic import BaseModel, Field

class Reel(BaseModel):
    reel_id: str = Field(serialization_alias="reelId")
    archived: bool = True

@app.get("/reels/{n}")
def reel(n: int = Path(gt=0)):
    return Reel(reel_id=str(n))
`,
    [['get("/reels/9007199254740993")',200,{reelId:'9007199254740993',archived:true}],
     ['get("/reels/4")',200,{reelId:'4',archived:true}],['get("/reels/0")',422,['path.n']]],
    [['Never convert the identifier to float.|||Đừng đổi mã sang float.','str(n)','str(int(float(n)))'],['Use the outgoing alias.|||Dùng bí danh đầu ra.','serialization_alias','validation_alias']],
    ['return Reel(reel_id=str(n))','return {"reelId": str(n), "archived": True}'],
    'Convert directly from int to str.|||Đổi thẳng từ int sang str.',
    'A decimal string carries each digit through a JavaScript client.|||Chuỗi thập phân giữ được từng chữ số khi qua máy khách JavaScript.',{kho:'MEDIUM'}),
  write('A lost room number|||Số phòng biến mất',
    'A clinic changes the visit note and loses the room number. Repair the partial update.|||Phòng khám sửa ghi chú buổi khám rồi mất số phòng. Sửa cách cập nhật từng phần.',
    'Keep `change` for `PATCH /visit`. Accept optional nullable string fields `note` and `room`. Keep omitted fields, clear explicit nulls and store supplied strings including empty ones. Return 200 with both fields, 422 for bad types.|||Giữ `change` cho `PATCH /visit`. Hai chuỗi `note` và `room` đều được bỏ qua hoặc nhận null. Giữ trường thiếu, xóa khi gửi null, lưu cả chuỗi rỗng. Trả 200 đủ hai trường, sai kiểu nhận 422.',
    app + `from pydantic import BaseModel

visit = {"note": "early", "room": "B"}

class Edit(BaseModel):
    note: str | None = None
    room: str | None = None

@app.patch("/visit")
def change(form: Edit):
    visit.update(form.model_dump(exclude_unset=True))
    return visit
`,
    [['patch("/visit", json={"note":"late"})',200,{note:'late',room:'B'}],['patch("/visit", json={"room":None})',200,{note:'early',room:null}],
     ['patch("/visit", json={})',200,{note:'',room:'B'},'client.patch("/visit", json={"note":""})'],
     ['patch("/visit", json={"note":2})',422,['body.note']]],
    [['Dumping defaults clears omitted fields.|||Xuất cả mặc định sẽ xóa trường bị bỏ qua.','exclude_unset=True',''],['Dropping None prevents clearing.|||Bỏ None thì không xóa được.','exclude_unset=True','exclude_none=True']],
    ['form.model_dump(exclude_unset=True)','{k: getattr(form, k) for k in form.model_fields_set}'],
    'Use the set of fields actually sent.|||Dùng tập trường thực sự được gửi.',
    'An explicit null is set. A missing field is not, even if its default is None.|||Null gửi rõ ràng vẫn tính là đã đặt. Trường thiếu thì chưa đặt, dù mặc định là None.',{fix:true}),
]);
