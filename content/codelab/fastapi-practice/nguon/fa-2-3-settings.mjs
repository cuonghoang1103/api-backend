import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-2-3-settings', '2.3 Settings', [

  read('A new page size|||Đổi cỡ trang',
    'The archive reads a page size once. Predict the size returned after the operator changes the setting.|||Kho phim đọc cỡ trang một lần. Đoán số dòng trả về khi nhân viên đổi cấu hình.',
    app + `import os
from functools import lru_cache

@lru_cache
def size():
    return int(os.getenv("FILM_SIZE", "5"))

@app.get("/size")
def page():
    return {"size": size()}
`,
    [['get("/size")',5,'json()["size"]'],['get("/size")',8,'json()["size"]','os.environ["FILM_SIZE"] = "8"'],
     ['get("/size")',5,'json()["size"]','client.get("/size")\nos.environ["FILM_SIZE"] = "8"']],
    [['The first call reads the environment.|||Lượt đầu đọc biến môi trường.',[5,5,5]],['The cached value survives a change.|||Giá trị đã lưu vẫn còn sau khi đổi biến.',[5,8,8]]],
    'Find the first call to size in each case.|||Tìm lần gọi size đầu tiên trong mỗi ca.',
    'A no-argument cache has one entry. Restart or clear it to read the new setting.|||Hàm không đối số chỉ có một mục trong cache. Khởi động lại hoặc xóa cache để đọc cấu hình mới.'),
  write('A limit for the kiln|||Giới hạn lò nung',
    'The workshop wants to catch bad settings before firing clay. Use Pydantic and os because the web lab has no settings package.|||Xưởng muốn bắt lỗi cấu hình trước khi nung. Dùng Pydantic và os vì máy chấm thiếu gói pydantic-settings.',
    'At import, validate `CLAY_MAX` as an integer 1–10, default 4, using a BaseModel. Bad settings must raise ValidationError. Write `limit()` for `GET /limit` returning 200 `{"max":…}`.|||Khi nạp tệp, kiểm `CLAY_MAX` bằng BaseModel, số nguyên 1 đến 10, mặc định 4. Cấu hình sai phải ném ValidationError. Viết `limit()` cho `GET /limit` trả 200 `{"max":…}`.',
    app + `import os
from pydantic import BaseModel, Field

class Settings(BaseModel):
    maximum: int = Field(ge=1, le=10)

settings = Settings(maximum=os.getenv("CLAY_MAX", "4"))

@app.get("/limit")
def limit():
    return {"max": settings.maximum}
`,
    [['get("/limit")',200,{max:4}],['get("/limit")',200,{max:7},'',null,{CLAY_MAX:'7'}],
     ['=check_config("0")','ValidationError',null,`import os, importlib, sys
def check_config(value):
    os.environ["CLAY_MAX"] = value
    try:
        importlib.reload(sys.modules["main"])
    except Exception as error:
        return type(error).__name__`],
     ['get("/limit")',200,{max:4},'os.environ["CLAY_MAX"] = "8"']],
    [['Validate before serving requests.|||Kiểm trước khi phục vụ yêu cầu.','ge=1','ge=0'],['Read the prefixed name.|||Đọc đúng tên có tiền tố.','CLAY_MAX','MAX']],
    ['Settings(maximum=os.getenv("CLAY_MAX", "4"))','Settings.model_validate({"maximum": os.getenv("CLAY_MAX", "4")})'],
    'Pass the environment text to the model.|||Đưa chuỗi từ biến môi trường vào model.',
    'A bad value stops startup. The validated object stays fixed for the life of this app.|||Giá trị sai chặn khởi động. Đối tượng đã kiểm giữ nguyên trong vòng đời ứng dụng.',{dau:app+'import os\nfrom pydantic import BaseModel, Field\n'}),
  write('Three sources|||Ba nguồn cấu hình',
    'A theatre uses a local settings dictionary, an environment variable and a test override. Reproduce the source order without reading files.|||Nhà hát dùng từ điển cấu hình cục bộ, biến môi trường và giá trị ghi đè khi thử. Mô phỏng thứ tự ưu tiên mà không đọc tệp.',
    'Write `load(override=None)` returning a model with integer `rows` from 1 to 20. Highest first: explicit override, `SHOW_ROWS`, local rows, default 5. Reject invalid values. `GET /rows` uses `page()` and returns 200 `{"rows":…}`.|||Viết `load(override=None)` trả model có số nguyên `rows` từ 1 đến 20. Ưu tiên lần lượt đối số, `SHOW_ROWS`, rows trong local, mặc định 5. Từ chối giá trị sai. `GET /rows` dùng `page()` trả 200 `{"rows":…}`.',
    app + `import os
from pydantic import BaseModel, Field

local = {"rows": 7}

class Settings(BaseModel):
    rows: int = Field(ge=1, le=20)

def load(override=None):
    value = os.getenv("SHOW_ROWS", local.get("rows", 5))
    return Settings(rows=override if override is not None else value)

@app.get("/rows")
def page():
    return load()
`,
    [['get("/rows")',200,{rows:7}],['get("/rows")',200,{rows:9},'',null,{SHOW_ROWS:'9'}],
     ['get("/rows")',200,{rows:5},'local.clear()'],
     ['get("/rows")',200,{rows:3},'local["rows"] = 3'],
     ['=client.get("/test").json()',{rows:3},null,'app.add_api_route("/test", lambda: load(3))',null,{SHOW_ROWS:'9'}]],
    [['Environment wins over local values.|||Biến môi trường ưu tiên hơn cấu hình cục bộ.','os.getenv("SHOW_ROWS", local.get("rows", 5))','local.get("rows", 5)'],
     ['Explicit settings win over environment.|||Đối số ưu tiên hơn biến môi trường.','override if override is not None else value','value']],
    ['value = os.getenv("SHOW_ROWS", local.get("rows", 5))','value = os.environ.get("SHOW_ROWS", local.get("rows", 5))'],
    'Check for None rather than truthiness.|||Xét None thay vì xét đúng sai chung.',
    'A supplied zero should fail validation, not fall through to the next source.|||Số 0 được gửi vào phải bị từ chối, không được âm thầm lấy nguồn tiếp theo.',
    {dau:app+'import os\nfrom pydantic import BaseModel, Field\nlocal = {"rows": 7}\n',kho:'MEDIUM'}),
  write('A key in the log|||Khóa lọt vào nhật ký',
    'The ticket desk logs its settings. The log now shows the access key. Fix the model and the public route.|||Quầy vé ghi cấu hình vào nhật ký. Nhật ký đang hiện cả khóa truy cập. Sửa model và đường công khai.',
    'Use `SecretStr` for key. `GET /desk` in `desk()` returns 200 only `{"ready":true}` for a nonempty key and false otherwise. Keep `settings` and hide the key in its repr.|||Dùng `SecretStr` cho key. `GET /desk` trong `desk()` trả 200 chỉ có `{"ready":true}` nếu khóa khác rỗng, ngược lại là false. Giữ `settings` và che khóa khi gọi repr.',
    app + `from pydantic import BaseModel, SecretStr

class Settings(BaseModel):
    key: SecretStr

settings = Settings(key="demo-key")

@app.get("/desk")
def desk():
    return {"ready": bool(settings.key.get_secret_value())}
`,
    [['get("/desk")',200,{ready:true}],['get("/desk")',200,{ready:false},'settings = Settings(key="")'],
     ['=client.get("/desk").status_code == 200 and "demo-key" not in repr(settings)',true]],
    [['A plain string appears in logs.|||Chuỗi thường hiện trong nhật ký.','key: SecretStr','key: str'],['Do not send the key to visitors.|||Đừng gửi khóa cho khách.','return {"ready":','return {"key": settings.key, "ready":']],
    ['bool(settings.key.get_secret_value())','len(settings.key.get_secret_value()) > 0'],
    'Read the secret only to calculate the flag.|||Chỉ đọc giá trị khóa để tính cờ trạng thái.',
    'SecretStr masks normal display. Validation errors can still contain raw input, so avoid logging the full error.|||SecretStr che phần hiển thị thường. Lỗi kiểm dữ liệu vẫn có thể chứa đầu vào thô, nên tránh ghi cả lỗi vào nhật ký.',{fix:true}),
]);
