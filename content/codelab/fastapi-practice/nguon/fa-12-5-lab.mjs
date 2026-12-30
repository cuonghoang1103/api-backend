import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const code = `from pydantic import BaseModel, ConfigDict

class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str

records = {
    "a": {"owner": "red", "title": "oak", "budget": 70},
    "b": {"owner": "blue", "title": "pine", "budget": 90},
}

def lookup(code, viewer):
    row = records.get(code)
    if row is None or row["owner"] != viewer:
        raise HTTPException(404, "missing")
    return row

@app.get("/plan/{code}")
def plan(code: str, viewer: str):
    return {"title": lookup(code, viewer)["title"]}

@app.patch("/plan/{code}")
def edit(code: str, viewer: str, form: Change):
    row = lookup(code, viewer)
    row["title"] = form.title
    return {"title": form.title}
`;
const patch = 'PATCH /plan/a?viewer=red {"title":"ash"}';
const cases = [
  get("/plan/a?viewer=red",{title:"oak"}),get("/plan/b?viewer=blue",{title:"pine"}),
  [patch,[200,{title:"ash"}]],get("/plan/a?viewer=red",{title:"ash"},"client.patch('/plan/a?viewer=red',json={'title':'ash'})"),
  error("GET /plan/b?viewer=red",404,"missing"),error("GET /plan/c?viewer=red",404,"missing"),
  error('PATCH /plan/b?viewer=red {"title":"ash"}',404,"missing"),
  ["client.patch('/plan/a?viewer=red',json={'title':'ash','budget':1}).status_code",422],
  ["records['a']['budget']",70,"client.patch('/plan/a?viewer=red',json={'title':'ash','budget':1})"]
];
export default lesson("fa-12-5-lab", "12.5 — Lab 12: somebody else attacks your project", [
  fix("Bản vẽ kín|Private design", code, cases, [[" or row[\"owner\"] != viewer",""],["extra=\"forbid\"","extra=\"ignore\""],["row[\"title\"] = form.title","row.update(form.model_dump())"]], `
Ngọc soát bản thử của xưởng đóng thuyền. Một nhóm đọc được bản vẽ của nhóm khác. Nếu vá bằng cách khóa tất cả, thợ sẽ không thể sửa tên bản vẽ của mình.|Ngoc reviews a boat design app. One team can read another team's plan. Locking everyone out would prevent legitimate edits.
records có bản a của red và b của blue, mỗi bản có title và budget. viewer giả lập danh tính. Change cấm trường thừa, nhưng lookup đang chỉ kiểm mã.|records holds plan a for red and b for blue \`with\` title and budget. viewer simulates identity. Change forbids extras but lookup checks only the ID.
Sửa lookup để cả \`GET\` và \`PATCH /plan/{code}\` nhận viewer chuỗi và trả 404 với \`{"detail": "missing"}\` cho bản vắng hoặc khác chủ.~Giữ \`GET\` trả 200 chỉ với tiêu đề, chẳng hạn \`{"title": "oak"}\` cho a của red.~\`PATCH\` nhận \`JSON\` chỉ có title, lưu tên mới và trả 200 với tên đó. Trường thừa như budget phải nhận 422 và không đổi dữ liệu.|Fix lookup so \`GET\` and \`PATCH /plan/{code}\` \`with\` string viewer return 404 \`with\` \`{"detail": "missing"}\` for absent or foreign plans.~Keep \`GET\` at 200 \`with\` only the title, such as \`{"title": "oak"}\` for red's a.~\`PATCH\` takes only title, saves it and returns 200 \`with\` the new title. Extras such as budget must give 422 without changes.
Hai đường dùng chung chỗ nào?|Where do both routes meet?
Hãy kiểm chủ ngay sau khi tra mã.|Check ownership immediately after lookup.
Khi red hỏi b, lookup tìm thấy bản của blue rồi trả 404. Khi red sửa a, hàm nhận đúng chủ và chỉ ghi tiêu đề mới. Lượt đọc lại thấy tên mới.|For red requesting b, lookup finds blue's plan and returns 404. Editing a passes ownership and updates only the title. Reading again shows the new name.
Chỉ chặn đường đọc có vẻ đủ vì đó là nơi lộ lỗi. Thợ vẫn sửa được bản của nhóm khác qua \`PATCH\`.|Blocking reads alone looks sufficient because that is where the problem appeared. A worker could still edit another plan through \`PATCH\`.
Danh tính trong bài là giả. Ở xưởng thật, hãy xác thực phiên và lưu ca hồi quy cho cả lượt bị chặn lẫn lượt hợp lệ.|The identity here is simulated. A real workshop should verify sessions and keep regression tests for both denied and valid requests.
Bạn trả 403 để nói rõ thiếu quyền. Quầy dùng 404 cho cả hai trường hợp.|You return 403 for clarity. Both cases need 404.
Bạn khóa \`PATCH\` để chặn lỗi nhanh. Chủ thật vẫn cần sửa tên.|You disable \`PATCH\` for a quick fix. Owners still need to rename plans.`, {groups:groups(2,2,5)})
]);
