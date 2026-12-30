import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`from fastapi import BackgroundTasks
import asyncio
log=[]
async def send(name):
    await asyncio.sleep(2)
    log.append(name)
`;
const route=base+`@app.post("/send/{name}",status_code=202)
def schedule(name:str,tasks:BackgroundTasks):
    tasks.add_task(send,name)
    return {"queued":name}
`;
const sent=name=>["[reply(client.post('/send/"+name+"')),log]",[[202,{queued:name}],[name]]];
export default lesson('fa-6-1-background-tasks', '6.1 Background tasks', pack('job', 
 {hints:"Lúc nào câu trả lời đã đi?|When has the reply left?~Tác vụ nền chạy sau khi gửi thân.|Background work follows the response body.",tip:"Dùng BackgroundTasks cho việc có thể mất khi tiến trình chết.|Use BackgroundTasks for work that can be lost on a crash."},[
 ["Thư hẹn|Reminder mail","Mận gửi lời hẹn sau khi nhận đăng ký. Chị thấy bài kiểm chờ đủ hai giây dù thư chạy nền.|Man schedules reminders after signup. Her test still waits two seconds for background work.",
 "Dò thứ tự ghi log và thời gian giả trôi qua.|Follow log order and simulated elapsed time.",
 route+`@app.get("/log")
def entries():return log
`,
 [answer("/log",[]),answer("/log",["A"],'client.post("/send/A")'),answer("/log",["A","B"],'client.post("/send/A")\nclient.post("/send/B")')],null,
 "Lượt đầu chưa gửi nên log rỗng. Lượt sau có A, còn hai lần đăng ký cho A rồi B vì TestClient chờ cả tác vụ nền.|The first log is empty. One signup records A and two record A then B because TestClient waits for background work.",
 "Bạn cho rằng log trống khi client trả về. Mận thấy tác vụ đã xong.|You expect an empty log after the call. Man sees completed work.~Bạn tưởng lượt sau xóa lượt trước. Danh sách vẫn còn.|You expect each call to clear the log. Entries remain.",{sample:"GET /log"}],
 ["Lời nhắc lấy đồ|Pickup reminder","Nghĩa nhận đồ giặt. Anh cần trả lời khách trước khi gửi lời nhắc lấy đồ.|Nghia runs a laundry. He needs to answer before sending a reminder.",
 "POST /send/{name} nhận tên và trả 202 {queued:name}.|POST /send/{name} returns 202 {queued:name}.~Dùng BackgroundTasks gọi send đúng một lần sau câu trả lời.|Use BackgroundTasks to call send once after the response.",
 route,[sent("An"),sent("Ly"),["[reply(client.post('/send/A')),caller.now()-t==2]",[[202,{queued:"A"}],true],"t=caller.now()"],
 ["[int(parts[0][0]),log]",[0,["A"]],"parts=client.pieces('POST','/send/A')"]],
 [["tasks.add_task(send,name)","pass"],["tasks.add_task(send,name)","tasks.add_task(send,'An')"],["tasks.add_task(send,name)","tasks.add_task(send,name=name)"]],
 "Hàm xếp việc và trả 202. Sau khi gửi thân, FastAPI chạy send và ghi tên khách.|The handler queues work and returns 202. After the body FastAPI runs send and records the name.",
 "Bạn chỉ trả queued. Nghĩa sẽ không gửi lời nhắc nào.|You only return queued. Nghia sends no reminder.~Bạn chép tên mẫu. Người khác nhận nhầm thư.|You copy the sample name. The wrong customer gets the mail.",{sample:"POST /send/An",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử POST /send/An để thấy 202 và queued là An.|Save main.py, run fastapi dev, open /docs and try POST /send/An for 202 and queued An."}],
 ["Hai việc sau quầy|Two follow-ups","Linh nhận khách vào phòng khám. Chị cần ghi tên rồi mới ghi việc in phiếu, theo đúng thứ tự.|Linh admits clinic visitors. The name must be logged before the print job.",
 "POST /visit/{name} trả 200 {accepted:true}.|POST /visit/{name} returns 200 {accepted:true}.~Đăng ký hai tác vụ nền send(name), send('print') theo thứ tự.|Schedule send(name) then send('print') as background tasks.",
 base+`@app.post("/visit/{name}")
def visit(name:str,tasks:BackgroundTasks):
    tasks.add_task(send,name)
    tasks.add_task(send,"print")
    return {"accepted":True}
`,
 [post("/visit/A",{accepted:true}),["log",["A","print"],'client.post("/visit/A")'],["[log,caller.now()-t==4]",[["B","print"],true],"t=caller.now()\nclient.post('/visit/B')"]],
 [["tasks.add_task(send,name)","pass"],["tasks.add_task(send,\"print\")","pass"],["tasks.add_task(send,name)","tasks.add_task(send,name=name)"]],
 "FastAPI gửi xác nhận rồi chạy lần lượt hai tác vụ. Mỗi việc mất hai giây giả lập.|FastAPI sends confirmation and then runs tasks in order. Each takes two simulated seconds.",
 "Bạn bỏ bước ghi tên vì chỉ quan tâm phiếu. Linh không biết phiếu của ai.|You omit the name. Linh cannot match the slip.~Bạn bỏ việc in vì đã xác nhận. Khách không có phiếu.|You skip printing. The visitor has no slip."],
 ["Việc thứ hai|Second task","Vũ gửi tin cho khách rồi ghi sổ. Khi gửi hỏng, sổ cũng thiếu dòng nên anh cần tách lỗi.|Vu sends a message and logs it. A failed send also loses the log entry.",
 "POST /notify/{name} trả 200 {accepted:true}.|POST /notify/{name} returns 200 {accepted:true}.~Chạy deliver rồi ghi done trong nền. Nếu deliver ném ValueError, ghi failed trước done.|Run deliver then log done in the background. On ValueError log failed before done.",
 base+`def deliver(name):
    if name=="bad":raise ValueError("offline")
    log.append(name)
def safe(name):
    try:deliver(name)
    except ValueError:log.append("failed")
@app.post("/notify/{name}")
def notify(name:str,tasks:BackgroundTasks):
    tasks.add_task(safe,name)
    tasks.add_task(log.append,"done")
    return {"accepted":True}
`,
 [post("/notify/ok",{accepted:true}),["log",["failed","done"],'client.post("/notify/bad")'],["log",["ok","done"],'client.post("/notify/ok")']],
 [["tasks.add_task(safe,name)","tasks.add_task(deliver,name)"],["log.append(\"failed\")","pass"],["try:deliver(name)","try:\n        deliver(name)"]],
 "Tác vụ đầu bắt lỗi gửi và ghi failed. Tác vụ sau vẫn ghi done vì lỗi đã được xử lý.|The first task catches failure and logs failed. The next task can still log done.",
 "Bạn để lỗi thoát khỏi tác vụ. Vũ mất cả dòng done.|You let the error escape. Vu loses the done record.~Bạn bỏ qua lỗi vì khách đã nhận 200. Nhân viên không biết thư hỏng.|You silence the error. Staff never learn about the failure."] ]));
