import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`roles={"A":["read","edit"],"B":["read"]}
tickets={"x":("A",["read"]),"y":("B",["read","edit"]),"z":("A",["edit"])}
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
export default lesson('fa-5-3-phan-quyen', '5.3 Scopes', pack('auth', 
 {hints:"Quyền nằm ở những nguồn nào?|Which sources grant rights?~Xét phần giao giữa hai danh sách.|Find their intersection.",tip:"Thử cùng vai với hai vé khác nhau.|Test the same role with different passes."},[
 ["Bảng lịch|Schedule board","Phúc quản lý lịch diễn. Anh muốn biết vì sao hai thẻ của cùng một người cho kết quả khác nhau.|Phuc manages a schedule. Two passes for the same person behave differently.",
 "Theo check rồi ghi mã HTTP cho ba vé.|Follow check and record three HTTP statuses.",view,
 [status("/board/x",200),status("/board/z",403),status("/board/none",401)],null,
 "Vé x có read nên nhận 200. Vé z thiếu read nên nhận 403, còn vé lạ nhận 401.|Pass x has read and gets 200. Z lacks read and gets 403. An unknown pass gets 401.",
 "Bạn chỉ nhìn vai A. Phúc sẽ bỏ qua giới hạn trên vé.|You look only at role A. Phuc misses the pass limit.~Bạn coi vé lạ như thiếu quyền. Người gọi chưa được nhận diện.|You treat an unknown pass as denied. The caller has no identity yet."],
 ["Thẻ sửa lịch|Editing pass","Nhi trực phòng tập. Cô cần kiểm quyền sửa trước khi mở màn hình biên tập.|Nhi runs a rehearsal room. She needs to check edit rights before opening the editor.",
 "POST /edit/{key} chỉ cho vé có edit và vai có edit. Trả 200 {user}.|POST /edit/{key} requires edit on both pass and role. Return 200 {user}.~Vé lạ nhận 401 detail unknown, thiếu quyền nhận 403 detail denied.|Unknown gets 401 detail unknown and denied gets 403 detail denied.",edit,cases,
 [["or need not in scope",""],["need not in roles[who] or ",""],["need not in roles[who] or need not in scope","need not in set(roles[who]).intersection(scope)"]],
 "Hàm tra vé rồi đọc quyền hiện tại. Chỉ người có cả hai quyền mới nhận tên.|The handler finds the pass and current rights. Both must allow editing.",
 "Bạn bỏ scope vì vai đã đủ. Nhi sẽ mở nhầm màn hình cho vé chỉ đọc.|You ignore scope. Nhi opens the editor for a read-only pass.~Bạn tin vé hơn vai. Vé cũ có thể còn quyền đã bị gỡ.|You trust the pass alone. Old rights may survive a role change."],
 ["Quyền xin thêm|Requested access","Bảo cấp vé xem kho đạo cụ. Ứng dụng xin cả quyền sửa và Bảo cần lọc theo vai trò.|Bao issues prop-room passes. The app asks for editing too, so Bao needs to filter requested rights.",
 "GET /grant/{user}?need=edit nhận tên và quyền xin. Trả 200 {scope:[…]} chỉ chứa quyền được phép hoặc danh sách rỗng.|GET /grant/{user}?need=edit returns 200 {scope:[…]} with the allowed request or an empty list.~Người lạ nhận 401 detail unknown.|Unknown users get 401 detail unknown.",
 base+`@app.get("/grant/{user}")
def grant(user:str,need:str):
    if user not in roles:raise HTTPException(401,"unknown")
    return {"scope":[need] if need in roles[user] else []}
`,
 [get("/grant/A?need=edit",{scope:["edit"]}),get("/grant/B?need=edit",{scope:[]}),get("/grant/B?need=read",{scope:["read"]}),error("GET /grant/C?need=read",401,"unknown")],
 [["if need in roles[user] else []",""],["[need] if","roles[user] if"],["[need] if need in roles[user] else []","[r for r in roles[user] if r==need]"]],
 "Máy chủ tra vai trò trước khi cấp scope, tức phạm vi vé. Nó chỉ cấp quyền vừa được xin vừa được phép.|The server looks up the role before issuing scope. It grants only the requested and permitted right.",
 "Bạn cấp mọi thứ ứng dụng xin. Bảo sẽ cấp quyền sửa cho người chỉ được xem.|You grant every request. Bao gives editors' rights to readers.~Bạn cấp toàn bộ vai. Vé xem cũng có quyền sửa.|You grant the whole role. A view pass gains editing rights."],
 ["Vai trò vừa đổi|Changed role","Đào chuyển nhân viên sang nhóm chỉ đọc. Vé cũ vẫn tồn tại nên cô muốn quyền mới có hiệu lực ngay.|Dao moves a worker to read-only duty. The old pass remains, but new rights must apply immediately.",
 "Sửa POST /edit/{key} để xét quyền hiện tại và scope. Trả 200 {user} hoặc 403 detail denied, vé lạ 401 detail unknown.|Fix POST /edit/{key} to use current rights and scope. Return 200 {user}, 403 detail denied or 401 detail unknown.",
 edit,[...cases,error("POST /edit/z",403,"denied",'roles["A"]=["read"]')],
 [["need not in roles[who] or ",""],["or need not in scope",""],["need not in roles[who] or need not in scope","need not in set(scope).intersection(roles[who])"]],
 "Hàm tìm người giữ vé và tra vai hiện tại. Nếu quyền đã bị gỡ thì vé cũ không đủ để sửa.|The handler finds the holder and checks current rights. A revoked permission blocks the old pass.",
 "Bạn chỉ kiểm quyền ghi trên vé. Đào vẫn thấy nhân viên cũ sửa lịch.|You trust only the pass. Dao still sees the former editor changing schedules.~Bạn chỉ kiểm vai hiện tại. Vé giới hạn mất tác dụng.|You use only the role. Limited passes lose their purpose."] ]));
