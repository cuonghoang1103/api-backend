import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-0-2-cau-truc-du-an', '0.2 Project layout', [

  read('Two prefixes|||Hai lần thêm tiền tố',
    'A museum guide reports a broken link. Trace the router to see which address the app serves.|||Hướng dẫn viên bảo tàng báo liên kết hỏng. Theo dấu router để tìm địa chỉ ứng dụng thực sự phục vụ.',
    app + `from fastapi import APIRouter

rooms = APIRouter(prefix="/art")

@rooms.get("/map")
def layout():
    return {"floor": 2}

app.include_router(rooms, prefix="/art")
`,
    [['get("/map")',404],['get("/art/map")',404],['get("/art/art/map")',200]],
    [['Both prefixes count.|||Cả hai tiền tố đều được ghép vào.',[404,200,404]],['A router needs to be included.|||Router phải được gắn vào ứng dụng.',[404,404,404]]],
    'Start at include_router and work inward.|||Bắt đầu từ include_router rồi lần vào trong.',
    'The outer prefix comes first, then the router prefix, then the path.|||Tiền tố ngoài đứng trước, kế đến tiền tố của router, cuối cùng mới tới đường của hàm.'),
  write('The bakery counter|||Quầy bánh mì',
    'An assistant is adding a bread menu. The owner wants its own section in the docs.|||Nhân viên tiệm bánh thêm thực đơn bánh mì. Chủ tiệm muốn phần này có mục riêng trong tài liệu.',
    'Use `APIRouter` with prefix `/bread` and tag `menu`. Include it in app. Write `daily()` for `GET /bread/daily` returning 200 `{"loaves":12}`.|||Tạo `APIRouter` có tiền tố `/bread` và thẻ `menu`. Gắn vào app. Viết `daily()` cho `GET /bread/daily` trả 200 `{"loaves":12}`.',
    app + `from fastapi import APIRouter

router = APIRouter(prefix="/bread", tags=["menu"])

@router.get("/daily")
def daily():
    return {"loaves": 12}

app.include_router(router)
`,
    [['get("/bread/daily")',200,{loaves:12}],['get("/daily")',404,{detail:'Not Found'}],
      ['=client.get("/openapi.json").json()["paths"]["/bread/daily"]["get"]["tags"]',['menu']]],
    [['A router alone serves nothing.|||Tạo router thôi thì app chưa biết đường.','app.include_router(router)',''],
      ['Tags group operations in the docs.|||Thẻ gom các thao tác trong tài liệu.','tags=["menu"]','tags=["bread"]']],
    ['app.include_router(router)','app.include_router(router, tags=[])'],
    'Add the tag on the router or the operation.|||Gắn thẻ ở router hoặc trên từng thao tác.',
    'The router collects routes. include_router adds them to the app with their metadata.|||Router gom các đường. include_router đưa cả đường lẫn thông tin mô tả vào ứng dụng.'),
  write('Hire a canoe|||Thuê xuồng',
    'An takes bookings at a lake. The supplied stock.py lists three boats and fees.py charges 25 per hour. Join them in the route.|||An nhận đặt xuồng ở bến hồ. Tệp stock.py có sẵn ghi ba xuồng, fees.py tính giá 25 mỗi giờ. Ghép hai phần trong hàm xử lý.',
    'Import `available` and `cost(hours)` from the supplied files. Write `quote(hours)` for `GET /canoes` with required integer query `hours`. Return 200 `{"available":3,"price":…}`. Bad or missing hours get 422.|||Nhập `available` và `cost(hours)` từ hai tệp cho sẵn. Viết `quote(hours)` cho `GET /canoes`, bắt buộc có số nguyên `hours` trong truy vấn. Trả 200 `{"available":3,"price":…}`. Thiếu hoặc sai kiểu nhận 422.',
    app + `from stock import available
from fees import cost

@app.get("/canoes")
def quote(hours: int):
    return {"available": available, "price": cost(hours)}
`,
    [['get("/canoes?hours=2")',200,{available:3,price:50}],['get("/canoes?hours=5")',200,{available:3,price:125}],['get("/canoes")',422,['query.hours']]],
    [['Use the requested hours.|||Truyền đúng số giờ khách thuê.','cost(hours)','cost(2)'],['Keep hours required.|||Số giờ là bắt buộc.','hours: int','hours: int = 1']],
    ['return {"available": available, "price": cost(hours)}','return dict(available=available, price=cost(hours))'],
    'Import from the smaller modules into main.|||Nhập các phần nhỏ vào main.',
    'The price rule can be tested separately. Neither supplied file has to import the HTTP app.|||Bạn có thể thử riêng luật tính giá. Hai tệp được cấp đều không cần nhập ứng dụng HTTP.',
    {tep:{'stock.py':'available = 3\n','fees.py':'def cost(hours):\n    return hours * 25\n'}}),
  write('The workshop switch|||Công tắc ở xưởng mộc',
    'A carpenter sets `WOOD_DOCS=0`, yet the docs stay open. Fix the switch and keep the status route working.|||Thợ mộc đặt `WOOD_DOCS=0` mà trang tài liệu vẫn mở. Sửa công tắc và giữ đường báo tình trạng máy.',
    'Read `WOOD_DOCS` at import. Only `1` enables `/docs`. Missing or any other value disables it. Keep `state()` at `GET /saw` returning 200 `{"ready":true}`.|||Đọc `WOOD_DOCS` lúc nạp tệp. Chỉ chữ `1` bật `/docs`. Thiếu biến hoặc giá trị khác thì tắt. Giữ `state()` ở `GET /saw` trả 200 `{"ready":true}`.',
    `import os
from fastapi import FastAPI

enabled = os.getenv("WOOD_DOCS") == "1"
app = FastAPI(docs_url="/docs" if enabled else None)

@app.get("/saw")
def state():
    return {"ready": True}
`,
    [['get("/saw")',200,{ready:true}],['=client.get("/docs").status_code',404],
      ['=client.get("/docs").status_code',200,null,'',null,{WOOD_DOCS:'1'}],
      ['=client.get("/docs").status_code',404,null,'',null,{WOOD_DOCS:'0'}]],
    [['A nonempty string is truthy even for zero.|||Chuỗi có chữ số 0 vẫn là chuỗi khác rỗng.','os.getenv("WOOD_DOCS") == "1"','bool(os.getenv("WOOD_DOCS"))'],
     ['Missing means off.|||Thiếu biến thì tắt.','getenv("WOOD_DOCS")','getenv("WOOD_DOCS", "1")']],
    ['os.getenv("WOOD_DOCS") == "1"','os.environ.get("WOOD_DOCS") == "1"'],
    'Compare the text with one exact value.|||So sánh chuỗi với đúng giá trị cần bật.',
    'Environment variables are strings. The app chooses the docs URL when it starts.|||Biến môi trường là chuỗi. Ứng dụng chọn địa chỉ tài liệu khi khởi động.',
    {fix:true,thu:'set `WOOD_DOCS=1` before starting and try `GET /saw` for 200 and `{"ready":true}`.|||đặt `WOOD_DOCS=1` trước khi chạy và thử `GET /saw` để thấy 200 cùng `{"ready":true}`.'}),
]);
