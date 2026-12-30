import { lesson,pack,get,error,groups } from './_pack.mjs';
const base=`import hmac,hashlib,secrets
from pydantic import BaseModel,ConfigDict
from fastapi import Header
class Login(BaseModel):
    user:str
    password:str
def digest(x):return hashlib.scrypt(x.encode(),salt=b"sample",n=1024,r=8,p=1)
users={"An":digest("tea")}
dummy=digest("dummy")
tokens={}
log=[]
`;
const good='POST /login {"user":"An","password":"tea"}';
const bad='POST /login {"user":"An","password":"x"}';
const issue='key=client.post("/login",json={"user":"An","password":"tea"}).json()["token"]';
const see='reply(client.get("/me",headers={"X-Token":key}))';
const base2=`from pydantic import BaseModel,ConfigDict
class Edit(BaseModel):
    model_config=ConfigDict(extra="forbid")
    title:str
rows={1:{"owner":"A","title":"Sun","cost":3},2:{"owner":"B","title":"Rain","cost":5}}
def find(n,user):
    if user not in ("A","B","C"):raise HTTPException(401,"unknown")
    if n not in rows or rows[n]["owner"]!=user:raise HTTPException(404,"missing")
    return rows[n]
`;
export default lesson('fa-5-6-lab', '5.6 Lab: permissions', pack('auth', 
 {hints:"Theo dõi dữ liệu qua từng lớp kiểm.|Trace the data through each check.~Lượt từ chối có thay đổi kho không?|Does refusal change stored data?",tip:"Thử cả tình huống hợp lệ và sai quyền trên cùng tài nguyên.|Try allowed and denied cases for the same resource."},[
 ["Quầy cho thuê|Rental counter","Tâm đăng nhập quầy cho thuê rồi rời ca. Chị muốn vé hết hạn hoặc đã thu hồi không còn mở được hồ sơ.|Tam signs into a rental desk. Expired and revoked passes must stop opening profiles.",
 "POST /login nhận {user,password}. Kiểm digest bằng compare_digest, cả tài khoản lạ dùng dummy. Sai trả 401 detail invalid.|POST /login takes {user,password}. Compare digests with compare_digest, using dummy for unknown users. Failures get 401 detail invalid.~Trả 200 {token} ngẫu nhiên, hạn clock()+5. Chỉ ghi tên vào log.|Return 200 with a random {token} expiring at clock()+5. Log only the name.~GET /me và POST /logout đọc X-Token. Thẻ thiếu, lạ, hết hạn hoặc thu hồi nhận 401 detail invalid.|GET /me and POST /logout read X-Token. Missing, unknown, expired or revoked passes get 401 detail invalid.~Me trả 200 {user}. Logout xóa vé, trả 200 {closed:true}.|Me returns 200 {user}. Logout removes the pass and returns 200 {closed:true}.",
 base+`import lab_clock as caller
from fastapi import Depends
def clock():return caller.now()
@app.post("/login")
def login(form:Login,now=Depends(clock)):
    ok=hmac.compare_digest(digest(form.password),users.get(form.user,dummy))
    if not ok or form.user not in users:raise HTTPException(401,"invalid")
    key=secrets.token_hex(16)
    tokens[key]=(form.user,now+5)
    log.append(form.user)
    return {"token":key}
def verify(x_token:str|None=Header(None),now=Depends(clock)):
    if x_token not in tokens or now>=tokens[x_token][1]:raise HTTPException(401,"invalid")
    return x_token
@app.get("/me")
def me(key=Depends(verify)):
    return {"user":tokens[key][0]}
@app.post("/logout")
def logout(key=Depends(verify)):
    del tokens[key]
    return {"closed":True}
`,
 [error("GET /me",401,"invalid"),[see,[200,{user:"An"}],issue],["client.post('/login',json={'user':'An','password':'tea'}).status_code",200],["log",["An"],issue],["[client.post('/logout',headers={'X-Token':key}).status_code,"+see+"]",[200,[401,{detail:"invalid"}]],issue],error(bad,401,"invalid"),error('POST /login {"user":"B","password":"dummy"}',401,"invalid"),[see,[401,{detail:"invalid"}],"app.dependency_overrides[clock]=lambda:0\n"+issue+"\napp.dependency_overrides[clock]=lambda:5"]],
 [["del tokens[key]","pass"],["now>=tokens[x_token][1]","False"],["secrets.token_hex(16)","secrets.token_urlsafe(16)"]],
 "Login xác minh mật khẩu trước khi cấp vé. Me và logout dùng cùng phép kiểm hạn, rồi logout xóa vé khỏi bảng.|Login verifies the password before issuing a token. Both protected routes check expiry, then logout removes the token.",
 "Bạn chỉ trả closed vì nghĩ máy khách tự xóa vé. Tâm vẫn mở được hồ sơ bằng vé cũ.|You rely on client cleanup. Tam can still use the old token.~Bạn bỏ kiểm hạn. Vé hết giờ vẫn hoạt động.|You omit expiry. Old tokens remain usable.",{groups:groups(2,3,3),sample:good,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gửi POST /login với user An và password tea để thấy 200 cùng token.|Save main.py, run fastapi dev, open /docs and POST /login with An and tea for 200 and a token."}],
 ["Kho tranh riêng|Private gallery","Cầm phân quyền cho kho tranh. Khách chỉ được xem tên tranh của mình, còn thợ chỉnh tranh cần sửa tên mà không đổi giá vốn.|Cam manages a gallery. Owners see their own titles. Editors may change titles but not costs.",
 "GET /art/{n}?user=A trả 200 {title} cho đúng chủ. Người lạ nhận 401 detail unknown, sai chủ hoặc thiếu mã nhận 404 detail missing.|GET /art/{n}?user=A returns 200 {title} for the owner. Unknown users get 401 detail unknown. Missing or foreign art gets 404 detail missing.~PATCH cùng đường chỉ cho A sửa tranh của mình. B nhận 403 detail denied khi sửa tranh của B.|PATCH on the same path allows only A to edit owned art. B gets 403 detail denied on B's own art.~Chỉ nhận JSON {title} dạng chữ, trường thừa nhận 422. Trả 200 {title} mới.|Accept only string {title}, reject extras with 422. Return 200 with new {title}.",
 base2+`@app.get("/art/{n}")
def art(n:int,user:str):
    return {"title":find(n,user)["title"]}
@app.patch("/art/{n}")
def edit(n:int,user:str,form:Edit):
    row=find(n,user)
    if user!="A":raise HTTPException(403,"denied")
    row["title"]=form.title
    return {"title":row["title"]}
`,
 [get("/art/1?user=A",{title:"Sun"}),get("/art/2?user=B",{title:"Rain"}),["PATCH /art/1?user=A {\"title\":\"New\"}",[200,{title:"New"}]],get("/art/1?user=A",{title:"New"},"client.patch('/art/1?user=A',json={'title':'New'})"),["client.patch('/art/1?user=A',json={'title':'New','cost':0}).status_code",422],error("GET /art/1?user=X",401,"unknown"),error("GET /art/2?user=A",404,"missing"),error('PATCH /art/2?user=B {"title":"New"}',403,"denied")],
 [["if user!=\"A\"","if False"],[" or rows[n][\"owner\"]!=user",""],["row[\"title\"]=form.title","row.update(form.model_dump())"]],
 "Find kiểm danh tính và chủ sở hữu. Edit kiểm quyền sửa trước khi cập nhật đúng một trường.|Find checks identity and ownership. Edit verifies permission before changing a single field.",
 "Bạn nghĩ chủ tranh luôn được sửa. Cầm còn giới hạn theo vai.|You assume every owner can edit. Cam limits edits by role.~Bạn chỉ kiểm danh tính. Khách sẽ xem được tranh người khác.|You check identity alone. Visitors can see others' art.",{groups:groups(2,3,3)}] ]));
