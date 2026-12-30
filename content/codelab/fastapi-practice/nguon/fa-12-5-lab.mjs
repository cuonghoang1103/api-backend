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
Ngọc soát bản thử của xưởng đóng thuyền. Nhóm đỏ có thể đọc và sửa tên bản vẽ của nhóm xanh. Nếu khóa luôn cả hai đường, thợ sẽ không thể làm việc trên bản của chính mình.|A boatyard review finds that one crew can read and rename another crew's design. Ngoc needs to close that gap while keeping normal work possible. She checks both routes against the same ownership rule.
\`records\` có bản \`a\` của \`red\` và \`b\` của \`blue\`, mỗi bản có \`title\` và \`budget\`. \`viewer\` giả lập danh tính. \`Change\` cấm trường thừa nhưng \`lookup\` chỉ kiểm mã.|The two sample records belong to different crews. Each has a title and a private budget. The viewer is simulated. The input model rejects extras, but the shared function \`lookup\` checks only the ID.
Sửa \`lookup\` cho cả \`GET\` và \`PATCH /plan/{code}\` nhận \`viewer\` dạng chuỗi. Bản vắng hoặc khác chủ phải nhận 404 với \`{"detail": "missing"}\`.~Giữ đường đọc trả 200 chỉ với tiêu đề, chẳng hạn \`{"title": "oak"}\` cho bản \`a\` của \`red\`.~Đường sửa chỉ nhận \`title\` dạng chuỗi, lưu tên và trả 200 với tên mới. Trường thừa như \`budget\` phải nhận 422 mà không đổi dữ liệu.|Fix \`lookup\` for both methods on \`/plan/{code}\`. A missing design or wrong viewer must get 404 with \`{"detail": "missing"}\`.~Keep reads at 200 with just the title, such as \`{"title": "oak"}\` for red's design.~Allow only a string title on edits. Save it and return 200 with the new title. Extra fields such as \`budget\` must give 422 without changes.
Hai đường dùng chung phép tra nào?|Which function checks access for both routes?
Hãy kiểm dòng có tồn tại trước khi đọc trường chủ sở hữu.|Check that the record exists before reading its owner.
Khi \`red\` hỏi bản \`b\`, hàm tìm thấy dòng của \`blue\` nhưng trả 404 vì khác chủ. Khi sửa bản \`a\`, phép kiểm qua và chỉ tiêu đề đổi. Nếu body có ngân sách, Pydantic từ chối trước khi hàm sửa chạy.|A red viewer requesting design \`b\` finds a record owned by blue and receives 404. When red edits \`a\`, the check in \`lookup\` passes and only the title changes. A submitted budget fails validation before the edit begins.
Chỉ chặn đường đọc có vẻ đủ vì đó là nơi Ngọc phát hiện lỗi. Nhưng thợ vẫn có thể đổi tên bản vẽ của nhóm khác qua đường sửa.|Restricting reads addresses the visible leak. It still leaves another crew able to rename a design through the edit route.
Danh tính trong bài là giả. Xưởng thật cần lấy người dùng từ phiên đã xác thực và giữ ca hồi quy cho cả lượt hợp lệ lẫn lượt bị từ chối.|The viewer is a test stand-in. A real yard derives identity from an authenticated session and keeps regression tests for both permitted and denied calls.
Bạn trả 403 để giải thích thiếu quyền. Quầy dùng chung 404 cho bản vắng và khác chủ.|You choose 403 for clarity. Both cases require 404.
Bạn khóa đường sửa để vá nhanh. Chủ bản vẽ vẫn cần sửa được tiêu đề.|You disable edits for a quick fix. Owners still need to rename their designs.`, {groups:groups(2,2,5)})
]);
