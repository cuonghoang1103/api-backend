import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`roles={
    "A":["read","edit"],
    "B":["read"],
}
tickets={
    "x":("A",["read"]),
    "y":("B",["read","edit"]),
    "z":("A",["edit"]),
}
def check(key,need):
    if key not in tickets:raise HTTPException(401,"unknown")
    who,scope=tickets[key]
    if need not in roles[who] or need not in scope:raise HTTPException(403,"denied")
    return who
`;
const view=base+`@app.get("/board/{key}")
def board(key:str):
    return {"user":check(key,"read")}
`;
const edit=base+`@app.post("/edit/{key}")
def edit(key:str):
    return {"user":check(key,"edit")}
`;
const cases=[post("/edit/z",{user:"A"}),error("POST /edit/x",403,"denied"),error("POST /edit/y",403,"denied"),error("POST /edit/none",401,"unknown")];
export default lesson('fa-5-3-phan-quyen', '5.3 Scopes', pack('auth', [
  ["Bảng lịch|Schedule board",
    view,
    [status("/board/x",200),status("/board/z",403),status("/board/none",401)],
    null],
  ["Thẻ sửa lịch|Editing pass",
    edit,
    cases,
    [["or need not in scope",""],["need not in roles[who] or ",""],["need not in roles[who] or need not in scope","need not in set(roles[who]).intersection(scope)"]]],
  ["Quyền xin thêm|Requested access",
    base+`@app.get("/grant/{user}")
def grant(user:str,need:str):
    if user not in roles:raise HTTPException(401,"unknown")
    return {"scope":[need] if need in roles[user] else []}
`,
    [get("/grant/A?need=edit",{scope:["edit"]}),get("/grant/B?need=edit",{scope:[]}),get("/grant/B?need=read",{scope:["read"]}),error("GET /grant/C?need=read",401,"unknown")],
    [["if need in roles[user] else []",""],["[need] if","roles[user] if"],["[need] if need in roles[user] else []","[right for right in roles[user] if right==need]"]]],
  ["Vai trò vừa đổi|Changed role",
    edit,
    [...cases,error("POST /edit/z",403,"denied",'roles["A"]=["read"]')],
    [["need not in roles[who] or ",""],["or need not in scope",""],["need not in roles[who] or need not in scope","need not in set(scope).intersection(roles[who])"]]]
]));
