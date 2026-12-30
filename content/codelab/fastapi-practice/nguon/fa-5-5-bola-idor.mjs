import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`rows={
    1:{"owner":"A",
    "title":"Sun",
    "private":"note"},
    2:{"owner":"B",
    "title":"Rain",
    "private":"other"},
}
def find(note_id,who):
    if who not in ("A","B"):raise HTTPException(401,"unknown")
    if note_id not in rows or rows[note_id]["owner"]!=who:raise HTTPException(404,"missing")
    return rows[note_id]
`;
const view=base+`@app.get("/notes/{note_id}")
def note(note_id:int,who:str):
    return {"title":find(note_id,who)["title"]}
`;
const patch=base+`from pydantic import BaseModel, ConfigDict
class Form(BaseModel):
    model_config=ConfigDict(extra="forbid")
    title:str
@app.patch("/notes/{note_id}")
def change(note_id:int,who:str,form:Form):
    row=find(note_id,who)
    row.update(form.model_dump())
    return {"title":row["title"]}
`;
const cases=[get("/notes/1?who=A",{title:"Sun"}),error("GET /notes/2?who=A",404,"missing"),error("GET /notes/3?who=A",404,"missing"),error("GET /notes/1?who=X",401,"unknown")];
const edit='PATCH /notes/1?who=A {"title":"New"}';
export default lesson('fa-5-5-bola-idor', '5.5 Object and field access', pack('auth', [
  ["Sổ riêng|Private notes",
    view,
    [status("/notes/1?who=A",200),status("/notes/2?who=A",404),status("/notes/1?who=X",401)],
    null],
  ["Ghi chú họp|Meeting notes",
    view,
    cases,
    [[" or rows[note_id][\"owner\"]!=who",""],["return {\"title\":find(note_id,who)[\"title\"]}","return find(note_id,who)"],["return {\"title\":find(note_id,who)[\"title\"]}","return dict(title=find(note_id,who)['title'])"]]],
  ["Sửa tiêu đề|Edit a title",
    patch,
    [[edit,[200,{title:"New"}]],["client.patch('/notes/1?who=A',json={'title':'new','owner':'B'}).status_code",422],error("PATCH /notes/2?who=A {\"title\":\"New\"}",404,"missing"),["[client.patch('/notes/1?who=A',json={'title':'New'}).status_code,rows[1]['title']]",[200,"New"]]],
    [["extra=\"forbid\"","extra=\"ignore\""],[" or rows[note_id][\"owner\"]!=who",""],["row.update(form.model_dump())","row['title']=form.title"]]],
  ["Nội dung nội bộ|Internal fields",
    view,
    [...cases,get("/notes/1?who=A",{title:"Sun"},"rows[1]['phone']='123'")],
    [["return {\"title\":find(note_id,who)[\"title\"]}","return find(note_id,who)"],[" or rows[note_id][\"owner\"]!=who",""],["return {\"title\":find(note_id,who)[\"title\"]}","return dict(title=find(note_id,who)['title'])"]]]
]));
