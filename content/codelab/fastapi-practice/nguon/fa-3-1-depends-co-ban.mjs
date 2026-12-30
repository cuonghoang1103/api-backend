import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-3-1-depends-co-ban', '3.1 Dependencies', [

  read('Two stamps|||Hai con dấu',
    'A clerk numbers each check. Predict the two numbers on each receipt.|||Nhân viên đánh số từng lần kiểm. Đoán hai số trên mỗi biên nhận.',
    app + `from typing import Annotated\nfrom fastapi import Depends
from itertools import count

numbers = count(1)

def stamp():
    return next(numbers)

@app.get("/same")
def same(a: Annotated[int, Depends(stamp)], b: Annotated[int, Depends(stamp)]):
    return [a, b]

@app.get("/new")
def new(a: Annotated[int, Depends(stamp)], b: Annotated[int, Depends(stamp, use_cache=False)]):
    return [a, b]
`,
    [['get("/same")',[1,1],'json()'],['get("/new")',[1,2],'json()'],['get("/same")',[2,2],'json()','client.get("/same")']],
    [['Shared dependencies run once per request.|||Dependency dùng chung chạy một lần mỗi yêu cầu.',[[1,2],[1,2],[3,4]]],['The cache ends with the request.|||Cache hết hiệu lực sau mỗi yêu cầu.',[[1,1],[1,2],[1,1]]]],
    'Look for use_cache on the second parameter.|||Tìm use_cache ở tham số thứ hai.',
    'The second call in new bypasses the cache. A new request gets a new stamp.|||Tham số thứ hai trong new bỏ qua cache. Yêu cầu mới nhận số mới.'),
  write('Find a frame|||Tìm khung tranh',
    'A frame shop has two screens for the same stock. Both need the same lookup.|||Tiệm đóng khung có hai màn hình xem cùng một kho. Cả hai cần dùng chung phép tra cứu.',
    'Use `find(code)` with Depends in `size` at `GET /frames/{code}` and `cost` at `GET /frames/{code}/cost`. Return 200 `{"size":…}` or `{"cost":…}` from stock. Missing codes get 404 `{"detail":"missing"}` on both.|||Dùng `find(code)` qua Depends trong `size` ở `GET /frames/{code}` và `cost` ở `GET /frames/{code}/cost`. Trả 200 `{"size":…}` hoặc `{"cost":…}` từ stock. Thiếu mã trả 404 `{"detail":"missing"}` ở cả hai.',
    app + `from typing import Annotated\nfrom fastapi import Depends, HTTPException

stock = {"A": {"size": 20, "cost": 9}, "B": {"size": 30, "cost": 15}}

def find(code: str):
    if code not in stock:
        raise HTTPException(404, "missing")
    return stock[code]

@app.get("/frames/{code}")
def size(row: Annotated[dict, Depends(find)]):
    return {"size": row["size"]}

@app.get("/frames/{code}/cost")
def cost(row: Annotated[dict, Depends(find)]):
    return {"cost": row["cost"]}
`,
    [['get("/frames/A")',200,{size:20}],['get("/frames/B/cost")',200,{cost:15}],
     ['get("/frames/C")',404,{detail:'missing'}],['get("/frames/C/cost")',404,{detail:'missing'}],
     ['get("/frames/A")',200,{size:25},'app.dependency_overrides[find] = lambda: {"size":25}']],
    [['Pass the function itself.|||Truyền chính hàm đó.','Depends(find)','Depends(find())'],['Use the requested code.|||Dùng mã khách hỏi.','stock[code]','stock["A"]']],
    ['if code not in stock:\n        raise HTTPException(404, "missing")\n    return stock[code]','try:\n        return stock[code]\n    except KeyError as exc:\n        raise HTTPException(404, "missing") from exc'],
    'FastAPI passes the path code to find.|||FastAPI truyền mã trên đường dẫn vào find.',
    'A single lookup handles both refusals. The test can replace that lookup.|||Một phép tra cứu xử lý cả hai trường hợp từ chối. Bài kiểm có thể thay hàm tra cứu.',
    {dau:app+'from typing import Annotated\nfrom fastapi import Depends, HTTPException\nstock = {"A": {"size": 20, "cost": 9}, "B": {"size": 30, "cost": 15}}\n'}),
  write('The bakery batch|||Mẻ bánh mới',
    'The oven and the packing desk must print the same batch number on one order.|||Lò nướng và quầy đóng gói phải in cùng số mẻ cho một đơn.',
    'Use `batch()` as a dependency of `oven` and `box`. Inject both into `ticket` for `GET /ticket`. Return 200 `{"oven":n,"box":n}`. Use the supplied counter exactly once per request, beginning at 1.|||Dùng `batch()` làm dependency của `oven` và `box`. Nhận cả hai qua Depends trong `ticket` cho `GET /ticket`. Trả 200 `{"oven":n,"box":n}`. Dùng bộ đếm cho sẵn đúng một lần mỗi yêu cầu, bắt đầu từ 1.',
    app + `from typing import Annotated\nfrom fastapi import Depends
from itertools import count

numbers = count(1)

def batch():
    return next(numbers)

def oven(n: Annotated[int, Depends(batch)]):
    return n

def box(n: Annotated[int, Depends(batch)]):
    return n

@app.get("/ticket")
def ticket(a: Annotated[int, Depends(oven)], b: Annotated[int, Depends(box)]):
    return {"oven": a, "box": b}
`,
    [['get("/ticket")',200,{oven:1,box:1}],['get("/ticket")',200,{oven:2,box:2},'client.get("/ticket")'],
     ['get("/ticket")',200,{oven:42,box:42},'app.dependency_overrides[batch] = lambda: 42']],
    [['Calling batch directly bypasses the cache.|||Gọi batch trực tiếp sẽ bỏ qua cache.','return n','return batch()'],['Do not disable caching.|||Đừng tắt cache.','def box(n: Annotated[int, Depends(batch)])','def box(n: Annotated[int, Depends(batch, use_cache=False)])']],
    ['def oven(n: Annotated[int, Depends(batch)])','def oven(n: Annotated[int, Depends(batch, use_cache=True)])'],
    'Both branches should depend on the same callable.|||Hai nhánh cần dùng cùng một hàm.',
    'FastAPI resolves the tree once per request and shares the result at the leaf.|||FastAPI giải cây phụ thuộc theo từng yêu cầu và chia sẻ kết quả ở nút lá.',
    {kho:'MEDIUM',dau:app+'from typing import Annotated\nfrom fastapi import Depends\nfrom itertools import count\nnumbers = count(1)\n\ndef batch():\n    return next(numbers)\n'}),
  write('An open side door|||Cửa phụ bỏ ngỏ',
    'A workshop adds a second staff route and forgets the badge check. Protect the whole router.|||Xưởng thêm đường thứ hai cho nhân viên rồi quên kiểm thẻ. Khóa cả router.',
    'Keep `tools` and `parts` at `GET /staff/tools` and `GET /staff/parts`. Require header `X-Badge: blue` on both through router dependencies. Missing or wrong gets 401 `{"detail":"badge"}`. Success returns 200 `{"count":4}` or `{"count":9}`. Leave `/docs` open.|||Giữ `tools` và `parts` ở `GET /staff/tools` và `GET /staff/parts`. Dùng dependency của router để đòi header `X-Badge: blue` ở cả hai. Thiếu hoặc sai nhận 401 `{"detail":"badge"}`. Thành công trả 200 `{"count":4}` hoặc `{"count":9}`. Giữ `/docs` mở.',
    app + `from typing import Annotated\nfrom fastapi import APIRouter, Depends, Header, HTTPException

def check(x_badge: str | None = Header(None)):
    if x_badge != "blue":
        raise HTTPException(401, "badge")

staff = APIRouter(prefix="/staff", dependencies=[Depends(check)])

@staff.get("/tools")
def tools():
    return {"count": 4}

@staff.get("/parts")
def parts():
    return {"count": 9}

app.include_router(staff)
`,
    [['get("/staff/tools", headers={"X-Badge":"blue"})',200,{count:4}],['get("/staff/parts", headers={"X-Badge":"blue"})',200,{count:9}],
     ['get("/staff/tools")',401,{detail:'badge'}],['get("/staff/parts", headers={"X-Badge":"red"})',401,{detail:'badge'}],
     ['=client.get("/docs").status_code',200]],
    [['Protect both routes.|||Bảo vệ cả hai đường.',', dependencies=[Depends(check)]',''],['A missing header should reach the check.|||Thiếu header vẫn phải vào hàm kiểm.','Header(None)','Header()']],
    ['Header(None)','Header(default=None, alias="X-Badge")'],
    'The router can run a check without passing its result to a route.|||Router có thể chạy phép kiểm mà không truyền kết quả cho hàm xử lý.',
    'A router dependency applies to every attached operation. The docs are outside that router.|||Dependency của router áp dụng cho mọi thao tác trong nhóm. Trang tài liệu nằm ngoài nhóm này.',
    {fix:true,thu:'send `GET /staff/tools` with `X-Badge: blue` and expect 200 `{"count":4}`.|||gửi `GET /staff/tools` với `X-Badge: blue` để thấy 200 `{"count":4}`.'}),
]);
