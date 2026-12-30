import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-2-1-validator', '2.1 Validators', [

  read('The plaque|||Tấm biển đồng',
    'A maker engraves a name. Predict the status for each input with the two rules in this order.|||Thợ khắc tên lên biển đồng. Đoán mã HTTP cho từng đầu vào khi hai quy tắc đứng theo thứ tự này.',
    app + `from typing import Annotated
from pydantic import AfterValidator, Field, BaseModel

class Plaque(BaseModel):
    name: Annotated[str, Field(min_length=2), AfterValidator(str.strip)]

@app.post("/plaque")
def plaque(form: Plaque):
    return {"name": form.name}
`,
    [['post("/plaque", json={"name":"  "})',200],['post("/plaque", json={"name":"A"})',422],['post("/plaque", json={"name":3})',422]],
    [['Length is tested before stripping.|||Độ dài được kiểm trước khi cắt khoảng trắng.',[422,422,422]],['An integer is not a string.|||Số nguyên không phải chuỗi.',[200,422,200]]],
    'Follow Annotated from left to right.|||Đọc Annotated từ trái sang phải.',
    'Two spaces pass the length check and become an empty name. Move the trim before the constraint to reject that case.|||Hai dấu cách qua được phép đo rồi thành tên rỗng. Đưa bước cắt lên trước giới hạn để chặn trường hợp này.'),
  write('A cabinet code|||Mã tủ hồ sơ',
    'An archivist enters codes with spaces and mixed case. The cabinet label needs one spelling.|||Nhân viên lưu trữ nhập mã lẫn chữ hoa, chữ thường và dấu cách. Nhãn tủ cần một cách viết thống nhất.',
    'Write `label` for `POST /labels`. Normalize string `code` by trimming and uppercasing before checking exactly three ASCII letters. Return 200 `{"code":…}`, or 422 for bad input.|||Viết `label` cho `POST /labels`. Cắt khoảng trắng hai đầu và viết hoa chuỗi `code` trước khi kiểm đúng ba chữ cái ASCII. Trả 200 `{"code":…}`, sai nhận 422.',
    app + `from pydantic import BaseModel, Field, field_validator

class Label(BaseModel):
    code: str = Field(pattern="^[A-Z]{3}$")

    @field_validator("code", mode="before")
    @classmethod
    def clean(cls, value):
        return value.strip().upper() if isinstance(value, str) else value

@app.post("/labels")
def label(form: Label):
    return form
`,
    [['post("/labels", json={"code":" abC "})',200,{code:'ABC'}],['post("/labels", json={"code":"XY"})',422,['body.code']],
     ['post("/labels", json={"code":23})',422,['body.code']],['post("/labels", json={"code":"A12"})',422,['body.code']]],
    [['Normalize before checking.|||Dọn trước khi kiểm.','mode="before"','mode="after"'],['Guard nonstrings before calling strip.|||Kiểm kiểu trước khi gọi strip.',' if isinstance(value, str) else value','']],
    ['value.strip().upper()', 'value.upper().strip()'],
    'A before validator sees raw input.|||Validator before nhận dữ liệu thô.',
    'The type check handles numbers after the normalizer passes them through.|||Bộ kiểm kiểu xử lý số sau khi hàm dọn dữ liệu chuyển nguyên giá trị sang.',{dau:app+'from pydantic import BaseModel, Field, field_validator\n'}),
  write('A rehearsal window|||Khung giờ tập',
    'A dance studio rents rooms by the hour. The end must come after the start.|||Phòng tập múa cho thuê theo giờ. Giờ kết thúc phải sau giờ bắt đầu.',
    'Write `reserve` for `POST /rooms` with integer `start` and `end` from 0 to 24. Use an after model validator to require end greater than start. Return 200 `{"hours":…}` or 422.|||Viết `reserve` cho `POST /rooms` với số nguyên `start` và `end` từ 0 đến 24. Dùng model validator sau khi đọc dữ liệu để bắt buộc end lớn hơn start. Trả 200 `{"hours":…}` hoặc 422.',
    app + `from pydantic import BaseModel, Field, model_validator

class Window(BaseModel):
    start: int = Field(ge=0, le=24)
    end: int = Field(ge=0, le=24)

    @model_validator(mode="after")
    def ordered(self):
        if self.end <= self.start:
            raise ValueError("end must follow start")
        return self

@app.post("/rooms")
def reserve(form: Window):
    return {"hours": form.end - form.start}
`,
    [['post("/rooms", json={"start":9,"end":12})',200,{hours:3}],['post("/rooms", json={"start":8,"end":8})',422,['body']],
     ['post("/rooms", json={"start":12,"end":7})',422,['body']],['post("/rooms", json={"start":-1,"end":25})',422,['body.end','body.start']]],
    [['Equal hours give no time.|||Hai mốc bằng nhau thì không có thời gian tập.','<=','<'],['Return the validated instance.|||Trả lại đối tượng đã kiểm.','return self','return None']],
    ['self.end <= self.start','not self.start < self.end'],
    'Compare both parsed fields on self.|||So hai trường đã đổi kiểu trên self.',
    'The model check runs after individual fields pass. Its error belongs to the whole body.|||Phép kiểm chung chạy sau khi từng trường hợp lệ. Lỗi này thuộc cả phần thân.',{kho:'MEDIUM',dau:app+'from pydantic import BaseModel, Field, model_validator\n'}),
  write('The blank caption|||Dòng chú thích rỗng',
    'A photographer can save a caption of spaces. Move the cleanup before the length check.|||Nhiếp ảnh gia lưu được chú thích toàn dấu cách. Đưa bước dọn chữ lên trước phép đo độ dài.',
    'Fix `caption` at `POST /caption`. Trim string `text`, require 1–6 characters after trimming, return 200 `{"text":…}` or 422.|||Sửa `caption` ở `POST /caption`. Cắt khoảng trắng hai đầu chuỗi `text`, yêu cầu còn 1 đến 6 ký tự. Trả 200 `{"text":…}` hoặc 422.',
    app + `from typing import Annotated
from pydantic import BaseModel, Field, AfterValidator

class Caption(BaseModel):
    text: Annotated[str, AfterValidator(str.strip), Field(min_length=1, max_length=6)]

@app.post("/caption")
def caption(form: Caption):
    return form
`,
    [['post("/caption", json={"text":"  lake  "})',200,{text:'lake'}],['post("/caption", json={"text":" "})',422,['body.text']],['post("/caption", json={"text":"1234567"})',422,['body.text']]],
    [['Do not measure raw spaces.|||Đừng đo cả khoảng trắng thừa.','AfterValidator(str.strip), Field(min_length=1, max_length=6)','Field(min_length=1, max_length=6), AfterValidator(str.strip)'],
     ['Keep the upper bound.|||Giữ giới hạn trên.','max_length=6','max_length=7']],
    ['AfterValidator(str.strip), Field(min_length=1, max_length=6)','AfterValidator(lambda text: text.strip()), Field(min_length=1, max_length=6)'],
    'Look at the order inside Annotated.|||Xem thứ tự trong Annotated.',
    'AfterValidator sees a string. Placing it before Field makes the length check see the trimmed text.|||AfterValidator nhận chuỗi. Đặt trước Field thì phép đo dùng chuỗi đã cắt.',{fix:true}),
]);
