import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-3-4-dep-nang-cao', '3.4 Callable dependencies', [

  read('The recycling scale|||Cân ở quầy tái chế',
    'A recycling station replaces its scale in a test. Predict the reading for each call.|||Trạm tái chế thay cân trong bài kiểm. Đoán số đo của từng lượt gọi.',
    app + `from typing import Annotated
from fastapi import Depends

def scale():
    return 8

@app.get("/weight")
def weight(n: Annotated[int, Depends(scale)]):
    return {"kg": n}
`,
    [['get("/weight")',8,'json()["kg"]'],
     ['get("/weight")',3,'json()["kg"]','app.dependency_overrides[scale] = lambda: 3'],
     ['get("/weight")',8,'json()["kg"]','app.dependency_overrides[scale] = lambda: 3\napp.dependency_overrides.clear()']],
    [['The override replaces the callable.|||Ghi đè thay hàm được gọi.',[8,8,8]],['Clear restores the original.|||Xóa ghi đè khôi phục hàm gốc.',[8,3,3]]],
    'Follow the dictionary changes.|||Theo dõi thay đổi trong từ điển.',
    'The exact function is the key. Clearing overrides restores the real scale.|||Khóa là chính hàm đã dùng. Xóa ghi đè thì trở lại cân thật.'),
  write('A gate with a limit|||Cổng có giới hạn',
    'A garden allows two entries per badge. The gate should remember each badge separately.|||Vườn hoa cho mỗi thẻ vào hai lần. Cổng cần nhớ riêng từng thẻ.',
    'Write a callable class `Limit(maximum)`. Use one instance `gate = Limit(2)` through Depends in `enter` at `POST /enter`. Require `X-Card`. Return 200 `{"left":…}` with remaining entries for that card, then 429 `{"detail":"full"}`. Missing header gets 422.|||Viết lớp gọi được `Limit(maximum)`. Dùng một đối tượng `gate = Limit(2)` qua Depends trong `enter` ở `POST /enter`. Bắt buộc có `X-Card`. Trả 200 `{"left":…}` với số lượt còn lại của thẻ, hết lượt trả 429 `{"detail":"full"}`. Thiếu header nhận 422.',
    app + `from typing import Annotated
from fastapi import Depends, Header, HTTPException

class Limit:
    def __init__(self, maximum):
        self.maximum = maximum
        self.used = {}

    def __call__(self, x_card: str = Header()):
        used = self.used.get(x_card, 0)
        if used >= self.maximum:
            raise HTTPException(429, "full")
        self.used[x_card] = used + 1
        return self.maximum - used - 1

gate = Limit(2)

@app.post("/enter")
def enter(left: Annotated[int, Depends(gate)]):
    return {"left": left}
`,
    [['post("/enter", headers={"X-Card":"A"})',200,{left:1}],['post("/enter", headers={"X-Card":"A"})',200,{left:0},'client.post("/enter", headers={"X-Card":"A"})'],
     ['post("/enter", headers={"X-Card":"A"})',429,{detail:'full'},'for _ in range(2): client.post("/enter", headers={"X-Card":"A"})'],
     ['post("/enter", headers={"X-Card":"B"})',200,{left:1},'client.post("/enter", headers={"X-Card":"A"})'],
     ['post("/enter")',422,['header.x-card']],['post("/enter")',200,{left:9},'app.dependency_overrides[gate] = lambda: 9']],
    [['Count per card.|||Đếm riêng từng thẻ.','self.used.get(x_card, 0)','sum(self.used.values())'],['Reject the third entry.|||Từ chối lượt thứ ba.','used >=','used >']],
    ['self.used = {}','self.used = dict()'],
    'Store the counters on the instance.|||Lưu bộ đếm trên đối tượng.',
    'The same callable serves successive requests. Its counters belong to this process alone.|||Cùng một đối tượng xử lý nhiều lượt. Bộ đếm chỉ thuộc tiến trình này.',
    {dau:app+'from typing import Annotated\nfrom fastapi import Depends, Header, HTTPException\n',thu:'send `POST /enter` with `X-Card: A` twice for 200 and left 1 then 0.|||gửi `POST /enter` với `X-Card: A` hai lần để thấy 200 cùng left lần lượt là 1 và 0.'}),
  write('Open the observatory|||Mở cửa đài quan sát',
    'A night shift opens a telescope once and closes it when the server stops. Observe the log across two visits.|||Ca đêm mở kính thiên văn một lần và đóng khi máy chủ dừng. Theo dõi nhật ký qua hai lượt xem.',
    'Use FastAPI lifespan to append open on startup and close on shutdown. `view()` at `GET /sky` appends view and returns 200 `{"ready":true}`. Keep the list `log`.|||Dùng lifespan của FastAPI để ghi open khi khởi động và close khi dừng. `view()` ở `GET /sky` ghi view và trả 200 `{"ready":true}`. Giữ danh sách `log`.',
    `from contextlib import asynccontextmanager
from fastapi import FastAPI

log = []

@asynccontextmanager
async def life(app):
    log.append("open")
    try:
        yield
    finally:
        log.append("close")

app = FastAPI(lifespan=life)

@app.get("/sky")
def view():
    log.append("view")
    return {"ready": True}
`,
    [['get("/sky")',200,{ready:true}],['=log',['open','view','view','close'],null,'with TestClient(app) as c:\n    c.get("/sky")\n    c.get("/sky")'],
     ['=log',['open','close','open','close'],null,'for _ in range(2):\n    with TestClient(app):\n        pass'],
     ['=log',[]]],
    [['Attach lifespan to the app.|||Gắn lifespan vào ứng dụng.','lifespan=life',''],['Close on shutdown.|||Đóng khi máy chủ dừng.','log.append("close")','pass']],
    ['log.append("open")','log.extend(["open"])'],
    'Test startup and shutdown with a TestClient context.|||Thử khởi động và dừng bằng khối with TestClient.',
    'Lifespan wraps the whole serving period. A request dependency would open the instrument for every visitor.|||Lifespan bao trùm cả thời gian phục vụ. Dependency theo yêu cầu sẽ mở kính cho từng khách.',
    {dau:'from contextlib import asynccontextmanager\nfrom fastapi import FastAPI\nlog = []\n',kho:'MEDIUM'}),
  write('A clock that ignores tests|||Đồng hồ không nghe bài kiểm',
    'The pool closes at hour 18. The test sets the clock to 19 but the pool still looks open. Repair the injection.|||Hồ bơi đóng lúc 18 giờ. Bài kiểm đặt đồng hồ thành 19 mà hồ vẫn báo mở. Sửa cách nhận giờ.',
    'Use `clock` through Depends in `pool` at `GET /pool`. Return 200 `{"open":true}` before 18 and false from 18 onward. Keep the supplied default clock and support overrides.|||Dùng `clock` qua Depends trong `pool` ở `GET /pool`. Trả 200 `{"open":true}` trước 18 giờ, từ 18 giờ trở đi trả false. Giữ đồng hồ mặc định và cho phép ghi đè.',
    app + `from typing import Annotated
from fastapi import Depends

def clock():
    return 12

@app.get("/pool")
def pool(hour: Annotated[int, Depends(clock)]):
    return {"open": hour < 18}
`,
    [['get("/pool")',200,{open:true}],['get("/pool")',200,{open:false},'app.dependency_overrides[clock] = lambda: 19'],
     ['get("/pool")',200,{open:false},'app.dependency_overrides[clock] = lambda: 18'],
     ['get("/pool")',200,{open:true},'app.dependency_overrides[clock] = lambda: 17']],
    [['A direct call bypasses overrides.|||Gọi trực tiếp bỏ qua ghi đè.','hour: Annotated[int, Depends(clock)]','hour=clock()'],['At 18 the pool is closed.|||Đúng 18 giờ hồ đã đóng.','hour < 18','hour <= 18']],
    ['hour: Annotated[int, Depends(clock)]','hour: Annotated[float, Depends(clock)]'],
    'Give Depends the clock function.|||Truyền hàm clock cho Depends.',
    'FastAPI looks up overrides when it resolves a dependency. Calling the clock at import freezes the time.|||FastAPI tìm hàm ghi đè khi giải dependency. Gọi đồng hồ lúc nạp tệp sẽ cố định giờ.',{fix:true}),
]);
