import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`from pydantic import BaseModel,ConfigDict
rows={1:{"owner":"A","title":"Sun","private":"note"},2:{"owner":"B","title":"Rain","private":"other"}}
def find(n,who):
    if who not in ("A","B"):raise HTTPException(401,"unknown")
    if n not in rows or rows[n]["owner"]!=who:raise HTTPException(404,"missing")
    return rows[n]
`;
const view=base+`@app.get("/notes/{n}")
def note(n:int,who:str):
    return {"title":find(n,who)["title"]}
`;
const patch=base+`class Form(BaseModel):
    model_config=ConfigDict(extra="forbid")
    title:str
@app.patch("/notes/{n}")
def change(n:int,who:str,form:Form):
    row=find(n,who)
    row.update(form.model_dump())
    return {"title":row["title"]}
`;
const cases=[get("/notes/1?who=A",{title:"Sun"}),error("GET /notes/2?who=A",404,"missing"),error("GET /notes/3?who=A",404,"missing"),error("GET /notes/1?who=X",401,"unknown")];
const edit='PATCH /notes/1?who=A {"title":"New"}';
export default lesson('fa-5-5-bola-idor', '5.5 Object and field access', pack('auth', 
 {hints:"Quyền nào gắn với từng dòng?|Which right belongs to each row?~Thử cùng một người với hai mã.|Try two IDs for the same caller.",tip:"Trong bài, who là danh tính giả đã cấp. Hệ thống thật phải lấy danh tính từ thông tin xác thực đã kiểm.|Here who is a fixture identity. Real services must use verified credentials."},[
 ["Sổ riêng|Private notes","Ngân xem sổ cá nhân của tổ. Cô cần phân biệt người chưa biết và người không sở hữu dòng dữ liệu.|Ngan reviews private notes. She needs to distinguish an unknown user from a non-owner.",
 "Dò chủ từng dòng rồi ghi mã HTTP.|Trace ownership and record status.",view,[status("/notes/1?who=A",200),status("/notes/2?who=A",404),status("/notes/1?who=X",401)],null,
 "A xem dòng 1 nhận 200. Dòng 2 thuộc B nên nhận 404, còn X nhận 401.|A gets 200 for row 1. Row 2 belongs to B and gives 404. X gets 401.",
 "Bạn nghĩ đăng nhập là đủ. Ngân còn kiểm từng dòng.|You assume login is enough. Ngan checks each row.~Bạn chọn 403 vì sai chủ. Điều đó tiết lộ dòng có thật.|You choose 403 for a foreign row. That reveals its existence."],
 ["Ghi chú họp|Meeting notes","Quang lưu ghi chú họp của từng người. Nhân viên chỉ cần xem tiêu đề của mình.|Quang stores meeting notes. Staff need only their own titles.",
 "GET /notes/{n}?who=A trả 200 chỉ có {title}. Người lạ nhận 401 detail unknown, mã thiếu và sai chủ nhận 404 detail missing.|GET /notes/{n}?who=A returns 200 with only {title}. Unknown users get 401 detail unknown. Missing and foreign rows get 404 detail missing.",
 view,cases,[[" or rows[n][\"owner\"]!=who",""],["return {\"title\":find(n,who)[\"title\"]}","return find(n,who)"],["return {\"title\":find(n,who)[\"title\"]}","return dict(title=find(n,who)['title'])"]],
 "Hàm kiểm danh tính và chủ trước khi chọn trường. Chỉ tiêu đề ra ngoài.|The handler checks identity and ownership first. Only the title leaves.",
 "Bạn tin mọi nhân viên đều xem được. Quang sẽ lộ ghi chú riêng.|You trust all staff. Quang leaks private notes.~Bạn trả cả dòng để tiện. Trường private cũng đi theo.|You return the row for convenience. Private goes with it."],
 ["Sửa tiêu đề|Edit a title","Yến chỉnh tiêu đề ảnh trong kho lưu trữ. Người dùng gửi thêm trường chủ sở hữu mà biểu mẫu không hề có.|Yen edits photo titles. A request adds an owner field absent from the form.",
 "PATCH /notes/{n}?who=A chỉ nhận JSON {title} dạng chữ. Trả 200 {title} mới, trường thừa nhận 422.|PATCH /notes/{n}?who=A accepts only string {title}. Return 200 with new {title}. Extras get 422.~Giữ 401 detail unknown và 404 detail missing khi thiếu hoặc sai chủ.|Keep 401 detail unknown and 404 detail missing for missing or foreign records.",
 patch,[[edit,[200,{title:"New"}]],["client.patch('/notes/1?who=A',json={'title':'new','owner':'B'}).status_code",422],error("PATCH /notes/2?who=A {\"title\":\"New\"}",404,"missing"),["[client.patch('/notes/1?who=A',json={'title':'New'}).status_code,rows[1]['title']]",[200,"New"]]],
 [["extra=\"forbid\"","extra=\"ignore\""],[" or rows[n][\"owner\"]!=who",""],["row.update(form.model_dump())","row['title']=form.title"]],
 "Model kiểm tên trường trước khi hàm sửa. Find chỉ đưa dòng của đúng chủ vào bước cập nhật.|The model validates fields before editing. Find supplies only the owner's row.",
 "Bạn bỏ qua trường lạ vì nó không được dùng. Yến không phát hiện yêu cầu sai.|You ignore unknown keys. Yen misses malformed requests.~Bạn chỉ kiểm lúc đọc. Người khác vẫn sửa được.|You check only reads. Others can still write."],
 ["Nội dung nội bộ|Internal fields","Tân đưa bản ghi cho khách xem. Màn hình mới lộ ghi chú nội bộ nên anh cần lọc dữ liệu ngay ở máy chủ.|Tan publishes a record. A new screen shows an internal note, so the server must filter it.",
 "Sửa GET /notes/{n}?who=A để trả 200 chỉ có {title}. Người lạ nhận 401 detail unknown, mã thiếu hoặc sai chủ nhận 404 detail missing.|Fix GET /notes/{n}?who=A to return only {title} with 200. Unknown users get 401 detail unknown. Missing and foreign rows get 404 detail missing.",
 view,[...cases,get("/notes/1?who=A",{title:"Sun"},"rows[1]['phone']='123'")],
 [["return {\"title\":find(n,who)[\"title\"]}","return find(n,who)"],[" or rows[n][\"owner\"]!=who",""],["return {\"title\":find(n,who)[\"title\"]}","return dict(title=find(n,who)['title'])"]],
 "Hàm tra dòng đã kiểm quyền. Nó dựng câu trả lời từ trường được phép thay vì gửi toàn bộ bản ghi.|The handler gets an authorized row. It builds the reply from the allowed field.",
 "Bạn gửi bản ghi vì màn hình sẽ tự lọc. Khách vẫn thấy ghi chú trong dữ liệu mạng.|You rely on the screen. The network reply still exposes notes.~Bạn bỏ kiểm chủ khi lọc trường. Tên của người khác vẫn bị lộ.|You drop ownership checks. Other titles still leak."] ]));
