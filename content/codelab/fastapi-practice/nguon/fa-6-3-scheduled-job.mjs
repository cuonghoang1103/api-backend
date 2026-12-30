import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import asyncio
import lab_clock as caller
runs=set()
log=[]
async def tick(seconds):
    await asyncio.sleep(seconds)
    return int(caller.now())
`;
const once=base+`@app.post("/run/{day}")
def run(day:int):
    if day not in runs:
        runs.add(day)
        log.append(day)
    return {"count":len(log)}
`;
const calls=[post("/run/1",{count:1}),post("/run/1",{count:1},'client.post("/run/1")'),post("/run/2",{count:2},'client.post("/run/1")')];
export default lesson('fa-6-3-scheduled-job', '6.3 Scheduling', pack('job', 
 {hints:"Lần chạy nào có cùng khóa?|Which runs share a key?~Tách lúc đến hạn khỏi việc đã làm.|Separate due time from completion.",tip:"Nhiều tiến trình cần một dấu chung trong bảng có khóa duy nhất.|Multiple workers need a shared unique record."},[
 ["Ba đồng hồ|Three clocks","Loan chạy ba bản ứng dụng nhắc lịch. Mỗi bản có đồng hồ riêng nên khách nhận nhiều thư.|Loan runs three reminder processes. Each has its own timer, so customers get duplicate mail.",
 "Đọc số thư sau từng nhóm gọi.|Record the count after each group.",
 base+`@app.post("/tick/{workers}")
def fire(workers:int):
    for _ in range(workers):log.append("mail")
    return len(log)
`,
 [1,2,3].map(n=>["client.post('/tick/"+n+"').json()",n]),null,
 "Một tiến trình ghi một thư. Hai và ba tiến trình ghi lần lượt hai và ba thư.|One worker writes one mail. Two and three workers write two and three.",
 "Bạn tưởng có một đồng hồ chung. Loan nhận thư lặp.|You assume one shared timer. Loan gets duplicates.~Bạn cộng dồn mọi nhóm. Mỗi nhóm bắt đầu lại.|You add across groups. Each group starts fresh.",{sample:"POST /tick/1"}],
 ["Lời nhắc mỗi ngày|Daily reminder","Tâm nhắc lịch giao hàng theo ngày. Chị muốn chạy lại lệnh mà khách không nhận thêm thư.|Tam sends daily reminders. Retrying must not send another message.",
 "POST /run/{day} nhận ngày nguyên. Ghi day vào log một lần mỗi ngày và trả 200 {count} tổng số thư.|POST /run/{day} takes an integer day. Log it once per day and return 200 {count} for total messages.",
 once,calls,
 [["if day not in runs:","if True:"],["runs.add(day)","pass"],["if day not in runs:","if day not in log:"]],
 "Hàm xem dấu ngày trước khi ghi. Lần chạy lại giữ nguyên số thư.|The handler checks the day before writing. Repeats keep the count unchanged.",
 "Bạn ghi mỗi lần chạy vì tưởng lịch chỉ reo một lần. Tâm gửi trùng.|You log every run. Tam sends duplicates.~Bạn quên lưu dấu. Lượt sau không biết đã gửi.|You forget the marker. Later calls cannot tell."],
 ["Đèn bật đúng giờ|Lights on time","Dân hẹn bật đèn sân khấu. Người quản lý muốn biết đèn đã sáng chưa sau một khoảng chờ.|Dan schedules stage lights. The manager needs to know if the lights are on after a delay.",
 "GET /light?wait=3 chờ wait giây nguyên không âm trên đồng hồ giả. Trả 200 {on} true từ giây thứ 3 tính từ lúc nạp app.|GET /light?wait=3 waits a nonnegative integer number of simulated seconds. Return 200 {on} true from second 3 after startup.",
 base+`start=caller.now()
@app.get("/light")
async def light(wait:int):
    await tick(wait)
    return {"on":caller.now()-start>=3}
`,
 [get("/light?wait=2",{on:false}),get("/light?wait=3",{on:true}),get("/light?wait=1",{on:true},'client.get("/light?wait=2")')],
 [[">=3",">3"],["caller.now()-start","wait"],["await tick(wait)","await asyncio.sleep(wait)"]],
 "Tick làm đồng hồ giả tiến lên. Hàm so tổng thời gian từ lúc nạp với mốc bật đèn.|Tick advances simulated time. The handler compares elapsed time since startup to the switch point.",
 "Bạn dùng dấu lớn hơn. Dân thấy đèn tắt đúng giờ bật.|You exclude the boundary. Dan sees darkness at the deadline.~Bạn chỉ nhìn lượt chờ cuối. Hai lượt liên tiếp bị tính sai.|You count only the latest wait. Consecutive calls fail.",{hints:"Mốc bắt đầu đặt ở đâu?|Where is the start time?~Đừng đặt lại giờ khi có lượt mới.|Keep the original start time."}],
 ["Chạy bù|Catch-up run","Hùng chạy lại lịch thu phí sau giờ bảo trì. Hai lượt trùng ngày không được tạo thêm dòng.|Hung reruns fee collection after maintenance. Duplicate dates must not add rows.",
 "POST /run/{day} ghi ngày vào log đúng một lần. Trả 200 {count} tổng số ngày đã ghi.|POST /run/{day} records each integer day once. Return 200 {count} for all recorded days.",
 once,[...calls,["log",[1,2],"client.post('/run/1')\nclient.post('/run/1')\nclient.post('/run/2')"]],
 [["if day not in runs:","if True:"],["runs.add(day)","runs.clear()"],["len(log)","len(runs)"]],
 "Khi ngày đã có, hàm bỏ qua bước ghi. Ngày khác vẫn được xử lý.|An existing day skips the write. A different day still runs.",
 "Bạn chạy lại toàn bộ vì sợ bỏ sót. Hùng thu phí hai lần.|You rerun everything. Hung charges twice.~Bạn xóa dấu mỗi lượt. Ngày cũ lại được ghi.|You clear markers. Old dates run again."] ]));
