import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import asyncio
import lab_clock as caller
log=[]
async def deliver(n):
    log.append(n)
    return n>=3
`;
const retry=base+`@app.post("/send")
async def send():
    start=caller.now()
    for n in range(1,4):
        if await deliver(n):return {"sent":True,"seconds":int(caller.now()-start)}
        if n<3:await asyncio.sleep(2**n)
    return {"sent":False,"seconds":int(caller.now()-start)}
`;
const tests=[post("/send",{sent:true,seconds:6}),["[reply(client.post('/send')),log]",[[200,{sent:false,seconds:6}],[1,2,3]],"async def deliver(n):\n    log.append(n)\n    return False"],post("/send",{sent:true,seconds:0},"async def deliver(n):return True")];
export default lesson('fa-6-4-xu-ly-loi-job', '6.4 Retries', pack('job', 
 {hints:"Thử đếm số lần gọi trước khi tính thời gian.|Count calls before calculating delays.~Lần cuối còn cần đợi không?|Does the final attempt need a wait?",tip:"Ghi số lần thử trước khi gọi đối tác để nhận ra việc làm chết worker.|Record attempts before calling a partner to detect crashing jobs."},[
 ["Ba lượt gọi|Three attempts","Khánh gửi bản tin cho cửa hàng. Máy đích thường bận hai lượt đầu nên anh cần dự tính thời gian chờ.|Khanh sends notices to a shop. The receiver often fails twice, so he needs to estimate delays.",
 "Đọc các lần thử rồi ghi số giây chờ.|Trace the attempts and record elapsed seconds.",retry,
 [["client.post('/send').json()['seconds']",6],["client.post('/send').json()['seconds']",0,"async def deliver(n):return True"],["client.post('/send').json()['seconds']",2,"async def deliver(n):return n==2"]],null,
 "Lượt đầu chờ 2 rồi 4 giây nên mất 6. Nếu thành công ngay thì mất 0, còn thành công lần hai chỉ mất 2.|The first case waits 2 then 4 seconds. Immediate success takes 0 and second-attempt success takes 2.",
 "Bạn cộng cả lần cuối. Khánh không cần đợi sau thành công.|You count a final delay. Khanh needs no wait after success.~Bạn tính mỗi lần đều hai giây. Khoảng nghỉ tăng dần.|You assume fixed delays. They grow.",{sample:"POST /send"}],
 ["Lỗi địa chỉ|Address failure","Thoa gửi thư cho khách. Khi địa chỉ sai, chị cần dừng ngay để không làm nghẽn hàng đợi.|Thoa sends mail. A bad address should stop immediately so other jobs can proceed.",
 "POST /mail/{kind} nhận ok, bad hoặc busy. Trả 200 {state} lần lượt là sent, dead hoặc retry.|POST /mail/{kind} accepts ok, bad or busy. Return 200 {state} as sent, dead or retry.~Ghi trạng thái vào log một lần.|Log the state once.",
 base+`@app.post("/mail/{kind}")
def mail(kind:str):
    state={"bad":"dead","ok":"sent","busy":"retry"}[kind]
    log.append(state)
    return {"state":state}
`,
 [post("/mail/ok",{state:"sent"}),post("/mail/bad",{state:"dead"}),post("/mail/busy",{state:"retry"}),["log",["dead"],'client.post("/mail/bad")']],
 [["\"bad\":\"dead\"","\"bad\":\"retry\""],["log.append(state)","pass"],["return {\"state\":state}","return dict(state=state)"]],
 "Hàm phân loại lỗi trước khi ghi trạng thái. Địa chỉ sai chuyển sang dead để nhân viên xử lý.|The handler classifies before logging. Bad addresses become dead jobs for staff review.",
 "Bạn thử lại mọi lỗi. Thoa sẽ gửi mãi tới địa chỉ sai.|You retry everything. Thoa keeps sending to a bad address.~Bạn chỉ trả trạng thái cho khách. Nhân viên thiếu nhật ký.|You only return state. Staff lose the log."],
 ["Máy nhận bận|Busy receiver","Sơn gửi thông báo cho máy nhận thỉnh thoảng quá tải. Anh cần thử lại có giới hạn thay vì gọi dồn.|Son sends notices to an overloaded receiver. He needs bounded retries with spacing.",
 "POST /send gọi deliver(n) từ 1 đến tối đa 3. Nghỉ 2 rồi 4 giây giữa các lần thất bại.|POST /send calls deliver(n) from 1 to at most 3. Wait 2 then 4 seconds between failures.~Trả 200 {sent,seconds} ngay khi thành công hoặc hết lượt.|Return 200 {sent,seconds} on success or exhaustion.",
 retry,tests,[["range(1,4)","range(1,3)"],["2**n","2"],["2**n","1<<n"]],
 "Hàm thử rồi dừng ngay khi nhận True. Khi thất bại còn lượt, nó chờ theo cấp số nhân.|The handler stops on True. It waits exponentially before another attempt.",
 "Bạn đếm từ 1 nhưng dừng trước 3. Sơn mất lần thử cuối.|You stop before 3. Son loses the last attempt.~Bạn dùng khoảng nghỉ cố định. Máy đang bận nhận thêm tải quá sớm.|You use fixed waits. The busy receiver gets more work too soon."],
 ["Lần nghỉ thừa|Extra delay","Giang nhận báo cáo lỗi chuyển tin. Sau lần thử cuối, màn hình vẫn đợi thêm tám giây mới hiện trạng thái.|Giang reviews delivery failures. The screen waits eight extra seconds after the last attempt.",
 "Sửa POST /send để thử tối đa ba lần, nghỉ 2 rồi 4 giây giữa các lượt. Trả 200 {sent,seconds} ngay khi xong.|Fix POST /send to try at most three times with waits of 2 and 4 seconds between attempts. Return 200 {sent,seconds} immediately on completion.",
 retry,tests,[["if n<3:","if True:"],["range(1,4)","range(1,5)"],["if n<3:","if n!=3:"]],
 "Bộ đếm biết còn lần thử nào không. Sau lượt cuối, hàm trả trạng thái mà không ngủ thêm.|The counter determines whether another attempt remains. The final result returns without another sleep.",
 "Bạn đặt sleep sau mọi lần hỏng. Giang phải chờ cả khi đã hết lượt.|You sleep after all failures. Giang waits after exhaustion.~Bạn tăng trần để tránh lỗi. Lệnh có thể làm quá nhiều việc.|You increase the cap. The command may do excess work."] ]));
