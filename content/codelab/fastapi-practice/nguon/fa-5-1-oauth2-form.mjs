import { lesson, make, error, action } from './_short.mjs';
const q=make('auth');
const base=`import hashlib,hmac,secrets
from pydantic import BaseModel
class Login(BaseModel):
    user:str
    password:str
def digest(value):
    return hashlib.scrypt(value.encode(),salt=b"sample",n=1024,r=8,p=1)
users={"An":digest("tea")}
dummy=digest("nothing")
log=[]
`;
const login=base+`@app.post("/login")
def login(form:Login):
    known=users.get(form.user,dummy)
    ok=hmac.compare_digest(digest(form.password),known)
    if not ok or form.user not in users:
        raise HTTPException(401,"invalid")
    log.append(form.user)
    return {"ok":True}
`;
const good='POST /login {"user":"An","password":"tea"}';
const bad='POST /login {"user":"An","password":"x"}';
const unknown='POST /login {"user":"B","password":"nothing"}';
const calls=[[good,[200,{ok:true}]],error(bad,401,"invalid"),error(unknown,401,"invalid")];
const observe=`from types import SimpleNamespace
seen=[]
real=hmac.compare_digest
def compare(left,right):
    seen.append(len(left))
    return real(left,right)
hmac=SimpleNamespace(compare_digest=compare)
client.post("/login",json={"user":"B","password":"x"})`;
export default lesson('fa-5-1-oauth2-form', '5.1 Login', [

 q("Ba lượt ở quầy|Three attempts","An thử màn hình đăng nhập của quầy trà. Chị muốn biết máy trả gì khi tài khoản hoặc mật khẩu sai.|An tests the tea counter login. She needs to know what the screen shows for unknown users and bad passwords.",
 "Lần theo phép so sánh và ghi mã HTTP từng lượt.|Trace the comparison and record each HTTP status.",
 login,[good,bad,unknown].map((x,i)=>[action(x).slice(6,-1)+".status_code",i?401:200]),null,
 "Tài khoản lạ được so với gì?|What is an unknown user compared with?~Điều kiện nào vẫn chặn mật khẩu trùng mẫu giả?|What blocks a match with the dummy record?",
 "An nhập đúng thì nhận 200. Mật khẩu sai và tài khoản lạ đều nhận 401 dù lần cuối khớp mẫu giả.|An gets 200. A bad password and unknown user both get 401 even when the dummy matches.",
 "Bạn đoán tài khoản lạ nhận 404. Quầy trả cùng lỗi để giữ kín danh sách.|You expect 404 for unknown users. The desk keeps both failures alike.~Bạn chỉ nhìn kết quả so sánh. Bản giả không phải tài khoản.|You trust the comparison alone. The dummy is not an account.",
 "Mẫu giả giúp hai nhánh cùng làm phép băm.|A dummy record keeps hashing work similar.",{sample:good}),
 q("Dấu vân tay vé|Ticket fingerprints","Lợi lưu vé ra vào kho. Anh cần kiểm được vé mà không để lộ bản gốc trong bảng.|Loi stores entry passes. He needs to compare fingerprints without keeping raw passes.",
 "POST /check nhận JSON {user,password}, dùng password làm vé thử. Trả 200 {ok:true} nếu khớp vé của An, ngược lại 401 detail invalid.|POST /check reads {user,password}, using password as a test pass. Return 200 {ok:true} for An's pass or 401 detail invalid.~So dấu SHA-256 bằng compare_digest.|Compare SHA-256 fingerprints with compare_digest.",
 base+`tickets={"An":hashlib.sha256(b"tea").digest()}
@app.post("/check")
def check(form:Login):
    fingerprint=hashlib.sha256(form.password.encode()).digest()
    if not hmac.compare_digest(fingerprint,tickets.get(form.user,b"")):
        raise HTTPException(401,"invalid")
    return {"ok":True}
`,
 [...calls.map(([x,v])=>[x.replace("/login","/check"),v]),error('POST /check {"user":"B","password":"tea"}',401,"invalid")],
 [["tickets.get(form.user,b\"\")","tickets[\"An\"]"],["form.password.encode()","b\"tea\""],["return {\"ok\":True}","return dict(ok=True)"]],
 "Vé và dấu vé khác nhau thế nào?|How does a pass differ from its fingerprint?~Hãy so hai chuỗi byte cùng dạng.|Compare bytes in the same format.",
 "Hàm băm vé rồi so dấu với bản lưu. Vé lạ nhận cùng lỗi như vé sai.|The handler hashes the pass and compares fingerprints. Unknown and wrong passes give the same error.",
 "Bạn lấy cố định vé của An. Lợi sẽ nhận nhầm người dùng.|You always use An's pass. Loi admits the wrong user.~Bạn băm mẫu cố định. Vé sai vẫn qua.|You hash a constant. Bad passes still work.",
 "Vé ngẫu nhiên có độ khó đoán cao. Mật khẩu cần hàm băm chậm.|Random tokens have high entropy. Passwords need slow hashing."),
 q("Cửa kho trà|Tea warehouse","Mến nhận bàn giao kho trà. Chị cần kiểm mật khẩu mà vẫn giữ kín tài khoản nào có thật.|Men takes over a tea warehouse. Login must not reveal which accounts exist.",
 "POST /login nhận JSON {user,password}. Dùng digest và compare_digest, kể cả khi người dùng lạ.|POST /login reads {user,password}. Use digest and compare_digest even for unknown users.~Thành công trả 200 {ok:true} và ghi tên vào log. Các lỗi đều trả 401 detail invalid.|Return 200 {ok:true} and log the name on success. All failures get 401 detail invalid.",
 login,[...calls,["[client.post('/login',json={'user':'An','password':'tea'}).status_code,log]",[200,["An"]]],["seen",[64],observe]],
 [["or form.user not in users",""],["log.append(form.user)","log.append(form.password)"],["users.get(form.user,dummy)","users.get(form.user) or dummy"]],
 "Tài khoản thiếu có đi qua phép băm không?|Does an unknown account go through hashing?~Kiểm cả phép so lẫn sự tồn tại.|Check both the match and the account.",
 "Digest dùng scrypt để băm chậm. Hàm so dấu rồi kiểm tài khoản trước khi ghi tên.|Digest uses slow scrypt hashing. The handler compares digests and checks membership before logging.",
 "Bạn tin mẫu giả khớp là đủ. Mến có thể nhận người lạ.|You trust a dummy match. Men could admit a stranger.~Bạn ghi mật khẩu để dò lỗi. Nhật ký sẽ chứa bí mật.|You log passwords for debugging. The log exposes secrets.",
 "Mẫu dùng tham số nhỏ để chạy nhanh. Hệ thống thật cần salt riêng và cấu hình băm phù hợp.|This fixture uses low cost. Real accounts need individual salts and suitable parameters."),
 q("Quầy vé đêm|Night desk","Tú trực quầy vé đêm. Máy cho phép thử mật khẩu liên tục nên chị cần chặn lượt thứ ba.|Tu runs a night ticket desk. She wants to stop repeated login attempts at the third try.",
 "POST /login nhận {user,password}, mỗi tên tối đa hai lần sai liên tiếp. Lượt sau nhận 429 detail slow.|POST /login reads {user,password}. After two consecutive failures per name return 429 detail slow.~Sai trả 401 detail invalid, đúng trả 200 {ok:true} và xóa bộ đếm.|Failures get 401 detail invalid. Success returns 200 {ok:true} and resets the count.",
 login.replace("@app.post","attempts={}\n@app.post").replace("    known=",`    if attempts.get(form.user,0)>=2:raise HTTPException(429,"slow")
    known=`).replace("        raise HTTPException(401",`        attempts[form.user]=attempts.get(form.user,0)+1
        raise HTTPException(401`).replace("    log.append","    attempts.pop(form.user,None)\n    log.append"),
 [...calls,error(bad,429,"slow",'for _ in range(2): client.post("/login",json={"user":"An","password":"x"})'),[good,[200,{ok:true}],'client.post("/login",json={"user":"An","password":"x"})']],
 [[">=2",">2"],["attempts.get(form.user,0)+1","0"],["attempts.pop(form.user,None)","attempts[form.user]=0"]],
 "Đếm lần thất bại ở đâu?|Where are failures counted?~Kiểm trước khi băm lần thứ ba.|Check before the third hash.",
 "Hàm kiểm số lần sai rồi mới băm. Nếu đúng, nó đưa bộ đếm về 0.|The handler checks failures before hashing. Success resets the count.",
 "Bạn đợi vượt hai lần mới chặn. Tú vẫn nhận lượt thứ ba.|You wait until more than two failures. Tu still accepts the third try.~Bạn xóa bộ đếm khi sai. Giới hạn mất tác dụng.|You reset on failure. The limit never works.",
 "Dịch vụ thật cần thời hạn khóa và bộ đếm dùng chung.|A real service needs an expiry and shared counters.",{fix:true}),
]);
