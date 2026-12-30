import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import secrets
active={
    "a":"A",
    "b":"B",
}
def get_owner(key):
    if key not in active:raise HTTPException(401,"invalid")
    return active[key]
@app.get("/me/{key}")
def me(key:str):
    return {"user":get_owner(key)}
`;
const revoke=base+`@app.post("/logout/{key}")
def logout(key:str):
    get_owner(key)
    del active[key]
    return {"closed":True}
`;
const exchange=base+`used={}
@app.post("/refresh/{key}")
def refresh(key:str):
    if key in used:
        owner=used[key]
        for token in list(active):
            if active[token]==owner:del active[token]
        raise HTTPException(401,"invalid")
    owner=get_owner(key)
    used[key]=owner
    del active[key]
    new_key=secrets.token_hex(16)
    active[new_key]=owner
    return {"token":new_key}
`;
const rotate='new=client.post("/refresh/a").json()["token"]';
const checks=[get("/me/a",{user:"A"}),error("GET /me/a",401,"invalid",rotate),["reply(client.get('/me/'+new))",[200,{user:"A"}],rotate],error("POST /refresh/a",401,"invalid",rotate),get("/me/b",{user:"B"},rotate)];
export default lesson('fa-5-4-refresh-token', '5.4 Refresh and logout', pack('auth', [
  ["Lúc rời quầy|Leaving the desk",
    revoke,
    [status("/me/a",200),status("/me/a",401,'client.post("/logout/a")'),status("/me/b",200,'client.post("/logout/a")')],
    null],
  ["Đóng phiên|Close a session",
    revoke,
    [post("/logout/a",{closed:true}),error("GET /me/a",401,"invalid",'client.post("/logout/a")'),get("/me/b",{user:"B"},'client.post("/logout/a")'),error("POST /logout/x",401,"invalid")],
    [["del active[key]","active.clear()"],["del active[key]","pass"],["del active[key]","active.pop(key)"]]],
  ["Đổi phiếu|Pass exchange",
    exchange,
    checks,
    [["del active[key]","pass"],["active[new_key]=owner","active[new_key]='B'"],["secrets.token_hex(16)","secrets.token_urlsafe(16)"]]],
  ["Phiếu đã dùng|Replayed pass",
    exchange,
    [...checks,["client.get('/me/'+new).status_code",401,rotate+'\nclient.post("/refresh/a")'],get("/me/b",{user:"B"},rotate+'\nclient.post("/refresh/a")')],
    [["if active[token]==owner:del active[token]","pass"],["if active[token]==owner:del active[token]","del active[token]"],["for token in list(active):","for token in tuple(active):"]]]
]));
