import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-1-6-def-hay-async', '1.6 def or async def', [

  read('A listening post|||Trạm nghe',
    'A sound engineer compares two calls to a sensor. Predict the number of seconds for each group on the fake clock.|||Kỹ thuật viên âm thanh so sánh cách gọi cảm biến. Đoán số giây cho mỗi nhóm yêu cầu trên đồng hồ giả.',
    app + `import asyncio
import time

@app.get("/wait")
async def wait():
    await asyncio.sleep(2)
    return "ok"

@app.get("/block")
async def block():
    time.sleep(2)
    return "ok"
`,
    [['get("/wait")',2,'elapsed'],
     ['together(("GET","/wait"),("GET","/wait"))',2,'elapsed'],
     ['together(("GET","/block"),("GET","/block"))',4,'elapsed','time = type("Clock", (), {"sleep": caller.block})']],
    [['Await lets the next request start.|||Gặp await thì yêu cầu tiếp theo có thể bắt đầu.',[2,4,4]],['Blocking calls hold the loop.|||Lời gọi chặn giữ chân vòng lặp.',[2,2,2]]],
    'Count the waits that can overlap.|||Đếm các lần chờ có thể diễn ra cùng lúc.',
    'The awaited calls overlap. The blocking calls run one at a time on the loop. The times here are simulated.|||Hai lần chờ có await diễn ra cùng lúc. Hai lần chờ kiểu chặn nối tiếp trên vòng lặp. Số đo ở đây là giả lập.'),
  write('A delayed signal|||Tín hiệu đến chậm',
    'A weather buoy sends its next reading after a delay. Two boats may ask at once.|||Phao thời tiết gửi số đo sau một khoảng chờ. Hai tàu có thể hỏi cùng lúc.',
    'Write async `sample` for `GET /buoy/{n}`. Await `asyncio.sleep(1)` once, then return 200 `{"buoy":n}` for integer n. Bad n gets 422. Two valid calls together take one simulated second.|||Viết hàm bất đồng bộ `sample` cho `GET /buoy/{n}`. Chờ `asyncio.sleep(1)` đúng một lần rồi trả 200 `{"buoy":n}` với n nguyên. Sai kiểu nhận 422. Hai lượt hợp lệ cùng lúc mất một giây giả lập.',
    app + `import asyncio

@app.get("/buoy/{n}")
async def sample(n: int):
    await asyncio.sleep(1)
    return {"buoy": n}
`,
    [['get("/buoy/4")',200,{buoy:4},'start = caller.now()', ['seconds(start)',1]],
     ['=[*[show(r) for r in client.together(("GET","/buoy/2"),("GET","/buoy/3"))], seconds(start)]',[[200,{buoy:2}],[200,{buoy:3}],1],null,'start = caller.now()'],
     ['get("/buoy/x")',422,['path.n']]],
    [['Calling sleep alone does not wait.|||Chỉ gọi sleep thì chưa chờ.','await asyncio.sleep(1)','asyncio.sleep(1)'],['Wait exactly once.|||Chờ đúng một lần.','sleep(1)','sleep(2)']],
    ['await asyncio.sleep(1)','await asyncio.sleep(1.0)'],
    'Use await on the coroutine.|||Dùng await với hàm bất đồng bộ.',
    'Sleep yields control to the loop, so the two waits overlap.|||Sleep nhường quyền cho vòng lặp nên hai lần chờ trùng nhau.'),
  write('Two sensors|||Hai cảm biến',
    'A greenhouse needs two independent readings. The supplied async function takes as many seconds as the number you give it and returns twice that number.|||Nhà kính cần hai số đo độc lập. Hàm bất đồng bộ có sẵn chờ số giây bằng đối số rồi trả về gấp đôi số đó.',
    'Write async `report` for `GET /climate`. Run `read(2)` and `read(3)` together. Return 200 `{"air":4,"soil":6}` after three simulated seconds.|||Viết hàm bất đồng bộ `report` cho `GET /climate`. Chạy `read(2)` và `read(3)` cùng lúc. Trả 200 `{"air":4,"soil":6}` sau ba giây giả lập.',
    app + `import asyncio

async def read(n):
    await asyncio.sleep(n)
    return n * 2

@app.get("/climate")
async def report():
    air, soil = await asyncio.gather(read(2), read(3))
    return {"air": air, "soil": soil}
`,
    [['get("/climate")',200,{air:4,soil:6},'start = caller.now()', ['seconds(start)',3]],
     ['get("/climate")',200,{air:4,soil:6},'calls = []\noriginal = read\nasync def read(n):\n    calls.append(n)\n    return await original(n)', ['sorted(calls)',[2,3]]],
     ['=len(client.together(("GET","/climate"),("GET","/climate")))',2]],
    [['Two awaits in sequence add the delays.|||Hai lần await nối tiếp cộng dồn thời gian.','await asyncio.gather(read(2), read(3))','await read(2), await read(3)'],
     ['Keep the sensor order.|||Giữ đúng thứ tự cảm biến.','read(2), read(3)','read(3), read(2)']],
    ['air, soil = await asyncio.gather(read(2), read(3))','first = asyncio.create_task(read(2))\n    soil = await read(3)\n    air = await first'],
    'Gather returns values in argument order.|||Gather trả kết quả theo thứ tự đối số.',
    'The longer wait sets the total because both start before either finishes.|||Lần chờ dài hơn quyết định tổng thời gian vì cả hai đều bắt đầu trước khi có kết quả.',{kho:'MEDIUM'}),
  write('The slow scanner|||Máy quét làm chậm cả quầy',
    'A photo booth takes two seconds to scan a print. The supplied scanner returns the page number. The queue display freezes while the scanner runs. Fix the handler.|||Quầy ảnh mất hai giây để quét một tấm. Hàm quét có sẵn trả về số trang. Bảng số thứ tự đứng hình khi máy quét chạy. Sửa hàm xử lý.',
    'Keep `scan` at `GET /scan/{n}`. Call the supplied blocking `device.scan(n)` once for integer n and return 200 `{"page":n}`. Bad n gets 422. Two calls must finish in two simulated seconds.|||Giữ `scan` ở `GET /scan/{n}`. Gọi hàm chặn `device.scan(n)` có sẵn đúng một lần với n nguyên, trả 200 `{"page":n}`. Sai kiểu nhận 422. Hai lượt cùng lúc phải xong trong hai giây giả lập.',
    app + `import device
from fastapi.concurrency import run_in_threadpool

@app.get("/scan/{n}")
async def scan(n: int):
    page = await run_in_threadpool(device.scan, n)
    return {"page": page}
`,
    [['get("/scan/5")',200,{page:5},'device.wait = caller.block\nstart = caller.now()', ['seconds(start)',2]],
     ['=([show(r) for r in client.together(("GET","/scan/1"),("GET","/scan/2"))] + [seconds(start)])',[[200,{page:1}],[200,{page:2}],2],null,'device.wait = caller.block\nstart = caller.now()'],
     ['get("/scan/x")',422,['path.n']]],
    [['A direct blocking call stops the loop.|||Gọi trực tiếp hàm chặn sẽ giữ chân vòng lặp.','await run_in_threadpool(device.scan, n)','device.scan(n)'],['Pass the function, not its result.|||Truyền hàm, đừng gọi trước.','device.scan, n','device.scan(n)']],
    ['async def scan(n: int):\n    page = await run_in_threadpool(device.scan, n)','def scan(n: int):\n    page = device.scan(n)'],
    'A plain def handler also runs in a worker.|||Hàm xử lý def thường cũng được chuyển sang luồng làm việc.',
    'The simulated worker delays just its caller. On a real server a worker thread waits for the scanner.|||Luồng giả lập chỉ làm chậm lượt gọi của nó. Trên máy chủ thật, một luồng làm việc chờ máy quét.',
    {fix:true,tep:{'device.py':'from time import sleep as wait\n\ndef scan(n):\n    wait(2)\n    return n\n'}}),
]);
