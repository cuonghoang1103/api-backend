import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-3-2-db-session-dep', '3.2 Session lifetime', [

  read('An unreturned key|||Chìa khóa chưa trả',
    'A photo lab lends a key for each request. Predict the log after a success, a refusal and two requests.|||Phòng rửa ảnh cho mượn chìa khóa mỗi lượt. Đoán nhật ký sau một lượt thành công, một lượt từ chối và hai lượt liên tiếp.',
    app + `from typing import Annotated, Callable
from fastapi import Depends, HTTPException

log = []

def key():
    log.append("open")
    yield 1
    log.append("close")

@app.get("/film/{n}")
def film(n: int, k: Annotated[int, Depends(key)]):
    if n == 0:
        raise HTTPException(404)
    return k
`,
    [['get("/film/1")',['open','close'],'log',''],['get("/film/0")',['open'],'log'],
      ['get("/film/1")',['open','open','close'],'log','client.get("/film/0")']],
    [['An error interrupts the generator.|||Lỗi ngắt hàm sinh.',[['open','close'],['open','close'],['open','close','open','close']]],
     ['A normal reply resumes the generator.|||Trả lời bình thường thì hàm sinh chạy tiếp.',[['open'],['open'],['open','open']]]],
    'Look for a finally block.|||Tìm khối finally.',
    'An exception is thrown back into yield. The next line is skipped, so the key is lost.|||Lỗi được ném ngược vào yield. Dòng sau bị bỏ qua nên chìa khóa không được trả.'),
  write('A shared microscope|||Kính hiển vi dùng chung',
    'A lab has one microscope. The next worker must be able to borrow it even after a bad sample.|||Phòng thí nghiệm chỉ có một kính hiển vi. Sau mẫu hỏng, người tiếp theo vẫn phải mượn được kính.',
    'Write `borrow()` as a yield dependency for `sample` at `GET /samples/{n}`. Append open on entry and close on every exit to log. Positive integer n gives 200 `{"sample":n}`, other integers get 404 `{"detail":"missing"}`. Bad types get 422.|||Viết dependency `borrow()` dùng yield cho `sample` ở `GET /samples/{n}`. Ghi open vào log khi vào và close mỗi khi ra. Số nguyên dương n trả 200 `{"sample":n}`, số nguyên khác nhận 404 `{"detail":"missing"}`. Sai kiểu nhận 422.',
    app + `from typing import Annotated, Callable
from fastapi import Depends, HTTPException

log = []

def borrow():
    log.append("open")
    try:
        yield True
    finally:
        log.append("close")

@app.get("/samples/{n}")
def sample(n: int, scope: Annotated[bool, Depends(borrow)]):
    if n <= 0:
        raise HTTPException(404, "missing")
    return {"sample": n}
`,
    [['get("/samples/2")',200,{sample:2},'', ['log',['open','close']]],
     ['get("/samples/0")',404,{detail:'missing'},'', ['log',['open','close']]],
     ['get("/samples/5")',200,{sample:5},'client.get("/samples/0")', ['log',['open','close','open','close']]],
     ['get("/samples/a")',422,['path.n']]],
    [['Close on errors too.|||Có lỗi vẫn phải đóng.','try:\n        yield True\n    finally:\n        log.append("close")','yield True\n    log.append("close")'],
     ['Do not swallow the refusal.|||Đừng nuốt lỗi từ chối.','finally:', 'except HTTPException:']],
    ['def borrow():','async def borrow():'],
    'Put cleanup inside finally.|||Đặt phần dọn dẹp trong finally.',
    'FastAPI resumes the dependency on exit. Finally runs even when the route raises.|||FastAPI cho dependency chạy tiếp khi thoát. Finally vẫn chạy khi đường ném lỗi.',
    {dau:app+'from typing import Annotated, Callable\nfrom fastapi import Depends, HTTPException\nlog = []\n'}),
  write('The closing bell|||Chuông đóng cửa',
    'A gallery wants the register closed before the reply leaves. A background task records when the reply has gone.|||Phòng tranh muốn đóng sổ trước khi gửi câu trả lời. Tác vụ nền ghi lại lúc câu trả lời đã đi.',
    'Use `register()` with yield and function scope in `entry` at `GET /entry`. Return 200 `{"ok":true}` and log open, visit, close, sent in that order. Use the supplied background recorder.|||Dùng `register()` với yield và phạm vi function trong `entry` ở `GET /entry`. Trả 200 `{"ok":true}` và ghi open, visit, close, sent theo thứ tự. Dùng hàm ghi nền có sẵn.',
    app + `from typing import Annotated, Callable
from fastapi import Depends, BackgroundTasks

log = []

def sent():
    log.append("sent")

def register():
    log.append("open")
    try:
        yield
    finally:
        log.append("close")

@app.get("/entry")
def entry(tasks: BackgroundTasks, book: Annotated[None, Depends(register, scope="function")]):
    log.append("visit")
    tasks.add_task(sent)
    return {"ok": True}
`,
    [['get("/entry")',200,{ok:true},'', ['log',['open','visit','close','sent']]],
     ['get("/entry")',200,{ok:true},'client.get("/entry")', ['log',['open','visit','close','sent','open','visit','close','sent']]],
     ['get("/entry")',200,{ok:true},'app.dependency_overrides[register] = lambda: None', ['log',['visit','sent']]]],
    [['Request scope closes after the background task.|||Phạm vi request đóng sau tác vụ nền.',', scope="function"',''],['Do not skip the recorder.|||Đừng bỏ qua hàm ghi.','tasks.add_task(sent)','pass']],
    ['def register():','async def register():'],
    'Set scope on Depends.|||Đặt scope trên Depends.',
    'Function scope closes before sending the reply. A background task runs after the reply.|||Phạm vi function đóng trước khi gửi câu trả lời. Tác vụ nền chạy sau khi gửi.',
    {dau:app+'from typing import Annotated, Callable\nfrom fastapi import Depends, BackgroundTasks\nlog = []\n\ndef sent():\n    log.append("sent")\n',kho:'MEDIUM'}),
  write('A false receipt|||Biên nhận sai',
    'A cash desk sends a receipt before the save can fail. Fix the order and always release the session.|||Quầy thu tiền gửi biên nhận trước khi biết lưu có thành công hay không. Sửa thứ tự và luôn trả phiên.',
    'Keep `session` as a yield dependency for `save` at `POST /sales/{n}`. Call `commit(n)` before success. Return 200 `{"saved":n}` or 503 `{"detail":"offline"}` if commit fails. Log open, commit, close exactly once per integer request.|||Giữ `session` làm dependency dùng yield cho `save` ở `POST /sales/{n}`. Gọi `commit(n)` trước khi báo thành công. Trả 200 `{"saved":n}` hoặc 503 `{"detail":"offline"}` nếu lưu thất bại. Ghi open, commit, close đúng một lần mỗi yêu cầu có n nguyên.',
    app + `from typing import Annotated, Callable
from fastapi import Depends, HTTPException

log = []
sales = []

def commit(n):
    log.append("commit")
    if n == 0:
        raise HTTPException(503, "offline")
    sales.append(n)

def session():
    log.append("open")
    try:
        yield commit
    finally:
        log.append("close")

@app.post("/sales/{n}")
def save(n: int, write: Annotated[Callable, Depends(session)]):
    write(n)
    return {"saved": n}
`,
    [['post("/sales/4")',200,{saved:4},'', ['[log, sales]',[['open','commit','close'],[4]]]],
     ['post("/sales/0")',503,{detail:'offline'},'', ['[log, sales]',[['open','commit','close'],[]]]],
     ['post("/sales/2")',200,{saved:2},'client.post("/sales/0")', ['sales',[2]]]],
    [['A failed save must reach the caller.|||Lỗi lưu phải đến được bên gọi.','write(n)','try:\n        write(n)\n    except HTTPException:\n        pass'],
     ['A failed save still needs cleanup.|||Lưu thất bại vẫn cần dọn dẹp.','try:\n        yield commit\n    finally:\n        log.append("close")','yield commit\n    log.append("close")']],
    ['def session():','async def session():'],
    'Let the route call the supplied writer before returning.|||Cho hàm xử lý gọi hàm ghi trước khi trả lời.',
    'Default request cleanup runs too late to change a success response. Commit in the route and reserve finally for cleanup.|||Dọn dẹp cuối yêu cầu quá muộn để đổi câu trả lời thành công. Lưu trong hàm xử lý và dành finally cho việc dọn dẹp.',{fix:true}),
]);
