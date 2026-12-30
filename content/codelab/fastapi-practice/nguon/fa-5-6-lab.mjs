import { lesson,pack,get,error,groups } from './_pack.mjs';
const base=`import hmac,hashlib,secrets
from pydantic import BaseModel,ConfigDict
from fastapi import Header
class Login(BaseModel):
    user:str
    password:str
def digest(password):return hashlib.scrypt(password.encode(),salt=b"sample",n=1024,r=8,p=1)
users={
    "An":digest("tea"),
}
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
rows={
    1:{"owner":"A",
    "title":"Sun",
    "cost":3},
    2:{"owner":"B",
    "title":"Rain",
    "cost":5},
}
def find(art_id,user):
    if user not in ("A","B","C"):raise HTTPException(401,"unknown")
    if art_id not in rows or rows[art_id]["owner"]!=user:raise HTTPException(404,"missing")
    return rows[art_id]
`;
export default lesson('fa-5-6-lab', '5.6 Lab: permissions', pack('auth', [
  ["Quầy cho thuê|Rental counter",
    base+`import lab_clock as caller
from typing import Annotated, Callable
from fastapi import Depends
def clock():return caller.now()
@app.post("/login")
def login(form:Login,now: Annotated[float, Depends(clock)]):
    ok=hmac.compare_digest(digest(form.password),users.get(form.user,dummy))
    if not ok or form.user not in users:raise HTTPException(401,"invalid")
    key=secrets.token_hex(16)
    tokens[key]=(form.user,now+5)
    log.append(form.user)
    return {"token":key}
def verify(now: Annotated[float, Depends(clock)], x_token:str|None=Header(None)):
    if x_token not in tokens or now>=tokens[x_token][1]:raise HTTPException(401,"invalid")
    return x_token
@app.get("/me")
def me(key: Annotated[str, Depends(verify)]):
    return {"user":tokens[key][0]}
@app.post("/logout")
def logout(key: Annotated[str, Depends(verify)]):
    del tokens[key]
    return {"closed":True}
`,
    [error("GET /me",401,"invalid"),[see,[200,{user:"An"}],issue],["client.post('/login',json={'user':'An','password':'tea'}).status_code",200],["log",["An"],issue],["[client.post('/logout',headers={'X-Token':key}).status_code,"+see+"]",[200,[401,{detail:"invalid"}]],issue],error(bad,401,"invalid"),error('POST /login {"user":"B","password":"dummy"}',401,"invalid"),[see,[401,{detail:"invalid"}],"app.dependency_overrides[clock]=lambda:0\n"+issue+"\napp.dependency_overrides[clock]=lambda:5"]],
    [["del tokens[key]","pass"],["now>=tokens[x_token][1]","False"],["secrets.token_hex(16)","secrets.token_urlsafe(16)"]],
    {groups:groups(2,3,3),sample:good,tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gửi POST /login với user An và password tea để thấy 200 cùng token.|Save main.py, run fastapi dev, open /docs and POST /login with An and tea for 200 and a token."}],
  ["Kho tranh riêng|Private gallery",
    base2+`@app.get("/art/{art_id}")
def art(art_id:int,user:str):
    return {"title":find(art_id,user)["title"]}
@app.patch("/art/{art_id}")
def edit(art_id:int,user:str,form:Edit):
    row=find(art_id,user)
    if user!="A":raise HTTPException(403,"denied")
    row["title"]=form.title
    return {"title":row["title"]}
`,
    [get("/art/1?user=A",{title:"Sun"}),get("/art/2?user=B",{title:"Rain"}),["PATCH /art/1?user=A {\"title\":\"New\"}",[200,{title:"New"}]],get("/art/1?user=A",{title:"New"},"client.patch('/art/1?user=A',json={'title':'New'})"),["client.patch('/art/1?user=A',json={'title':'New','cost':0}).status_code",422],error("GET /art/1?user=X",401,"unknown"),error("GET /art/2?user=A",404,"missing"),error('PATCH /art/2?user=B {"title":"New"}',403,"denied")],
    [["if user!=\"A\"","if False"],[" or rows[art_id][\"owner\"]!=user",""],["row[\"title\"]=form.title","row.update(form.model_dump())"]],
    {groups:groups(2,3,3)}]
]));
