import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const records = `from pydantic import BaseModel, ConfigDict

class Card(BaseModel):
    label: str

@app.get("/card", response_model=Card)
def card():
    return {"label": "lime", "cost": 5}
`;
const add = `from pydantic import BaseModel, ConfigDict

class Entry(BaseModel):
    model_config = ConfigDict(extra="forbid")
    label: str

@app.post("/entry")
def entry(form: Entry):
    return {"label": form.label}
`;
const publicCard = `from fastapi.responses import JSONResponse
row = {"name": "leaf", "price": 25}

@app.get("/item")
def item():
    return JSONResponse({"name": row["name"]})
`;
export default lesson("fa-12-1-thua-truong", "12.1 — Too many fields in, too many fields out", [
  read("Tấm thẻ công khai|Public card", records, [number("/card",{label:"lime"}),["client.get('/card').json().get('cost')",null],["len(client.get('/card').json())",1]], `
Vy in thẻ cho vườn cây giống. Hồ sơ có giá mua riêng. Cô muốn xem máy có gửi giá cho khách không.|Vy prints nursery cards. Records include a private purchase price. She checks what customers receive.
Card chỉ khai báo label. card trả thêm cost bên trong hàm.|Card declares only label. card also returns cost internally.
Theo \`response_model\` rồi ghi \`JSON\`, giá trị cost và số trường ở ba lượt \`GET /card\`.|Trace \`response_model\` and record \`JSON\`, cost lookup and field count for three \`GET /card\` calls.
FastAPI dùng lớp nào?|Which class does FastAPI use?
get trả gì khi thiếu khóa?|What does get return for a missing key?
\`FastAPI\` lọc dòng theo Card nên chỉ còn label. Lượt hai nhận \`None\`. Lượt ba đếm một trường.|\`FastAPI\` keeps only label through Card. The second call gets \`None\`. The last counts one field.
Đọc return thấy cost dễ nghĩ khách nhận giá. Vy sẽ đánh giá sai phản hồi thực tế.|Seeing cost in return suggests a price leak. Vy would misread the actual response.
Mẫu phản hồi giúp kiểm đầu ra. Với \`JSONResponse\` tự dựng, nhóm cần chọn trường trước khi gửi.|Response models filter output. A custom \`JSONResponse\` requires explicit selection.
Bạn đếm hai trường vì dữ liệu gốc có hai. \`JSON\` chỉ có một.|You count both original fields. \`JSON\` has one.
Bạn chọn 5 vì đó là giá. Trường đã bị lọc.|You choose 5 for the price. The field is filtered out.`),
  exercise("Phiếu nhập giống|Seed intake", add, [["POST /entry {\"label\":\"tea\"}",[200,{label:"tea"}]],["client.post('/entry',json={'label':'tea','cost':3}).status_code",422],["client.post('/entry',json={}).status_code",422]], [["extra=\"forbid\"","extra=\"ignore\""],["label: str","label: str = 'tea'"],["return {\"label\": form.label}","return form.model_dump()"]], `
Sáng tiếp nhận mẫu hạt. Mẫu điện tử cũ gửi cả giá nhập. Cô muốn người gửi biết phải sửa biểu mẫu.|Sang accepts seed samples. An old form includes the purchase cost. She wants senders to correct it.
\`BaseModel\` và \`ConfigDict\` dùng để khai báo mẫu nhận.|\`BaseModel\` and \`ConfigDict\` define input models.
Viết Entry và \`POST /entry\` nhận duy nhất label dạng chuỗi.~Trả 200 với \`{"label": "tea"}\` cho tea. Thiếu hoặc thừa trường phải nhận 422 với danh sách lỗi detail.|Write Entry and \`POST /entry\` accepting only a string label.~Return 200 \`with\` \`{"label": "tea"}\` for tea. Missing or extra fields get 422 \`with\` a detail error list.
Mặc định Pydantic xử lý trường thừa ra sao?|How does Pydantic handle extras by default?
Hãy đặt extra ở mẫu nhận.|Set extra on the input model.
\`FastAPI\` kiểm \`JSON\` trước khi gọi entry. Nếu có cost, mẫu từ chối và trả 422.|\`FastAPI\` validates \`JSON\` before entry runs. An extra cost field triggers 422.
Bỏ qua trường thừa giúp ứng dụng cũ chạy tiếp. Sáng sẽ không biết biểu mẫu vẫn gửi giá.|Ignoring extra fields keeps old clients working. Sang would miss the unwanted price field.
Tờ khai nội bộ có thể chứa giá. Nhóm nên dùng mẫu riêng cho người gửi bên ngoài.|Internal forms can include prices. Use a separate model for outside submissions.
Bạn để label có mặc định vì tên mẫu quen thuộc. Thiếu nhãn cần báo lỗi.|You default a familiar label. Missing labels must fail.
Bạn chỉ lọc phản hồi. Dữ liệu thừa vẫn lọt vào hàm.|You filter output only. Extra input still reaches the handler.`),
  fix("Giá bên trong|Internal price", publicCard, [get("/item",{name:"leaf"}),get("/item",{name:"bud"},"row['name']='bud'"),get("/item",{name:"leaf"},"row['phone']='123'")], [["{\"name\": row[\"name\"]}","row"],["row[\"name\"]","'leaf'"],["row[\"name\"]","row.get('name')"]], `
Vũ làm trang xem mẫu giấy. Khách tải dữ liệu có cả giá vốn. Anh cần giới hạn phần công khai dù bảng thêm cột.|Vu builds a paper catalog. Downloads expose costs. He needs a stable public response even when columns change.
row giữ tên và giá. item tạo \`JSONResponse\` từ cả dòng.|row stores name and cost. item builds a \`JSONResponse\` from the whole row.
Sửa \`GET /item\` trả 200 chỉ với \`{"name": "leaf"}\` cho mẫu gốc.~Luôn đọc tên hiện tại và bỏ mọi trường khác.|Fix \`GET /item\` to return 200 \`with\` only \`{"name": "leaf"}\` for the original.~Always read the current name and exclude other fields.
Khách được nhận trường nào?|Which field may customers see?
Tạo đối tượng mới trước khi gửi.|Build a fresh object before sending.
Hàm đọc name từ row và tạo phản hồi riêng. Giá và số điện thoại không được gửi.|The handler reads name and builds a separate response. Cost and phone stay private.
Trả cả dòng giúp tiết kiệm mã. Khi thêm cột, khách nhận cả hồ sơ mới.|Returning the row saves code. New columns then reach customers.
Phản hồi tự dựng đi thẳng ra ngoài. Khi thêm trường riêng tư, hãy kiểm toàn bộ \`JSON\` công khai.|A custom response bypasses model filtering. Check the entire public \`JSON\` when adding private fields.
Bạn chỉ bỏ price vì thấy giá lộ. Cột mới vẫn lọt qua.|You remove price alone. New fields still leak.
Bạn ghi cứng leaf vì mẫu đúng. Tên thay đổi sẽ không hiện.|You hard-code leaf for the sample. A changed name never appears.`)
]);
