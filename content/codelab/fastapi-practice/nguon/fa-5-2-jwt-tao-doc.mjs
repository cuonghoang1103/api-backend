import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('auth');
const base=`import lab_clock as caller
from typing import Annotated
from fastapi import Depends
def clock():return caller.now()
tickets={
    "A":5,
    "B":10,
}
`;
const timed=base+`@app.get("/pass/{key}")
def valid(key:str,now: Annotated[float, Depends(clock)]):
    if key not in tickets or now>=tickets[key]:
        raise HTTPException(401,"invalid")
    return {"ok":True}
`;
const at=n=>'app.dependency_overrides[clock]=lambda:'+n;
const unknown=error("GET /pass/X",401,"invalid");
const allowed=get("/pass/A",{ok:true},at(4));
const expired=error("GET /pass/A",401,"invalid",at(5));
export default lesson('fa-5-2-jwt-tao-doc', '5.2 Expiry and verification', [
  q("Vé vào bể|Pool entry",
    timed,
    [4,5,6].map(n=>["client.get('/pass/A').status_code",n===4?200:401,at(n)]),
    null,
    {sample:"GET /pass/A"}),
  q("Hạn thẻ xe|Parking deadline",
    timed,
    [allowed,expired,unknown,get("/pass/B",{ok:true},at(8))],
    [[">=",">"],["key not in tickets or ",""],["now>=tickets[key]","tickets[key]<=now"]], {tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử GET /pass/X để thấy 401 với {\"detail\": \"invalid\"}.|Save main.py, run fastapi dev, open /docs and try GET /pass/X for 401 with {\"detail\": \"invalid\"}."}),
  q("Vé một buổi|Session pass",
    timed+`import secrets
@app.post("/issue")
def issue(now: Annotated[float, Depends(clock)]):
    token=secrets.token_urlsafe(16)
    tickets[token]=now+5
    return {"token":token}
`,
    [allowed,expired,unknown,["[client.post('/issue').status_code,client.get('/pass/'+client.post('/issue').json()['token']).status_code]",[200,200],at(1)],["client.post('/issue').json()['token'] != client.post('/issue').json()['token']",true]],
    [["secrets.token_urlsafe(16)","'fixed'"],["now+5","now"],["secrets.token_urlsafe(16)","secrets.token_hex(16)"]],
    {sample:"POST /issue",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi POST /issue để thấy 200 cùng token mới.|Save main.py, run fastapi dev, open /docs and call POST /issue for 200 with a fresh token."}),
  q("Thẻ thu hồi|Revoked passes",
    timed.replace("tickets={","revoked={'B'}\ntickets={").replace("if key not","if key in revoked or key not"),
    [allowed,error("GET /pass/B",401,"invalid",at(2)),expired,unknown],
    [["key in revoked or ",""],["now>=tickets[key]","False"],["key in revoked","key in set(revoked)"]],
    {fix:true, sample:"GET /pass/B", tryIt:'Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử GET /pass/B để thấy 401 với {"detail": "invalid"}.|Save main.py, run fastapi dev, open /docs and try GET /pass/B for 401 with {"detail": "invalid"}.'})
]);
