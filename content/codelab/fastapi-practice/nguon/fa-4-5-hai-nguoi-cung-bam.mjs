import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE seats(id INTEGER PRIMARY KEY, free INTEGER CHECK(free>=0), version INTEGER)","INSERT INTO seats VALUES (1,1,1),(2,2,1)");
const code=`@app.post("/book/{n}")
def book(n:int,version:int):
    with engine.begin() as c:
        result=c.execute(text("UPDATE seats SET free=free-1, version=version+1 WHERE id=:n AND version=:v AND free>0"),{"n":n,"v":version})
        if result.rowcount!=1:raise HTTPException(409,"conflict")
    return {"version":version+1}
`;
const tests=[post("/book/1?version=1",{version:2}),error("POST /book/1?version=1",409,"conflict",'client.post("/book/1?version=1")'),error("POST /book/2?version=1",409,"conflict",'client.post("/book/2?version=1")'),post("/book/2?version=2",{version:3},'client.post("/book/2?version=1")')];
const first=`@app.post("/take/{n}")
def take(n:int):
    with engine.begin() as c:
        r=c.execute(text("UPDATE seats SET free=free-1 WHERE id=:n AND free>0"),{"n":n})
        if r.rowcount!=1:raise HTTPException(409,"full")
    return {"taken":True}
`;
export default lesson('fa-4-5-hai-nguoi-cung-bam', '4.5 Conditional writes', [

 q("Chỗ cuối|Last seat","Dũng nhận đặt chỗ cho tàu. Hai khách cùng thấy còn một ghế và cùng bấm.|Dung books ferry seats. Two passengers see one seat and both press reserve.",
 "Đọc điều kiện UPDATE rồi ghi mã HTTP từng lượt.|Read the UPDATE condition and record the HTTP status.",
 base+first,[["client.post('/take/1').status_code",200],["client.post('/take/1').status_code",409,"client.post('/take/1')"],["client.post('/take/3').status_code",409]],null,
 "Hàng nào còn chỗ?|Which row has space?~Số dòng được sửa cho biết gì?|What does the row count tell you?",
 "Lần đầu sửa một dòng nên nhận 200. Lần sau hết chỗ, còn mã 3 không tồn tại nên cả hai nhận 409.|The first update affects one row and gets 200. The second finds no space and ID 3 is missing, so both get 409.",
 "Bạn nghĩ lệnh SQL chạy xong là đã đặt. Dũng cần biết số dòng sửa.|You assume SQL success means reservation. Dung needs the row count.~Bạn tưởng thiếu mã luôn trả 404. Hàm này dùng 409.|You expect 404 for missing rows. This handler uses 409.",
 "Đọc điều kiện và số dòng cùng nhau.|Read the condition and row count together.",{sample:"POST /take/1"}),
 q("Vé lên đài|Tower admission","Khánh bán vé lên đài quan sát. Hai máy bán vé cần chia đúng số chỗ còn lại.|Khanh sells tower tickets. Two kiosks must share the last places.",
 "POST /take/{n} nhận mã nguyên. Chỉ trừ một chỗ nếu còn, trả 200 {taken:true}.|POST /take/{n} takes an integer ID. Decrement only when available and return 200 {taken:true}.~Không sửa được dòng nào thì trả 409 detail full.|Return 409 detail full if no row changes.",
 base+first,[post("/take/1",{taken:true}),error("POST /take/1",409,"full",'client.post("/take/1")'),post("/take/2",{taken:true},'client.post("/take/2")'),error("POST /take/3",409,"full")],
 [["free>0","free>=0"],["r.rowcount!=1","False"],["r.rowcount!=1","not r.rowcount"]],
 "Hãy đặt phép kiểm trong câu ghi.|Put the condition in the write.~Khi còn 0, câu UPDATE sửa mấy dòng?|How many rows change at zero?",
 "Câu ghi chỉ khớp nếu còn chỗ. Hàm kiểm số dòng rồi mới báo thành công.|The write matches available rows only. The handler checks row count before success.",
 "Bạn nhận cả số 0 vì nghĩ còn hợp lệ. Khánh sẽ gặp lỗi ràng buộc.|You allow zero. Khanh hits a constraint error.~Bạn bỏ qua rowcount. Một khách có thể nhận vé ảo.|You skip rowcount. A visitor may get a phantom ticket.",
 "Dùng CHECK làm lớp bảo vệ cuối.|Use CHECK as a final guard."),
 q("Phiếu đặt trước|Reservation version","Loan mở phiếu đặt chỗ trên hai máy. Khi một máy đã lưu, máy kia vẫn cầm bản cũ.|Loan opens a reservation on two devices. The second device may hold a stale version.",
 "POST /book/{n}?version=1 nhận n và version nguyên. Trừ một chỗ và tăng version nếu bản còn đúng và còn chỗ.|POST /book/{n}?version=1 takes integer n and version. Decrement and increment version only for a current row with space.~Trả 200 {version} mới hoặc 409 detail conflict.|Return 200 with new {version} or 409 detail conflict.",
 base+code,tests,
 [["AND version=:v",""],["version=version+1","version=version"],["result.rowcount!=1","result.rowcount==0"]],
 "Hãy so bản người dùng đã đọc với bản trong bảng.|Compare the read version to the stored one.~Kiểm version ở cùng câu UPDATE.|Check version in the same UPDATE.",
 "UPDATE kiểm số phiên bản và chỗ trống trong một câu. Khi sửa thành công, nó tăng version để người giữ bản cũ phải đọc lại.|UPDATE checks version and capacity together. A successful write increments the version and makes stale clients reload.",
 "Bạn chỉ kiểm chỗ trống. Máy thứ hai của Loan vẫn ghi đè bản cũ.|You check only capacity. Loan's second device still writes stale data.~Bạn quên tăng version. Lần sửa sau không thấy thay đổi.|You forget to increment version. The next write misses the change.",
 "Khóa lạc quan phát hiện thay đổi mà không giữ khóa khi người dùng suy nghĩ.|Optimistic locking detects edits without holding a lock while users decide."),
 q("Hai nút bấm|Two buttons","Đạt trực phòng vé. Hai khách đặt cùng một phiên bản và đều được báo thành công.|Dat runs a ticket desk. Two visitors submit the same version and both see success.",
 "Sửa POST /book/{n} nhận query version nguyên. Ghi có điều kiện theo mã, phiên bản và số chỗ.|Fix POST /book/{n} with integer version. Match ID, version and available space.~Trả 200 {version} tăng một hoặc 409 detail conflict.|Return 200 with incremented {version} or 409 detail conflict.",
 base+code,[...tests,["[r.status_code for r in client.together(('POST','/book/2?version=1'),('POST','/book/2?version=1'))]",[200,409]]],
 [["result.rowcount!=1","False"],["AND version=:v",""],["result.rowcount!=1","not result.rowcount"]],
 "Câu ghi không khớp vẫn có thể chạy xong.|A write can finish without matching a row.~Hãy đọc số dòng sau UPDATE.|Inspect the affected rows.",
 "Hai yêu cầu cùng gửi version 1. Lần đầu tăng lên 2 và lần còn lại không sửa được dòng nào.|Both send version 1. The winner increments it to 2 and the other changes no rows.",
 "Bạn bỏ qua số dòng vì không có ngoại lệ. Đạt sẽ phát hai vé cho một lượt ghi.|You ignore row count when there is no exception. Dat issues two tickets for one write.~Bạn bỏ điều kiện version. Khách cầm bản cũ vẫn ghi được.|You omit the version condition. Stale clients still write.",
 "Together mô phỏng hai lượt trên một vòng lặp. Hãy đo tranh chấp thật bằng nhiều kết nối PostgreSQL.|Together simulates two calls on one loop. Test real contention with multiple PostgreSQL connections.",{fix:true}),
]);
