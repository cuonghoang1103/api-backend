import { modun, app, write } from './_fa.mjs';

export default modun('fa-2-5-lab', '2.5 Lab: safe updates', [

  write('The tailoring card|||Phiếu may đo',
    'A tailor changes measurements one at a time. A bad change must leave the old card readable.|||Thợ may sửa từng số đo. Nếu lần sửa có lỗi thì phiếu cũ phải còn nguyên.',
    'Write `card()` at `GET /card` and `change` at `PATCH /card`. Both return 200 with integer `minSize`, `maxSize`, their difference `span` and nullable `note`. PATCH takes any subset except span. Omitted fields stay, null clears only note. Trim note and reject blank text. Both sizes must be strict integers from 1 to 10, minSize below maxSize after merging. Reject extra keys and invalid changes with 422 before writing.|||Viết `card()` cho `GET /card` và `change` cho `PATCH /card`. Cả hai trả 200 với số nguyên `minSize`, `maxSize`, hiệu `span` và `note` có thể null. PATCH nhận bất kỳ phần nào trừ span. Giữ trường thiếu, chỉ note được xóa bằng null. Cắt khoảng trắng hai đầu và từ chối ghi chú rỗng. Hai cỡ phải là số nguyên nghiêm ngặt từ 1 đến 10, minSize nhỏ hơn maxSize sau khi gộp. Từ chối trường thừa và thay đổi sai bằng 422 trước khi ghi.',
    app + `from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, StrictInt, field_validator

sizes = {"minSize": 2, "maxSize": 7, "note": "silk"}

class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    minSize: StrictInt = Field(default=1, ge=1, le=10)
    maxSize: StrictInt = Field(default=10, ge=1, le=10)
    note: str | None = None

    @field_validator("note")
    @classmethod
    def clean(cls, value):
        if value is None:
            return None
        if not value.strip():
            raise ValueError("blank")
        return value.strip()

@app.get("/card")
def card():
    return {**sizes, "span": sizes["maxSize"] - sizes["minSize"]}

@app.patch("/card")
def change(form: Change):
    revised = sizes | form.model_dump(exclude_unset=True)
    if revised["minSize"] >= revised["maxSize"]:
        raise HTTPException(422, "range")
    sizes.update(revised)
    return card()
`,
    [['get("/card")',200,{minSize:2,maxSize:7,note:'silk',span:5}],
     ['patch("/card", json={"minSize":3})',200,{minSize:3,maxSize:7,note:'silk',span:4}],
     ['patch("/card", json={"note":None})',200,{minSize:2,maxSize:7,note:null,span:5}],
     ['get("/card")',200,{minSize:2,maxSize:7,note:'red',span:5},'client.patch("/card",json={"note":" red "})'],
     ['patch("/card", json={"maxSize":None})',422,['body.maxSize']],['patch("/card", json={"note":" "})',422,['body.note']],
     ['patch("/card", json={"minSize":True,"span":3})',422,['body.minSize','body.span']],
     ['patch("/card", json={"maxSize":11})',422,['body.maxSize']],
     ['=client.patch("/card", json={"minSize":7}).status_code',422],
     ['get("/card")',200,{minSize:2,maxSize:7,note:'silk',span:5},'client.patch("/card",json={"maxSize":1,"note":"new"})'],
     ['patch("/card", json={"minSize":8,"maxSize":10})',200,{minSize:8,maxSize:10,note:'silk',span:2}]],
    [['Keep omitted fields.|||Giữ trường bị bỏ qua.','exclude_unset=True',''],['Check the merged range.|||Kiểm khoảng sau khi gộp.','>= revised','> revised']],
    ['form.model_dump(exclude_unset=True)','{k: getattr(form, k) for k in form.model_fields_set}'],
    'Build a candidate first.|||Dựng bản dự kiến trước.',
    'Only write after checking every rule. Calculate the span from the saved sizes.|||Chỉ ghi sau khi kiểm hết các luật. Tính hiệu từ số đo đã lưu.',
    {kho:'HARD',phut:40,nhom:[['Card / Phiếu',30,4],['Fields / Trường',30,4],['Range / Khoảng',40,3]],
     dau:app+'sizes = {"minSize": 2, "maxSize": 7, "note": "silk"}\n'}),
  write('The rental invoice|||Hóa đơn thuê máy',
    'A camera rental counter needs a price preview and two payment options. The operator can cap the rental days.|||Quầy cho thuê máy ảnh cần báo giá và hai cách thanh toán. Nhân viên vận hành được đặt trần số ngày thuê.',
    'Write `quote` for `POST /rental`. Require `dailyRate` as positive Decimal, `days` as strict integer from 1 to `RENT_DAYS` (default 5), and `payment` as a union tagged by `kind`. Cash has only kind cash. Voucher has kind voucher and code, exactly three uppercase letters after trimming and uppercasing. Reject extras at every level and invalid input with 422. Return 200 with days, payment, and string total preserving decimal places.|||Viết `quote` cho `POST /rental`. Bắt buộc có `dailyRate` là Decimal dương, `days` là số nguyên nghiêm ngặt từ 1 đến `RENT_DAYS` (mặc định 5), `payment` là union có nhãn `kind`. Tiền mặt chỉ có kind cash. Phiếu có kind voucher và code gồm đúng ba chữ cái in hoa sau khi cắt khoảng trắng và đổi sang chữ hoa. Cấm trường thừa mọi cấp, sai nhận 422. Trả 200 gồm days, payment và chuỗi total giữ số chữ số thập phân.',
    app + `import os
from typing import Literal
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict, StrictInt, field_validator, computed_field

class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")

class Cash(Strict):
    kind: Literal["cash"]

class Voucher(Strict):
    kind: Literal["voucher"]
    code: str = Field(pattern="^[A-Z]{3}$")

    @field_validator("code", mode="before")
    @classmethod
    def clean(cls, value):
        return value.strip().upper() if isinstance(value, str) else value

class Rental(Strict):
    daily_rate: Decimal = Field(gt=0, alias="dailyRate")
    days: StrictInt = Field(ge=1, le=int(os.getenv("RENT_DAYS", "5")))
    payment: Cash | Voucher = Field(discriminator="kind")

    @computed_field
    @property
    def total(self) -> Decimal:
        return self.daily_rate * self.days

@app.post("/rental")
def quote(form: Rental):
    return form.model_dump(mode="json", exclude={"daily_rate"})
`,
    [['post("/rental", json={"dailyRate":"2.50","days":2,"payment":{"kind":"cash"}})',200,{days:2,payment:{kind:'cash'},total:'5.00'}],
     ['post("/rental", json={"dailyRate":"0.1","days":3,"payment":{"kind":"cash"}})',200,{days:3,payment:{kind:'cash'},total:'0.3'}],
     ['post("/rental", json={"dailyRate":"0","days":True,"payment":{"kind":"cash"}})',422,['body.dailyRate','body.days']],
     ['post("/rental", json={"dailyRate":"2","days":1,"payment":{"kind":"voucher","code":" abc "}})',200,{days:1,payment:{kind:'voucher',code:'ABC'},total:'2'}],
     ['post("/rental", json={"dailyRate":"2","days":1,"payment":{"kind":"voucher","code":"A2"}})',422,['body.payment.voucher.code']],
     ['post("/rental", json={"dailyRate":"2","days":1,"payment":{"kind":"cash","code":"ABC"}})',422,['body.payment.cash.code']],
     ['post("/rental", json={"dailyRate":"2","days":1,"payment":{"kind":"other"}})',422,['body.payment']],
     ['post("/rental", json={"dailyRate":"2","days":6,"payment":{"kind":"cash"}})',422,['body.days']],
     ['post("/rental", json={"dailyRate":"2","days":3,"payment":{"kind":"cash"}})',422,['body.days'],'',null,{RENT_DAYS:'2'}]],
    [['Use exact money.|||Tính tiền chính xác.','daily_rate: Decimal','daily_rate: float'],['Respect the operator limit.|||Tôn trọng trần vận hành.','int(os.getenv("RENT_DAYS", "5"))','5']],
    ['return form.model_dump(mode="json", exclude={"daily_rate"})','return {"days": form.days, "payment": form.payment, "total": str(form.total)}'],
    'Choose the payment model by kind.|||Chọn model thanh toán theo kind.',
    'The tag selects the applicable fields. Decimal keeps the price exact through multiplication.|||Nhãn chọn đúng tập trường. Decimal giữ chính xác giá tiền qua phép nhân.',
    {kho:'HARD',phut:45,nhom:[['Money / Tiền',35,3],['Payment / Thanh toán',40,4],['Limits / Giới hạn',25,2]],dau:app+'import os\n'}),
]);
